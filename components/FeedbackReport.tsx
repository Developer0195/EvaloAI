
import React from 'react';
import { FeedbackData, Message } from '../types';
import { CheckCircleIcon, ExclamationTriangleIcon, SparklesIcon, RefreshIcon } from './icons';

interface FeedbackReportProps {
  data: FeedbackData;
  messages: Message[];
  onRestart: () => void;
}

const FeedbackReport: React.FC<FeedbackReportProps> = ({ data, messages, onRestart }) => {
  // Helper to find the question preceding an answer
  const getQuestionForAnswer = (answerIndex: number) => {
    for (let i = answerIndex - 1; i >= 0; i--) {
        if (messages[i].role === 'model') {
            return messages[i].text;
        }
    }
    return "Unknown Question";
  };

  const scoreColor = data.score > 75 ? 'text-indigo-600' : data.score > 50 ? 'text-amber-500' : 'text-rose-500';
  const ringColor = data.score > 75 ? 'text-indigo-500' : data.score > 50 ? 'text-amber-500' : 'text-rose-500';

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
      {/* Header Section */}
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-extrabold text-slate-900">Performance Report</h2>
        <p className="text-slate-500">Here's how you performed in your mock interview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Score Card */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 flex flex-col items-center justify-center min-h-[300px]">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">Overall Score</h3>
          <div className="relative w-40 h-40 flex items-center justify-center">
             <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                <path className={ringColor} strokeDasharray={`${data.score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
             <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className={`text-5xl font-bold ${scoreColor}`}>
                    {data.score}
                </span>
                <span className="text-sm text-slate-400">/ 100</span>
             </div>
          </div>
          <p className="text-center text-sm text-slate-500 mt-4 font-medium">
            {data.score > 80 ? 'Excellent! You are ready.' : data.score > 60 ? 'Good, but needs polish.' : 'Keep practicing!'}
          </p>
        </div>

        {/* Summary Card */}
        <div className="md:col-span-2 bg-white p-8 rounded-2xl shadow-lg border border-slate-100 flex flex-col justify-center">
            <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
                <SparklesIcon className="h-5 w-5 text-indigo-500" />
                Executive Summary
            </h3>
            <p className="text-slate-600 leading-relaxed text-lg">
                {data.summary}
            </p>
        </div>
      </div>

      {/* Behavioral Analysis Section */}
      {data.behavioralAnalysis && (
        <div className="bg-gradient-to-br from-indigo-900 to-slate-800 rounded-2xl shadow-xl overflow-hidden text-white">
            <div className="p-6 border-b border-indigo-700/50 flex items-center gap-3">
                 <div className="bg-indigo-500/20 p-2 rounded-lg">
                    <SparklesIcon className="h-5 w-5 text-indigo-300" />
                 </div>
                 <h3 className="text-xl font-bold">Behavioral & Non-Verbal Analysis</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
                <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <h4 className="text-xs uppercase tracking-wider text-indigo-300 font-bold mb-2">Eye Contact & Focus</h4>
                    <p className="text-sm text-slate-200">{data.behavioralAnalysis.eyeContact}</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <h4 className="text-xs uppercase tracking-wider text-indigo-300 font-bold mb-2">Facial Expressions</h4>
                    <p className="text-sm text-slate-200">{data.behavioralAnalysis.facialExpressions}</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <h4 className="text-xs uppercase tracking-wider text-indigo-300 font-bold mb-2">Tone of Voice</h4>
                    <p className="text-sm text-slate-200">{data.behavioralAnalysis.toneOfVoice}</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <h4 className="text-xs uppercase tracking-wider text-indigo-300 font-bold mb-2">Stress Level</h4>
                    <div className="flex items-center gap-2 mt-1">
                        <span className={`w-3 h-3 rounded-full ${
                            data.behavioralAnalysis.stressLevel.toLowerCase().includes('low') ? 'bg-green-400' :
                            data.behavioralAnalysis.stressLevel.toLowerCase().includes('high') ? 'bg-red-400' : 'bg-yellow-400'
                        }`}></span>
                        <p className="text-lg font-bold">{data.behavioralAnalysis.stressLevel}</p>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
            <h3 className="text-lg font-bold text-green-800 mb-4 flex items-center gap-2">
                <CheckCircleIcon className="h-5 w-5" />
                Strengths
            </h3>
            <ul className="space-y-3">
                {data.strengths.map((point, i) => (
                    <li key={i} className="flex items-start gap-2 text-green-700 text-sm font-medium">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0"></span>
                        {point}
                    </li>
                ))}
            </ul>
        </div>

        {/* Improvements */}
        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
            <h3 className="text-lg font-bold text-amber-800 mb-4 flex items-center gap-2">
                <ExclamationTriangleIcon className="h-5 w-5" />
                Areas for Improvement
            </h3>
            <ul className="space-y-3">
                {data.improvements.map((point, i) => (
                    <li key={i} className="flex items-start gap-2 text-amber-800 text-sm font-medium">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0"></span>
                        {point}
                    </li>
                ))}
            </ul>
        </div>
      </div>

      {/* Transcript & Feedback */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                Detailed Transcript Analysis
            </h3>
        </div>
        <div className="divide-y divide-slate-100">
            {messages.map((msg, idx) => {
                if (msg.role !== 'user') return null;
                const question = getQuestionForAnswer(idx);
                return (
                    <div key={msg.id} className="p-6 hover:bg-slate-50 transition-colors">
                        <div className="mb-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Question</span>
                            <p className="text-slate-800 font-medium mt-1 text-sm">{question}</p>
                        </div>
                        <div className="mb-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Your Answer</span>
                            <div className="bg-slate-50 border-l-4 border-indigo-500 p-4 mt-1 rounded-r-lg">
                                <p className="text-slate-600 text-sm italic leading-relaxed">"{msg.text}"</p>
                            </div>
                        </div>
                        {msg.feedback && (
                            <div className="mt-4 bg-slate-50/80 rounded-xl p-4 border border-slate-200/60">
                                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1 mb-3">
                                    <SparklesIcon className="h-3 w-3" />
                                    AI Feedback Metrics
                                </span>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                        <h4 className="text-[10px] font-bold text-blue-700 uppercase mb-1">Clarity</h4>
                                        <p className="text-xs text-blue-900 font-semibold">{msg.feedback.clarity}</p>
                                    </div>
                                    <div className="bg-purple-50 p-3 rounded-lg border border-purple-100">
                                        <h4 className="text-[10px] font-bold text-purple-700 uppercase mb-1">Relevance</h4>
                                        <p className="text-xs text-purple-900 font-semibold">{msg.feedback.relevance}</p>
                                    </div>
                                    <div className="bg-pink-50 p-3 rounded-lg border border-pink-100">
                                        <h4 className="text-[10px] font-bold text-pink-700 uppercase mb-1">STAR Method</h4>
                                        <p className="text-xs text-pink-900 font-semibold">{msg.feedback.starMethod}</p>
                                    </div>
                                    <div className="bg-orange-50 p-3 rounded-lg border border-orange-100">
                                        <h4 className="text-[10px] font-bold text-orange-700 uppercase mb-1">Confidence</h4>
                                        <p className="text-xs text-orange-900 font-semibold">{msg.feedback.confidence}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
      </div>

      <div className="flex justify-center pt-4">
        <button
            onClick={onRestart}
            className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-xl font-bold shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 flex items-center gap-2"
        >
            <RefreshIcon className="w-5 h-5" />
            Start New Session
        </button>
      </div>
    </div>
  );
};

export default FeedbackReport;
