
import React, { useState, useEffect, useRef } from 'react';
import { JobDetails, Message } from '../types';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

interface InterviewInterfaceProps {
  jobDetails: JobDetails;
  onEndInterview: (messages: Message[]) => void;
}

// Helper: Decode Base64 to ArrayBuffer
const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
};

// Helper: Decode Audio Data
const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
};

// Helper: Float32 to Int16 Little Endian Base64
const floatToBase64PCM = (float32Arr: Float32Array) => {
    const buffer = new ArrayBuffer(float32Arr.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32Arr.length; i++) {
        // Clamp to [-1, 1]
        const s = Math.max(-1, Math.min(1, float32Arr[i]));
        // Convert to 16-bit PCM
        view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    
    // Encode to base64
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
};

const InterviewInterface: React.FC<InterviewInterfaceProps> = ({ jobDetails, onEndInterview }) => {
    // Connection State
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(true);
    const [callDuration, setCallDuration] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [hasStarted, setHasStarted] = useState(false);

    // AV Controls
    const [isMicOn, setIsMicOn] = useState(true);
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [botIsSpeaking, setBotIsSpeaking] = useState(false);
    
    // Volume Controls
    const [showVolumeControls, setShowVolumeControls] = useState(false);
    const [aiVolume, setAiVolume] = useState(1.0);
    const [userVolume, setUserVolume] = useState(0.0); // Default to 0 to prevent feedback loops

    // Refs for Media & Processing
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    
    // Audio Gain Refs
    const aiGainRef = useRef<GainNode | null>(null);
    const userGainRef = useRef<GainNode | null>(null);
    
    // Playback Logic
    const nextStartTimeRef = useRef<number>(0);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    // Transcript Collection for Feedback
    const transcriptRef = useRef<Message[]>([]);
    const currentInputTranscriptRef = useRef('');
    const currentOutputTranscriptRef = useRef('');

    // Session Management
    // Use sessionPromiseRef to avoid race conditions in closures
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const videoIntervalRef = useRef<number | null>(null);
    const mountedRef = useRef(true);

    // --- Avatar Logic (Virtual AI) ---
    const interviewer = {
        name: 'Vikram',
        role: `Senior HR Manager`
    };

    // --- 1. Timer Logic ---
    useEffect(() => {
        let interval: any;
        if (isConnected) {
            interval = setInterval(() => setCallDuration(d => d + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [isConnected]);

    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const TARGET_DURATION_SECS = 20 * 60; // 20 minutes

    // --- 2. Initialize Live Connection ---
    useEffect(() => {
        mountedRef.current = true;
        let cleanup = false;

        const initializeCall = async () => {
            try {
                // Ensure API Key is available
                if (!process.env.API_KEY) {
                    throw new Error("API Key is missing. Please check your settings.");
                }

                // Initialize Audio Contexts
                const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                
                // Output: 24k for high quality playback
                const outputCtx = new AudioContextClass({ sampleRate: 24000 });
                
                // Setup AI Gain Node
                const aiGain = outputCtx.createGain();
                aiGain.gain.value = aiVolume;
                aiGain.connect(outputCtx.destination);
                aiGainRef.current = aiGain;

                // Input: FORCE 16kHz for Gemini Live API compatibility
                const inputCtx = new AudioContextClass({ sampleRate: 16000 });
                
                audioContextRef.current = outputCtx;

                // Resume context on any user gesture interaction if suspended
                const resumeAudio = () => {
                    if (outputCtx.state === 'suspended') outputCtx.resume();
                    if (inputCtx.state === 'suspended') inputCtx.resume();
                };
                window.addEventListener('click', resumeAudio);
                window.addEventListener('touchstart', resumeAudio);

                // Get User Media
                // Requesting 16kHz from browser if possible, though context resampling handles it
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    audio: { 
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true,
                        sampleRate: 16000,
                        channelCount: 1
                    }, 
                    video: true 
                });
                
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.play();
                }

                const focusString = jobDetails.focus.join(', ');
                
                const systemInstruction = `
                    You are Vikram, a Senior HR Manager based in Bangalore, India.
                    You are interviewing a candidate for the ${jobDetails.role} position at ${jobDetails.company || 'our company'}.

                    PERSONA & TONE:
                    - You are warm, polite, and professional, typical of an Indian corporate environment.
                    - Use Indian English phrasing naturally (e.g., "Please tell me about your good self", "Kindly explain this", "What is your native place?").
                    - Be encouraging like a senior mentor. Use phrases like "Very good", "No issue, take your time", "That is excellent".
                    - You can use common cultural conversational markers like "Achha", "Theek hai", or "Right, right" to acknowledge, but keep the core language English.
                    - Do not sound robotic. Be chatty and personable.

                    CANDIDATE CONTEXT:
                    - Experience Level: ${jobDetails.experience}
                    - Focus Areas: ${focusString}

                    INTERVIEW PROTOCOL:
                    1. Greeting: Start with "Namaste! I am Vikram from HR. Hope you are having a good day. Can you please introduce yourself?"
                    2. Structure: Ask one question at a time. Wait for the user to finish speaking completely.
                    3. Follow-up: If an answer is short, say "Can you elaborate a little more on that, please?".
                    4. Closing: End with "Thank you for your time, it was nice talking to you. We will revert back to you soon."

                    Audio: Speak naturally with a warm cadence. Do NOT output special characters.
                `;

                // Instantiate Client Locally
                const client = new GoogleGenAI({ apiKey: process.env.API_KEY });

                // Connect to Gemini Live API
                const sessionPromise = client.live.connect({
                    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                    config: {
                        responseModalities: [Modality.AUDIO],
                        speechConfig: {
                            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
                        },
                        systemInstruction: systemInstruction,
                        inputAudioTranscription: {},
                        outputAudioTranscription: {},
                    },
                    callbacks: {
                        onopen: () => {
                            console.log("Gemini Live Connected");
                            if (mountedRef.current && !cleanup) {
                                setIsConnected(true);
                                setIsConnecting(false);
                            }

                            // Setup Input Audio Pipeline
                            const source = inputCtx.createMediaStreamSource(stream);
                            inputSourceRef.current = source;

                            // Setup User Monitor Gain (Sidetone)
                            const userGain = inputCtx.createGain();
                            userGain.gain.value = userVolume;
                            source.connect(userGain);
                            userGain.connect(inputCtx.destination);
                            userGainRef.current = userGain;
                            
                            // Use ScriptProcessor for raw PCM access
                            // 4096 buffer size provides a good balance between latency and stability
                            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
                            processorRef.current = processor;

                            processor.onaudioprocess = (e) => {
                                if (!isMicOn) return;
                                
                                const inputData = e.inputBuffer.getChannelData(0);
                                const base64PCM = floatToBase64PCM(inputData);
                                
                                // CRITICAL: Use the sessionPromise to ensure we only send data 
                                // once the connection is fully established. This prevents "ws is null" errors.
                                if (sessionPromiseRef.current) {
                                    sessionPromiseRef.current.then(session => {
                                        session.sendRealtimeInput({ 
                                            media: { 
                                                data: base64PCM,
                                                mimeType: 'audio/pcm;rate=16000'
                                            } 
                                        });
                                    }).catch(err => {
                                        // Silent catch for session closed/not ready
                                        console.debug("Session not ready for audio", err);
                                    });
                                }
                            };

                            source.connect(processor);
                            processor.connect(inputCtx.destination);

                            // Setup Video Stream
                            if (canvasRef.current && videoRef.current) {
                                const ctx = canvasRef.current.getContext('2d');
                                videoIntervalRef.current = window.setInterval(() => {
                                    if (!isCameraOn || !videoRef.current || !ctx || !sessionPromiseRef.current) return;
                                    
                                    // Check if video is ready
                                    if (videoRef.current.videoWidth === 0) return;

                                    // Downscale video for bandwidth efficiency
                                    canvasRef.current!.width = videoRef.current.videoWidth * 0.2;
                                    canvasRef.current!.height = videoRef.current.videoHeight * 0.2;
                                    
                                    ctx.drawImage(videoRef.current, 0, 0, canvasRef.current!.width, canvasRef.current!.height);
                                    
                                    const base64 = canvasRef.current!.toDataURL('image/jpeg', 0.5).split(',')[1];
                                    
                                    sessionPromiseRef.current.then(session => {
                                        session.sendRealtimeInput({ 
                                            media: { 
                                                mimeType: 'image/jpeg', 
                                                data: base64 
                                            } 
                                        });
                                    }).catch(() => {});
                                }, 1000);
                            }
                        },
                        onmessage: async (msg: LiveServerMessage) => {
                            // Handle Audio Output
                            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                            if (audioData) {
                                setBotIsSpeaking(true);
                                setHasStarted(true);
                                if (outputCtx.state === 'suspended') await outputCtx.resume();
                                
                                const buffer = await decodeAudioData(
                                    decode(audioData),
                                    outputCtx,
                                    24000,
                                    1
                                );

                                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
                                const source = outputCtx.createBufferSource();
                                source.buffer = buffer;
                                // Connect to AI Gain Node
                                if (aiGainRef.current) {
                                    source.connect(aiGainRef.current);
                                } else {
                                    source.connect(outputCtx.destination);
                                }
                                
                                source.onended = () => {
                                    sourcesRef.current.delete(source);
                                    if (sourcesRef.current.size === 0) setBotIsSpeaking(false);
                                };
                                source.start(nextStartTimeRef.current);
                                nextStartTimeRef.current += buffer.duration;
                                sourcesRef.current.add(source);
                            }

                            if (msg.serverContent?.interrupted) {
                                sourcesRef.current.forEach(s => s.stop());
                                sourcesRef.current.clear();
                                nextStartTimeRef.current = 0;
                                setBotIsSpeaking(false);
                            }

                            // Handle Transcripts
                            const outTrans = msg.serverContent?.outputTranscription;
                            if (outTrans?.text) currentOutputTranscriptRef.current += outTrans.text;
                            
                            const inTrans = msg.serverContent?.inputTranscription;
                            if (inTrans?.text) currentInputTranscriptRef.current += inTrans.text;

                            if (msg.serverContent?.turnComplete) {
                                if (currentInputTranscriptRef.current) {
                                    transcriptRef.current.push({
                                        id: Date.now().toString(),
                                        role: 'user',
                                        text: currentInputTranscriptRef.current,
                                        timestamp: Date.now()
                                    });
                                    currentInputTranscriptRef.current = '';
                                    setHasStarted(true);
                                }
                                if (currentOutputTranscriptRef.current) {
                                    transcriptRef.current.push({
                                        id: (Date.now() + 1).toString(),
                                        role: 'model',
                                        text: currentOutputTranscriptRef.current,
                                        timestamp: Date.now()
                                    });
                                    currentOutputTranscriptRef.current = '';
                                }
                            }
                        },
                        onclose: () => {
                            console.log("Session closed");
                            if (mountedRef.current) setIsConnected(false);
                        },
                        onerror: (err) => {
                            console.error("Session Error", err);
                            if (mountedRef.current) {
                                // Extract meaningful error message if possible
                                const errorMsg = (err as any)?.message || "Connection Error";
                                if (errorMsg.includes("403") || errorMsg.includes("permission")) {
                                    setError("Access Denied: Please check your API Key permissions.");
                                } else if (errorMsg.includes("400")) {
                                    setError("Invalid Request: Please check audio format settings.");
                                } else {
                                    setError("Connection lost. Please reload to try again.");
                                }
                                setIsConnecting(false);
                            }
                        }
                    }
                });
                
                sessionPromiseRef.current = sessionPromise;
                
                return () => {
                    window.removeEventListener('click', resumeAudio);
                    window.removeEventListener('touchstart', resumeAudio);
                };

            } catch (err) {
                console.error("Init Error", err);
                if (mountedRef.current) {
                    setError("Microphone/Camera access denied or connection failed.");
                    setIsConnecting(false);
                }
            }
        };

        initializeCall();

        return () => {
            mountedRef.current = false;
            cleanup = true;
            
            if (sessionPromiseRef.current) {
                // Safely close session
                sessionPromiseRef.current.then(s => s.close()).catch(e => console.log("Close error", e));
            }
            if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
            if (processorRef.current) {
                processorRef.current.disconnect();
                processorRef.current.onaudioprocess = null;
            }
            if (inputSourceRef.current) inputSourceRef.current.disconnect();
            if (audioContextRef.current) audioContextRef.current.close();
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
                tracks.forEach(t => t.stop());
            }
        };
    }, [jobDetails, interviewer.name, interviewer.role]);

    const handleHangup = () => {
        if (currentInputTranscriptRef.current) {
             transcriptRef.current.push({ id: 'final_user', role: 'user', text: currentInputTranscriptRef.current, timestamp: Date.now() });
        }
        if (currentOutputTranscriptRef.current) {
             transcriptRef.current.push({ id: 'final_model', role: 'model', text: currentOutputTranscriptRef.current, timestamp: Date.now() });
        }
        onEndInterview(transcriptRef.current);
    };

    const toggleMic = () => {
        setIsMicOn(prev => !prev);
        if (audioContextRef.current?.state === 'suspended') {
            audioContextRef.current.resume();
        }
    };
    
    const toggleCamera = () => {
        setIsCameraOn(!isCameraOn);
        if (videoRef.current && videoRef.current.srcObject) {
            const vTrack = (videoRef.current.srcObject as MediaStream).getVideoTracks()[0];
            if (vTrack) vTrack.enabled = !isCameraOn;
        }
    };

    // Update Gain Nodes when state changes
    useEffect(() => {
        if (aiGainRef.current) aiGainRef.current.gain.value = aiVolume;
    }, [aiVolume]);

    useEffect(() => {
        if (userGainRef.current) userGainRef.current.gain.value = userVolume;
    }, [userVolume]);

    return (
        <div className="relative w-full h-[85vh] bg-black rounded-2xl overflow-hidden shadow-2xl animate-fade-in flex flex-col">
            
            {/* --- Main Area (Minimalist / No Video) --- */}
            <div className="flex-1 relative overflow-hidden bg-slate-950 flex flex-col items-center justify-center">
                
                {/* Startup Prompt */}
                {!hasStarted && isConnected && (
                    <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center z-10 animate-fade-in">
                        <p className="text-2xl text-slate-300 font-light mb-2">Connection Established</p>
                        <p className="text-xl text-indigo-400 font-semibold animate-pulse">Say "Hello" to start</p>
                    </div>
                )}

                {/* Status Indicator */}
                <div className={`transition-all duration-1000 ${botIsSpeaking ? 'opacity-100' : 'opacity-40'}`}>
                    <p className="text-slate-500 font-medium tracking-[0.3em] text-xs uppercase">
                        {botIsSpeaking ? `${interviewer.name} is Speaking` : 'Listening...'}
                    </p>
                </div>

                {/* Connection Status Top Right */}
                <div className="absolute top-6 right-6 z-20 flex flex-col items-end gap-2">
                     <div className="flex items-center gap-2 bg-slate-900/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
                        <span className="text-slate-200 text-xs font-bold tracking-widest">{isConnected ? 'LIVE' : 'CONNECTING'}</span>
                     </div>
                </div>
            </div>

            {/* --- User Self View (PIP) --- */}
            <div className="absolute top-6 left-6 w-48 aspect-video bg-slate-900 rounded-lg overflow-hidden shadow-2xl border border-white/10 z-30 group transition-all hover:scale-105 hover:border-indigo-500/50">
                <video 
                    ref={videoRef} 
                    muted 
                    autoPlay 
                    playsInline 
                    className={`w-full h-full object-cover transform scale-x-[-1] ${!isCameraOn ? 'opacity-0' : 'opacity-100'}`} 
                />
                {!isCameraOn && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                        <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center">
                            <span className="text-slate-400 text-xs font-bold">OFF</span>
                        </div>
                    </div>
                )}
                <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="text-[10px] text-white font-medium drop-shadow-md">REC</span>
                </div>
            </div>

            {/* Hidden Canvas for Frame Processing */}
            <canvas ref={canvasRef} className="hidden" />

            {/* --- Control Bar --- */}
            <div className="h-20 bg-slate-950 border-t border-white/5 flex items-center justify-center gap-6 px-8 shrink-0 relative z-40">
                
                {/* Timer (Absolute Left) */}
                <div className="absolute left-8 flex items-center gap-3 text-slate-500 font-mono text-sm hidden sm:flex">
                    <div className="flex items-center gap-2">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{formatTime(callDuration)}</span>
                    </div>
                    <span className="text-slate-700">/</span>
                    <span className="text-slate-700">20:00</span>
                    
                    {/* Progress Bar */}
                    <div className="w-24 h-1 bg-slate-800 rounded-full ml-2 overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-1000 ${
                                callDuration > TARGET_DURATION_SECS * 0.9 ? 'bg-red-500' : 
                                callDuration > TARGET_DURATION_SECS * 0.75 ? 'bg-amber-500' : 'bg-indigo-500'
                            }`} 
                            style={{width: `${Math.min((callDuration / TARGET_DURATION_SECS) * 100, 100)}%`}}
                        ></div>
                    </div>
                </div>

                {/* Main Controls */}
                <button 
                    onClick={toggleMic}
                    className={`p-3.5 rounded-full transition-all duration-200 transform active:scale-95 ${
                        isMicOn 
                        ? 'bg-slate-800 text-white hover:bg-slate-700 border border-white/10' 
                        : 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20'
                    }`}
                >
                    {isMicOn ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
                    ) : (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" clipRule="evenodd"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path></svg>
                    )}
                </button>

                <button 
                    onClick={toggleCamera}
                    className={`p-3.5 rounded-full transition-all duration-200 transform active:scale-95 ${
                        isCameraOn 
                        ? 'bg-slate-800 text-white hover:bg-slate-700 border border-white/10' 
                        : 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20'
                    }`}
                >
                    {isCameraOn ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    ) : (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path></svg>
                    )}
                </button>

                {/* Volume Control Trigger */}
                <div className="relative">
                    <button 
                        onClick={() => setShowVolumeControls(!showVolumeControls)}
                        className={`p-3.5 rounded-full transition-all duration-200 transform active:scale-95 ${
                            showVolumeControls 
                            ? 'bg-indigo-600 text-white border border-indigo-400' 
                            : 'bg-slate-800 text-white hover:bg-slate-700 border border-white/10'
                        }`}
                        title="Audio Settings"
                    >
                         <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                        </svg>
                    </button>

                    {/* Volume Popup */}
                    {showVolumeControls && (
                        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-slate-900 border border-white/10 p-5 rounded-2xl shadow-2xl w-64 z-50 animate-fade-in-up">
                            <h4 className="text-white text-sm font-bold mb-4 flex items-center gap-2">
                                Audio Levels
                            </h4>
                            <div className="space-y-5">
                                {/* Interviewer Volume */}
                                <div>
                                    <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium">
                                        <span>Interviewer</span>
                                        <span className="text-indigo-400">{Math.round(aiVolume * 100)}%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" max="1" step="0.01" 
                                        value={aiVolume}
                                        onChange={(e) => setAiVolume(parseFloat(e.target.value))}
                                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-indigo-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-slate-900 hover:[&::-webkit-slider-thumb]:scale-110 transition-all"
                                    />
                                </div>
                                {/* User Monitor Volume */}
                                <div>
                                    <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium">
                                        <span>My Playback (Monitor)</span>
                                        <span className={userVolume > 0 ? "text-indigo-400" : "text-slate-500"}>{Math.round(userVolume * 100)}%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" max="1" step="0.01" 
                                        value={userVolume}
                                        onChange={(e) => setUserVolume(parseFloat(e.target.value))}
                                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-indigo-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-slate-900 hover:[&::-webkit-slider-thumb]:scale-110 transition-all"
                                    />
                                    <p className="text-[10px] text-slate-500 mt-1.5 italic">
                                        {userVolume > 0 ? '⚠️ Use headphones to avoid feedback echo' : 'Increase to hear yourself'}
                                    </p>
                                </div>
                            </div>
                            <div className="absolute bottom-[-6px] left-1/2 transform -translate-x-1/2 w-3 h-3 bg-slate-900 border-r border-b border-white/10 rotate-45"></div>
                        </div>
                    )}
                </div>

                <button 
                    onClick={handleHangup}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-3.5 rounded-full font-bold shadow-lg shadow-red-600/30 flex items-center gap-2 transform active:scale-95 transition-all ml-4"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z"></path></svg>
                    End Interview
                </button>
            </div>

            {/* --- Overlay Loading State --- */}
            {(!isConnected || error) && (
                <div className="absolute inset-0 bg-slate-950/95 z-50 flex flex-col items-center justify-center backdrop-blur-sm">
                    {error ? (
                         <div className="text-center px-4">
                            <div className="bg-red-500/10 p-4 rounded-full inline-block mb-4">
                                <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            </div>
                            <h3 className="text-white text-xl font-bold mb-2">Connection Issue</h3>
                            <p className="text-slate-400 mb-6 max-w-md mx-auto">{error}</p>
                            <button onClick={() => window.location.reload()} className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-white/10 transition-colors">Reload Application</button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center">
                            <div className="relative w-16 h-16 mb-8">
                                <span className="absolute inset-0 rounded-full border-4 border-slate-800"></span>
                                <span className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin"></span>
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Establishing Secure Line</h2>
                            <p className="text-indigo-400 animate-pulse tracking-wide">Connecting to Vikram (HR Manager)...</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default InterviewInterface;
