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

function AppShell({
  entryStage,
  setEntryStage,
  showIntro,
  setShowIntro,
  introLiftRef,
  introFinishRef,
  gateCompleteRef,
}) {
  const { clearPass } = useStagePass();
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [homeAudience, setHomeAudience] = useState('students');
  const [isDark, setIsDark] = useState(getInitialDarkTheme);
  const [navPayload, setNavPayload] = useState({});
  const [speakingProfile, setSpeakingProfile] = useState(() => loadSpeakingProfile());
  const [pendingBoothTopic, setPendingBoothTopic] = useState(null);
  const [passportPopSignal, setPassportPopSignal] = useState(0);
  const skipNextAutoScrollRef = useRef(false);
  const hasScrolledOnReadyRef = useRef(false);
  const prevOverflowRef = useRef('');
  const mainRef = useRef(null);
  const pillPopTimerRef = useRef(null);

  const appReady = entryStage === 'ready';

  useEffect(() => {
    installPassportStorageBridge();
    return () => {
      if (pillPopTimerRef.current) clearTimeout(pillPopTimerRef.current);
    };
  }, []);

  // Lock body scroll while entryStage is not "ready"; restore on "ready" and unmount
  useEffect(() => {
    if (entryStage !== 'ready') {
      if (!prevOverflowRef.current) {
        prevOverflowRef.current = document.body.style.overflow || '';
      }
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflowRef.current || '';
      };
    }
    document.body.style.overflow = prevOverflowRef.current || '';
    return undefined;
  }, [entryStage]);

  // Reset scroll to top on first transition to "ready" unless an in-page #anchor is present
  useEffect(() => {
    if (entryStage !== 'ready' || hasScrolledOnReadyRef.current) return;
    hasScrolledOnReadyRef.current = true;
    const h = window.location.hash;
    const isTabOnlyOrEmpty = !h || NAV_TABS.some((t) => `#${t.id}` === h);
    if (isTabOnlyOrEmpty) {
      window.scrollTo(0, 0);
    }
  }, [entryStage]);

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

  // Smooth auto-scroll to top whenever main tab changes in ready state
  useEffect(() => {
    if (!appReady) return;
    if (skipNextAutoScrollRef.current) {
      skipNextAutoScrollRef.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, appReady]);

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
    if (introLiftRef.current) return;
    introLiftRef.current = true;
    setEntryStage((prev) => (prev === 'intro' ? 'onboarding' : prev));
  }, [introLiftRef, setEntryStage]);

  useEffect(() => {
    if (!appReady) return undefined;
    const t = setTimeout(() => {
      stampTab(activeTab);
    }, 350);
    return () => clearTimeout(t);
  }, [appReady, activeTab]);

  const handleIntroFinish = useCallback(() => {
    if (introFinishRef.current) return;
    introFinishRef.current = true;
    setShowIntro(false);
    setEntryStage((prev) => (prev === 'intro' ? 'onboarding' : prev));
  }, [introFinishRef, setEntryStage, setShowIntro]);

  const handleIntroUnmounted = useCallback(() => {
    // Gate manages its own focus when active
  }, []);

  const handleGateComplete = useCallback(
    (selection) => {
      if (gateCompleteRef.current) return;
      gateCompleteRef.current = true;
      const roleId = typeof selection === 'string' ? selection : selection?.role;
      setHomeAudience(roleId || 'students');
      setNavPayload({ audience: roleId || 'students', _ts: Date.now() });
      setEntryStage((prev) => (prev === 'onboarding' ? 'ready' : prev));
      if (pillPopTimerRef.current) clearTimeout(pillPopTimerRef.current);
      pillPopTimerRef.current = setTimeout(() => {
        setPassportPopSignal((n) => n + 1);
      }, 500);
    },
    [gateCompleteRef, setEntryStage]
  );

  const handleGateSkip = useCallback(() => {
    if (gateCompleteRef.current) return;
    gateCompleteRef.current = true;
    clearPass({ preserveLast: true });
    setHomeAudience('students');
    setNavPayload({ _ts: Date.now() });
    setEntryStage((prev) => (prev === 'onboarding' ? 'ready' : prev));
  }, [gateCompleteRef, clearPass, setEntryStage]);

  const handleGateExitComplete = useCallback(() => {
    mainRef.current?.focus({ preventScroll: true });
  }, []);

  const handleReplayIntro = useCallback(() => {
    introLiftRef.current = false;
    introFinishRef.current = false;
    gateCompleteRef.current = false;
    setEntryStage('intro');
    setShowIntro(true);
  }, [introLiftRef, introFinishRef, gateCompleteRef, setEntryStage, setShowIntro]);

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

        {/* 2-Step Post-Intro Stage Pass Gate (mounted beneath loader for gapless reveal) */}
        <AnimatePresence onExitComplete={handleGateExitComplete}>
          {(entryStage === 'intro' || entryStage === 'onboarding') && (
            <OnboardingGate
              key="onboarding-gate"
              isActive={entryStage === 'onboarding'}
              onComplete={handleGateComplete}
              onSkip={handleGateSkip}
            />
          )}
        </AnimatePresence>

        {/* Main App Shell: mounts strictly on entryStage === 'ready' for zero pre-Q&A flash */}
        {appReady && (
          <div className="relative z-0 min-h-screen flex flex-col">
            <Navbar
              activeTab={activeTab}
              onSelectTab={(tabId, payload) => handleNavigate(tabId, payload)}
              isDark={isDark}
              onToggleTheme={handleToggleTheme}
              introComplete={appReady}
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
                      introComplete={appReady}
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
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

export default function App() {
  const [entryStage, setEntryStage] = useState(() => {
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      if (new URLSearchParams(window.location.search).get('skipgate') === '1') {
        return 'ready';
      }
    }
    return 'intro';
  });
  const [showIntro, setShowIntro] = useState(() => entryStage === 'intro');
  const introLiftRef = useRef(false);
  const introFinishRef = useRef(false);
  const gateCompleteRef = useRef(false);

  const handleOpenGate = useCallback(() => {
    gateCompleteRef.current = false;
    setShowIntro(false);
    setEntryStage('onboarding');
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
        entryStage={entryStage}
        setEntryStage={setEntryStage}
        showIntro={showIntro}
        setShowIntro={setShowIntro}
        introLiftRef={introLiftRef}
        introFinishRef={introFinishRef}
        gateCompleteRef={gateCompleteRef}
      />
    </StagePassProvider>
  );
}
