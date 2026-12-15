import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Users,
  Mic,
  Briefcase,
  Rocket,
  HeartHandshake,
  Globe,
  Clock,
  MapPin,
  Plus,
  Check,
  CheckCircle2,
  X,
  Copy,
  Award,
  Sparkles,
  Bell,
  BellRing,
  ThumbsUp,
  Zap,
  Bookmark,
  ArrowRight,
  Lock,
  MessageSquare,
  Compass,
  Play,
  Sun,
  Moon,
} from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';
import Modal from '../components/ui/Modal';
import HiddenSpark from '../components/HiddenSpark';
import StatTile from '../components/ui/StatTile';
import { GoalNudgeTag } from '../context/StagePassContext';

// === DEVELOPER 2 WORKSPACE ===
// Community & Events Hub: Build Your InteractUp Stack (Personal Club Pass), Event Gallery Breakdown Mode +
// Mock Press Cross-Exam, New Delhi 3-Day Immersion Sprint Explorer, and Global Timezone Announcement Pulse.

// ---------------------------------------------------------------------------
// 1. PERSISTENCE, BADGES & DESIGN TOKENS
// ---------------------------------------------------------------------------
const COMMUNITY_STORAGE_KEY = 'interactup-community-hub-v1';

const COMMUNITY_BADGES = [
  { id: 'Stack Builder', label: 'Stack Builder' },
  { id: 'Press Ready', label: 'Press Ready' },
  { id: 'Global Regular', label: 'Global Regular' },
];

const PILLAR_STYLES = {
  speaking: {
    label: 'Speaking & Stage',
    accent: '#FF5A36',
    badgeClass: 'bg-[#FFF2EE] dark:bg-[#FF5A36]/15 border-[#FF5A36]/30 text-[#B83214] dark:text-[#FF8A70]',
    leftBorder: 'border-l-4 border-l-[#FF5A36]',
    Icon: Mic,
  },
  hardSkills: {
    label: 'Career & Hard Skills',
    accent: '#3B82F6',
    badgeClass: 'bg-[#EFF6FF] dark:bg-[#3B82F6]/15 border-[#3B82F6]/30 text-[#1D4ED8] dark:text-[#7EA6FF]',
    leftBorder: 'border-l-4 border-l-[#3B82F6]',
    Icon: Briefcase,
  },
  ventures: {
    label: 'Startups & Projects',
    accent: '#10B981',
    badgeClass: 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981]/30 text-[#047857] dark:text-[#34D399]',
    leftBorder: 'border-l-4 border-l-[#10B981]',
    Icon: Rocket,
  },
  wellness: {
    label: 'Wellness & Global',
    accent: '#F59E0B',
    badgeClass: 'bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#92400E] dark:text-[#FBBF24]',
    leftBorder: 'border-l-4 border-l-[#F59E0B]',
    Icon: HeartHandshake,
  },
};

function loadCommunityState() {
  try {
    const raw = localStorage.getItem(COMMUNITY_STORAGE_KEY);
    if (!raw) {
      return {
        xp: 0,
        badges: [],
        stackIds: [],
        stackLocked: false,
        savedRsvpIds: [],
        userReactions: {},
      };
    }
    const p = JSON.parse(raw);
    return {
      xp: Number(p.xp) || 0,
      badges: Array.isArray(p.badges) ? p.badges : [],
      stackIds: Array.isArray(p.stackIds) ? p.stackIds.slice(0, 3) : [],
      stackLocked: Boolean(p.stackLocked),
      savedRsvpIds: Array.isArray(p.savedRsvpIds) ? p.savedRsvpIds : [],
      userReactions: p.userReactions && typeof p.userReactions === 'object' ? p.userReactions : {},
    };
  } catch {
    return {
      xp: 0,
      badges: [],
      stackIds: [],
      stackLocked: false,
      savedRsvpIds: [],
      userReactions: {},
    };
  }
}

// ---------------------------------------------------------------------------
// 2. DATA SETS (SELF-CONTAINED FALLBACKS)
// ---------------------------------------------------------------------------
const STACK_CATEGORIES = [
  { id: 'all', label: 'All (13)' },
  { id: 'speaking', label: 'Speaking & Stage' },
  { id: 'hardSkills', label: 'Career & Hard Skills' },
  { id: 'ventures', label: 'Startups & Projects' },
  { id: 'wellness', label: 'Wellness & Global' },
];

const INITIATIVES_13 = [
  {
    id: 'init-01',
    num: '01',
    name: 'Weekly Fluency Batches',
    category: 'speaking',
    desc: 'Small-group confidence coaching paced for beginners to drop hesitation.',
    minsPerWeek: 45,
    timeLabel: '45 min/wk',
  },
  {
    id: 'init-02',
    num: '02',
    name: 'Impromptu Debate & JAM 2.0 League',
    category: 'speaking',
    desc: '2-minute rapid speaking battles with live structured rebuttals.',
    minsPerWeek: 60,
    timeLabel: '60 min/wk',
  },
  {
    id: 'init-03',
    num: '03',
    name: 'Mock Press Arena',
    category: 'speaking',
    desc: 'Roleplay cross-examination and crisis communication under live heat.',
    minsPerWeek: 60,
    timeLabel: '60 min/wk',
  },
  {
    id: 'init-04',
    num: '04',
    name: 'InteractUp Theatre Group',
    category: 'speaking',
    desc: 'Voice modulation, breath posture, and stage craft drills.',
    minsPerWeek: 60,
    timeLabel: '60 min/wk',
  },
  {
    id: 'init-05',
    num: '05',
    name: 'Connect Circle',
    category: 'wellness',
    desc: 'Peer wellness, honest storytelling, and zero-judgment friendships.',
    minsPerWeek: 45,
    timeLabel: '45 min/wk',
  },
  {
    id: 'init-06',
    num: '06',
    name: 'Mind Nutrients',
    category: 'hardSkills',
    desc: 'Invite-only hard skills briefings on Finance, AI, and Strategy.',
    minsPerWeek: 60,
    timeLabel: '60 min/wk',
  },
  {
    id: 'init-07',
    num: '07',
    name: 'Pan-India Live Projects Squad',
    category: 'ventures',
    desc: 'Corporate mystery, stock, and fixed-asset audits across 45+ cities.',
    minsPerWeek: 120,
    timeLabel: '2 hrs/wk',
  },
  {
    id: 'init-08',
    num: '08',
    name: 'Start-Up Group',
    category: 'ventures',
    desc: 'Founder pitch nights, co-founder discovery, and early-stage venture prep.',
    minsPerWeek: 60,
    timeLabel: '60 min/wk',
  },
  {
    id: 'init-09',
    num: '09',
    name: 'Blueprint Syndicate',
    category: 'ventures',
    desc: 'Raw idea teardowns and prototype testing with candid operators.',
    minsPerWeek: 60,
    timeLabel: '60 min/wk',
  },
  {
    id: 'init-10',
    num: '10',
    name: 'LinkedIn & Personal Branding Lab',
    category: 'hardSkills',
    desc: 'Portfolio positioning, crisp writing critiques, and authentic outreach.',
    minsPerWeek: 45,
    timeLabel: '45 min/wk',
  },
  {
    id: 'init-11',
    num: '11',
    name: 'Domain Circles',
    category: 'hardSkills',
    desc: 'Engineering, Finance, Law, and Management peer learning tracks.',
    minsPerWeek: 45,
    timeLabel: '45 min/wk',
  },
  {
    id: 'init-12',
    num: '12',
    name: 'Campus Leadership & Chapters',
    category: 'wellness',
    desc: 'Student ambassador & college chapter leads running local showcases.',
    minsPerWeek: 90,
    timeLabel: '1.5 hrs/wk',
  },
  {
    id: 'init-13',
    num: '13',
    name: 'InteractUp International',
    category: 'wellness',
    desc: 'Monthly global student & founder roundtables across timezones.',
    minsPerWeek: 60,
    timeLabel: '60 min/wk',
  },
];

function computeArchetype(selectedClubs) {
  if (selectedClubs.length === 0) return 'Pick up to 3 wings to unlock your pass';
  const cats = new Set(selectedClubs.map((c) => c.category));
  if (cats.has('speaking') && cats.has('hardSkills')) return 'Stage & Strategy Builder';
  if (cats.has('speaking') && cats.has('ventures')) return 'Founder & Pitch Orator';
  if (cats.has('ventures') && cats.has('wellness')) return 'Global Venture Explorer';
  if (cats.has('speaking') && cats.size === 1) return 'Fearless Stage Orator';
  if (cats.has('ventures') && cats.size === 1) return 'Pan-India Execution Builder';
  if (cats.has('hardSkills') && cats.size === 1) return 'Applied Strategy Analyst';
  return 'Multi-Track Community Catalyst';
}

const GALLERY_FILTER_PILLS = [
  'All Showcases',
  'Mock Press',
  'Debates & JAM',
  'Leader & InspireTalks',
];

const SHOWCASE_ITEMS = [
  {
    id: 'sc-samay',
    category: 'Mock Press',
    pillar: 'speaking',
    duration: '14:20',
    city: 'New Delhi Chapter · 180 Live',
    title: 'Mock Press: Samay Raina Simulation',
    subtitle: 'Crisis humor & rapid wit under audience laughter',
    featured: true,
    chapters: [
      { time: '00:45', title: 'Deflecting a Trap Question', insight: 'Speaker held a deliberate 2-second silence while the room laughed, preventing a rushed defensive slip.' },
      { time: '02:10', title: 'Strategic Pause & Tone Drop', insight: 'Shifted vocal pitch down by half a register to separate comedic intent from public accountability.' },
      { time: '04:05', title: 'Turning the Crowd', insight: 'Owned the mistake in one crisp sentence and redirected reporters to concrete corrective dates.' },
    ],
    takeaways: [
      'Never talk over room laughter—a calm 2-second pause signals total stage control.',
      'Separate personal intent from public impact in one clean sentence before answering follow-ups.',
      'Anchor accountability with exact dates rather than vague apologies.',
    ],
    baseReactions: { insightful: 42, bold: 68, mustWatch: 51 },
    crossExam: {
      question: '"Your joke clipped out of context has 2M views—why didn’t your team pull the segment before upload?"',
      styles: [
        {
          id: 'humor',
          label: 'Use Self-Deprecating Humor',
          feedback: 'High-risk, high-reward: works only if you follow the laugh within 5 seconds with genuine accountability—otherwise press rooms read it as dodging.',
        },
        {
          id: 'data',
          label: 'Pivot to Hard Data',
          feedback: 'Grounding: citing exact review timestamps and post-show edit protocols shifts the room from outrage to operational facts.',
        },
        {
          id: 'reframe',
          label: 'Stay Calm & Reframe',
          feedback: 'Gold standard for crisis rooms: acknowledge why the clip hurt, own the oversight plainly, and state the exact rule change going forward.',
        },
      ],
    },
  },
  {
    id: 'sc-rahul',
    category: 'Mock Press',
    pillar: 'hardSkills',
    duration: '18:05',
    city: 'National Hub · 240 Live',
    title: 'Mock Press: Rahul Gandhi Simulation',
    subtitle: 'Policy defense & composure under cross-examination',
    featured: false,
    chapters: [
      { time: '01:15', title: 'Breaking a Binary Trap', insight: 'Refused a loaded yes/no premise by naming the two underlying policy trade-offs calmly.' },
      { time: '03:40', title: 'Steady Pace Under Interruptions', insight: 'Kept speaking cadence at ~128 WPM even as three reporters pressed simultaneously.' },
      { time: '06:20', title: 'Data-Anchored Rebuttal', insight: 'Closed with two verifiable regional figures instead of emotional counter-attacks.' },
    ],
    takeaways: [
      'Redirect loaded yes/no questions back to measurable ground data inside 15 seconds.',
      'Hold steady eye contact and even vocal pace when the press floor interrupts.',
      'Naming counter-arguments openly builds credibility faster than sweeping denials.',
    ],
    baseReactions: { insightful: 57, bold: 39, mustWatch: 44 },
    crossExam: {
      question: '"State in one word yes or no—will your policy rollout increase short-term campus costs?"',
      styles: [
        {
          id: 'humor',
          label: 'Use Self-Deprecating Humor',
          feedback: 'Lightens a tense press room briefly, though policy panels still demand a direct budget number immediately after.',
        },
        {
          id: 'data',
          label: 'Pivot to Hard Data',
          feedback: 'Strong move: breaking down first-quarter capex versus 3-year student savings answers the economics without falling into a one-word trap.',
        },
        {
          id: 'reframe',
          label: 'Stay Calm & Reframe',
          feedback: 'Effective composure: state "Short-term yes, net-cost over 12 months no—here is why" so you satisfy directness while framing context.',
        },
      ],
    },
  },
  {
    id: 'sc-jam',
    category: 'Debates & JAM',
    pillar: 'speaking',
    duration: '11:40',
    city: '45+ Campuses · 420 Speakers',
    title: 'JAM 2.0 National Speaking Clash',
    subtitle: '60-second zero-hesitation elimination finals',
    featured: false,
    chapters: [
      { time: '00:08', title: 'Headline-First Opening', insight: 'Winner stated the core thesis in the first 7 seconds instead of burning time on greetings.' },
      { time: '00:34', title: 'Zero-Filler Transition', insight: 'Swapped "basically" resets for clean 1-beat breath pauses between two examples.' },
      { time: '00:56', title: 'Buzzer Landing', insight: 'Closed cleanly on a full final sentence two seconds before the clock hit zero.' },
    ],
    takeaways: [
      'Open with your conclusion in the first 8 seconds; skip generic greetings.',
      'Replace filler resets with crisp half-second breath pauses.',
      'Land on a complete closing line before the 60s buzzer sounds.',
    ],
    baseReactions: { insightful: 61, bold: 53, mustWatch: 72 },
    crossExam: {
      question: '"Judge Interjection: You have 15 seconds left—give one real Indian city example that proves your claim."',
      styles: [
        {
          id: 'humor',
          label: 'Use Self-Deprecating Humor',
          feedback: 'Risky with only 15 seconds on a JAM clock—jokes eat precious seconds needed for concrete proof.',
        },
        {
          id: 'data',
          label: 'Pivot to Hard Data',
          feedback: 'Best JAM clinch: citing a concrete city retail or campus observation immediately locks in judge points.',
        },
        {
          id: 'reframe',
          label: 'Stay Calm & Reframe',
          feedback: 'Smooth recovery: summarizing the core principle with one quick everyday analogy keeps coherence intact.',
        },
      ],
    },
  },
  {
    id: 'sc-volvo',
    category: 'Leader & InspireTalks',
    pillar: 'wellness',
    duration: '36:15',
    city: 'Bengaluru + Pan-India Stream',
    title: 'Leader Talk: HR Lead, Volvo India',
    subtitle: 'Campus hiring & executive presence in the first 90 seconds',
    featured: false,
    chapters: [
      { time: '04:10', title: 'What Panels Notice First', insight: 'Clarity of structure beats memorized jargon inside the opening 90 seconds.' },
      { time: '14:30', title: 'Cross-Stream Adaptability', insight: 'Explained why audited campus projects signal grit faster than narrow textbook scores.' },
      { time: '28:45', title: 'The Closing Question', insight: 'How one sharp candidate question at the end changed an entire panel decision.' },
    ],
    takeaways: [
      'Use Context -> Action -> Measurable Result instead of buzzword-heavy answers.',
      'Document real field work across streams to prove operational adaptability.',
      'Always prepare one thoughtful, role-specific closing question for your panel.',
    ],
    baseReactions: { insightful: 84, bold: 27, mustWatch: 66 },
  },
  {
    id: 'sc-agam',
    category: 'Leader & InspireTalks',
    pillar: 'ventures',
    duration: '42:10',
    city: 'Flagship Broadcast',
    title: 'InspireTalk: Agam Agarwal',
    subtitle: 'Zero-to-one student leadership & community distribution',
    featured: false,
    chapters: [
      { time: '05:20', title: 'First 50 Conversations', insight: 'Why unscalable 1-on-1 student outreach outperforms automated mass DMs.' },
      { time: '19:45', title: 'Playbook Handoff', insight: 'Documenting repeatable formats after event #3 so campus leads run chapters autonomously.' },
      { time: '33:10', title: 'Weekend Retention Metric', insight: 'Measuring true community trust by who returns on weekend #2.' },
    ],
    takeaways: [
      'Build initial community trust through 50 real conversations before automating.',
      'Turn early experiments into lightweight chapter playbooks.',
      'Track repeat weekend participation rather than one-day sign-up spikes.',
    ],
    baseReactions: { insightful: 73, bold: 46, mustWatch: 59 },
  },
  {
    id: 'sc-connect',
    category: 'Leader & InspireTalks',
    pillar: 'wellness',
    duration: '29:50',
    city: 'Sunday Open Circle',
    title: 'Connect Circle Live: Open Mic & Wellness Night',
    subtitle: 'Vulnerability, honest storytelling & peer warmth',
    featured: false,
    chapters: [
      { time: '03:15', title: 'Setting Safe Room Norms', insight: 'Zero unsolicited advice during the first 3-minute story share.' },
      { time: '12:50', title: 'Handling Relocation Loneliness', insight: 'How freshers and first-year analysts built city accountability buddies.' },
      { time: '24:00', title: 'Takeaway Check-Out', insight: 'Each participant named one small offline habit for the coming Monday.' },
    ],
    takeaways: [
      'Active listening without rushing to fix someone’s problem builds genuine trust.',
      'Naming exam or career burnout openly reduces isolation across campuses.',
      'Small Sunday peer commitments keep weekly momentum sustainable.',
    ],
    baseReactions: { insightful: 69, bold: 41, mustWatch: 54 },
  },
];

const DELEGATE_PERKS = {
  individual: [
    'Solo Accommodation Guidance',
    'Inter-City Peer Cohort Matching',
    'Official Immersion Certificate',
  ],
  college: [
    'Faculty Coordinator Pass',
    'Official Campus MOU Integration',
    'Dedicated Brand Case Sprint',
  ],
};

const IMMERSION_DAYS = [
  {
    id: 'day-1',
    shortLabel: 'Day 01',
    title: 'Day 01 · Pedagogy & Voice Labs',
    theme: 'Experiential Pedagogy & Structured Persuasion',
    blocks: [
      {
        slot: 'Morning Session',
        heading: 'Experiential Pedagogy Studio',
        detail: 'Small-cohort faculty & operator workshops on structured persuasion, active listening, and cross-stream framing.',
      },
      {
        slot: 'Afternoon Field Action',
        heading: 'Voice, Breath & Stage Lab',
        detail: 'Theatre Group modulation drills and 60-second persuasion recordings with peer rubric reviews.',
      },
      {
        slot: 'Evening Showcase',
        heading: 'Cross-Campus Icebreaker & Story Table',
        detail: 'Guided delegate roundtables pairing Engineering, Commerce, Law, Medical, and Arts delegates from 45+ cities.',
      },
    ],
  },
  {
    id: 'day-2',
    shortLabel: 'Day 02',
    title: 'Day 02 · On-Ground Market Sprints',
    theme: 'Live Market Sprints Across Delhi Corridors',
    blocks: [
      {
        slot: 'Morning Session',
        heading: 'Field Audit & Survey Briefing',
        detail: 'Mixed teams receive live brand observation scorecards, interview scripts, and 4-hour sprint targets.',
      },
      {
        slot: 'Afternoon Field Action',
        heading: 'Connaught Place & Karol Bagh Market Sprint',
        detail: 'Teams hit live NCR retail markets to run real consumer interviews, mystery checks, and pricing audits.',
      },
      {
        slot: 'Evening Showcase',
        heading: 'Rapid Synthesis & Operator Jury Readout',
        detail: 'Each squad distills 4 hours of raw ground data into a crisp 3-minute insight pitch.',
      },
    ],
  },
  {
    id: 'day-3',
    shortLabel: 'Day 03',
    title: 'Day 03 · Mind Games & Cultural Showcase',
    theme: 'Strategic Mind Games & Cultural Immersion',
    blocks: [
      {
        slot: 'Morning Session',
        heading: 'Strategic Mind Games & Mock Press',
        detail: 'High-tempo team casing sprints, crisis simulations, and live Mock Press cross-examinations.',
      },
      {
        slot: 'Afternoon Field Action',
        heading: 'Old Delhi Heritage & Cultural Walk',
        detail: 'Curated heritage trail, regional food tables, and informal storytelling circles across delegates.',
      },
      {
        slot: 'Evening Showcase',
        heading: 'Closing Finals & Delegate Certification',
        detail: 'National showcase awards, chapter roadmap lock-in, and alumni network onboarding.',
      },
    ],
  },
];

const TIMEZONES = [
  { id: 'IST', label: 'IST (India)', offsetMinutes: 330 },
  { id: 'GMT', label: 'GMT (London)', offsetMinutes: 0 },
  { id: 'EST', label: 'EST (New York)', offsetMinutes: -300 },
  { id: 'GST', label: 'GST (Dubai)', offsetMinutes: 240 },
  { id: 'SGT', label: 'SGT (Singapore)', offsetMinutes: 480 },
];

// Base schedules stored cleanly in UTC so all 5 timezones convert deterministically
const ANNOUNCEMENT_EVENTS = [
  {
    id: 'ann-debates',
    category: 'Competition',
    pillar: 'speaking',
    title: 'Impromptu Debates: 2-Min National Qualifier',
    format: 'Individual · 120s Speaking + 30s Rebuttal',
    seats: '14 spots open',
    dayLabel: 'Saturday',
    utcHour: 13,
    utcMin: 30, // 19:00 IST
    summary: 'Receive a live policy, business, or campus topic 15 seconds before your mic turns on.',
  },
  {
    id: 'ann-intl',
    category: 'Global Meet',
    pillar: 'hardSkills',
    title: 'InteractUp International Monthly Global Roundtable',
    format: 'Cross-Border · Student & Founder Cohorts',
    seats: 'Open Global Room',
    dayLabel: 'Wednesday',
    utcHour: 14,
    utcMin: 0, // 19:30 IST / 14:00 GMT / 09:00 EST
    summary: 'Test startup ideas and practice cross-cultural speaking with peers across India, UK, UAE, and Singapore.',
  },
  {
    id: 'ann-connect',
    category: 'Wellness',
    pillar: 'wellness',
    title: 'Connect Circle Weekend Wellness Mixer',
    format: 'Small Group · 8–10 Members per Room',
    seats: '9 spots open',
    dayLabel: 'Sunday',
    utcHour: 5,
    utcMin: 30, // 11:00 IST
    summary: 'Calm, screen-light Sunday conversations around study pressure, relocation, and career clarity.',
  },
  {
    id: 'ann-casing',
    category: 'Competition',
    pillar: 'ventures',
    title: 'Collaborative Soft Skills Casing Challenge — Groups of 3',
    format: 'Trios · 20-Min Prep + 4-Min Pitch',
    seats: '6 trio slots remaining',
    dayLabel: 'Sunday',
    utcHour: 12,
    utcMin: 0, // 17:30 IST
    summary: 'Register solo or as a trio to solve a live retail or workplace crisis across framing and Q&A.',
  },
  {
    id: 'ann-fluency',
    category: 'Fluency',
    pillar: 'speaking',
    title: 'New Fluency Batch Enrollment Window',
    format: 'Beginner Friendly · 6–8 Speakers per Batch',
    seats: 'Rolling Weekend Intake',
    dayLabel: 'Saturday',
    utcHour: 5,
    utcMin: 0, // 10:30 IST
    summary: 'Weekly paced speaking drills built specifically for hesitant speakers starting from scratch.',
  },
];

function convertUtcSchedule(utcHour, utcMin, dayLabel, tzOffsetMinutes, tzId) {
  const totalMin = utcHour * 60 + utcMin + tzOffsetMinutes;
  let dayShift = 0;
  let normMin = totalMin;
  if (normMin < 0) {
    dayShift = -1;
    normMin += 1440;
  } else if (normMin >= 1440) {
    dayShift = 1;
    normMin -= 1440;
  }
  const h24 = Math.floor(normMin / 60);
  const mins = normMin % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const timeStr = `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period} ${tzId}`;
  const shiftNote = dayShift === 1 ? ' (+1 day)' : dayShift === -1 ? ' (-1 day)' : '';
  return `${dayLabel}${shiftNote} · ${timeStr}`;
}

// ---------------------------------------------------------------------------
// 3. MAIN COMMUNITY HUB COMPONENT
// ---------------------------------------------------------------------------
export default function CommunityHub() {
  const [subTab, setSubTab] = useState('ecosystems'); // 'ecosystems' | 'gallery' | 'immersion' | 'announcements'

  // Persistent Community State
  const [communityState, setCommunityState] = useState(loadCommunityState);
  const [xpPops, setXpPops] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(communityState));
    } catch {
      // Ignore storage errors
    }
  }, [communityState]);

  const awardCommunityXp = useCallback((amount, badgeName, eventOrEl) => {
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
    }, 920);

    setCommunityState((prev) => ({
      ...prev,
      xp: prev.xp + amount,
      badges:
        badgeName && !prev.badges.includes(badgeName)
          ? [...prev.badges, badgeName]
          : prev.badges,
    }));
  }, []);

  // Zone 1 State: Stack Builder
  const [ecoCategory, setEcoCategory] = useState('all');
  const [stackCapAlert, setStackCapAlert] = useState(false);
  const [copiedRoadmap, setCopiedRoadmap] = useState(false);

  const filteredInitiatives = useMemo(() => {
    if (ecoCategory === 'all') return INITIATIVES_13;
    return INITIATIVES_13.filter((item) => item.category === ecoCategory);
  }, [ecoCategory]);

  const selectedClubs = useMemo(
    () =>
      communityState.stackIds
        .map((id) => INITIATIVES_13.find((item) => item.id === id))
        .filter(Boolean),
    [communityState.stackIds]
  );

  const totalHoursPerWeek = useMemo(() => {
    const mins = selectedClubs.reduce((acc, c) => acc + c.minsPerWeek, 0);
    return (mins / 60).toFixed(1).replace(/\.0$/, '');
  }, [selectedClubs]);

  const archetypeLabel = useMemo(() => computeArchetype(selectedClubs), [selectedClubs]);

  const handleToggleClub = (clubId, e) => {
    const exists = communityState.stackIds.includes(clubId);
    if (exists) {
      setStackCapAlert(false);
      setCommunityState((prev) => ({
        ...prev,
        stackIds: prev.stackIds.filter((id) => id !== clubId),
      }));
      return;
    }

    if (communityState.stackIds.length >= 3) {
      setStackCapAlert(true);
      setTimeout(() => setStackCapAlert(false), 2400);
      return;
    }

    const nextIds = [...communityState.stackIds, clubId];
    const shouldAward = nextIds.length === 3 && !communityState.stackLocked;
    setStackCapAlert(false);
    setCommunityState((prev) => ({
      ...prev,
      stackIds: nextIds,
      stackLocked: prev.stackLocked || nextIds.length === 3,
    }));

    if (shouldAward) {
      awardCommunityXp(25, 'Stack Builder', e);
    }
  };

  const handleLockMyPass = (e) => {
    if (selectedClubs.length === 0) return;
    if (!communityState.stackLocked) {
      setCommunityState((prev) => ({ ...prev, stackLocked: true }));
      awardCommunityXp(25, 'Stack Builder', e);
    }
  };

  const handleCopyRoadmap = async () => {
    if (selectedClubs.length === 0) return;
    const roadmapText = [
      `My InteractUp Pass — ${archetypeLabel}`,
      `Weekly Commitment: ~${totalHoursPerWeek} hrs / week (100% Free)`,
      ...selectedClubs.map((c, idx) => `${idx + 1}. ${c.name} (${c.timeLabel}) — ${c.desc}`),
      `Explore at interactup.in`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(roadmapText);
    } catch {
      // Clipboard fallback
    }
    setCopiedRoadmap(true);
    setTimeout(() => setCopiedRoadmap(false), 2000);
  };

  // Zone 2 State: Event Gallery + Breakdown Mode Modal
  const [galleryFilter, setGalleryFilter] = useState('All Showcases');
  const [activeShowcase, setActiveShowcase] = useState(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [selectedCrossStyle, setSelectedCrossStyle] = useState(null);
  const [pressXpClaimed, setPressXpClaimed] = useState(() =>
    communityState.badges.includes('Press Ready')
  );

  const filteredShowcases = useMemo(() => {
    if (galleryFilter === 'All Showcases') return SHOWCASE_ITEMS;
    return SHOWCASE_ITEMS.filter((item) => item.category === galleryFilter);
  }, [galleryFilter]);

  const openBreakdownModal = (item) => {
    setActiveShowcase(item);
    setActiveChapterIdx(0);
    setSelectedCrossStyle(null);
  };

  const handleToggleReaction = (showcaseId, key) => {
    const compositeKey = `${showcaseId}:${key}`;
    setCommunityState((prev) => ({
      ...prev,
      userReactions: {
        ...prev.userReactions,
        [compositeKey]: !prev.userReactions[compositeKey],
      },
    }));
  };

  const handlePickCrossExamStyle = (styleObj, e) => {
    setSelectedCrossStyle(styleObj);
    if (!pressXpClaimed) {
      setPressXpClaimed(true);
      awardCommunityXp(15, 'Press Ready', e);
    }
  };

  // Zone 3 State: New Delhi Immersion
  const [delegateType, setDelegateType] = useState('individual'); // 'individual' | 'college'
  const [immersionDayIdx, setImmersionDayIdx] = useState(0);
  const currentImmersionDay = IMMERSION_DAYS[immersionDayIdx] || IMMERSION_DAYS[0];
  const currentDelegatePerks = DELEGATE_PERKS[delegateType] || DELEGATE_PERKS.individual;

  // Zone 4 State: Global Timezone Switcher + Saved Schedule
  const [activeTzId, setActiveTzId] = useState('IST');
  const [scheduleFilter, setScheduleFilter] = useState('all'); // 'all' | 'saved'
  const activeTz = TIMEZONES.find((t) => t.id === activeTzId) || TIMEZONES[0];

  const handleToggleRsvp = (annId, e) => {
    const alreadySaved = communityState.savedRsvpIds.includes(annId);
    if (alreadySaved) {
      setCommunityState((prev) => ({
        ...prev,
        savedRsvpIds: prev.savedRsvpIds.filter((id) => id !== annId),
      }));
      return;
    }

    const hadSavedBefore = communityState.badges.includes('Global Regular');
    setCommunityState((prev) => ({
      ...prev,
      savedRsvpIds: [...prev.savedRsvpIds, annId],
    }));

    if (!hadSavedBefore) {
      awardCommunityXp(15, 'Global Regular', e);
    }
  };

  const visibleAnnouncements = useMemo(() => {
    if (scheduleFilter === 'saved') {
      return ANNOUNCEMENT_EVENTS.filter((a) => communityState.savedRsvpIds.includes(a.id));
    }
    return ANNOUNCEMENT_EVENTS;
  }, [scheduleFilter, communityState.savedRsvpIds]);

  // Shared Action Modal (Stack Join & New Delhi Immersion Request)
  const [actionModal, setActionModal] = useState(null);
  const [actionForm, setActionForm] = useState({ name: '', email: '', orgOrCity: '' });
  const [actionSent, setActionSent] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // Compute local hour decimal for the 24h timezone strip marker
  const tzHourInfo = useMemo(() => {
    const now = new Date();
    const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
    const localMinutes = ((utcMinutes + activeTz.offsetMinutes) % 1440 + 1440) % 1440;
    const hour24 = Math.floor(localMinutes / 60);
    const min = localMinutes % 60;
    const pct = Math.min(96, Math.max(4, (localMinutes / 1440) * 100));
    const isDay = hour24 >= 6 && hour24 < 19;
    const formatted = `${String(hour24).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    return { pct, isDay, formatted };
  }, [activeTz]);

  const openActionModal = (cfg) => {
    setActionModal(cfg);
    setActionSent(false);
    setActionForm({ name: '', email: '', orgOrCity: '' });
  };

  const handleActionSubmit = (e) => {
    e.preventDefault();
    setActionSent(true);
  };

  return (
    <div className="min-h-screen bg-transparent text-[#475569] dark:text-[#94A3B8] py-8 sm:py-12 [overflow-x:clip]">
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
              className="fixed -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#F59E0B] text-[#0F172A] font-mono-data text-xs font-bold"
            >
              +{pop.amount} XP
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ================================================================= */}
        {/* COMPACT COMMUNITY HUD + STICKY GLIDING SUB-TABS                   */}
        {/* ================================================================= */}
        <motion.section
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] shadow-[var(--card-shadow)] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-widest text-[#92400E] dark:text-[#FBBF24]">
                <Globe className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>04 / INTERACTUP COMMUNITY &amp; EVENTS HUB</span>
              </span>
              <div className="overflow-hidden mt-2">
                <motion.h1
                  initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em]"
                >
                  13+ Ecosystems. Live Showcases. Global Pulse.
                </motion.h1>
              </div>
              <p className="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
                India&apos;s free, stream-agnostic peer network connecting 6,000+ students, working
                professionals, and founders across 45+ campuses and international chapters.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5">
                <StatTile value={13} suffix="+" label="Ecosystem Wings" accentColor="#F59E0B" />
                <StatTile value={6000} suffix="+" label="Global Members" accentColor="#10B981" />
                <StatTile value={communityState.xp} suffix=" XP" label="Community XP" accentColor="#FF5A36" />
              </div>
            </div>

            {/* Community Explorer Pill */}
            <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-3 lg:min-w-[360px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-data text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#92400E] dark:text-[#FBBF24] tabular-nums">
                  {communityState.xp} Community XP
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setSubTab('announcements');
                    setScheduleFilter('saved');
                  }}
                  className="inline-flex items-center gap-1.5 font-mono-data text-xs font-bold px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/15 border border-[#10B981]/35 text-[#047857] dark:text-[#34D399] hover:opacity-90"
                >
                  <Bookmark className="w-3 h-3" />
                  <span>Saved Schedule ({communityState.savedRsvpIds.length})</span>
                </button>

                <HiddenSpark sparkId="spark-community" accent="#F59E0B" />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {COMMUNITY_BADGES.map((b) => {
                  const unlocked = communityState.badges.includes(b.id);
                  return (
                    <span
                      key={b.id}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-mono-data text-[11px] font-semibold ${
                        unlocked
                          ? 'bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#92400E] dark:text-[#FBBF24]'
                          : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#64748B] opacity-70'
                      }`}
                    >
                      <Award
                        className="w-3 h-3"
                        style={{ color: unlocked ? '#F59E0B' : 'currentColor' }}
                      />
                      <span>{b.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Sticky Gliding 4-Pill Local Sub-Nav */}
        <div className="sticky top-[4.25rem] z-30 rounded-2xl bg-white/85 dark:bg-[#0E1422]/85 backdrop-blur-xl border border-[#E2E8F0] dark:border-white/[0.08] px-3 py-2 shadow-sm">
          <LayoutGroup id="community-hub-tabs">
            <div
              role="tablist"
              aria-label="Community Hub Zones"
              className="inline-flex flex-wrap gap-1"
            >
              {[
                { id: 'ecosystems', label: '13+ Ecosystems', Icon: Users, fill: '#F59E0B', textClass: 'text-[#0B0F1A]' },
                { id: 'gallery', label: 'Event Gallery', Icon: Play, fill: '#FF5A36', textClass: 'text-[#0B0F1A]' },
                { id: 'immersion', label: 'New Delhi Immersion', Icon: Compass, fill: '#F59E0B', textClass: 'text-[#0B0F1A]' },
                { id: 'announcements', label: 'Announcements', Icon: Bell, fill: '#3B82F6', textClass: 'text-white dark:text-[#0B0F1A]' },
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
                    onClick={() => setSubTab(tab.id)}
                    className={`relative min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 ${
                      active
                        ? tab.textClass
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="communityHubSubTab"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        style={{ backgroundColor: tab.fill }}
                        className="absolute inset-0 rounded-xl"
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
        </div>

        {/* ================================================================= */}
        {/* SUB-TAB CONTENT                                                   */}
        {/* ================================================================= */}
        <AnimatePresence mode="wait">
          {/* --------------------------------------------------------------- */}
          {/* ZONE 1: 13+ ECOSYSTEMS — BUILD YOUR INTERACTUP STACK            */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'ecosystems' && (
            <motion.section
              key="zone-ecosystems"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left 8 Cols: Filterable 13 Initiatives */}
              <div id="community-ecosystems-panel" className="lg:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <LayoutGroup id="eco-category-pills">
                    <div className="flex flex-wrap gap-2">
                      {STACK_CATEGORIES.map((cat) => {
                        const active = ecoCategory === cat.id;
                        return (
                          <motion.button
                            key={cat.id}
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setEcoCategory(cat.id)}
                            className={`relative px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                              active
                                ? 'text-white dark:text-[#0B0F1A]'
                                : 'bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="ecoCategoryPill"
                                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                                className="absolute inset-0 rounded-full bg-[#0F172A] dark:bg-[#F59E0B]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{cat.label}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                  <GoalNudgeTag featureId="ecosystems-stack" />
                </div>

                {stackCapAlert && (
                  <motion.div
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
                    transition={{ duration: 0.35 }}
                    className="rounded-2xl bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-4 py-3 text-xs font-semibold text-[#92400E] dark:text-[#FBBF24]"
                  >
                    Pass limit reached: Your InteractUp Pass holds up to 3 wings so your weekly
                    schedule stays realistic. Remove one on the right to swap.
                  </motion.div>
                )}

                <motion.div layout className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {filteredInitiatives.map((item) => {
                      const p = PILLAR_STYLES[item.category];
                      const inStack = communityState.stackIds.includes(item.id);
                      return (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, scale: 0.97 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.2 }}
                          className={`rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] ${p.leftBorder} p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <span className="font-mono-data text-xs font-bold text-[#475569] dark:text-[#94A3B8] pt-1 shrink-0">
                              {item.num}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A] dark:text-[#F8FAFC]">
                                  {item.name}
                                </h3>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${p.badgeClass}`}
                                >
                                  {p.label}
                                </span>
                                <span className="font-mono-data text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                  {item.timeLabel}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                                {item.desc}
                              </p>
                            </div>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={(e) => handleToggleClub(item.id, e)}
                            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border shrink-0 transition-colors ${
                              inStack
                                ? 'bg-[#ECFDF5] dark:bg-[#10B981]/20 border-[#10B981]/40 text-[#047857] dark:text-[#34D399]'
                                : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#F59E0B]'
                            }`}
                          >
                            {inStack ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add to Stack</span>
                              </>
                            )}
                          </motion.button>
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Right 4 Cols (Sticky): Live "My InteractUp Pass" Builder */}
              <aside className="lg:col-span-4 lg:sticky lg:top-24 h-fit rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] border-t-4 border-t-[#F59E0B] p-6 space-y-5">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                  <div>
                    <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#92400E] dark:text-[#FBBF24]">
                      Personal Club Pass
                    </span>
                    <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      My InteractUp Pass
                    </h2>
                  </div>
                  <span className="font-mono-data text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/15 text-[#92400E] dark:text-[#FBBF24]">
                    {selectedClubs.length} / 3
                  </span>
                </div>

                {/* 3 Animated Slots */}
                <div className="space-y-2.5">
                  {[0, 1, 2].map((slotIndex) => {
                    const club = selectedClubs[slotIndex];
                    return (
                      <div
                        key={slotIndex}
                        className={`rounded-2xl border px-3.5 py-3 flex items-center justify-between gap-2 min-h-[54px] ${
                          club
                            ? 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08]'
                            : 'border-dashed border-[#E2E8F0] dark:border-[#374054]'
                        }`}
                      >
                        {club ? (
                          <>
                            <div className="min-w-0">
                              <div className="font-display font-bold text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] truncate">
                                {club.name}
                              </div>
                              <div className="font-mono-data text-[10px] text-[#475569] dark:text-[#94A3B8]">
                                {club.timeLabel}
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${club.name}`}
                              onClick={() => handleToggleClub(club.id)}
                              className="p-1.5 rounded-lg hover:bg-[#E2E8F0] dark:hover:bg-[#262B38] text-[#475569] dark:text-[#94A3B8]"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <span className="font-mono-data text-[11px] text-[#64748B]">
                            Slot {slotIndex + 1} / 3 &middot; Select a wing on the left
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Computed Weekly Commitment & Member Archetype */}
                <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-2.5">
                  <div>
                    <div className="font-mono-data text-[10px] uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                      Estimated Weekly Commitment
                    </div>
                    <div className="font-mono-data text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                      ~{totalHoursPerWeek} hrs / week &middot; 100% Free
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#E2E8F0] dark:border-white/[0.08]">
                    <div className="font-mono-data text-[10px] uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                      Generated Member Archetype
                    </div>
                    <div className="font-display text-sm font-bold text-[#92400E] dark:text-[#FBBF24] mt-0.5">
                      {archetypeLabel}
                    </div>
                  </div>
                </div>

                {/* Pass Actions */}
                <div className="space-y-2.5">
                  {!communityState.stackLocked && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      disabled={selectedClubs.length === 0}
                      onClick={handleLockMyPass}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#F59E0B] hover:bg-[#d97706] disabled:opacity-50 text-[#0F172A] font-bold text-xs sm:text-sm"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Lock My Pass (+25 XP)</span>
                    </motion.button>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      disabled={selectedClubs.length === 0}
                      onClick={handleCopyRoadmap}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] disabled:opacity-50 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      {copiedRoadmap ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#10B981]" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy My Roadmap</span>
                        </>
                      )}
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      disabled={selectedClubs.length === 0}
                      onClick={() =>
                        openActionModal({
                          title: 'Join These Circles',
                          subtitle: `${archetypeLabel} · ${selectedClubs.length} Wings`,
                          description: `Selected stack: ${selectedClubs.map((c) => c.name).join(', ')}.`,
                          cta: 'Confirm Free Onboarding',
                          accent: '#F59E0B',
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0F172A] dark:bg-[#F8FAFC] disabled:opacity-50 text-white dark:text-[#0F172A] text-xs font-semibold"
                    >
                      <span>Join These Circles</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </div>
              </aside>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 2: EVENT GALLERY — BREAKDOWN MODE + MOCK PRESS CROSS-EXAM  */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'gallery' && (
            <motion.section
              key="zone-gallery"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <LayoutGroup id="gallery-filter-pills">
                    <div className="flex flex-wrap gap-2">
                      {GALLERY_FILTER_PILLS.map((pill) => {
                        const active = galleryFilter === pill;
                        return (
                          <motion.button
                            key={pill}
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setGalleryFilter(pill)}
                            className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                              active
                                ? 'text-[#0B0F1A]'
                                : 'bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="galleryFilterPill"
                                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                                className="absolute inset-0 rounded-full bg-[#FF5A36]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{pill}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                  <GoalNudgeTag featureId="event-gallery" />
                </div>

                <span className="font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                  Click any showcase to open Breakdown Mode
                </span>
              </div>

              {/* Asymmetric Bento Grid */}
              <motion.div layout className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <AnimatePresence mode="popLayout">
                  {filteredShowcases.map((item, idx) => {
                    const p = PILLAR_STYLES[item.pillar];
                    const spanClass =
                      idx === 0 && galleryFilter === 'All Showcases'
                        ? 'md:col-span-7'
                        : idx === 1 && galleryFilter === 'All Showcases'
                          ? 'md:col-span-5'
                          : 'md:col-span-6';

                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.22 }}
                        onClick={() => openBreakdownModal(item)}
                        className={`${spanClass} group cursor-pointer rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#E2E8F0] dark:hover:border-[#374054] p-6 sm:p-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1`}
                      >
                        <div>
                          {/* Styled CSS Stage Header (Zero Broken Images) */}
                          <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 mb-5 flex items-center justify-between gap-3">
                            <span
                              className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${p.badgeClass}`}
                            >
                              {item.category}
                            </span>

                            {/* Mini Stage Waveform Accent */}
                            <div className="flex items-center gap-3">
                              <div className="flex items-end gap-[2.5px] h-4" aria-hidden="true">
                                {[45, 85, 60, 95, 50, 75, 40].map((h, i) => (
                                  <span
                                    key={i}
                                    style={{ height: `${h}%`, backgroundColor: p.accent }}
                                    className="w-[2.5px] rounded-full opacity-75"
                                  />
                                ))}
                              </div>
                              <span className="font-mono-data text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                {item.duration}
                              </span>
                            </div>
                          </div>

                          <div className="font-mono-data text-[11px] text-[#475569] dark:text-[#94A3B8] mb-1">
                            {item.city}
                          </div>
                          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1.5">
                            {item.subtitle}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                            <span>{item.chapters.length} Chapters</span>
                            {item.crossExam && (
                              <span className="text-[#B83214] dark:text-[#FF8A70] font-semibold">
                                &bull; Cross-Exam Quiz
                              </span>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#FF5A36] transition-colors">
                            <span>Open Breakdown</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 3: UNIVERSITY IMMERSION (NEW DELHI EDITION)                */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'immersion' && (
            <motion.section
              key="zone-immersion"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              {/* Top Hero + Delegate Readiness Toggle */}
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] border-l-4 border-l-[#F59E0B] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono-data text-xs font-bold uppercase tracking-wider text-[#92400E] dark:text-[#FBBF24]">
                        <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                        <span>UNIVERSITY IMMERSION &middot; NEW DELHI EDITION</span>
                      </span>
                      <GoalNudgeTag featureId="delhi-immersion" />
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] mt-1.5">
                      3-Day Experiential Sprint in the Capital
                    </h2>
                  </div>

                  {/* Gliding Delegate Readiness Toggle */}
                  <LayoutGroup id="immersion-delegate-mode">
                    <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] self-start lg:self-auto">
                      {[
                        { id: 'individual', label: 'Individual Student Delegate' },
                        { id: 'college', label: 'College Campus Delegation (10+ Seats)' },
                      ].map((opt) => {
                        const active = delegateType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setDelegateType(opt.id)}
                            className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                              active
                                ? 'text-[#0F172A]'
                                : 'text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="immersionModeToggle"
                                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                className="absolute inset-0 rounded-xl bg-[#F59E0B]"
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

                {/* Crossfading Included Perks Strip */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={delegateType}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-3"
                  >
                    {currentDelegatePerks.map((perk) => (
                      <div
                        key={perk}
                        className="rounded-2xl bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border border-[#F59E0B]/30 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
                        <span>{perk}</span>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Interactive 3-Day New Delhi Sprint Timeline */}
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 space-y-7">
                {/* Horizontal Clickable Day Rail + Animated Progress Line */}
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {IMMERSION_DAYS.map((day, idx) => {
                      const active = idx === immersionDayIdx;
                      return (
                        <motion.button
                          key={day.id}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setImmersionDayIdx(idx)}
                          className={`text-left rounded-2xl border p-4 transition-colors ${
                            active
                              ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-transparent'
                              : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          <div className="font-mono-data text-[11px] font-bold uppercase opacity-80">
                            {day.shortLabel}
                          </div>
                          <div className="font-display font-bold text-sm mt-0.5">
                            {day.title.replace(`${day.shortLabel} · `, '')}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="h-1.5 rounded-full bg-[#F1F5F9] dark:bg-[#0F1117] overflow-hidden">
                    <motion.div
                      animate={{ width: `${((immersionDayIdx + 1) / IMMERSION_DAYS.length) * 100}%` }}
                      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      className="h-full bg-[#F59E0B]"
                    />
                  </div>
                </div>

                {/* Structured 3-Block Itinerary Card */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentImmersionDay.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#92400E] dark:text-[#FBBF24]">
                          {currentImmersionDay.theme}
                        </span>
                        <h3 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                          {currentImmersionDay.title}
                        </h3>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          openActionModal({
                            title:
                              delegateType === 'individual'
                                ? 'Request Individual Delegate Brochure & Seat'
                                : 'Request College Delegation (10+ Seats) Brochure',
                            subtitle: 'University Immersion · New Delhi Edition',
                            description:
                              'Receive the 3-day schedule, hostel/stay recommendations, and delegate registration dates.',
                            cta: 'Request Brochure & Seat',
                            accent: '#F59E0B',
                          })
                        }
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-bold text-xs sm:text-sm shrink-0"
                      >
                        <span>Request Immersion Brochure &amp; Seat</span>
                        <ArrowRight className="w-4 h-4" />
                      </motion.button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(currentImmersionDay?.blocks || []).map((blk, i) => (
                        <div
                          key={blk.slot}
                          className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 space-y-2"
                        >
                          <span className="font-mono-data text-[11px] font-bold uppercase text-[#92400E] dark:text-[#FBBF24]">
                            0{i + 1} &middot; {blk.slot}
                          </span>
                          <h4 className="font-display font-bold text-base text-[#0F172A] dark:text-[#F8FAFC]">
                            {blk.heading}
                          </h4>
                          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                            {blk.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 4: ANNOUNCEMENTS — LIVE GLOBAL PULSE & TIMEZONE SWITCHER   */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'announcements' && (
            <motion.section
              key="zone-announcements"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              {/* 1-Click Global Timezone Switcher + 24h Gliding Sun/Moon Strip */}
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Live Global Timezone Switcher</span>
                    </span>
                    <LayoutGroup id="global-tz-switcher">
                      <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08]">
                        {TIMEZONES.map((tz) => {
                          const active = tz.id === activeTzId;
                          return (
                            <button
                              key={tz.id}
                              type="button"
                              onClick={() => setActiveTzId(tz.id)}
                              className={`relative px-3 py-1.5 rounded-xl font-mono-data text-xs font-semibold transition-colors ${
                                active
                                  ? 'text-white dark:text-[#0B0F1A]'
                                  : 'text-[#475569] dark:text-[#94A3B8]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="timezoneSwitcherPill"
                                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                  className="absolute inset-0 rounded-xl bg-[#2563EB] dark:bg-[#3B82F6]"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="relative z-10">{tz.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
                  </div>

                  {/* All Updates vs My Saved Schedule Toggle */}
                  <div className="inline-flex p-1 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] self-start lg:self-auto">
                    {[
                      { id: 'all', label: `All Updates (${ANNOUNCEMENT_EVENTS.length})` },
                      { id: 'saved', label: `My Saved Schedule (${communityState.savedRsvpIds.length})` },
                    ].map((opt) => {
                      const active = scheduleFilter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setScheduleFilter(opt.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#0F172A] dark:bg-[#1E293B] text-white dark:text-[#F8FAFC]'
                              : 'text-[#475569] dark:text-[#94A3B8]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 24h Visual Strip with Gliding Sun/Moon Marker */}
                <div className="pt-2 border-t border-[#E2E8F0] dark:border-white/[0.08]">
                  <div className="flex items-center justify-between font-mono-data text-[11px] text-[#475569] dark:text-[#8B9AB1] mb-2">
                    <span>00:00</span>
                    <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {activeTz.id} Local Time: {tzHourInfo.formatted} ({tzHourInfo.isDay ? 'Day' : 'Night'})
                    </span>
                    <span>24:00</span>
                  </div>
                  <div className="relative h-7 rounded-full bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden">
                    {/* Day window tint (06:00 - 18:00 -> 25% to 75%) */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 left-[25%] right-[25%] bg-[#F59E0B]/[0.10] border-x border-[#F59E0B]/20"
                    />
                    <motion.div
                      animate={{ left: `${tzHourInfo.pct}%` }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 280, damping: 26 }
                      }
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/20 flex items-center justify-center shadow-sm"
                    >
                      {tzHourInfo.isDay ? (
                        <Sun className="w-3.5 h-3.5 text-[#F59E0B]" />
                      ) : (
                        <Moon className="w-3.5 h-3.5 text-[#60A5FA]" />
                      )}
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* Announcements List */}
              {visibleAnnouncements.length === 0 ? (
                <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-10 text-center space-y-3">
                  <p className="font-display font-bold text-lg text-[#0F172A] dark:text-[#F8FAFC]">
                    No saved sessions yet
                  </p>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
                    Click &ldquo;Set Reminder&rdquo; on any upcoming event to bookmark it here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setScheduleFilter('all')}
                    className="px-4 py-2 rounded-xl bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A] text-xs font-semibold"
                  >
                    View All Updates
                  </button>
                </div>
              ) : (
                <motion.div layout className="space-y-3.5">
                  <AnimatePresence mode="popLayout">
                    {visibleAnnouncements.map((ann) => {
                      const p = PILLAR_STYLES[ann.pillar];
                      const isSaved = communityState.savedRsvpIds.includes(ann.id);
                      const convertedTime = convertUtcSchedule(
                        ann.utcHour,
                        ann.utcMin,
                        ann.dayLabel,
                        activeTz.offsetMinutes,
                        activeTz.id
                      );

                      return (
                        <motion.article
                          key={ann.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.2 }}
                          className={`rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] ${p.leftBorder} p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5`}
                        >
                          <div className="space-y-2 max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span
                                className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${p.badgeClass}`}
                              >
                                {ann.category}
                              </span>
                              <span className="font-mono-data text-xs font-bold text-[#1D4ED8] dark:text-[#7EA6FF]">
                                {convertedTime}
                              </span>
                              <span className="font-mono-data text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                &bull; {ann.seats}
                              </span>
                            </div>

                            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                              {ann.title}
                            </h3>
                            <p className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                              {ann.format}
                            </p>
                            <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                              {ann.summary}
                            </p>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={(e) => handleToggleRsvp(ann.id, e)}
                            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold border shrink-0 transition-colors ${
                              isSaved
                                ? 'bg-[#ECFDF5] dark:bg-[#10B981]/20 border-[#10B981]/40 text-[#047857] dark:text-[#34D399]'
                                : 'bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] border-transparent hover:opacity-90'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Saved</span>
                              </>
                            ) : (
                              <>
                                <BellRing className="w-4 h-4" />
                                <span>Set Reminder</span>
                              </>
                            )}
                          </motion.button>
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* =================================================================== */}
      {/* MODAL 1: EVENT GALLERY "BREAKDOWN MODE" PLAYBOOK                    */}
      {/* =================================================================== */}
      <Modal
        isOpen={Boolean(activeShowcase)}
        onClose={() => setActiveShowcase(null)}
        title={activeShowcase ? activeShowcase.title : ''}
        subtitle={
          activeShowcase
            ? `${activeShowcase.category} · ${activeShowcase.city} · ${activeShowcase.duration}`
            : ''
        }
      >
        {activeShowcase && (
          <div className="space-y-5">
            {/* Clickable Moment Chapters */}
            <div>
              <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-muted block mb-2">
                Moment Chapters (Click to Inspect)
              </span>
              <div className="space-y-1.5">
                {activeShowcase.chapters.map((ch, idx) => {
                  const active = idx === activeChapterIdx;
                  return (
                    <button
                      key={ch.time}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`w-full text-left rounded-xl border px-3.5 py-2.5 flex items-center gap-3 transition-colors ${
                        active
                          ? 'bg-speaking-tint border-speaking/35 text-heading'
                          : 'bg-canvas border-line text-body hover:text-heading'
                      }`}
                    >
                      <span className="font-mono-data text-xs font-bold text-speaking-text shrink-0">
                        {ch.time}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold">{ch.title}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 rounded-xl bg-canvas border border-line p-3.5 text-xs sm:text-sm text-body leading-relaxed">
                <strong className="text-heading">Moment Insight:</strong>{' '}
                {activeShowcase.chapters[activeChapterIdx]?.insight}
              </div>
            </div>

            {/* 3 Crisp Takeaways */}
            <div>
              <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-muted block mb-2">
                3 Communication Takeaways
              </span>
              <ul className="space-y-1.5">
                {activeShowcase.takeaways.map((tk) => (
                  <li key={tk} className="flex items-start gap-2 text-xs sm:text-sm text-body">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    <span>{tk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Live Reaction Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line">
              {[
                { key: 'insightful', label: 'Insightful', Icon: Sparkles },
                { key: 'bold', label: 'Bold Move', Icon: Zap },
                { key: 'mustWatch', label: 'Must Watch', Icon: ThumbsUp },
              ].map((rx) => {
                const toggled = Boolean(
                  communityState.userReactions[`${activeShowcase.id}:${rx.key}`]
                );
                const count =
                  (activeShowcase.baseReactions[rx.key] || 0) + (toggled ? 1 : 0);
                const Icon = rx.Icon;
                return (
                  <motion.button
                    key={rx.key}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleToggleReaction(activeShowcase.id, rx.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
                      toggled
                        ? 'bg-speaking-tint border-speaking/40 text-speaking-text'
                        : 'bg-canvas border-line text-body hover:text-heading'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{rx.label}</span>
                    <span className="font-mono-data font-bold">{count}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* "How Would You Answer?" Micro-Prompt on Mock Press & Debate Cards */}
            {activeShowcase.crossExam && (
              <div className="rounded-2xl bg-canvas border border-line p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-speaking-text flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>How Would You Answer?</span>
                  </span>
                  {!pressXpClaimed && (
                    <span className="font-mono-data text-[11px] font-bold text-speaking-text">
                      +15 XP
                    </span>
                  )}
                </div>

                <p className="font-display font-bold text-sm text-heading">
                  {activeShowcase.crossExam.question}
                </p>

                <div className="grid grid-cols-1 gap-2">
                  {activeShowcase.crossExam.styles.map((st) => {
                    const chosen = selectedCrossStyle?.id === st.id;
                    return (
                      <motion.button
                        key={st.id}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={(e) => handlePickCrossExamStyle(st, e)}
                        className={`text-left rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                          chosen
                            ? 'bg-[#FF5A36] border-[#FF5A36] text-[#0B0F1A]'
                            : 'bg-card border-line text-heading hover:border-speaking/50'
                        }`}
                      >
                        {st.label}
                      </motion.button>
                    );
                  })}
                </div>

                {selectedCrossStyle && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-startups-tint border border-startups/30 p-3 text-xs text-heading leading-relaxed"
                  >
                    <strong>Stage Coaching Feedback:</strong> {selectedCrossStyle.feedback}
                  </motion.div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* =================================================================== */}
      {/* MODAL 2: STACK JOIN / NEW DELHI IMMERSION REQUEST                   */}
      {/* =================================================================== */}
      <Modal
        isOpen={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={actionModal ? actionModal.title : ''}
        subtitle={actionModal ? actionModal.subtitle : ''}
      >
        {actionModal && !actionSent && (
          <form onSubmit={handleActionSubmit} className="space-y-4">
            <p className="text-sm text-body leading-relaxed">{actionModal.description}</p>
            <div>
              <label
                htmlFor="ch-modal-name"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Full Name
              </label>
              <input
                id="ch-modal-name"
                type="text"
                required
                value={actionForm.name}
                onChange={(e) => setActionForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Tanya Kapoor"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div>
              <label
                htmlFor="ch-modal-email"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Email Address
              </label>
              <input
                id="ch-modal-email"
                type="email"
                required
                value={actionForm.email}
                onChange={(e) => setActionForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@college.edu or work email"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div>
              <label
                htmlFor="ch-modal-org"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                College / City
              </label>
              <input
                id="ch-modal-org"
                type="text"
                required
                value={actionForm.orgOrCity}
                onChange={(e) => setActionForm((f) => ({ ...f, orgOrCity: e.target.value }))}
                placeholder="e.g., Pune / DU North Campus"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div className="pt-2 flex items-center justify-end gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setActionModal(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-line bg-canvas text-xs font-semibold text-heading"
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                style={{ backgroundColor: actionModal.accent || '#F59E0B', color: '#0F172A' }}
                className="min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold hover:opacity-90"
              >
                {actionModal.cta || 'Confirm'}
              </motion.button>
            </div>
          </form>
        )}

        {actionModal && actionSent && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-startups/30 bg-startups-tint flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-startups-text" />
              <div>
                <p className="text-sm font-bold text-heading">
                  Confirmed for {actionForm.name}
                </p>
                <p className="text-xs text-body mt-1 leading-relaxed">
                  Details for <strong>{actionModal.title}</strong> have been queued for{' '}
                  {actionForm.email}.
                </p>
              </div>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setActionModal(null)}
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
