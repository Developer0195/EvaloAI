
import React, { useState } from 'react';
import { AcademicCapIcon, SparklesIcon, MicrophoneIcon } from './icons';
import InterviewInterface from './InterviewInterface';
import FeedbackReport from './FeedbackReport';
import { Message, FeedbackData, JobDetails } from '../types';
import { analyzeInterviewSession } from '../services/geminiService';

interface InterviewPrepProps {
    userName: string;
}

const InterviewPrep: React.FC<InterviewPrepProps> = ({ userName }) => {
    const [step, setStep] = useState<'setup' | 'interview' | 'analyzing' | 'report'>('setup');
    const [jobDetails, setJobDetails] = useState<JobDetails>({
        role: 'Frontend Developer',
        experience: 'Mid-Level',
        focus: ['Technical'],
        company: ''
    });
    
    const [transcript, setTranscript] = useState<Message[]>([]);
    const [feedbackData, setFeedbackData] = useState<FeedbackData | null>(null);

    const handleStartInterview = () => {
        setStep('interview');
    };

    const handleEndInterview = async (messages: Message[]) => {
        setTranscript(messages);
        setStep('analyzing');
        
        try {
            const result = await analyzeInterviewSession(messages);
            setFeedbackData(result.summary);
            setTranscript(result.enrichedTranscript); // Use transcript with annotations
            setStep('report');
        } catch (error) {
            console.error("Analysis failed", error);
            // Fallback empty state
            setFeedbackData({
                score: 0,
                summary: "Could not generate analysis. Please try again.",
                behavioralAnalysis: { eyeContact: "N/A", facialExpressions: "N/A", toneOfVoice: "N/A", stressLevel: "N/A" },
                strengths: [],
                improvements: []
            });
            setStep('report');
        }
    };

    const handleRestart = () => {
        setStep('setup');
        setTranscript([]);
        setFeedbackData(null);
    };

    return (
        <div className="flex-1 bg-slate-50 relative overflow-hidden flex flex-col h-full font-sans">
            {/* Background Gradients */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-200/40 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-200/40 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
            </div>

            {/* Header */}
            <div className="bg-white/80 backdrop-blur-md border-b border-white/50 p-4 flex justify-between items-center shadow-sm z-20 sticky top-0">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-xl shadow-lg shadow-indigo-200">
                        <MicrophoneIcon className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-800 tracking-tight">Interview Coach</h2>
                        <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${step === 'interview' ? 'bg-red-500 animate-pulse' : 'bg-slate-300'}`}></span>
                            {step === 'interview' ? 'Live Session' : step === 'report' ? 'Feedback Report' : 'Preparation'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scroll-smooth z-10 relative">
                <div className="max-w-5xl mx-auto h-full flex flex-col justify-center">
                    
                    {/* STEP 1: SETUP */}
                    {step === 'setup' && (
                        <div className="flex-1 flex items-center justify-center py-10">
                            <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white p-8 w-full max-w-lg text-center relative overflow-hidden animate-in fade-in zoom-in duration-500">
                                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                                
                                <div className="w-24 h-24 bg-gradient-to-tr from-indigo-50 to-purple-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ring-1 ring-black/5">
                                    <AcademicCapIcon className="h-12 w-12 text-indigo-600" />
                                </div>
                                
                                <h3 className="text-3xl font-extrabold text-slate-800 mb-2 tracking-tight">Real-Time Interview</h3>
                                <p className="text-slate-500 mb-8 font-medium">Practice with our AI using voice and video. Get instant feedback on your performance.</p>
                                
                                <div className="space-y-5 text-left bg-white/50 p-6 rounded-2xl border border-white/60 shadow-inner">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Target Role</label>
                                        <input 
                                            type="text" 
                                            value={jobDetails.role}
                                            onChange={(e) => setJobDetails({...jobDetails, role: e.target.value})}
                                            className="w-full p-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm font-semibold text-slate-700"
                                            placeholder="e.g. Product Manager"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Level</label>
                                            <div className="relative">
                                                <select 
                                                    value={jobDetails.experience}
                                                    onChange={(e) => setJobDetails({...jobDetails, experience: e.target.value})}
                                                    className="w-full p-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none appearance-none font-semibold text-slate-700 shadow-sm"
                                                >
                                                    <option>Entry-Level</option>
                                                    <option>Mid-Level</option>
                                                    <option>Senior</option>
                                                    <option>Executive</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Focus</label>
                                            <div className="relative">
                                                <select 
                                                    value={jobDetails.focus[0]}
                                                    onChange={(e) => setJobDetails({...jobDetails, focus: [e.target.value]})}
                                                    className="w-full p-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none appearance-none font-semibold text-slate-700 shadow-sm"
                                                >
                                                    <option>Technical</option>
                                                    <option>Behavioral</option>
                                                    <option>System Design</option>
                                                    <option>Situational</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    onClick={handleStartInterview}
                                    className="w-full mt-8 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-4 rounded-xl shadow-xl shadow-indigo-200 hover:shadow-2xl hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
                                >
                                    <MicrophoneIcon className="w-5 h-5" />
                                    Start Live Session
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: LIVE INTERVIEW */}
                    {step === 'interview' && (
                        <div className="animate-in fade-in zoom-in duration-300 h-full flex flex-col justify-center">
                            <InterviewInterface 
                                jobDetails={jobDetails}
                                onEndInterview={handleEndInterview}
                            />
                        </div>
                    )}

                    {/* STEP 3: ANALYZING */}
                    {step === 'analyzing' && (
                        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-500">
                            <div className="relative w-32 h-32 mb-8">
                                <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <SparklesIcon className="w-12 h-12 text-indigo-600 animate-pulse" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">Analyzing Session</h2>
                            <p className="text-slate-500 text-center max-w-md">
                                Nexus AI is processing your audio, tone, and answers to generate a comprehensive report...
                            </p>
                        </div>
                    )}

                    {/* STEP 4: REPORT */}
                    {step === 'report' && feedbackData && (
                        <FeedbackReport 
                            data={feedbackData}
                            messages={transcript}
                            onRestart={handleRestart}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default InterviewPrep;
