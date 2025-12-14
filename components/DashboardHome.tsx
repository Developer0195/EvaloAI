
import React, { useEffect, useState } from 'react';
import { BriefcaseIcon, FileTextIcon, MicrophoneIcon, SearchIcon, ClockIcon, CheckCircleIcon, ArrowUturnRightIcon } from './icons';
import { MockBackend } from '../services/mockBackend';
import { JobPosting } from '../types';

interface DashboardHomeProps {
    onNavigate: (view: string) => void;
    userName: string;
}

const DashboardHome: React.FC<DashboardHomeProps> = ({ onNavigate, userName }) => {
    const [recentApplications, setRecentApplications] = useState<JobPosting[]>([]);
    const [recentSearches, setRecentSearches] = useState<any[]>([]);
    
    useEffect(() => {
        // Load data
        setRecentApplications(MockBackend.getApplications().slice(0, 3));
        
        const savedSearches = localStorage.getItem('evaloai_recent_searches');
        if (savedSearches) {
            try {
                setRecentSearches(JSON.parse(savedSearches).slice(0, 3));
            } catch (e) {}
        }
    }, []);

    const StatCard = ({ title, count, subtitle, icon: Icon, color, onClick }: any) => (
        <div onClick={onClick} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${color}`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="bg-gray-50 px-2 py-1 rounded-lg group-hover:bg-gray-100 transition-colors">
                    <ArrowUturnRightIcon className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                </div>
            </div>
            <h3 className="text-3xl font-extrabold text-gray-900 mb-1">{count}</h3>
            <p className="font-bold text-gray-700">{title}</p>
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
        </div>
    );

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Hello, {userName}</h1>
                    <p className="text-gray-500 mt-1">Here's what's happening with your job search today.</p>
                </div>
                <div className="text-sm font-medium text-blue-600 bg-blue-50 px-4 py-2 rounded-lg">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
            </div>

            {/* Quick Stats / Navigation */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Job Finder" 
                    count={recentApplications.length} 
                    subtitle="Active Applications" 
                    icon={SearchIcon} 
                    color="bg-blue-600"
                    onClick={() => onNavigate('jobs')}
                />
                <StatCard 
                    title="Resume Builder" 
                    count="1" 
                    subtitle="Optimized Resumes" 
                    icon={FileTextIcon} 
                    color="bg-purple-600"
                    onClick={() => onNavigate('resume')}
                />
                <StatCard 
                    title="Interview Prep" 
                    count="Start" 
                    subtitle="Practice Session" 
                    icon={MicrophoneIcon} 
                    color="bg-rose-600"
                    onClick={() => onNavigate('interview')}
                />
                <StatCard 
                    title="Saved Jobs" 
                    count="0" 
                    subtitle="Watchlist" 
                    icon={BriefcaseIcon} 
                    color="bg-emerald-600"
                    onClick={() => onNavigate('jobs')}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity Feed */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <BriefcaseIcon className="w-5 h-5 text-gray-400" />
                            Recent Applications
                        </h3>
                        <button onClick={() => onNavigate('applications')} className="text-xs font-bold text-blue-600 hover:text-blue-700">View All</button>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {recentApplications.length > 0 ? (
                            recentApplications.map((job) => (
                                <div key={job.id} className="p-5 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-lg">
                                            {job.companyName[0]}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{job.jobTitle}</h4>
                                            <p className="text-xs text-gray-500">{job.companyName} • {job.location}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                                            Applied
                                        </span>
                                        <ArrowUturnRightIcon className="w-4 h-4 text-gray-300 group-hover:text-gray-500" />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-10 text-center">
                                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <BriefcaseIcon className="w-8 h-8 text-gray-300" />
                                </div>
                                <p className="text-gray-500 text-sm mb-4">No applications yet.</p>
                                <button 
                                    onClick={() => onNavigate('jobs')}
                                    className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Start Applying
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar: Recent Searches & Actions */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                <ClockIcon className="w-5 h-5 text-gray-400" />
                                Recent Searches
                            </h3>
                        </div>
                        <div className="p-4 space-y-2">
                            {recentSearches.length > 0 ? (
                                recentSearches.map((search, i) => (
                                    <button 
                                        key={i}
                                        onClick={() => onNavigate('jobs')}
                                        className="w-full text-left p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200 group"
                                    >
                                        <div className="font-semibold text-gray-800 group-hover:text-blue-600">{search.query}</div>
                                        <div className="text-xs text-gray-500 flex items-center gap-1">
                                            <SearchIcon className="w-3 h-3" />
                                            {search.location}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <p className="text-sm text-gray-400 text-center py-4">No recent searches.</p>
                            )}
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg">
                        <h3 className="font-bold text-lg mb-2">Upgrade to Pro</h3>
                        <p className="text-indigo-100 text-sm mb-4 leading-relaxed">
                            Unlock unlimited AI resume scans and mock interviews.
                        </p>
                        <button 
                            onClick={() => onNavigate('pricing')}
                            className="w-full py-3 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-colors shadow-sm"
                        >
                            View Plans
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;
