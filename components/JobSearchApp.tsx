
import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import type { JobPosting, UserProfile } from '../types';
import { JOB_PLATFORMS, COMMON_JOB_TITLES, JOB_CATEGORIES, CATEGORY_KEYWORDS } from '../constants';
import { generateJobs } from '../services/geminiService';
import { MockBackend } from '../services/mockBackend';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import JobCard from './components/JobCard';
import JobCardSkeleton from './components/JobCardSkeleton';
import JobDetail from './components/JobDetail';
import PremiumBanner from './components/PremiumBanner';
import ChatbotFAB from './components/ChatbotFAB';
import ChatbotModal from './components/ChatbotModal';
import EasyApplyModal from './components/EasyApplyModal';
import Tooltip from './components/Tooltip';
import ResumeBuilder from './components/ResumeBuilder'; 
import InterviewPrep from './components/InterviewPrep';
import SettingsScreen, { PlatformConfig } from './components/SettingsScreen';
import { BellIcon, CheckCircleIcon, SearchIcon, LocationIcon, SortIcon, FilterIcon, SparklesIcon, UserIcon } from './components/icons';

type UserTier = 'free' | 'standard' | 'pro' | 'expert';

interface RecentSearchItem {
    query: string;
    location: string;
}

interface JobSearchAppProps {
    initialQuery?: string;
    initialLocation?: string;
    userName?: string;
    userTier: UserTier;
    onLogout?: () => void;
}

const MIN_SALARY_CAP = 0;
const MAX_SALARY_CAP = 300000;
const SALARY_STEP = 5000;
const MAX_RECENT_SEARCHES = 5;

// Helper functions for sorting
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
  return 999; // Old/Unknown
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
}

const JobSearchApp: React.FC<JobSearchAppProps> = ({ initialQuery = "React Developer", initialLocation = "Bangalore", userName = "Guest", userTier = "standard", onLogout }) => {
  // Navigation State
  const [currentView, setCurrentView] = useState<string>('dashboard');

  // Platform State
  const [platforms, setPlatforms] = useState<PlatformConfig[]>(() => {
      const saved = localStorage.getItem('evaloai_platforms');
      if (saved) return JSON.parse(saved);
      return JOB_PLATFORMS.map(p => ({
          id: p.toLowerCase(),
          name: p,
          isEnabled: true,
          isCustom: false
      }));
  });

  // Job Data State
  const [jobListings, setJobListings] = useState<JobPosting[]>([]);
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const activePlatformsList = useMemo(() => platforms.filter(p => p.isEnabled), [platforms]);
  const [activePlatformId, setActivePlatformId] = useState<string>('');

  useEffect(() => {
      if (activePlatformsList.length > 0) {
          const currentExists = activePlatformsList.find(p => p.id === activePlatformId);
          if (!currentExists) {
              setActivePlatformId(activePlatformsList[0].id);
          }
      }
  }, [activePlatformsList, activePlatformId]);
  
  // User Data State
  const [appliedJobs, setAppliedJobs] = useState<JobPosting[]>([]);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [locationQuery, setLocationQuery] = useState<string>(initialLocation);
  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>([]);
  
  // Autocomplete State
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);
  const searchInputRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  
  // Mobile UI State
  const [showMobileDetail, setShowMobileDetail] = useState(false);
  
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [isAlertCreated, setIsAlertCreated] = useState(false);
  const [sortBy, setSortBy] = useState<string>('date');
  
  // Filters State
  const [showFilters, setShowFilters] = useState(false);
  const [minSalary, setMinSalary] = useState<string>('');
  const [maxSalary, setMaxSalary] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPlatformFilters, setSelectedPlatformFilters] = useState<string[]>([]);

  // Easy Apply & Profile State
  const [userProfile, setUserProfile] = useState<UserProfile | null>({
      name: userName !== "Guest" ? userName : 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1 234 567 890',
      resume: ''
  });
  const [applyingJob, setApplyingJob] = useState<JobPosting | null>(null);

  const jobListRef = useRef<HTMLDivElement>(null);

  // Load recent searches
  useEffect(() => {
    const saved = localStorage.getItem('evaloai_recent_searches');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setRecentSearches(parsed.slice(0, MAX_RECENT_SEARCHES));
      } catch (e) {
        console.error("Failed to parse recent searches", e);
      }
    }
  }, []);

  // --- FETCH APPLICATIONS FROM LOCAL DB ---
  useEffect(() => {
      setAppliedJobs(MockBackend.getApplications());
  }, []);

  useEffect(() => {
      localStorage.setItem('evaloai_platforms', JSON.stringify(platforms));
  }, [platforms]);

  useEffect(() => {
    if (jobListRef.current) {
      jobListRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [jobListings, sortBy]);
  
  useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
          if (searchInputRef.current && !searchInputRef.current.contains(event.target as Node)) {
              setShowAutocomplete(false);
          }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const saveToRecentSearches = (query: string, location: string) => {
    if (!query.trim()) return;
    const newItem = { query: query.trim(), location: location.trim() };
    setRecentSearches(prev => {
        const filtered = prev.filter(item => 
            !(item.query.toLowerCase() === newItem.query.toLowerCase() && item.location.toLowerCase() === newItem.location.toLowerCase())
        );
        const updated = [newItem, ...filtered].slice(0, MAX_RECENT_SEARCHES);
        localStorage.setItem('evaloai_recent_searches', JSON.stringify(updated));
        return updated;
    });
  };

  const handleSearch = useCallback(async (query: string, location: string, platformId: string) => {
    if (!query) return;
    if (!platformId && activePlatformsList.length > 0) platformId = activePlatformsList[0].id;
    else if (!platformId) return;

    setIsLoading(true);
    setError(null);
    setSelectedJob(null);
    setSearchSuggestions([]);
    setShowMobileDetail(false);
    
    const platformObj = platforms.find(p => p.id === platformId) || platforms[0];
    const platformName = platformObj ? platformObj.name : "LinkedIn";

    try {
      const result = await generateJobs(query, platformName, location);
      const jobs = result.jobs || [];
      setJobListings(jobs);
      setSearchSuggestions(result.suggestions || []);

      if (jobs.length > 0) setSelectedJob(jobs[0]);
    } catch (err) {
      setError('Failed to fetch job listings. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [platforms, activePlatformsList]);
  
  useEffect(() => {
    if (activePlatformsList.length > 0 && activePlatformId && isFirstRender.current) {
        handleSearch(searchQuery, locationQuery, activePlatformId);
        isFirstRender.current = false;
    }
  }, [activePlatformId, handleSearch, searchQuery, locationQuery, activePlatformsList.length]); 

  useEffect(() => {
      if (isFirstRender.current) return;
      const timer = setTimeout(() => {
          if (locationQuery) handleSearch(searchQuery, locationQuery, activePlatformId);
      }, 1000);
      return () => clearTimeout(timer);
  }, [locationQuery, activePlatformId, handleSearch, searchQuery]);

  useEffect(() => {
    setIsAlertCreated(false);
  }, [searchQuery, locationQuery, activePlatformId]);

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setSearchQuery(val);
      if (val.length > 0) {
          const filtered = COMMON_JOB_TITLES.filter(t => 
              t.toLowerCase().includes(val.toLowerCase())
          ).slice(0, 6);
          setAutocompleteSuggestions(filtered);
          setShowAutocomplete(filtered.length > 0);
      } else {
          setShowAutocomplete(false);
      }
  };

  const handleAutocompleteSelect = (suggestion: string) => {
      setSearchQuery(suggestion);
      setShowAutocomplete(false);
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowAutocomplete(false);
    saveToRecentSearches(searchQuery, locationQuery);
    handleSearch(searchQuery, locationQuery, activePlatformId);
  };
  
  const handleSuggestionClick = (suggestion: string) => {
      setSearchQuery(suggestion);
      saveToRecentSearches(suggestion, locationQuery);
      handleSearch(suggestion, locationQuery, activePlatformId);
  };

  const handlePlatformChange = (platformId: string) => {
    setActivePlatformId(platformId);
    handleSearch(searchQuery, locationQuery, platformId);
  };

  const handleTogglePlatform = (id: string) => {
      setPlatforms(prev => prev.map(p => 
          p.id === id ? { ...p, isEnabled: !p.isEnabled } : p
      ));
  };

  const handleAddCustomPlatform = (name: string, url: string) => {
      const newPlatform: PlatformConfig = {
          id: `custom_${Date.now()}`,
          name: name,
          baseUrl: url,
          isEnabled: true,
          isCustom: true
      };
      setPlatforms([...platforms, newPlatform]);
  };

  const handleDeleteCustomPlatform = (id: string) => {
      setPlatforms(prev => prev.filter(p => p.id !== id));
  };

  const handleCreateAlert = () => {
    if (!searchQuery) return;
    const activeName = platforms.find(p => p.id === activePlatformId)?.name || "selected platform";
    alert(`Success! We'll email you when new jobs for "${searchQuery}" in "${locationQuery}" on ${activeName} are posted.`);
    setIsAlertCreated(true);
  };
  
  const handleSelectJob = (job: JobPosting) => {
    setSelectedJob(job);
    setShowMobileDetail(true);
  }

  const handleApplicationSubmit = async (data: { profile: UserProfile; file: File | null }) => {
    if (applyingJob) {
        // Save to Local Mock Backend
        const savedApp = MockBackend.addApplication(applyingJob);
        setAppliedJobs(MockBackend.getApplications());
    }
  };
  
  const handleOptimizeSearch = (keywords: string[]) => {
      if(keywords && keywords.length > 0) {
          const newQuery = keywords.slice(0, 3).join(' ');
          setSearchQuery(newQuery);
          setCurrentView('dashboard');
          handleSearch(newQuery, locationQuery, activePlatformId);
      }
  };

  const isJobLocked = (index: number) => {
    if (userTier === 'free' && index > 2) return true;
    return false;
  }

  const sortedJobs = useMemo(() => {
    let filtered = jobListings.filter(job => {
        if (selectedPlatformFilters.length > 0) {
            if (!selectedPlatformFilters.includes(job.platform)) return false;
        }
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
        let locationMatch = true;
        if (locationQuery.trim().length > 1) {
            const q = locationQuery.toLowerCase();
            locationMatch = job.location.toLowerCase().includes(q) || job.jobTitle.toLowerCase().includes(q);
        }
        return salaryMatch && categoryMatch && locationMatch;
    });

    switch (sortBy) {
      case 'date': return filtered.sort((a, b) => parseDate(a.postedDate) - parseDate(b.postedDate));
      case 'salary': return filtered.sort((a, b) => parseSalary(b.salary) - parseSalary(a.salary));
      default: return filtered;
    }
  }, [jobListings, sortBy, minSalary, maxSalary, selectedCategories, selectedPlatformFilters, locationQuery]);

  const currentMin = parseSalary(minSalary) || MIN_SALARY_CAP;
  const currentMax = maxSalary ? parseSalary(maxSalary) : MAX_SALARY_CAP;
  const minPercent = (currentMin / MAX_SALARY_CAP) * 100;
  const maxPercent = (currentMax / MAX_SALARY_CAP) * 100;

  const toggleCategory = (category: string) => {
      setSelectedCategories(prev => prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]);
  };

  const togglePlatformFilter = (platformName: string) => {
      setSelectedPlatformFilters(prev => prev.includes(platformName) ? prev.filter(p => p !== platformName) : [...prev, platformName]);
  };

  const activeFilterCount = (minSalary ? 1 : 0) + (maxSalary ? 1 : 0) + selectedCategories.length + selectedPlatformFilters.length;

  const resetAllFilters = () => {
      setMinSalary('');
      setMaxSalary('');
      setSelectedCategories([]);
      setSelectedPlatformFilters([]);
  };

  const renderSearchHeader = () => (
      <div className="p-4 pb-2 z-10 bg-white shadow-sm border-b border-gray-100">
        <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
           <div className="flex shadow-sm rounded-xl overflow-visible border border-gray-200 bg-gray-50 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all z-20">
              <div className="relative flex-grow border-r border-gray-200" ref={searchInputRef}>
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <SearchIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearchInputChange}
                      onFocus={() => { if (searchQuery.length > 0 && autocompleteSuggestions.length > 0) setShowAutocomplete(true); }}
                      placeholder="Job title..."
                      className="w-full text-sm bg-transparent border-0 rounded-none px-3 py-3 pl-10 text-gray-900 focus:outline-none placeholder:text-gray-400"
                      autoComplete="off"
                  />
                  {showAutocomplete && (
                      <div className="absolute top-full left-0 right-0 bg-white border border-gray-100 rounded-b-xl shadow-xl z-50 max-h-60 overflow-y-auto mt-1 w-[calc(100%+1px)] -ml-[1px]">
                          {autocompleteSuggestions.map((suggestion, idx) => (
                              <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleAutocompleteSelect(suggestion)}
                                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors flex items-center gap-2 first:rounded-t-none last:rounded-b-xl"
                              >
                                  <SearchIcon className="h-3.5 w-3.5 text-gray-400" />
                                  <span>{suggestion}</span>
                              </button>
                          ))}
                      </div>
                  )}
              </div>
              <div className="relative flex-grow sm:w-2/5">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <LocationIcon className="h-4 w-4 text-gray-400" />
                  </div>
                   <input
                      type="text"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder="Location..."
                      className="w-full text-sm bg-transparent border-0 rounded-none px-3 py-3 pl-10 text-gray-900 focus:outline-none placeholder:text-gray-400"
                  />
              </div>
           </div>
           
           <div className="flex justify-between items-center gap-2">
                <button type="submit" disabled={isLoading} className="bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-blue-700 transition duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm active:scale-95">
                    {isLoading ? 'Searching...' : 'Search Jobs'}
                </button>
                 {isAlertCreated ? (
                    <Tooltip content="Notifications Active">
                        <button type="button" disabled className="flex items-center justify-center gap-1.5 text-green-700 bg-green-50 border border-green-100 text-sm font-medium px-3 py-2 rounded-lg shadow-sm cursor-default">
                            <CheckCircleIcon className="h-4 w-4"/>
                            <span className="hidden sm:inline">Active</span>
                        </button>
                    </Tooltip>
                  ) : (
                    <Tooltip content="Create Job Alert">
                        <button type="button" onClick={handleCreateAlert} disabled={isLoading || jobListings.length === 0} className="flex items-center justify-center gap-1.5 bg-white text-gray-600 text-sm font-medium px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">
                            <BellIcon className="h-4 w-4"/>
                            <span className="hidden sm:inline">Alert</span>
                        </button>
                    </Tooltip>
                  )}
           </div>
        </form>

        {searchSuggestions.length > 0 && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 px-1">
                <div className="flex-shrink-0 flex items-center gap-1.5 text-indigo-600 text-[10px] uppercase tracking-wider font-bold whitespace-nowrap bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100 select-none">
                    <SparklesIcon className="h-3 w-3" />
                    <span>AI Picks</span>
                </div>
                {searchSuggestions.map((suggestion, idx) => (
                    <button key={idx} onClick={() => handleSuggestionClick(suggestion)} className="flex-shrink-0 text-xs font-medium bg-white border border-indigo-100 text-gray-600 px-3 py-1 rounded-full hover:bg-indigo-600 hover:text-white hover:border-indigo-600 hover:shadow-md transition-all duration-200 whitespace-nowrap shadow-sm active:scale-95">
                        {suggestion}
                    </button>
                ))}
            </div>
        )}
        
        <div className="mt-4 border-b border-gray-100">
          <nav className="-mb-px flex space-x-6 overflow-x-auto pb-0 no-scrollbar">
            {activePlatformsList.length === 0 ? (
                <div className="text-xs text-gray-400 py-3">No platforms enabled. Go to Settings.</div>
            ) : (
                activePlatformsList.map((platform) => (
                <button
                    key={platform.id}
                    onClick={() => handlePlatformChange(platform.id)}
                    className={`whitespace-nowrap pb-3 px-1 border-b-2 font-medium text-xs transition-colors duration-200 flex items-center gap-1.5 ${activePlatformId === platform.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'}`}
                >
                    {platform.name}
                    {platform.isCustom && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>}
                </button>
                ))
            )}
          </nav>
        </div>
         <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar pb-2">
             {JOB_CATEGORIES.map(category => (
                 <button key={category} onClick={() => toggleCategory(category)} className={`flex-shrink-0 text-[11px] px-3 py-1 rounded-full border transition-all whitespace-nowrap ${selectedCategories.includes(category) ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'}`}>
                     {category}
                 </button>
             ))}
         </div>
      </div>
  );

  const renderJobList = () => (
    <div ref={jobListRef} className="flex-1 overflow-y-auto p-4 bg-gray-50 scroll-smooth">
        {userTier === 'free' && <PremiumBanner />}
        <div className="flex flex-col gap-3 mb-4 sticky top-0 z-10 bg-gray-50/95 backdrop-blur-sm py-2 -mt-2">
            <div className="flex justify-between items-center px-1">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{isLoading ? 'Loading...' : `${sortedJobs.length} Jobs Found`}</h3>
                <div className="flex items-center gap-3">
                    <Tooltip content="Filter jobs by platform, salary & category">
                        <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md transition-all ${showFilters || activeFilterCount > 0 ? 'bg-blue-100 text-blue-700' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
                            <FilterIcon className="h-3.5 w-3.5" />
                            <span>Filter</span>
                            {activeFilterCount > 0 && <span className="ml-1 bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{activeFilterCount}</span>}
                        </button>
                    </Tooltip>
                    <Tooltip content="Sort jobs">
                        <div className="flex items-center relative">
                            <SortIcon className="text-gray-400 h-3.5 w-3.5 absolute left-2 pointer-events-none" />
                            <select id="sort-jobs" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-xs bg-white border border-gray-200 rounded-md text-gray-700 font-medium pl-7 pr-2 py-1.5 outline-none focus:border-blue-400 cursor-pointer appearance-none hover:border-gray-300">
                                <option value="date">Newest</option>
                                <option value="relevance">Relevance</option>
                                <option value="salary">Salary</option>
                            </select>
                        </div>
                    </Tooltip>
                </div>
            </div>
            {showFilters && (
                <div id="filters-panel" className="relative bg-white p-4 rounded-xl shadow-lg border border-gray-100 space-y-5">
                     {/* ... Filters UI ... */}
                     <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                        <h4 className="font-bold text-gray-900 text-sm">Filters</h4>
                        {activeFilterCount > 0 && <button onClick={resetAllFilters} className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors">Reset All</button>}
                     </div>
                     <div>
                         <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Platform Source</span>
                         </div>
                         <div className="flex flex-wrap gap-2">
                             {activePlatformsList.map(platform => (
                                 <button key={platform.id} onClick={() => togglePlatformFilter(platform.name)} className={`text-[10px] px-3 py-1.5 rounded-md border transition-all ${selectedPlatformFilters.includes(platform.name) ? 'bg-blue-600 border-blue-600 text-white font-medium shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600'}`}>
                                     {platform.name}
                                 </button>
                             ))}
                         </div>
                     </div>
                     {/* Salary Slider (Simplified for brevity as logic remains) */}
                     <div>
                         <div className="flex items-center justify-between mb-2"><span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Annual Range</span></div>
                         <div className="flex gap-3 mb-4">
                            <div className="relative w-1/2">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">$</span>
                                <input type="number" placeholder="Min" value={minSalary} onChange={(e) => setMinSalary(e.target.value)} className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg pl-6 pr-3 py-2 outline-none" />
                            </div>
                            <div className="relative w-1/2">
                                 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">$</span>
                                 <input type="number" placeholder="Max" value={maxSalary} onChange={(e) => setMaxSalary(e.target.value)} className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg pl-6 pr-3 py-2 outline-none" />
                            </div>
                         </div>
                     </div>
                </div>
            )}
            <div className="space-y-3 pb-20 lg:pb-0">
                {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <JobCardSkeleton key={i} />)
                ) : sortedJobs.length > 0 ? (
                    sortedJobs.map((job, index) => (
                        <JobCard key={job.id} job={job} isSelected={selectedJob?.id === job.id} onSelect={() => handleSelectJob(job)} isLocked={isJobLocked(index)} onEasyApply={() => setApplyingJob(job)} />
                    ))
                ) : (
                    <div className="text-center py-12 px-4">
                        <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4"><SearchIcon className="h-8 w-8 text-gray-400" /></div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">No jobs found</h3>
                        <p className="text-gray-500 text-sm">Try adjusting your search terms or filters.</p>
                        <button onClick={resetAllFilters} className="mt-4 text-blue-600 font-medium hover:text-blue-800 text-sm">Clear all filters</button>
                    </div>
                )}
            </div>
        </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-white font-sans text-gray-900 overflow-hidden print:h-auto print:overflow-visible">
        <Sidebar userTier={userTier} currentView={currentView} onViewChange={setCurrentView} onLogout={onLogout} />
        <div className="flex-1 flex flex-col min-w-0 bg-white h-full print:h-auto">
            <Header />
            <div className="flex-1 overflow-hidden relative flex flex-row print:overflow-visible print:h-auto">
                {currentView === 'dashboard' && (
                    <div className={`flex flex-col h-full border-r border-gray-200 bg-white transition-all duration-300 ${selectedJob ? 'hidden lg:flex lg:w-[40%] xl:w-[35%]' : 'w-full'}`}>
                        {renderSearchHeader()}
                        {renderJobList()}
                    </div>
                )}
                {currentView === 'applications' && (
                    <div className="p-8 w-full overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-4">My Applications</h2>
                        {appliedJobs.length === 0 ? (
                            <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <p>No applications yet.</p>
                                <button onClick={() => setCurrentView('dashboard')} className="mt-2 text-blue-600 font-medium hover:underline">Find a job</button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {appliedJobs.map(job => (
                                    <JobCard key={job.id} job={job} isSelected={false} onSelect={() => {}} isLocked={false} />
                                ))}
                            </div>
                        )}
                    </div>
                )}
                {currentView === 'resume' && <div className="w-full h-full"><ResumeBuilder onOptimizeSearch={handleOptimizeSearch} /></div>}
                {currentView === 'interview' && <div className="w-full h-full"><InterviewPrep userName={userProfile?.name || 'User'} /></div>}
                {currentView === 'profile' && (
                     <div className="p-8 flex items-center justify-center h-full text-gray-500 w-full">
                        <div className="text-center">
                            <UserIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                            <h3 className="text-lg font-medium text-gray-900">User Profile</h3>
                            <p>Profile settings are coming soon.</p>
                        </div>
                     </div>
                )}
                {currentView === 'settings' && (
                     <div className="w-full h-full overflow-y-auto bg-gray-50">
                        <SettingsScreen platforms={platforms} onTogglePlatform={handleTogglePlatform} onAddCustomPlatform={handleAddCustomPlatform} onDeleteCustomPlatform={handleDeleteCustomPlatform} />
                     </div>
                )}
                {currentView === 'dashboard' && selectedJob && (
                    <div className="hidden lg:block flex-1 border-l border-gray-200 bg-white overflow-y-auto z-0 relative h-full">
                        <JobDetail job={selectedJob} userTier={userTier} onEasyApply={() => setApplyingJob(selectedJob)} />
                    </div>
                )}
            </div>
        </div>
        {showMobileDetail && selectedJob && (
             <div className="fixed inset-0 z-50 bg-white lg:hidden overflow-y-auto animate-in slide-in-from-bottom duration-300">
                <JobDetail job={selectedJob} userTier={userTier} onEasyApply={() => setApplyingJob(selectedJob)} onBack={() => setShowMobileDetail(false)} />
            </div>
        )}
        <ChatbotFAB userTier={userTier} onOpen={() => setIsChatbotOpen(true)} />
        <ChatbotModal isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} userTier={userTier} />
        <EasyApplyModal isOpen={!!applyingJob} onClose={() => setApplyingJob(null)} job={applyingJob} userProfile={userProfile} onUpdateProfile={setUserProfile} onSubmit={handleApplicationSubmit} />
    </div>
  );
};

export default JobSearchApp;
