
import React from 'react';
import { ChatIcon, LockIcon } from './icons';
import Tooltip from './Tooltip';

interface ChatbotFABProps {
    userTier: 'free' | 'standard' | 'pro' | 'expert';
    onOpen: () => void;
}

const ChatbotFAB: React.FC<ChatbotFABProps> = ({ userTier, onOpen }) => {
    const isLocked = userTier === 'free' || userTier === 'standard';

    const handleClick = () => {
        if (isLocked) {
            alert('Upgrade to the Pro plan to use the AI Career Chatbot!');
        } else {
            onOpen();
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <Tooltip content={isLocked ? "Unlock AI Chatbot" : "Chat with AI Coach"} position="left">
                <button
                    onClick={handleClick}
                    className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    aria-label={isLocked ? "Unlock AI Chatbot" : "Open AI Chatbot"}
                >
                    <ChatIcon />
                    {isLocked && (
                        <div className="absolute -top-1 -right-1 bg-amber-400 text-gray-800 p-1 rounded-full border-2 border-white">
                            <LockIcon className="h-3 w-3" />
                        </div>
                    )}
                </button>
            </Tooltip>
        </div>
    );
};

export default ChatbotFAB;
