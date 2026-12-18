import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Mic,
  Square,
  RotateCcw,
  Share2,
  Check,
  Shuffle,
  Play,
  Pause,
  Flame,
  Users,
  Radio,
  ArrowRight,
  AlertCircle,
  Award,
  Clock,
  Wind,
  MessageSquare,
  Copy,
  CheckCircle2,
  Zap,
  Volume2,
  X,
  Star,
} from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';
import HiddenSpark from '../components/HiddenSpark';
import StatTile from '../components/ui/StatTile';
import ToolShell from '../components/ui/ToolShell';
import { IMPROMPTU_TOPICS } from '../data/interactupData';
import { supabase } from '../lib/supabase';
import { Scribe, RealtimeEvents } from '@elevenlabs/client';

// === DEVELOPER 2 WORKSPACE ===
// Speaking Studio: Unified HUD + Cross-Tab State, Multi-Mode 30s Speak Booth (JAM / Turncoat / Mock Press),
// Streak Arena (28-Day Heatmap, Pre-Stage Warmup, Campus Clash), and Circle Matches (Visual Pod Finder).

// ---------------------------------------------------------------------------
// 1. CONSTANTS, RANKS & COACHING DATA
// ---------------------------------------------------------------------------
const STUDIO_STORAGE_KEY = 'interactup-studio-state-v1';

const STUDIO_RANKS = [
  { name: 'Mic Shy', minXp: 0, nextXp: 100, nextName: 'Finding Flow' },
  { name: 'Finding Flow', minXp: 100, nextXp: 250, nextName: 'Stage Ready' },
  { name: 'Stage Ready', minXp: 250, nextXp: 500, nextName: 'Debate Lead' },
  { name: 'Debate Lead', minXp: 500, nextXp: null, nextName: null },
];

function getStudioRank(xp) {
  let active = STUDIO_RANKS[0];
  for (const tier of STUDIO_RANKS) {
    if (xp >= tier.minXp) active = tier;
  }
  if (!active.nextXp) {
    return { ...active, progressPct: 100, xpToNext: 0 };
  }
  const span = active.nextXp - active.minXp;
  const pct = Math.min(100, Math.max(0, Math.round(((xp - active.minXp) / span) * 100)));
  return {
    ...active,
    progressPct: pct,
    xpToNext: Math.max(0, active.nextXp - xp),
  };
}

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getPastDateLabel(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

const PRACTICE_MODES = [
  {
    id: 'jam',
    label: 'JAM (30s Impromptu)',
    shortLabel: 'JAM',
    badge: 'Zero-Hesitation Sprint',
    description: 'Spontaneous debate or leadership promptâ€”keep speaking cleanly without filler resets.',
  },
  {
    id: 'turncoat',
    label: 'Turncoat Mode',
    shortLabel: 'Turncoat',
    badge: 'Mid-Speech Stance Flip',
    description: 'Start arguing FOR the motion, then pivot cleanly to AGAINST when the flip banner fires.',
  },
  {
    id: 'mockpress',
    label: 'Mock Press Hot-Seat',
    shortLabel: 'Mock Press',
    badge: 'Sudden Reporter Heat',
    description: 'Step into a real roleplay persona and handle a surprise follow-up question mid-answer.',
  },
];

const MOCK_PRESS_PERSONAS = [
  {
    id: 'mp-founder',
    persona: 'Startup Founder defending a 3-hour AI service outage',
    prompt: 'Explain to frustrated enterprise users why your AI workflow stalled right before Monday morning.',
    interruption: 'Reporter Interruption: "Waitâ€”did your team skip fallback testing just to hit your launch date?"',
  },
  {
    id: 'mp-fest',
    persona: 'College Fest Lead facing student budget questions',
    prompt: 'Justify why your cultural committee reallocated sponsorship funds toward live skill showcases.',
    interruption: 'Reporter Interruption: "Students are asking why ticket prices rose if sponsors covered the stage?"',
  },
  {
    id: 'mp-placement',
    persona: 'Campus Placement Coordinator addressing hiring shifts',
    prompt: 'Address final-year students worried that recruiters now prioritize audit portfolios over CGPA.',
    interruption: 'Reporter Interruption: "Isnâ€™t that unfair to students who spent three years chasing top exam ranks?"',
  },
];

const DEMO_SCRIPT_CHUNKS = {
  jam: [
    'In campus hiring today, verified real-world work proves how a student thinks under pressure.',
    'Last semester, like, our three-person team ran a retail audit and, basically, learned more in two weeks than from textbook slides.',
    'When you actually talk to store managers, um, you learn clarity, active listening, and real trade-offs.',
    'Grades still show consistency, uh, yet practical portfolios separate prepared graduates from passive memorizers.',
  ],
  turncoat: [
    'Supporting the motion: practical projects sharpen real communication and analytical judgment far earlier.',
    'For example, like, executing a Mystery Audit forces students to observe details and, basically, defend findings concisely.',
    'Now flipping my stance against: without strong academic fundamentals, uh, short field sprints become shallow checklists.',
    'The real balance, um, is anchoring deep classroom rigor before scaling campus execution.',
  ],
  mockpress: [
    'First, we take full ownership of Mondayâ€™s three-hour disruption and have already restored service.',
    'Our engineering leads, basically, isolated a queue bottleneck and, like, deployed automated safeguards across all nodes.',
    'Addressing your follow-up directly: no fallback check was skippedâ€”an unexpected traffic spike, um, exposed a single legacy timeout.',
    'Every affected team receives a transparent root-cause postmortem and, actually, full credit protection.',
  ],
};

const FILLER_TIPS = {
  um: 'Swap "um" for a clean 1-second silent breathâ€”audiences read silence as poise.',
  uh: 'Drop "uh" between clauses by finishing each sentence on a downward inflection.',
  like: 'Replace "like" with concrete specifics ("for example" or an exact number).',
  basically: 'Cut "basically" at the start of thoughtsâ€”open straight with your conclusion.',
  actually: 'Remove "actually" unless contrasting two genuinely opposite facts.',
  'you know': 'Skip "you know" and state your point plainly without seeking mid-sentence approval.',
  'sort of': 'Replace "sort of" with direct phrasing so your stance sounds decisive.',
};

const FILLER_REGEX = /\b(um+|uh+|like|basically|actually|you know|sort of)\b/gi;

function computeStudioScorecard(transcriptText, elapsedSeconds) {
  const cleaned = transcriptText.trim();
  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const durationMin = Math.max(elapsedSeconds, 4) / 60;
  const wpm = wordCount > 0 ? Math.round(wordCount / durationMin) : 0;

  const matches = cleaned.match(FILLER_REGEX) || [];
  const fillerBreakdown = {};
  matches.forEach((raw) => {
    const key = raw.toLowerCase();
    fillerBreakdown[key] = (fillerBreakdown[key] || 0) + 1;
  });
  const totalFillers = matches.length;

  const paceScore =
    wpm === 0 ? 35 : wpm >= 120 && wpm <= 150 ? 96 : wpm >= 100 && wpm <= 165 ? 84 : 68;
  const fillerPenalty = totalFillers * 5;
  const lengthBonus = Math.min(18, Math.floor(wordCount / 3));
  const fluencyScore = Math.max(40, Math.min(98, 76 + lengthBonus - fillerPenalty - (paceScore < 75 ? 8 : 0)));
  const confidenceRating = Math.max(
    45,
    Math.min(98, Math.round((fluencyScore * 0.6) + (paceScore * 0.4)))
  );

  return {
    wordCount,
    wpm,
    fluencyScore,
    confidenceRating,
    totalFillers,
    fillerBreakdown,
  };
}

// 28-Day Pre-populated Heatmap Seed (Index 27 is Today)
const HEATMAP_SEED = [
  { offset: 27, level: 2, mode: 'JAM', wpm: 126 },
  { offset: 26, level: 1, mode: 'JAM', wpm: 114 },
  { offset: 25, level: 0, mode: null, wpm: null },
  { offset: 24, level: 2, mode: 'Turncoat', wpm: 132 },
  { offset: 23, level: 3, mode: 'Mock Press', wpm: 141 },
  { offset: 22, level: 1, mode: 'JAM', wpm: 118 },
  { offset: 21, level: 0, mode: null, wpm: null },
  { offset: 20, level: 2, mode: 'JAM', wpm: 129 },
  { offset: 19, level: 2, mode: 'Turncoat', wpm: 135 },
  { offset: 18, level: 0, mode: null, wpm: null },
  { offset: 17, level: 3, mode: 'Mock Press', wpm: 144 },
  { offset: 16, level: 2, mode: 'JAM', wpm: 130 },
  { offset: 15, level: 1, mode: 'JAM', wpm: 119 },
  { offset: 14, level: 2, mode: 'Turncoat', wpm: 136 },
  { offset: 13, level: 0, mode: null, wpm: null },
  { offset: 12, level: 2, mode: 'JAM', wpm: 128 },
  { offset: 11, level: 3, mode: 'Turncoat', wpm: 142 },
  { offset: 10, level: 2, mode: 'Mock Press', wpm: 139 },
  { offset: 9, level: 0, mode: null, wpm: null },
  { offset: 8, level: 2, mode: 'JAM', wpm: 131 },
  { offset: 7, level: 3, mode: 'Mock Press', wpm: 145 },
  { offset: 6, level: 1, mode: 'JAM', wpm: 122 },
  { offset: 5, level: 0, mode: null, wpm: null },
  { offset: 4, level: 2, mode: 'Turncoat', wpm: 137 },
  { offset: 3, level: 3, mode: 'Mock Press', wpm: 143 },
  { offset: 2, level: 2, mode: 'JAM', wpm: 134 },
  { offset: 1, level: 3, mode: 'Turncoat', wpm: 140 },
];

const TONGUE_TWISTERS = [
  {
    id: 'tt-1',
    focus: 'Consonant Crispness',
    text: 'Unique New York, you know you need unique New York.',
  },
  {
    id: 'tt-2',
    focus: 'Tongue Agility & Pace',
    text: 'Red leather, yellow leather, red lorry, yellow lorry.',
  },
  {
    id: 'tt-3',
    focus: 'Breath & Sibilance Control',
    text: 'Six sleek swans swam swiftly southwards across silver streams.',
  },
  {
    id: 'tt-4',
    focus: 'Plosive Clarity',
    text: 'Peter Piper picked a peck of pickled peppers with precision.',
  },
];

const ALL_INDIA_LEADERBOARD = [
  { rank: '01', name: 'DU North Campus Chapter', city: 'New Delhi', streak: 18, xp: 1480, isMine: false },
  { rank: '02', name: 'Bengaluru Tech & Builder Hub', city: 'Bengaluru', streak: 15, xp: 1340, isMine: false },
  { rank: '03', name: 'Mumbai Commerce & Law Collective', city: 'Mumbai', streak: 14, xp: 1210, isMine: false },
  { rank: '04', name: 'Pune Multi-Stream Chapter', city: 'Pune', streak: 11, xp: 980, isMine: true },
  { rank: '05', name: 'Kolkata Presidency & Eng Wing', city: 'Kolkata', streak: 9, xp: 840, isMine: false },
  { rank: '06', name: 'Hyderabad Health & Policy Circle', city: 'Hyderabad', streak: 7, xp: 710, isMine: false },
];

const MY_CAMPUS_LEADERBOARD = [
  { rank: '01', name: 'Ananya Deshpande (T.Y. B.Com)', city: 'Pune Chapter', streak: 16, xp: 1120, isMine: false },
  { rank: '02', name: 'Rohan Kulkarni (B.Tech CS)', city: 'Pune Chapter', streak: 13, xp: 960, isMine: false },
  { rank: '03', name: 'Sneha Joshi (LLB Year 2)', city: 'Pune Chapter', streak: 10, xp: 790, isMine: false },
  { rank: '04', name: 'You (Studio Profile)', city: 'Pune Chapter', streak: 4, xp: 120, isMine: true },
  { rank: '05', name: 'Aditya Nair (BBA Finance)', city: 'Pune Chapter', streak: 6, xp: 540, isMine: false },
  { rank: '06', name: 'Meera Patil (B.A. Economics)', city: 'Pune Chapter', streak: 5, xp: 430, isMine: false },
];

const COMFORT_LEVELS = {
  1: '1: Mic Shy & Nervous',
  2: '2: Hesitant Starter',
  3: '3: Building Flow',
  4: '4: Debate Confident',
  5: '5: Mock Press Ready',
};

const MATCH_GOALS = [
  'Overcome Stage Fear',
  'Debate Battles',
  'Interview & GD Prep',
  'Startup Pitching',
  'Wellness & Friends',
];

const MATCH_SLOTS = ['Any Weekend', 'Sat Morning', 'Sat Evening', 'Sun Morning', 'Sun Evening'];

const PEER_PODS = [
  {
    id: 'pod-shweta',
    title: "Mrs. Shweta Shukla's Small-Group Fluency Batch",
    host: 'Mrs. Shweta Shukla Â· Fluency Mentor',
    vibe: 'Beginner Friendly',
    vibeTone: 'speaking',
    slot: 'Sat Morning',
    comfortRange: [1, 3],
    goals: ['Overcome Stage Fear', 'Interview & GD Prep'],
    filledSeats: 4,
    totalSeats: 6,
    summary: 'Calm 6-person beginner circle focused on eliminating hesitation and filler words.',
  },
  {
    id: 'pod-turncoat',
    title: 'Turncoat & JAM 2.0 Debate Squad',
    host: 'Rohan Malhotra Â· Debate Lead',
    vibe: 'High Energy',
    vibeTone: 'speaking',
    slot: 'Sat Evening',
    comfortRange: [3, 5],
    goals: ['Debate Battles', 'Overcome Stage Fear'],
    filledSeats: 5,
    totalSeats: 8,
    summary: 'Fast-paced 60s knockouts and mid-speech Turncoat stance flips every Saturday night.',
  },
  {
    id: 'pod-connect',
    title: 'Connect Circle Wellness & Story Mixer',
    host: 'Kavya Nair Â· Community Moderator',
    vibe: 'Zero Judgment',
    vibeTone: 'community',
    slot: 'Sun Morning',
    comfortRange: [1, 4],
    goals: ['Wellness & Friends', 'Overcome Stage Fear'],
    filledSeats: 6,
    totalSeats: 10,
    summary: 'Warm Sunday morning check-ins on campus stress, career shifts, and honest friendships.',
  },
  {
    id: 'pod-mockpress',
    title: 'Mock Press & Rapid Cross-Exam Pod',
    host: 'National Press Panel',
    vibe: 'Advanced Stage',
    vibeTone: 'projects',
    slot: 'Sun Evening',
    comfortRange: [4, 5],
    goals: ['Debate Battles', 'Interview & GD Prep'],
    filledSeats: 4,
    totalSeats: 6,
    summary: 'High-heat reporter Q&A simulations training composure under unexpected follow-ups.',
  },
  {
    id: 'pod-gd',
    title: 'Campus Placement & GD Cracker Circle',
    host: 'HR & Alumni Peer Panel',
    vibe: 'Career Focused',
    vibeTone: 'projects',
    slot: 'Sat Evening',
    comfortRange: [2, 4],
    goals: ['Interview & GD Prep', 'Overcome Stage Fear'],
    filledSeats: 5,
    totalSeats: 8,
    summary: 'Structured mock GDs, STAR story drills, and crisp 90-second self-introductions.',
  },
  {
    id: 'pod-founder',
    title: 'Founder 60s Pitch & Feedback Pod',
    host: 'Siddharth Deshmukh Â· Blueprint Syndicate',
    vibe: 'Startup Builders',
    vibeTone: 'startups',
    slot: 'Sun Evening',
    comfortRange: [3, 5],
    goals: ['Startup Pitching', 'Interview & GD Prep'],
    filledSeats: 3,
    totalSeats: 6,
    summary: 'Stress-test your 60-second venture hook and unit economics with early-stage builders.',
  },
];

const VIBE_CLASSES = {
  speaking: 'bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border-[#FF5A36]/30 text-[#B83214] dark:text-[#FF8A70]',
  projects: 'bg-[#EFF6FF] dark:bg-[#3B82F6]/15 border-[#3B82F6]/30 text-[#1D4ED8] dark:text-[#7EA6FF]',
  startups: 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981]/30 text-[#047857] dark:text-[#34D399]',
  community: 'bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#92400E] dark:text-[#FBBF24]',
};

const CONFETTI_PARTICLES = [
  { x: -72, y: -56, c: '#FF5A36' },
  { x: 64, y: -62, c: '#10B981' },
  { x: -84, y: -8, c: '#3B82F6' },
  { x: 86, y: -12, c: '#F59E0B' },
  { x: -38, y: -88, c: '#F59E0B' },
  { x: 38, y: -86, c: '#FF5A36' },
  { x: -52, y: 34, c: '#3B82F6' },
  { x: 54, y: 32, c: '#10B981' },
  { x: 0, y: -96, c: '#10B981' },
  { x: 16, y: 46, c: '#FF5A36' },
];

function loadStudioState(speakingProfile) {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
    if (!raw) {
      return {
        xp: speakingProfile?.xp || 0,
        streak: Math.max(speakingProfile?.streak || 0, 4),
        lastDrillDate: null,
        dailyDrillDone: false,
        todaySession: null,
        reservedPodIds: [],
      };
    }
    const parsed = JSON.parse(raw);
    const sameDay = parsed.lastDrillDate === today;
    return {
      xp: Math.max(Number(parsed.xp) || 0, speakingProfile?.xp || 0),
      streak: Number(parsed.streak) || 4,
      lastDrillDate: parsed.lastDrillDate || null,
      dailyDrillDone: sameDay ? Boolean(parsed.dailyDrillDone) : false,
      todaySession: sameDay ? parsed.todaySession || null : null,
      reservedPodIds: Array.isArray(parsed.reservedPodIds) ? parsed.reservedPodIds : [],
    };
  } catch {
    return {
      xp: speakingProfile?.xp || 0,
      streak: 4,
      lastDrillDate: null,
      dailyDrillDone: false,
      todaySession: null,
      reservedPodIds: [],
    };
  }
}

// ---------------------------------------------------------------------------
// 2. INTERACTIVE TRANSCRIPT X-RAY RENDERER
// ---------------------------------------------------------------------------
function TranscriptXRay({ text, selectedWord, onSelectWord }) {
  if (!text) {
    return (
      <p className="text-sm text-[#475569] dark:text-[#94A3B8] italic">
        No spoken words detected in that take. Try Instant Demo or speak closer to your mic.
      </p>
    );
  }

  const parts = text.split(/(\b(?:um+|uh+|like|basically|actually|you know|sort of)\b)/gi);
  return (
    <p className="text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">
      {parts.map((part, idx) => {
        if (!part) return null;
        const lower = part.toLowerCase();
        const isFiller =
          lower.startsWith('um') ||
          lower.startsWith('uh') ||
          ['like', 'basically', 'actually', 'you know', 'sort of'].includes(lower);
        if (!isFiller) return <span key={idx}>{part}</span>;

        const normalizedKey = lower.startsWith('um')
          ? 'um'
          : lower.startsWith('uh')
            ? 'uh'
            : lower;
        const isSelected = selectedWord === normalizedKey;

        return (
          <motion.button
            key={idx}
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onSelectWord(normalizedKey)}
            onMouseEnter={() => onSelectWord(normalizedKey)}
            className={`inline-flex items-center px-2 py-0.5 mx-0.5 rounded-lg border font-mono-data text-xs font-bold transition-colors ${
              isSelected
                ? 'bg-[#FF5A36] border-[#FF5A36] text-[#0B0F1A]'
                : 'bg-[#FFF2EE] dark:bg-[#FF5A36]/20 border-[#FF5A36]/40 text-[#B83214] dark:text-[#FF8A70] hover:bg-[#FF5A36] hover:text-[#0B0F1A]'
            }`}
          >
            {part}
          </motion.button>
        );
      })}
    </p>
  );
}

// ---------------------------------------------------------------------------
// 3. MAIN SPEAKING STUDIO COMPONENT
// ---------------------------------------------------------------------------
export default function PracticeArena({
  initialSubTab = 'booth',
  initialPrompt = null,
  pendingBoothTopic = null,
  onDismissPendingTopic,
  navTimestamp,
  onBoothCompleted,
  speakingProfile,
}) {
  const normalizeSubTab = (tab) => {
    if (tab === 'streak' || tab === 'matches' || tab === 'booth') return tab;
    return 'booth';
  };

  const [subTab, setSubTab] = useState(() => normalizeSubTab(initialSubTab));

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(normalizeSubTab(initialSubTab));
    }
  }, [initialSubTab, navTimestamp]);

  // Unified Studio State
  const [studio, setStudio] = useState(() => loadStudioState(speakingProfile));
  const [xpPops, setXpPops] = useState([]);
  const [confettiBursts, setConfettiBursts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(studio));
    } catch {
      // Ignore storage errors
    }
  }, [studio]);

  const fireConfetti = useCallback((x, y) => {
    const id = `${Date.now()}-${Math.random()}`;
    setConfettiBursts((prev) => [...prev, { id, x, y }]);
    setTimeout(() => {
      setConfettiBursts((prev) => prev.filter((b) => b.id !== id));
    }, 850);
  }, []);

  const triggerXp = useCallback((amount, eventOrElement) => {
    let px = typeof window !== 'undefined' ? window.innerWidth / 2 : 360;
    let py = 120;
    const el = eventOrElement?.currentTarget || eventOrElement;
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

    setStudio((prev) => ({ ...prev, xp: prev.xp + amount }));
  }, []);

  // =========================================================================
  // ZONE 1 STATE: MULTI-MODE SPEAK BOOTH
  // =========================================================================
  const topics = useMemo(() => {
    if (Array.isArray(IMPROMPTU_TOPICS) && IMPROMPTU_TOPICS.length > 0) {
      return IMPROMPTU_TOPICS;
    }
    return [
      {
        id: 'fb-1',
        category: 'Campus & Careers',
        prompt: 'Should real-world field audits outweigh final-year grades in hiring?',
      },
    ];
  }, []);

  const [practiceMode, setPracticeMode] = useState('jam'); // 'jam' | 'turncoat' | 'mockpress'
  const [inputMode, setInputMode] = useState('demo'); // 'live' | 'demo'
  const [topicIdx, setTopicIdx] = useState(() => {
    if (initialPrompt) {
      const foundIdx = topics.findIndex((t) => t.prompt === initialPrompt);
      if (foundIdx >= 0) return foundIdx;
    }
    return 0;
  });

  useEffect(() => {
    if (initialPrompt) {
      const foundIdx = topics.findIndex((t) => t.prompt === initialPrompt);
      if (foundIdx >= 0) setTopicIdx(foundIdx);
    }
  }, [initialPrompt, topics]);

  const [personaIdx, setPersonaIdx] = useState(0);
  const [loadedDebateTopic, setLoadedDebateTopic] = useState(pendingBoothTopic);

  useEffect(() => {
    if (pendingBoothTopic?.prompt) {
      setLoadedDebateTopic(pendingBoothTopic);
      setSubTab('booth');
    }
  }, [pendingBoothTopic]);

  const activeTopic = topics[topicIdx % topics.length];
  const activePersona = MOCK_PRESS_PERSONAS[personaIdx % MOCK_PRESS_PERSONAS.length];

  // Booth Status: 'ready' | 'asking' | 'active' | 'result' | 'blocked'
  const [boothState, setBoothState] = useState('ready');
  const [totalDuration, setTotalDuration] = useState(10);
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [liveWpm, setLiveWpm] = useState(0);
  const [waveBars, setWaveBars] = useState(() => Array.from({ length: 20 }, () => 16));
  const [micNote, setMicNote] = useState('');
  const [scorecard, setScorecard] = useState(null);
  const [selectedFillerTip, setSelectedFillerTip] = useState('basically');
  const [copiedCard, setCopiedCard] = useState(false);

  // Mid-speech dynamic triggers
  const [turncoatStance, setTurncoatStance] = useState('FOR'); // 'FOR' | 'AGAINST'
  const [reporterInterrupted, setReporterInterrupted] = useState(false);

  // Hardware & Timer Refs
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);
  const countdownRef = useRef(null);
  const demoStreamRef = useRef(null);
  const waveSimRef = useRef(null);
  const transcriptRef = useRef('');
  const scribeRef = useRef(null);
  const secondsLeftRef = useRef(10);
  const totalDurationRef = useRef(10);
  const boothActionRef = useRef(null);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  const stopBoothHardware = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    if (demoStreamRef.current) {
      clearInterval(demoStreamRef.current);
      demoStreamRef.current = null;
    }
    if (waveSimRef.current) {
      clearInterval(waveSimRef.current);
      waveSimRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (scribeRef.current) {
      try {
        scribeRef.current.close();
      } catch {
        // Ignore close errors
      }
      scribeRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopBoothHardware();
  }, [stopBoothHardware]);

  const completeBoothRound = useCallback(
    (forcedTranscript) => {
      stopBoothHardware();
      const text = (forcedTranscript ?? transcriptRef.current).trim();
      const elapsed = Math.max(4, totalDurationRef.current - secondsLeftRef.current);
      const result = computeStudioScorecard(text, elapsed);

      setScorecard(result);
      setInterimText('');
      setLiveWpm(result.wpm);
      setBoothState('result');

      const firstFiller = Object.keys(result.fillerBreakdown)[0];
      if (firstFiller) setSelectedFillerTip(firstFiller);

      const modeLabel =
        PRACTICE_MODES.find((m) => m.id === practiceMode)?.shortLabel || 'JAM';
      const today = getTodayKey();

      setStudio((prev) => {
        const wasDoneToday = prev.lastDrillDate === today && prev.dailyDrillDone;
        return {
          ...prev,
          streak: wasDoneToday ? prev.streak : prev.streak + 1,
          lastDrillDate: today,
          dailyDrillDone: true,
          todaySession: {
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
            mode: modeLabel,
            wpm: result.wpm,
            fluencyScore: result.fluencyScore,
          },
        };
      });

      triggerXp(50, boothActionRef.current);
      const cx = typeof window !== 'undefined' ? window.innerWidth / 2 : 400;
      const cy = typeof window !== 'undefined' ? window.innerHeight * 0.42 : 260;
      fireConfetti(cx, cy);

      if (typeof onBoothCompleted === 'function') {
        onBoothCompleted({
          category: practiceMode === 'mockpress' ? 'Mock Press' : activeTopic.category,
          fluencyScore: result.fluencyScore,
          wpm: result.wpm,
          totalFillers: result.totalFillers,
        });
      }

      if (supabase) {
        supabase
          .from('speech_sessions')
          .insert([
            {
              mode: practiceMode,
              topic: loadedDebateTopic?.prompt || activeTopic?.prompt || '',
              transcript: text,
              wpm: result.wpm,
              filler_count: result.totalFillers,
              duration_sec: elapsed,
            },
          ])
          .then(({ error }) => {
            if (error) {
              console.error(
                'Supabase speech_sessions insert error:',
                error.code,
                error.message,
                error.details,
                error.hint,
                error
              );
            }
          });
      }
    },
    [
      stopBoothHardware,
      practiceMode,
      triggerXp,
      fireConfetti,
      onBoothCompleted,
      activeTopic.category,
      activeTopic?.prompt,
      loadedDebateTopic?.prompt,
    ]
  );

  // Sync halfway triggers for Turncoat & Mock Press
  useEffect(() => {
    if (boothState !== 'active') return;
    const halfway = Math.floor(totalDuration / 2);
    if (secondsLeft <= halfway && secondsLeft > 0) {
      if (practiceMode === 'turncoat' && turncoatStance !== 'AGAINST') {
        setTurncoatStance('AGAINST');
      }
      if (practiceMode === 'mockpress' && !reporterInterrupted) {
        setReporterInterrupted(true);
      }
    }
  }, [boothState, secondsLeft, totalDuration, practiceMode, turncoatStance, reporterInterrupted]);

  const startDemoRound = () => {
    startLiveRound(10);
  };

  const startLiveRound = async (customDur = 30) => {
    stopBoothHardware();
    const dur = typeof customDur === 'number' ? customDur : 30;
    setTotalDuration(dur);
    totalDurationRef.current = dur;
    setSecondsLeft(dur);
    secondsLeftRef.current = dur;

    setTranscript('');
    transcriptRef.current = '';
    setInterimText('');
    setLiveWpm(0);
    setScorecard(null);
    setCopiedCard(false);
    setTurncoatStance('FOR');
    setReporterInterrupted(false);
    setMicNote('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setBoothState('blocked');
      setMicNote('Microphone API is unavailable in this browser. Switch to Instant Demo.');
      return;
    }

    setBoothState('asking');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const updateWave = () => {
          analyser.getByteFrequencyData(data);
          setWaveBars(
            Array.from({ length: 20 }, (_, idx) => {
              const v = data[idx % data.length] || 0;
              return Math.max(12, Math.min(96, Math.round((v / 255) * 100)));
            })
          );
          rafRef.current = requestAnimationFrame(updateWave);
        };
        updateWave();
      }

      const updateLiveTranscript = (finalsText, interim = '') => {
        const finals = finalsText.trim();
        const interims = interim.trim();
        const combined = `${finals} ${interims}`.trim();
        transcriptRef.current = finals || combined;
        setTranscript(finals);
        setInterimText(interims);

        const elapsed = Math.max(2, totalDurationRef.current - secondsLeftRef.current);
        const count = combined ? combined.split(/\s+/).filter(Boolean).length : 0;
        setLiveWpm(Math.round((count / elapsed) * 60));
      };

      const startBrowserFallback = (note) => {
        if (note) setMicNote(note);
        if (SpeechRecognition) {
          const rec = new SpeechRecognition();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-IN';

          rec.onresult = (event) => {
            let finals = '';
            let interims = '';
            for (let i = 0; i < event.results.length; i += 1) {
              const res = event.results[i];
              if (res.isFinal) finals += `${res[0].transcript} `;
              else interims += res[0].transcript;
            }
            updateLiveTranscript(finals, interims);
          };

          rec.onerror = () => {
            setMicNote('Speech recognition paused by browser; audio meter remains active.');
          };

          rec.start();
          recognitionRef.current = rec;
        } else {
          setMicNote('Mic active. Live speech-to-text is unsupported here—use Instant Demo for auto-transcript.');
        }
      };

      // Try ElevenLabs Scribe realtime first, fall back to browser speech recognition
      let connectedToScribe = false;
      try {
        const tokenRes = await fetch('/api/scribe-token', { method: 'POST' });
        const tokenData = await tokenRes.json().catch(() => ({}));
        if (!tokenRes.ok || !tokenData?.token) {
          throw new Error(tokenData?.error || 'Could not get ElevenLabs token');
        }

        let committedText = '';
        const connection = Scribe.connect({
          token: tokenData.token,
          modelId: 'scribe_v2_realtime',
          microphone: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        connection.on(RealtimeEvents.PARTIAL_TRANSCRIPT, (data) => {
          updateLiveTranscript(committedText, data?.text || '');
        });

        connection.on(RealtimeEvents.COMMITTED_TRANSCRIPT, (data) => {
          const chunk = String(data?.text || '').trim();
          if (chunk) {
            committedText = committedText ? `${committedText} ${chunk}` : chunk;
          }
          updateLiveTranscript(committedText, '');
        });

        connection.on(RealtimeEvents.ERROR, (err) => {
          console.error('ElevenLabs Scribe error:', err);
          setMicNote('Live transcription interrupted; audio meter remains active.');
        });

        scribeRef.current = connection;
        connectedToScribe = true;
        setMicNote('Connected to ElevenLabs Scribe (live HD transcription).');
      } catch (scribeErr) {
        console.warn('ElevenLabs Scribe unavailable, using browser fallback:', scribeErr);
        startBrowserFallback('Using browser speech backup (ElevenLabs unavailable).');
      }

      if (!connectedToScribe && !recognitionRef.current) {
        // Fallback already handled inside catch; ensure nothing hangs
      }

      setBoothState('active');
      countdownRef.current = setInterval(() => {
        const next = secondsLeftRef.current - 1;
        secondsLeftRef.current = next;
        setSecondsLeft(next);
        if (next <= 0) {
          completeBoothRound(transcriptRef.current);
        }
      }, 1000);
    } catch {
      setBoothState('blocked');
      setMicNote('Microphone permission denied or unavailable. Switch to Instant Demo anytime.');
    }
  };

  const handleStartBooth = () => {
    if (inputMode === 'demo') startDemoRound();
    else startLiveRound();
  };

  const resetBooth = (nextTopic = false) => {
    stopBoothHardware();
    const dur = inputMode === 'demo' ? 10 : 30;
    setTotalDuration(dur);
    totalDurationRef.current = dur;
    setSecondsLeft(dur);
    secondsLeftRef.current = dur;
    setBoothState('ready');
    setTranscript('');
    transcriptRef.current = '';
    setInterimText('');
    setLiveWpm(0);
    setScorecard(null);
    setMicNote('');
    setCopiedCard(false);
    setTurncoatStance('FOR');
    setReporterInterrupted(false);
    setWaveBars(Array.from({ length: 20 }, () => 16));
    if (nextTopic) {
      setLoadedDebateTopic(null);
      onDismissPendingTopic?.();
      if (practiceMode === 'mockpress') {
        setPersonaIdx((i) => (i + 1) % MOCK_PRESS_PERSONAS.length);
      } else {
        setTopicIdx((i) => (i + 1) % topics.length);
      }
    }
  };

  const handleCopySpeakerCard = async () => {
    if (!scorecard) return;
    const modeLabel =
      PRACTICE_MODES.find((m) => m.id === practiceMode)?.shortLabel || 'JAM';
    const text = [
      `InteractUp Speaking Studio â€” ${modeLabel}`,
      `Fluency: ${scorecard.fluencyScore}/100 | Pace: ${scorecard.wpm} WPM | Confidence: ${scorecard.confidenceRating}% | Fillers: ${scorecard.totalFillers}`,
      `Rank: ${rankInfo.name} (${studio.xp} XP) Â· Streak: ${studio.streak} days`,
      `Practice free at interactup.in`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedCard(true);
      setTimeout(() => setCopiedCard(false), 2000);
    } catch {
      setCopiedCard(true);
      setTimeout(() => setCopiedCard(false), 2000);
    }
  };

  // =========================================================================
  // ZONE 2 STATE: STREAK ARENA (HEATMAP, WARMUP & LEADERBOARD)
  // =========================================================================
  const heatmapTiles = useMemo(() => {
    const past = HEATMAP_SEED.map((item) => ({
      id: `day-${item.offset}`,
      dateLabel: getPastDateLabel(item.offset),
      level: item.level,
      mode: item.mode,
      wpm: item.wpm,
      isToday: false,
    }));
    const todayTile = {
      id: 'day-today',
      dateLabel: 'Today',
      level: studio.dailyDrillDone ? 3 : 0,
      mode: studio.todaySession?.mode || null,
      wpm: studio.todaySession?.wpm || null,
      isToday: true,
    };
    return [...past, todayTile];
  }, [studio.dailyDrillDone, studio.todaySession]);

  const [selectedTileId, setSelectedTileId] = useState('day-27');
  const selectedTile =
    heatmapTiles.find((t) => t.id === selectedTileId) || heatmapTiles[heatmapTiles.length - 1];

  // Warmup Widget State (Box Breathing + Tongue Twisters)
  const [warmupTab, setWarmupTab] = useState('breathing'); // 'breathing' | 'twister'
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathTick, setBreathTick] = useState(0); // 0..15 across 16s box cycle
  const [twisterIdx, setTwisterIdx] = useState(0);
  const [warmedUpToday, setWarmedUpToday] = useState(false);

  useEffect(() => {
    if (!breathingActive || subTab !== 'streak' || warmupTab !== 'breathing') {
      return undefined;
    }
    const id = setInterval(() => {
      setBreathTick((t) => (t + 1) % 16);
    }, 1000);
    return () => clearInterval(id);
  }, [breathingActive, subTab, warmupTab]);

  // Stop breathing & hardware when switching sub-tabs
  const handleSubTabSwitch = (nextTab) => {
    if (nextTab !== 'booth') {
      stopBoothHardware();
      if (boothState === 'active' || boothState === 'asking') {
        setBoothState('ready');
        setSecondsLeft(inputMode === 'demo' ? 10 : 30);
      }
    }
    if (nextTab !== 'streak') {
      setBreathingActive(false);
    }
    setSubTab(nextTab);
  };

  const breathPhaseIndex = Math.floor(breathTick / 4); // 0: Inhale, 1: Hold, 2: Exhale, 3: Hold
  const breathPhaseLabels = ['Inhale', 'Hold', 'Exhale', 'Hold'];
  const breathPhaseSeconds = 4 - (breathTick % 4);
  const breathScale =
    breathPhaseIndex === 0
      ? 1.32
      : breathPhaseIndex === 1
        ? 1.32
        : breathPhaseIndex === 2
          ? 0.86
          : 0.86;

  // Leaderboard Scope State
  const [leaderboardScope, setLeaderboardScope] = useState('all'); // 'all' | 'campus'
  const leaderboardRows =
    leaderboardScope === 'all' ? ALL_INDIA_LEADERBOARD : MY_CAMPUS_LEADERBOARD;

  // =========================================================================
  // ZONE 3 STATE: CIRCLE MATCHES (VISUAL POD FINDER)
  // =========================================================================
  const [comfortLevel, setComfortLevel] = useState(2);
  const [selectedGoals, setSelectedGoals] = useState(['Overcome Stage Fear']);
  const [selectedSlot, setSelectedSlot] = useState('Any Weekend');
  const [copiedInviteId, setCopiedInviteId] = useState(null);

  const toggleGoal = (goalLabel) => {
    setSelectedGoals((prev) =>
      prev.includes(goalLabel) ? prev.filter((g) => g !== goalLabel) : [...prev, goalLabel]
    );
  };

  const matchedPods = useMemo(() => {
    return PEER_PODS.filter(
      (pod) => selectedSlot === 'Any Weekend' || pod.slot === selectedSlot
    )
      .map((pod) => {
        const [minC, maxC] = pod.comfortRange;
        const inComfort = comfortLevel >= minC && comfortLevel <= maxC;
        const comfortDist = inComfort
          ? 0
          : Math.min(Math.abs(comfortLevel - minC), Math.abs(comfortLevel - maxC));
        const goalOverlap = pod.goals.filter((g) => selectedGoals.includes(g)).length;
        const rawScore = 74 + (inComfort ? 14 : Math.max(0, 10 - comfortDist * 5)) + goalOverlap * 7;
        const matchPct = Math.min(99, rawScore);
        return { ...pod, matchPct };
      })
      .sort((a, b) => b.matchPct - a.matchPct);
  }, [comfortLevel, selectedGoals, selectedSlot]);

  const handleReservePod = (podId, e) => {
    if (studio.reservedPodIds.includes(podId)) return;
    setStudio((prev) => ({
      ...prev,
      reservedPodIds: [...prev.reservedPodIds, podId],
    }));
    triggerXp(30, e);
  };

  const handleCopyInvite = async (pod) => {
    const invite = `InteractUp Circle Match: ${pod.title} (${pod.slot}) â€” Hosted by ${pod.host}. Free seat reserved via interactup.in`;
    try {
      await navigator.clipboard.writeText(invite);
    } catch {
      // Clipboard fallback
    }
    setCopiedInviteId(pod.id);
    setTimeout(() => setCopiedInviteId(null), 2000);
  };

  // Derived HUD Metrics
  const rankInfo = getStudioRank(studio.xp);
  const pacePct = Math.min(98, Math.max(2, Math.round(((liveWpm || 0) / 190) * 100)));
  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference * (1 - secondsLeft / Math.max(1, totalDuration));
  const prefersReducedMotion = useReducedMotion();
  const completedMissionsCount =
    (studio.dailyDrillDone ? 1 : 0) +
    (studio.streak > 0 ? 1 : 0) +
    (studio.reservedPodIds.length > 0 ? 1 : 0);

  return (
    <div className="min-h-screen bg-transparent text-[#475569] dark:text-[#94A3B8] py-8 sm:py-12">
      {/* Floating +XP Micro-Pops & Confetti Bursts */}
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
              className="fixed -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#FF5A36] text-[#0B0F1A] font-mono-data text-xs font-bold"
            >
              +{pop.amount} XP
            </motion.div>
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {confettiBursts.map((burst) => (
            <div
              key={burst.id}
              style={{ left: burst.x, top: burst.y }}
              className="fixed -translate-x-1/2 -translate-y-1/2"
            >
              {CONFETTI_PARTICLES.map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                  animate={{ x: p.x, y: p.y, scale: [0.5, 1.15, 0.7], opacity: [1, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                  style={{ backgroundColor: p.c }}
                  className="absolute w-2 h-2 rounded-full block"
                />
              ))}
            </div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ================================================================= */}
        {/* UNIFIED STUDIO HEADER HUD                                         */}
        {/* ================================================================= */}
        <motion.section
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] shadow-[var(--card-shadow)] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-widest text-[#B83214] dark:text-[#FF8A70]">
                <Radio className="w-3.5 h-3.5" />
                <span>02 / PRACTICE ARENA &middot; SPEAKING STUDIO</span>
              </span>
              <div className="overflow-hidden mt-2">
                <motion.h1
                  initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em]"
                >
                  Train your voice in private. Take any stage in public.
                </motion.h1>
              </div>
              <p className="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
                Practice 30-second drills, build a daily speaking streak, and match into calm
                weekend peer pods.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5">
                <StatTile value={studio.xp} suffix=" XP" label="Studio XP" accentColor="#FF5A36" />
                <StatTile value={studio.streak} suffix="d" label="Daily Streak" accentColor="#F59E0B" />
                <StatTile
                  value={`${completedMissionsCount}/3`}
                  label="Missions"
                  accentColor="#10B981"
                />
              </div>
            </div>

            {/* Studio HUD Status Cluster */}
            <div className="w-full lg:w-[400px] rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-[#92400E] dark:text-[#FBBF24] font-mono-data text-xs font-bold">
                  <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{studio.streak}-Day Streak</span>
                </div>

                <motion.div
                  key={studio.dailyDrillDone ? 'done' : 'pending'}
                  initial={{ scale: 0.94, opacity: 0.8 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-mono-data text-xs font-bold ${
                    studio.dailyDrillDone
                      ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981]/35 text-[#047857] dark:text-[#34D399]'
                      : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{studio.dailyDrillDone ? 'Daily Drill Complete' : '0/1 Daily Drill'}</span>
                </motion.div>

                <HiddenSpark sparkId="spark-practice" accent="#FF5A36" />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="font-display font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#FF5A36]" />
                    <span>Rank: {rankInfo.name}</span>
                  </span>
                  <span className="font-mono-data font-bold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                    {studio.xp} XP{' '}
                    {rankInfo.nextXp ? (
                      <span className="text-[#475569] dark:text-[#94A3B8] font-normal">
                        / {rankInfo.nextXp} ({rankInfo.nextName})
                      </span>
                    ) : null}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${rankInfo.progressPct}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                    className="h-full bg-[#FF5A36]"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Sticky Local Sub-Nav */}
        <div className="sticky top-[4.25rem] z-30 rounded-2xl bg-white/85 dark:bg-[#0E1422]/85 backdrop-blur-xl border border-[#E2E8F0] dark:border-white/[0.08] px-3 py-2 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <LayoutGroup id="practice-studio-tabs">
            <div
              role="tablist"
              aria-label="Practice Arena Zones"
              className="inline-flex flex-wrap gap-1"
            >
              {[
                { id: 'booth', label: '30s Speak Booth', Icon: Mic },
                { id: 'streak', label: 'Streak Arena', Icon: Flame },
                { id: 'matches', label: 'Circle Matches', Icon: Users },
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
                    onClick={() => handleSubTabSwitch(tab.id)}
                    className={`relative min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 ${
                      active
                        ? 'text-[#0B0F1A]'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="practiceArenaSubTab"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-[#FF5A36]"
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
            Audio stays local in your browser &bull; Zero data uploaded
          </span>
        </div>

        {/* ================================================================= */}
        {/* SUB-TAB VIEWS                                                     */}
        {/* ================================================================= */}
        <AnimatePresence mode="wait">
          {/* --------------------------------------------------------------- */}
          {/* ZONE 1: MULTI-MODE 30-SECOND SPEAK BOOTH                        */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'booth' && (
            <motion.section
              id="speak-booth-panel"
              tabIndex={-1}
              key="zone-booth"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6 focus:outline-none"
            >
              <ToolShell
                toolCode="MISSION 01"
                title="30-Second Speak Booth"
                description="Choose JAM, Turncoat, or Mock Press. Record live or run the 10-second instant demo."
                Icon={Mic}
                pillar="coral"
                xpReward={25}
                completed={Boolean(studio.dailyDrillDone)}
                difficulty={2}
                timeEstimate="10-30s"
                featureId="zap-fillers"
              >
                <div className="space-y-6">
              {/* Mode Selector + Judge-Proof Live/Demo Input Switch */}
              <div className="rounded-2xl bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <LayoutGroup id="speak-booth-mode-tabs">
                  <div className="flex flex-wrap items-center gap-2">
                    {PRACTICE_MODES.map((m) => {
                      const isMode = practiceMode === m.id;
                      return (
                        <motion.button
                          key={m.id}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={boothState === 'active' || boothState === 'asking'}
                          onClick={() => {
                            setPracticeMode(m.id);
                            setTurncoatStance('FOR');
                            setReporterInterrupted(false);
                          }}
                          className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60 ${
                            isMode
                              ? 'text-[#B83214] dark:text-[#FF8A70]'
                              : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                          }`}
                        >
                          {isMode && (
                            <motion.span
                              layoutId="speakBoothModePill"
                              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                              className="absolute inset-0 rounded-xl bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border border-[#FF5A36]/45"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{m.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </LayoutGroup>

                {/* Live Mic vs Instant Demo Switch */}
                <LayoutGroup id="speak-booth-input-mode">
                  <div className="inline-flex items-center p-1 rounded-xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] self-start lg:self-auto">
                    {[
                      { id: 'live', label: 'Live Mic (30s)' },
                      { id: 'demo', label: 'Instant Demo (10s)' },
                    ].map((opt) => {
                      const active = inputMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={boothState === 'active' || boothState === 'asking'}
                          onClick={() => {
                            setInputMode(opt.id);
                            const dur = opt.id === 'demo' ? 10 : 30;
                            setTotalDuration(dur);
                            totalDurationRef.current = dur;
                            setSecondsLeft(dur);
                            secondsLeftRef.current = dur;
                          }}
                          className={`relative px-3 py-1.5 rounded-lg font-mono-data text-xs font-semibold transition-colors disabled:opacity-60 ${
                            active
                              ? 'text-white dark:text-[#F8FAFC]'
                              : 'text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="speakBoothInputPill"
                              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                              className="absolute inset-0 rounded-lg bg-[#0F172A] dark:bg-[#1E293B]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>

              {/* Bento Studio Split: Console (Left) + Transcript & X-Ray (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* LEFT CONSOLE */}
                <div className="lg:col-span-6 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  {/* Prompt / Persona Header */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                      <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#B83214] dark:text-[#FF8A70]">
                        {practiceMode === 'mockpress'
                          ? 'Mock Press Persona'
                          : `${activeTopic.category} Â· Prompt`}
                      </span>

                      <button
                        type="button"
                        disabled={boothState === 'active' || boothState === 'asking'}
                        onClick={() => resetBooth(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#FF5A36] disabled:opacity-50"
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                        <span>Swap Prompt</span>
                      </button>
                    </div>

                    <div className="pt-4 space-y-3">
                      {practiceMode === 'mockpress' ? (
                        <>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#1D4ED8] dark:text-[#7EA6FF] text-xs font-semibold">
                            Role: {activePersona.persona}
                          </div>
                          <p className="font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                            &ldquo;{activePersona.prompt}&rdquo;
                          </p>
                        </>
                      ) : (
                        <>
                          {loadedDebateTopic?.prompt && (
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border border-[#FF5A36]/35 text-[#B83214] dark:text-[#FF8A70] font-mono-data text-[11px] font-bold">
                              <span>
                                Loaded from Home Debate Poll
                                {loadedDebateTopic.stance
                                  ? ` Â· Stance: ${loadedDebateTopic.stance}`
                                  : ''}
                              </span>
                              <button
                                type="button"
                                aria-label="Dismiss loaded debate prompt"
                                onClick={() => {
                                  setLoadedDebateTopic(null);
                                  onDismissPendingTopic?.();
                                }}
                                className="hover:opacity-75"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                          <p className="font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                            &ldquo;{loadedDebateTopic?.prompt || activeTopic.prompt}&rdquo;
                          </p>
                        </>
                      )}

                      {/* Turncoat Dynamic Stance Indicator */}
                      {practiceMode === 'turncoat' && (
                        <motion.div
                          key={turncoatStance}
                          initial={{ scale: 0.96, opacity: 0.8 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 ${
                            turncoatStance === 'FOR'
                              ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981]/40 text-[#047857] dark:text-[#34D399]'
                              : 'bg-[#FFF2EE] dark:bg-[#FF5A36]/20 border-[#FF5A36]/50 text-[#B83214] dark:text-[#FF8A70]'
                          }`}
                        >
                          <span className="font-mono-data text-xs font-bold uppercase tracking-wider">
                            {turncoatStance === 'FOR'
                              ? 'Current Stance: FOR the Motion'
                              : 'SWITCH NOW: ARGUE AGAINST'}
                          </span>
                          <span className="font-mono-data text-[11px] font-semibold">
                            {turncoatStance === 'FOR' ? 'Flips halfway' : 'Stance Flipped'}
                          </span>
                        </motion.div>
                      )}

                      {/* Mock Press Reporter Interruption Card */}
                      <AnimatePresence>
                        {practiceMode === 'mockpress' && reporterInterrupted && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="rounded-2xl bg-[#FFF2EE] dark:bg-[#FF5A36]/20 border border-[#FF5A36]/45 p-3.5 text-xs sm:text-sm font-semibold text-[#B83214] dark:text-[#FF8A70]"
                          >
                            {activePersona.interruption}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Center Console: SVG Circular Countdown + 20-Bar Waveform */}
                  <div className="rounded-3xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 flex flex-col sm:flex-row items-center gap-6">
                    {/* Animated SVG Countdown Ring */}
                    <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                        <circle
                          cx="60"
                          cy="60"
                          r={ringRadius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="8"
                          className="text-[#E2E8F0] dark:text-[#262B38]"
                        />
                        <motion.circle
                          cx="60"
                          cy="60"
                          r={ringRadius}
                          fill="none"
                          stroke={
                            practiceMode === 'turncoat' && turncoatStance === 'FOR'
                              ? '#10B981'
                              : '#FF5A36'
                          }
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          animate={{ strokeDashoffset: ringOffset }}
                          transition={{ duration: 0.35, ease: 'linear' }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        {boothState === 'active' && (
                          <span className="inline-flex items-center gap-1 font-mono-data text-[10px] font-bold text-[#FF5A36] uppercase mb-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A36] animate-ping" />
                            <span>REC</span>
                          </span>
                        )}
                        <span className="font-mono-data text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          00:{String(secondsLeft).padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    {/* 20-Bar Reactive Audio Waveform + Pacing Sweet-Spot Gauge */}
                    <div className="flex-1 w-full space-y-4">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono-data text-[#475569] dark:text-[#94A3B8] mb-2">
                          <span className="flex items-center gap-1">
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>20-Band Voice Meter</span>
                          </span>
                          <span>{boothState === 'active' ? 'Live Signal' : 'Standby'}</span>
                        </div>
                        <div className="h-14 flex items-end justify-between gap-1 px-2 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08]">
                          {waveBars.map((level, idx) => (
                            <motion.span
                              key={idx}
                              animate={{ height: `${Math.max(14, level)}%` }}
                              transition={{ duration: 0.12 }}
                              style={{
                                backgroundColor:
                                  boothState === 'active'
                                    ? practiceMode === 'turncoat' && turncoatStance === 'FOR'
                                      ? '#10B981'
                                      : '#FF5A36'
                                    : '#E2E8F0',
                              }}
                              className="flex-1 rounded-full block"
                            />
                          ))}
                        </div>
                      </div>

                      {/* Live Pacing Sweet-Spot Gauge */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono-data mb-1.5">
                          <span className="text-[#475569] dark:text-[#94A3B8]">
                            Pace: <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{liveWpm} WPM</strong>
                          </span>
                          <span className="text-[#047857] dark:text-[#34D399] font-semibold">
                            Sweet Spot: 120â€“150
                          </span>
                        </div>
                        <div className="relative h-2.5 rounded-full bg-[#E2E8F0] dark:bg-[#262B38] overflow-visible">
                          {/* 120-150 WPM Emerald Zone (approx 63% to 79% of 190 WPM scale) */}
                          <div
                            style={{ left: '63%', width: '16%' }}
                            className="absolute top-0 bottom-0 bg-[#10B981]/60 rounded-full"
                          />
                          <motion.div
                            animate={{ left: `${pacePct}%` }}
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#0F172A] dark:bg-[#F8FAFC] border-2 border-white dark:border-[#0F1117]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mic Notice or Blocked Fallback */}
                  {micNote && (
                    <div className="rounded-2xl bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border border-[#F59E0B]/30 px-4 py-3 text-xs text-[#92400E] dark:text-[#FBBF24] flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{micNote}</span>
                    </div>
                  )}

                  {/* Console Controls */}
                  <div ref={boothActionRef} className="flex flex-wrap items-center gap-3">
                    {boothState === 'ready' || boothState === 'blocked' ? (
                      <>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={handleStartBooth}
                          className="group inline-flex items-center gap-2 px-5 py-3 rounded-2xl cta-coral-sheen bg-[#FF5A36] hover:bg-[#e84b28] text-[#0B0F1A] font-semibold text-sm transition-colors"
                        >
                          {inputMode === 'demo' ? (
                            <Play className="w-4 h-4" />
                          ) : (
                            <Mic className="w-4 h-4" />
                          )}
                          <span>
                            {inputMode === 'demo'
                              ? 'Run Instant 10s Demo'
                              : 'Start 30s Live Recording'}
                          </span>
                        </motion.button>

                        {boothState === 'blocked' && inputMode === 'live' && (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                              setInputMode('demo');
                              startDemoRound();
                            }}
                            className="px-4 py-3 rounded-2xl bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] font-semibold text-sm"
                          >
                            Switch to Instant Demo
                          </motion.button>
                        )}
                      </>
                    ) : boothState === 'asking' ? (
                      <span className="font-mono-data text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                        Requesting microphone access...
                      </span>
                    ) : boothState === 'active' ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => completeBoothRound(transcriptRef.current)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] font-semibold text-sm"
                      >
                        <Square className="w-4 h-4" />
                        <span>Finish Early &amp; Score</span>
                      </motion.button>
                    ) : (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => resetBooth(false)}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] font-semibold text-sm"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Record Again</span>
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* RIGHT PANEL: LIVE TRANSCRIPT & FILLER-WORD X-RAY SCORECARD */}
                <div className="lg:col-span-6 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    {boothState !== 'result' || !scorecard ? (
                      <motion.div
                        key="live-transcript-view"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col justify-between h-full space-y-5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                            <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                              Live Studio Transcript
                            </span>
                            <span className="font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                              {boothState === 'active' ? 'Capturing speech...' : 'Ready'}
                            </span>
                          </div>

                          <div className="mt-5 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 min-h-[240px]">
                            {inputMode === 'demo' ? (
                              (() => {
                                const targetWords = (DEMO_SCRIPT_CHUNKS[practiceMode] || DEMO_SCRIPT_CHUNKS.jam)
                                  .join(' ')
                                  .split(/\s+/)
                                  .filter(Boolean);
                                const normalize = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
                                const spokenWords = `${transcript} ${interimText}`.trim().split(/\s+/).filter(Boolean);
                                const checkedCount = Math.min(spokenWords.length, targetWords.length);
                                let correctCount = 0;

                                const spokenResults = spokenWords.map((sw, i) => {
                                  const expected = targetWords[i];
                                  if (!expected) {
                                    return { word: sw, expected: null, state: 'extra' };
                                  }
                                  const ok = normalize(sw) === normalize(expected);
                                  if (ok) correctCount += 1;
                                  return { word: sw, expected, state: ok ? 'correct' : 'wrong' };
                                });

                                const acc = checkedCount > 0 ? Math.round((correctCount / checkedCount) * 100) : 0;

                                return (
                                  <div className="space-y-4">
                                    {/* DISPLAY 1: Static script to read (never shifts while speaking) */}
                                    <div className="rounded-xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-3.5">
                                      <div className="flex items-center justify-between text-[11px] font-mono-data mb-1.5">
                                        <span className="uppercase tracking-wider font-semibold text-[#475569] dark:text-[#94A3B8]">
                                          1. Script to Read
                                        </span>
                                        <span className="text-[#64748B] dark:text-[#64748B]">
                                          {targetWords.length} words
                                        </span>
                                      </div>
                                      <p className="text-sm sm:text-base font-medium leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                                        {targetWords.join(' ')}
                                      </p>
                                    </div>

                                    {/* DISPLAY 2: Live spoken words checked against the script */}
                                    <div className="rounded-xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-3.5 min-h-[110px]">
                                      <div className="flex items-center justify-between text-[11px] font-mono-data mb-2">
                                        <span className="uppercase tracking-wider font-semibold text-[#475569] dark:text-[#94A3B8]">
                                          2. What You Spoke (Live Check)
                                        </span>
                                        <span
                                          className={
                                            checkedCount === 0
                                              ? 'text-[#64748B]'
                                              : acc >= 80
                                              ? 'text-[#047857] dark:text-[#34D399] font-bold'
                                              : 'text-[#DC2626] dark:text-[#F87171] font-bold'
                                          }
                                        >
                                          {checkedCount === 0
                                            ? 'Accuracy: --'
                                            : `Accuracy: ${acc}% (${correctCount}/${checkedCount})`}
                                        </span>
                                      </div>

                                      {spokenResults.length > 0 ? (
                                        <p className="text-sm sm:text-base leading-relaxed flex flex-wrap gap-x-1.5 gap-y-1.5">
                                          {spokenResults.map((item, idx) => (
                                            <span
                                              key={`${item.word}-${idx}`}
                                              className={
                                                item.state === 'correct'
                                                  ? 'text-[#047857] dark:text-[#34D399] font-semibold bg-[#10B981]/10 px-1.5 py-0.5 rounded'
                                                  : item.state === 'wrong'
                                                  ? 'text-[#DC2626] dark:text-[#F87171] font-semibold bg-[#EF4444]/15 px-1.5 py-0.5 rounded'
                                                  : 'text-[#475569] dark:text-[#94A3B8] bg-[#E2E8F0]/60 dark:bg-white/[0.08] px-1.5 py-0.5 rounded'
                                              }
                                              title={
                                                item.state === 'wrong'
                                                  ? `Expected: "${item.expected}"`
                                                  : item.state === 'extra'
                                                  ? 'Extra word'
                                                  : 'Correct'
                                              }
                                            >
                                              {item.word}
                                              {item.state === 'wrong' && item.expected && (
                                                <span className="ml-1 text-[11px] font-normal text-[#B91C1C] dark:text-[#FCA5A5]">
                                                  (expected: {item.expected})
                                                </span>
                                              )}
                                            </span>
                                          ))}
                                        </p>
                                      ) : (
                                        <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#94A3B8] italic">
                                          {boothState === 'active'
                                            ? 'Listening... start reading the script above.'
                                            : 'Click "Run Instant 10s Demo" and read the script above. Your spoken words will appear here checked in green/red.'}
                                        </p>
                                      )}
                                    </div>

                                    {micNote && (
                                      <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                        {micNote}
                                      </p>
                                    )}
                                  </div>
                                );
                              })()
                            ) : transcript || interimText ? (
                              <p className="text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">
                                {transcript}{' '}
                                <span className="text-[#475569] dark:text-[#94A3B8]">
                                  {interimText}
                                </span>
                              </p>
                            ) : (
                              <div className="h-full flex flex-col justify-center text-sm text-[#475569] dark:text-[#94A3B8] space-y-2">
                                <p className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                  How this session works:
                                </p>
                                <p>
                                  1. Choose <strong>JAM</strong>, <strong>Turncoat</strong>, or{' '}
                                  <strong>Mock Press</strong> on the left.
                                </p>
                                <p>
                                  2. Click <strong>Run Instant 10s Demo</strong> (or{' '}
                                  <strong>Live Mic</strong>) to see real-time waveforms, WPM pacing,
                                  and the post-speech Filler-Word X-Ray.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="rounded-2xl bg-[#EFF6FF] dark:bg-[#3B82F6]/15 border border-[#3B82F6]/25 px-4 py-3 text-xs text-[#1D4ED8] dark:text-[#7EA6FF]">
                          Completing any round awards <strong>+50 XP</strong>, lights up today&apos;s
                          Streak Arena tile, and marks your Daily Drill complete.
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="xray-scorecard-view"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-5"
                      >
                        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                          <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#34D399] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Filler-Word X-Ray Scorecard</span>
                          </span>
                          <div className="flex items-center gap-2.5">
                            <div className="inline-flex items-center gap-0.5" aria-label="Session star rating">
                              {[1, 2, 3, 4, 5].map((starIdx) => {
                                const filled = starIdx <= Math.max(1, Math.min(5, Math.round(scorecard.fluencyScore / 20)));
                                return (
                                  <motion.span
                                    key={starIdx}
                                    initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{
                                      type: 'spring',
                                      stiffness: 420,
                                      damping: 18,
                                      delay: starIdx * 0.08,
                                    }}
                                  >
                                    <Star
                                      className={`w-3.5 h-3.5 ${
                                        filled
                                          ? 'text-[#F59E0B] fill-[#F59E0B]'
                                          : 'text-[#64748B] opacity-35'
                                      }`}
                                    />
                                  </motion.span>
                                );
                              })}
                            </div>
                            <span className="font-mono-data text-xs font-bold text-[#FF5A36]">
                              +50 XP Earned
                            </span>
                          </div>
                        </div>

                        {/* 4 Animated Score Meters */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            {
                              label: 'Fluency',
                              val: `${scorecard.fluencyScore}/100`,
                              pct: scorecard.fluencyScore,
                              color: '#10B981',
                            },
                            {
                              label: 'Pace',
                              val: `${scorecard.wpm} WPM`,
                              pct: Math.min(100, Math.round((scorecard.wpm / 160) * 100)),
                              color: '#3B82F6',
                            },
                            {
                              label: 'Confidence',
                              val: `${scorecard.confidenceRating}%`,
                              pct: scorecard.confidenceRating,
                              color: '#F59E0B',
                            },
                            {
                              label: 'Fillers',
                              val: `${scorecard.totalFillers}`,
                              pct: Math.max(12, 100 - scorecard.totalFillers * 15),
                              color: '#FF5A36',
                            },
                          ].map((m) => (
                            <div
                              key={m.label}
                              className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-3.5"
                            >
                              <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                                {m.label}
                              </div>
                              <div className="font-mono-data text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                                {m.val}
                              </div>
                              <div className="h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#262B38] overflow-hidden mt-2">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${m.pct}%` }}
                                  transition={{ duration: 0.5, ease: 'easeOut' }}
                                  style={{ backgroundColor: m.color }}
                                  className="h-full"
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Interactive Transcript X-Ray */}
                        <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                              Interactive Transcript X-Ray (Click Coral Fillers)
                            </span>
                          </div>
                          <TranscriptXRay
                            text={transcript}
                            selectedWord={selectedFillerTip}
                            onSelectWord={setSelectedFillerTip}
                          />

                          {selectedFillerTip && FILLER_TIPS[selectedFillerTip] && (
                            <div className="rounded-xl bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border border-[#FF5A36]/30 px-3.5 py-2.5 text-xs text-[#B83214] dark:text-[#FF8A70]">
                              <strong className="font-mono-data uppercase">
                                Coaching Tip (&ldquo;{selectedFillerTip}&rdquo;):
                              </strong>{' '}
                              {FILLER_TIPS[selectedFillerTip]}
                            </div>
                          )}
                        </div>

                        {/* 3 Post-Speech Actions */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => resetBooth(true)}
                            className="px-4 py-2.5 rounded-xl bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] text-xs font-semibold"
                          >
                            Try Another Topic
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={handleCopySpeakerCard}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold"
                          >
                            {copiedCard ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Share2 className="w-3.5 h-3.5" />
                                <span>Copy Shareable Speaker Card</span>
                              </>
                            )}
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleSubTabSwitch('matches')}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border border-[#FF5A36]/30 text-[#B83214] dark:text-[#FF8A70] text-xs font-semibold"
                          >
                            <span>Match a Fluency Circle</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
                </div>
              </ToolShell>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 2: STREAK ARENA (THE SPEAKING GYM)                         */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'streak' && (
            <motion.section
              id="streak-arena-panel"
              key="zone-streak"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              <ToolShell
                toolCode="MISSION 02"
                title="Streak Arena & 60s Pre-Stage Warmup"
                description="Inspect your 28-day heatmap, run the Box Breathing + Tongue Twister warmup, and track campus chapters."
                Icon={Flame}
                pillar="amber"
                xpReward={15}
                completed={studio.streak > 0}
                difficulty={1}
                timeEstimate="60s"
              >
                <div className="space-y-6">
              {/* Top Asymmetric Bento: 28-Day Heatmap (Left) + 60s Warmup (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* 28-Day Interactive Speaking Heatmap */}
                <div className="lg:col-span-7 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <div>
                        <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#B83214] dark:text-[#FF8A70]">
                          28-Day Speaking Heatmap
                        </span>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                          Consistency beats talent on every stage.
                        </h2>
                      </div>
                      <span className="font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                        Click any tile to inspect
                      </span>
                    </div>

                    <div className="grid grid-cols-7 gap-2.5">
                      {heatmapTiles.map((tile) => {
                        const isSelected = selectedTile?.id === tile.id;
                        const levelClasses =
                          tile.level === 0
                            ? 'bg-[#F1F5F9] dark:bg-[#0F1117] border-[#E2E8F0] dark:border-white/[0.08]'
                            : tile.level === 1
                              ? 'bg-[#FFD4CA] dark:bg-[#FF5A36]/30 border-[#FF5A36]/30'
                              : tile.level === 2
                                ? 'bg-[#FF8A70] dark:bg-[#FF5A36]/65 border-[#FF5A36]/50'
                                : 'bg-[#FF5A36] border-[#FF5A36]';

                        return (
                          <motion.button
                            key={tile.id}
                            type="button"
                            whileTap={{ scale: 0.92 }}
                            onClick={() => setSelectedTileId(tile.id)}
                            aria-label={`${tile.dateLabel}: ${
                              tile.mode ? `${tile.mode}, ${tile.wpm} WPM` : 'Rest day'
                            }`}
                            className={`relative h-10 sm:h-11 rounded-xl border transition-all flex items-center justify-center ${levelClasses} ${
                              isSelected ? 'ring-2 ring-[#0F172A] dark:ring-[#F8FAFC]' : ''
                            }`}
                          >
                            {tile.isToday && (
                              <span
                                className={`font-mono-data text-[9px] font-bold uppercase ${
                                  tile.level > 0 ? 'text-white' : 'text-[#0F172A] dark:text-[#F8FAFC]'
                                }`}
                              >
                                Today
                              </span>
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Detail Strip */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedTile?.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-6 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 text-xs sm:text-sm">
                        <span className="font-mono-data font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {selectedTile?.dateLabel}
                        </span>
                        <span className="text-[#E2E8F0] dark:text-[#374054]">|</span>
                        {selectedTile?.mode ? (
                          <span className="text-[#475569] dark:text-[#94A3B8]">
                            Mode:{' '}
                            <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                              {selectedTile.mode}
                            </strong>{' '}
                            &bull; Pace:{' '}
                            <strong className="font-mono-data text-[#0F172A] dark:text-[#F8FAFC]">
                              {selectedTile.wpm} WPM
                            </strong>
                          </span>
                        ) : (
                          <span className="text-[#475569] dark:text-[#94A3B8]">
                            {selectedTile?.isToday
                              ? 'Complete 1 Speak Booth round to light up Today.'
                              : 'Rest day logged.'}
                          </span>
                        )}
                      </div>

                      {selectedTile?.isToday && !studio.dailyDrillDone && (
                        <button
                          type="button"
                          onClick={() => handleSubTabSwitch('booth')}
                          className="font-mono-data text-xs font-bold text-[#FF5A36] hover:underline"
                        >
                          Practice Now &rarr;
                        </button>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* 60-Second Pre-Stage Warmup Widget (2 Mini-Tabs) */}
                <div className="lg:col-span-5 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                        60s Pre-Stage Warmup
                      </span>
                      <div className="inline-flex p-1 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08]">
                        {[
                          { id: 'breathing', label: 'Box Breathing', Icon: Wind },
                          { id: 'twister', label: 'Tongue Twister', Icon: MessageSquare },
                        ].map((wt) => {
                          const active = warmupTab === wt.id;
                          return (
                            <button
                              key={wt.id}
                              type="button"
                              onClick={() => {
                                if (wt.id !== 'breathing') setBreathingActive(false);
                                setWarmupTab(wt.id);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                                active
                                  ? 'bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A]'
                                  : 'text-[#475569] dark:text-[#94A3B8]'
                              }`}
                            >
                              {wt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      {warmupTab === 'breathing' ? (
                        <motion.div
                          key="wu-breathing"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="py-4 flex flex-col items-center text-center"
                        >
                          <div className="relative w-40 h-40 flex items-center justify-center my-2">
                            <motion.div
                              animate={{
                                scale: breathingActive ? breathScale : 1,
                              }}
                              transition={{ duration: 0.9, ease: 'easeInOut' }}
                              className="w-28 h-28 rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/20 border-2 border-[#3B82F6] flex flex-col items-center justify-center"
                            >
                              <span className="font-display font-bold text-sm text-[#1D4ED8] dark:text-[#7EA6FF]">
                                {breathingActive ? breathPhaseLabels[breathPhaseIndex] : 'Ready'}
                              </span>
                              <span className="font-mono-data text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                {breathingActive ? `${breathPhaseSeconds}s` : '4-4-4-4'}
                              </span>
                            </motion.div>
                          </div>

                          <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2">
                            Inhale 4s &rarr; Hold 4s &rarr; Exhale 4s &rarr; Hold 4s
                          </p>

                          <div className="mt-4 flex items-center gap-2.5">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => setBreathingActive((a) => !a)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A] text-xs font-semibold"
                            >
                              {breathingActive ? (
                                <>
                                  <Pause className="w-3.5 h-3.5" />
                                  <span>Pause</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5" />
                                  <span>Start Breathing</span>
                                </>
                              )}
                            </motion.button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="wu-twister"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="py-4 space-y-4"
                        >
                          <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 min-h-[140px] flex flex-col justify-center">
                            <span className="font-mono-data text-[11px] font-bold uppercase text-[#1D4ED8] dark:text-[#7EA6FF]">
                              {TONGUE_TWISTERS[twisterIdx].focus}
                            </span>
                            <p className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-2 leading-snug">
                              &ldquo;{TONGUE_TWISTERS[twisterIdx].text}&rdquo;
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() =>
                                setTwisterIdx((i) => (i + 1) % TONGUE_TWISTERS.length)
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                            >
                              <Shuffle className="w-3.5 h-3.5" />
                              <span>Next Drill</span>
                            </motion.button>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={(e) => {
                                if (!warmedUpToday) {
                                  setWarmedUpToday(true);
                                  triggerXp(15, e);
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                                warmedUpToday
                                  ? 'bg-[#ECFDF5] dark:bg-[#10B981]/20 border border-[#10B981]/35 text-[#047857] dark:text-[#34D399]'
                                  : 'bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A]'
                              }`}
                            >
                              <Zap className="w-3.5 h-3.5" />
                              <span>
                                {warmedUpToday ? 'Warmed Up' : 'Mark Warmed Up (+15 XP)'}
                              </span>
                            </motion.button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Campus Chapter Clash Leaderboard */}
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                  <div>
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                      Campus Chapter Clash
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                      Weekly Speaking Consistency Leaderboard
                    </h2>
                  </div>

                  <LayoutGroup id="leaderboard-scope">
                    <div className="inline-flex p-1 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08]">
                      {[
                        { id: 'all', label: 'All India Chapters' },
                        { id: 'campus', label: 'My Campus' },
                      ].map((opt) => {
                        const active = leaderboardScope === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setLeaderboardScope(opt.id)}
                            className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                              active
                                ? 'text-[#0F172A] dark:text-[#F8FAFC]'
                                : 'text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="leaderboardFilterPill"
                                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                className="absolute inset-0 rounded-lg bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                </div>

                <div className="divide-y divide-[#E2E8F0] dark:divide-white/[0.09]">
                  {leaderboardRows.map((row) => (
                    <div
                      key={row.rank + row.name}
                      className={`py-4 flex flex-wrap items-center justify-between gap-4 px-2 rounded-xl ${
                        row.isMine ? 'bg-[#FFF2EE]/60 dark:bg-[#FF5A36]/10' : ''
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="font-mono-data text-sm font-bold text-[#475569] dark:text-[#94A3B8] w-7">
                          {row.rank}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC] truncate">
                            {row.name}
                          </div>
                          <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
                            {row.city}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                        <span className="inline-flex items-center gap-1 font-mono-data text-xs font-bold text-[#92400E] dark:text-[#FBBF24]">
                          <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span>{row.streak}d</span>
                        </span>
                        <span className="font-mono-data text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] w-20 text-right">
                          {row.isMine && leaderboardScope === 'campus' ? studio.xp : row.xp} XP
                        </span>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => handleSubTabSwitch('booth')}
                          className="px-3 py-1.5 rounded-lg bg-[#0F172A] dark:bg-[#1E293B] border border-transparent dark:border-white/15 text-white dark:text-[#F8FAFC] text-xs font-semibold"
                        >
                          Log Practice Now
                        </motion.button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
                </div>
              </ToolShell>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 3: CIRCLE MATCHES (VISUAL POD FINDER)                      */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'matches' && (
            <motion.section
              id="circle-matches-panel"
              key="zone-matches"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              <ToolShell
                toolCode="MISSION 03"
                title="Circle Matches â€” Visual Pod Finder"
                description="Tune your stage comfort level and focus track to join a weekend speaking pod."
                Icon={Users}
                pillar="coral"
                xpReward={15}
                completed={studio.reservedPodIds.length > 0}
                difficulty={1}
                timeEstimate="30s"
                featureId="circle-matches"
              >
              <div className="space-y-6">
              {/* Interactive Matcher Controls */}
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#B83214] dark:text-[#FF8A70]">
                      Visual Pod Finder
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                      Match into a live weekend circle in seconds.
                    </h2>
                  </div>
                  <span className="font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                    {matchedPods.length} live pods sorted by match %
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                  {/* Stage Comfort Level Slider (1 to 5) */}
                  <div className="lg:col-span-4 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="comfort-slider"
                        className="font-mono-data text-xs font-bold uppercase text-[#0F172A] dark:text-[#F8FAFC]"
                      >
                        Stage Comfort Level
                      </label>
                      <span className="font-mono-data text-xs font-bold text-[#FF5A36]">
                        {comfortLevel} / 5
                      </span>
                    </div>
                    <input
                      id="comfort-slider"
                      type="range"
                      min={1}
                      max={5}
                      step={1}
                      value={comfortLevel}
                      onChange={(e) => setComfortLevel(Number(e.target.value))}
                      className="w-full accent-[#FF5A36] cursor-pointer"
                    />
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={comfortLevel}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border border-[#FF5A36]/30 text-[#B83214] dark:text-[#FF8A70] font-mono-data text-xs font-semibold"
                      >
                        {COMFORT_LEVELS[comfortLevel]}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Primary Goal Chips */}
                  <div className="lg:col-span-5 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-2.5">
                    <div className="font-mono-data text-xs font-bold uppercase text-[#0F172A] dark:text-[#F8FAFC]">
                      Primary Goals
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {MATCH_GOALS.map((g) => {
                        const active = selectedGoals.includes(g);
                        return (
                          <motion.button
                            key={g}
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => toggleGoal(g)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                              active
                                ? 'bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] border-transparent'
                                : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {g}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Preferred Slot Pills */}
                  <div className="lg:col-span-3 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-2.5">
                    <div className="font-mono-data text-xs font-bold uppercase text-[#0F172A] dark:text-[#F8FAFC]">
                      Preferred Slot
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {MATCH_SLOTS.map((sl) => {
                        const active = selectedSlot === sl;
                        return (
                          <button
                            key={sl}
                            type="button"
                            onClick={() => setSelectedSlot(sl)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                              active
                                ? 'bg-[#FF5A36] text-[#0B0F1A] border-[#FF5A36]'
                                : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {sl}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Reflowing Matched Pod Cards */}
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <AnimatePresence mode="popLayout">
                  {matchedPods.map((pod) => {
                    const isReserved = studio.reservedPodIds.includes(pod.id);
                    const seatsTaken = pod.filledSeats + (isReserved ? 1 : 0);
                    const seatPct = Math.min(100, Math.round((seatsTaken / pod.totalSeats) * 100));

                    return (
                      <motion.article
                        key={pod.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.22 }}
                        className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span
                              className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${
                                VIBE_CLASSES[pod.vibeTone]
                              }`}
                            >
                              {pod.vibe}
                            </span>
                            <span className="font-mono-data text-xs font-bold text-[#047857] dark:text-[#34D399]">
                              {pod.matchPct}% Match
                            </span>
                          </div>

                          <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                            {pod.title}
                          </h3>
                          <p className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mt-1">
                            {pod.host}
                          </p>
                          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-2.5 leading-relaxed">
                            {pod.summary}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08] space-y-3.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                              <Clock className="w-3.5 h-3.5 text-[#FF5A36]" />
                              <span>{pod.slot}</span>
                            </span>
                            <span className="font-mono-data font-bold text-[#475569] dark:text-[#94A3B8]">
                              {seatsTaken} / {pod.totalSeats} seats filled
                            </span>
                          </div>

                          <div className="h-2 rounded-full bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden">
                            <motion.div
                              animate={{ width: `${seatPct}%` }}
                              transition={{ type: 'spring', stiffness: 240, damping: 26 }}
                              className={`h-full ${isReserved ? 'bg-[#10B981]' : 'bg-[#FF5A36]'}`}
                            />
                          </div>

                          {isReserved ? (
                            <div className="flex items-center gap-2">
                              <span className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#ECFDF5] dark:bg-[#10B981]/20 border border-[#10B981]/35 text-[#047857] dark:text-[#34D399] text-xs font-bold">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Seat Reserved</span>
                              </span>
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() => handleCopyInvite(pod)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold"
                              >
                                {copiedInviteId === pod.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy Session Invite</span>
                                  </>
                                )}
                              </motion.button>
                            </div>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={(e) => handleReservePod(pod.id, e)}
                              className="w-full py-2.5 rounded-xl cta-coral-sheen bg-[#FF5A36] hover:bg-[#e84b28] text-[#0B0F1A] text-xs sm:text-sm font-semibold transition-colors"
                            >
                              Reserve My Seat
                            </motion.button>
                          )}
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
              </div>
              </ToolShell>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}



