
import { GoogleGenAI, Type } from "@google/genai";
import { Message, FeedbackData } from "../types";

// Client-side AI initialization
let clientAi: GoogleGenAI | null = null;
try {
    if (process.env.API_KEY) {
        clientAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
} catch (e) {
    console.warn("Client-side AI init failed", e);
}

// --- MOCK DATA FOR FALLBACKS (When API Key is missing) ---
const MOCK_JOBS = [
    {
        id: 'mock-1',
        jobTitle: 'Senior React Developer',
        companyName: 'TechFlow Systems',
        location: 'Remote',
        salary: '$120,000 - $150,000',
        description: 'We are looking for an experienced React developer to lead our frontend team. Proficiency in TypeScript, Next.js, and Tailwind CSS is required. You will be responsible for architecting scalable UI components.',
        skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux'],
        platform: 'LinkedIn',
        url: 'https://www.linkedin.com/jobs',
        postedDate: '2 days ago'
    },
    {
        id: 'mock-2',
        jobTitle: 'Frontend Engineer',
        companyName: 'Creative Pulse',
        location: 'New York, NY',
        salary: '$100,000 - $130,000',
        description: 'Join our creative agency to build stunning web experiences for top-tier clients. We value eye for design and attention to detail. Experience with Framer Motion and GSAP is a plus.',
        skills: ['JavaScript', 'React', 'CSS3', 'Animation', 'Figma'],
        platform: 'Indeed',
        url: 'https://www.indeed.com/',
        postedDate: '1 day ago'
    },
    {
        id: 'mock-3',
        jobTitle: 'Full Stack Developer',
        companyName: 'Nebula Startups',
        location: 'San Francisco, CA',
        salary: '$140,000 - $180,000',
        description: 'Early-stage startup looking for a generalist hacker. You will work across the stack from Node.js backend to React frontend. Equity options available.',
        skills: ['Node.js', 'React', 'PostgreSQL', 'AWS', 'Docker'],
        platform: 'Y Combinator',
        url: 'https://www.ycombinator.com/jobs',
        postedDate: 'Just now'
    },
    {
        id: 'mock-4',
        jobTitle: 'UI/UX Designer',
        companyName: 'Designify',
        location: 'Austin, TX',
        salary: '$90,000 - $115,000',
        description: 'We need a product designer who can code. You will be designing interfaces in Figma and implementing them in React.',
        skills: ['Figma', 'React', 'UI Design', 'Prototyping'],
        platform: 'Dribbble',
        url: 'https://dribbble.com/jobs',
        postedDate: '3 days ago'
    }
];

// --- Job Search ---
export const generateJobs = async (query: string, platform: string, location: string = "") => {
    // 1. Try Client-Side (Preferred)
    if (clientAi) {
        try {
            const prompt = `Generate 8 REALISTIC job listings for "${query}" located in "${location}" specifically found on "${platform}".
            Also provide 3 related search suggestions.
            Return JSON with properties: jobs (array), suggestions (array string).
            Job object: jobTitle, companyName, location, salary, description, skills (array), url, platform, postedDate.`;
            
            const response = await clientAi.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: { 
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            jobs: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        jobTitle: { type: Type.STRING },
                                        companyName: { type: Type.STRING },
                                        location: { type: Type.STRING },
                                        salary: { type: Type.STRING },
                                        description: { type: Type.STRING },
                                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                                        url: { type: Type.STRING },
                                        platform: { type: Type.STRING },
                                        postedDate: { type: Type.STRING }
                                    }
                                }
                            },
                            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
                        }
                    }
                }
            });
            
            const data = JSON.parse(response.text || "{}");
            const jobs = (data.jobs || []).map((j: any) => ({
                ...j,
                id: Math.random().toString(36).substr(2, 9),
                platform: j.platform || platform,
                url: j.url || `https://www.google.com/search?q=${encodeURIComponent((j.jobTitle || query) + " " + (j.companyName || "") + " jobs")}`
            }));
            return { jobs, suggestions: data.suggestions || [] };
        } catch (e) {
            console.warn("Client-side job generation failed.", e);
        }
    }

    // 2. Fallback Mock Data
    console.warn("Using mock data for job search.");
    const q = query.toLowerCase();
    const filteredMocks = MOCK_JOBS.map(job => ({
        ...job,
        location: location || job.location,
        jobTitle: job.jobTitle.toLowerCase().includes(q) ? job.jobTitle : `${query} (${job.jobTitle})`
    }));

    return { 
        jobs: filteredMocks, 
        suggestions: [`${query} Remote`, `Senior ${query}`, `${query} Startup`] 
    };
};

// --- Chatbot ---
export const getChatbotResponse = async (history: any[], newMessage: string) => {
    if (clientAi) {
        try {
            const contents = [...history, { role: 'user', parts: [{ text: newMessage }] }];
            const response = await clientAi.models.generateContent({
                model: "gemini-2.5-flash",
                contents: contents,
                config: { systemInstruction: "You are Evalo, a helpful Career Coach AI." }
            });
            return response.text || "I couldn't generate a response.";
        } catch (e) {
            console.error("Client-side chat failed", e);
        }
    }
    return "I'm currently in offline demo mode. I can answer basic questions!";
};

// --- Resume Analysis ---
export const analyzeResume = async (resumeText: string) => {
    if (clientAi) {
        try {
            const prompt = `You are an ATS expert. Analyze this resume text: "${resumeText.slice(0, 30000)}". Return structured JSON analysis.`;
            const response = await clientAi.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            parsed_profile: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    email: { type: Type.STRING },
                                    phone: { type: Type.STRING },
                                    location: { type: Type.STRING },
                                    website: { type: Type.STRING },
                                    linkedin: { type: Type.STRING },
                                    role: { type: Type.STRING },
                                    summary: { type: Type.STRING },
                                    experience: {
                                        type: Type.ARRAY,
                                        items: {
                                            type: Type.OBJECT,
                                            properties: {
                                                company: { type: Type.STRING },
                                                position: { type: Type.STRING },
                                                startDate: { type: Type.STRING },
                                                endDate: { type: Type.STRING },
                                                current: { type: Type.BOOLEAN },
                                                description: { type: Type.STRING },
                                            }
                                        },
                                    },
                                    education: {
                                        type: Type.ARRAY,
                                        items: {
                                            type: Type.OBJECT,
                                            properties: {
                                                school: { type: Type.STRING },
                                                degree: { type: Type.STRING },
                                                field: { type: Type.STRING },
                                                graduationDate: { type: Type.STRING },
                                            }
                                        },
                                    },
                                    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                                }
                            },
                            score: { type: Type.NUMBER },
                            score_breakdown: {
                                type: Type.OBJECT,
                                properties: {
                                    impact: { type: Type.NUMBER },
                                    keywords: { type: Type.NUMBER },
                                    formatting: { type: Type.NUMBER },
                                }
                            },
                            critical_issues: { type: Type.ARRAY, items: { type: Type.STRING } },
                            missing_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                            top_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                            refined_summary: { type: Type.STRING },
                        }
                    }
                }
            });
            return JSON.parse(response.text || "{}");
        } catch (e) {
            console.error("Client-side resume analysis failed", e);
        }
    }

    // Return Mock Analysis
    return {
        parsed_profile: { 
            name: "John Doe (Demo)", 
            email: "john@example.com",
            role: "Software Developer",
            summary: "This is a demo parsed summary because the AI service is unreachable.",
            experience: [],
            education: [],
            skills: ["Demo Skill 1", "Demo Skill 2"]
        },
        score: 75,
        score_breakdown: { impact: 25, keywords: 25, formatting: 25 },
        critical_issues: ["Demo Mode: AI unavailable"],
        missing_keywords: ["Java", "Python"],
        refined_summary: "Demo refined summary."
    };
};

// --- Other helpers ---
const safeGenerate = async (prompt: string, json = false) => {
    if (!clientAi) return json ? {} : "";
    try {
        const config = json ? { responseMimeType: "application/json" } : undefined;
        const response = await clientAi.models.generateContent({ 
            model: "gemini-2.5-flash", 
            contents: prompt,
            config 
        });
        return json ? JSON.parse(response.text || "{}") : response.text;
    } catch (e) {
        return json ? {} : "";
    }
}

export const generateProfessionalSummary = async (history: string, experienceLevel: string, skills: string) => {
    const prompt = `Write a resume summary for a ${experienceLevel}. History: ${history}. Skills: ${skills}. Under 60 words.`;
    return await safeGenerate(prompt);
};

export const optimizeJobDescription = async (description: string, role: string) => {
    const prompt = `Rewrite these resume bullets for a ${role} to be ATS-friendly: "${description}". Return bullets.`;
    return await safeGenerate(prompt);
};

export const suggestSkills = async (role: string, context: string) => {
    const prompt = `Suggest 10 skills for ${role}. Context: ${context}. JSON array of strings.`;
    const res = await safeGenerate(prompt, true);
    return Array.isArray(res) ? res : [];
};

export const generateFresherProfile = async (degree: string, field: string) => {
    const prompt = `Generate resume profile for fresher with ${degree} in ${field}. JSON: { "summary": "...", "skills": [], "projects": [{ "title": "...", "role": "...", "description": "..." }] }`;
    return await safeGenerate(prompt, true);
};

export const generateFresherObjective = async (degree: string, field: string, skills: string, projects: string) => {
    const prompt = `Write career objective for fresher: ${degree} in ${field}. Skills: ${skills}. Projects: ${projects}. Under 50 words.`;
    return await safeGenerate(prompt);
};

export const generateAtsCritique = async (resumeJson: string) => {
    const prompt = `Analyze this resume JSON for ATS issues. Return JSON array of strings. JSON: ${resumeJson}`;
    const res = await safeGenerate(prompt, true);
    return Array.isArray(res) ? res : ["Could not generate critique."];
};

export const autoOptimizeResume = async (currentData: any, issues: string[]) => {
    const prompt = `Rewrite 'summary' and 'experience' in this JSON to address these issues: ${JSON.stringify(issues)}. JSON: ${JSON.stringify(currentData)}. Return full JSON.`;
    return await safeGenerate(prompt, true);
};

export const analyzeInterviewSession = async (transcript: Message[]): Promise<{ summary: FeedbackData; enrichedTranscript: Message[] }> => {
    if (clientAi) {
        try {
            const prompt = `You are a strict Interview Coach. Analyze this transcript: ${JSON.stringify(transcript)}.
            Provide structured feedback based on the candidates responses. Infer behavioral traits from the text context.`;

            const response = await clientAi.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            summary: {
                                type: Type.OBJECT,
                                properties: {
                                    score: { type: Type.NUMBER },
                                    summary: { type: Type.STRING },
                                    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    behavioralAnalysis: {
                                        type: Type.OBJECT,
                                        properties: {
                                            eyeContact: { type: Type.STRING },
                                            facialExpressions: { type: Type.STRING },
                                            toneOfVoice: { type: Type.STRING },
                                            stressLevel: { type: Type.STRING },
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            });
            const result = JSON.parse(response.text || "{}");
            
            const safeSummary: FeedbackData = {
                score: result.summary?.score || 0,
                summary: result.summary?.summary || "No detailed summary available.",
                strengths: result.summary?.strengths || [],
                improvements: result.summary?.improvements || [],
                behavioralAnalysis: {
                    eyeContact: result.summary?.behavioralAnalysis?.eyeContact || "N/A",
                    facialExpressions: result.summary?.behavioralAnalysis?.facialExpressions || "N/A",
                    toneOfVoice: result.summary?.behavioralAnalysis?.toneOfVoice || "N/A",
                    stressLevel: result.summary?.behavioralAnalysis?.stressLevel || "N/A",
                }
            };

            return { 
                summary: safeSummary,
                enrichedTranscript: transcript 
            };
        } catch (e) {
            console.error("AI Analysis failed", e);
        }
    }

    return { 
        summary: { 
            score: 78, 
            summary: "This is a simulated report because the AI service is unreachable.", 
            strengths: ["Clear articulation", "Polite tone"], 
            improvements: ["Provide more STAR examples"], 
            behavioralAnalysis: { 
                stressLevel: "Low", 
                eyeContact: "Good", 
                facialExpressions: "Neutral", 
                toneOfVoice: "Steady" 
            } 
        }, 
        enrichedTranscript: transcript 
    };
};
