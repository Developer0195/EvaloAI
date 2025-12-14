
import React from 'react';
import { LogoIcon } from './icons';

interface WebsiteHeaderProps {
  onLaunchApp?: () => void;
}

const WebsiteHeader: React.FC<WebsiteHeaderProps> = ({ onLaunchApp }) => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-40 border-b border-gray-200 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href="#" className="flex items-center gap-2">
            <LogoIcon />
            <span className="text-xl font-bold text-gray-900">EvaloAI</span>
          </a>
          
          <nav className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('about')} className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">About</button>
            <button onClick={() => scrollToSection('careers')} className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Careers</button>
            <button onClick={() => scrollToSection('contact')} className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Contact</button>
          </nav>
          
          {onLaunchApp ? (
            <button
              onClick={onLaunchApp}
              className="hidden md:block bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition duration-200 shadow-sm hover:shadow-md"
            >
              Login/Signup
            </button>
          ) : (
            <a
              href="#pricing"
              className="hidden md:block bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition duration-200 shadow-sm hover:shadow-md"
            >
              Get Started
            </a>
          )}
        </div>
      </div>
    </header>
  );
};

export default WebsiteHeader;
