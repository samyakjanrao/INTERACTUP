import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  useSyncExternalStore,
} from 'react';
import {
  Home,
  Mic,
  Briefcase,
  Users,
  Building2,
  Sun,
  Moon,
  Search,
  Award,
  X,
  ArrowRight,
  CheckCircle2,
  Lock,
  Sparkles,
  Rocket,
  Brain,
  Compass,
  Bell,
  BarChart3,
  Flame,
  RotateCcw,
  Zap,
  Target,
  Ticket,
  Menu,
} from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';
import { NAV_TABS } from '../data/interactupData';
import { useStagePass } from '../context/StagePassContext';
import {
  CROSS_SITE_BADGES,
  ALL_TAB_STAMPS,
  SPARK_IDS,
  getPassportSnapshot,
  subscribePassport,
  installPassportStorageBridge,
} from '../utils/passportStore';

const TAB_ICONS = {
  home: Home,
  practice: Mic,
  projects: Briefcase,
  community: Users,
  partners: Building2,
};

const COMMAND_DESTINATIONS = [
  {
    id: 'cmd-tab-home',
    title: 'Home — 4 Audience Workspaces',
    section: 'Hub',
    group: 'Tabs',
    keywords: 'home students colleges companies communities workspaces',
    tab: 'home',
    payload: {},
    Icon: Home,
    color: '#FF5A36',
  },
  {
    id: 'cmd-tab-practice',
    title: 'Practice Arena',
    section: 'Hub',
    group: 'Tabs',
    keywords: 'practice arena speaking studio booth streak matches',
    tab: 'practice',
    payload: {},
    Icon: Mic,
    color: '#FF5A36',
  },
  {
    id: 'cmd-tab-projects',
    title: 'Projects & Startups',
    section: 'Hub',
    group: 'Tabs',
    keywords: 'projects startups audits pitch mind nutrients',
    tab: 'projects',
    payload: {},
    Icon: Briefcase,
    color: '#3B82F6',
  },
  {
    id: 'cmd-tab-community',
    title: 'Community & Events',
    section: 'Hub',
    group: 'Tabs',
    keywords: 'community events ecosystems gallery immersion announcements',
    tab: 'community',
    payload: {},
    Icon: Users,
    color: '#F59E0B',
  },
  {
    id: 'cmd-tab-partners',
    title: 'Partners & Impact',
    section: 'Hub',
    group: 'Tabs',
    keywords: 'partners impact college chapters roi committee brands',
    tab: 'partners',
    payload: {},
    Icon: Building2,
    color: '#10B981',
  },
  {
    id: 'cmd-booth',
    title: '30-Second Speak Booth',
    section: 'Practice Arena',
    group: 'Tools',
    keywords: 'speak booth jam mic recording live demo',
    tab: 'practice',
    payload: { subTab: 'booth', focusId: 'speak-booth-panel' },
    Icon: Mic,
    color: '#FF5A36',
  },
  {
    id: 'cmd-turncoat',
    title: 'Turncoat Debate Mode',
    section: 'Practice Arena',
    keywords: 'turncoat debate flip stance mock press',
    tab: 'practice',
    payload: { subTab: 'booth', focusId: 'speak-booth-panel' },
    Icon: Sparkles,
    color: '#FF5A36',
  },
  {
    id: 'cmd-zap',
    title: 'Zap the Filler Words',
    section: 'Home · Students Workspace',
    keywords: 'zap filler words um basically like uh game',
    tab: 'home',
    payload: { audience: 'students' },
    Icon: Home,
    color: '#FF5A36',
  },
  {
    id: 'cmd-streak',
    title: 'Streak Arena & Box Breathing',
    section: 'Practice Arena',
    keywords: 'streak heatmap breathing warmup tongue twister leaderboard',
    tab: 'practice',
    payload: { subTab: 'streak' },
    Icon: Flame,
    color: '#F59E0B',
  },
  {
    id: 'cmd-matches',
    title: 'Circle Matches (Peer Pod Finder)',
    section: 'Practice Arena',
    keywords: 'circle matches shweta shukla pod weekend fluency',
    tab: 'practice',
    payload: { subTab: 'matches' },
    Icon: Users,
    color: '#FF5A36',
  },
  {
    id: 'cmd-mystery',
    title: 'Mini Mystery Audit Simulator',
    section: 'Projects & Startups',
    keywords: 'mystery audit simulator stock fixed asset pune',
    tab: 'projects',
    payload: { subTab: 'live', focusId: 'live-projects-panel' },
    Icon: Briefcase,
    color: '#3B82F6',
  },
  {
    id: 'cmd-pitch',
    title: '60s Startup Pitch Pacer',
    section: 'Projects & Startups',
    keywords: 'startup pitch pacer timer vc question blueprint syndicate',
    tab: 'projects',
    payload: { subTab: 'startup', focusId: 'pitch-timer-panel' },
    Icon: Rocket,
    color: '#10B981',
  },
  {
    id: 'cmd-nutrients',
    title: 'Mind Nutrients Micro-Quiz',
    section: 'Projects & Startups',
    keywords: 'mind nutrients valuation ai strategy quiz invite',
    tab: 'projects',
    payload: { subTab: 'nutrients' },
    Icon: Brain,
    color: '#3B82F6',
  },
  {
    id: 'cmd-stack',
    title: '13+ Ecosystems Stack Builder',
    section: 'Community & Events',
    keywords: 'ecosystems 13 clubs stack builder pass theatre connect circle',
    tab: 'community',
    payload: { subTab: 'ecosystems' },
    Icon: Users,
    color: '#F59E0B',
  },
  {
    id: 'cmd-gallery',
    title: 'Mock Press Gallery',
    section: 'Community & Events',
    keywords: 'mock press gallery samay raina rahul gandhi jam breakdown',
    tab: 'community',
    payload: { subTab: 'gallery' },
    Icon: Mic,
    color: '#FF5A36',
  },
  {
    id: 'cmd-immersion',
    title: 'New Delhi University Immersion',
    section: 'Community & Events',
    keywords: 'new delhi university immersion 3 day sprint pedagogy',
    tab: 'community',
    payload: { subTab: 'immersion' },
    Icon: Compass,
    color: '#F59E0B',
  },
  {
    id: 'cmd-announcements',
    title: 'Global Timezone Announcements',
    section: 'Community & Events',
    keywords: 'announcements global timezone ist gmt est rsvp schedule',
    tab: 'community',
    payload: { subTab: 'announcements' },
    Icon: Bell,
    color: '#3B82F6',
  },
  {
    id: 'cmd-roi',
    title: 'Campus Chapter ROI Calculator',
    section: 'Partners & Impact',
    keywords: 'campus chapter roi calculator mou 7 benefits college',
    tab: 'partners',
    payload: { subTab: 'chapters' },
    Icon: BarChart3,
    color: '#3B82F6',
  },
  {
    id: 'cmd-committee',
    title: 'National Core Committee',
    section: 'Partners & Impact',
    keywords: 'national core committee team directory leads inquiry',
    tab: 'partners',
    payload: { subTab: 'committee' },
    Icon: Building2,
    color: '#10B981',
  },
  {
    id: 'cmd-replay-stage-pass',
    title: 'Replay Stage Pass',
    section: 'Actions',
    group: 'Actions',
    keywords: 'replay stage pass role goal onboarding gate switch',
    action: 'replayStagePass',
    Icon: Ticket,
    color: '#F59E0B',
  },
  {
    id: 'cmd-replay-intro',
    title: 'Replay Opening Sequence',
    section: 'Actions',
    group: 'Actions',
    keywords: 'replay intro loader curtain opening animation sequence',
    action: 'replayIntro',
    Icon: RotateCcw,
    color: '#FF5A36',
  },
  {
    id: 'cmd-toggle-theme',
    title: 'Toggle Theme',
    section: 'Actions',
    group: 'Actions',
    keywords: 'toggle theme dark light obsidian stage studio alabaster',
    action: 'toggleTheme',
    Icon: Sun,
    color: '#3B82F6',
  },
];

function renderHighlightedMatch(text, query) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[#FF5A36]/25 dark:bg-[#FF5A36]/30 text-inherit rounded px-0.5">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export default function Navbar({
  activeTab,
  onSelectTab,
  isDark,
  onToggleTheme,
  introComplete = true,
  onReplayIntro,
  passportPopSignal = 0,
}) {
  const prefersReducedMotion = useReducedMotion();
  const { passMeta, openGate } = useStagePass();
  const passport = useSyncExternalStore(subscribePassport, getPassportSnapshot);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [displayXp, setDisplayXp] = useState(passport.totalXp);
  const [pillPop, setPillPop] = useState(false);
  const [comboSecLeft, setComboSecLeft] = useState(0);
  const prevXpRef = useRef(passport.totalXp);
  const mobileMenuBtnRef = useRef(null);
  const mobileDrawerRef = useRef(null);
  const mobileDrawerCloseRef = useRef(null);
  const desktopNavRef = useRef(null);
  const [navMeasureKey, setNavMeasureKey] = useState(0);

  // Re-measure active pill layout after Google Fonts finish loading & on nav resize
  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (active) setNavMeasureKey((k) => k + 1);
        })
        .catch(() => {});
    }
    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && desktopNavRef.current) {
      observer = new ResizeObserver(() => {
        if (active) setNavMeasureKey((k) => k + 1);
      });
      observer.observe(desktopNavRef.current);
    }
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeTab]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => {
      mobileDrawerCloseRef.current?.focus();
    }, 30);

    const onMobileKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        return;
      }
      if (e.key === 'Tab' && mobileDrawerRef.current) {
        const focusables = Array.from(
          mobileDrawerRef.current.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !mobileDrawerRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !mobileDrawerRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onMobileKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onMobileKeyDown);
      document.body.style.overflow = prevOverflow || '';
      mobileMenuBtnRef.current?.focus();
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    installPassportStorageBridge();
  }, []);

  // XP roll-up & scale pop on Navbar Passport Pill
  useEffect(() => {
    const startXp = prevXpRef.current;
    const targetXp = passport.totalXp;
    if (startXp === targetXp) return undefined;
    prevXpRef.current = targetXp;

    setPillPop(true);
    const popTimer = setTimeout(() => setPillPop(false), 550);

    let raf = null;
    const startMs = performance.now();
    const duration = 500;
    const tick = (now) => {
      const p = Math.min(1, (now - startMs) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayXp(Math.round(startXp + (targetXp - startXp) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      clearTimeout(popTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [passport.totalXp]);

  // Delayed pill pop after Stage Pass gate exits
  useEffect(() => {
    if (!passportPopSignal) return undefined;
    setPillPop(true);
    const t = setTimeout(() => setPillPop(false), 600);
    return () => clearTimeout(t);
  }, [passportPopSignal]);

  // Combo countdown indicator while multiplier > 1
  useEffect(() => {
    if (passport.comboMultiplier <= 1 || !passport.comboExpiresAt) {
      setComboSecLeft(0);
      return undefined;
    }
    const update = () => {
      const rem = Math.max(0, Math.ceil((passport.comboExpiresAt - Date.now()) / 1000));
      setComboSecLeft(rem);
    };
    update();
    const id = setInterval(update, 500);
    return () => clearInterval(id);
  }, [passport.comboMultiplier, passport.comboExpiresAt]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Quick Command Launcher State
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [cmdSelectedIdx, setCmdSelectedIdx] = useState(0);
  const cmdInputRef = useRef(null);
  const cmdDialogRef = useRef(null);
  const cmdPrevFocusRef = useRef(null);

  // Global Ctrl+K / Cmd+K and Escape listeners + focus trap
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDrawerOpen(false);
        setCmdOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        if (cmdOpen) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation?.();
          setCmdOpen(false);
          return;
        }
        if (drawerOpen) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation?.();
          setDrawerOpen(false);
        }
        return;
      }
      if (cmdOpen && e.key === 'Tab' && cmdDialogRef.current) {
        const focusables = Array.from(
          cmdDialogRef.current.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !cmdDialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !cmdDialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [cmdOpen, drawerOpen]);

  useEffect(() => {
    if (cmdOpen) {
      cmdPrevFocusRef.current = document.activeElement;
      setCmdQuery('');
      setCmdSelectedIdx(0);
      const t = setTimeout(() => cmdInputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
    if (cmdPrevFocusRef.current && typeof cmdPrevFocusRef.current.focus === 'function') {
      cmdPrevFocusRef.current.focus();
      cmdPrevFocusRef.current = null;
    }
    return undefined;
  }, [cmdOpen]);

  const filteredCommands = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return COMMAND_DESTINATIONS;
    return COMMAND_DESTINATIONS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [cmdQuery]);

  useEffect(() => {
    setCmdSelectedIdx(0);
  }, [cmdQuery]);

  const runCommandItem = useCallback(
    (item) => {
      if (!item) return;
      setCmdOpen(false);
      if (item.action === 'replayStagePass') {
        openGate();
        return;
      }
      if (item.action === 'replayIntro') {
        onReplayIntro?.();
        return;
      }
      if (item.action === 'toggleTheme') {
        onToggleTheme?.();
        return;
      }
      onSelectTab(item.tab, item.payload || {});
    },
    [onSelectTab, onReplayIntro, onToggleTheme, openGate]
  );

  const handleCommandKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setCmdOpen(false);
      return;
    }
    if (filteredCommands.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCmdSelectedIdx((prev) => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCmdSelectedIdx((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runCommandItem(filteredCommands[cmdSelectedIdx] || filteredCommands[0]);
    }
  };

  const handleLinkClick = (e, tabId) => {
    e.preventDefault();
    onSelectTab(tabId);
  };

  return (
    <>
      {/* Sticky Floating Glass Navbar */}
      <motion.header
        initial={prefersReducedMotion ? false : { y: '-100%' }}
        animate={{ y: introComplete ? '0%' : '-100%' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-50 transition-colors duration-300 border-b ${
          scrolled
            ? 'bg-white/80 dark:bg-[#060911]/[0.72] backdrop-blur-xl border-[#E2E8F0] dark:border-white/[0.08]'
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="h-16 flex items-center justify-between gap-2 xl:gap-4">
            {/* Left: Brand Link */}
            <a
              href="#home"
              onClick={(e) => handleLinkClick(e, 'home')}
              className="min-h-[44px] inline-flex items-center gap-2 text-left shrink-0"
              aria-label="InteractUp Home"
            >
              <span className="w-9 h-9 rounded-xl bg-[#FF5A36] text-[#0B0F1A] font-mono-data text-xs font-bold flex items-center justify-center shrink-0">
                IU
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display font-extrabold text-sm lg:text-base tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                  InteractUp
                </span>
                <span className="hidden sm:block font-mono-data text-[10px] lg:text-[11px] text-[#475569] dark:text-[#8B9AB1] mt-0.5">
                  interactup.in
                </span>
              </span>
            </a>

            {/* Center: Desktop 5-Tab Pill (lg+) */}
            <div ref={desktopNavRef} className="hidden lg:flex items-center justify-center min-w-0">
              <LayoutGroup key={navMeasureKey} id={`desktop-nav-pill-${navMeasureKey}`}>
                <nav
                  className="relative flex items-center flex-nowrap w-fit max-w-full p-1 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08]"
                  aria-label="Primary Navigation"
                >
                  {NAV_TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const isStamped = passport.stampedTabs.includes(tab.id);
                    return (
                      <a
                        key={tab.id}
                        href={`#${tab.id}`}
                        onClick={(e) => handleLinkClick(e, tab.id)}
                        aria-current={isActive ? 'page' : undefined}
                        aria-label={tab.label}
                        title={tab.label}
                        className={`relative whitespace-nowrap shrink-0 min-h-[36px] inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-[13px] font-medium transition-colors ${
                          isActive
                            ? 'text-white dark:text-[#0B0F1A]'
                            : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeMainNav"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-[#2563EB] dark:bg-[#3B82F6] z-0"
                          />
                        )}
                        <span className="relative z-10 whitespace-nowrap xl:hidden">
                          {tab.shortLabel}
                        </span>
                        <span className="relative z-10 whitespace-nowrap hidden xl:inline">
                          {tab.label}
                        </span>
                        {isStamped && !isActive && (
                          <span
                            title="Visited & stamped"
                            className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0"
                          />
                        )}
                      </a>
                    );
                  })}
                </nav>
              </LayoutGroup>
            </div>

            {/* Right Utilities: Search + Passport XP + Theme + Mobile Hamburger (<lg) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Search / Ctrl+K Pill (icon-only on lg, expands with kbd chip at xl+) */}
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setCmdOpen(true)}
                aria-label="Open quick command launcher"
                className="hidden sm:inline-flex min-w-[44px] min-h-[44px] px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#0E1422] hover:bg-[#F8FAFC] dark:hover:bg-[#141C2E] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] items-center justify-center gap-1.5 text-xs font-medium transition-colors shrink-0"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <kbd className="hidden xl:inline-block font-mono-data text-[10px] px-1.5 py-0.5 rounded-md bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1]">
                  Ctrl K
                </kbd>
              </motion.button>

              {/* Unified InteractUp Passport Pill with Reactive Pop, Streak & Combo */}
              <motion.button
                type="button"
                data-passport-pill
                animate={
                  !prefersReducedMotion && pillPop
                    ? { scale: [1, 1.08, 1] }
                    : { scale: 1 }
                }
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                onClick={() => setDrawerOpen(true)}
                aria-label="Open InteractUp Passport"
                className={`relative overflow-hidden shrink-0 min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl border bg-[#FFFFFF] dark:bg-[#0E1422] hover:bg-[#F8FAFC] dark:hover:bg-[#141C2E] hover:border-[#FF5A36]/45 inline-flex items-center gap-1.5 transition-colors ${
                  pillPop
                    ? 'border-[#FF5A36]/70 dark:border-[#FF5A36]/60'
                    : 'border-[#E2E8F0] dark:border-white/[0.08]'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-[#FF5A36] shrink-0" />
                <span className="hidden 2xl:inline font-display text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {passport.rank.name}
                </span>
                <span className="font-mono-data text-xs font-bold text-[#B83214] dark:text-[#FF8A70] tabular-nums whitespace-nowrap">
                  {displayXp} XP
                </span>
                {passport.streakCount > 0 && (
                  <span
                    title={`${passport.streakCount}-day streak`}
                    className="hidden xl:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#FFFBEB] dark:bg-[#F59E0B]/[0.12] text-[#92400E] dark:text-[#FBBF24] font-mono-data text-[10px] font-bold"
                  >
                    <Flame className="w-3 h-3" />
                    <span>{passport.streakCount}</span>
                  </span>
                )}
                {passport.comboMultiplier > 1 && comboSecLeft > 0 && (
                  <span className="relative overflow-hidden inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#FF5A36] text-[#0B0F1A] font-mono-data text-[10px] font-bold tabular-nums">
                    <Zap className="w-2.5 h-2.5" />
                    <span>x{passport.comboMultiplier}</span>
                    <span
                      aria-hidden="true"
                      style={{ width: `${Math.min(100, Math.round((comboSecLeft / 25) * 100))}%` }}
                      className="absolute bottom-0 left-0 h-[1.5px] bg-[#0B0F1A]/60 transition-[width] duration-300"
                    />
                  </span>
                )}
                {!prefersReducedMotion && pillPop && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: '-120%' }}
                    animate={{ x: '220%' }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12"
                  />
                )}
              </motion.button>

              {/* Light / Dark Theme Toggle */}
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={onToggleTheme}
                aria-pressed={isDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="hidden sm:inline-flex shrink-0 min-w-[44px] min-h-[44px] rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#0E1422] text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#141C2E] items-center justify-center transition-colors overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isDark ? (
                    <motion.span
                      key="icon-sun"
                      initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="inline-flex"
                    >
                      <Sun className="w-4 h-4 text-[#FBBF24]" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="icon-moon"
                      initial={{ rotate: 90, opacity: 0, scale: 0.7 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: -90, opacity: 0, scale: 0.7 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="inline-flex"
                    >
                      <Moon className="w-4 h-4 text-[#0F172A]" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Mobile / Tablet Hamburger Button (< lg) */}
              <button
                ref={mobileMenuBtnRef}
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label="Open navigation menu"
                className="lg:hidden shrink-0 min-w-[44px] min-h-[44px] rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#0E1422] text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#141C2E] inline-flex items-center justify-center transition-colors"
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile / Tablet Navigation Drawer (< lg) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setMobileMenuOpen(false);
            }}
            className="lg:hidden fixed inset-0 z-50 bg-[#0F172A]/55 dark:bg-[#060911]/80 backdrop-blur-sm flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
          >
            <motion.aside
              id="mobile-nav-drawer"
              ref={mobileDrawerRef}
              initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
              animate={{ x: 0, opacity: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0, transition: { duration: 0.12 } }
                  : { x: '100%', transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } }
              }
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onMouseDown={(e) => e.stopPropagation()}
              className="w-full max-w-xs h-full bg-[#FFFFFF] dark:bg-[#0E1422] border-l border-[#E2E8F0] dark:border-white/[0.08] p-5 flex flex-col justify-between overflow-y-auto shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-[#FF5A36] text-[#0B0F1A] font-mono-data text-xs font-bold flex items-center justify-center">
                      IU
                    </span>
                    <span className="font-display font-extrabold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                      InteractUp
                    </span>
                  </div>
                  <button
                    ref={mobileDrawerCloseRef}
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* All 5 Hub Links */}
                <nav aria-label="Mobile Navigation" className="space-y-1.5">
                  {NAV_TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const Icon = TAB_ICONS[tab.id] || Home;
                    const isStamped = passport.stampedTabs.includes(tab.id);
                    return (
                      <a
                        key={tab.id}
                        href={`#${tab.id}`}
                        onClick={(e) => {
                          handleLinkClick(e, tab.id);
                          setMobileMenuOpen(false);
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`min-h-[44px] flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A]'
                            : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#F5F7FB] dark:hover:bg-[#141C2E] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{tab.label}</span>
                        </span>
                        {isStamped && !isActive && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#10B981] shrink-0"
                            title="Visited & stamped"
                          />
                        )}
                      </a>
                    );
                  })}
                </nav>

                {/* Passport XP Summary Card */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setDrawerOpen(true);
                  }}
                  className="w-full min-h-[44px] rounded-2xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F5F7FB] dark:bg-[#141C2E] p-3.5 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-[#FF5A36]" />
                    <div>
                      <div className="font-display text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {passport.rank.name} Passport
                      </div>
                      <div className="font-mono-data text-[11px] text-[#B83214] dark:text-[#FF8A70] tabular-nums">
                        {displayXp} XP
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                </button>
              </div>

              {/* Drawer Footer Utilities: Quick Search + Theme Toggle */}
              <div className="pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setCmdOpen(true);
                  }}
                  className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F5F7FB] dark:bg-[#141C2E] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Quick Search</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-pressed={isDark}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="min-w-[44px] min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F5F7FB] dark:bg-[#141C2E] text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2 text-xs font-semibold"
                >
                  {isDark ? (
                    <Sun className="w-4 h-4 text-[#FBBF24]" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#0F172A]" />
                  )}
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* SLIDE-OVER INTERACTUP PASSPORT DRAWER                               */}
      {/* =================================================================== */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
            className="fixed inset-0 z-[96] bg-[#0F172A]/50 dark:bg-[#060911]/75 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="InteractUp Passport"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full bg-[#F5F7FB] dark:bg-[#060911] border-l border-[#E2E8F0] dark:border-white/[0.08] p-6 overflow-y-auto flex flex-col justify-between gap-6"
            >
              <div className="space-y-6">
                {/* Drawer Header */}
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                  <div>
                    <span className="font-mono-data text-xs font-bold uppercase tracking-widest text-[#FF5A36]">
                      InteractUp Passport
                    </span>
                    <h2 className="font-display text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                      {passport.rank.name}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-data text-[#475569] dark:text-[#94A3B8]">
                        {passMeta
                          ? `${passMeta.role.shortLabel} · ${passMeta.goal.label}`
                          : 'No Stage Pass active'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          openGate();
                        }}
                        className="font-mono-data text-[11px] font-bold text-[#FF5A36] hover:underline"
                      >
                        Replay Stage Pass
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close passport drawer"
                    className="w-11 h-11 rounded-xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Overall XP Progress Bar + Streak & Sparks Summary */}
                <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-data text-xs font-semibold text-[#475569] dark:text-[#8B9AB1]">
                      Cross-Site XP
                    </span>
                    <span className="font-mono-data text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                      {passport.totalXp} XP
                    </span>
                  </div>
                  <div className="relative h-3 rounded-full bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${passport.rank.progressPct}%` }}
                      transition={{ type: 'spring', stiffness: 240, damping: 26 }}
                      className="relative h-full bg-[#FF5A36] overflow-hidden"
                    >
                      {!prefersReducedMotion && pillPop && (
                        <motion.span
                          initial={{ x: '-100%' }}
                          animate={{ x: '200%' }}
                          transition={{ duration: 0.7, ease: 'easeOut' }}
                          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                        />
                      )}
                    </motion.div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <p className="font-mono-data text-xs text-[#475569] dark:text-[#8B9AB1]">
                      {passport.rank.nextName
                        ? `${passport.rank.xpToNext} XP to ${passport.rank.nextName}`
                        : 'Top Rank: Nexus Leader'}
                    </p>
                    <span className="inline-flex items-center gap-1 font-mono-data text-[11px] font-bold text-[#92400E] dark:text-[#FBBF24]">
                      <Sparkles className="w-3 h-3" />
                      <span>
                        {passport.collectedSparks.length}/{SPARK_IDS.length} Sparks
                      </span>
                    </span>
                  </div>

                  {/* 7-Day Activity Streak Dots */}
                  <div className="pt-3 border-t border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono-data text-[11px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span>{passport.streakCount}-Day Streak</span>
                    </span>
                    <div className="flex items-center gap-1.5" aria-label="7-day activity history">
                      {passport.last7Days.map((day) => (
                        <span
                          key={day.date}
                          title={day.date}
                          className={`w-2.5 h-2.5 rounded-full transition-colors ${
                            day.active
                              ? 'bg-[#10B981]'
                              : 'bg-[#E2E8F0] dark:bg-white/[0.10]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5 Hub Passport Stamps */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                      Hub Stamps
                    </span>
                    <span className="font-mono-data text-xs text-[#475569] dark:text-[#8B9AB1]">
                      {passport.stampedTabs.length} / {ALL_TAB_STAMPS.length} Stamped
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {ALL_TAB_STAMPS.map((st) => {
                      const stamped = passport.stampedTabs.includes(st.id);
                      return (
                        <motion.button
                          key={st.id}
                          type="button"
                          initial={false}
                          animate={
                            stamped && !prefersReducedMotion
                              ? { scale: [1.6, 1], rotate: [-8, -3] }
                              : { scale: 1, rotate: 0 }
                          }
                          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                          onClick={() => {
                            setDrawerOpen(false);
                            onSelectTab(st.id);
                          }}
                          style={{
                            borderColor: stamped ? st.color : undefined,
                          }}
                          className={`min-h-[44px] rounded-xl border px-1.5 py-2 flex flex-col items-center justify-center gap-1 text-center transition-colors ${
                            stamped
                              ? 'bg-[#FFFFFF] dark:bg-[#141C2E] text-[#0F172A] dark:text-[#F8FAFC]'
                              : 'bg-[#F5F7FB] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1] opacity-70'
                          }`}
                        >
                          <span
                            style={{ backgroundColor: stamped ? st.color : '#64748B' }}
                            className="w-2 h-2 rounded-full block"
                          />
                          <span className="font-mono-data text-[10px] font-bold truncate max-w-full">
                            {st.label}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Today's 3 Seeded Daily Quests */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                      <Target className="w-3.5 h-3.5 text-[#10B981]" />
                      <span>Today&apos;s Quests</span>
                    </span>
                    <span className="font-mono-data text-[11px] font-bold text-[#047857] dark:text-[#34D399]">
                      {passport.dailyCompleted.length}/3 &middot; +50 XP Bonus
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {passport.dailyQuests.map((q) => {
                      const done = passport.dailyCompleted.includes(q.id);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setDrawerOpen(false);
                            onSelectTab(q.tab, q.payload);
                          }}
                          className={`w-full text-left rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 text-xs transition-colors ${
                            done
                              ? 'bg-[#ECFDF5] dark:bg-[#10B981]/[0.08] border-[#10B981]/35 text-[#0F172A] dark:text-[#F8FAFC]'
                              : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8] hover:border-[#3B82F6]/45'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            {done ? (
                              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-[#10B981] shrink-0" fill="none" aria-hidden="true">
                                <motion.path
                                  d="M3.5 8.5L6.5 11.5L12.5 4.5"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  initial={{ pathLength: 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: 0.35, ease: 'easeOut' }}
                                />
                              </svg>
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#8B9AB1] opacity-50" />
                            )}
                            <span className={`truncate ${done ? 'font-semibold' : ''}`}>
                              {q.label}
                            </span>
                          </span>
                          {!done && <ArrowRight className="w-3 h-3 shrink-0 text-[#3B82F6]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 6 Cross-Site Badges Grid */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                      Cross-Site Badges
                    </span>
                    <span className="font-mono-data text-xs text-[#475569] dark:text-[#8B9AB1]">
                      {passport.unlockedBadges.length} / {CROSS_SITE_BADGES.length} Unlocked
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CROSS_SITE_BADGES.map((badge) => {
                      const unlocked = passport.unlockedBadges.includes(badge.id);
                      return (
                        <div
                          key={badge.id}
                          style={
                            unlocked
                              ? { boxShadow: `0 0 24px -10px ${badge.accent}55` }
                              : undefined
                          }
                          className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                            unlocked
                              ? badge.softBg
                              : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              {unlocked ? (
                                <CheckCircle2
                                  className="w-4 h-4 shrink-0"
                                  style={{ color: badge.accent }}
                                />
                              ) : (
                                <Lock className="w-4 h-4 text-[#94A3B8] opacity-40 shrink-0" />
                              )}
                              <span className="font-mono-data text-[10px] uppercase tracking-wider opacity-80">
                                {unlocked ? 'Unlocked' : 'Locked'}
                              </span>
                            </div>
                            <div className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                              {badge.label}
                            </div>
                            <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-1 leading-snug">
                              {badge.description}
                            </p>
                          </div>

                          {!unlocked && (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => {
                                setDrawerOpen(false);
                                onSelectTab(badge.tab, badge.payload);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#3B82F6] dark:text-[#60A5FA] hover:underline self-start"
                            >
                              <span>Go Unlock</span>
                              <ArrowRight className="w-3 h-3" />
                            </motion.button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08] font-mono-data text-[11px] text-[#475569] dark:text-[#8B9AB1]">
                Progress syncs automatically across all 5 InteractUp hubs.
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* QUICK COMMAND LAUNCHER MODAL (CTRL+K / CMD+K)                       */}
      {/* =================================================================== */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            key="quick-command-launcher"
            data-quick-launcher="open"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setCmdOpen(false);
            }}
            className="fixed inset-0 z-[98] bg-[#0F172A]/55 dark:bg-[#060911]/80 flex items-start justify-center pt-16 sm:pt-24 px-4"
            role="dialog"
            aria-modal="true"
            aria-label="Quick Command Launcher"
          >
            <motion.div
              ref={cmdDialogRef}
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-3xl bg-white/95 dark:bg-[#0E1422]/95 backdrop-blur-xl border border-[#E2E8F0] dark:border-white/[0.12] overflow-hidden shadow-2xl"
            >
              {/* Search Input Row */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                <Search className="w-4 h-4 text-[#475569] dark:text-[#8B9AB1] shrink-0" />
                <input
                  ref={cmdInputRef}
                  type="text"
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  onKeyDown={handleCommandKeyDown}
                  placeholder="Jump to tabs, Speak Booth, Mystery Audit, Stage Pass..."
                  className="flex-1 bg-transparent text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="font-mono-data text-[11px] px-2.5 py-1.5 rounded-lg bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1]"
                >
                  ESC
                </button>
              </div>

              {/* Grouped Command Results List with Gliding Highlight */}
              <div className="max-h-80 overflow-y-auto p-2 space-y-2">
                {filteredCommands.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#475569] dark:text-[#8B9AB1]">
                    No matching destinations found.
                  </div>
                ) : (
                  <LayoutGroup id="cmd-palette-highlight">
                    {['Tabs', 'Tools', 'Actions'].map((groupName) => {
                      const itemsInGroup = filteredCommands
                        .map((item, globalIdx) => ({ item, globalIdx }))
                        .filter(({ item }) => (item.group || 'Tools') === groupName);
                      if (itemsInGroup.length === 0) return null;
                      return (
                        <div key={groupName} className="space-y-0.5">
                          <div className="px-3 pt-1.5 pb-1 font-mono-data text-[10px] font-bold uppercase tracking-widest text-[#64748B] dark:text-[#8B9AB1]">
                            {groupName}
                          </div>
                          {itemsInGroup.map(({ item, globalIdx }) => {
                            const selected = globalIdx === cmdSelectedIdx;
                            const Icon = item.Icon;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onMouseEnter={() => setCmdSelectedIdx(globalIdx)}
                                onClick={() => runCommandItem(item)}
                                className="relative w-full text-left px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3 transition-colors"
                              >
                                {selected && (
                                  <motion.span
                                    layoutId="cmdPaletteRowActive"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    className="absolute inset-0 rounded-2xl bg-[#EFF6FF] dark:bg-[#3B82F6]/15 border border-[#3B82F6]/25 z-0"
                                    aria-hidden="true"
                                  />
                                )}
                                <div className="relative z-10 flex items-center gap-3 min-w-0">
                                  <span
                                    style={{ color: item.color }}
                                    className="w-8 h-8 rounded-xl bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-center shrink-0"
                                  >
                                    <Icon className="w-4 h-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <div className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC] truncate">
                                      {renderHighlightedMatch(item.title, cmdQuery)}
                                    </div>
                                    <div className="font-mono-data text-[11px] text-[#475569] dark:text-[#8B9AB1] truncate">
                                      {renderHighlightedMatch(item.section, cmdQuery)}
                                    </div>
                                  </div>
                                </div>
                                <ArrowRight
                                  className={`relative z-10 w-4 h-4 shrink-0 ${
                                    selected
                                      ? 'text-[#2563EB] dark:text-[#60A5FA]'
                                      : 'text-[#8B9AB1] opacity-50'
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </LayoutGroup>
                )}
              </div>

              <div className="px-5 py-2.5 border-t border-[#E2E8F0] dark:border-white/[0.08] bg-[#F5F7FB] dark:bg-[#141C2E] flex items-center justify-between gap-2 font-mono-data text-[11px] text-[#475569] dark:text-[#8B9AB1]">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/10 text-[10px]">
                    &uarr;&darr;
                  </kbd>
                  <span>Navigate</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/10 text-[10px]">
                    Enter
                  </kbd>
                  <span>Jump</span>
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
