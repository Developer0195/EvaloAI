
import React, { useState } from 'react';
import WebsiteHeader from './WebsiteHeader';
import WebsiteFooter from './WebsiteFooter';
import PremiumBanner from './PremiumBanner';
import { SearchIcon, BotIcon, UsersIcon, FileTextIcon, MicrophoneIcon, BriefcaseIcon, LockIcon, SparklesIcon, CheckCircleIcon, ArrowUturnRightIcon, LocationIcon, UserIcon } from './icons';
import { MockBackend } from '../services/mockBackend';

interface LandingPageProps {
  onLaunchApp: () => void;
  onAdminClick: () => void;
}

interface ServiceCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  features: string[];
  color: string;
  onClick: () => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ icon, title, description, features, color, onClick }) => (
    <div 
        onClick={onClick}
        className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer relative overflow-hidden"
    >
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-[0.03] rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700`}></div>
        
        <div className={`flex items-center justify-center h-14 w-14 rounded-2xl ${color} text-white mb-6 shadow-md group-hover:scale-110 transition-transform relative z-10`}>
            {icon}
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">{title}</h3>
        <p className="text-gray-600 mb-6 leading-relaxed text-sm min-h-[60px]">{description}</p>
        
        <ul className="space-y-2 mb-6">
            {features.map((feature, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-500">
                    <CheckCircleIcon className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                </li>
            ))}
        </ul>

        <div className="flex items-center text-blue-600 font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
            <span>Try this feature</span>
            <ArrowUturnRightIcon className="w-4 h-4 ml-2" />
        </div>
    </div>
);

const LandingPage: React.FC<LandingPageProps> = ({ onLaunchApp, onAdminClick }) => {
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const handleContactSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      
      // Basic validation
      if (!contactForm.name || !contactForm.email || !contactForm.message) {
          alert("Please fill in all fields.");
          return;
      }

      setContactStatus('sending');
      
      // Simulate network delay
      setTimeout(() => {
          MockBackend.addMessage(contactForm);
          setContactStatus('success');
          setContactForm({ name: '', email: '', message: '' });
          setTimeout(() => setContactStatus('idle'), 3000);
      }, 1000);
  };

  return (
    <div className="bg-white min-h-screen text-gray-800 font-sans flex flex-col">
      <WebsiteHeader onLaunchApp={onLaunchApp} />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative text-center py-24 px-4 sm:py-32 overflow-hidden bg-slate-50">
             {/* Background Blobs */}
             <div className="absolute inset-0 pointer-events-none">
                 <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-200/40 blur-3xl animate-blob"></div>
                 <div className="absolute top-[20%] right-[-10%] w-[35%] h-[35%] rounded-full bg-purple-200/40 blur-3xl animate-blob animation-delay-2000"></div>
                 <div className="absolute bottom-[-10%] left-[20%] w-[30%] h-[30%] rounded-full bg-emerald-200/40 blur-3xl animate-blob animation-delay-4000"></div>
             </div>

             <div className="relative z-10 max-w-5xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-blue-100 shadow-sm mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <SparklesIcon className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">Welcome to EvaloAI</span>
                </div>
                <h1 className="text-5xl sm:text-7xl font-extrabold text-gray-900 tracking-tight mb-6 leading-[1.1]">
                    Your Career, <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Supercharged by AI.</span>
                </h1>
                <p className="max-w-2xl mx-auto mt-6 text-xl text-slate-600 leading-relaxed">
                    The only platform that combines job aggregation, AI resume optimization, and real-time interview coaching into one seamless experience.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
                    <button
                        onClick={onLaunchApp}
                        className="px-8 py-4 bg-gray-900 text-white font-bold rounded-2xl shadow-xl hover:bg-gray-800 hover:shadow-2xl hover:scale-105 transition-all text-lg flex items-center justify-center gap-3"
                    >
                        <BriefcaseIcon className="w-6 h-6 text-blue-400" />
                        Launch Platform
                    </button>
                    <a
                        href="#showcase"
                        className="px-8 py-4 bg-white text-gray-700 font-bold rounded-2xl shadow-md border border-gray-200 hover:bg-gray-50 transition-all text-lg"
                    >
                        Explore Services
                    </a>
                </div>
             </div>
        </section>

        {/* Services Showcase Grid */}
        <section id="showcase" className="py-24 px-4 sm:px-6 lg:px-8 bg-white relative">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-blue-600 font-bold tracking-widest uppercase text-xs mb-2 block">Our Ecosystem</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">Comprehensive Career Services</h2>
              <p className="max-w-2xl mx-auto mt-4 text-lg text-gray-500">
                Click on any service card below to enter the application and start using that feature.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <ServiceCard 
                icon={<SearchIcon className="w-7 h-7" />} 
                title="Unified Job Search" 
                description="Aggregates listings from LinkedIn, Indeed, Glassdoor, and niche boards into a single, clutter-free feed."
                features={["Multi-platform aggregation", "Smart filtering", "One-click application"]}
                color="bg-blue-600"
                onClick={onLaunchApp}
              />
              <ServiceCard 
                icon={<FileTextIcon className="w-7 h-7" />} 
                title="AI Resume Builder" 
                description="Create ATS-beating resumes in minutes. Import your PDF and let our AI optimize keywords for specific job roles."
                features={["PDF Import & Parsing", "ATS Score Analysis", "Auto-optimization"]}
                color="bg-purple-600"
                onClick={onLaunchApp}
              />
              <ServiceCard 
                icon={<MicrophoneIcon className="w-7 h-7" />} 
                title="Live Interview Coach" 
                description="Practice with Nexus AI in a real-time voice and video environment. Get instant feedback on your tone and answers."
                features={["Real-time Voice Interaction", "Behavioral Analysis", "Feedback Reports"]}
                color="bg-rose-600"
                onClick={onLaunchApp}
              />
              <ServiceCard 
                icon={<BotIcon className="w-7 h-7" />} 
                title="Career Chatbot" 
                description="Stuck on a cover letter? Need quick advice? Our 24/7 AI Chatbot provides instant, personalized career guidance."
                features={["Instant Q&A", "Cover Letter Writer", "Salary Negotiation"]}
                color="bg-indigo-600"
                onClick={onLaunchApp}
              />
              <ServiceCard 
                icon={<BriefcaseIcon className="w-7 h-7" />} 
                title="Application Tracker" 
                description="Keep your job search organized. Move applications through stages and never miss a follow-up deadline."
                features={["Kanban Board View", "Status Updates", "History Logging"]}
                color="bg-emerald-600"
                onClick={onLaunchApp}
              />
              <ServiceCard 
                icon={<UsersIcon className="w-7 h-7" />} 
                title="Expert Guidance" 
                description="Connect with real industry professionals for mock interviews and resume reviews when you need that human touch."
                features={["1-on-1 Coaching", "Industry Insiders", "Priority Support"]}
                color="bg-amber-600"
                onClick={onLaunchApp}
              />
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-24 px-4 sm:px-6 bg-slate-50 border-t border-gray-200">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row items-center gap-16">
                    <div className="md:w-1/2">
                        <span className="text-indigo-600 font-bold tracking-widest uppercase text-xs mb-2 block">Our Story</span>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-6">Democratizing Career Success</h2>
                        <p className="text-lg text-gray-600 leading-relaxed mb-6">
                            EvaloAI was born from a simple observation: the job search process is broken. Resume black holes, ghosting, and generic advice have become the norm.
                        </p>
                        <p className="text-lg text-gray-600 leading-relaxed">
                            We believe everyone deserves access to elite career coaching. By harnessing the power of advanced AI, we provide personalized guidance, real-time feedback, and automated tools that were previously available only to executives.
                        </p>
                    </div>
                    <div className="md:w-1/2 grid grid-cols-2 gap-4">
                        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
                            <h4 className="text-4xl font-extrabold text-indigo-600 mb-2">10k+</h4>
                            <p className="text-gray-600 font-medium">Users Helped</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 mt-8">
                            <h4 className="text-4xl font-extrabold text-purple-600 mb-2">94%</h4>
                            <p className="text-gray-600 font-medium">Success Rate</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
                            <h4 className="text-4xl font-extrabold text-blue-600 mb-2">24/7</h4>
                            <p className="text-gray-600 font-medium">AI Availability</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 mt-8">
                            <h4 className="text-4xl font-extrabold text-emerald-600 mb-2">50+</h4>
                            <p className="text-gray-600 font-medium">Partner Companies</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* Pricing Preview */}
        <section id="pricing" className="py-24 px-4 sm:px-6 bg-white border-t border-gray-200">
            <div className="max-w-5xl mx-auto">
                <PremiumBanner onAction={onLaunchApp} />
            </div>
        </section>

        {/* Careers Section */}
        <section id="careers" className="py-24 px-4 sm:px-6 bg-slate-50 border-t border-gray-200">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <span className="text-purple-600 font-bold tracking-widest uppercase text-xs mb-2 block">Join Us</span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">Build the Future of Work</h2>
                    <p className="max-w-2xl mx-auto mt-4 text-lg text-gray-500">
                        We are a passionate team of engineers, designers, and career coaches.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {['Senior Full Stack Engineer', 'AI Research Scientist', 'Product Marketing Manager'].map((role, i) => (
                        <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded">Remote</span>
                                <span className="text-gray-400 text-xs font-mono">Full-time</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">{role}</h3>
                            <p className="text-gray-600 text-sm mb-6">Help us build the next generation of career tools. Competitive salary and equity.</p>
                            <button className="text-purple-600 font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                                View Details <ArrowUturnRightIcon className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-24 px-4 sm:px-6 bg-white border-t border-gray-200">
            <div className="max-w-4xl mx-auto">
                <div className="bg-blue-600 rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row">
                    <div className="p-10 md:w-1/2 text-white flex flex-col justify-between">
                        <div>
                            <h2 className="text-3xl font-extrabold mb-4">Get in Touch</h2>
                            <p className="text-blue-100 mb-8">Have questions about our platform or enterprise solutions? We'd love to hear from you.</p>
                            
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white/10 rounded-lg">
                                        <BotIcon className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="font-medium">support@evaloai.com</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white/10 rounded-lg">
                                        <LocationIcon className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="font-medium">San Francisco, CA</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="mt-12 flex gap-4">
                            {/* Social Icons Placeholder */}
                            <div className="w-8 h-8 bg-white/20 rounded-full hover:bg-white/30 cursor-pointer transition-colors"></div>
                            <div className="w-8 h-8 bg-white/20 rounded-full hover:bg-white/30 cursor-pointer transition-colors"></div>
                            <div className="w-8 h-8 bg-white/20 rounded-full hover:bg-white/30 cursor-pointer transition-colors"></div>
                        </div>
                    </div>
                    
                    <div className="p-10 md:w-1/2 bg-white">
                        <form className="space-y-4" onSubmit={handleContactSubmit}>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Name</label>
                                <input 
                                    type="text" 
                                    required
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" 
                                    placeholder="John Doe" 
                                    value={contactForm.name}
                                    onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                                    disabled={contactStatus === 'sending'}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                                <input 
                                    type="email" 
                                    required
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" 
                                    placeholder="john@company.com" 
                                    value={contactForm.email}
                                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                                    disabled={contactStatus === 'sending'}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Message</label>
                                <textarea 
                                    rows={4} 
                                    required
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                                    placeholder="How can we help?"
                                    value={contactForm.message}
                                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                                    disabled={contactStatus === 'sending'}
                                ></textarea>
                            </div>
                            <button 
                                type="submit" 
                                disabled={contactStatus === 'sending' || contactStatus === 'success'}
                                className={`w-full font-bold py-3 rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2 ${
                                    contactStatus === 'success' ? 'bg-green-600 text-white' : 
                                    contactStatus === 'sending' ? 'bg-gray-400 text-white cursor-not-allowed' :
                                    contactStatus === 'error' ? 'bg-red-600 text-white hover:bg-red-700' :
                                    'bg-gray-900 text-white hover:bg-gray-800'
                                }`}
                            >
                                {contactStatus === 'sending' ? (
                                    'Sending...'
                                ) : contactStatus === 'success' ? (
                                    <>
                                        <CheckCircleIcon className="w-5 h-5" />
                                        Sent Successfully
                                    </>
                                ) : contactStatus === 'error' ? (
                                    'Error - Try Again'
                                ) : (
                                    'Send Message'
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
      </main>

      <div className="relative">
        <WebsiteFooter />
        <button 
            onClick={onAdminClick}
            className="absolute bottom-6 right-6 text-gray-500 hover:text-white p-3 rounded-full hover:bg-white/10 transition-all opacity-30 hover:opacity-100 z-10"
            title="Admin Login"
        >
            <LockIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default LandingPage;
