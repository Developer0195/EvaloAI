
import React from 'react';
import { CheckCircleIcon, CrownIcon, XIcon } from './icons';

interface PricingPageProps {
    onSelectPlan: (plan: string) => void;
    currentPlan: string;
}

const PricingPage: React.FC<PricingPageProps> = ({ onSelectPlan, currentPlan }) => {
    const tiers = [
        {
            id: 'free',
            name: 'Free',
            price: 0,
            features: [
                'Limited Job Searches (3/day)',
                'View 3 Job Details/day',
                'Basic Resume Builder (1 Template)',
                'Community Support'
            ],
            cta: 'Current Plan',
            color: 'bg-gray-100'
        },
        {
            id: 'standard',
            name: 'Standard',
            price: 499,
            features: [
                'Unlimited Job Searches',
                'Unlock All Job Details',
                'Direct Apply Links',
                'Resume Builder (3 Templates)',
                'Basic Application Tracking'
            ],
            cta: 'Upgrade to Standard',
            color: 'bg-blue-50 border-blue-200'
        },
        {
            id: 'pro',
            name: 'Pro',
            price: 999,
            features: [
                'Everything in Standard',
                'AI Career Chatbot (Unlimited)',
                'AI Cover Letter Writer',
                'Live AI Interview Coach (5 sessions/mo)',
                'Resume AI Score & Optimization'
            ],
            cta: 'Upgrade to Pro',
            highlight: true,
            color: 'bg-purple-50 border-purple-200'
        },
        {
            id: 'expert',
            name: 'Expert',
            price: 2499,
            features: [
                'Everything in Pro',
                'Unlimited Interview Coaching',
                '2 Expert Human Reviews/mo',
                'Priority Support',
                'LinkedIn Profile Optimization'
            ],
            cta: 'Go Expert',
            color: 'bg-amber-50 border-amber-200'
        }
    ];

    return (
        <div className="p-8 max-w-7xl mx-auto h-full overflow-y-auto animate-in fade-in duration-500">
            <div className="text-center mb-12">
                <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Transparent Pricing for Your Career Growth</h2>
                <p className="text-xl text-gray-500">Choose the plan that fits your ambition.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {tiers.map((tier) => (
                    <div 
                        key={tier.id} 
                        className={`relative p-6 rounded-2xl border flex flex-col transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${tier.color} ${tier.highlight ? 'border-purple-500 ring-2 ring-purple-500 ring-offset-2' : 'border-gray-200'}`}
                    >
                        {tier.highlight && (
                            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-md">
                                Most Popular
                            </div>
                        )}
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{tier.name}</h3>
                        <div className="mb-6">
                            <span className="text-4xl font-extrabold text-gray-900">₹{tier.price}</span>
                            <span className="text-gray-500 font-medium">/mo</span>
                        </div>
                        
                        <ul className="space-y-4 mb-8 flex-1">
                            {tier.features.map((feat, i) => (
                                <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                                    <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                                    <span className="leading-snug">{feat}</span>
                                </li>
                            ))}
                        </ul>

                        <button
                            onClick={() => onSelectPlan(tier.id)}
                            disabled={currentPlan === tier.id}
                            className={`w-full py-3 rounded-xl font-bold text-sm transition-all shadow-sm ${
                                currentPlan === tier.id 
                                ? 'bg-green-600 text-white cursor-default'
                                : tier.highlight 
                                    ? 'bg-purple-600 text-white hover:bg-purple-700 hover:shadow-lg'
                                    : 'bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg'
                            }`}
                        >
                            {currentPlan === tier.id ? 'Current Plan' : tier.cta}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PricingPage;
