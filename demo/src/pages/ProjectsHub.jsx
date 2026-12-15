import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  MapPin,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  ArrowRight,
  Briefcase,
  Rocket,
  Brain,
  Award,
  Shuffle,
  Lightbulb,
  ChevronDown,
  Building2,
  ClipboardCheck,
  Sparkles,
  Check,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';
import Modal from '../components/ui/Modal';
import HiddenSpark from '../components/HiddenSpark';
import StatTile from '../components/ui/StatTile';
import ToolShell from '../components/ui/ToolShell';
import { GoalNudgeTag } from '../context/StagePassContext';
import * as interactupData from '../data/interactupData';

// === DEVELOPER 2 WORKSPACE ===
// Projects & Startups Execution Hub: Mini Mystery Audit Simulator, Stream/City Matcher, Corporate Estimator,
// 60s Structured Pitch Pacer + Tough VC Question Generator, and Mind Nutrients 5-Min Skill Micro-Quizzes.

// ---------------------------------------------------------------------------
// 1. CONSTANTS, FALLBACKS & PERSISTENCE
// ---------------------------------------------------------------------------
const HUB_STORAGE_KEY = 'interactup-projects-hub-v1';

const BADGE_LIST = [
  { id: 'Field Auditor', label: 'Field Auditor', color: '#3B82F6' },
  { id: 'Pitch Tested', label: 'Pitch Tested', color: '#10B981' },
  { id: 'Fast-Track Scholar', label: 'Fast-Track Scholar', color: '#F59E0B' },
];

function loadHubProgress() {
  try {
    const raw = localStorage.getItem(HUB_STORAGE_KEY);
    if (!raw) return { xp: 0, badges: [] };
    const parsed = JSON.parse(raw);
    return {
      xp: Number(parsed.xp) || 0,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
  } catch {
    return { xp: 0, badges: [] };
  }
}

const AUDIT_CHECKS = [
  { id: 'chk-greet', label: 'Staff greeted customer within 10 seconds of entry' },
  { id: 'chk-wait', label: 'Billing counter wait time stayed under 3 minutes' },
  { id: 'chk-promo', label: 'Promotional display matched brand compliance guide' },
  { id: 'chk-clean', label: 'Storefront lighting & floor cleanliness rated 4/5+' },
];

const OBSERVER_NOTES = [
  { id: 'Smooth Experience', label: 'Smooth Experience', bonus: 0 },
  { id: 'Needs Billing Support', label: 'Needs Billing Support', bonus: -5 },
  { id: 'Display Missing', label: 'Display Missing', bonus: -10 },
];

const CITY_FILTER_PILLS = [
  'All Cities',
  'Delhi NCR',
  'Mumbai',
  'Bengaluru',
  'Pune',
  'Kolkata',
  'Tier-2/3 Hubs',
];

const STREAM_FILTER_PILLS = [
  'All Streams',
  'Management',
  'Engineering',
  'Commerce',
  'Law',
  'Arts',
];

const FALLBACK_PROJECT_TRACKS = [
  {
    id: 'proj-mystery',
    code: 'PRJ-01',
    title: 'Mystery Audit',
    subtitle: 'Customer Experience & Branch Service Checks',
    deliverable: 'Standardized store scorecard, staff interaction log & timestamped verification',
    cities: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Tier-2/3 Hubs'],
    streams: ['Management', 'Commerce', 'Arts', 'Law'],
    status: 'Active Track',
    duration: '2–4 Weeks',
  },
  {
    id: 'proj-fixed-asset',
    code: 'PRJ-02',
    title: 'Fixed Asset Audit',
    subtitle: 'Physical Asset Verification, Tagging & Reconciliation',
    deliverable: 'Asset reconciliation sheet, barcode tag verification & exception report',
    cities: ['Mumbai', 'Bengaluru', 'Delhi NCR', 'Kolkata'],
    streams: ['Commerce', 'Engineering', 'Management'],
    status: 'Active Track',
    duration: '3 Weeks',
  },
  {
    id: 'proj-stock',
    code: 'PRJ-03',
    title: 'Stock Audit',
    subtitle: 'Warehouse & Retail Physical Inventory Verification',
    deliverable: 'SKU count variance summary & shelf-readiness audit sheet',
    cities: ['Delhi NCR', 'Pune', 'Kolkata', 'Mumbai', 'Tier-2/3 Hubs'],
    streams: ['Commerce', 'Management', 'Engineering'],
    status: 'Active Track',
    duration: '1–3 Weeks',
  },
  {
    id: 'proj-research',
    code: 'PRJ-04',
    title: 'Pan-India Market & Youth Research',
    subtitle: 'Primary Field Surveys & Youth Consumer Insights',
    deliverable: '40-respondent insight brief & pricing sensitivity chart',
    cities: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata', 'Tier-2/3 Hubs'],
    streams: ['Management', 'Engineering', 'Commerce', 'Law', 'Arts'],
    status: 'Active Track',
    duration: '3–5 Weeks',
  },
  {
    id: 'proj-campus',
    code: 'PRJ-05',
    title: 'Campus Activation & Youth Awareness',
    subtitle: '45+ Campus Outreach & Brand Launch Drives',
    deliverable: 'Campus footfall log, product trial feedback & chapter execution brief',
    cities: ['Delhi NCR', 'Pune', 'Bengaluru', 'Kolkata', 'Tier-2/3 Hubs'],
    streams: ['Management', 'Arts', 'Engineering', 'Commerce'],
    status: 'Active Track',
    duration: '2 Weeks',
  },
  {
    id: 'proj-corporate',
    code: 'PRJ-06',
    title: 'Corporate Collaborations & Competitions',
    subtitle: 'Custom Corporate Case Leagues & Managed Events',
    deliverable: 'Client-ready execution deck & operational bottleneck review',
    cities: ['Mumbai', 'Delhi NCR', 'Bengaluru'],
    streams: ['Management', 'Commerce', 'Law', 'Engineering'],
    status: 'Past Cohort',
    duration: '4–6 Weeks',
  },
];

const ESTIMATOR_MATRIX = {
  'Mystery Audit': {
    '5 Metro Cities': { cohort: '60–90 Vetted Observers', window: '5–7 Days' },
    '15 Cities': { cohort: '150–220 Vetted Observers', window: '7–10 Days' },
    '45+ Pan-India Campuses': { cohort: '400–550 Vetted Observers', window: '10–14 Days' },
  },
  'Stock Audit': {
    '5 Metro Cities': { cohort: '45–75 Audit Runners', window: '5–8 Days' },
    '15 Cities': { cohort: '120–180 Audit Runners', window: '7–12 Days' },
    '45+ Pan-India Campuses': { cohort: '300–420 Audit Runners', window: '12–18 Days' },
  },
  'Youth Research': {
    '5 Metro Cities': { cohort: '80–120 Field Analysts', window: '6–9 Days' },
    '15 Cities': { cohort: '200–280 Field Analysts', window: '10–14 Days' },
    '45+ Pan-India Campuses': { cohort: '500–750 Field Analysts', window: '14–21 Days' },
  },
  'Campus Activation': {
    '5 Metro Cities': { cohort: '30–50 Chapter Leads', window: '4–7 Days' },
    '15 Cities': { cohort: '90–140 Chapter Leads', window: '7–10 Days' },
    '45+ Pan-India Campuses': { cohort: '250–380 Chapter Leads', window: '10–14 Days' },
  },
};

const PITCH_BEATS = [
  {
    id: 'beat-1',
    window60: '00–15s',
    window12: '00–03s',
    title: 'Beat 1: The Problem',
    cue: 'Hook with the concrete pain point and who feels it daily.',
  },
  {
    id: 'beat-2',
    window60: '15–35s',
    window12: '03–07s',
    title: 'Beat 2: Your Solution',
    cue: 'Explain what you built and why your timing works right now.',
  },
  {
    id: 'beat-3',
    window60: '35–50s',
    window12: '07–10s',
    title: 'Beat 3: Market & Traction',
    cue: 'Share early proof, pilot numbers, or verified demand.',
  },
  {
    id: 'beat-4',
    window60: '50–60s',
    window12: '10–12s',
    title: 'Beat 4: The Ask',
    cue: 'State the exact feedback, pilot users, or capital you need.',
  },
];

const TOUGH_VC_QUESTIONS = [
  {
    id: 'vc-1',
    category: 'Revenue',
    question: 'Your gross margin looks healthy on paper—what happens to CAC payback once paid referrals dry up?',
    hint: 'Judges look for organic distribution loops, real unit economics, and honest payback months.',
  },
  {
    id: 'vc-2',
    category: 'Distribution',
    question: 'How would you acquire your first 500 paying customers in 30 days with zero ad budget?',
    hint: 'Name exact channels—campus ambassadors, WhatsApp communities, or outbound founder sales.',
  },
  {
    id: 'vc-3',
    category: 'Moat',
    question: 'If a funded incumbent copies your core feature next quarter, why do users stay with you?',
    hint: 'Avoid "better UI"—cite proprietary field data, workflow lock-in, or community density.',
  },
  {
    id: 'vc-4',
    category: 'Execution',
    question: 'Which assumption in your pitch is most likely wrong, and how are you testing it this week?',
    hint: 'Admitting your riskiest assumption proves operator maturity rather than blind optimism.',
  },
  {
    id: 'vc-5',
    category: 'Revenue',
    question: 'Why will customers pay a recurring subscription instead of treating this as a one-time tool?',
    hint: 'Point to recurring pain, fresh weekly data, or compliance/habit triggers.',
  },
  {
    id: 'vc-6',
    category: 'Distribution',
    question: 'College students churn every May after graduation—how does your retention curve survive summer?',
    hint: 'Show alumni carryover, multi-year cohorts, or B2B/employer side stickiness.',
  },
  {
    id: 'vc-7',
    category: 'Moat',
    question: 'What is the unscalable manual work you are doing today that competitors are too proud to touch?',
    hint: 'Explain how hands-on verification or localized curation builds early trust.',
  },
  {
    id: 'vc-8',
    category: 'Execution',
    question: 'What regulatory, GST, or data-privacy bottleneck could halt your rollout at 10x volume?',
    hint: 'Demonstrate you already thought through local compliance, payouts, and consent.',
  },
];

const SKILL_MICRO_QUIZZES = [
  {
    id: 'quiz-valuation',
    tabLabel: 'Startup Valuation Math',
    title: 'Post-Money Valuation & Dilution Check',
    scenario:
      'A campus SaaS startup raises Rs 2 Cr in seed capital in exchange for 10% post-money equity. Before this round, the two co-founders owned 100% equally.',
    question: 'What is the startup’s post-money valuation, and how much equity does each co-founder hold after the round?',
    options: [
      { id: 'a', label: 'Rs 18 Cr post-money · 45% each' },
      { id: 'b', label: 'Rs 20 Cr post-money · 45% each' },
      { id: 'c', label: 'Rs 22 Cr post-money · 40% each' },
    ],
    correctId: 'b',
    breakdown:
      'Post-money valuation equals Investment / Equity % = Rs 2 Cr / 0.10 = Rs 20 Cr (Rs 18 Cr pre-money). The remaining 90% splits evenly between the two founders at 45% each.',
  },
  {
    id: 'quiz-ai',
    tabLabel: 'AI Workflow Strategy',
    title: 'Eliminating Hallucinations in Audit QA',
    scenario:
      'InteractUp receives 400 retail Mystery Audit forms across 15 cities in one weekend. You want AI to speed up quality review without inventing missing store observations.',
    question: 'Which workflow gives the highest accuracy and lowest hallucination risk?',
    options: [
      { id: 'a', label: 'Ask a chat model to write missing store notes from memory' },
      { id: 'b', label: 'Use structured schema extraction + rule checks flagging missing photo/timestamp fields for human review' },
      { id: 'c', label: 'Auto-approve all forms that pass a generic sentiment score' },
    ],
    correctId: 'b',
    breakdown:
      'High-leverage AI workflows constrain the model to structured verification against submitted evidence (photos, timestamps, rubric fields) and escalate exceptions to human leads.',
  },
  {
    id: 'quiz-market',
    tabLabel: 'Market Entry Case',
    title: 'Diagnosing High Trial, Low Repeat Orders',
    scenario:
      'A D2C protein snack brand runs Campus Activations across 20 colleges. Sampling booths hit 85% trial rate, yet 30-day repeat online orders sit below 6%.',
    question: 'What should the brand audit first before spending more on campus events?',
    options: [
      { id: 'a', label: 'Increase booth banner size at the same campuses' },
      { id: 'b', label: 'Interview non-repeat tasters on pack price vs. hostel tuck-shop availability' },
      { id: 'c', label: 'Switch to 30-second TV ads' },
    ],
    correctId: 'b',
    breakdown:
      'High trial paired with weak repeat almost always signals a post-sample friction—either unit price exceeds daily student pocket-money thresholds or immediate local restock is missing.',
  },
];

const UPCOMING_NUTRIENTS_TRACKS = [
  {
    index: '01',
    title: 'DCF & Startup Valuation Workshop',
    mentor: 'Chartered Accountants & Equity Analysts',
    cadence: 'Alternate Thursdays · 24 Seats',
    detail: 'Dissect real Indian D2C and listed cash flows—working capital traps, unit economics, and realistic multiples.',
  },
  {
    index: '02',
    title: 'Applied AI Tool Stack for Builders',
    mentor: 'Product Engineers & Automation Leads',
    cadence: 'Monthly Deep-Dive · 30 Seats',
    detail: 'Build reliable document synthesis, spreadsheet verification, and audit QA pipelines without prompt fluff.',
  },
  {
    index: '03',
    title: 'Corporate Case Cracking & Strategy',
    mentor: 'Operators & Strategy Consultants',
    cadence: 'Monthly Case Room · 20 Seats',
    detail: 'Solve distribution, pricing, and moat problems grounded in actual pan-India field audit datasets.',
  },
];

function getBeatIndex(seconds, isFastDemo) {
  if (seconds <= 0) return 3;
  if (isFastDemo) {
    // 12s scale: 12..10 -> 0, 9..6 -> 1, 5..3 -> 2, 2..1 -> 3
    if (seconds >= 10) return 0;
    if (seconds >= 6) return 1;
    if (seconds >= 3) return 2;
    return 3;
  }
  // 60s scale: 60..46 -> 0 (00-15s), 45..26 -> 1 (15-35s), 25..11 -> 2 (35-50s), 10..1 -> 3 (50-60s)
  if (seconds > 45) return 0;
  if (seconds > 25) return 1;
  if (seconds > 10) return 2;
  return 3;
}

// ---------------------------------------------------------------------------
// 2. MAIN PROJECTS HUB COMPONENT
// ---------------------------------------------------------------------------
export default function ProjectsHub({
  initialSubTab = 'live',
  initialProjectId = null,
  navTimestamp,
}) {
  const normalizeTab = (t) =>
    t === 'startup' || t === 'nutrients' || t === 'live' ? t : 'live';

  const [subTab, setSubTab] = useState(() => normalizeTab(initialSubTab));

  useEffect(() => {
    if (initialSubTab) setSubTab(normalizeTab(initialSubTab));
  }, [initialSubTab, navTimestamp]);

  // Unified Hub XP + Badges
  const [hubProgress, setHubProgress] = useState(loadHubProgress);
  const [xpPops, setXpPops] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(HUB_STORAGE_KEY, JSON.stringify(hubProgress));
    } catch {
      // Ignore storage errors
    }
  }, [hubProgress]);

  const awardHubXp = useCallback((amount, badgeName, eventOrEl) => {
    let px = typeof window !== 'undefined' ? window.innerWidth / 2 : 360;
    let py = 140;
    const el = eventOrEl?.currentTarget || eventOrEl;
    if (el && typeof el.getBoundingClientRect === 'function') {
      const rect = el.getBoundingClientRect();
      px = Math.min(Math.max(56, rect.left + rect.width / 2), window.innerWidth - 76);
      py = Math.max(76, rect.top + 8);
    }

    const popId = `${Date.now()}-${Math.random()}`;
    setXpPops((prev) => [...prev, { id: popId, amount, x: px, y: py }]);
    setTimeout(() => {
      setXpPops((prev) => prev.filter((p) => p.id !== popId));
    }, 950);

    setHubProgress((prev) => ({
      xp: prev.xp + amount,
      badges:
        badgeName && !prev.badges.includes(badgeName)
          ? [...prev.badges, badgeName]
          : prev.badges,
    }));
  }, []);

  // -------------------------------------------------------------------------
  // ZONE 1 STATE: MINI MYSTERY AUDIT SIMULATOR, MATCHER & ESTIMATOR
  // -------------------------------------------------------------------------
  const [auditChecks, setAuditChecks] = useState({
    'chk-greet': true,
    'chk-wait': true,
    'chk-promo': false,
    'chk-clean': true,
  });
  const [observerNote, setObserverNote] = useState('Smooth Experience');
  const [auditSubmitted, setAuditSubmitted] = useState(false);
  const [auditScore, setAuditScore] = useState(0);

  const toggleAuditCheck = (id) => {
    setAuditChecks((prev) => ({ ...prev, [id]: !prev[id] }));
    if (auditSubmitted) setAuditSubmitted(false);
  };

  const handleSubmitAudit = (e) => {
    const passedCount = Object.values(auditChecks).filter(Boolean).length;
    const noteObj = OBSERVER_NOTES.find((n) => n.id === observerNote) || OBSERVER_NOTES[0];
    const computed = Math.max(0, Math.min(100, passedCount * 25 + noteObj.bonus));
    setAuditScore(computed);
    setAuditSubmitted(true);
    awardHubXp(25, 'Field Auditor', e);
  };

  const handleResetAudit = () => {
    setAuditChecks({
      'chk-greet': true,
      'chk-wait': true,
      'chk-promo': false,
      'chk-clean': true,
    });
    setObserverNote('Smooth Experience');
    setAuditSubmitted(false);
    setAuditScore(0);
  };

  // Stream & City Matcher
  const projectTracks = useMemo(() => {
    const raw = interactupData.LIVE_PROJECTS;
    if (!Array.isArray(raw) || raw.length === 0) return FALLBACK_PROJECT_TRACKS;
    return FALLBACK_PROJECT_TRACKS.map((fb, idx) => {
      const match = raw.find((r) => r?.id === fb.id) || raw[idx];
      return {
        ...fb,
        title: match?.title || fb.title,
        subtitle: match?.subtitle || fb.subtitle,
        deliverable: match?.deliverable || fb.deliverable,
        duration: match?.duration || fb.duration,
      };
    });
  }, []);

  const [cityFilter, setCityFilter] = useState('All Cities');
  const [streamFilter, setStreamFilter] = useState('All Streams');

  const filteredTracks = useMemo(() => {
    return projectTracks.filter((tr) => {
      const cityOk = cityFilter === 'All Cities' || tr.cities.includes(cityFilter);
      const streamOk = streamFilter === 'All Streams' || tr.streams.includes(streamFilter);
      return cityOk && streamOk;
    });
  }, [projectTracks, cityFilter, streamFilter]);

  // Corporate Quick-Scope Estimator
  const [estType, setEstType] = useState('Mystery Audit');
  const [estScale, setEstScale] = useState('15 Cities');
  const estimate =
    ESTIMATOR_MATRIX[estType]?.[estScale] || ESTIMATOR_MATRIX['Mystery Audit']['15 Cities'];

  // -------------------------------------------------------------------------
  // ZONE 2 STATE: 60s PITCH PACER + TOUGH VC QUESTION GENERATOR
  // -------------------------------------------------------------------------
  const [fastDemoMode, setFastDemoMode] = useState(false);
  const totalPitchSecs = fastDemoMode ? 12 : 60;
  const [pitchSeconds, setPitchSeconds] = useState(60);
  const [pitchRunning, setPitchRunning] = useState(false);
  const pitchSecondsRef = useRef(60);
  const pitchTriggerRef = useRef(null);

  useEffect(() => {
    pitchSecondsRef.current = pitchSeconds;
  }, [pitchSeconds]);

  // Clean up interval on pause, sub-tab change, or unmount
  useEffect(() => {
    if (!pitchRunning || subTab !== 'startup') {
      return undefined;
    }
    const id = setInterval(() => {
      const next = pitchSecondsRef.current - 1;
      pitchSecondsRef.current = next;
      setPitchSeconds(next);
      if (next <= 0) {
        setPitchRunning(false);
        awardHubXp(30, 'Pitch Tested', pitchTriggerRef.current);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [pitchRunning, subTab, awardHubXp]);

  const handleToggleFastDemo = () => {
    setPitchRunning(false);
    setFastDemoMode((prev) => {
      const nextFast = !prev;
      const secs = nextFast ? 12 : 60;
      setPitchSeconds(secs);
      pitchSecondsRef.current = secs;
      return nextFast;
    });
  };

  const activeBeatIndex = getBeatIndex(pitchSeconds, fastDemoMode);
  const isUrgencyWindow = fastDemoMode ? pitchSeconds <= 2 && pitchSeconds > 0 : pitchSeconds <= 10 && pitchSeconds > 0;

  // Tough VC Question Generator
  const [vcIdx, setVcIdx] = useState(0);
  const [vcHintOpen, setVcHintOpen] = useState(false);
  const [vcXpClaimed, setVcXpClaimed] = useState(false);
  const currentVc = TOUGH_VC_QUESTIONS[vcIdx % TOUGH_VC_QUESTIONS.length];

  const handleDrawVcQuestion = (e) => {
    setVcIdx((i) => (i + 1) % TOUGH_VC_QUESTIONS.length);
    setVcHintOpen(false);
    if (!vcXpClaimed) {
      setVcXpClaimed(true);
      awardHubXp(30, null, e);
    }
  };

  // -------------------------------------------------------------------------
  // ZONE 3 STATE: MIND NUTRIENTS MICRO-QUIZZES
  // -------------------------------------------------------------------------
  const [activeQuizId, setActiveQuizId] = useState(SKILL_MICRO_QUIZZES[0].id);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [solvedQuizIds, setSolvedQuizIds] = useState([]);

  const activeQuiz =
    SKILL_MICRO_QUIZZES.find((q) => q.id === activeQuizId) || SKILL_MICRO_QUIZZES[0];
  const selectedQuizChoice = quizAnswers[activeQuiz.id] || null;
  const isQuizCorrect = selectedQuizChoice === activeQuiz.correctId;

  const handleSelectQuizOption = (optionId, e) => {
    setQuizAnswers((prev) => ({ ...prev, [activeQuiz.id]: optionId }));
    if (optionId === activeQuiz.correctId && !solvedQuizIds.includes(activeQuiz.id)) {
      setSolvedQuizIds((prev) => [...prev, activeQuiz.id]);
      awardHubXp(20, 'Fast-Track Scholar', e);
    }
  };

  const fastTrackUnlocked =
    solvedQuizIds.length > 0 || hubProgress.badges.includes('Fast-Track Scholar');

  // -------------------------------------------------------------------------
  // SHARED APPLICATION / PROPOSAL / INVITE MODAL
  // -------------------------------------------------------------------------
  const [modalData, setModalData] = useState(null);
  const [modalForm, setModalForm] = useState({
    name: '',
    email: '',
    cityOrOrg: '',
    notes: '',
  });
  const [modalSent, setModalSent] = useState(false);

  const openActionModal = useCallback((cfg) => {
    setModalData(cfg);
    setModalSent(false);
    setModalForm({
      name: '',
      email: '',
      cityOrOrg: cfg.defaultCity || '',
      notes: cfg.prefillNotes || '',
    });
  }, []);

  useEffect(() => {
    if (initialProjectId) {
      const match = projectTracks.find((p) => p.id === initialProjectId);
      if (match) {
        openActionModal({
          title: `Join Next Cohort · ${match.title}`,
          subtitle: `${match.subtitle} · ${match.duration}`,
          description: `Deliverable: ${match.deliverable}`,
          cta: 'Submit Cohort Application',
          accent: '#3B82F6',
          defaultCity: match.cities[0] || 'Delhi NCR',
        });
      }
    }
  }, [initialProjectId, projectTracks, openActionModal]);

  const handleModalSubmit = (e) => {
    e.preventDefault();
    setModalSent(true);
  };

  // Ring geometry for 60s Pitch Pacer
  const ringR = 54;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - pitchSeconds / Math.max(1, totalPitchSecs));
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-transparent text-[#475569] dark:text-[#94A3B8] py-8 sm:py-12">
      {/* Floating +XP Micro-Pops */}
      <div className="fixed inset-0 pointer-events-none z-50" aria-hidden="true">
        <AnimatePresence>
          {xpPops.map((pop) => (
            <motion.div
              key={pop.id}
              initial={{ opacity: 0, y: 0, scale: 0.85 }}
              animate={{ opacity: [0, 1, 1, 0], y: -38, scale: [0.85, 1.06, 1, 0.95] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              style={{ left: pop.x, top: pop.y }}
              className="fixed -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A] font-mono-data text-xs font-bold"
            >
              +{pop.amount} XP
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ================================================================= */}
        {/* COMPACT EXECUTION HUD + STICKY GLIDING SUB-TABS                   */}
        {/* ================================================================= */}
        <motion.section
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] shadow-[var(--card-shadow)] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-widest text-[#1D4ED8] dark:text-[#7EA6FF]">
                <Layers className="w-3.5 h-3.5" />
                <span>03 / PROJECTS &amp; STARTUPS EXECUTION HUB</span>
              </span>
              <div className="overflow-hidden mt-2">
                <motion.h1
                  initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em]"
                >
                  Real-World Execution &amp; Venture Lab
                </motion.h1>
              </div>
              <p className="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
                Run pan-India corporate audits, stress-test startup pitches, and sharpen hard skills.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5">
                <StatTile value={120} suffix="+" label="Live Showcases" accentColor="#3B82F6" />
                <StatTile value={projectTracks.length} label="Audit Tracks" accentColor="#10B981" />
                <StatTile value={hubProgress.xp} suffix=" XP" label="Hub XP" accentColor="#F59E0B" />
              </div>
            </div>

            {/* Execution Progress Pill */}
            <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-3 lg:min-w-[330px]">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                  Execution Progress
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-data text-xs font-bold px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/20 text-[#1D4ED8] dark:text-[#7EA6FF] tabular-nums">
                    {hubProgress.xp} Hub XP
                  </span>
                  <HiddenSpark sparkId="spark-projects" accent="#3B82F6" />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {BADGE_LIST.map((b) => {
                  const unlocked = hubProgress.badges.includes(b.id);
                  return (
                    <span
                      key={b.id}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-mono-data text-[11px] font-semibold transition-colors ${
                        unlocked
                          ? 'bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#92400E] dark:text-[#FBBF24]'
                          : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#64748B] opacity-70'
                      }`}
                    >
                      <Award className="w-3 h-3" style={{ color: unlocked ? '#F59E0B' : 'currentColor' }} />
                      <span>{b.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Sticky Gliding Local Sub-Nav */}
        <div className="sticky top-[4.25rem] z-30 rounded-2xl bg-white/85 dark:bg-[#0E1422]/85 backdrop-blur-xl border border-[#E2E8F0] dark:border-white/[0.08] px-3 py-2 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <LayoutGroup id="projects-hub-tabs">
            <div
              role="tablist"
              aria-label="Projects and Startups Zones"
              className="inline-flex flex-wrap gap-1"
            >
              {[
                { id: 'live', label: 'Live Projects', Icon: Briefcase, fillClass: 'bg-[#2563EB] dark:bg-[#3B82F6]', textClass: 'text-white dark:text-[#0B0F1A]' },
                { id: 'startup', label: 'Startup Launch', Icon: Rocket, fillClass: 'bg-[#10B981]', textClass: 'text-[#0B0F1A]' },
                { id: 'nutrients', label: 'Mind Nutrients', Icon: Brain, fillClass: 'text-[#0B0F1A] bg-[#2563EB] dark:bg-[#3B82F6]', textClass: 'text-white dark:text-[#0B0F1A]' },
              ].map((tab) => {
                const active = subTab === tab.id;
                const Icon = tab.Icon;
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      if (tab.id !== 'startup') setPitchRunning(false);
                      setSubTab(tab.id);
                    }}
                    className={`relative min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 ${
                      active
                        ? tab.textClass
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="projectsHubSubTab"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className={`absolute inset-0 rounded-xl ${
                          tab.id === 'startup' ? 'bg-[#10B981]' : 'bg-[#2563EB] dark:bg-[#3B82F6]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 w-4 h-4" />
                    <span className="relative z-10">{tab.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </LayoutGroup>

          <span className="hidden md:inline font-mono-data text-xs text-[#475569] dark:text-[#94A3B8] pr-1">
            Open to UG, PG &amp; working fellows across all streams
          </span>
        </div>

        {/* ================================================================= */}
        {/* SUB-TAB CONTENT                                                   */}
        {/* ================================================================= */}
        <AnimatePresence mode="wait">
          {/* --------------------------------------------------------------- */}
          {/* ZONE 1: LIVE PROJECTS                                           */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'live' && (
            <motion.section
              key="zone-live"
              id="live-projects-panel"
              tabIndex={-1}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-8 focus:outline-none"
            >
              {/* Top Asymmetric Bento: Mini Mystery Audit Simulator + Brand Quick-Scope Estimator */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* UNIQUE FEATURE 1: Mini Mystery Audit Simulator */}
                <div className="lg:col-span-7 flex flex-col">
                  <ToolShell
                    toolCode="TOOL 01"
                    title="Mini Mystery Audit Simulator"
                    description="Toggle real retail inspection checks and submit a standardized store scorecard."
                    Icon={ClipboardCheck}
                    pillar="blue"
                    xpReward={20}
                    completed={hubProgress.badges.includes('Field Auditor')}
                    difficulty={2}
                    timeEstimate="1 min"
                    featureId="mystery-audit"
                    className="h-full flex-1 flex flex-col justify-between"
                  >
                  <div className="flex flex-col justify-between space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="w-4 h-4 text-[#3B82F6]" />
                        <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                          LIVE FIELD SIMULATION &middot; Retail Branch Quality Check (Pune Flagship Store)
                        </span>
                      </div>
                      <span className="font-mono-data text-xs font-bold px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/20 text-[#1D4ED8] dark:text-[#7EA6FF]">
                        AUD-2026-04
                      </span>
                    </div>

                    <div className="mt-5 space-y-2.5">
                      {AUDIT_CHECKS.map((chk) => {
                        const passed = auditChecks[chk.id];
                        return (
                          <motion.button
                            key={chk.id}
                            type="button"
                            whileTap={{ scale: 0.985 }}
                            onClick={() => toggleAuditCheck(chk.id)}
                            className={`w-full text-left rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                              passed
                                ? 'bg-[#ECFDF5] dark:bg-[#10B981]/10 border-[#10B981]/35'
                                : 'bg-[#FFF2EE] dark:bg-[#FF5A36]/10 border-[#FF5A36]/35'
                            }`}
                          >
                            <span className="text-xs sm:text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                              {chk.label}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono-data text-[11px] font-bold shrink-0 ${
                                passed
                                  ? 'bg-[#10B981] text-[#0F172A]'
                                  : 'bg-[#FF5A36] text-[#0B0F1A]'
                              }`}
                            >
                              {passed ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>PASS</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>FAIL</span>
                                </>
                              )}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    {/* Observer Note Selector */}
                    <div className="mt-4">
                      <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block mb-2">
                        Quick Observer Note
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {OBSERVER_NOTES.map((note) => {
                          const active = observerNote === note.id;
                          return (
                            <button
                              key={note.id}
                              type="button"
                              onClick={() => {
                                setObserverNote(note.id);
                                if (auditSubmitted) setAuditSubmitted(false);
                              }}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                                active
                                  ? 'bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A] border-[#3B82F6]'
                                  : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                              }`}
                            >
                              {note.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Submit / Readiness Score Readout */}
                  <div className="pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08]">
                    {!auditSubmitted ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={handleSubmitAudit}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A] font-semibold text-sm transition-colors"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Submit Field Report (+25 XP)</span>
                      </motion.button>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-mono-data text-xs font-bold uppercase text-[#1D4ED8] dark:text-[#7EA6FF]">
                              Audit Readiness Score
                            </div>
                            <div className="text-xs font-semibold text-[#047857] dark:text-[#34D399] mt-0.5">
                              Ready for Pan-India Cohorts &bull; Field Auditor Unlocked
                            </div>
                          </div>
                          <div className="font-mono-data text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            {auditScore}%
                          </div>
                        </div>

                        <div className="h-2.5 rounded-full bg-[#E2E8F0] dark:bg-[#262B38] overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${auditScore}%` }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className="h-full bg-[#3B82F6]"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                            Note logged: <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{observerNote}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={handleResetAudit}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:underline"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset Simulation</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                  </div>
                  </ToolShell>
                </div>

                {/* Corporate Quick-Scope Estimator */}
                <div className="lg:col-span-5 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] border-l-4 border-l-[#10B981] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-5">
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-mono-data text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#34D399]">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>For Companies &amp; Brands</span>
                      </span>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                        Instant Cohort Estimator
                      </h2>
                    </div>

                    <div>
                      <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block mb-2">
                        1. Project Type
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.keys(ESTIMATOR_MATRIX).map((type) => {
                          const active = estType === type;
                          return (
                            <motion.button
                              key={type}
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => setEstType(type)}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-colors ${
                                active
                                  ? 'bg-[#10B981] text-[#0F172A] border-[#10B981]'
                                  : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                              }`}
                            >
                              {type}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block mb-2">
                        2. Reach Scale
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {['5 Metro Cities', '15 Cities', '45+ Pan-India Campuses'].map((scale) => {
                          const active = estScale === scale;
                          return (
                            <motion.button
                              key={scale}
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => setEstScale(scale)}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                                active
                                  ? 'bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A] border-[#3B82F6]'
                                  : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                              }`}
                            >
                              {scale}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-2.5">
                      <div>
                        <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                          Estimated Trained Student Cohort Size
                        </div>
                        <div className="font-mono-data text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {estimate.cohort}
                        </div>
                      </div>
                      <div className="pt-2 border-t border-[#E2E8F0] dark:border-white/[0.08]">
                        <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                          Typical Execution Window
                        </div>
                        <div className="font-mono-data text-base font-bold text-[#047857] dark:text-[#34D399]">
                          {estimate.window}
                        </div>
                      </div>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      openActionModal({
                        title: 'Request Brand Proposal',
                        subtitle: `${estType} · ${estScale}`,
                        description: `Estimated cohort: ${estimate.cohort} · Typical window: ${estimate.window}.`,
                        cta: 'Send Proposal Request',
                        accent: '#10B981',
                        defaultCity: estScale,
                      })
                    }
                    className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] font-semibold text-sm hover:opacity-90"
                  >
                    <span>Request Brand Proposal</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </motion.button>
                </div>
              </div>

              {/* Stream & City Matcher for 6 Real Project Tracks */}
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                      Interactive Stream &amp; City Matcher
                    </span>
                    <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                      Pan-India Live Project Tracks
                    </h2>
                  </div>
                  <span className="font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                    Showing {filteredTracks.length} of {projectTracks.length} tracks
                  </span>
                </div>

                {/* Two Filter Rows */}
                <div className="space-y-3 pb-5 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-data text-[11px] font-bold uppercase text-[#475569] dark:text-[#94A3B8] mr-1">
                      City:
                    </span>
                    {CITY_FILTER_PILLS.map((city) => {
                      const active = cityFilter === city;
                      return (
                        <motion.button
                          key={city}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setCityFilter(city)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A] border-[#3B82F6]'
                              : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          {city !== 'All Cities' && <MapPin className="w-3 h-3" />}
                          <span>{city}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-data text-[11px] font-bold uppercase text-[#475569] dark:text-[#94A3B8] mr-1">
                      Stream:
                    </span>
                    {STREAM_FILTER_PILLS.map((st) => {
                      const active = streamFilter === st;
                      return (
                        <motion.button
                          key={st}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setStreamFilter(st)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] border-transparent'
                              : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          {st}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Reflowing Track Cards */}
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence mode="popLayout">
                    {filteredTracks.map((tr) => (
                      <motion.article
                        key={tr.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] border-l-4 border-l-[#3B82F6] p-5 sm:p-6 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <span className="font-mono-data text-xs font-bold text-[#1D4ED8] dark:text-[#7EA6FF]">
                              {tr.code} &bull; {tr.duration}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-mono-data text-[11px] font-bold border ${
                                tr.status === 'Active Track'
                                  ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981]/35 text-[#047857] dark:text-[#34D399]'
                                  : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                              }`}
                            >
                              {tr.status}
                            </span>
                          </div>

                          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            {tr.title}
                          </h3>
                          <p className="text-xs font-semibold text-[#1D4ED8] dark:text-[#7EA6FF] mt-0.5">
                            {tr.subtitle}
                          </p>
                          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-2.5 leading-relaxed">
                            <strong className="text-[#0F172A] dark:text-[#F8FAFC] font-semibold">
                              Deliverable:
                            </strong>{' '}
                            {tr.deliverable}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-[#E2E8F0] dark:border-white/[0.08] space-y-3">
                          <div className="flex flex-wrap gap-1.5">
                            {tr.cities.map((c) => (
                              <span
                                key={c}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-mono-data border ${
                                  cityFilter === c
                                    ? 'bg-[#EFF6FF] dark:bg-[#3B82F6]/20 border-[#3B82F6]/35 text-[#1D4ED8] dark:text-[#7EA6FF] font-bold'
                                    : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                                }`}
                              >
                                {c}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                              Streams: {tr.streams.join(', ')}
                            </span>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() =>
                                openActionModal({
                                  title: `Join Next Cohort · ${tr.title}`,
                                  subtitle: `${tr.subtitle} · ${tr.duration}`,
                                  description: `Deliverable: ${tr.deliverable}`,
                                  cta: 'Submit Cohort Application',
                                  accent: '#3B82F6',
                                  defaultCity: tr.cities[0] || 'Delhi NCR',
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A] text-xs font-semibold"
                            >
                              <span>Join Next Cohort</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </div>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 2: STARTUP LAUNCH & BLUEPRINT SYNDICATE                    */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'startup' && (
            <motion.section
              key="zone-startup"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* UNIQUE FEATURE 2: Structured 60-Second Elevator Pitch Pacer */}
                <div id="pitch-timer-panel" tabIndex={-1} className="lg:col-span-7 focus:outline-none flex flex-col">
                  <ToolShell
                    toolCode="TOOL 02"
                    title="Structured 60-Second Elevator Pitch Pacer"
                    description="Run a timed 4-beat investor pitch with live urgency cues and fast 12s demo mode."
                    Icon={Rocket}
                    pillar="emerald"
                    xpReward={25}
                    completed={hubProgress.badges.includes('Pitch Tested')}
                    difficulty={3}
                    timeEstimate="12-60s"
                    featureId="pitch-pacer"
                    className="h-full flex-1 flex flex-col justify-between"
                  >
                  <div className="flex flex-col justify-between space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                      <div>
                        <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#34D399]">
                          Founder Pitch Room
                        </span>
                        <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                          4-Beat Pitch Clock
                        </h3>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={handleToggleFastDemo}
                        className={`px-3 py-1.5 rounded-full font-mono-data text-xs font-bold border transition-colors ${
                          fastDemoMode
                            ? 'bg-[#10B981] text-[#0F172A] border-[#10B981]'
                            : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                        }`}
                      >
                        {fastDemoMode ? 'Fast Demo (12s): ON' : 'Fast Demo (12s)'}
                      </motion.button>
                    </div>

                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                      {/* Animated SVG Circular Countdown Ring */}
                      <div className="sm:col-span-4 flex flex-col items-center justify-center">
                        <div className="relative w-36 h-36 flex items-center justify-center">
                          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
                            <circle
                              cx="64"
                              cy="64"
                              r={ringR}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="8"
                              className="text-[#E2E8F0] dark:text-[#262B38]"
                            />
                            <motion.circle
                              cx="64"
                              cy="64"
                              r={ringR}
                              fill="none"
                              stroke={isUrgencyWindow ? '#FF5A36' : '#10B981'}
                              strokeWidth="8"
                              strokeLinecap="round"
                              strokeDasharray={ringCirc}
                              animate={{ strokeDashoffset: ringOffset }}
                              transition={{ duration: 0.3, ease: 'linear' }}
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span
                              className={`font-mono-data text-3xl font-bold ${
                                isUrgencyWindow
                                  ? 'text-[#FF5A36]'
                                  : 'text-[#0F172A] dark:text-[#F8FAFC]'
                              }`}
                            >
                              00:{String(pitchSeconds).padStart(2, '0')}
                            </span>
                            <span className="font-mono-data text-[10px] uppercase text-[#475569] dark:text-[#94A3B8] mt-0.5">
                              {isUrgencyWindow ? 'Final Push' : 'Pacer Clock'}
                            </span>
                          </div>
                        </div>

                        <div ref={pitchTriggerRef} className="mt-4 flex items-center gap-2">
                          {!pitchRunning ? (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => {
                                if (pitchSeconds <= 0) {
                                  setPitchSeconds(totalPitchSecs);
                                  pitchSecondsRef.current = totalPitchSecs;
                                }
                                setPitchRunning(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] font-bold text-xs sm:text-sm"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>{pitchSeconds === totalPitchSecs || pitchSeconds === 0 ? 'Start' : 'Resume'}</span>
                            </motion.button>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => setPitchRunning(false)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] font-semibold text-xs sm:text-sm"
                            >
                              <Pause className="w-3.5 h-3.5" />
                              <span>Pause</span>
                            </motion.button>
                          )}

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => {
                              setPitchRunning(false);
                              setPitchSeconds(totalPitchSecs);
                              pitchSecondsRef.current = totalPitchSecs;
                            }}
                            aria-label="Reset pitch clock"
                            className="p-2 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC]"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>

                      {/* 4 Live Highlighting Pitch Beat Cards */}
                      <div className="sm:col-span-8 space-y-2.5">
                        {PITCH_BEATS.map((beat, idx) => {
                          const isBeatActive = idx === activeBeatIndex;
                          const beatAccent = isUrgencyWindow && idx === 3 ? '#FF5A36' : '#10B981';
                          return (
                            <motion.div
                              key={beat.id}
                              animate={{
                                scale: isBeatActive ? 1.01 : 1,
                              }}
                              className={`rounded-2xl border p-3.5 transition-colors ${
                                isBeatActive
                                  ? isUrgencyWindow && idx === 3
                                    ? 'bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border-[#FF5A36]/50'
                                    : 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981]/45'
                                  : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] opacity-75'
                              }`}
                              style={{
                                borderLeft: isBeatActive ? `4px solid ${beatAccent}` : undefined,
                              }}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                                  {beat.title}
                                </span>
                                <span
                                  style={{ color: isBeatActive ? beatAccent : undefined }}
                                  className="font-mono-data text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]"
                                >
                                  {fastDemoMode ? beat.window12 : beat.window60}
                                </span>
                              </div>
                              <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1">
                                {beat.cue}
                              </p>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  </div>
                  </ToolShell>
                </div>

                {/* UNIQUE FEATURE 3: 1-Click "Tough VC / Judge Question" Generator */}
                <div className="lg:col-span-5 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                      <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#34D399]">
                        Blueprint Syndicate Stress-Test
                      </span>
                      <span className="font-mono-data text-xs px-2.5 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/15 border border-[#10B981]/30 text-[#047857] dark:text-[#34D399] font-semibold">
                        {currentVc.category}
                      </span>
                    </div>

                    <div className="py-6 min-h-[190px] flex flex-col justify-center overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentVc.id}
                          initial={{ opacity: 0, rotateX: -10, y: 12 }}
                          animate={{ opacity: 1, rotateX: 0, y: 0 }}
                          exit={{ opacity: 0, rotateX: 10, y: -12 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                          className="space-y-4"
                        >
                          <p className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                            &ldquo;{currentVc.question}&rdquo;
                          </p>

                          <div>
                            <button
                              type="button"
                              onClick={() => setVcHintOpen((o) => !o)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] dark:text-[#34D399]"
                            >
                              <Lightbulb className="w-3.5 h-3.5" />
                              <span>Hint: What judges look for</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  vcHintOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            <AnimatePresence>
                              {vcHintOpen && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="overflow-hidden"
                                >
                                  <p className="mt-2 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-3 text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                                    {currentVc.hint}
                                  </p>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDrawVcQuestion}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] font-semibold text-sm hover:opacity-90"
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Draw Tough Investor Question</span>
                    {!vcXpClaimed && (
                      <span className="font-mono-data text-[11px] opacity-80">+30 XP</span>
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Startup Ecosystem Cards (2-Column Bento Showcase) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <article className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] border-l-4 border-l-[#10B981] p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div>
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#34D399]">
                      Start-Up Group
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1.5">
                      Funding Expos, VC Pathways &amp; Pitch Arenas
                    </h3>
                    <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-2.5 leading-relaxed">
                      Quarterly live founder showcases connecting campus ventures and early builders
                      across 45+ cities with angel operators, co-founders, and ecosystem partners.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      openActionModal({
                        title: 'Submit Your Idea for Testing',
                        subtitle: 'Start-Up Group · Live Pitch Arenas',
                        description:
                          'Share your 1-sentence problem statement and current prototype stage to join the next founder showcase.',
                        cta: 'Submit Venture Brief',
                        accent: '#10B981',
                      })
                    }
                    className="inline-flex items-center gap-2 self-start px-5 py-3 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] font-bold text-sm"
                  >
                    <span>Submit Your Idea for Testing</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </article>

                <article className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] border-l-4 border-l-[#10B981] p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div>
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#34D399]">
                      Blueprint Syndicate
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1.5">
                      Prototype Testing Ground &amp; Global Builder Feedback
                    </h3>
                    <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-2.5 leading-relaxed">
                      Stress-test pricing, customer discovery scripts, and unit economics with candid
                      operators and cross-border cohorts via InteractUp International before scaling.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      openActionModal({
                        title: 'Submit Your Idea for Testing',
                        subtitle: 'Blueprint Syndicate · Pre-Launch Teardown',
                        description:
                          'Enter the next bi-weekly teardown room to pressure-test your business model with operators.',
                        cta: 'Request Teardown Slot',
                        accent: '#10B981',
                      })
                    }
                    className="inline-flex items-center gap-2 self-start px-5 py-3 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] font-semibold text-sm hover:bg-[#F8FAFC] dark:hover:bg-[#162033]"
                  >
                    <span>Submit Your Idea for Testing</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </motion.button>
                </article>
              </div>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 3: MIND NUTRIENTS (MICRO-QUIZZES + INVITE TRACKS)          */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'nutrients' && (
            <motion.section
              key="zone-nutrients"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-8"
            >
              {/* UNIQUE FEATURE 4: "5-Minute Skill Micro-Quizzes" */}
              <ToolShell
                toolCode="TOOL 03"
                title="5-Minute Skill Micro-Quizzes"
                description="Solve Finance, AI, and Strategy practitioner cases to unlock Fast-Track invites."
                Icon={Brain}
                pillar="blue"
                xpReward={20}
                completed={solvedQuizIds.length >= 1}
                difficulty={2}
                timeEstimate="5 min"
                featureId="projects-hub"
              >
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                  <div>
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                      MIND NUTRIENTS &middot; HARD SKILLS: FINANCIAL VALUATIONS, AI TOOLS &amp; BUSINESS STRATEGY
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                      Select a Practitioner Module
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-data text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {solvedQuizIds.length} / 3 Cases Solved
                    </span>
                    {fastTrackUnlocked && (
                      <motion.span
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/20 border border-[#F59E0B]/45 text-[#92400E] dark:text-[#FBBF24] font-mono-data text-xs font-bold"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                        <span>Fast-Track Invite Unlocked</span>
                      </motion.span>
                    )}
                  </div>
                </div>

                {/* Gliding Quiz Case Selector */}
                <LayoutGroup id="mind-nutrients-quiz-tabs">
                  <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08]">
                    {SKILL_MICRO_QUIZZES.map((q) => {
                      const active = q.id === activeQuiz.id;
                      const solved = solvedQuizIds.includes(q.id);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setActiveQuizId(q.id)}
                          className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                            active
                              ? 'text-white'
                              : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="mindNutrientsQuizTab"
                              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                              className="absolute inset-0 rounded-xl bg-[#3B82F6]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{q.tabLabel}</span>
                          {solved && (
                            <Check className="relative z-10 w-3.5 h-3.5 text-[#10B981]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>

                {/* Active Quiz Content */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeQuiz.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                  >
                    <div className="lg:col-span-7 space-y-4">
                      <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5">
                        <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {activeQuiz.title}
                        </h3>
                        <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
                          {activeQuiz.scenario}
                        </p>
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] mt-3">
                          {activeQuiz.question}
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {activeQuiz.options.map((opt) => {
                          const isChosen = selectedQuizChoice === opt.id;
                          const isOptCorrect = opt.id === activeQuiz.correctId;
                          return (
                            <motion.button
                              key={opt.id}
                              type="button"
                              whileTap={{ scale: 0.985 }}
                              onClick={(e) => handleSelectQuizOption(opt.id, e)}
                              className={`w-full text-left rounded-2xl border p-4 text-sm font-medium transition-colors flex items-center justify-between gap-3 ${
                                !isChosen
                                  ? 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#3B82F6]/50'
                                  : isOptCorrect
                                    ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981]/45 text-[#047857] dark:text-[#34D399]'
                                    : 'bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border-[#FF5A36]/45 text-[#B83214] dark:text-[#FF8A70]'
                              }`}
                            >
                              <span>{opt.label}</span>
                              {isChosen &&
                                (isOptCorrect ? (
                                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-[#FF5A36] shrink-0" />
                                ))}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Peer Mentor Breakdown & Fast-Track Invite CTA */}
                    <div className="lg:col-span-5 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 sm:p-6 flex flex-col justify-between space-y-5">
                      <div>
                        <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                          Peer Mentor Breakdown
                        </span>
                        {selectedQuizChoice ? (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-3 space-y-2.5"
                          >
                            <div
                              className={`text-xs font-bold ${
                                isQuizCorrect
                                  ? 'text-[#047857] dark:text-[#34D399]'
                                  : 'text-[#B83214] dark:text-[#FF8A70]'
                              }`}
                            >
                              {isQuizCorrect
                                ? 'Spot-on answer (+20 XP)'
                                : 'Close—review the breakdown and try again:'}
                            </div>
                            <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                              {activeQuiz.breakdown}
                            </p>
                          </motion.div>
                        ) : (
                          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-3 leading-relaxed">
                            Select an answer on the left to unlock the practitioner breakdown and
                            earn your Fast-Track Invite badge.
                          </p>
                        )}
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          openActionModal({
                            title: 'Request Mind Nutrients Invite',
                            subtitle: fastTrackUnlocked
                              ? 'Fast-Track Invite Unlocked · Priority Review'
                              : 'Hard Skills: Finance, AI & Strategy',
                            description:
                              'Briefings are invite-only and curated by CA, CFA, Product Engineering, and Strategy practitioners.',
                            cta: 'Request Briefing Invite',
                            accent: '#3B82F6',
                            prefillNotes: fastTrackUnlocked
                              ? '[Fast-Track Invite Unlocked — Completed Mind Nutrients Micro-Quiz]'
                              : '',
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A] font-semibold text-sm transition-colors"
                      >
                        <span>Request Mind Nutrients Invite</span>
                        <ArrowRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              </ToolShell>

              {/* Upcoming Invite-Only Peer Tracks (Numbered Editorial Rows) */}
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8">
                <div className="pb-5 border-b border-[#E2E8F0] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                      Upcoming Invite-Only Peer Tracks
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                      Practitioner Roundtables &amp; Case Rooms
                    </h2>
                  </div>
                </div>

                <div className="divide-y divide-[#E2E8F0] dark:divide-white/[0.09]">
                  {UPCOMING_NUTRIENTS_TRACKS.map((tr) => (
                    <div
                      key={tr.index}
                      className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4 max-w-2xl">
                        <span className="font-mono-data text-sm font-bold text-[#1D4ED8] dark:text-[#7EA6FF] pt-0.5 shrink-0">
                          {tr.index}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                              {tr.title}
                            </h3>
                            <span className="font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                              &bull; {tr.cadence}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#1D4ED8] dark:text-[#7EA6FF] mt-0.5">
                            {tr.mentor}
                          </p>
                          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1.5 leading-relaxed">
                            {tr.detail}
                          </p>
                        </div>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          openActionModal({
                            title: `Request Mind Nutrients Invite · ${tr.title}`,
                            subtitle: `${tr.cadence} · ${tr.mentor}`,
                            description: tr.detail,
                            cta: 'Request Seat',
                            accent: '#3B82F6',
                            prefillNotes: fastTrackUnlocked
                              ? '[Fast-Track Invite Unlocked — Completed Mind Nutrients Micro-Quiz]'
                              : '',
                          })
                        }
                        className="px-4 py-2.5 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold hover:bg-[#EFF6FF] dark:hover:bg-[#3B82F6]/15 shrink-0"
                      >
                        Request Invite
                      </motion.button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* =================================================================== */}
      {/* SHARED APPLICATION / PROPOSAL / INVITE MODAL                        */}
      {/* =================================================================== */}
      <Modal
        isOpen={Boolean(modalData)}
        onClose={() => setModalData(null)}
        title={modalData ? modalData.title : ''}
        subtitle={modalData ? modalData.subtitle : ''}
      >
        {modalData && !modalSent && (
          <form onSubmit={handleModalSubmit} className="space-y-4">
            <p className="text-sm text-body leading-relaxed">{modalData.description}</p>
            <div>
              <label
                htmlFor="ph-modal-name"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Full Name
              </label>
              <input
                id="ph-modal-name"
                type="text"
                required
                value={modalForm.name}
                onChange={(e) => setModalForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Arjun Nair"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div>
              <label
                htmlFor="ph-modal-email"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Email Address
              </label>
              <input
                id="ph-modal-email"
                type="email"
                required
                value={modalForm.email}
                onChange={(e) => setModalForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@college.edu or work email"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div>
              <label
                htmlFor="ph-modal-city"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                City / Stream / Organization
              </label>
              <input
                id="ph-modal-city"
                type="text"
                required
                value={modalForm.cityOrOrg}
                onChange={(e) => setModalForm((f) => ({ ...f, cityOrOrg: e.target.value }))}
                placeholder="e.g., Pune · B.Com / Brand Team"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div>
              <label
                htmlFor="ph-modal-notes"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Relevant Notes / Fast-Track Status
              </label>
              <textarea
                id="ph-modal-notes"
                rows={2}
                value={modalForm.notes}
                onChange={(e) => setModalForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Optional: streak count, past audits, or project brief"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div className="pt-2 flex items-center justify-end gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setModalData(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-line bg-canvas text-xs font-semibold text-heading"
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                style={{
                  backgroundColor: modalData.accent || '#3B82F6',
                  color: modalData.accent === '#10B981' ? '#0F172A' : '#FFFFFF',
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold hover:opacity-90"
              >
                {modalData.cta || 'Submit'}
              </motion.button>
            </div>
          </form>
        )}

        {modalData && modalSent && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-startups/30 bg-startups-tint flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-startups-text" />
              <div>
                <p className="text-sm font-bold text-heading">
                  Submitted for {modalForm.name}
                </p>
                <p className="text-xs text-body mt-1 leading-relaxed">
                  Your details for <strong>{modalData.title}</strong> have been logged for{' '}
                  {modalForm.email}.
                </p>
              </div>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setModalData(null)}
              className="w-full min-h-[44px] py-2.5 rounded-xl border border-line bg-canvas text-xs font-semibold text-heading"
            >
              Done
            </motion.button>
          </div>
        )}
      </Modal>
    </div>
  );
}
