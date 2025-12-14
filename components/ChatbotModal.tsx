
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { getChatbotResponse } from '../services/geminiService';
import { LogoIcon, SendIcon, XIcon, BotIcon, UserIcon } from './icons';

interface ChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
  userTier: 'free' | 'standard' | 'pro' | 'expert';
}

const ChatbotModal: React.FC<ChatbotModalProps> = ({ isOpen, onClose, userTier }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'system', text: "Hello! I'm Evalo, your AI career coach. How can I help you with your job search today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const apiHistory = messages
        .filter(m => m.role === 'user' || m.role === 'model')
        .map(m => ({ role: m.role as 'user' | 'model', parts: [{ text: m.text }] }));

    try {
      const responseText = await getChatbotResponse(apiHistory, input);
      const modelMessage: ChatMessage = { role: 'model', text: responseText };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = { role: 'model', text: "Sorry, I'm having trouble connecting. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}>
      <div className="flex flex-col bg-white rounded-2xl shadow-2xl w-full max-w-lg h-[90vh] max-h-[700px] m-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <LogoIcon />
            <div>
                <h2 className="text-lg font-bold text-gray-900">AI Career Coach</h2>
                <p className="text-xs text-gray-500">Powered by Gemini</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-800 transition-colors">
            <XIcon />
          </button>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role !== 'user' && (
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <BotIcon />
                </div>
              )}
              <div className={`max-w-xs md:max-w-md px-4 py-2 rounded-2xl ${
                msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 
                msg.role === 'model' ? 'bg-gray-100 text-gray-800 rounded-bl-none' : 
                'bg-green-50 text-green-800 rounded-bl-none'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              </div>
               {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  <UserIcon />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <BotIcon />
              </div>
              <div className="max-w-xs md:max-w-md px-4 py-3 rounded-2xl bg-gray-100 text-gray-800 rounded-bl-none">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-blue-400 rounded-full animate-bounce delay-0"></span>
                  <span className="h-2 w-2 bg-blue-400 rounded-full animate-bounce delay-150"></span>
                  <span className="h-2 w-2 bg-blue-400 rounded-full animate-bounce delay-300"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center bg-gray-100 rounded-lg">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a career question..."
              className="flex-grow bg-transparent px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || input.trim() === ''}
              className="p-3 text-blue-600 disabled:text-gray-400 hover:text-blue-800 disabled:cursor-not-allowed transition-colors"
            >
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotModal;
