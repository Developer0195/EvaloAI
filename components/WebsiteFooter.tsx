
import React from 'react';
import { LogoIcon, TwitterIcon, LinkedInIcon, GitHubIcon } from './icons';

const WebsiteFooter: React.FC = () => {
    return (
        <footer className="bg-gray-900 text-white">
            <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div className="col-span-2 md:col-span-1">
                        <div className="flex items-center gap-2 mb-4">
                            <LogoIcon />
                            <span className="text-xl font-bold">EvaloAI</span>
                        </div>
                        <p className="text-gray-400 text-sm">Your AI-Powered Career Co-pilot.</p>
                        <div className="flex gap-4 mt-4">
                           <a href="#" className="text-gray-400 hover:text-white"><TwitterIcon /></a>
                           <a href="#" className="text-gray-400 hover:text-white"><LinkedInIcon /></a>
                           <a href="#" className="text-gray-400 hover:text-white"><GitHubIcon /></a>
                        </div>
                    </div>
                    <div>
                        <h3 className="font-semibold tracking-wider uppercase">Product</h3>
                        <ul className="mt-4 space-y-2">
                            <li><a href="#features" className="text-gray-400 hover:text-white text-sm">Features</a></li>
                            <li><a href="#pricing" className="text-gray-400 hover:text-white text-sm">Pricing</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-semibold tracking-wider uppercase">Company</h3>
                        <ul className="mt-4 space-y-2">
                            <li><a href="#" className="text-gray-400 hover:text-white text-sm">About</a></li>
                            <li><a href="#" className="text-gray-400 hover:text-white text-sm">Careers</a></li>
                            <li><a href="#" className="text-gray-400 hover:text-white text-sm">Contact</a></li>
                        </ul>
                    </div>
                     <div>
                        <h3 className="font-semibold tracking-wider uppercase">Legal</h3>
                        <ul className="mt-4 space-y-2">
                            <li><a href="#" className="text-gray-400 hover:text-white text-sm">Privacy Policy</a></li>
                            <li><a href="#" className="text-gray-400 hover:text-white text-sm">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
                    <p>&copy; {new Date().getFullYear()} EvaloAI. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default WebsiteFooter;
