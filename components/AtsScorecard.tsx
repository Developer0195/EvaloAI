
import React, { useState, useEffect } from 'react';
import { ResumeData } from '../types';
import { SparklesIcon, CheckCircleIcon, ExclamationTriangleIcon, ExclamationCircleIcon, ClipboardCheckIcon } from './icons';
import { generateAtsCritique } from '../services/geminiService';

interface Props {
  data: ResumeData;
  onClose: () => void;
  onOptimize: (issues: string[]) => void;
  isOptimizing?: boolean;
}

interface FeedbackItem {
    type: 'critical' | 'warning' | 'success';
    message: string;
    deduction?: number;
}

export const AtsScorecard: React.FC<Props> = ({ data, onClose, onOptimize, isOptimizing = false }) => {
  const [aiCritique, setAiCritique] = useState<string[]>([]);
  const [isLoadingCritique, setIsLoadingCritique] = useState(true);

  // Load AI Critique on Mount
  useEffect(() => {
    let mounted = true;
    const fetchCritique = async () => {
        try {
            const json = JSON.stringify({ experience: data.experience, summary: data.summary, skills: data.skills });
            const critique = await generateAtsCritique(json);
            if (mounted) {
                setAiCritique(critique);
                setIsLoadingCritique(false);
            }
        } catch (e) {
            if (mounted) setIsLoadingCritique(false);
        }
    };
    fetchCritique();
    return () => { mounted = false; };
  }, [data]);

  const analyze = () => {
    let score = 100;
    const feedback: FeedbackItem[] = [];

    // 1. Contact Info
    if (!data.email || !data.phone || !data.location) {
        score -= 20;
        feedback.push({ type: 'critical', message: "Incomplete Contact Info: Email, Phone, and Location are mandatory for parsing." });
    } else {
        feedback.push({ type: 'success', message: "Contact Information is complete." });
    }
    
    if (data.email && !data.email.includes('@')) {
        score -= 5;
        feedback.push({ type: 'warning', message: "Invalid Email format detected." });
    }

    if (!data.linkedin) {
        score -= 10;
        feedback.push({ type: 'warning', message: "Missing LinkedIn profile. ATS algorithms often rank profiles with verified social links higher." });
    }

    // 2. Summary
    if (!data.summary) {
        score -= 20;
        feedback.push({ type: 'critical', message: "Missing Professional Summary. This is a primary keyword injection zone." });
    } else if (data.summary.length < 150) {
        score -= 10;
        feedback.push({ type: 'warning', message: "Summary is too short/vague. Aim for 3-4 sentences (approx 50 words) with specific role keywords." });
    } else {
        feedback.push({ type: 'success', message: "Professional Summary is of good length." });
    }

    // 3. Experience Analysis
    if (data.experience.length === 0) {
        score -= 40;
        feedback.push({ type: 'critical', message: "No Experience listed. Your resume will likely be rejected immediately." });
    } else {
        const descriptions = data.experience.map(exp => exp.description || "").join(" ").toLowerCase();
        
        // Metric Check: Looks for %, $, numbers, or result verbs
        const metricRegex = /\d+%|\$\d+|\d+k\+|increased|reduced|improved|saved|generated|accelerated/i;
        const hasMetrics = data.experience.some(exp => metricRegex.test(exp.description || ""));
        
        // Passive Voice Check
        const passiveRegex = /responsible for|duties included|helped|assisted|worked on/i;
        const hasPassiveVoice = passiveRegex.test(descriptions);

        if (!hasMetrics) {
            score -= 20;
            feedback.push({ type: 'critical', message: "Lack of quantifiable results. You MUST prove impact using numbers (%, $)." });
        } else {
            feedback.push({ type: 'success', message: "Experience section includes result-oriented language." });
        }

        if (hasPassiveVoice) {
            score -= 15;
            feedback.push({ type: 'warning', message: "Weak language detected. Replace 'Responsible for', 'Helped', etc. with power verbs like 'Orchestrated' or 'Engineered'." });
        }
        
        // Formatting Check
        const hasBullets = data.experience.some(exp => (exp.description || "").includes('\n'));
        if (!hasBullets) {
            score -= 10;
            feedback.push({ type: 'warning', message: "Formatting Issue: Use standard bullet points (newlines) for correct ATS parsing." });
        }
    }

    // 4. Education
    if (data.education.length === 0) {
        score -= 10;
        feedback.push({ type: 'warning', message: "Missing Education section. Even if self-taught, include certifications or coursework." });
    }

    // 5. Skills
    if (data.skills.length < 5) {
        score -= 15;
        feedback.push({ type: 'warning', message: "Skill section is too sparse. Add at least 8-10 core technical/hard skills." });
    } else {
        feedback.push({ type: 'success', message: "Skills section is well-populated." });
    }

    // 6. Template Compatibility
    if (data.templateId === 'ats-simple') {
        feedback.push({ type: 'success', message: "ATS-Friendly Template selected." });
    } else if (data.templateId === 'modern') {
        score -= 10;
        feedback.push({ type: 'warning', message: "Layout Risk: Two-column layouts with sidebars often break older parsers. Consider 'ATS Friendly' template." });
    }

    return { score: Math.max(0, score), feedback };
  };

  const { score, feedback } = analyze();
  
  const scoreColor = score >= 85 ? 'text-emerald-600' : score >= 65 ? 'text-amber-500' : 'text-rose-600';
  const ringColor = score >= 85 ? 'text-emerald-500' : score >= 65 ? 'text-amber-500' : 'text-rose-500';

  const criticalIssues = feedback.filter(f => f.type === 'critical');
  const warnings = feedback.filter(f => f.type === 'warning');
  const successes = feedback.filter(f => f.type === 'success');
  const allIssues = [...criticalIssues, ...warnings].map(f => f.message);

  const handleOptimizeClick = (e: React.MouseEvent) => {
      e.preventDefault(); // Prevent accidental form submission
      onOptimize(allIssues);
  };

  return (
      <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    ATS Compatibility Report
                </h2>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-2xl leading-none">&times;</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
                <div className="flex flex-col md:flex-row gap-8 items-start mb-8">
                    {/* Score Circle */}
                    <div className="flex-shrink-0 mx-auto md:mx-0">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                             <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                <path className="text-slate-100 dark:text-slate-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                <path className={ringColor} strokeDasharray={`${score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                            </svg>
                            <div className={`absolute text-4xl font-bold ${scoreColor}`}>{score}</div>
                        </div>
                        <div className="text-center mt-2 font-bold text-sm text-slate-500">Total Score</div>
                    </div>

                    {/* Summary & Action */}
                    <div className="flex-1 w-full">
                        {score < 90 ? (
                             <div className="bg-indigo-50 dark:bg-indigo-900/20 p-5 rounded-xl border border-indigo-100 dark:border-indigo-800 w-full">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-indigo-600 rounded-full text-white shadow-sm flex-shrink-0">
                                        <SparklesIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-indigo-900 dark:text-indigo-200 text-lg">AI Optimization Available</h3>
                                        <p className="text-sm text-indigo-700 dark:text-indigo-300 mt-1 mb-4 leading-relaxed">
                                            We found {allIssues.length} issues impacting your score. We can rewrite your experience with detailed metrics, fix keywords, and apply an ATS-safe template.
                                        </p>
                                        <button 
                                            type="button"
                                            onClick={handleOptimizeClick}
                                            disabled={isOptimizing}
                                            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm shadow-md transition-all flex items-center gap-2 hover:translate-y-[-1px] disabled:opacity-70 disabled:cursor-not-allowed"
                                        >
                                            {isOptimizing ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                    Optimizing...
                                                </>
                                            ) : (
                                                <>
                                                    <ClipboardCheckIcon className="w-4 h-4" />
                                                    Proceed to Fix & Optimize
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-5 rounded-xl border border-emerald-100 dark:border-emerald-800 flex items-center gap-4">
                                <div className="p-3 bg-emerald-100 dark:bg-emerald-800 rounded-full text-emerald-600 dark:text-emerald-200">
                                    <CheckCircleIcon className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-emerald-900 dark:text-emerald-200 text-lg">Excellent Score!</h3>
                                    <p className="text-emerald-700 dark:text-emerald-300 text-sm">Your resume is highly optimized for Applicant Tracking Systems.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* AI Critique Section */}
                <div className="mb-8">
                     <h3 className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-3 flex items-center gap-2 border-b border-indigo-100 dark:border-indigo-900 pb-2">
                        <SparklesIcon className="w-4 h-4" /> AI Strategic Analysis
                     </h3>
                     {isLoadingCritique ? (
                         <div className="space-y-2 animate-pulse">
                             <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-3/4"></div>
                             <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/2"></div>
                             <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3"></div>
                         </div>
                     ) : (
                         <div className="bg-indigo-50/50 dark:bg-indigo-900/10 rounded-xl p-4 border border-indigo-50 dark:border-indigo-900/20 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                             {aiCritique.length > 0 ? (
                                 <ul className="space-y-2">
                                     {aiCritique.map((critique, i) => (
                                         <li key={i} className="flex gap-2">
                                             <span className="text-indigo-500">•</span>
                                             <span>{critique}</span>
                                         </li>
                                     ))}
                                 </ul>
                             ) : (
                                 <p>No major strategic issues found.</p>
                             )}
                         </div>
                     )}
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">Detailed Breakdown</h3>
                    {criticalIssues.length > 0 && (
                        <div className="space-y-3">
                            {criticalIssues.map((item, i) => (
                                <div key={i} className="flex gap-3 bg-red-50 dark:bg-red-900/10 p-3 rounded-lg border border-red-100 dark:border-red-800/30">
                                    <ExclamationCircleIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                                    <span className="text-sm text-red-700 dark:text-red-300 font-medium">{item.message}</span>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    {warnings.length > 0 && (
                        <div className="space-y-3">
                            {warnings.map((item, i) => (
                                <div key={i} className="flex gap-3 bg-amber-50 dark:bg-amber-900/10 p-3 rounded-lg border border-amber-100 dark:border-amber-800/30">
                                    <ExclamationTriangleIcon className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                    <span className="text-sm text-amber-700 dark:text-amber-300 font-medium">{item.message}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {successes.length > 0 && (
                        <div className="space-y-3">
                            {successes.map((item, i) => (
                                <div key={i} className="flex gap-3 bg-emerald-50 dark:bg-emerald-900/10 p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/30">
                                    <CheckCircleIcon className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                                    <span className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">{item.message}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
  );
};
