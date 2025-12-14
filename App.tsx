
import React, { useState, useEffect } from 'react';
import JobSearchApp from './JobSearchApp';
import LandingPage from './components/LandingPage';
import SetupScreen, { SetupData } from './components/SetupScreen';
import AdminDashboard from './components/AdminDashboard';
import { JOB_PLATFORMS } from './constants';

interface AppState {
    hasSetup: boolean;
    name: string;
    role: string;
    location: string;
    experienceLevel?: string;
    goal?: string;
    workStyle?: string;
    priorities?: string[];
    tier?: string;
}

const App: React.FC = () => {
  // Navigation State
  // Default to false to skip landing page as requested
  const [showWelcome, setShowWelcome] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // User Data State
  const [appState, setAppState] = useState<AppState>({
      hasSetup: false,
      name: '',
      role: 'React Developer',
      location: 'Bangalore',
      tier: undefined // Start as undefined to force payment check
  });

  // Check for existing setup on mount
  useEffect(() => {
      const saved = localStorage.getItem('evaloai_setup');
      if (saved) {
          const parsed = JSON.parse(saved);
          setAppState({ ...parsed, hasSetup: true });
      }
  }, []);

  const handleSetupComplete = (data: SetupData) => {
      const newState: AppState = {
          hasSetup: true,
          name: data.name,
          role: data.role,
          location: data.location,
          experienceLevel: data.experienceLevel,
          goal: data.goal,
          workStyle: data.workStyle,
          priorities: data.priorities,
          tier: data.plan || 'standard'
      };
      setAppState(newState);
      localStorage.setItem('evaloai_setup', JSON.stringify(newState));
  };

  const handleLaunchApp = () => {
      setShowWelcome(false);
  };

  const handleBackToWelcome = () => {
      setShowWelcome(true);
  };

  // 1. Admin Dashboard (Overlay)
  if (isAdminOpen) {
      return <AdminDashboard onClose={() => setIsAdminOpen(false)} />;
  }

  // 2. Welcome / Landing Page
  if (showWelcome) {
      return (
        <LandingPage 
            onLaunchApp={handleLaunchApp} 
            onAdminClick={() => setIsAdminOpen(true)}
        />
      );
  }

  // 3. Setup Logic & Payment Enforcement
  // Logic: 
  // A. If user has NOT set up at all -> Show Setup from Step 1
  // B. If user HAS set up but has NO Tier (unpaid legacy) -> Show Setup from Step 4 (Payment)
  // C. If user HAS set up and HAS Tier -> Show App

  if (!appState.hasSetup) {
      return <SetupScreen onComplete={handleSetupComplete} onBack={handleBackToWelcome} />;
  }

  // Enforce Payment: If setup is done but no tier recorded (or empty string), force payment view
  if (appState.hasSetup && !appState.tier) {
      return (
        <SetupScreen 
            initialStep={4} 
            initialData={appState as unknown as SetupData} 
            onComplete={handleSetupComplete} 
            onBack={handleBackToWelcome} 
        />
      );
  }

  // 4. Main Application (Only accessible if Tier exists)
  return (
    <JobSearchApp 
        initialQuery={appState.role} 
        initialLocation={appState.location} 
        userName={appState.name}
        userTier={(appState.tier as any) || 'standard'}
        onLogout={handleBackToWelcome}
    />
  );
};

export default App;
