
import React, { useState, useEffect } from 'react';
import type { JobPosting } from '../types';
import { StarIcon, SparklesIcon, LightningIcon, ExternalLinkIcon } from './icons';

interface JobDetailProps {
  job: JobPosting | null;
  userTier: 'free' | 'standard' | 'pro' | 'expert';
  onEasyApply?: () => void;
  onBack?: () => void;
}

const JobDetail: React.FC<JobDetailProps> = ({ job, userTier, onEasyApply, onBack }) => {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // When a new job is selected, reset the saved state
    setIsSaved(false);
  }, [job]);

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-gray-500 bg-white">
        <div className="bg-gray-50 p-6 rounded-full mb-4 border border-gray-100">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-700">Select a job to see details</h3>
        <p className="max-w-xs mt-1 text-sm">Your next career move is just a click away. Choose a listing from the left to get started.</p>
      </div>
    );
  }

  const showAIBanner = userTier === 'free' || userTier === 'standard';

  return (
    <div className="p-6 md:p-8 text-gray-700 h-full bg-white relative">
        {/* Header Section */}
        <div className="pb-6 border-b border-gray-100">
            {onBack && (
                <button 
                    onClick={onBack}
                    className="mb-4 flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors lg:hidden"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium text-sm">Back to jobs</span>
                </button>
            )}

            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight mb-1">{job.jobTitle}</h2>
                    <div className="flex items-center gap-2 text-lg">
                         <span className="text-blue-600 font-semibold">{job.companyName}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-gray-500 text-sm mt-3 font-medium">
                        <span className="bg-gray-50 px-2 py-1 rounded border border-gray-100">{job.location}</span>
                        <span className="hidden sm:inline">&middot;</span>
                        <span className="bg-green-50 text-green-700 px-2 py-1 rounded border border-green-100">{job.salary}</span>
                         <span className="hidden sm:inline">&middot;</span>
                        <span className="text-gray-400">{job.postedDate}</span>
                    </div>
                </div>
                <img 
                    src={`https://logo.clearbit.com/${job.companyName.toLowerCase().replace(/ /g, '')}.com?size=64`}
                    onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${job.companyName}/64/64` }}
                    alt={`${job.companyName} logo`}
                    className="w-12 h-12 md:w-16 md:h-16 rounded-xl bg-white border border-gray-100 shadow-sm p-2 object-contain"
                />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
                {onEasyApply && (
                    <button
                        onClick={onEasyApply}
                        className="flex-grow flex items-center justify-center gap-2 bg-blue-600 text-white font-bold px-6 py-3.5 rounded-xl hover:bg-blue-700 transition duration-200 shadow-lg shadow-blue-200 hover:shadow-xl active:scale-95"
                    >
                        <LightningIcon className="h-5 w-5 text-blue-200" />
                        Easy Apply
                    </button>
                )}
                
                <a href={job.url} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-center gap-2 font-semibold px-6 py-3.5 rounded-xl border border-gray-200 hover:border-blue-300 hover:text-blue-600 transition duration-200 shadow-sm bg-white text-gray-700 ${onEasyApply ? '' : 'flex-grow bg-blue-600 text-white hover:bg-blue-700 border-transparent hover:border-transparent'}`}>
                    {onEasyApply ? 'View External' : `Apply on ${job.platform}`}
                    <ExternalLinkIcon className="h-4 w-4" />
                </a>

                <button
                  onClick={() => setIsSaved(!isSaved)}
                  className={`flex items-center justify-center gap-2 font-semibold px-6 py-3.5 rounded-xl transition duration-200 border ${
                    isSaved 
                    ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                    <StarIcon filled={isSaved} className="h-5 w-5" />
                </button>
            </div>

            {showAIBanner && (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 text-amber-900 text-sm p-4 rounded-xl mt-6 flex items-start sm:items-center gap-4 shadow-sm">
                  <div className="bg-white text-amber-500 p-2 rounded-lg shadow-sm border border-amber-100">
                      <SparklesIcon />
                  </div>
                  <div className="flex-1">
                      <p className="font-bold text-amber-900">Stand out with AI</p>
                      <p className="text-amber-700/80 text-xs sm:text-sm">Get a personalized cover letter and interview tips for this role.</p>
                  </div>
                  <button className="bg-amber-500 text-white font-bold px-4 py-2 rounded-lg text-xs whitespace-nowrap hover:bg-amber-600 transition shadow-md shadow-amber-200">
                      Unlock AI
                  </button>
              </div>
            )}
        </div>

        <div className="mt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">About the Job</h3>
            <div className="prose prose-gray prose-sm max-w-none leading-relaxed text-gray-600">
                <div dangerouslySetInnerHTML={{ __html: job.description.replace(/\n/g, '<br />') }} />
            </div>
        </div>

        <div className="mt-8 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Skills & Requirements</h3>
            <div className="flex flex-wrap gap-2">
                {job.skills.map((skill, index) => (
                    <span key={index} className="bg-white border border-gray-200 text-gray-600 text-sm font-medium px-4 py-1.5 rounded-full shadow-sm">
                        {skill}
                    </span>
                ))}
            </div>
        </div>
    </div>
  );
};

export default JobDetail;
