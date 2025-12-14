
import React, { useState } from 'react';
import type { JobPosting } from '../types';
import { LocationIcon, ClockIcon, LockIcon, ExternalLinkIcon, ShareIcon, CheckIcon, SparklesIcon } from './icons';
import Tooltip from './Tooltip';

interface JobCardProps {
  job: JobPosting;
  isSelected: boolean;
  onSelect: () => void;
  isLocked: boolean;
  onEasyApply?: () => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, isSelected, onSelect, isLocked, onEasyApply }) => {
  const [isShared, setIsShared] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleCardClick = () => {
    if (!isLocked && !showConfirm) {
      onSelect();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isLocked && !showConfirm && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onSelect();
    }
  };

  const handleEasyApplyClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowConfirm(true);
  };

  const confirmApply = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onEasyApply) {
          onEasyApply();
      }
      setShowConfirm(false);
  };

  const cancelApply = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowConfirm(false);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const shareData = {
        title: `Job: ${job.jobTitle}`,
        text: `Check out this ${job.jobTitle} role at ${job.companyName} in ${job.location}.`,
        url: job.url
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (err) {
            console.log("Share canceled or failed", err);
        }
    } else {
        // Fallback: Copy to clipboard
        try {
            await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
            setIsShared(true);
            setTimeout(() => setIsShared(false), 2000);
        } catch (err) {
            console.error('Failed to copy', err);
        }
    }
  };

  // Helper to generate platform badge colors
  const getPlatformStyle = (platformName: string) => {
      const name = platformName.toLowerCase();
      if (name.includes('linkedin')) return 'bg-blue-100 text-blue-700 border-blue-200';
      if (name.includes('indeed')) return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      if (name.includes('dribbble')) return 'bg-pink-100 text-pink-700 border-pink-200';
      if (name.includes('upwork')) return 'bg-green-100 text-green-700 border-green-200';
      if (name.includes('remote')) return 'bg-red-100 text-red-700 border-red-200';
      if (name.includes('fiverr')) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      
      // Default hash-based color for custom platforms
      const colors = [
          'bg-purple-100 text-purple-700 border-purple-200',
          'bg-orange-100 text-orange-700 border-orange-200',
          'bg-teal-100 text-teal-700 border-teal-200',
          'bg-cyan-100 text-cyan-700 border-cyan-200'
      ];
      let hash = 0;
      for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
      return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div
      role={isLocked ? undefined : "button"}
      tabIndex={isLocked ? -1 : 0}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      className={`group relative p-5 rounded-xl transition-all duration-300 ease-out border focus:outline-none transform backface-hidden ${
        isSelected && !isLocked
          ? 'bg-white border-blue-500 ring-2 ring-blue-100 shadow-lg shadow-blue-100/50 z-10 scale-[1.005]'
          : 'bg-white border-transparent hover:border-indigo-300 shadow-sm hover:shadow-xl hover:shadow-indigo-100/40 hover:scale-[1.01] hover:-translate-y-0.5'
      } ${isLocked ? 'cursor-default opacity-90' : 'cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'}`}
      aria-label={`Select job: ${job.jobTitle} at ${job.companyName}`}
      aria-disabled={isLocked}
    >
      <style>{`
        @keyframes subtle-pulse {
          0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.4); }
          70% { box-shadow: 0 0 0 6px rgba(37, 99, 235, 0); }
          100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
        }
        .group:hover .easy-apply-pulse {
          animation: subtle-pulse 2s infinite;
        }
      `}</style>
      <div className={isLocked ? 'filter blur-[2px] select-none pointer-events-none' : ''}>
        <div className="flex justify-between items-start mb-3">
           <div className="relative">
                <img 
                    src={`https://logo.clearbit.com/${job.companyName.toLowerCase().replace(/ /g, '')}.com?size=48`} 
                    onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${job.companyName}/48/48` }}
                    alt={`${job.companyName} logo`} 
                    className="w-12 h-12 rounded-lg object-contain bg-white border border-gray-100 shadow-sm p-1" 
                />
                {/* Platform Badge Overlay */}
                <div className={`absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[9px] font-bold border shadow-sm uppercase tracking-wide ${getPlatformStyle(job.platform || 'Unknown')}`}>
                    {job.platform || 'Web'}
                </div>
           </div>
          {job.postedDate && (
             <span className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded-full border border-gray-100">
                <ClockIcon className="h-3 w-3" />
                {job.postedDate}
             </span>
          )}
        </div>

        <div>
            <h3 className={`font-bold text-lg leading-tight mb-1 group-hover:text-indigo-600 transition-colors ${isSelected ? 'text-blue-700' : 'text-gray-900'}`}>{job.jobTitle}</h3>
            <p className="text-gray-500 text-sm font-medium">{job.companyName}</p>
        </div>

        <div className="flex flex-wrap items-center gap-y-2 gap-x-3 my-4 text-xs text-gray-500">
            <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded text-gray-600 border border-gray-100">
                <LocationIcon className="h-3.5 w-3.5" />
                <span>{job.location}</span>
            </div>
             <div className="font-semibold text-gray-700 bg-emerald-50 text-emerald-700 px-2 py-1 rounded border border-emerald-100">
                {job.salary}
            </div>
        </div>
        
        {/* Description Preview on Hover - Refined Animation */}
        <div className="max-h-0 opacity-0 overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:max-h-32 group-hover:opacity-100">
             <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 mb-4 pt-1">
                {job.description}
             </p>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {job.skills.slice(0, 3).map((skill, index) => (
            <span key={index} className="bg-white border border-gray-200 text-gray-500 text-[10px] font-medium px-2 py-0.5 rounded-full shadow-sm">
              {skill}
            </span>
          ))}
          {job.skills.length > 3 && (
             <span className="text-[10px] text-gray-400 px-1 self-center">+{job.skills.length - 3}</span>
          )}
        </div>
        
        <div className="pt-3 border-t border-gray-100 flex items-center gap-2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 focus-within:opacity-100 transition-opacity duration-300 delay-75">
            {onEasyApply && !isLocked && (
                <button
                    onClick={handleEasyApplyClick}
                    className="easy-apply-pulse flex-1 flex items-center justify-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium text-xs px-2 py-2 rounded-lg hover:to-indigo-700 transition-all shadow-md active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 whitespace-nowrap"
                >
                    <SparklesIcon className="h-3.5 w-3.5 text-indigo-100" />
                    Apply with AI
                </button>
            )}
            
             {!isLocked && (
                <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 flex items-center justify-center gap-1.5 font-medium text-xs px-2 py-2 rounded-lg transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 bg-white text-gray-700 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-sm whitespace-nowrap"
                    aria-label={`Apply for ${job.jobTitle}`}
                >
                    Apply Now
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
            )}

             {!isLocked && (
                <Tooltip content={isShared ? "Copied!" : "Share"}>
                    <button
                        onClick={handleShare}
                        className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg border border-gray-200 text-gray-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
                    >
                        {isShared ? <CheckIcon className="h-4 w-4 text-green-600" /> : <ShareIcon className="h-4 w-4" />}
                    </button>
                </Tooltip>
            )}
        </div>
      </div>

      {isLocked && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex flex-col items-center justify-center rounded-xl z-20">
          <div className="bg-white p-3 rounded-full shadow-lg mb-2">
            <LockIcon className="text-gray-400 h-6 w-6" />
          </div>
          <span className="text-xs font-bold text-gray-900 bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">Premium Only</span>
        </div>
      )}

      {/* Confirmation Overlay */}
      {showConfirm && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-4 text-center rounded-xl animate-in fade-in duration-200">
              <div className="bg-blue-50 p-2 rounded-full mb-3">
                  <SparklesIcon className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-sm font-bold text-gray-900 mb-1">Start Application?</p>
              <p className="text-xs text-gray-500 mb-4 px-2">
                  Use AI to auto-fill your details.
              </p>
              <div className="flex gap-2 w-full">
                  <button 
                    onClick={cancelApply}
                    className="flex-1 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                      Cancel
                  </button>
                  <button 
                    onClick={confirmApply}
                    className="flex-1 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                  >
                      Start
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};

export default JobCard;
