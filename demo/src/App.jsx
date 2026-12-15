import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import IntroLoader from './components/IntroLoader';
import StageBackground from './components/StageBackground';
import GamificationLayer from './components/GamificationLayer';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import PracticeArena from './pages/PracticeArena';
import ProjectsHub from './pages/ProjectsHub';
import CommunityHub from './pages/CommunityHub';
import PartnersImpact from './pages/PartnersImpact';
import { NAV_TABS } from './data/interactupData';
import { loadSpeakingProfile, recordBoothAttempt } from './components/ui/speakingProfile';
import {
  installPassportStorageBridge,
  notifyPassportUpdate,
  awardStageEntryBonus,
  stampTab,
} from './utils/passportStore';

function getTabFromHash() {
  const hash = window.location.hash.replace('#', '').split('?')[0];
  return NAV_TABS.some((t) => t.id === hash) ? hash : 'home';
}

function getInitialDarkTheme() {
  try {
    const saved = localStorage.getItem('interactup-theme');
    return saved !== 'light';
  } catch {
    return true;
  }
}

const PILLAR_RGB_BY_AUDIENCE = {
  students: '255, 90, 54',
  colleges: '59, 130, 246',
  companies: '16, 185, 129',
  communities: '245, 158, 11',
};

const PILLAR_RGB_BY_TAB = {
  practice: '255, 90, 54',
  projects: '59, 130, 246',
  community: '245, 158, 11',
  partners: '16, 185, 129',
};

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [introComplete, setIntroComplete] = useState(false);
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [homeAudience, setHomeAudience] = useState('students');
  const [isDark, setIsDark] = useState(getInitialDarkTheme);
  const [navPayload, setNavPayload] = useState({});
  const [speakingProfile, setSpeakingProfile] = useState(() => loadSpeakingProfile());
  const [pendingBoothTopic, setPendingBoothTopic] = useState(null);
  const skipNextAutoScrollRef = useRef(false);
  const mainRef = useRef(null);

  useEffect(() => {
    installPassportStorageBridge();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      const root = document.documentElement;
      if (next) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      try {
        localStorage.setItem('interactup-theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const syncFromHash = () => {
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Smooth auto-scroll to top whenever main tab changes
  useEffect(() => {
    if (skipNextAutoScrollRef.current) {
      skipNextAutoScrollRef.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const handleNavigate = useCallback((tabId, payload = {}) => {
    const validTab = NAV_TABS.some((t) => t.id === tabId) ? tabId : 'home';
    setNavPayload({ ...payload, _ts: Date.now() });

    if (payload.pendingBoothTopic) {
      setPendingBoothTopic(payload.pendingBoothTopic);
    }

    if (payload.focusId) {
      skipNextAutoScrollRef.current = true;
    }

    if (window.location.hash !== `#${validTab}`) {
      window.location.hash = validTab;
    }
    setActiveTab(validTab);

    if (payload.focusId) {
      setTimeout(() => {
        const el = document.getElementById(payload.focusId);
        if (el) {
          const yOffset = -84;
          const top = el.getBoundingClientRect().top + window.scrollY + yOffset;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
          el.focus({ preventScroll: true });
          el.classList.add('focus-highlight-ring');
          setTimeout(() => el.classList.remove('focus-highlight-ring'), 1600);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 240);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleBoothCompleted = useCallback((attempt) => {
    const updated = recordBoothAttempt(attempt);
    setSpeakingProfile(updated);
    notifyPassportUpdate();
  }, []);

  const handleCurtainLift = useCallback(() => {
    setIntroComplete(true);
    awardStageEntryBonus();
  }, []);

  useEffect(() => {
    if (!introComplete) return undefined;
    const t = setTimeout(() => {
      stampTab(activeTab);
    }, 350);
    return () => clearTimeout(t);
  }, [introComplete, activeTab]);

  const handleIntroFinish = useCallback(() => {
    setIntroComplete(true);
    setShowIntro(false);
  }, []);

  const handleIntroUnmounted = useCallback(() => {
    mainRef.current?.focus({ preventScroll: true });
  }, []);

  const handleReplayIntro = useCallback(() => {
    setIntroComplete(false);
    setShowIntro(true);
  }, []);

  const activePillarRgb =
    activeTab === 'home'
      ? PILLAR_RGB_BY_AUDIENCE[homeAudience] || '255, 90, 54'
      : PILLAR_RGB_BY_TAB[activeTab] || '59, 130, 246';

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col text-body">
        {/* Global Animated Stage Background */}
        <StageBackground activePillarRgb={activePillarRgb} />

        {/* Unified Global Gamification Layer (+XP Bursts, Toasts, Confetti, Flying Sparks) */}
        <GamificationLayer />

        {/* Signature Opening Curtain Transition */}
        <AnimatePresence onExitComplete={handleIntroUnmounted}>
          {showIntro && (
            <IntroLoader
              key="intro-loader"
              onCurtainLift={handleCurtainLift}
              onFinish={handleIntroFinish}
            />
          )}
        </AnimatePresence>

        {/* Main App Shell with gentle Curtain-Up scale reveal */}
        <motion.div
          inert={!introComplete ? true : undefined}
          aria-hidden={!introComplete}
          animate={{
            scale: introComplete ? 1 : 0.97,
            opacity: introComplete ? 1 : 0.65,
          }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-0 min-h-screen flex flex-col origin-top"
        >
          <Navbar
            activeTab={activeTab}
            onSelectTab={(tabId, payload) => handleNavigate(tabId, payload)}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            introComplete={introComplete}
            onReplayIntro={handleReplayIntro}
          />

          <main id="main-content" tabIndex={-1} ref={mainRef} className="flex-1 outline-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'home' && (
                  <Home
                    onNavigate={handleNavigate}
                    initialAudience={navPayload.audience || null}
                    navTimestamp={navPayload._ts}
                    introComplete={introComplete}
                    onAudienceChange={setHomeAudience}
                  />
                )}
                {activeTab === 'practice' && (
                  <PracticeArena
                    initialSubTab={navPayload.subTab || 'booth'}
                    initialPrompt={navPayload.prompt || null}
                    pendingBoothTopic={pendingBoothTopic}
                    onDismissPendingTopic={() => setPendingBoothTopic(null)}
                    navTimestamp={navPayload._ts}
                    onBoothCompleted={handleBoothCompleted}
                    speakingProfile={speakingProfile}
                  />
                )}
                {activeTab === 'projects' && (
                  <ProjectsHub
                    initialSubTab={navPayload.subTab || 'live'}
                    initialProjectId={navPayload.projectId || null}
                    navTimestamp={navPayload._ts}
                  />
                )}
                {activeTab === 'community' && <CommunityHub />}
                {activeTab === 'partners' && (
                  <PartnersImpact
                    initialOpenModal={Boolean(navPayload.openModal)}
                    navTimestamp={navPayload._ts}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <Footer onSelectTab={handleNavigate} />
        </motion.div>
      </div>
    </MotionConfig>
  );
}
