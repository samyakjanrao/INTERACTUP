import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import IntroLoader from './components/IntroLoader';
import OnboardingGate from './components/OnboardingGate';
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
import { StagePassProvider, useStagePass } from './context/StagePassContext';
import { loadSpeakingProfile, recordBoothAttempt } from './components/ui/speakingProfile';
import {
  installPassportStorageBridge,
  notifyPassportUpdate,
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

function AppShell({ phase, setPhase, showIntro, setShowIntro }) {
  const { role: savedPassRole, hasSavedPass, clearPass } = useStagePass();
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [homeAudience, setHomeAudience] = useState(() => savedPassRole || 'students');
  const [isDark, setIsDark] = useState(getInitialDarkTheme);
  const [navPayload, setNavPayload] = useState({});
  const [speakingProfile, setSpeakingProfile] = useState(() => loadSpeakingProfile());
  const [pendingBoothTopic, setPendingBoothTopic] = useState(null);
  const [passportPopSignal, setPassportPopSignal] = useState(0);
  const skipNextAutoScrollRef = useRef(false);
  const mainRef = useRef(null);
  const pillPopTimerRef = useRef(null);

  const appRevealed = phase === 'app';

  useEffect(() => {
    installPassportStorageBridge();
    return () => {
      if (pillPopTimerRef.current) clearTimeout(pillPopTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase === 'app' && !showIntro) {
      document.body.style.overflow = '';
    } else if (phase === 'gate') {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      if (phase === 'app') document.body.style.overflow = '';
    };
  }, [phase, showIntro]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#060911' : '#F5F7FB');
    }
    try {
      localStorage.setItem('interactup-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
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
    setPhase((prev) => (prev === 'intro' ? (hasSavedPass ? 'app' : 'gate') : prev));
  }, [setPhase, hasSavedPass]);

  useEffect(() => {
    if (!appRevealed) return undefined;
    const t = setTimeout(() => {
      stampTab(activeTab);
    }, 350);
    return () => clearTimeout(t);
  }, [appRevealed, activeTab]);

  const handleIntroFinish = useCallback(() => {
    setShowIntro(false);
    setPhase((prev) => (prev === 'intro' ? (hasSavedPass ? 'app' : 'gate') : prev));
  }, [setPhase, setShowIntro, hasSavedPass]);

  const handleIntroUnmounted = useCallback(() => {
    // Gate manages its own focus when revealed
  }, []);

  const handleGateComplete = useCallback(
    (roleId) => {
      setHomeAudience(roleId);
      setActiveTab('home');
      if (window.location.hash !== '#home') {
        window.location.hash = 'home';
      }
      setNavPayload({ audience: roleId, _ts: Date.now() });
      setPhase('app');
      if (pillPopTimerRef.current) clearTimeout(pillPopTimerRef.current);
      pillPopTimerRef.current = setTimeout(() => {
        setPassportPopSignal((n) => n + 1);
      }, 500);
    },
    [setPhase]
  );

  const handleGateSkip = useCallback(() => {
    clearPass();
    setHomeAudience('students');
    setActiveTab('home');
    if (window.location.hash !== '#home') {
      window.location.hash = 'home';
    }
    setNavPayload({ audience: 'students', _ts: Date.now() });
    setPhase('app');
  }, [clearPass, setPhase]);

  const handleReplayIntro = useCallback(() => {
    setPhase('intro');
    setShowIntro(true);
  }, [setPhase]);

  const activePillarRgb =
    activeTab === 'home'
      ? PILLAR_RGB_BY_AUDIENCE[homeAudience] || '255, 90, 54'
      : PILLAR_RGB_BY_TAB[activeTab] || '59, 130, 246';

  useEffect(() => {
    document.documentElement.style.setProperty('--active-pillar-rgb', activePillarRgb);
  }, [activePillarRgb]);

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

        {/* 2-Step Post-Intro Stage Pass Gate (mounted beneath loader for gapless reveal when no saved pass) */}
        <AnimatePresence>
          {((phase === 'intro' && !hasSavedPass) || phase === 'gate') && (
            <OnboardingGate
              key="stage-pass-gate"
              isActive={phase === 'gate'}
              onComplete={handleGateComplete}
              onSkip={handleGateSkip}
            />
          )}
        </AnimatePresence>

        {/* Main App Shell with gentle Curtain-Up scale reveal */}
        <motion.div
          inert={!appRevealed ? true : undefined}
          aria-hidden={!appRevealed}
          animate={{
            scale: appRevealed ? 1 : 0.97,
            opacity: appRevealed ? 1 : 0.65,
          }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-0 min-h-screen flex flex-col origin-top"
        >
          <Navbar
            activeTab={activeTab}
            onSelectTab={(tabId, payload) => handleNavigate(tabId, payload)}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            introComplete={appRevealed}
            onReplayIntro={handleReplayIntro}
            passportPopSignal={passportPopSignal}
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
                    introComplete={appRevealed}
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

export default function App() {
  const [phase, setPhase] = useState('intro');
  const [showIntro, setShowIntro] = useState(true);

  const handleOpenGate = useCallback(() => {
    setShowIntro(false);
    setPhase('gate');
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    const onDebugGate = () => handleOpenGate();
    window.addEventListener('interactup:debug-open-gate', onDebugGate);
    return () => window.removeEventListener('interactup:debug-open-gate', onDebugGate);
  }, [handleOpenGate]);

  return (
    <StagePassProvider onOpenGate={handleOpenGate}>
      <AppShell
        phase={phase}
        setPhase={setPhase}
        showIntro={showIntro}
        setShowIntro={setShowIntro}
      />
    </StagePassProvider>
  );
}
