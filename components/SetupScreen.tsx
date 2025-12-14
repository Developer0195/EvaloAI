
import React, { useState } from 'react';
import { LogoIcon, CheckCircleIcon, ArrowUturnRightIcon, UserIcon, SearchIcon, LocationIcon, ArrowUturnLeftIcon, BriefcaseIcon, LightningIcon, CrownIcon } from './icons';
import PremiumBanner from './PremiumBanner';

export interface SetupData {
    name: string;
    role: string;
    location: string;
    experienceLevel: string;
    goal: string;
    workStyle: string;
    priorities: string[];
    plan: string;
}

interface SetupScreenProps {
    onComplete: (data: SetupData) => void;
    onBack?: () => void;
    initialStep?: number;
    initialData?: Partial<SetupData>;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onComplete, onBack, initialStep = 1, initialData = {} }) => {
    const [step, setStep] = useState(initialStep);
    const [data, setData] = useState<SetupData>({
        name: initialData.name || '',
        role: initialData.role || '',
        location: initialData.location || '',
        experienceLevel: initialData.experienceLevel || 'Mid-Level',
        goal: initialData.goal || 'Land a job ASAP',
        workStyle: initialData.workStyle || 'Remote',
        priorities: initialData.priorities || [],
        plan: initialData.plan || ''
    });

    const totalSteps = 4;

    const handleNext = () => {
        if (step < totalSteps) {
            setStep(step + 1);
        } else {
            // Cannot complete without plan, handled by specific plan selection
        }
    };

    const handlePlanSelect = (plan: string) => {
        const finalData = { ...data, plan };
        setData(finalData);
        onComplete(finalData);
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
        } else if (onBack) {
            onBack();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && step < 4) { // Don't auto-submit on plan step
            handleNext();
        }
    };

    const togglePriority = (priority: string) => {
        setData(prev => {
            const exists = prev.priorities.includes(priority);
            return {
                ...prev,
                priorities: exists 
                    ? prev.priorities.filter(p => p !== priority)
                    : [...prev.priorities, priority]
            };
        });
    };

    const isStepValid = () => {
        if (step === 1) return data.name.trim().length > 0;
        if (step === 2) return data.role.trim().length > 0 && data.location.trim().length > 0;
        if (step === 3) return data.goal && data.workStyle && data.priorities.length > 0;
        return true;
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans overflow-y-auto">
            {/* Background Decoration */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
            </div>

            <div className={`w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden relative z-10 transition-all duration-500 my-4 ${step === 4 ? 'max-w-6xl' : 'max-w-xl'}`}>
                {/* Progress Bar */}
                <div className="h-1.5 w-full bg-gray-100">
                    <div 
                        className="h-full bg-blue-600 transition-all duration-500 ease-out"
                        style={{ width: `${(step / totalSteps) * 100}%` }}
                    ></div>
                </div>

                <div className="p-8 md:p-10">
                    <div className="flex justify-center mb-6">
                        <div className="p-3 bg-blue-50 rounded-xl">
                            <LogoIcon />
                        </div>
                    </div>

                    <div className="text-center mb-8">
                        {step === 1 && (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to EvaloAI</h2>
                                <p className="text-gray-500">Let's get to know you better to personalize your career journey.</p>
                            </div>
                        )}
                        {step === 2 && (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">What are you looking for?</h2>
                                <p className="text-gray-500">We'll set up your initial job feed based on this.</p>
                            </div>
                        )}
                        {step === 3 && (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Career Goals</h2>
                                <p className="text-gray-500">Help us understand your priorities to find the perfect match.</p>
                            </div>
                        )}
                        {step === 4 && (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider mb-4">
                                    <CrownIcon className="w-3 h-3" /> Premium Access
                                </div>
                                <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Choose Your Plan</h2>
                                <p className="text-gray-500 max-w-lg mx-auto">EvaloAI is a premium career accelerator. Select a plan to unlock our AI tools and start applying.</p>
                            </div>
                        )}
                    </div>

                    <div className="min-h-[160px]">
                        {step === 1 && (
                            <div className="space-y-4 animate-in fade-in duration-300">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">What should we call you?</label>
                                    <div className="relative">
                                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input 
                                            type="text" 
                                            autoFocus
                                            value={data.name}
                                            onChange={(e) => setData({ ...data, name: e.target.value })}
                                            onKeyDown={handleKeyDown}
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                            placeholder="Your Name"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-4 animate-in fade-in duration-300">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">Target Job Title</label>
                                    <div className="relative">
                                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input 
                                            type="text" 
                                            autoFocus
                                            value={data.role}
                                            onChange={(e) => setData({ ...data, role: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                            placeholder="e.g. Frontend Developer"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">Preferred Location</label>
                                    <div className="relative">
                                        <LocationIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input 
                                            type="text" 
                                            value={data.location}
                                            onChange={(e) => setData({ ...data, location: e.target.value })}
                                            onKeyDown={handleKeyDown}
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                            placeholder="e.g. New York, Remote"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">Experience Level</label>
                                    <select 
                                        value={data.experienceLevel}
                                        onChange={(e) => setData({ ...data, experienceLevel: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none bg-white transition-all appearance-none cursor-pointer"
                                    >
                                        <option>Entry Level / Student</option>
                                        <option>Mid-Level</option>
                                        <option>Senior / Executive</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 ml-1">What is your primary goal?</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['Land a job ASAP', 'Casual browsing', 'Career Pivot', 'First Job / Internship'].map((goal) => (
                                            <button
                                                key={goal}
                                                onClick={() => setData({ ...data, goal })}
                                                className={`text-sm p-3 rounded-xl border transition-all text-left font-medium ${
                                                    data.goal === goal
                                                    ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-500'
                                                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50 text-gray-600'
                                                }`}
                                            >
                                                {goal}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 ml-1">What matters most to you? <span className="text-gray-400 font-normal">(Select all that apply)</span></label>
                                    <div className="flex flex-wrap gap-2">
                                        {['High Salary', 'Work-Life Balance', 'Remote Culture', 'Career Growth', 'Benefits', 'Company Brand'].map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => togglePriority(p)}
                                                className={`text-xs font-bold py-2 px-4 rounded-full border transition-all ${
                                                    data.priorities.includes(p)
                                                    ? 'bg-gray-900 text-white border-gray-900'
                                                    : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                                                }`}
                                            >
                                                {data.priorities.includes(p) && <CheckCircleIcon className="w-3 h-3 inline mr-1 -mt-0.5" />}
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 ml-1">Preferred Work Style</label>
                                    <div className="flex gap-3 bg-gray-50 p-1 rounded-xl">
                                        {['Remote', 'Hybrid', 'On-site'].map((style) => (
                                            <button
                                                key={style}
                                                onClick={() => setData({ ...data, workStyle: style })}
                                                className={`flex-1 text-xs font-bold py-2.5 px-3 rounded-lg transition-all ${
                                                    data.workStyle === style
                                                    ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5'
                                                    : 'text-gray-500 hover:text-gray-700'
                                                }`}
                                            >
                                                {style}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="animate-in fade-in duration-300 -mx-4 md:-mx-6">
                                <PremiumBanner onSelectPlan={handlePlanSelect} />
                            </div>
                        )}
                    </div>

                    <div className="mt-8 flex items-center justify-between">
                        <button 
                            onClick={handleBack}
                            className={`flex items-center gap-2 text-gray-500 font-medium hover:text-gray-800 transition-colors ${!onBack && step === 1 ? 'invisible' : ''}`}
                        >
                            <ArrowUturnLeftIcon className="h-4 w-4" />
                            Back
                        </button>
                        
                        {step < 4 && (
                            <button
                                onClick={handleNext}
                                disabled={!isStepValid()}
                                className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-200 hover:shadow-xl transform hover:-translate-y-0.5"
                            >
                                Next
                                <ArrowUturnRightIcon className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
            
            <p className="mt-8 text-xs text-gray-400">
                Step {step} of {totalSteps}
            </p>
        </div>
    );
};

export default SetupScreen;
