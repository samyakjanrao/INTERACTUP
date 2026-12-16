import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useScroll,
  useSpring,
  useTransform,
  useInView,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Shuffle,
  Mic,
  Briefcase,
  Rocket,
  HeartHandshake,
  MapPin,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  X,
  Globe,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import * as interactupData from '../data/interactupData';
import { supabase, getVisitorId } from '../lib/supabase';

// ---------------------------------------------------------------------------
// 1. DESIGN SYSTEM TOKENS (4 Color-Coded Pillars + Alabaster / Slate Ink)
// ---------------------------------------------------------------------------
const PILLAR_STYLES = {
  speaking: {
    id: 'speaking',
    label: 'Speaking & Debates',
    accent: '#FF5A36',
    tint: '#FFF1ED',
    text: '#B83214',
    border: '#FFD4CA',
    Icon: Mic,
    badgeClass: 'bg-[#FFF1ED] text-[#B83214] border-[#FFD4CA]',
    pillClass: 'bg-[#FF5A36] text-white border-[#FF5A36]',
    leftBarClass: 'border-l-4 border-l-[#FF5A36]',
    dotClass: 'bg-[#FF5A36]',
    hoverBorderClass: 'hover:border-[#FF5A36]/50',
  },
  projects: {
    id: 'projects',
    label: 'Pan-India Live Projects',
    accent: '#2563EB',
    tint: '#EFF6FF',
    text: '#1D4ED8',
    border: '#BFDBFE',
    Icon: Briefcase,
    badgeClass: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    pillClass: 'bg-[#2563EB] text-white border-[#2563EB]',
    leftBarClass: 'border-l-4 border-l-[#2563EB]',
    dotClass: 'bg-[#2563EB]',
    hoverBorderClass: 'hover:border-[#2563EB]/50',
  },
  startups: {
    id: 'startups',
    label: 'Startups & Builders',
    accent: '#10B981',
    tint: '#ECFDF5',
    text: '#047857',
    border: '#A7F3D0',
    Icon: Rocket,
    badgeClass: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
    pillClass: 'bg-[#10B981] text-[#0F172A] border-[#10B981]',
    leftBarClass: 'border-l-4 border-l-[#10B981]',
    dotClass: 'bg-[#10B981]',
    hoverBorderClass: 'hover:border-[#10B981]/50',
  },
  community: {
    id: 'community',
    label: 'Community & Wellness',
    accent: '#F59E0B',
    tint: '#FFFBEB',
    text: '#B45309',
    border: '#FDE68A',
    Icon: HeartHandshake,
    badgeClass: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    pillClass: 'bg-[#F59E0B] text-[#0F172A] border-[#F59E0B]',
    leftBarClass: 'border-l-4 border-l-[#F59E0B]',
    dotClass: 'bg-[#F59E0B]',
    hoverBorderClass: 'hover:border-[#F59E0B]/50',
  },
};

function getPillar(key) {
  return PILLAR_STYLES[key] || PILLAR_STYLES.speaking;
}

// ---------------------------------------------------------------------------
// 2. SELF-CONTAINED FALLBACK DATA + SAFE NORMALIZERS
// ---------------------------------------------------------------------------
const AVATAR_STACK = [
  { initials: 'AK', bg: '#FF5A36', text: '#FFFFFF' },
  { initials: 'MK', bg: '#2563EB', text: '#FFFFFF' },
  { initials: 'SD', bg: '#10B981', text: '#0F172A' },
  { initials: 'KN', bg: '#F59E0B', text: '#0F172A' },
];

const GOAL_ROUTER_CHIPS = [
  {
    id: 'goal-speaking',
    label: 'Beat Stage Fear',
    helper: 'Try the debate deck',
    pillar: 'speaking',
    targetId: 'beat-debate-deck',
  },
  {
    id: 'goal-audit',
    label: 'Join a Live Audit',
    helper: 'Explore city tracks',
    pillar: 'projects',
    targetId: 'beat-field-projects',
  },
  {
    id: 'goal-startup',
    label: 'Pitch My Startup',
    helper: 'See founder track',
    pillar: 'startups',
    targetId: 'beat-audience',
    audienceId: 'startups',
  },
  {
    id: 'goal-chapter',
    label: 'Start a College Chapter',
    helper: 'Campus partnerships',
    pillar: 'community',
    targetId: 'beat-audience',
    audienceId: 'partners',
  },
];

const ECOSYSTEM_PILLARS = [
  {
    index: '01',
    id: 'pillar-speaking',
    pillar: 'speaking',
    title: 'Speaking & Stage Presence',
    tagline: 'From zero-pressure mic reps to rapid-fire national debates.',
    description:
      'Build real vocal poise without judgment. Practice privately in the 30-Second Speak Booth, join weekly Fluency Batches, clash in Impromptu Debates, and refine posture and voice modulation inside Theatre Group.',
    highlights: [
      '30s Speak Booth',
      'Weekly Fluency Batches',
      'Impromptu Debates',
      'Theatre Group',
    ],
  },
  {
    index: '02',
    id: 'pillar-projects',
    pillar: 'projects',
    title: 'Pan-India Live Projects',
    tagline: 'Verified corporate field execution across 45+ Indian cities.',
    description:
      'Bridge college theory and real store-floor operations. Students across all streams execute Mystery Audits, Fixed Asset & Stock Audits, and Youth Market Research for certificates, stipends, and portfolio proof.',
    highlights: [
      'Mystery Audits',
      'Stock & Asset Audits',
      'Youth Market Research',
      'All Streams Welcome',
    ],
  },
  {
    index: '03',
    id: 'pillar-startups',
    pillar: 'startups',
    title: 'Startups & Hard Skills',
    tagline: 'Stress-test ideas and sharpen finance, AI, and strategy fundamentals.',
    description:
      'Skip empty startup buzzwords. Pitch inside Startup Launch rooms, face candid operator teardowns in Blueprint Syndicate, and earn invites to Mind Nutrients briefings on Financial Valuations and applied AI.',
    highlights: [
      'Startup Launch',
      'Blueprint Syndicate',
      'Mind Nutrients: Finance & AI',
      '60s Pitch Drills',
    ],
  },
  {
    index: '04',
    id: 'pillar-community',
    pillar: 'community',
    title: 'Wellness & Global Reach',
    tagline: 'Honest peer support locally, plus flagship delegations beyond.',
    description:
      'Growth stalls without real community. Unwind at Sunday Connect Circle mixers, compete for seats at University Immersion New Delhi, and test projects cross-border with InteractUp International.',
    highlights: [
      'Connect Circle',
      'University Immersion New Delhi',
      'InteractUp International',
      'Campus Social Drives',
    ],
  },
];

const COUNT_UP_METRICS = [
  { id: 'm-members', target: 6000, suffix: '+', label: 'Members', detail: 'Students, pros & founders', pillar: 'speaking' },
  { id: 'm-campuses', target: 45, suffix: '+', label: 'Campuses', detail: 'Active college chapters', pillar: 'projects' },
  { id: 'm-showcases', target: 120, suffix: '+', label: 'Showcases', detail: 'Debates, press & pitch nights', pillar: 'startups' },
  { id: 'm-cities', target: 45, suffix: '+', label: 'Cities', detail: 'Pan-India live execution', pillar: 'community' },
];

const FALLBACK_TOPICS = [
  {
    id: 'fb-topic-01',
    category: 'Campus & Careers',
    pillar: 'projects',
    prompt: 'Should final-year college grades matter less than a verified portfolio of real-world audits and projects?',
    angle: 'Take a clear stance in 10 seconds, then back it with one concrete example.',
  },
  {
    id: 'fb-topic-02',
    category: 'AI & Workplaces',
    pillar: 'speaking',
    prompt: 'When AI writes the first draft of every report, what becomes the hardest skill to fake in a live meeting?',
    angle: 'Focus on spontaneous reasoning, active listening, and crisp verbal synthesis.',
  },
  {
    id: 'fb-topic-03',
    category: 'Startups & Execution',
    pillar: 'startups',
    prompt: 'If you had 48 hours and Rs 5,000 to test a campus startup idea, what would you validate first?',
    angle: 'Skip slide decks—walk through who you would interview and what counts as proof.',
  },
  {
    id: 'fb-topic-04',
    category: 'Leadership & Culture',
    pillar: 'community',
    prompt: 'Is speaking fast mistaken for confidence in Indian classrooms and boardrooms?',
    angle: 'Contrast rapid delivery with deliberate pauses and clarity of thought.',
  },
  {
    id: 'fb-topic-05',
    category: 'Business & Retail',
    pillar: 'projects',
    prompt: 'Why do neighborhood retail stores still hold customer trust over 10-minute delivery apps in Tier-2 cities?',
    angle: 'Weigh instant convenience against human accountability and local relationships.',
  },
];

const FALLBACK_AUDIENCES = [
  {
    id: 'students',
    label: 'Students',
    pillar: 'speaking',
    subtitle: 'Engineering, Medical, Law, Commerce & Arts',
    headline: 'Practice on a live mic and build verified field work before you graduate.',
    description:
      'Whether you are in first-year engineering, medical, law, commerce, or humanities, InteractUp gives you a calm weekend stage and certified audit projects with zero membership fees.',
    benefits: [
      {
        title: '30s Speak Booth & JAM 2.0',
        subtitle: 'Weekly timed impromptu drills',
        detail: 'Reduce hesitation and filler words with structured weekend mic turns.',
      },
      {
        title: 'Pan-India Mystery & Stock Audits',
        subtitle: 'Verified field experience',
        detail: 'Earn project certificates and stipends executing real brand checks in your city.',
      },
      {
        title: 'Theatre & Debate Circles',
        subtitle: '45+ inter-campus peer rooms',
        detail: 'Meet ambitious students outside your stream every weekend.',
      },
    ],
    ctaLabel: 'Open 30s Speak Booth',
    targetTab: 'practice',
  },
  {
    id: 'professionals',
    label: 'Working Professionals',
    pillar: 'projects',
    subtitle: '0–8 Years Experience Across Industries',
    headline: 'Sharpen executive presence, learn finance and AI tools, and mentor peers.',
    description:
      'Step outside routine work silos. Join weekend debate rooms, invite-only Mind Nutrients hard-skill briefings, and candid Connect Circle discussions across cities.',
    benefits: [
      {
        title: 'InteractUp Professionals',
        subtitle: 'Cross-industry peer roundtables',
        detail: 'Discuss career pivots, stakeholder communication, and leadership trade-offs.',
      },
      {
        title: 'Mind Nutrients Briefings',
        subtitle: 'Finance, AI & Business Strategy',
        detail: 'Practitioner-led deep dives into valuations, applied AI workflows, and strategy.',
      },
      {
        title: 'LinkedIn Personal Branding',
        subtitle: 'Clear writing & positioning',
        detail: 'Turn real work lessons into crisp posts and talks without corporate fluff.',
      },
    ],
    ctaLabel: 'Explore Practice Arena',
    targetTab: 'practice',
  },
  {
    id: 'startups',
    label: 'Startups & Builders',
    pillar: 'startups',
    subtitle: 'Early-Stage Founders & Campus Ventures',
    headline: 'Stress-test your pitch, run ground research, and meet early-stage operators.',
    description:
      'Test product assumptions with pan-India student researchers, pitch inside Blueprint Syndicate, and sharpen crisp 60-second investor summaries.',
    benefits: [
      {
        title: 'Blueprint Syndicate',
        subtitle: 'Model teardown & validation',
        detail: 'Put unit economics and distribution plans through candid operator scrutiny.',
      },
      {
        title: 'Start-Up Group & Pitch Rooms',
        subtitle: 'Live 60s & 5-min showcases',
        detail: 'Present to active builders, mentors, and cross-campus cohorts.',
      },
      {
        title: 'Youth Market Research',
        subtitle: 'Ground surveys across 45+ cities',
        detail: 'Tap trained student teams to test pricing, packaging, and adoption.',
      },
    ],
    ctaLabel: 'Open Startup Tracks',
    targetTab: 'projects',
  },
  {
    id: 'partners',
    label: 'Colleges & Corporates',
    pillar: 'community',
    subtitle: 'Universities, Placement Cells & Brand Teams',
    headline: 'Bring structured speaking chapters and ground execution teams to your organization.',
    description:
      'Universities gain national debate leagues, R&D surveys, and curated internships. Corporate teams deploy trained youth squads for store checks, stock audits, and campus activations.',
    benefits: [
      {
        title: '7-Point Campus Chapter Model',
        subtitle: 'Competitions, R&D & Immersions',
        detail: 'Plug your campus into national finals and the flagship New Delhi Immersion.',
      },
      {
        title: 'Mystery & Fixed Asset Audits',
        subtitle: 'Standardized multi-city checks',
        detail: 'Reliable store and inventory verification delivered with checklist rigor.',
      },
      {
        title: 'Campus Activation Squads',
        subtitle: '45+ active partner campuses',
        detail: 'Run product trials, workshops, and hiring drives with trained coordinators.',
      },
    ],
    ctaLabel: 'Partner With InteractUp',
    targetTab: 'partners',
  },
];

const CITY_FILTERS = ['All Cities', 'Delhi NCR', 'Mumbai', 'Pune', 'Bengaluru', 'Kolkata'];

const FALLBACK_PROJECTS = [
  {
    id: 'fb-proj-1',
    code: 'PRJ-01',
    title: 'Mystery Audit',
    subtitle: 'Real-World Store & Brand Experience Checks',
    category: 'Audits',
    cities: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune'],
    streams: 'All Streams (UG / PG / Working)',
    duration: '2–4 Weeks · Flexible Weekend Visits',
    deliverable: 'Standardized store scorecard, staff interaction log & timestamped verification',
  },
  {
    id: 'fb-proj-2',
    code: 'PRJ-02',
    title: 'Fixed Asset Audit',
    subtitle: 'Physical Equipment & Barcode Tag Verification',
    category: 'Audits',
    cities: ['Mumbai', 'Bengaluru', 'Delhi NCR', 'Kolkata'],
    streams: 'Commerce, Engineering & Management',
    duration: '3 Weeks · Supervised Field Sprints',
    deliverable: 'Asset reconciliation sheet, tag verification & exception summary',
  },
  {
    id: 'fb-proj-3',
    code: 'PRJ-03',
    title: 'Stock Audit',
    subtitle: 'Warehouse & Retail Inventory Counts',
    category: 'Audits',
    cities: ['Delhi NCR', 'Pune', 'Kolkata', 'Mumbai'],
    streams: 'Commerce, Finance & Operations',
    duration: '1–3 Weeks · City Cohort Based',
    deliverable: 'SKU count variance summary & shelf-readiness audit sheet',
  },
  {
    id: 'fb-proj-4',
    code: 'PRJ-04',
    title: 'Market & Youth Research',
    subtitle: 'Primary Consumer & Campus Adoption Surveys',
    category: 'Market Research',
    cities: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata'],
    streams: 'All Streams (Arts, Law, Medical, Tech, Commerce)',
    duration: '3–5 Weeks · Remote + Local Field Interviews',
    deliverable: '40-respondent insight brief & pricing sensitivity readout',
  },
  {
    id: 'fb-proj-5',
    code: 'PRJ-05',
    title: 'Campus Activations',
    subtitle: 'On-Ground College Events, Trials & Drives',
    category: 'Campus Drives',
    cities: ['Delhi NCR', 'Pune', 'Bengaluru', 'Kolkata'],
    streams: 'All College Students (Chapter Leads)',
    duration: '2 Weeks per Campaign Cycle',
    deliverable: 'Campus footfall log, product feedback capture & session report',
  },
];

const FALLBACK_COMPETITIONS = [
  {
    id: 'fb-comp-1',
    index: '01',
    pillar: 'speaking',
    title: 'Impromptu Debates & Stage Presence',
    subtitle: 'Spontaneous reasoning under a live 2-minute timer',
    format: 'Individual · 120s Speaking + 30s Rebuttal',
    schedule: 'Every Saturday · 19:00 IST',
    seatsLeft: '14 spots open this weekend',
    eligibility: 'Open to all college students & working professionals',
    description:
      'Participants receive a real-world policy, business, or campus topic 15 seconds before going live. Graded on structure, evidence, and composure—never volume.',
  },
  {
    id: 'fb-comp-2',
    index: '02',
    pillar: 'community',
    title: 'Connect Circle Wellness Mixer',
    subtitle: 'Guided peer check-ins & honest conversation',
    format: 'Small Group · 8–10 Members per Room',
    schedule: 'Every Sunday · 11:00 IST',
    seatsLeft: '9 spots open this Sunday',
    eligibility: 'Open across all streams & career stages',
    description:
      'A calm, screen-light conversation space around academic pressure, early-career burnout, and relocation loneliness without judgment.',
  },
  {
    id: 'fb-comp-3',
    index: '03',
    pillar: 'speaking',
    title: 'Collaborative Soft Skills Casing Challenge',
    subtitle: 'Team problem-solving in groups of three',
    format: 'Groups of 3 · 20-Min Prep + 4-Min Pitch',
    schedule: 'Bi-weekly Sundays · 17:30 IST',
    seatsLeft: '6 team slots remaining',
    eligibility: 'Register solo (we match your trio) or as a team of 3',
    description:
      'Mixed-stream trios tackle a live workplace or retail crisis—splitting roles across data framing, customer empathy, and Q&A defense.',
  },
];

function normalizeTopics(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return FALLBACK_TOPICS;
  return raw.map((item, idx) => ({
    id: item?.id || `topic-${idx}`,
    category: item?.category || 'Impromptu Prompt',
    pillar: PILLAR_STYLES[item?.pillar] ? item.pillar : 'speaking',
    prompt: item?.prompt || item?.title || FALLBACK_TOPICS[idx % FALLBACK_TOPICS.length].prompt,
    angle: item?.angle || item?.subtitle || 'Take a clear stance in 10 seconds and back it with one real example.',
  }));
}

function normalizeAudiences(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return FALLBACK_AUDIENCES;
  return raw.map((item, idx) => {
    const fb = FALLBACK_AUDIENCES[idx % FALLBACK_AUDIENCES.length];
    return {
      id: item?.id || fb.id,
      label: item?.label || fb.label,
      pillar: PILLAR_STYLES[item?.pillar] ? item.pillar : fb.pillar,
      subtitle: item?.subtitle || fb.subtitle,
      headline: item?.headline || fb.headline,
      description: item?.description || fb.description,
      benefits: Array.isArray(item?.benefits) && item.benefits.length > 0 ? item.benefits : fb.benefits,
      ctaLabel: item?.ctaLabel || fb.ctaLabel,
      targetTab: item?.targetTab || fb.targetTab,
    };
  });
}

function normalizeProjects(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return FALLBACK_PROJECTS;
  return raw.map((item, idx) => {
    const fb = FALLBACK_PROJECTS[idx % FALLBACK_PROJECTS.length];
    return {
      id: item?.id || fb.id,
      code: item?.code || `PRJ-0${idx + 1}`,
      title: item?.title || fb.title,
      subtitle: item?.subtitle || fb.subtitle,
      category: item?.category || fb.category,
      cities: Array.isArray(item?.cities) && item.cities.length > 0 ? item.cities : fb.cities,
      streams: item?.streams || fb.streams,
      duration: item?.duration || fb.duration,
      deliverable: item?.deliverable || fb.deliverable,
    };
  });
}

function normalizeCompetitions(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return FALLBACK_COMPETITIONS;
  return raw.map((item, idx) => {
    const fb = FALLBACK_COMPETITIONS[idx % FALLBACK_COMPETITIONS.length];
    return {
      id: item?.id || fb.id,
      index: item?.index || `0${idx + 1}`,
      pillar: PILLAR_STYLES[item?.pillar] ? item.pillar : fb.pillar,
      title: idx === 0 && item?.title?.includes('Impromptu Debates')
        ? 'Impromptu Debates & Stage Presence'
        : item?.title || fb.title,
      subtitle: item?.subtitle || fb.subtitle,
      format: item?.format || fb.format,
      schedule: item?.schedule || fb.schedule,
      seatsLeft: item?.seatsLeft || fb.seatsLeft,
      eligibility: item?.eligibility || fb.eligibility,
      description: item?.description || fb.description,
    };
  });
}

// ---------------------------------------------------------------------------
// 3. HELPER COMPONENTS (Countdown Formatter & Animated Count-Up Metric)
// ---------------------------------------------------------------------------
function formatHMS(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

function CountUpMetric({ target, suffix = '+', label, detail, pillar }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [displayValue, setDisplayValue] = useState(0);
  const p = getPillar(pillar);

  useEffect(() => {
    if (!isInView) return undefined;
    let frameId = null;
    const duration = 1100;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplayValue(Math.round(target * eased));
      if (elapsed < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [isInView, target]);

  const formatted = new Intl.NumberFormat('en-US').format(displayValue);

  return (
    <div
      ref={ref}
      className="rounded-2xl bg-[#F7F8FA] border border-[#E2E8F0] p-4 sm:p-5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
          {label}
        </span>
        <span className={`w-2.5 h-2.5 rounded-full ${p.dotClass}`} aria-hidden="true" />
      </div>
      <div className="font-mono-data text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums tracking-tight">
        {formatted}
        <span style={{ color: p.accent }}>{suffix}</span>
      </div>
      <p className="text-xs text-[#475569] mt-1.5 leading-snug">{detail}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. MAIN COMPONENT: HomeDemo
// ---------------------------------------------------------------------------
export default function HomeDemo({ onNavigate }) {
  // Normalized data with guaranteed fallbacks
  const topics = useMemo(() => normalizeTopics(interactupData.IMPROMPTU_TOPICS), []);
  const audiences = useMemo(() => normalizeAudiences(interactupData.AUDIENCE_PATHS), []);
  const projects = useMemo(() => normalizeProjects(interactupData.LIVE_PROJECTS), []);
  const competitions = useMemo(
    () => normalizeCompetitions(interactupData.ACTIVE_COMPETITIONS),
    []
  );

  // Beat 0: Live top reading progress bar
  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  // Beat 1: Live ticking countdown (02:14:30)
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 14 * 60 + 30);
  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 2 * 3600 + 14 * 60 + 30 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Beat 3: Scroll-linked zoom showcase (0.94 -> 1.0)
  const showcaseRef = useRef(null);
  const { scrollYProgress: showcaseScroll } = useScroll({
    target: showcaseRef,
    offset: ['start end', 'center center'],
  });
  const showcaseScale = useTransform(showcaseScroll, [0, 1], [0.94, 1]);

  // Beat 3: Interactive Instant Topic Draw state
  const [topicIndex, setTopicIndex] = useState(0);
  const currentTopic = topics[topicIndex % topics.length];
  const currentTopicPillar = getPillar(currentTopic.pillar);

  const handleDrawSurpriseTopic = () => {
    setTopicIndex((prev) => {
      if (topics.length <= 1) return 0;
      let next = Math.floor(Math.random() * topics.length);
      if (next === prev) next = (prev + 1) % topics.length;
      return next;
    });
  };

  // Beat 4: Audience Switcher & City Project Filter state
  const [selectedAudienceId, setSelectedAudienceId] = useState(audiences[0].id);
  const activeAudience =
    audiences.find((a) => a.id === selectedAudienceId) || audiences[0];
  const activeAudiencePillar = getPillar(activeAudience.pillar);

  const [selectedCity, setSelectedCity] = useState('All Cities');
  const filteredProjects = useMemo(() => {
    if (selectedCity === 'All Cities') return projects;
    return projects.filter((proj) => proj.cities.includes(selectedCity));
  }, [projects, selectedCity]);

  // Beat 5: Animated Registration Modal state
  const [modalComp, setModalComp] = useState(null);
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    streamOrRole: '',
    city: '',
  });
  const [regSubmitted, setRegSubmitted] = useState(false);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regError, setRegError] = useState(null);

  useEffect(() => {
    if (!modalComp) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalComp(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalComp]);

  const openRegistrationModal = (comp) => {
    setModalComp(comp);
    setRegSubmitted(false);
    setRegError(null);
    setRegSubmitting(false);
    setRegForm({ name: '', email: '', streamOrRole: '', city: '' });
  };

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    if (regSubmitting) return;
    setRegError(null);
    setRegSubmitting(true);
    try {
      if (!supabase) {
        const missingErr = new Error(
          'Supabase client not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in demo/.env.'
        );
        console.error('Supabase insert error:', missingErr);
        setRegError(missingErr.message);
        setRegSubmitting(false);
        return;
      }
      const { error } = await supabase.from('registrations').insert([
        {
          source_tab: 'home-demo',
          track_type: modalComp?.title || 'Competition Registration',
          name: regForm.name.trim(),
          email: regForm.email.trim(),
          organization: regForm.streamOrRole.trim(),
          notes: `City: ${regForm.city.trim()}`,
          meta: {
            ...regForm,
            schedule: modalComp?.schedule || '',
            visitor_id: getVisitorId(),
          },
        },
      ]);
      if (error) {
        console.error('Supabase insert error:', error);
        setRegError(error.message || 'Unable to save registration.');
        setRegSubmitting(false);
        return;
      }
      setRegSubmitting(false);
      setRegSubmitted(true);
    } catch (err) {
      console.error('Supabase insert error:', err);
      setRegError(err?.message || 'Unexpected error saving registration.');
      setRegSubmitting(false);
    }
  };

  // Navigation & smooth goal routing helpers
  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  };

  const handleGoalChipClick = (chip) => {
    if (chip.audienceId) {
      setSelectedAudienceId(chip.audienceId);
    }
    scrollToSection(chip.targetId);
  };

  const handleActionNavigate = (tabId, payload = {}, fallbackSectionId = 'beat-ecosystem') => {
    if (typeof onNavigate === 'function') {
      onNavigate(tabId, payload);
    } else {
      scrollToSection(fallbackSectionId);
    }
  };

  const featuredComp = competitions[0];
  const secondaryComps = competitions.slice(1, 3);

  return (
    <div className="bg-[#F7F8FA] text-[#475569] min-h-screen selection:bg-[#FFF1ED] selection:text-[#B83214] [overflow-x:clip]">
      {/* =================================================================== */}
      {/* BEAT 0: Live Top Reading Progress Bar                               */}
      {/* =================================================================== */}
      <motion.div
        style={{ scaleX: progressScaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#FF5A36] z-50 origin-left pointer-events-none"
        aria-hidden="true"
      />

      {/* =================================================================== */}
      {/* BEAT 1: Energetic Hero + One-Click Goal Routing                     */}
      {/* =================================================================== */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24">
        {/* Live Status Strip */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="flex flex-wrap items-center gap-3 sm:gap-4 mb-8"
        >
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white border border-[#E2E8F0]">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF5A36] opacity-60" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF5A36]" />
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#0F172A]">
              Next Impromptu Debate Starts In{' '}
              <span className="font-mono-data font-bold text-[#FF5A36] tabular-nums ml-1">
                {formatHMS(secondsLeft)}
              </span>
            </span>
          </div>

          <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8F0]">
            <div className="flex -space-x-2" aria-hidden="true">
              {AVATAR_STACK.map((av) => (
                <span
                  key={av.initials}
                  style={{ backgroundColor: av.bg, color: av.text }}
                  className="w-7 h-7 rounded-full border-2 border-white font-mono-data text-[10px] font-bold flex items-center justify-center"
                >
                  {av.initials}
                </span>
              ))}
            </div>
            <span className="text-xs sm:text-sm font-medium text-[#475569]">
              <strong className="font-semibold text-[#0F172A]">6,000+</strong> active speakers across{' '}
              <strong className="font-semibold text-[#0F172A]">45+</strong> campuses
            </span>
          </div>
        </motion.div>

        {/* Bold Editorial Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
          className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold text-[#0F172A] tracking-[-0.03em] leading-[1.06] max-w-4xl"
        >
          You don&apos;t have to be great to start, but you have to{' '}
          <span className="relative inline-block text-[#FF5A36]">
            start to be great.
            <span
              className="block h-1.5 w-full bg-[#FFD4CA] rounded-full mt-1"
              aria-hidden="true"
            />
          </span>
        </motion.h1>

        {/* Clear 2-Sentence Summary */}
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: 'easeOut' }}
          className="mt-6 text-base sm:text-lg text-[#475569] max-w-2xl leading-relaxed"
        >
          InteractUp is a 100% free global and pan-India community for public speaking, leadership,
          and real-world live projects across all academic streams. Practice on a live weekend mic,
          execute corporate field audits, or stress-test your startup with peers from 45+ campuses.
        </motion.p>

        {/* Primary Action Row */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24, ease: 'easeOut' }}
          className="mt-8 flex flex-wrap items-center gap-3.5"
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() =>
              handleActionNavigate(
                'practice',
                { subTab: 'booth', focusId: 'speak-booth-panel' },
                'beat-debate-deck'
              )
            }
            className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#FF5A36] hover:bg-[#e84b28] text-white font-semibold text-sm sm:text-base transition-colors"
          >
            <Mic className="w-4 h-4 shrink-0" />
            <span>Launch 30s Speak Booth</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => handleActionNavigate('community', {}, 'beat-ecosystem')}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-[#F1F5F9] text-[#0F172A] font-semibold text-sm sm:text-base transition-colors"
          >
            <span>Explore Community</span>
            <ArrowUpRight className="w-4 h-4 text-[#475569]" />
          </motion.button>
        </motion.div>

        {/* "What brings you here today?" Goal Router */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32, ease: 'easeOut' }}
          className="mt-12 pt-8 border-t border-[#E2E8F0]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-[#0F172A]">
              What brings you here today?
            </p>
            <span className="font-mono-data text-xs text-[#64748B]">
              One click jumps straight to your track
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {GOAL_ROUTER_CHIPS.map((chip) => {
              const p = getPillar(chip.pillar);
              const Icon = p.Icon;
              return (
                <motion.button
                  key={chip.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleGoalChipClick(chip)}
                  className={`group text-left rounded-2xl bg-white border border-[#E2E8F0] ${p.hoverBorderClass} p-4 transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      style={{ backgroundColor: p.tint, color: p.text, borderColor: p.border }}
                      className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-[#0F172A] truncate">
                        {chip.label}
                      </div>
                      <div className="text-xs text-[#475569] truncate">{chip.helper}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* BEAT 2: Sticky Split Narrative — "Everything Under One Roof"        */}
      {/* =================================================================== */}
      <section
        id="beat-ecosystem"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[#E2E8F0]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Column (5 cols, sticky on desktop only) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 h-fit">
            <span className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-widest text-[#FF5A36] bg-[#FFF1ED] border border-[#FFD4CA] px-3 py-1 rounded-full">
              THE INTERACTUP ECOSYSTEM
            </span>

            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-[-0.03em] leading-[1.12] mt-4">
              One free community. Four real-world tracks.
            </h2>

            <p className="mt-4 text-base text-[#475569] leading-relaxed">
              Most students wait until final-year placements to speak on a live stage or touch real
              business operations. InteractUp replaces passive lectures with weekly mic reps,
              verified city field projects, startup teardowns, and honest peer circles.
            </p>

            {/* Track Index Legend */}
            <div className="mt-8 rounded-3xl bg-white border border-[#E2E8F0] p-5 space-y-3">
              <div className="font-mono-data text-[11px] uppercase tracking-wider text-[#64748B]">
                Member Progression Path
              </div>
              {ECOSYSTEM_PILLARS.map((track) => {
                const p = getPillar(track.pillar);
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => scrollToSection(track.id)}
                    className="w-full flex items-center justify-between gap-3 text-left py-1.5 px-2 -mx-2 rounded-xl hover:bg-[#F7F8FA] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${p.dotClass}`} />
                      <span className="text-sm font-semibold text-[#0F172A] truncate">
                        {track.title}
                      </span>
                    </span>
                    <span className="font-mono-data text-xs text-[#64748B] shrink-0">
                      {track.index}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Scrolling Stack (7 cols, 4 color-coded pillar cards) */}
          <div className="lg:col-span-7 space-y-6">
            {ECOSYSTEM_PILLARS.map((track) => {
              const p = getPillar(track.pillar);
              const Icon = p.Icon;
              return (
                <motion.article
                  key={track.id}
                  id={track.id}
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className={`rounded-3xl bg-white border border-[#E2E8F0] ${p.leftBarClass} p-6 sm:p-8 transition-transform duration-200 hover:-translate-y-1`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${p.badgeClass}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{p.label}</span>
                    </span>
                    <span className="font-mono-data text-sm font-bold text-[#64748B] tabular-nums">
                      {track.index} / 04
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-bold text-[#0F172A] tracking-[-0.02em]">
                    {track.title}
                  </h3>
                  <p className="text-sm font-semibold mt-1" style={{ color: p.text }}>
                    {track.tagline}
                  </p>
                  <p className="mt-3 text-base text-[#475569] leading-relaxed">
                    {track.description}
                  </p>

                  <div className="mt-5 pt-5 border-t border-[#E2E8F0] flex flex-wrap gap-2">
                    {track.highlights.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1.5 rounded-xl bg-[#F7F8FA] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BEAT 3: Scroll-Linked Zoom Showcase — Proof & Instant Debate Deck   */}
      {/* =================================================================== */}
      <section
        id="beat-debate-deck"
        ref={showcaseRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[#E2E8F0]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
              LIVE PROOF &amp; INSTANT PRACTICE
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-[-0.03em] mt-2">
              Real numbers. Real prompts. Test your voice right here.
            </h2>
          </div>
          <span className="font-mono-data text-xs text-[#64748B] shrink-0">
            Zero sign-up needed to draw a topic
          </span>
        </div>

        <motion.div
          style={{ scale: showcaseScale }}
          className="will-change-transform origin-center"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Side — Animated Count-Up Metrics */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E2E8F0] p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono-data text-xs uppercase tracking-wider text-[#64748B]">
                    Pan-India Footprint
                  </span>
                  <Globe className="w-4 h-4 text-[#2563EB]" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F172A]">
                  Consistent weekend reps across every major stream.
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3.5 my-6">
                {COUNT_UP_METRICS.map((metric) => (
                  <CountUpMetric
                    key={metric.id}
                    target={metric.target}
                    suffix={metric.suffix}
                    label={metric.label}
                    detail={metric.detail}
                    pillar={metric.pillar}
                  />
                ))}
              </div>

              <div className="rounded-2xl bg-[#FFF1ED] border border-[#FFD4CA] px-4 py-3 text-xs sm:text-sm text-[#B83214] font-medium">
                100% Free for Engineering, Medical, Law, Commerce &amp; Arts students.
              </div>
            </div>

            {/* Right Side — Interactive "Instant Topic Draw" Card */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E2E8F0] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                      Instant Topic Draw
                    </span>
                    <span className="font-mono-data text-xs text-[#64748B] tabular-nums">
                      {String(topicIndex + 1).padStart(2, '0')} /{' '}
                      {String(topics.length).padStart(2, '0')}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${currentTopicPillar.badgeClass}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${currentTopicPillar.dotClass}`} />
                    <span>{currentTopic.category}</span>
                  </span>
                </div>

                {/* Animated Prompt Card */}
                <div className="py-7 min-h-[200px] flex flex-col justify-center overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentTopic.id}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                    >
                      <p className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug tracking-[-0.02em]">
                        &ldquo;{currentTopic.prompt}&rdquo;
                      </p>
                      <div className="mt-4 rounded-2xl bg-[#F7F8FA] border border-[#E2E8F0] p-4">
                        <span className="font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[#64748B] block mb-1">
                          Speaker Cue
                        </span>
                        <p className="text-sm text-[#475569] leading-relaxed">
                          {currentTopic.angle}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleDrawSurpriseTopic}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold text-sm transition-colors"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Draw Surprise Topic</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    handleActionNavigate(
                      'practice',
                      { subTab: 'booth', prompt: currentTopic.prompt, focusId: 'speak-booth-panel' },
                      'beat-debate-deck'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-[#FFF1ED] border border-[#FFD4CA] text-[#B83214] hover:bg-[#ffe5dd] font-semibold text-sm transition-colors"
                >
                  <Mic className="w-4 h-4" />
                  <span>Practice This in 30s Booth</span>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* BEAT 4: Interactive Audience Switcher + Pan-India City Filter       */}
      {/* =================================================================== */}
      <section
        id="beat-audience"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[#E2E8F0] space-y-20"
      >
        {/* Part A — "Built For Every Stage" Switcher */}
        <div>
          <div className="max-w-2xl mb-8">
            <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#10B981]">
              BUILT FOR EVERY STAGE
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-[-0.03em] mt-2">
              Pick your role. See what opens up.
            </h2>
          </div>

          {/* 4 Segmented Tabs with layoutId="demoAudiencePill" */}
          <LayoutGroup id="demo-audience-tabs">
            <div
              role="tablist"
              aria-label="Audience stages"
              className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white border border-[#E2E8F0] mb-6"
            >
              {audiences.map((aud) => {
                const isActive = aud.id === activeAudience.id;
                const p = getPillar(aud.pillar);
                return (
                  <motion.button
                    key={aud.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedAudienceId(aud.id)}
                    className={`relative px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive ? 'text-[#0F172A]' : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="demoAudiencePill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        style={{ backgroundColor: p.tint, borderColor: p.border }}
                        className="absolute inset-0 rounded-xl border"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${isActive ? p.dotClass : 'bg-[#CBD5E1]'}`}
                      />
                      <span>{aud.label}</span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </LayoutGroup>

          {/* Crossfading 2-Column Audience Detail Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeAudience.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className={`rounded-3xl bg-white border border-[#E2E8F0] ${activeAudiencePillar.leftBarClass} p-6 sm:p-8`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${activeAudiencePillar.badgeClass}`}
                  >
                    {activeAudience.subtitle}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-[-0.02em] mt-4 leading-tight">
                    {activeAudience.headline}
                  </h3>
                  <p className="mt-3 text-base text-[#475569] leading-relaxed">
                    {activeAudience.description}
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      handleActionNavigate(
                        activeAudience.targetTab,
                        activeAudience.id === 'partners' ? { openModal: true } : {},
                        'beat-competitions'
                      )
                    }
                    className="group mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold text-sm transition-colors"
                  >
                    <span>{activeAudience.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 gap-3.5">
                  {activeAudience.benefits.map((benefit, idx) => (
                    <div
                      key={benefit.title}
                      className="rounded-2xl bg-[#F7F8FA] border border-[#E2E8F0] p-4 sm:p-5 flex items-start gap-4"
                    >
                      <span
                        className="font-mono-data text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-[#0F172A] shrink-0 mt-0.5"
                      >
                        0{idx + 1}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <h4 className="font-display font-bold text-base text-[#0F172A]">
                            {benefit.title}
                          </h4>
                          <span
                            className="text-xs font-semibold"
                            style={{ color: activeAudiencePillar.text }}
                          >
                            {benefit.subtitle}
                          </span>
                        </div>
                        <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                          {benefit.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Part B — Live Pan-India Field Execution Explorer */}
        <div id="beat-field-projects" className="pt-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
                PAN-INDIA FIELD EXECUTION
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-[-0.03em] mt-2">
                Live corporate audits &amp; research by city.
              </h2>
              <p className="mt-2 text-base text-[#475569]">
                Filter active verification tracks running across Indian metro hubs.
              </p>
            </div>

            {/* Interactive City Filter Pills */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by city">
              {CITY_FILTERS.map((city) => {
                const isSelected = selectedCity === city;
                return (
                  <motion.button
                    key={city}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedCity(city)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                      isSelected
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]/50 hover:text-[#0F172A]'
                    }`}
                  >
                    {city !== 'All Cities' && <MapPin className="w-3.5 h-3.5" />}
                    <span>{city}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Smooth Reflow Grid with Framer Motion `layout` */}
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((proj) => (
                <motion.article
                  key={proj.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="rounded-3xl bg-white border border-[#E2E8F0] border-l-4 border-l-[#2563EB] p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono-data text-xs font-bold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 rounded-full">
                        {proj.code}
                      </span>
                      <span className="text-xs font-semibold text-[#64748B]">
                        {proj.category}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#0F172A] tracking-[-0.02em]">
                      {proj.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#1D4ED8] mt-1">{proj.subtitle}</p>
                    <p className="text-sm text-[#475569] mt-3 leading-relaxed">
                      <strong className="text-[#0F172A] font-semibold">Deliverable:</strong>{' '}
                      {proj.deliverable}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E2E8F0] space-y-3">
                    <div className="text-xs text-[#475569] flex items-center justify-between gap-2">
                      <span>{proj.streams}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {proj.cities.map((city) => {
                        const highlighted = selectedCity === city;
                        return (
                          <span
                            key={city}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                              highlighted
                                ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] font-semibold'
                                : 'bg-[#F7F8FA] text-[#475569] border-[#E2E8F0]'
                            }`}
                          >
                            {city}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BEAT 5: Active Competitions Bento + Bold Closing Stage Banner       */}
      {/* =================================================================== */}
      <section
        id="beat-competitions"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28 border-t border-[#E2E8F0] space-y-16"
      >
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#FF5A36]">
                ACTIVE COMPETITIONS &amp; MIXERS
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-[-0.03em] mt-2">
                Don&apos;t Just Watch. Jump In.
              </h2>
            </div>
            <p className="text-sm text-[#475569] max-w-sm">
              Pick a weekend format and reserve a seat in under 30 seconds.
            </p>
          </div>

          {/* Asymmetric Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Wide Featured Coral Card */}
            {featuredComp && (
              <motion.article
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="lg:col-span-7 rounded-3xl bg-white border border-[#E2E8F0] border-l-4 border-l-[#FF5A36] p-7 sm:p-9 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF1ED] border border-[#FFD4CA] text-[#B83214] text-xs font-semibold">
                      <Mic className="w-3.5 h-3.5" />
                      <span>Featured Weekend Arena</span>
                    </span>
                    <span className="font-mono-data text-xs font-semibold text-[#B83214] bg-[#FFF1ED] px-3 py-1 rounded-full">
                      {featuredComp.seatsLeft}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-[-0.02em]">
                    {featuredComp.title}
                  </h3>
                  <p className="text-sm font-semibold text-[#B83214] mt-1.5">
                    {featuredComp.subtitle}
                  </p>
                  <p className="mt-4 text-base text-[#475569] leading-relaxed">
                    {featuredComp.description}
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#F7F8FA] border border-[#E2E8F0] p-3.5 flex items-center gap-3">
                      <Clock className="w-4 h-4 text-[#FF5A36] shrink-0" />
                      <div className="text-xs">
                        <div className="font-semibold text-[#0F172A]">Format</div>
                        <div className="text-[#475569]">{featuredComp.format}</div>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#F7F8FA] border border-[#E2E8F0] p-3.5 flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-[#FF5A36] shrink-0" />
                      <div className="text-xs">
                        <div className="font-semibold text-[#0F172A]">Schedule</div>
                        <div className="text-[#475569]">{featuredComp.schedule}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-7 pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#475569] flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#64748B]" />
                    <span>{featuredComp.eligibility}</span>
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => openRegistrationModal(featuredComp)}
                    className="group inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#FF5A36] hover:bg-[#e84b28] text-white font-semibold text-sm transition-colors"
                  >
                    <span>Register Now</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                </div>
              </motion.article>
            )}

            {/* Right Stacked Cards */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {secondaryComps.map((comp) => {
                const p = getPillar(comp.pillar);
                const Icon = p.Icon;
                return (
                  <motion.article
                    key={comp.id}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className={`flex-1 rounded-3xl bg-white border border-[#E2E8F0] ${p.leftBarClass} p-6 flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${p.badgeClass}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{comp.schedule}</span>
                        </span>
                        <span className="font-mono-data text-xs text-[#64748B]">
                          {comp.index}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#0F172A] tracking-[-0.02em]">
                        {comp.title}
                      </h3>
                      <p className="text-xs font-semibold mt-1" style={{ color: p.text }}>
                        {comp.format}
                      </p>
                      <p className="text-sm text-[#475569] mt-2.5 leading-relaxed">
                        {comp.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#64748B]">
                        {comp.seatsLeft}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => openRegistrationModal(comp)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold text-xs sm:text-sm transition-colors"
                      >
                        <span>Register Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bold Closing Stage CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="rounded-3xl bg-[#0F172A] text-white p-8 sm:p-12 lg:p-14 border border-[#1E293B]"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#FF5A36]">
                READY WHEN YOU ARE
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-[-0.03em] leading-tight mt-3">
                Thirty seconds on the mic changes how you carry yourself everywhere else.
              </h2>
              <p className="mt-4 font-mono-data text-xs sm:text-sm text-[#CBD5E1]">
                100% Free &bull; Zero Gatekeeping &bull; All Streams Welcome
              </p>
            </div>

            <div className="shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() =>
                  handleActionNavigate(
                    'practice',
                    { subTab: 'booth', focusId: 'speak-booth-panel' },
                    'beat-debate-deck'
                  )
                }
                className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-[#FF5A36] hover:bg-[#e84b28] text-white font-semibold text-base transition-colors"
              >
                <Mic className="w-4 h-4 shrink-0" />
                <span>Step Into the 30-Second Speak Booth</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* =================================================================== */}
      {/* SELF-CONTAINED FRAMER MOTION REGISTRATION MODAL                     */}
      {/* =================================================================== */}
      <AnimatePresence>
        {modalComp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0F172A]/60"
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-modal-title"
            onClick={() => setModalComp(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl bg-white border border-[#E2E8F0] p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
                <div>
                  <span className="font-mono-data text-xs font-semibold text-[#FF5A36]">
                    {modalComp.schedule}
                  </span>
                  <h3
                    id="demo-modal-title"
                    className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] mt-1"
                  >
                    {modalComp.title}
                  </h3>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setModalComp(null)}
                  aria-label="Close registration modal"
                  className="w-10 h-10 rounded-xl border border-[#E2E8F0] bg-[#F7F8FA] hover:bg-[#F1F5F9] text-[#0F172A] flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              {regSubmitted ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-display text-xl font-bold text-[#0F172A]">
                    Seat Reserved for {regForm.name || 'You'}
                  </h4>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    We&apos;ve logged your spot for{' '}
                    <strong className="text-[#0F172A]">{modalComp.title}</strong> ({modalComp.schedule}).
                    Session room details will be shared to{' '}
                    <span className="font-mono-data text-[#0F172A]">{regForm.email}</span>.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setModalComp(null)}
                    className="inline-flex items-center justify-center px-6 py-3 rounded-2xl bg-[#0F172A] text-white font-semibold text-sm"
                  >
                    Done
                  </motion.button>
                </div>
              ) : (
                <form onSubmit={handleRegistrationSubmit} className="pt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="demo-reg-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="demo-reg-name"
                      type="text"
                      required
                      value={regForm.name}
                      onChange={(e) => setRegForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Ananya Sharma"
                      className="w-full rounded-xl border border-[#E2E8F0] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="demo-reg-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="demo-reg-email"
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="you@college.edu or name@company.com"
                      className="w-full rounded-xl border border-[#E2E8F0] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="demo-reg-stream"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                      >
                        Stream / Role
                      </label>
                      <input
                        id="demo-reg-stream"
                        type="text"
                        required
                        value={regForm.streamOrRole}
                        onChange={(e) =>
                          setRegForm((f) => ({ ...f, streamOrRole: e.target.value }))
                        }
                        placeholder="B.Tech / CA / Product"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="demo-reg-city"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                      >
                        City
                      </label>
                      <input
                        id="demo-reg-city"
                        type="text"
                        required
                        value={regForm.city}
                        onChange={(e) => setRegForm((f) => ({ ...f, city: e.target.value }))}
                        placeholder="Delhi NCR / Pune"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white"
                      />
                    </div>
                  </div>

                  {regError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl border border-[#EF4444]/40 bg-[#FEF2F2] text-xs text-[#B91C1C] flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{regError}</span>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <motion.button
                      type="button"
                      disabled={regSubmitting}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setModalComp(null)}
                      className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#475569] hover:text-[#0F172A] disabled:opacity-50"
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      type="submit"
                      disabled={regSubmitting}
                      whileTap={{ scale: 0.97 }}
                      className="px-5 py-2.5 rounded-xl bg-[#FF5A36] hover:bg-[#e84b28] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60 transition-colors"
                    >
                      {regSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{regSubmitting ? 'Submitting...' : 'Confirm Free Seat'}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
