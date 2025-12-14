
import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardHome from './components/DashboardHome';
import JobFinderService from './components/JobFinderService';
import ResumeBuilder from './components/ResumeBuilder';
import InterviewPrep from './components/InterviewPrep';
import PricingPage from './components/PricingPage';
import SettingsScreen, { PlatformConfig } from './components/SettingsScreen';
import { JOB_PLATFORMS } from './constants';

interface JobSearchAppProps {
    initialQuery?: string;
    initialLocation?: string;
    userName?: string;
    userTier: 'free' | 'standard' | 'pro' | 'expert';
    onLogout?: () => void;
}

const JobSearchApp: React.FC<JobSearchAppProps> = ({ 
    initialQuery = "React Developer", 
    initialLocation = "Bangalore", 
    userName = "Guest", 
    userTier, 
    onLogout 
}) => {
    // Current View State (Routing)
    const [currentView, setCurrentView] = useState<string>('dashboard');
    
    // Global Platform State (Shared across services)
    const [platforms, setPlatforms] = useState<PlatformConfig[]>(() => {
        const saved = localStorage.getItem('evaloai_platforms');
        if (saved) {
            try { return JSON.parse(saved); } catch (e) {}
        }
        return JOB_PLATFORMS.map((p, index) => ({
            id: p.toLowerCase(),
            name: p,
            isEnabled: index < 5,
            isCustom: false
        }));
    });

    const activePlatformsList = useMemo(() => platforms.filter(p => p.isEnabled), [platforms]);
    const [activePlatformId, setActivePlatformId] = useState<string>('');

    useEffect(() => {
        if (activePlatformsList.length > 0 && !activePlatformId) {
            setActivePlatformId(activePlatformsList[0].id);
        }
    }, [activePlatformsList, activePlatformId]);

    // Platform Management Handlers
    const handleTogglePlatform = (id: string) => {
        setPlatforms(prev => {
            const updated = prev.map(p => p.id === id ? { ...p, isEnabled: !p.isEnabled } : p);
            localStorage.setItem('evaloai_platforms', JSON.stringify(updated));
            return updated;
        });
    };

    const handleAddCustomPlatform = (name: string, url: string) => {
        setPlatforms(prev => {
            const updated = [...prev, { id: `custom_${Date.now()}`, name, baseUrl: url, isEnabled: true, isCustom: true }];
            localStorage.setItem('evaloai_platforms', JSON.stringify(updated));
            return updated;
        });
    };

    const handleDeleteCustomPlatform = (id: string) => {
        setPlatforms(prev => {
            const updated = prev.filter(p => p.id !== id);
            localStorage.setItem('evaloai_platforms', JSON.stringify(updated));
            return updated;
        });
    };

    const handlePlanSelect = (plan: string) => {
        alert(`Plan ${plan} selected! In a real app, this would open Stripe.`);
        // Logic to update user tier would go here via prop callback or context
    };

    // Render Logic based on currentView (acting as Router)
    const renderContent = () => {
        switch (currentView) {
            case 'dashboard':
                return <DashboardHome userName={userName} onNavigate={setCurrentView} />;
            case 'jobs':
                return (
                    <JobFinderService 
                        userTier={userTier}
                        initialQuery={initialQuery}
                        initialLocation={initialLocation}
                        platforms={platforms}
                        activePlatformId={activePlatformId}
                        onPlatformChange={setActivePlatformId}
                    />
                );
            case 'resume':
                return <ResumeBuilder onOptimizeSearch={(keywords) => { setCurrentView('jobs'); /* Would pass keywords ideally */ }} />;
            case 'interview':
                return <InterviewPrep userName={userName} />;
            case 'pricing':
                return <PricingPage currentPlan={userTier} onSelectPlan={handlePlanSelect} />;
            case 'settings':
                return (
                    <SettingsScreen 
                        platforms={platforms}
                        onTogglePlatform={handleTogglePlatform}
                        onAddCustomPlatform={handleAddCustomPlatform}
                        onDeleteCustomPlatform={handleDeleteCustomPlatform}
                    />
                );
            case 'profile':
                return (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        <div className="text-center">
                            <h3 className="text-xl font-bold">User Profile</h3>
                            <p>Coming Soon</p>
                        </div>
                    </div>
                );
            case 'applications':
                // Simple view for applications if not in dashboard, or just reuse Dashboard
                return <DashboardHome userName={userName} onNavigate={setCurrentView} />;
            default:
                return <DashboardHome userName={userName} onNavigate={setCurrentView} />;
        }
    };

    return (
        <div className="flex h-screen bg-white font-sans text-gray-900 overflow-hidden print:h-auto">
            {/* Sidebar */}
            <Sidebar 
                userTier={userTier} 
                currentView={currentView} 
                onViewChange={setCurrentView} 
                onLogout={onLogout}
            />

            <div className="flex-1 flex flex-col min-w-0 bg-white h-full relative">
                {/* Header (Optional based on view, but kept for consistency) */}
                <Header />

                {/* Main Content Area - Full Page Views */}
                <main className="flex-1 overflow-hidden relative">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default JobSearchApp;
