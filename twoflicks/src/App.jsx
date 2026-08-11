import React, { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import ProfileScreen from './components/ProfileScreen';
import HomePage from './pages/HomePage';
import './index.css';

// App state machine:
//   intro → profiles → home
export default function App() {
  const [screen, setScreen] = useState('intro'); // 'intro' | 'profiles' | 'home'
  const [activeProfile, setActiveProfile] = useState(null);

  const handleIntroComplete = () => setScreen('profiles');

  const handleProfileSelect = (profile) => {
    setActiveProfile(profile);
    setScreen('home');
  };

  const handleProfileChange = (profile) => {
    setActiveProfile(profile);
  };

  return (
    <>
      {/* Intro splash — always mounted briefly */}
      {screen === 'intro' && (
        <IntroScreen onComplete={handleIntroComplete} />
      )}

      {/* Profile picker */}
      {screen === 'profiles' && (
        <ProfileScreen onSelect={handleProfileSelect} />
      )}

      {/* Main app */}
      {screen === 'home' && activeProfile && (
        <HomePage
          profile={activeProfile}
          onProfileChange={handleProfileChange}
        />
      )}
    </>
  );
}
