
import React from 'react';
import { LogoIcon, HomeIcon, BriefcaseIcon, UserIcon, SettingsIcon, UsersIcon, LockIcon, FileTextIcon, MicrophoneIcon, LogoutIcon, CreditCardIcon } from './icons';
import Tooltip from './Tooltip';

interface SidebarProps {
  userTier: 'free' | 'standard' | 'pro' | 'expert';
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ userTier, currentView, onViewChange, onLogout }) => {
  const navItems = [
    { icon: <HomeIcon />, name: 'Dashboard', id: 'dashboard' },
    { icon: <BriefcaseIcon />, name: 'Job Finder', id: 'jobs' },
    { icon: <FileTextIcon />, name: 'Resume Builder', id: 'resume' }, 
    { icon: <MicrophoneIcon />, name: 'Interview Coach', id: 'interview' },
  ];

  // Separator
  
  const bottomItems = [
      { icon: <UserIcon />, name: 'Profile', id: 'profile' },
      { icon: <SettingsIcon />, name: 'Settings', id: 'settings' },
  ];

  return (
    <div className="w-16 md:w-64 bg-white border-r border-gray-200 flex flex-col justify-between p-3 relative z-20 transition-all duration-300 print:hidden shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)]">
      <div>
        <div className="flex items-center gap-3 mb-8 px-2 mt-2 cursor-pointer" onClick={() => onViewChange('dashboard')}>
          <LogoIcon />
          <span className="hidden md:block text-xl font-bold text-gray-900 tracking-tight">EvaloAI</span>
        </div>
        <nav>
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.id}>
                <Tooltip content={item.name} position="right" className="w-full">
                  <button
                    onClick={() => onViewChange(item.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 w-full group text-left ${
                      currentView === item.id
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-lg shadow-blue-200 scale-[1.02]'
                        : 'text-gray-500 hover:bg-indigo-50 hover:text-indigo-600'
                    }`}
                  >
                    <span className={`transition-colors duration-300 ${currentView === item.id ? 'text-white' : 'text-gray-400 group-hover:text-indigo-600'}`}>
                        {item.icon}
                    </span>
                    <span className="hidden md:block text-sm">{item.name}</span>
                  </button>
                </Tooltip>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="space-y-2">
        {/* Upgrade Banner in Sidebar */}
        {userTier === 'free' && (
            <div className="hidden md:block bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white mb-4 text-center">
                <p className="text-xs font-bold opacity-80 uppercase tracking-wider mb-1">Free Plan</p>
                <p className="text-sm font-bold mb-3">Upgrade to Pro</p>
                <button 
                    onClick={() => onViewChange('pricing')}
                    className="w-full py-2 bg-white text-indigo-600 text-xs font-bold rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
                >
                    View Plans
                </button>
            </div>
        )}

        <div className="border-t border-gray-100 pt-2 space-y-1">
            {bottomItems.map((item) => (
                <Tooltip key={item.id} content={item.name} position="right" className="w-full">
                    <button
                        onClick={() => onViewChange(item.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 w-full group text-left ${
                            currentView === item.id ? 'bg-gray-100 text-gray-900 font-semibold' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                    >
                        <span className="text-gray-400 group-hover:text-gray-600">{item.icon}</span>
                        <span className="hidden md:block text-sm">{item.name}</span>
                    </button>
                </Tooltip>
            ))}
            
            {onLogout && (
                <Tooltip content="Sign Out" position="right" className="w-full">
                    <button
                        onClick={onLogout}
                        className="flex items-center gap-3 p-3 rounded-xl text-red-500 hover:bg-red-50 w-full transition-colors text-left group"
                    >
                        <LogoutIcon className="w-5 h-5 opacity-70 group-hover:opacity-100" />
                        <span className="hidden md:block text-sm font-medium">Sign Out</span>
                    </button>
                </Tooltip>
            )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
