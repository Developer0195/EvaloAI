
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import JobCard from './JobCard';
import JobCardSkeleton from './JobCardSkeleton';
import JobDetail from './JobDetail';
import EasyApplyModal from './EasyApplyModal';
import Tooltip from './Tooltip';
import { SearchIcon, LocationIcon, SortIcon, FilterIcon, BellIcon, CheckCircleIcon, SparklesIcon, XIcon } from './icons';
import { generateJobs } from '../services/geminiService';
import { MockBackend } from '../services/mockBackend';
import { JOB_PLATFORMS, COMMON_JOB_TITLES, JOB_CATEGORIES, CATEGORY_KEYWORDS } from '../constants';
import { JobPosting, UserProfile } from '../types';
import { PlatformConfig } from './SettingsScreen';

interface JobFinderServiceProps {
    userTier: 'free' | 'standard' | 'pro' | 'expert';
    initialQuery?: string;
    initialLocation?: string;
    platforms: PlatformConfig[];
    activePlatformId: string;
    onPlatformChange: (id: string) => void;
}

const MIN_SALARY_CAP = 0;
const MAX_SALARY_CAP = 300000;
const SALARY_STEP = 5000;

// Helper functions for sorting (duplicated locally for self-containment or imported if utils exist)
const parseDate = (dateStr: string): number => {
  const s = dateStr.toLowerCase();
  if (s.includes('just') || s.includes('min') || s.includes('hour') || s.includes('today')) return 0;
  if (s.includes('yesterday')) return 1;
  const match = s.match(/(\d+)/);
  if (match) {
    if (s.includes('month')) return parseInt(match[1]) * 30;
    if (s.includes('week')) return parseInt(match[1]) * 7;
    return parseInt(match[1]);
  }
  return 999; 
};

const parseSalary = (salaryStr: string): number => {
    if (!salaryStr) return 0;
    const s = salaryStr.toString().toLowerCase().replace(/,/g, '');
    const match = s.match(/(\d+\.?\d*)/);
    if (!match) return 0;
    let val = parseFloat(match[1]);
    if (s.includes('k')) val *= 1000;
    if (s.includes('l') && !s.includes('year') && !s.includes('mo')) val *= 100000; 
    return val;
};

const JobFinderService: React.FC<JobFinderServiceProps> = ({ userTier, initialQuery = '', initialLocation = '', platforms, activePlatformId, onPlatformChange }) => {
    // State
    const [searchQuery, setSearchQuery] = useState(initialQuery);
    const [locationQuery, setLocationQuery] = useState(initialLocation);
    const [jobListings, setJobListings] = useState<JobPosting[]>([]);
    const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
    const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [sortBy, setSortBy] = useState('date');
    const [showMobileDetail, setShowMobileDetail] = useState(false);
    const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);
    const [showAutocomplete, setShowAutocomplete] = useState(false);
    const [applyingJob, setApplyingJob] = useState<JobPosting | null>(null);
    const [isAlertCreated, setIsAlertCreated] = useState(false);

    // Filters
    const [minSalary, setMinSalary] = useState('');
    const [maxSalary, setMaxSalary] = useState('');
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedPlatformFilters, setSelectedPlatformFilters] = useState<string[]>([]);

    const searchInputRef = useRef<HTMLDivElement>(null);
    const activePlatformsList = useMemo(() => platforms.filter(p => p.isEnabled), [platforms]);
    
    // Initial Load
    useEffect(() => {
        if (activePlatformsList.length > 0) {
            handleSearch(searchQuery, locationQuery, activePlatformId || activePlatformsList[0].id);
        }
    }, []); // Run once on mount

    const handleSearch = async (query: string, location: string, platformId: string) => {
        if (!query.trim()) return;
        setIsLoading(true);
        setSearchSuggestions([]);
        
        const platformObj = platforms.find(p => p.id === platformId) || platforms[0];
        const platformName = platformObj ? platformObj.name : "LinkedIn";

        try {
            const result = await generateJobs(query, platformName, location);
            setJobListings(result.jobs || []);
            setSearchSuggestions(result.suggestions || []);
            if (result.jobs?.length > 0) setSelectedJob(result.jobs[0]);
        } catch (e) {
            console.error("Search failed", e);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSearchQuery(val);
        if (val.length > 0) {
            const filtered = COMMON_JOB_TITLES.filter(t => t.toLowerCase().includes(val.toLowerCase())).slice(0, 6);
            setAutocompleteSuggestions(filtered);
            setShowAutocomplete(filtered.length > 0);
        } else {
            setShowAutocomplete(false);
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setShowAutocomplete(false);
        handleSearch(searchQuery, locationQuery, activePlatformId);
        // Save recent search
        const newItem = { query: searchQuery, location: locationQuery };
        const saved = localStorage.getItem('evaloai_recent_searches');
        let searches = saved ? JSON.parse(saved) : [];
        searches = [newItem, ...searches].slice(0, 5);
        localStorage.setItem('evaloai_recent_searches', JSON.stringify(searches));
    };

    const isJobLocked = (index: number) => userTier === 'free' && index > 2;

    const sortedJobs = useMemo(() => {
        let filtered = jobListings.filter(job => {
            if (selectedPlatformFilters.length > 0 && !selectedPlatformFilters.includes(job.platform)) return false;
            
            const salary = parseSalary(job.salary);
            let salaryMatch = true;
            if (salary !== 0) {
                const min = minSalary ? parseFloat(minSalary) : 0;
                const max = maxSalary ? parseFloat(maxSalary) : Infinity;
                salaryMatch = salary >= min && salary <= max;
            }

            let categoryMatch = true;
            if (selectedCategories.length > 0) {
                const jobText = `${job.jobTitle} ${job.skills.join(' ')} ${job.description || ''}`.toLowerCase();
                categoryMatch = selectedCategories.some(cat => {
                    const keywords = CATEGORY_KEYWORDS[cat] || [];
                    return keywords.some(k => jobText.includes(k.toLowerCase()));
                });
            }
            
            return salaryMatch && categoryMatch;
        });

        switch (sortBy) {
            case 'date': return filtered.sort((a, b) => parseDate(a.postedDate) - parseDate(b.postedDate));
            case 'salary': return filtered.sort((a, b) => parseSalary(b.salary) - parseSalary(a.salary));
            default: return filtered;
        }
    }, [jobListings, sortBy, minSalary, maxSalary, selectedCategories, selectedPlatformFilters]);

    const activeFilterCount = (minSalary ? 1 : 0) + (maxSalary ? 1 : 0) + selectedCategories.length + selectedPlatformFilters.length;

    return (
        <div className="flex h-full bg-white relative">
            {/* Left Side: Search & List */}
            <div className={`flex flex-col h-full border-r border-gray-200 bg-white transition-all duration-300 w-full lg:w-[40%] xl:w-[35%] ${selectedJob && 'hidden lg:flex'}`}>
                {/* Header */}
                <div className="p-4 pb-2 z-10 bg-white shadow-sm border-b border-gray-100">
                    <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
                        <div className="flex shadow-sm rounded-xl border border-gray-200 bg-gray-50 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 z-20">
                            <div className="relative flex-grow border-r border-gray-200" ref={searchInputRef}>
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><SearchIcon className="h-4 w-4 text-gray-400" /></div>
                                <input 
                                    type="text" 
                                    value={searchQuery} 
                                    onChange={handleSearchInputChange}
                                    onFocus={() => { if(searchQuery) setShowAutocomplete(true) }}
                                    className="w-full text-sm bg-transparent border-0 rounded-none px-3 py-3 pl-10 focus:outline-none" 
                                    placeholder="Job title..." 
                                />
                                {showAutocomplete && (
                                    <div className="absolute top-full left-0 right-0 bg-white border border-gray-100 rounded-b-xl shadow-xl z-50 max-h-60 overflow-y-auto mt-1">
                                        {autocompleteSuggestions.map((s, i) => (
                                            <button key={i} type="button" onClick={() => { setSearchQuery(s); setShowAutocomplete(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50">{s}</button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="relative flex-grow sm:w-2/5">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LocationIcon className="h-4 w-4 text-gray-400" /></div>
                                <input type="text" value={locationQuery} onChange={e => setLocationQuery(e.target.value)} className="w-full text-sm bg-transparent border-0 rounded-none px-3 py-3 pl-10 focus:outline-none" placeholder="Location..." />
                            </div>
                        </div>
                        <div className="flex justify-between items-center gap-2">
                            <button type="submit" disabled={isLoading} className="bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-blue-700 transition duration-200 disabled:bg-gray-300 shadow-sm active:scale-95">
                                {isLoading ? 'Searching...' : 'Search Jobs'}
                            </button>
                            {isAlertCreated ? (
                                <button type="button" disabled className="flex items-center gap-1.5 text-green-700 bg-green-50 border border-green-100 text-sm font-medium px-3 py-2 rounded-lg"><CheckCircleIcon className="h-4 w-4"/> Active</button>
                            ) : (
                                <button type="button" onClick={() => { alert('Alert set!'); setIsAlertCreated(true); }} className="flex items-center gap-1.5 bg-white text-gray-600 text-sm font-medium px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"><BellIcon className="h-4 w-4"/> Alert</button>
                            )}
                        </div>
                    </form>
                    
                    {/* Platform Tabs */}
                    <div className="mt-4 border-b border-gray-100">
                        <nav className="-mb-px flex space-x-6 overflow-x-auto pb-0 no-scrollbar">
                            {activePlatformsList.map((p) => (
                                <button 
                                    key={p.id} 
                                    onClick={() => { onPlatformChange(p.id); handleSearch(searchQuery, locationQuery, p.id); }} 
                                    className={`whitespace-nowrap pb-3 px-1 border-b-2 font-medium text-xs transition-colors duration-200 ${activePlatformId === p.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                                >
                                    {p.name}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Job List */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50 scroll-smooth">
                    <div className="flex justify-between items-center mb-4 px-1 sticky top-0 bg-gray-50/95 backdrop-blur-sm py-2 z-10">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{sortedJobs.length} Jobs Found</h3>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md transition-all ${showFilters || activeFilterCount > 0 ? 'bg-blue-100 text-blue-700' : 'bg-white border border-gray-200 text-gray-600'}`}>
                                <FilterIcon className="h-3.5 w-3.5" /> Filter {activeFilterCount > 0 && <span className="bg-blue-600 text-white text-[10px] px-1.5 rounded-full">{activeFilterCount}</span>}
                            </button>
                            <div className="relative">
                                <SortIcon className="text-gray-400 h-3.5 w-3.5 absolute left-2 top-1.5 pointer-events-none" />
                                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-xs bg-white border border-gray-200 rounded-md pl-7 pr-2 py-1.5 outline-none focus:border-blue-400">
                                    <option value="date">Newest</option>
                                    <option value="salary">Salary</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {showFilters && (
                        <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 mb-4 animate-in slide-in-from-top-2">
                            <div className="flex justify-between items-center border-b border-gray-100 pb-2 mb-2">
                                <h4 className="font-bold text-gray-900 text-sm">Filters</h4>
                                <button onClick={() => { setMinSalary(''); setMaxSalary(''); setSelectedCategories([]); setSelectedPlatformFilters([]); }} className="text-xs text-red-500">Reset</button>
                            </div>
                            {/* Simple Salary & Category Filter */}
                            <div className="space-y-4">
                                <div className="flex gap-2">
                                    <input type="number" placeholder="Min Salary" value={minSalary} onChange={e => setMinSalary(e.target.value)} className="w-1/2 p-2 border rounded text-xs" />
                                    <input type="number" placeholder="Max Salary" value={maxSalary} onChange={e => setMaxSalary(e.target.value)} className="w-1/2 p-2 border rounded text-xs" />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {JOB_CATEGORIES.map(c => (
                                        <button key={c} onClick={() => setSelectedCategories(p => p.includes(c) ? p.filter(i => i !== c) : [...p, c])} className={`text-[10px] px-2 py-1 rounded border ${selectedCategories.includes(c) ? 'bg-blue-600 text-white' : 'bg-white'}`}>{c}</button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="space-y-3 pb-20 lg:pb-0">
                        {isLoading ? Array.from({length: 3}).map((_, i) => <JobCardSkeleton key={i} />) : 
                            sortedJobs.map((job, idx) => (
                                <JobCard 
                                    key={job.id} 
                                    job={job} 
                                    isSelected={selectedJob?.id === job.id} 
                                    onSelect={() => { setSelectedJob(job); setShowMobileDetail(true); }} 
                                    isLocked={isJobLocked(idx)} 
                                    onEasyApply={() => setApplyingJob(job)} 
                                />
                            ))
                        }
                    </div>
                </div>
            </div>

            {/* Right Side: Detail View */}
            <div className={`hidden lg:block flex-1 border-l border-gray-200 bg-white overflow-y-auto`}>
                {selectedJob ? (
                    <JobDetail job={selectedJob} userTier={userTier} onEasyApply={() => setApplyingJob(selectedJob)} />
                ) : (
                    <div className="h-full flex items-center justify-center text-gray-400">Select a job to view details</div>
                )}
            </div>

            {/* Mobile Detail */}
            {showMobileDetail && selectedJob && (
                <div className="fixed inset-0 z-50 bg-white lg:hidden overflow-y-auto">
                    <JobDetail job={selectedJob} userTier={userTier} onEasyApply={() => setApplyingJob(selectedJob)} onBack={() => setShowMobileDetail(false)} />
                </div>
            )}

            <EasyApplyModal 
                isOpen={!!applyingJob}
                onClose={() => setApplyingJob(null)}
                job={applyingJob}
                userProfile={null}
                onUpdateProfile={() => {}}
                onSubmit={async (data) => {
                    if (applyingJob) {
                        MockBackend.addApplication(applyingJob);
                        setApplyingJob(null);
                        alert("Application Submitted!");
                    }
                }}
            />
        </div>
    );
};

export default JobFinderService;
