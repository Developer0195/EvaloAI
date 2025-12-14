
import React from 'react';

const JobCardSkeleton: React.FC = () => {
  return (
    <div className="p-5 rounded-xl border border-gray-200 bg-white animate-pulse">
      <div className="flex justify-between items-start">
        <div className="space-y-2 w-3/4">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="w-10 h-10 bg-gray-200 rounded-md"></div>
      </div>
      <div className="my-4 h-5 bg-gray-200 rounded w-1/3"></div>
      <div className="flex gap-4">
        <div className="h-4 bg-gray-200 rounded w-20"></div>
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </div>
      <div className="mt-4 flex gap-2">
        <div className="h-6 bg-gray-200 rounded-full w-16"></div>
        <div className="h-6 bg-gray-200 rounded-full w-20"></div>
        <div className="h-6 bg-gray-200 rounded-full w-14"></div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200 flex gap-2">
         <div className="h-9 bg-gray-200 rounded-lg flex-1"></div>
         <div className="h-9 bg-gray-200 rounded-lg w-28"></div>
      </div>
    </div>
  );
};

export default JobCardSkeleton;
