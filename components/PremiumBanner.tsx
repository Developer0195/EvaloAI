
import React from 'react';
import { CheckIcon } from './icons';

interface PlanCardProps {
  title: string;
  price: number;
  features: string[];
  buttonText: string;
  isPopular?: boolean;
  onAction?: () => void;
  onSelect?: (plan: string) => void;
  tierId: string;
}

const PlanCard: React.FC<PlanCardProps> = ({ title, price, features, buttonText, isPopular = false, onAction, onSelect, tierId }) => (
  <div className={`relative flex flex-col p-6 rounded-2xl border transition-all duration-300 h-full ${
      isPopular 
      ? 'bg-white border-blue-500 ring-4 ring-blue-500/10 shadow-xl z-10 scale-105' 
      : 'bg-white border-gray-200 shadow-sm hover:border-blue-300 hover:shadow-md'
  }`}>
    {isPopular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-md whitespace-nowrap">
            Most Popular
        </div>
    )}
    
    <div className="mb-6 text-center pt-2">
        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <div className="flex items-baseline justify-center gap-0.5">
            <span className="text-3xl font-extrabold text-gray-900">₹{price}</span>
            <span className="text-sm font-medium text-gray-500">/mo</span>
        </div>
    </div>

    <ul className="space-y-4 mb-8 flex-1">
      {features.map((feature, index) => (
        <li key={index} className="flex items-start gap-3 text-sm text-gray-600">
          <CheckIcon className={`mt-0.5 flex-shrink-0 w-5 h-5 ${isPopular ? 'text-blue-600' : 'text-green-500'}`} />
          <span className="leading-snug">{feature}</span>
        </li>
      ))}
    </ul>

    <button 
        onClick={() => {
            if (onSelect) onSelect(tierId);
            else if (onAction) onAction();
        }}
        className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 shadow-sm active:scale-95 ${
            isPopular 
            ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-200' 
            : 'bg-gray-50 text-gray-900 hover:bg-gray-100 border border-gray-200 hover:border-gray-300'
        }`}
    >
      {buttonText}
    </button>
  </div>
);

interface PremiumBannerProps {
    onAction?: () => void;
    onSelectPlan?: (plan: string) => void;
}

const PremiumBanner: React.FC<PremiumBannerProps> = ({ onAction, onSelectPlan }) => {
  const plans = [
    {
      tierId: 'free',
      title: 'Free',
      price: 0,
      features: ['3 Job Searches/day', 'Basic Resume Builder', 'Community Support', 'Limited Job Details'],
      buttonText: onSelectPlan ? 'Select Free' : 'Try for Free',
    },
    {
      tierId: 'standard',
      title: 'Standard',
      price: 499,
      features: ['Unlimited Searches', 'Full Job Details', 'Direct Apply Links', '3 Resume Templates'],
      buttonText: onSelectPlan ? 'Select Standard' : 'Get Started',
    },
    {
      tierId: 'pro',
      title: 'Pro',
      price: 999,
      features: ['Everything in Standard', 'AI Career Chatbot', 'AI Cover Letter Writer', 'Unlimited Resume Scans'],
      buttonText: onSelectPlan ? 'Select Pro' : 'Upgrade to Pro',
      isPopular: true,
    },
    {
      tierId: 'expert',
      title: 'Expert',
      price: 2499,
      features: ['Everything in Pro', '2 Expert Coaching Calls', 'Priority Support', 'LinkedIn Optimization'],
      buttonText: onSelectPlan ? 'Select Expert' : 'Go Expert',
    }
  ];

  return (
    <div className="rounded-2xl p-4 md:p-8">
      {!onSelectPlan && (
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900">Simple, Transparent Pricing</h2>
            <p className="text-gray-500 mt-3 max-w-2xl mx-auto text-lg">Start for free, upgrade when you're ready to accelerate your career.</p>
          </div>
      )}
      
      {/* Grid Layout for stability */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 items-start max-w-7xl mx-auto">
        {plans.map(plan => (
            <div key={plan.title} className={plan.isPopular ? "transform lg:-translate-y-4" : ""}>
                <PlanCard 
                    {...plan} 
                    onAction={onAction} 
                    onSelect={onSelectPlan} 
                />
            </div>
        ))}
      </div>
    </div>
  );
};

export default PremiumBanner;
