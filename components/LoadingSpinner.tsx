
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-lg font-semibold text-gray-800">Searching for jobs...</p>
      <p className="text-gray-500">Our AI is scanning the market for you.</p>
    </div>
  );
};

export default LoadingSpinner;
