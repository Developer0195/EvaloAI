
import React from 'react';
import { BellIcon } from './icons';
import Tooltip from './Tooltip';

const Header: React.FC = () => {
  return (
    <header className="flex-shrink-0 bg-white z-30 px-6 h-16 flex items-center justify-end border-b border-gray-200 print:hidden">
      <div className="flex items-center gap-5">
        <Tooltip content="Notifications" position="bottom">
          <button className="relative text-gray-400 hover:text-gray-800 transition-colors duration-200 p-2 rounded-full hover:bg-gray-50">
            <BellIcon />
            <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 border-2 border-white"></span>
            </span>
          </button>
        </Tooltip>
        <button 
            onClick={() => alert("Employer Portal is currently invite-only. Contact sales@evaloai.com for access.")}
            className="bg-blue-600 text-white font-bold px-5 py-2 rounded-lg text-sm hover:bg-blue-700 transition duration-200 shadow-md shadow-blue-200 hover:shadow-lg active:translate-y-0.5"
        >
          Post a Job
        </button>
      </div>
    </header>
  );
};

export default Header;
