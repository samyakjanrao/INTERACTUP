import React, { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Shuffle,
  Mic,
  GraduationCap,
  Building2,
  Users,
  MapPin,
  Clock,
  CheckCircle2,
  Check,
  ChevronDown,
  ChevronUp,
  Trophy,
  Play,
  RotateCcw,
  Award,
  Sparkles,
  MoveHorizontal,
  Scale,
} from 'lucide-react';
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useTransform,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import useSmoothProgress from '../hooks/useSmoothProgress';
import useStageBeat from '../hooks/useStageBeat';
import StageSpine from '../components/StageSpine';
import Modal from '../components/ui/Modal';
import HiddenSpark from '../components/HiddenSpark';
import { useStagePass, GoalNudgeTag } from '../context/StagePassContext';
import {
  getPassportSnapshot,
  subscribePassport,
  GAMIFICATION_FX_EVENT,
} from '../utils/passportStore';
import * as interactupData from '../data/interactupData';

// === DEVELOPER 1 WORKSPACE ===
// High-craft, audience-adaptive, micro-gamified 6-beat scrolling Home Page for InteractUp (interactup.in).

// ---------------------------------------------------------------------------
// 1. ADAPTIVE AUDIENCE THEME TOKENS
// ---------------------------------------------------------------------------
const AUDIENCE_THEMES = {
  students: {
    id: 'students',
    label: 'Students & Young Pros',
    shortTag: 'Students & Young Professionals',
    accent: '#FF5A36',
    softBg: '#FFF2EE',
    pillActiveClass:
      'bg-[#FFF2EE] border-[#FF5A36]/40 dark:bg-[#FF5A36]/[0.08] dark:border-[#FF5A36]/25',
    borderClass: 'dark:border-[#FF5A36]/25',
    softOverlayClass: 'dark:bg-[#FF5A36]/[0.08]',
    badgeClass:
      'bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border border-[#FF5A36]/30 dark:border-[#FF5A36]/25 text-[#B83214] dark:text-[#FF8A70]',
    ctaClass: 'bg-[#FF5A36] hover:bg-[#e84b28] text-[#0B0F1A]',
    sliderAfterClass: 'bg-[#FFF2EE] dark:bg-[#111624]',
    darkSoftBg: 'rgba(255, 90, 54, 0.08)',
    washRgb: '255, 90, 54',
    onAccent: '#0B0F1A',
    tintClass: 'bg-speaking-tint border-speaking/30 text-speaking-text',
    Icon: Mic,
  },
  colleges: {
    id: 'colleges',
    label: 'Colleges & Institutions',
    shortTag: 'Colleges & Educational Institutions',
    accent: '#3B82F6',
    softBg: '#EFF6FF',
    pillActiveClass:
      'bg-[#EFF6FF] border-[#3B82F6]/40 dark:bg-[#3B82F6]/[0.08] dark:border-[#3B82F6]/25',
    borderClass: 'dark:border-[#3B82F6]/25',
    softOverlayClass: 'dark:bg-[#3B82F6]/[0.08]',
    badgeClass:
      'bg-[#EFF6FF] dark:bg-[#3B82F6]/[0.08] border border-[#3B82F6]/30 dark:border-[#3B82F6]/25 text-[#1D4ED8] dark:text-[#7EA6FF]',
    ctaClass:
      'bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A]',
    sliderAfterClass: 'bg-[#EFF6FF] dark:bg-[#111624]',
    darkSoftBg: 'rgba(59, 130, 246, 0.08)',
    washRgb: '59, 130, 246',
    onAccent: '#0B0F1A',
    tintClass: 'bg-projects-tint border-projects/30 text-projects-text',
    Icon: GraduationCap,
  },
  companies: {
    id: 'companies',
    label: 'Companies & Brands',
    shortTag: 'Companies, Brands & Partners',
    accent: '#10B981',
    softBg: '#ECFDF5',
    pillActiveClass:
      'bg-[#ECFDF5] border-[#10B981]/40 dark:bg-[#10B981]/[0.08] dark:border-[#10B981]/25',
    borderClass: 'dark:border-[#10B981]/25',
    softOverlayClass: 'dark:bg-[#10B981]/[0.08]',
    badgeClass:
      'bg-[#ECFDF5] dark:bg-[#10B981]/[0.08] border border-[#10B981]/30 dark:border-[#10B981]/25 text-[#047857] dark:text-[#34D399]',
    ctaClass: 'bg-[#10B981] hover:bg-[#059669] text-[#0B0F1A]',
    sliderAfterClass: 'bg-[#ECFDF5] dark:bg-[#111624]',
    darkSoftBg: 'rgba(16, 185, 129, 0.08)',
    washRgb: '16, 185, 129',
    onAccent: '#0B0F1A',
    tintClass: 'bg-startups-tint border-startups/30 text-startups-text',
    Icon: Building2,
  },
  communities: {
    id: 'communities',
    label: 'Communities & Entrepreneurs',
    shortTag: 'Communities, Participants & Founders',
    accent: '#F59E0B',
    softBg: '#FFFBEB',
    pillActiveClass:
      'bg-[#FFFBEB] border-[#F59E0B]/40 dark:bg-[#F59E0B]/[0.08] dark:border-[#F59E0B]/25',
    borderClass: 'dark:border-[#F59E0B]/25',
    softOverlayClass: 'dark:bg-[#F59E0B]/[0.08]',
    badgeClass:
      'bg-[#FFFBEB] dark:bg-[#F59E0B]/[0.08] border border-[#F59E0B]/30 dark:border-[#F59E0B]/25 text-[#92400E] dark:text-[#FBBF24]',
    ctaClass: 'bg-[#F59E0B] hover:bg-[#d97706] text-[#0B0F1A]',
    sliderAfterClass: 'bg-[#FFFBEB] dark:bg-[#111624]',
    darkSoftBg: 'rgba(245, 158, 11, 0.08)',
    washRgb: '245, 158, 11',
    onAccent: '#0B0F1A',
    tintClass: 'bg-community-tint border-community/30 text-community-text',
    Icon: Users,
  },
};

const AUDIENCE_LIST = Object.values(AUDIENCE_THEMES);

// ---------------------------------------------------------------------------
// 2. DATA SETS & SAFE FALLBACKS
// ---------------------------------------------------------------------------
const FILLER_TOKENS = [
  { id: 'um', text: 'um' },
  { id: 'basically', text: 'basically' },
  { id: 'like', text: 'like' },
  { id: 'uh', text: 'uh' },
];

const FALLBACK_TOPICS = [
  {
    id: 't-01',
    category: 'Campus & Careers',
    prompt: 'Should verified audit portfolios carry more weight than final-year grades in hiring?',
    angle: 'Pick a clear side in 8 seconds and back it with one concrete hiring example.',
  },
  {
    id: 't-02',
    category: 'AI & Workplaces',
    prompt: 'When AI writes first-draft memos, what becomes the hardest skill to fake live?',
    angle: 'Focus on spontaneous reasoning, listening under pressure, and rebuttal clarity.',
  },
  {
    id: 't-03',
    category: 'Startups & Execution',
    prompt: 'With 48 hours and Rs 5,000, how would you validate a campus startup before coding?',
    angle: 'Walk through real buyer conversations and what counts as proof of demand.',
  },
  {
    id: 't-04',
    category: 'Public Speaking',
    prompt: 'Why do classrooms mistake speaking fast for speaking with authority?',
    angle: 'Contrast rushed filler habits with deliberate pauses and vocal structure.',
  },
];

const STUDENT_QUICK_LINKS = [
  {
    id: 'ql-fluency',
    title: 'Weekly Fluency Batches',
    detail: 'Small 6–8 person weekend rooms to build zero-hesitation pacing.',
    tab: 'practice',
    payload: { subTab: 'debates' },
  },
  {
    id: 'ql-mock',
    title: 'Mock Interviews & Domain Circles',
    detail: 'Practice live answers across Engineering, Medical, Law, Commerce & Arts.',
    tab: 'practice',
    payload: { subTab: 'booth', focusId: 'speak-booth-panel' },
  },
  {
    id: 'ql-audits',
    title: 'Live Student Audits',
    detail: 'Execute verified store checks and youth research in your city.',
    tab: 'projects',
    payload: { subTab: 'live', focusId: 'live-projects-panel' },
  },
];

const FALLBACK_COLLEGE_PERKS = [
  { id: 'perk-01', number: '01', title: 'Campus Competitions', detail: 'Turnkey JAM 2.0, Mock Press & 3-person Casing leagues with national finals.' },
  { id: 'perk-02', number: '02', title: 'Skill R&D', detail: 'Pair faculty research questions with multi-city primary student survey sprints.' },
  { id: 'perk-03', number: '03', title: 'On-Campus Live Audits', detail: 'Mystery, Fixed Asset, and Stock audit cohorts open across all academic streams.' },
  { id: 'perk-04', number: '04', title: 'Curated Internships', detail: 'Priority hiring interviews for top speaking streak and audit performers.' },
  { id: 'perk-05', number: '05', title: 'International Delegations', detail: 'Cross-border speaking showcases via InteractUp International.' },
  { id: 'perk-06', number: '06', title: 'New Delhi Immersion', detail: 'Guaranteed delegate seats for the 4-part flagship New Delhi edition.' },
  { id: 'perk-07', number: '07', title: 'Evolving Perks', detail: 'Invite-only Mind Nutrients briefings with CA, CFA, AI, and HR leaders.' },
];

const INDIA_HUBS = [
  {
    city: 'Delhi NCR',
    x: 136,
    y: 118,
    tracks: 'Mystery Audits & Delhi Immersion',
    status: 'Active Cohort · 140+ Runners',
  },
  {
    city: 'Kolkata',
    x: 248,
    y: 192,
    tracks: 'Stock Audits & Youth Research',
    status: 'Active Cohort · 65+ Runners',
  },
  {
    city: 'Mumbai',
    x: 92,
    y: 234,
    tracks: 'Fixed Asset & Retail Audits',
    status: 'Active Cohort · 110+ Runners',
  },
  {
    city: 'Pune',
    x: 108,
    y: 250,
    tracks: 'Mystery Audits & Campus Drives',
    status: 'Active Cohort · 85+ Runners',
  },
  {
    city: 'Bengaluru',
    x: 146,
    y: 316,
    tracks: 'Youth Research & Product Trials',
    status: 'Active Cohort · 125+ Runners',
  },
];

const INDIA_CONNECTION_PAIRS = [
  ['Delhi NCR', 'Kolkata'],
  ['Delhi NCR', 'Mumbai'],
  ['Mumbai', 'Pune'],
  ['Pune', 'Bengaluru'],
  ['Bengaluru', 'Kolkata'],
];

const CITY_FILTER_PILLS = ['All Cities', 'Delhi NCR', 'Mumbai', 'Pune', 'Bengaluru', 'Kolkata'];

const EXECUTION_PROJECTS = [
  {
    id: 'ex-mystery',
    code: 'PRJ-01',
    title: 'Mystery Audit',
    deliverable: 'Timestamped storefront scorecard & staff interaction log',
    cities: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune'],
  },
  {
    id: 'ex-asset',
    code: 'PRJ-02',
    title: 'Fixed Asset Audit',
    deliverable: 'Physical barcode tag check & asset reconciliation sheet',
    cities: ['Mumbai', 'Bengaluru', 'Delhi NCR', 'Kolkata'],
  },
  {
    id: 'ex-stock',
    code: 'PRJ-03',
    title: 'Stock Audit',
    deliverable: 'Warehouse & retail SKU count variance report',
    cities: ['Delhi NCR', 'Pune', 'Kolkata', 'Mumbai'],
  },
  {
    id: 'ex-research',
    code: 'PRJ-04',
    title: 'Youth Market Research',
    deliverable: '40-respondent primary consumer & pricing insight brief',
    cities: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata'],
  },
  {
    id: 'ex-campus',
    code: 'PRJ-05',
    title: 'Campus Activations',
    deliverable: 'On-ground product trials, workshops & footfall verification',
    cities: ['Delhi NCR', 'Pune', 'Bengaluru', 'Kolkata'],
  },
];

const ARENA_EVENTS = [
  {
    id: 'ev-debate',
    title: 'Impromptu Debates (2-Min)',
    schedule: 'Saturdays · 19:00 IST',
    format: '120s Speaking + 30s Rebuttal',
    seats: '14 spots open',
    description: 'Get a surprise policy or business prompt 15 seconds before your mic opens.',
  },
  {
    id: 'ev-connect',
    title: 'Connect Circle Wellness Mixer',
    schedule: 'Sundays · 11:00 IST',
    format: 'Small Group · 8–10 Members',
    seats: '9 spots open',
    description: 'Screen-light Sunday check-ins around academic pressure, work balance, and clarity.',
  },
  {
    id: 'ev-casing',
    title: 'Soft Skills Casing Challenge (Groups of 3)',
    schedule: 'Bi-weekly Sundays · 17:30 IST',
    format: '20-Min Prep + 4-Min Pitch',
    seats: '6 trio slots open',
    description: 'Mixed-stream teams of three solve a live retail or workplace scenario together.',
  },
];

const DEBATE_POLLS = [
  {
    id: 'poll-ai-exams',
    tag: 'Campus & AI',
    prompt: 'Should AI tools be allowed during college exams?',
    forBase: 64,
    againstBase: 36,
    communityTake: '64% say yes—if exams shift from memorization to live oral defense and problem framing.',
  },
  {
    id: 'poll-grades-audits',
    tag: 'Hiring & Proof',
    prompt: 'Should 2 completed field audits outweigh a 9.0 CGPA in fresher hiring?',
    forBase: 71,
    againstBase: 29,
    communityTake: '71% back field proof—citing that store and customer reality exposes true communication poise.',
  },
  {
    id: 'poll-remote-campus',
    tag: 'Work & Presence',
    prompt: 'Are in-person campus clubs better for leadership than online cohorts?',
    forBase: 58,
    againstBase: 42,
    communityTake: 'A tight 58–42 split—offline energy builds presence, while online rooms connect 45+ cities.',
  },
];

const BEFORE_AFTER_COPY = {
  students: {
    label: 'Students & Young Professionals',
    beforeTitle: 'Before InteractUp',
    beforeText: 'Reads off slides · Stage anxiety · Empty resume',
    afterTitle: 'After 30 Days on InteractUp',
    afterText: 'Leads 2-min impromptu debates · Verified Mystery Audit on CV',
  },
  colleges: {
    label: 'Colleges & Educational Institutions',
    beforeTitle: 'Before InteractUp',
    beforeText: 'Static textbook syllabus · Low industry visibility',
    afterTitle: 'With an Official Chapter',
    afterText: '45+ city corporate audits · International delegations & R&D',
  },
  companies: {
    label: 'Companies, Brands & Partners',
    beforeTitle: 'Before InteractUp',
    beforeText: 'Slow agency surveys · Disconnected youth reach',
    afterTitle: 'With InteractUp Squads',
    afterText: 'Trained pan-India student cohorts across 45+ cities',
  },
  communities: {
    label: 'Communities, Participants & Founders',
    beforeTitle: 'Before InteractUp',
    beforeText: 'Untested pitch deck · Solo echo chamber',
    afterTitle: 'Inside Blueprint & Arena',
    afterText: 'Global testing ground · Weekly pitch arenas & peer syndicate',
  },
};

const HALL_OF_MOMENTS = [
  {
    id: 'hm-1',
    tag: 'Mock Press',
    title: 'Mock Press: Samay Raina Simulation',
    city: 'New Delhi Chapter',
    takeaway: 'Hold a calm 2-second pause before answering provocative framing under crowd heat.',
    accent: '#FF5A36',
  },
  {
    id: 'hm-2',
    tag: 'Policy Cross-Exam',
    title: 'Mock Press: Rahul Gandhi Simulation',
    city: 'National Livestream',
    takeaway: 'Anchor loaded questions back to measurable ground data within 15 seconds.',
    accent: '#3B82F6',
  },
  {
    id: 'hm-3',
    tag: '1-Min Knockout',
    title: 'JAM 2.0 Speaking Clash',
    city: '45+ Campuses · 420 Speakers',
    takeaway: 'Open with your conclusion in the first 8 seconds and drop filler resets.',
    accent: '#FF5A36',
  },
  {
    id: 'hm-4',
    tag: 'Founder Fireside',
    title: 'InspireTalk: Agam Agarwal',
    city: 'Flagship Broadcast',
    takeaway: 'Early community traction is built through 50 honest conversations, not mass blasts.',
    accent: '#10B981',
  },
  {
    id: 'hm-5',
    tag: 'Talent & Presence',
    title: 'Leader Talk: HR Lead Volvo India',
    city: 'Bengaluru + Pan-India',
    takeaway: 'Hiring panels notice structured Context -> Action -> Result stories in 90 seconds.',
    accent: '#F59E0B',
  },
  {
    id: 'hm-6',
    tag: '4-Part Flagship',
    title: 'New Delhi Immersion Sprint',
    city: 'Connaught Place & NCR',
    takeaway: 'Mixed-stream teams run 4-hour live market sprints, debates, and cultural exchange.',
    accent: '#3B82F6',
  },
];

const IMPACT_COUNTERS = [
  { id: 'ic-1', target: 6000, suffix: '+', label: 'Members', color: '#FF5A36' },
  { id: 'ic-2', target: 45, suffix: '+', label: 'Campuses', color: '#3B82F6' },
  { id: 'ic-3', target: 120, suffix: '+', label: 'Showcases', color: '#10B981' },
  { id: 'ic-4', target: 13, suffix: '+', label: 'Ecosystems', color: '#F59E0B' },
];

const MOMENTUM_STEPS = [
  {
    number: '01',
    title: 'Pick Your Track',
    subtitle: 'Free entry across every academic stream and career stage.',
    detail:
      'Step in as a nervous first-year speaker, a campus coordinator, an early-stage builder, or a corporate brand team—zero membership fees.',
  },
  {
    number: '02',
    title: 'Practice & Execute Live',
    subtitle: 'Replace passive lectures with timed mic reps and city sprints.',
    detail:
      'Zap filler words in the 30s Speak Booth, debate on Saturday nights, stress-test startup pitches, or run real store audits across 45+ cities.',
  },
  {
    number: '03',
    title: 'Build Real-World Proof',
    subtitle: 'Graduate with verified deliverables, not empty certificates.',
    detail:
      'Stack speaking streaks, audit scorecards, HR/CA mentor feedback, and national recognition across 45+ partner campuses.',
  },
];

const CONCISE_FAQS = [
  {
    id: 'fq-1',
    question: 'Is InteractUp genuinely free for students and working professionals?',
    answer:
      'Yes. All speaking rooms, the 30s Speak Booth, JAM 2.0 debates, Theatre Group drills, and Connect Circle wellness mixers cost zero rupees.',
  },
  {
    id: 'fq-2',
    question: 'What if I freeze or use too many filler words on mic?',
    answer:
      'Start privately in the 30s Speak Booth, zap your filler habits, then join a 6–8 person beginner fluency batch where everyone practices without judgment.',
  },
  {
    id: 'fq-3',
    question: 'Can non-commerce students join Live Audits and Market Research?',
    answer:
      'Yes. Engineering, Medical, Law, Commerce, and Arts students execute audits together after a short pre-sprint checklist briefing.',
  },
  {
    id: 'fq-4',
    question: 'How quickly can our college or brand partner with InteractUp?',
    answer:
      'Submit a Chapter or Collaboration request directly here or on the Partners & Impact tab—our national committee responds within 48 hours.',
  },
];

const HOME_QUESTS = [
  { id: 'zap_fillers', label: 'Zap all 4 filler words in Workspace A' },
  { id: 'vote_poll', label: 'Vote in the Pick a Side debate poll' },
  { id: 'drag_slider', label: 'Drag the Before vs. After slider' },
  { id: 'explore_map', label: 'Select a hub on the Pan-India map' },
  { id: 'open_register', label: 'Open any event or chapter registration' },
];

const STORAGE_KEY = 'interactup-home-quest-v2';

function loadSavedQuest() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { xp: 0, completed: [], celebrated: false };
    const parsed = JSON.parse(raw);
    return {
      xp: Number(parsed.xp) || 0,
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      celebrated: Boolean(parsed.celebrated),
    };
  } catch {
    return { xp: 0, completed: [], celebrated: false };
  }
}

function formatHMS(sec) {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

// ---------------------------------------------------------------------------
// 3. HELPER VISUAL COMPONENTS
// ---------------------------------------------------------------------------
const WAVE_BASE_HEIGHTS = [0.32, 0.55, 0.4, 0.78, 0.52, 0.92, 0.65, 0.85, 0.48, 0.72, 0.42, 0.6];

function StageWaveformRail({ stageIndex, scrollPct, accentColor }) {
  const prefersReducedMotion = useReducedMotion();
  const stageMeta = [
    { label: 'Stage 1: Mic Shy', muted: true },
    { label: 'Stage 2: Finding Flow', muted: false },
    { label: 'Stage 3: Stage Ready', muted: false, unlocked: true },
  ][stageIndex];

  return (
    <>
      {/* Mobile Compact Sticky Bar */}
      <div className="md:hidden sticky top-16 z-30 bg-[#FFFFFF]/90 dark:bg-[#0E1422]/90 backdrop-blur-md border-b border-[#E2E8F0] dark:border-white/[0.08] px-4 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {stageMeta.unlocked && (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: accentColor }}
            />
          )}
          <span className="font-mono-data text-[11px] font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
            {stageMeta.label}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-end gap-[2px] h-4" aria-hidden="true">
            {WAVE_BASE_HEIGHTS.map((base, idx) => {
              const scale = stageIndex === 0 ? 0.38 : stageIndex === 1 ? 0.72 : 1;
              return (
                <motion.span
                  key={idx}
                  animate={
                    prefersReducedMotion
                      ? { height: Math.round(base * 12) }
                      : {
                          height:
                            stageIndex === 0
                              ? [4, 7 + (idx % 3) * 2, 4]
                              : [base * 14 * scale, Math.max(4, base * 8 * scale), base * 15 * scale],
                        }
                  }
                  transition={{
                    repeat: Infinity,
                    duration: stageIndex === 0 ? 0.45 + (idx % 4) * 0.08 : 0.9 + (idx % 3) * 0.15,
                    ease: 'easeInOut',
                  }}
                  style={{
                    backgroundColor: stageMeta.muted ? '#94A3B8' : accentColor,
                  }}
                  className="w-[2.5px] rounded-full block"
                />
              );
            })}
          </div>
          <span className="font-mono-data text-[10px] text-[#475569] dark:text-[#94A3B8]">
            {scrollPct}%
          </span>
        </div>
      </div>

      {/* Desktop Floating Right-Edge Waveform Pill (xl+ only to guarantee zero collision) */}
      <div
        className="hidden xl:flex fixed right-4 top-24 z-30 items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] shadow-xs pointer-events-none"
        aria-label={`Reading confidence: ${stageMeta.label}`}
      >
        <div className="flex items-end gap-[2.5px] h-5" aria-hidden="true">
          {WAVE_BASE_HEIGHTS.map((base, idx) => {
            const scale = stageIndex === 0 ? 0.36 : stageIndex === 1 ? 0.72 : 1;
            return (
              <motion.span
                key={idx}
                animate={
                  prefersReducedMotion
                    ? { height: Math.round(base * 16) }
                    : {
                        height:
                          stageIndex === 0
                            ? [4, 8 + (idx % 3) * 2, 4]
                            : [base * 18 * scale, Math.max(5, base * 10 * scale), base * 20 * scale],
                      }
                }
                transition={{
                  repeat: Infinity,
                  duration: stageIndex === 0 ? 0.4 + (idx % 4) * 0.08 : 0.85 + (idx % 3) * 0.15,
                  ease: 'easeInOut',
                }}
                style={{
                  backgroundColor: stageMeta.muted ? '#94A3B8' : accentColor,
                }}
                className="w-[3px] rounded-full block transition-colors duration-300"
              />
            );
          })}
        </div>

        <div className="text-left">
          <div className="flex items-center gap-1.5">
            {stageMeta.unlocked && (
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: accentColor }}
              />
            )}
            <span className="font-mono-data text-[11px] font-bold text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap">
              {stageMeta.label}
            </span>
          </div>
          <div className="font-mono-data text-[10px] text-[#475569] dark:text-[#94A3B8]">
            Scroll {scrollPct}%
          </div>
        </div>
      </div>
    </>
  );
}

function HeroStatPill({ target, suffix, label, color, start }) {
  const prefersReducedMotion = useReducedMotion();
  const [num, setNum] = useState(prefersReducedMotion ? target : 0);
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setNum(target);
      return undefined;
    }
    if (!start || hasRunRef.current) return undefined;
    hasRunRef.current = true;
    let raf = null;
    const t0 = performance.now();
    const duration = 1100;

    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setNum(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [start, target, prefersReducedMotion]);

  return (
    <div className="inline-flex items-baseline gap-2 px-3.5 py-2 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08]">
      <span
        className="font-mono-data text-base sm:text-lg font-bold tracking-tight tabular-nums text-[#0F172A] dark:text-[#F8FAFC]"
      >
        {new Intl.NumberFormat('en-US').format(num)}
        <span style={{ color }}>{suffix}</span>
      </span>
      <span className="text-xs font-medium text-[#475569] dark:text-[#8B9AB1]">{label}</span>
    </div>
  );
}

const HERO_STATS = [
  { id: 'hs-1', target: 6000, suffix: '+', label: 'Members', color: '#FF5A36' },
  { id: 'hs-2', target: 45, suffix: '+', label: 'Campuses', color: '#3B82F6' },
  { id: 'hs-3', target: 120, suffix: '+', label: 'Showcases', color: '#10B981' },
];

function CountUpMetric({ target, suffix, label, color }) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [num, setNum] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setNum(target);
      return undefined;
    }
    if (!inView) return undefined;
    let raf = null;
    const start = performance.now();
    const duration = 1000;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setNum(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [inView, target, prefersReducedMotion]);

  return (
    <div
      ref={ref}
      className="card-edge-sweep rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5"
    >
      <div className="font-mono-data tabular-nums text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
        {new Intl.NumberFormat('en-US').format(num)}
        <span style={{ color }}>{suffix}</span>
      </div>
      <div className="text-xs sm:text-sm font-medium text-[#475569] dark:text-[#94A3B8] mt-1">
        {label}
      </div>
    </div>
  );
}

const CONFETTI_DOTS = [
  { x: -70, y: -55, c: '#FF5A36' },
  { x: 64, y: -62, c: '#3B82F6' },
  { x: -84, y: -10, c: '#10B981' },
  { x: 86, y: -14, c: '#F59E0B' },
  { x: -38, y: -88, c: '#F59E0B' },
  { x: 36, y: -86, c: '#FF5A36' },
  { x: -50, y: 34, c: '#3B82F6' },
  { x: 52, y: 32, c: '#10B981' },
  { x: 0, y: -96, c: '#10B981' },
  { x: 14, y: 46, c: '#FF5A36' },
];

const SCROLL_SPY_CHAPTERS = [
  { id: 'beat-hero', label: 'Hero' },
  { id: 'beat-workspaces', label: 'Workspaces' },
  { id: 'beat-manifesto', label: 'Manifesto' },
  { id: 'beat-debate', label: 'Debate' },
  { id: 'beat-transform', label: 'Transform' },
  { id: 'beat-moments', label: 'Moments' },
  { id: 'beat-steps', label: 'Steps' },
];

const SPINE_BEAT_IDS = SCROLL_SPY_CHAPTERS.map((c) => c.id);
const AMBIENT_BEAT_IDS = ['beat-hero', 'beat-debate', 'beat-transform', 'beat-closing'];

const MANIFESTO_WORDS =
  'Most platforms hand out certificates. InteractUp hands you a mic, a pan-India audit, and a stage across 45+ campuses.'.split(
    ' '
  );
const MANIFESTO_ACCENT_WORDS = new Set(['InteractUp', 'mic,', '45+', 'campuses.']);

function SectionHeader({ index, eyebrow, title, description, accentColor, align = 'left' }) {
  return (
    <div className={align === 'center' ? 'text-center max-w-3xl mx-auto' : ''}>
      <div
        className={`inline-flex items-center gap-2.5 ${
          align === 'center' ? 'justify-center' : ''
        }`}
      >
        <span className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1]">
          {index}
        </span>
        <span
          className="font-mono-data text-xs font-semibold uppercase tracking-widest"
          style={{ color: accentColor }}
        >
          {eyebrow}
        </span>
      </div>
      <MaskedHeading className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] mt-2">
        {title}
      </MaskedHeading>
      {description && (
        <p className="mt-2 text-sm sm:text-base text-[#475569] dark:text-[#8B9AB1] leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

function MaskedHeading({ children, className = '', delay = 0 }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div className="overflow-hidden">
      <motion.h2
        initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.h2>
    </div>
  );
}

function ManifestoWord({ word, index, total, progress, accentColor }) {
  const start = (index / total) * 0.78;
  const end = Math.min(1, start + 0.16);
  const opacity = useTransform(progress, [start, end], [0.18, 1]);
  const isHighlighted = MANIFESTO_ACCENT_WORDS.has(word);

  return (
    <motion.span
      style={{
        opacity,
        color: isHighlighted ? accentColor : undefined,
      }}
      className="inline-block mr-[0.28em] transition-colors duration-300"
    >
      {word}
    </motion.span>
  );
}

function ScrollSpyRail({ activeId, accentColor }) {
  return (
    <nav
      aria-label="Page section chapters"
      className="hidden xl:flex fixed left-3 top-1/2 -translate-y-1/2 max-h-[50vh] z-30 flex-col justify-center gap-2.5"
    >
      {SCROLL_SPY_CHAPTERS.map((ch) => {
        const isActive = activeId === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() =>
              document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="group min-h-[28px] flex items-center gap-2.5 text-left rounded-md px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
            aria-label={`Jump to ${ch.label}`}
          >
            <motion.span
              animate={{
                scale: isActive ? 1.35 : 1,
                backgroundColor: isActive ? accentColor : '#64748B',
              }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className={`w-2 h-2 rounded-full block ${isActive ? 'opacity-100' : 'opacity-45 group-hover:opacity-85'}`}
            />
            <span
              style={{ color: isActive ? accentColor : undefined }}
              className={`font-mono-data text-[10px] font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-1 group-hover:opacity-80 group-hover:translate-x-0 text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              {ch.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

// ---------------------------------------------------------------------------
// 4. MAIN HOME PAGE COMPONENT
// ---------------------------------------------------------------------------
export default function Home({
  onNavigate,
  setActiveTab,
  initialAudience = null,
  navTimestamp,
  introComplete = true,
  onAudienceChange,
}) {
  const { role: passRole, passMeta, clearPass, openGate } = useStagePass();
  const prefersReducedMotion = useReducedMotion();

  // Active Audience Mode
  const [activeAudience, setActiveAudience] = useState(
    () =>
      (passRole && AUDIENCE_THEMES[passRole] ? passRole : null) ||
      (initialAudience && AUDIENCE_THEMES[initialAudience] ? initialAudience : 'students')
  );
  const [headlineMode, setHeadlineMode] = useState(() => (passRole ? 'audience' : 'universal'));
  const theme = AUDIENCE_THEMES[activeAudience] || AUDIENCE_THEMES.students;
  const headlineKey = headlineMode === 'universal' ? 'universal' : activeAudience;
  const activeHeadline =
    interactupData.HERO_HEADLINES?.[headlineKey] ||
    interactupData.HERO_HEADLINES?.universal || {
      line1: 'One free stage.',
      line2: 'Four ways to build real momentum.',
      accent: '#FF5A36',
    };

  useEffect(() => {
    if (passRole && AUDIENCE_THEMES[passRole]) {
      setActiveAudience(passRole);
      setHeadlineMode('audience');
    }
  }, [passRole]);

  useEffect(() => {
    if (initialAudience && AUDIENCE_THEMES[initialAudience]) {
      setActiveAudience(initialAudience);
      if (passRole) setHeadlineMode('audience');
    }
  }, [initialAudience, navTimestamp, passRole]);

  useEffect(() => {
    onAudienceChange?.(activeAudience);
  }, [activeAudience, onAudienceChange]);

  // Navigation Helper (compatible with onNavigate and setActiveTab)
  const navigateTo = useCallback(
    (tabId, payload = {}) => {
      if (typeof onNavigate === 'function') {
        onNavigate(tabId, payload);
      } else if (typeof setActiveTab === 'function') {
        setActiveTab(tabId);
      }
    },
    [onNavigate, setActiveTab]
  );

  // Scroll Progress + Waveform Stage State
  const storyboardRef = useRef(null);
  const { scrollYProgress, smoothProgress } = useSmoothProgress();
  const [scrollStage, setScrollStage] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const tabRefs = useRef([]);

  // Track desktop lg+ for opposing split-slide (vertical fallback on mobile)
  const [isDesktopLg, setIsDesktopLg] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktopLg(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll-synced ambient hue shift via custom event (zero React re-renders)
  const handleAmbientBeat = useCallback((beatId) => {
    window.dispatchEvent(new CustomEvent('interactup:stage-beat', { detail: beatId }));
  }, []);
  useStageBeat(AMBIENT_BEAT_IDS, handleAmbientBeat);

  // Transition 1: 3D Perspective Tilt-In on Main Audience Workspace Container
  const workspaceTiltRef = useRef(null);
  const { smoothProgress: tiltProgress } = useSmoothProgress({
    target: workspaceTiltRef,
    offset: ['start end', 'start 0.4'],
  });
  const tiltRotateX = useTransform(tiltProgress, [0, 1], [7, 0]);
  const tiltScale = useTransform(tiltProgress, [0, 1], [0.97, 1]);
  const [tiltSettled, setTiltSettled] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    if (prefersReducedMotion) {
      setTiltSettled(true);
      return undefined;
    }
    return tiltProgress.on('change', (v) => {
      setTiltSettled(v >= 0.985);
    });
  }, [tiltProgress, prefersReducedMotion]);

  // Smooth height animation when swapping Audience Workspaces
  const wsMeasureRef = useRef(null);
  const [wsHeight, setWsHeight] = useState(null);
  useEffect(() => {
    const el = wsMeasureRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const updateHeight = () => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) setWsHeight(Math.round(h));
    };
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeAudience]);

  useEffect(() => {
    return smoothProgress.on('change', (val) => {
      const pct = Math.min(100, Math.max(0, Math.round(val * 100)));
      setScrollPct(pct);
      setScrollStage(pct <= 33 ? 0 : pct <= 74 ? 1 : 2);
    });
  }, [smoothProgress]);

  // Micro-Gamification State (5 Quests + Daily Quests + Floating XP + Insider Sparks)
  const passport = useSyncExternalStore(subscribePassport, getPassportSnapshot);
  const [questState, setQuestState] = useState(loadSavedQuest);
  const [sparkBursts, setSparkBursts] = useState([]);
  const [zapShards, setZapShards] = useState([]);
  const [questOpen, setQuestOpen] = useState(false);
  const fxTimersRef = useRef([]);

  useEffect(() => {
    return () => {
      fxTimersRef.current.forEach((t) => clearTimeout(t));
      fxTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(questState));
    } catch {
      // Ignore storage errors
    }
  }, [questState]);

  const fireSparks = useCallback((x, y) => {
    const id = `${Date.now()}-${Math.random()}`;
    setSparkBursts((prev) => [...prev, { id, x, y }]);
    const t = setTimeout(() => {
      setSparkBursts((prev) => prev.filter((b) => b.id !== id));
    }, 850);
    fxTimersRef.current.push(t);
  }, []);

  const awardXp = useCallback(
    (amount, questId, eventOrNull) => {
      let popX = 130;
      let popY = typeof window !== 'undefined' ? window.innerHeight - 96 : 500;
      if (eventOrNull?.currentTarget) {
        const rect = eventOrNull.currentTarget.getBoundingClientRect();
        popX = Math.min(Math.max(56, rect.left + rect.width / 2), window.innerWidth - 76);
        popY = Math.max(76, rect.top + 8);
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent(GAMIFICATION_FX_EVENT, {
            detail: {
              type: 'xp',
              amount,
              multiplier: 1,
              reason: questId || 'Home exploration',
              x: popX,
              y: popY,
              color: theme.accent,
            },
          })
        );
      }

      setQuestState((prev) => {
        const nextCompleted =
          questId && !prev.completed.includes(questId)
            ? [...prev.completed, questId]
            : prev.completed;
        const justFinishedAll =
          nextCompleted.length === HOME_QUESTS.length && !prev.celebrated;

        if (justFinishedAll) {
          const ts = setTimeout(() => fireSparks(popX, popY), 80);
          fxTimersRef.current.push(ts);
        }

        return {
          xp: prev.xp + amount,
          completed: nextCompleted,
          celebrated: prev.celebrated || justFinishedAll,
        };
      });
    },
    [theme.accent, fireSparks]
  );

  const handleSelectAudience = (audId, e) => {
    setHeadlineMode('audience');
    if (audId === activeAudience) return;
    setActiveAudience(audId);
    awardXp(10, null, e);
  };

  // Workspace A: "Zap the Filler Words" Mini-Game + Topic Draw
  const [clearedFillers, setClearedFillers] = useState([]);
  const [fillerAwardedThisRound, setFillerAwardedThisRound] = useState(false);

  const handleZapFiller = (tokenId, e) => {
    if (clearedFillers.includes(tokenId)) return;
    if (!prefersReducedMotion && e?.currentTarget) {
      const rect = e.currentTarget.getBoundingClientRect();
      const shardId = `${tokenId}-${Date.now()}`;
      setZapShards((prev) => [
        ...prev.slice(-3),
        {
          id: shardId,
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        },
      ]);
      const ts = setTimeout(() => {
        setZapShards((prev) => prev.filter((s) => s.id !== shardId));
      }, 520);
      fxTimersRef.current.push(ts);
    }
    const next = [...clearedFillers, tokenId];
    setClearedFillers(next);
    if (next.length === FILLER_TOKENS.length && !fillerAwardedThisRound) {
      setFillerAwardedThisRound(true);
      awardXp(20, 'zap_fillers', e);
    }
  };

  const handleResetFillers = () => {
    setClearedFillers([]);
    setFillerAwardedThisRound(false);
  };

  const topics = useMemo(() => {
    const src = interactupData.IMPROMPTU_TOPICS;
    if (!Array.isArray(src) || src.length === 0) return FALLBACK_TOPICS;
    return src.map((t, i) => ({
      id: t?.id || `tp-${i}`,
      category: t?.category || 'Impromptu',
      prompt: t?.prompt || FALLBACK_TOPICS[i % FALLBACK_TOPICS.length].prompt,
      angle: t?.angle || FALLBACK_TOPICS[i % FALLBACK_TOPICS.length].angle,
    }));
  }, []);
  const [topicIdx, setTopicIdx] = useState(0);
  const currentTopic = topics[topicIdx % topics.length];

  const handleDrawTopic = (e) => {
    setTopicIdx((prev) => (prev + 1) % topics.length);
    awardXp(10, null, e);
  };

  // Workspace B: Campus Chapter Builder
  const collegePerks = useMemo(() => {
    const src = interactupData.COLLEGE_BENEFITS;
    if (!Array.isArray(src) || src.length === 0) return FALLBACK_COLLEGE_PERKS;
    return src.map((b, i) => ({
      id: `perk-${b?.number || i + 1}`,
      number: b?.number || `0${i + 1}`,
      title: b?.title || FALLBACK_COLLEGE_PERKS[i % FALLBACK_COLLEGE_PERKS.length].title,
      detail: b?.detail || FALLBACK_COLLEGE_PERKS[i % FALLBACK_COLLEGE_PERKS.length].detail,
    }));
  }, []);
  const [selectedPerks, setSelectedPerks] = useState(['perk-01', 'perk-03', 'perk-04']);

  const togglePerk = (id) => {
    setSelectedPerks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Workspace C: Pan-India SVG City Pulse Map + City Filter
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [hoveredCity, setHoveredCity] = useState(null);
  const activeHubCity = hoveredCity || (selectedCity !== 'All Cities' ? selectedCity : 'Pune');
  const activeHubData =
    INDIA_HUBS.find((h) => h.city === activeHubCity) || INDIA_HUBS[3];

  const filteredExecutionProjects = useMemo(() => {
    if (selectedCity === 'All Cities') return EXECUTION_PROJECTS;
    return EXECUTION_PROJECTS.filter((p) => p.cities.includes(selectedCity));
  }, [selectedCity]);

  const handleSelectMapOrCity = (city, e) => {
    setSelectedCity((prev) => (prev === city && city !== 'All Cities' ? 'All Cities' : city));
    awardXp(10, 'explore_map', e);
  };

  // Workspace D: Live Countdown + 15-Second Idea Hook Timer
  const [clashSeconds, setClashSeconds] = useState(2 * 3600 + 14 * 60 + 30);
  useEffect(() => {
    const id = setInterval(() => {
      setClashSeconds((prev) => (prev <= 1 ? 2 * 3600 + 14 * 60 + 30 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const [hookRunning, setHookRunning] = useState(false);
  const [hookSeconds, setHookSeconds] = useState(15);
  const [hookCompleted, setHookCompleted] = useState(false);

  useEffect(() => {
    if (!hookRunning) return undefined;
    const id = setInterval(() => {
      setHookSeconds((prev) => {
        if (prev <= 1) {
          setHookRunning(false);
          setHookCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [hookRunning]);

  // Beat 3: "Pick a Side" Live Debate Poll
  const [pollIdx, setPollIdx] = useState(0);
  const [pollVotes, setPollVotes] = useState({});
  const currentPoll = DEBATE_POLLS[pollIdx % DEBATE_POLLS.length];
  const currentVote = pollVotes[currentPoll.id] || null;

  const handleVotePoll = (side, e) => {
    const firstVote = !pollVotes[currentPoll.id];
    setPollVotes((prev) => ({ ...prev, [currentPoll.id]: side }));
    if (firstVote) {
      awardXp(15, 'vote_poll', e);
    }
  };

  const pollForPct =
    currentVote === 'for'
      ? Math.min(89, currentPoll.forBase + 2)
      : currentVote === 'against'
        ? Math.max(11, currentPoll.forBase - 2)
        : currentPoll.forBase;
  const pollAgainstPct = 100 - pollForPct;

  // Beat 4: "Before vs. After InteractUp" Drag Slider
  const sliderBoxRef = useRef(null);
  const [sliderPct, setSliderPct] = useState(52);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [sliderXpEarned, setSliderXpEarned] = useState(false);
  const sliderCopy = BEFORE_AFTER_COPY[activeAudience] || BEFORE_AFTER_COPY.students;

  const updateSliderFromClientX = useCallback(
    (clientX, targetEl) => {
      if (!sliderBoxRef.current) return;
      const rect = sliderBoxRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const raw = Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100));
      const snapped = Math.abs(raw - 50) <= 2 ? 50 : Math.round(raw);
      setSliderPct(snapped);
      if (!sliderXpEarned && (raw >= 72 || raw <= 28)) {
        setSliderXpEarned(true);
        awardXp(15, 'drag_slider', targetEl ? { currentTarget: targetEl } : null);
      }
    },
    [sliderXpEarned, awardXp]
  );

  useEffect(() => {
    if (!isDraggingSlider) return undefined;
    const onMove = (e) => updateSliderFromClientX(e.clientX, sliderBoxRef.current);
    const onUp = () => setIsDraggingSlider(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isDraggingSlider, updateSliderFromClientX]);

  // Beat 5: Scroll-Velocity Horizontal "Hall of Moments" Strip
  const galleryRef = useRef(null);
  const { smoothProgress: galleryProgress } = useSmoothProgress({
    target: galleryRef,
    offset: ['start end', 'end start'],
  });
  const galleryX = useTransform(galleryProgress, [0, 1], ['2%', '-36%']);

  // Opposite-direction subtle parallax depth
  const parallaxUp = useTransform(smoothProgress, [0, 1], [18, -18]);
  const parallaxDown = useTransform(smoothProgress, [0, 1], [-18, 18]);

  // Scroll-Scrubbed Word-by-Word Manifesto Reveal
  const manifestoRef = useRef(null);
  const { smoothProgress: manifestoProgress } = useSmoothProgress({
    target: manifestoRef,
    offset: ['start 0.85', 'end 0.45'],
  });

  // Sticky Stacking 3-Step Card Deck
  const deckRef = useRef(null);
  const { smoothProgress: deckProgress } = useSmoothProgress({
    target: deckRef,
    offset: ['start 0.25', 'end 0.85'],
  });
  const card1Scale = useTransform(deckProgress, [0, 0.5], [1, 0.94]);
  const card1Opacity = useTransform(deckProgress, [0, 0.5], [1, 0.72]);
  const card2Scale = useTransform(deckProgress, [0.45, 0.95], [1, 0.96]);
  const card2Opacity = useTransform(deckProgress, [0.45, 0.95], [1, 0.82]);

  // Expanding Closing Stage Banner
  const closingRef = useRef(null);
  const { smoothProgress: closingProgress } = useSmoothProgress({
    target: closingRef,
    offset: ['start end', 'end 0.92'],
  });
  const closingScale = useTransform(closingProgress, [0, 1], [0.93, 1]);
  const closingOpacity = useTransform(closingProgress, [0, 1], [0.85, 1]);

  // Left-Edge Scroll-Spy Active Chapter
  const [activeChapterId, setActiveChapterId] = useState('beat-hero');
  useEffect(() => {
    const els = SCROLL_SPY_CHAPTERS.map((c) => document.getElementById(c.id)).filter(Boolean);
    if (els.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapterId(entry.target.id);
          }
        });
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Beat 6: FAQ Accordion + Registration Modal
  const [openFaqId, setOpenFaqId] = useState(CONCISE_FAQS[0].id);
  const [modalConfig, setModalConfig] = useState(null);
  const [modalForm, setModalForm] = useState({
    name: '',
    email: '',
    orgOrStream: '',
    city: '',
  });
  const [modalSubmitted, setModalSubmitted] = useState(false);

  const openModal = (cfg, e) => {
    setModalConfig(cfg);
    setModalSubmitted(false);
    setModalForm({ name: '', email: '', orgOrStream: '', city: '' });
    awardXp(25, 'open_register', e);
  };

  const handleModalSubmit = (e) => {
    e.preventDefault();
    setModalSubmitted(true);
    fireSparks(window.innerWidth / 2, window.innerHeight / 2);
  };

  const questsCompletedCount = questState.completed.length;
  const isInsider = questsCompletedCount === HOME_QUESTS.length;

  return (
    <div className="relative min-h-screen bg-transparent text-[#475569] dark:text-[#94A3B8] [overflow-x:clip]">
      {/* Top 2px Pillar-Colored Scroll Progress Bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, backgroundColor: theme.accent }}
        className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left pointer-events-none transition-colors duration-300"
      />
      {/* =================================================================== */}
      {/* ADAPTIVE ANIMATED BACKGROUND (Dot Grid + Smooth Tint Light Washes)  */}
      {/* =================================================================== */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          style={{
            background: `radial-gradient(circle at center, rgba(${theme.washRgb}, 0.09) 0%, transparent 68%)`,
          }}
          className="absolute -top-24 -left-24 w-[540px] h-[540px] rounded-full transition-all duration-700"
        />
        <div
          style={{
            background: `radial-gradient(circle at center, rgba(${theme.washRgb}, 0.08) 0%, transparent 70%)`,
          }}
          className="absolute top-[420px] -right-32 w-[580px] h-[580px] rounded-full transition-all duration-700"
        />
      </div>

      {/* =================================================================== */}
      {/* UNIQUE FEATURE 1: SCROLL-LINKED "STAGE CONFIDENCE" WAVEFORM RAIL    */}
      {/* =================================================================== */}
      <StageWaveformRail
        stageIndex={scrollStage}
        scrollPct={scrollPct}
        accentColor={theme.accent}
      />

      {/* Desktop Left-Edge Scroll-Spy Chapter Rail */}
      <ScrollSpyRail activeId={activeChapterId} accentColor={theme.accent} />

      {/* Geometric Filler-Word Shards & Confetti Sparks */}
      <div className="fixed inset-0 pointer-events-none z-[115]" aria-hidden="true">
        <AnimatePresence>
          {!prefersReducedMotion &&
            zapShards.map((burst) => (
              <div
                key={burst.id}
                style={{ left: burst.x, top: burst.y }}
                className="fixed -translate-x-1/2 -translate-y-1/2"
              >
                {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
                  const rad = (deg * Math.PI) / 180;
                  const dist = idx % 2 === 0 ? 34 : 24;
                  return (
                    <motion.span
                      key={deg}
                      initial={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
                      animate={{
                        x: Math.round(Math.cos(rad) * dist),
                        y: Math.round(Math.sin(rad) * dist),
                        scale: 0.4,
                        rotate: idx % 2 === 0 ? 90 : -90,
                        opacity: 0,
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      style={{
                        backgroundColor: idx % 2 === 0 ? '#FF5A36' : '#F59E0B',
                      }}
                      className="absolute w-1.5 h-1.5 rounded-[2px] block"
                    />
                  );
                })}
              </div>
            ))}
        </AnimatePresence>

        <AnimatePresence>
          {!prefersReducedMotion &&
            sparkBursts.map((burst) => (
            <div
              key={burst.id}
              style={{ left: burst.x, top: burst.y }}
              className="fixed -translate-x-1/2 -translate-y-1/2"
            >
              {CONFETTI_DOTS.map((d, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                  animate={{ x: d.x, y: d.y, scale: [0.5, 1.15, 0.7], opacity: [1, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                  style={{ backgroundColor: d.c }}
                  className="absolute w-2 h-2 rounded-full block"
                />
              ))}
            </div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Storyboard Wrapper */}
      <div ref={storyboardRef} className="relative z-10 space-y-24 md:space-y-32 pb-24">
        {/* Scroll-Drawn Vertical Stage Spine (xl+ left content gutter) */}
        <StageSpine
          containerRef={storyboardRef}
          beatIds={SPINE_BEAT_IDS}
          smoothProgress={smoothProgress}
          accentColor={theme.accent}
          activeAudience={activeAudience}
        />
        {/* ================================================================= */}
        {/* BEAT 1: REDESIGNED HERO & 4-AUDIENCE SWITCHER                     */}
        {/* ================================================================= */}
        <section id="beat-hero" className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex flex-wrap items-center justify-between gap-3 mb-7"
          >
            <motion.div
              style={{ y: prefersReducedMotion ? 0 : parallaxDown }}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08]"
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-65" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#10B981]" />
              </span>
              <span className="font-mono-data text-[11px] font-bold text-[#475569] dark:text-[#8B9AB1]">
                01 / 07
              </span>
              <span className="font-mono-data text-[11px] sm:text-xs font-semibold tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                INDIA&apos;S FREE STAGE &amp; EXECUTION NETWORK &middot; 6,000+ MEMBERS &middot; 45+ CAMPUSES
              </span>
            </motion.div>

            <motion.div
              style={{ y: prefersReducedMotion ? 0 : parallaxUp }}
              className="flex flex-wrap items-center gap-2"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() =>
                  navigateTo('practice', { subTab: 'booth', focusId: 'speak-booth-panel' })
                }
                style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                className="cta-coral-sheen group inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Launch 30s Speak Booth</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() =>
                  navigateTo('projects', { subTab: 'live', focusId: 'live-projects-panel' })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] text-xs sm:text-sm font-semibold hover:bg-[#F8FAFC] dark:hover:bg-[#162033] transition-colors"
              >
                <span>Explore Projects</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#475569] dark:text-[#94A3B8]" />
              </motion.button>

              <HiddenSpark sparkId="spark-home" accent={theme.accent} />
            </motion.div>
          </motion.div>

          {/* Choreographed Dynamic Masked Hero Headline (zero CLS min-height) */}
          <div
            className="min-h-[5.5rem] sm:min-h-[6.8rem] lg:min-h-[8.6rem] max-w-4xl flex items-start"
            aria-live="polite"
          >
            <AnimatePresence mode="wait">
              <motion.h1
                key={headlineKey}
                className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] leading-[1.08] [text-wrap:balance] w-full"
              >
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    initial={prefersReducedMotion ? { opacity: 0 } : { y: '105%', opacity: 0 }}
                    animate={
                      introComplete
                        ? prefersReducedMotion
                          ? { opacity: 1 }
                          : { y: '0%', opacity: 1 }
                        : prefersReducedMotion
                          ? { opacity: 0 }
                          : { y: '105%', opacity: 0 }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.2 } }
                        : { y: '-105%', opacity: 0, transition: { duration: 0.35, ease: [0.76, 0, 0.24, 1] } }
                    }
                    transition={{ duration: 0.6, delay: 0.0, ease: [0.22, 1, 0.36, 1] }}
                    className="block"
                  >
                    {activeHeadline.line1}
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    initial={prefersReducedMotion ? { opacity: 0 } : { y: '105%', opacity: 0 }}
                    animate={
                      introComplete
                        ? prefersReducedMotion
                          ? { opacity: 1 }
                          : { y: '0%', opacity: 1 }
                        : prefersReducedMotion
                          ? { opacity: 0 }
                          : { y: '105%', opacity: 0 }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.2 } }
                        : { y: '-105%', opacity: 0, transition: { duration: 0.35, ease: [0.76, 0, 0.24, 1] } }
                    }
                    transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    style={{ color: activeHeadline.accent }}
                    className="block transition-colors duration-300"
                  >
                    {activeHeadline.line2}
                  </motion.span>
                </span>
              </motion.h1>
            </AnimatePresence>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.45, delay: 0.22, ease: 'easeOut' }}
            className="mt-5 text-base sm:text-lg text-[#475569] dark:text-[#94A3B8] max-w-2xl leading-relaxed"
          >
            One free community connecting students, college chapters, corporate brand squads, and
            early-stage founders through live speaking practice and pan-India execution.
          </motion.p>

          {/* Post-Curtain Hero Stat Counters */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.45, delay: 0.28, ease: 'easeOut' }}
            className="mt-5 flex flex-wrap items-center gap-2.5"
          >
            {HERO_STATS.map((stat) => (
              <HeroStatPill
                key={stat.id}
                target={stat.target}
                suffix={stat.suffix}
                label={stat.label}
                color={stat.color}
                start={introComplete}
              />
            ))}
          </motion.div>

          {/* Personalized Stage Pass Focus Pill */}
          {passMeta && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4 inline-flex flex-wrap items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-xs"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: passMeta.role.accent }}
              />
              {activeAudience === passRole ? (
                <>
                  <span className="font-mono-data font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Tailored for {passMeta.role.label} &middot; Focus:{' '}
                    <span style={{ color: passMeta.role.accent }}>{passMeta.goal.label}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigateTo(passMeta.goal.tab, passMeta.goal.payload)}
                    style={{
                      backgroundColor: passMeta.role.accent,
                      color: '#0B0F1A',
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono-data text-[11px] font-bold hover:opacity-90 transition-opacity"
                  >
                    <span>Start here</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <span className="text-[#CBD5E1] dark:text-white/15">|</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearPass();
                      setHeadlineMode('universal');
                    }}
                    className="font-mono-data text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => openGate()}
                    className="font-mono-data text-[11px] font-semibold hover:underline"
                    style={{ color: passMeta.role.accent }}
                  >
                    Switch Pass
                  </button>
                </>
              ) : (
                <>
                  <span className="font-mono-data font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Viewing {theme.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveAudience(passRole)}
                    className="font-mono-data text-[11px] font-bold hover:underline"
                    style={{ color: passMeta.role.accent }}
                  >
                    Back to my pass
                  </button>
                </>
              )}
            </motion.div>
          )}

          {/* 4 Prominent Audience Switcher Buttons (Staggered Spring Reveal) */}
          <div className="mt-8">
            <LayoutGroup id="home-audience-switcher">
              <div
                role="tablist"
                aria-label="Select audience workspace"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-2 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08]"
              >
                {AUDIENCE_LIST.map((aud, idx) => {
                  const isActive = aud.id === activeAudience;
                  const Icon = aud.Icon;
                  return (
                    <motion.button
                      key={aud.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive ? 0 : -1}
                      onKeyDown={(e) => {
                        let nextIdx = null;
                        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % AUDIENCE_LIST.length;
                        else if (e.key === 'ArrowLeft')
                          nextIdx = (idx - 1 + AUDIENCE_LIST.length) % AUDIENCE_LIST.length;
                        else if (e.key === 'Home') nextIdx = 0;
                        else if (e.key === 'End') nextIdx = AUDIENCE_LIST.length - 1;
                        if (nextIdx !== null) {
                          e.preventDefault();
                          const targetAud = AUDIENCE_LIST[nextIdx];
                          handleSelectAudience(targetAud.id, e);
                          tabRefs.current[nextIdx]?.focus();
                        }
                      }}
                      initial={{ opacity: 0, y: 16, scale: 0.96 }}
                      animate={
                        introComplete
                          ? { opacity: 1, y: 0, scale: 1 }
                          : { opacity: 0, y: 16, scale: 0.96 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 24,
                        delay: 0.28 + idx * 0.05,
                      }}
                      whileTap={{ scale: 0.96 }}
                      onClick={(e) => handleSelectAudience(aud.id, e)}
                      className={`relative min-h-[44px] rounded-2xl px-4 py-3.5 text-left transition-colors flex items-center gap-3 ${
                        isActive
                          ? 'text-[#0F172A] dark:text-[#F8FAFC]'
                          : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeAudiencePill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className={`absolute inset-0 rounded-2xl border ${aud.pillActiveClass}`}
                          aria-hidden="true"
                        />
                      )}
                      <span
                        style={{
                          backgroundColor: isActive ? aud.accent : 'transparent',
                          color: isActive ? aud.onAccent : aud.accent,
                          borderColor: isActive ? aud.accent : 'var(--line)',
                        }}
                        className="relative z-10 w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="relative z-10 font-display font-bold text-sm leading-tight">
                        {aud.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* =============================================================== */}
          {/* BEAT 2: 4 COMPLETELY DISTINCT AUDIENCE WORKSPACES               */}
          {/* =============================================================== */}
          <div
            id="beat-workspaces"
            ref={workspaceTiltRef}
            style={{ perspective: prefersReducedMotion ? undefined : 1200 }}
            className="scroll-mt-24 mt-8"
          >
            <div className="flex items-center justify-between gap-3 mb-3 px-1">
              <div className="inline-flex items-center gap-2">
                <span className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1]">
                  02 / 07
                </span>
                <span
                  className="font-mono-data text-xs font-semibold uppercase tracking-widest"
                  style={{ color: theme.accent }}
                >
                  TAILORED WORKSPACE
                </span>
              </div>
              <span className="hidden sm:inline font-mono-data text-[11px] text-[#475569] dark:text-[#8B9AB1]">
                Use Left / Right arrows to switch modes
              </span>
            </div>
            <motion.div
              style={
                prefersReducedMotion || tiltSettled
                  ? { transform: 'none' }
                  : {
                      rotateX: tiltRotateX,
                      scale: tiltScale,
                      transformOrigin: 'top center',
                    }
              }
            >
              <motion.div
                animate={{ height: wsHeight || 'auto' }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                }
                className="overflow-hidden rounded-3xl"
              >
                <div ref={wsMeasureRef}>
                  <AnimatePresence mode="wait">
              {/* WORKSPACE A: Students & Young Professionals (Coral #FF5A36) */}
              {activeAudience === 'students' && (
                <motion.div
                  key="ws-students"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className={`card-edge-sweep relative overflow-hidden rounded-3xl bg-[#FFFFFF] dark:bg-[#111624] border border-[#E2E8F0] dark:border-[#FF5A36]/25 p-6 sm:p-8 lg:p-10 shadow-[var(--card-shadow)]`}
                  style={{ borderTop: '4px solid #FF5A36' }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 dark:bg-[#FF5A36]/[0.08]"
                    style={{
                      maskImage: 'radial-gradient(ellipse 80% 55% at 20% 0%, black 0%, transparent 75%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 80% 55% at 20% 0%, black 0%, transparent 75%)',
                    }}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                      <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#B83214] dark:text-[#FF8A70]">
                        WORKSPACE A &middot; STUDENTS &amp; YOUNG PROS
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] mt-1.5">
                        From mic-shy to stage-ready&mdash;for free.
                      </h2>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() =>
                        navigateTo('practice', { subTab: 'booth', focusId: 'speak-booth-panel' })
                      }
                      className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl cta-coral-sheen bg-[#FF5A36] hover:bg-[#e84b28] text-[#0B0F1A] text-sm font-bold shrink-0 transition-colors"
                    >
                      <span>Launch 30s Speak Booth</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </motion.button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Left: UNIQUE FEATURE 2 — "Zap the Filler Words" 10-Second Mini-Game */}
                    <div className="lg:col-span-6 rounded-3xl bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                              Zap the Filler Words (10s Drill)
                            </span>
                            <GoalNudgeTag
                              featureId="zap-fillers"
                              onStartHere={() =>
                                navigateTo('practice', {
                                  subTab: 'booth',
                                  focusId: 'speak-booth-panel',
                                })
                              }
                            />
                          </div>
                          <span className="font-mono-data text-xs font-semibold text-[#B83214] dark:text-[#FF8A70]">
                            {FILLER_TOKENS.length - clearedFillers.length} left
                          </span>
                        </div>

                        <div className="py-6 min-h-[168px] flex flex-col justify-center">
                          {clearedFillers.length === FILLER_TOKENS.length ? (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                              className="space-y-4"
                            >
                              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/[0.08] border border-[#10B981]/30 text-[#047857] dark:text-[#34D399] font-mono-data text-xs font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>100% Crisp Delivery</span>
                              </div>
                              <p className="font-display text-2xl sm:text-[1.65rem] font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                                &ldquo;Leadership is really important for students.&rdquo;
                              </p>
                            </motion.div>
                          ) : (
                            <div className="space-y-3">
                              <p className="text-xs font-mono-data uppercase tracking-wider text-[#475569] dark:text-[#8B9AB1]">
                                Click each Coral filler pill to clean the sentence:
                              </p>
                              <p className="font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-loose">
                                &ldquo;So,{' '}
                                <AnimatePresence mode="popLayout">
                                  {!clearedFillers.includes('um') && (
                                    <motion.button
                                      key="um"
                                      type="button"
                                      exit={{ scale: 0, opacity: 0 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={(e) => handleZapFiller('um', e)}
                                      className="inline-flex items-center px-2.5 py-0.5 mx-0.5 rounded-lg bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border border-[#FF5A36]/40 dark:border-[#FF5A36]/30 text-[#B83214] dark:text-[#FF8A70] font-mono-data text-sm font-bold hover:bg-[#FF5A36] hover:text-[#0B0F1A] transition-colors"
                                    >
                                      [um]
                                    </motion.button>
                                  )}
                                </AnimatePresence>{' '}
                                <AnimatePresence mode="popLayout">
                                  {!clearedFillers.includes('basically') && (
                                    <motion.button
                                      key="basically"
                                      type="button"
                                      exit={{ scale: 0, opacity: 0 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={(e) => handleZapFiller('basically', e)}
                                      className="inline-flex items-center px-2.5 py-0.5 mx-0.5 rounded-lg bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border border-[#FF5A36]/40 dark:border-[#FF5A36]/30 text-[#B83214] dark:text-[#FF8A70] font-mono-data text-sm font-bold hover:bg-[#FF5A36] hover:text-[#0B0F1A] transition-colors"
                                    >
                                      [basically]
                                    </motion.button>
                                  )}
                                </AnimatePresence>{' '}
                                I think,{' '}
                                <AnimatePresence mode="popLayout">
                                  {!clearedFillers.includes('like') && (
                                    <motion.button
                                      key="like"
                                      type="button"
                                      exit={{ scale: 0, opacity: 0 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={(e) => handleZapFiller('like', e)}
                                      className="inline-flex items-center px-2.5 py-0.5 mx-0.5 rounded-lg bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border border-[#FF5A36]/40 dark:border-[#FF5A36]/30 text-[#B83214] dark:text-[#FF8A70] font-mono-data text-sm font-bold hover:bg-[#FF5A36] hover:text-[#0B0F1A] transition-colors"
                                    >
                                      [like]
                                    </motion.button>
                                  )}
                                </AnimatePresence>{' '}
                                leadership is,{' '}
                                <AnimatePresence mode="popLayout">
                                  {!clearedFillers.includes('uh') && (
                                    <motion.button
                                      key="uh"
                                      type="button"
                                      exit={{ scale: 0, opacity: 0 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={(e) => handleZapFiller('uh', e)}
                                      className="inline-flex items-center px-2.5 py-0.5 mx-0.5 rounded-lg bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border border-[#FF5A36]/40 dark:border-[#FF5A36]/30 text-[#B83214] dark:text-[#FF8A70] font-mono-data text-sm font-bold hover:bg-[#FF5A36] hover:text-[#0B0F1A] transition-colors"
                                    >
                                      [uh]
                                    </motion.button>
                                  )}
                                </AnimatePresence>{' '}
                                really important for students.&rdquo;
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#E2E8F0] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={handleResetFillers}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#162033]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </motion.button>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() =>
                            navigateTo('practice', { subTab: 'booth', focusId: 'speak-booth-panel' })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5A36] text-[#0B0F1A] text-xs font-bold hover:bg-[#e84b28] transition-colors"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>Practice Clean Pace in 30s Booth</span>
                        </motion.button>
                      </div>
                    </div>

                    {/* Right: Instant Impromptu Topic Draw + Quick Links */}
                    <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                      <div className="rounded-3xl bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 sm:p-6">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                            Instant Impromptu Topic Draw
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border border-[#FF5A36]/25 text-[#B83214] dark:text-[#FF8A70] font-mono-data text-[11px] font-semibold">
                            {currentTopic.category}
                          </span>
                        </div>

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={currentTopic.id}
                            initial={{ opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -16 }}
                            transition={{ duration: 0.2 }}
                          >
                            <p className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                              &ldquo;{currentTopic.prompt}&rdquo;
                            </p>
                            <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1.5">
                              {currentTopic.angle}
                            </p>
                          </motion.div>
                        </AnimatePresence>

                        <div className="mt-4 flex flex-wrap items-center gap-2.5">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={handleDrawTopic}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] dark:bg-[#1E293B] border border-transparent dark:border-white/15 text-white dark:text-[#F8FAFC] text-xs font-semibold hover:opacity-90 dark:hover:bg-[#293548] transition-colors"
                          >
                            <Shuffle className="w-3.5 h-3.5" />
                            <span>Draw Prompt</span>
                          </motion.button>
                          <button
                            type="button"
                            onClick={() =>
                              navigateTo('practice', {
                                subTab: 'booth',
                                prompt: currentTopic.prompt,
                                focusId: 'speak-booth-panel',
                              })
                            }
                            className="text-xs font-semibold text-[#B83214] dark:text-[#FF8A70] hover:underline"
                          >
                            Speak on this prompt &rarr;
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {STUDENT_QUICK_LINKS.map((link) => (
                          <motion.button
                            key={link.id}
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => navigateTo(link.tab, link.payload)}
                            className="group text-left rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#FF5A36]/50 p-4 transition-colors flex flex-col justify-between"
                          >
                            <div>
                              <h3 className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                                {link.title}
                              </h3>
                              <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                                {link.detail}
                              </p>
                            </div>
                            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#B83214] dark:text-[#FF8A70]">
                              <span>Open</span>
                              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* WORKSPACE B: Colleges & Institutions (Royal Blue #3B82F6) */}
              {activeAudience === 'colleges' && (
                <motion.div
                  key="ws-colleges"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="card-edge-sweep relative overflow-hidden rounded-3xl bg-[#FFFFFF] dark:bg-[#111624] border border-[#E2E8F0] dark:border-[#3B82F6]/25 p-6 sm:p-8 lg:p-10 shadow-[var(--card-shadow)]"
                  style={{ borderTop: '4px solid #3B82F6' }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 dark:bg-[#3B82F6]/[0.08]"
                    style={{
                      maskImage: 'radial-gradient(ellipse 80% 55% at 20% 0%, black 0%, transparent 75%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 80% 55% at 20% 0%, black 0%, transparent 75%)',
                    }}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                      <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#1D4ED8] dark:text-[#7EA6FF]">
                        WORKSPACE B &middot; COLLEGES &amp; EDUCATIONAL INSTITUTIONS
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] mt-1.5">
                        Upgrade campus outcomes with an official InteractUp chapter.
                      </h2>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => navigateTo('partners', { openModal: true })}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-semibold shrink-0 ${AUDIENCE_THEMES.colleges.badgeClass}`}
                    >
                      <span>Partner With Us</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </motion.button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono-data text-[#475569] dark:text-[#94A3B8] mb-1">
                        <span>SELECT 7 PARTNER COLLEGE BENEFITS</span>
                        <span>{selectedPerks.length}/7 ACTIVE</span>
                      </div>
                      {collegePerks.map((perk) => {
                        const checked = selectedPerks.includes(perk.id);
                        return (
                          <motion.button
                            key={perk.id}
                            type="button"
                            whileTap={{ scale: 0.985 }}
                            onClick={() => togglePerk(perk.id)}
                            className={`w-full text-left rounded-2xl border p-4 transition-colors flex items-start gap-3.5 ${
                              checked
                                ? 'bg-[#EFF6FF] dark:bg-[#3B82F6]/[0.08] border-[#3B82F6]/45 dark:border-[#3B82F6]/30'
                                : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08]'
                            }`}
                          >
                            <span
                              className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                checked
                                  ? 'bg-[#2563EB] dark:bg-[#3B82F6] border-[#2563EB] dark:border-[#3B82F6] text-white dark:text-[#0B0F1A]'
                                  : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-[#374054] text-transparent'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                                  {perk.title}
                                </span>
                                <span className="font-mono-data text-[11px] font-semibold text-[#1D4ED8] dark:text-[#7EA6FF]">
                                  {perk.number}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-0.5">
                                {perk.detail}
                              </p>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="lg:col-span-5 rounded-3xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                              Your Campus Chapter Blueprint
                            </span>
                            <GoalNudgeTag featureId="chapter-builder" />
                          </div>
                          <span className="font-mono-data text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/20 text-[#1D4ED8] dark:text-[#7EA6FF]">
                            {selectedPerks.length}/7
                          </span>
                        </div>

                        <div className="py-5">
                          <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            {selectedPerks.length >= 5
                              ? 'Flagship Multi-Stream Chapter'
                              : selectedPerks.length >= 2
                                ? 'Active Competition & Audit Chapter'
                                : 'Starter Campus Chapter'}
                          </h3>
                          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
                            Plug your institution into 45+ active chapters nationwide.
                          </p>

                          <div className="mt-4 space-y-2 min-h-[170px]">
                            {collegePerks
                              .filter((p) => selectedPerks.includes(p.id))
                              .map((p) => (
                                <motion.div
                                  key={p.id}
                                  layout
                                  initial={{ opacity: 0, scale: 0.96 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="flex items-center gap-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0" />
                                  <span>{p.title}</span>
                                </motion.div>
                              ))}
                            {selectedPerks.length === 0 && (
                              <p className="text-sm text-[#475569] dark:text-[#94A3B8] italic py-4">
                                Toggle any benefit on the left to preview your chapter package.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={(e) =>
                          openModal(
                            {
                              title: 'Request Official Chapter',
                              subtitle: `${selectedPerks.length} perks selected · 48h committee reply`,
                              description: `Selected benefits: ${
                                collegePerks
                                  .filter((p) => selectedPerks.includes(p.id))
                                  .map((p) => p.title)
                                  .join(', ') || 'Standard Chapter'
                              }.`,
                              cta: 'Submit Chapter Request',
                              accent: '#3B82F6',
                            },
                            e
                          )
                        }
                        className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A] font-semibold text-sm transition-colors"
                      >
                        <span>Request Official Chapter</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* WORKSPACE C: Companies, Brands & Partners (Emerald #10B981) */}
              {activeAudience === 'companies' && (
                <motion.div
                  key="ws-companies"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="card-edge-sweep relative overflow-hidden rounded-3xl bg-[#FFFFFF] dark:bg-[#111624] border border-[#E2E8F0] dark:border-[#10B981]/25 p-6 sm:p-8 lg:p-10 shadow-[var(--card-shadow)]"
                  style={{ borderTop: '4px solid #10B981' }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 dark:bg-[#10B981]/[0.08]"
                    style={{
                      maskImage: 'radial-gradient(ellipse 80% 55% at 20% 0%, black 0%, transparent 75%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 80% 55% at 20% 0%, black 0%, transparent 75%)',
                    }}
                  />
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
                    <div>
                      <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#047857] dark:text-[#34D399]">
                        WORKSPACE C &middot; COMPANIES, BRANDS &amp; PARTNERS
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] mt-1.5">
                        Vetted youth cohorts executing on-ground across 45+ Indian cities.
                      </h2>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={(e) =>
                        openModal(
                          {
                            title: 'Start Brand Partnership',
                            subtitle: `Focus: ${selectedCity} · Pan-India Field Execution`,
                            description:
                              'Share your Mystery Audit, Fixed Asset, Stock Audit, or Youth Research scope.',
                            cta: 'Submit Partnership Brief',
                            accent: '#10B981',
                          },
                          e
                        )
                      }
                      className="group inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] font-bold text-sm shrink-0 transition-colors"
                    >
                      <span>Start Brand Partnership</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </motion.button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left: UNIQUE FEATURE 3 — Interactive Pan-India SVG City Pulse Map */}
                    <div className="lg:col-span-5 rounded-3xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#34D399]">
                            Pan-India Execution Map
                          </span>
                          <GoalNudgeTag featureId="city-pulse-map" />
                        </div>
                        <span className="font-mono-data text-[11px] text-[#475569] dark:text-[#94A3B8]">
                          Click any city pin (+10 XP)
                        </span>
                      </div>

                      <div className="relative rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-3">
                        <svg
                          viewBox="0 0 340 380"
                          className="w-full h-auto max-h-[300px]"
                          role="img"
                          aria-label="Interactive Pan-India city execution map"
                        >
                          {/* Geometric Stylized India Silhouette */}
                          <polygon
                            points="128,34 162,48 186,86 218,128 278,136 294,166 254,198 222,222 192,268 158,346 138,354 114,296 86,238 58,188 52,152 88,124 104,74"
                            fill="rgba(16, 185, 129, 0.08)"
                            stroke="#10B981"
                            strokeOpacity="0.35"
                            strokeWidth="2"
                            strokeLinejoin="round"
                          />

                          {/* Dashed Hub Links */}
                          {INDIA_CONNECTION_PAIRS.map(([fromCity, toCity]) => {
                            const a = INDIA_HUBS.find((h) => h.city === fromCity);
                            const b = INDIA_HUBS.find((h) => h.city === toCity);
                            if (!a || !b) return null;
                            return (
                              <line
                                key={`${fromCity}-${toCity}`}
                                x1={a.x}
                                y1={a.y}
                                x2={b.x}
                                y2={b.y}
                                stroke="#10B981"
                                strokeOpacity="0.35"
                                strokeWidth="1.5"
                                strokeDasharray="4 4"
                              />
                            );
                          })}

                          {/* Interactive Hub Pins with Pulsing Radar Rings */}
                          {INDIA_HUBS.map((hub) => {
                            const isPinActive =
                              selectedCity === hub.city || hoveredCity === hub.city;
                            return (
                              <g
                                key={hub.city}
                                onClick={(e) => handleSelectMapOrCity(hub.city, e)}
                                onMouseEnter={() => setHoveredCity(hub.city)}
                                onMouseLeave={() => setHoveredCity(null)}
                                className="cursor-pointer"
                              >
                                <circle
                                  cx={hub.x}
                                  cy={hub.y}
                                  r={isPinActive ? 16 : 11}
                                  fill="#10B981"
                                  fillOpacity="0.18"
                                >
                                  <animate
                                    attributeName="r"
                                    values="8;18;8"
                                    dur="2.4s"
                                    repeatCount="indefinite"
                                  />
                                  <animate
                                    attributeName="opacity"
                                    values="0.5;0.1;0.5"
                                    dur="2.4s"
                                    repeatCount="indefinite"
                                  />
                                </circle>
                                <circle
                                  cx={hub.x}
                                  cy={hub.y}
                                  r={isPinActive ? 7 : 5.5}
                                  fill={isPinActive ? '#0F172A' : '#10B981'}
                                  stroke="#FFFFFF"
                                  strokeWidth="2"
                                />
                                <text
                                  x={hub.x + (hub.city === 'Mumbai' ? -44 : 11)}
                                  y={hub.y + (hub.city === 'Pune' ? 14 : 4)}
                                  className="font-mono-data text-[10px] font-bold fill-[#0F172A] dark:fill-[#F8FAFC] select-none"
                                >
                                  {hub.city}
                                </text>
                              </g>
                            );
                          })}
                        </svg>

                        {/* Floating Hub Stat Badge */}
                        <div className="mt-2 rounded-xl bg-[#ECFDF5] dark:bg-[#10B981]/[0.08] border border-[#10B981]/30 dark:border-[#10B981]/25 px-3.5 py-2.5">
                          <div className="font-mono-data text-xs font-bold text-[#047857] dark:text-[#34D399]">
                            {activeHubData.city} &middot; {activeHubData.tracks}
                          </div>
                          <div className="text-[11px] text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                            {activeHubData.status}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Synced City Filter Pills + Reflowing Project Cards */}
                    <div className="lg:col-span-7 space-y-4">
                      <div className="flex flex-wrap gap-2">
                        {CITY_FILTER_PILLS.map((city) => {
                          const active = selectedCity === city;
                          return (
                            <motion.button
                              key={city}
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={(e) => handleSelectMapOrCity(city, e)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                                active
                                  ? 'bg-[#10B981] text-[#0F172A] border-[#10B981]'
                                  : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] text-[#475569] dark:text-[#94A3B8] border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#10B981]/50'
                              }`}
                            >
                              {city !== 'All Cities' && <MapPin className="w-3 h-3" />}
                              <span>{city}</span>
                            </motion.button>
                          );
                        })}
                      </div>

                      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <AnimatePresence mode="popLayout">
                          {filteredExecutionProjects.map((proj) => (
                            <motion.article
                              key={proj.id}
                              layout
                              initial={{ opacity: 0, scale: 0.96 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              transition={{ duration: 0.2 }}
                              className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] border-l-4 border-l-[#10B981] p-4 sm:p-5 flex flex-col justify-between"
                            >
                              <div>
                                <span className="font-mono-data text-[11px] font-bold text-[#047857] dark:text-[#34D399]">
                                  {proj.code}
                                </span>
                                <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                                  {proj.title}
                                </h3>
                                <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1.5 leading-relaxed">
                                  {proj.deliverable}
                                </p>
                              </div>

                              <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-white/[0.08] flex flex-wrap gap-1">
                                {proj.cities.map((c) => (
                                  <span
                                    key={c}
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono-data border ${
                                      selectedCity === c
                                        ? 'bg-[#ECFDF5] dark:bg-[#10B981]/20 border-[#10B981]/40 text-[#047857] dark:text-[#34D399] font-bold'
                                        : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                                    }`}
                                  >
                                    {c}
                                  </span>
                                ))}
                              </div>
                            </motion.article>
                          ))}
                        </AnimatePresence>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* WORKSPACE D: Communities & Entrepreneurs (Amber #F59E0B) */}
              {activeAudience === 'communities' && (
                <motion.div
                  key="ws-communities"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="card-edge-sweep relative overflow-hidden rounded-3xl bg-[#FFFFFF] dark:bg-[#111624] border border-[#E2E8F0] dark:border-[#F59E0B]/25 p-6 sm:p-8 lg:p-10 shadow-[var(--card-shadow)]"
                  style={{ borderTop: '4px solid #F59E0B' }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 dark:bg-[#F59E0B]/[0.08]"
                    style={{
                      maskImage: 'radial-gradient(ellipse 80% 55% at 20% 0%, black 0%, transparent 75%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 80% 55% at 20% 0%, black 0%, transparent 75%)',
                    }}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                      <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#B45309] dark:text-[#FBBF24]">
                        WORKSPACE D &middot; COMMUNITIES, PARTICIPANTS &amp; FOUNDERS
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] mt-1.5">
                        Find your people. Pitch raw ideas. Compete every week.
                      </h2>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/[0.08] border border-[#F59E0B]/35 dark:border-[#F59E0B]/25 text-[#92400E] dark:text-[#FBBF24] text-xs font-semibold shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Next Impromptu Clash Starts In</span>
                      <span className="font-mono-data font-bold">{formatHMS(clashSeconds)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    <div className="lg:col-span-7 space-y-3.5">
                      {ARENA_EVENTS.map((evt) => (
                        <div
                          key={evt.id}
                          className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="font-mono-data text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                              {evt.schedule} &bull; {evt.seats}
                            </div>
                            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                              {evt.title}
                            </h3>
                            <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                              {evt.format}
                            </p>
                            <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1.5">
                              {evt.description}
                            </p>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={(e) =>
                              openModal(
                                {
                                  title: evt.title,
                                  subtitle: `${evt.schedule} · ${evt.format}`,
                                  description: evt.description,
                                  cta: 'Confirm Free Seat',
                                  accent: '#F59E0B',
                                },
                                e
                              )
                            }
                            className="px-4 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#d97706] text-[#0F172A] font-bold text-xs sm:text-sm shrink-0 transition-colors"
                          >
                            Register
                          </motion.button>
                        </div>
                      ))}
                    </div>

                    <div className="lg:col-span-5 rounded-3xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] border-l-4 border-l-[#F59E0B] p-6 flex flex-col justify-between">
                      <div>
                        <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24]">
                          Startup Launch &amp; Blueprint Syndicate
                        </span>
                        <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1.5">
                          15-Second Idea Hook Timer
                        </h3>
                        <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1.5">
                          State your buyer, problem, and edge in 15 seconds flat before stepping into
                          the Pitch Room.
                        </p>

                        <div className="mt-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-5 text-center">
                          <div className="relative inline-flex items-center justify-center w-24 h-24">
                            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
                              <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="5"
                                className="text-[#E2E8F0] dark:text-white/[0.08]"
                              />
                              <motion.circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke={hookSeconds <= 5 && hookRunning ? '#FF5A36' : '#F59E0B'}
                                strokeWidth="5"
                                strokeLinecap="round"
                                strokeDasharray={2 * Math.PI * 40}
                                animate={{
                                  strokeDashoffset: 2 * Math.PI * 40 * (1 - hookSeconds / 15),
                                }}
                                transition={{ duration: 0.25, ease: 'linear' }}
                              />
                            </svg>
                            <div
                              className={`absolute font-mono-data tabular-nums text-2xl font-bold ${
                                hookSeconds <= 5 && hookRunning
                                  ? 'text-[#FF5A36]'
                                  : 'text-[#0F172A] dark:text-[#F8FAFC]'
                              }`}
                            >
                              {String(hookSeconds).padStart(2, '0')}s
                            </div>
                          </div>
                          <div className="mt-4 flex items-center justify-center gap-2.5">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              disabled={hookRunning}
                              onClick={() => {
                                setHookCompleted(false);
                                setHookSeconds(15);
                                setHookRunning(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#d97706] disabled:opacity-60 text-[#0F172A] font-bold text-xs sm:text-sm"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>{hookRunning ? 'Running...' : 'Start 15s Timer'}</span>
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => {
                                setHookRunning(false);
                                setHookCompleted(false);
                                setHookSeconds(15);
                              }}
                              aria-label="Reset 15-second hook timer"
                              className="p-2 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC]"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </motion.button>
                          </div>
                          {hookCompleted && (
                            <motion.div
                              initial={
                                prefersReducedMotion
                                  ? { opacity: 0 }
                                  : { scale: 1.4, rotate: -6, opacity: 0 }
                              }
                              animate={
                                prefersReducedMotion
                                  ? { opacity: 1 }
                                  : { scale: 1, rotate: -2, opacity: 1 }
                              }
                              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/[0.12] border border-[#F59E0B]/40 font-mono-data text-xs font-bold text-[#B45309] dark:text-[#FBBF24]"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Hooked &middot; Take it to the 60s Pitch Room</span>
                            </motion.div>
                          )}
                        </div>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() =>
                          navigateTo('projects', { subTab: 'startup', focusId: 'pitch-timer-panel' })
                        }
                        className="group mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#0F172A] dark:bg-[#1E293B] border border-transparent dark:border-white/15 text-white dark:text-[#F8FAFC] font-semibold text-sm hover:opacity-90 dark:hover:bg-[#293548] transition-colors"
                      >
                        <span>Open Startup Tracks</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* NEW BEAT: SCROLL-SCRUBBED WORD-BY-WORD MANIFESTO REVEAL           */}
        {/* ================================================================= */}
        <section
          id="beat-manifesto"
          ref={manifestoRef}
          className="scroll-mt-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 text-center"
        >
          <motion.div
            style={{ y: prefersReducedMotion ? 0 : parallaxUp }}
            className="inline-flex items-center justify-center gap-2.5 mb-5"
          >
            <span className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1]">
              03 / 07
            </span>
            <span
              style={{ color: theme.accent }}
              className="font-mono-data text-xs font-semibold uppercase tracking-widest"
            >
              THE INTERACTUP PRINCIPLE
            </span>
          </motion.div>
          <p className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-tight tracking-[-0.03em] max-w-4xl mx-auto">
            {MANIFESTO_WORDS.map((word, idx) => (
              <ManifestoWord
                key={`${word}-${idx}`}
                word={word}
                index={idx}
                total={MANIFESTO_WORDS.length}
                progress={manifestoProgress}
                accentColor={theme.accent}
              />
            ))}
          </p>
        </section>

        {/* ================================================================= */}
        {/* BEAT 3: UNIQUE FEATURE 4 — INTERACTIVE "PICK A SIDE" LIVE POLL    */}
        {/* ================================================================= */}
        <section id="beat-debate" className="scroll-mt-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <SectionHeader
              index="04 / 07"
              eyebrow="WEEKLY STAGE ARENA"
              title="Take a stance before stepping onto the mic."
              description="Vote with thousands of campus speakers and jump straight into the booth with your chosen side."
              accentColor={theme.accent}
            />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="border-beam-card card-edge-sweep rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-10 shadow-[var(--card-shadow)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E2E8F0] dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border border-[#FF5A36]/30 dark:border-[#FF5A36]/25 text-[#B83214] dark:text-[#FF8A70] flex items-center justify-center">
                  <Scale className="w-4 h-4" />
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC] block">
                      Pick a Side &middot; Live Debate Poll
                    </span>
                    <GoalNudgeTag
                      featureId="debate-poll"
                      onStartHere={() =>
                        navigateTo('practice', {
                          subTab: 'booth',
                          prompt: currentPoll.prompt,
                          focusId: 'speak-booth-panel',
                        })
                      }
                    />
                  </div>
                  <span className="font-mono-data text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    {currentPoll.tag} &bull; Topic {pollIdx + 1}/{DEBATE_POLLS.length}
                  </span>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setPollIdx((i) => (i + 1) % DEBATE_POLLS.length)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#162033]"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Next Topic</span>
              </motion.button>
            </div>

            <div className="py-7">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={currentPoll.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] text-center max-w-2xl mx-auto"
                >
                  &ldquo;{currentPoll.prompt}&rdquo;
                </motion.h2>
              </AnimatePresence>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-2xl mx-auto">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={(e) => handleVotePoll('for', e)}
                  className={`rounded-2xl border px-5 py-4 font-display font-bold text-sm sm:text-base transition-colors flex items-center justify-between ${
                    currentVote === 'for'
                      ? 'bg-[#FF5A36] border-[#FF5A36] text-[#0B0F1A]'
                      : 'bg-[#F5F7FB] dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#FF5A36]/60'
                  }`}
                >
                  <span>For (Defend It)</span>
                  <span className="font-mono-data text-xs opacity-90">
                    {currentVote ? `${pollForPct}%` : '+15 XP'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={(e) => handleVotePoll('against', e)}
                  className={`rounded-2xl border px-5 py-4 font-display font-bold text-sm sm:text-base transition-colors flex items-center justify-between ${
                    currentVote === 'against'
                      ? 'bg-[#2563EB] dark:bg-[#3B82F6] border-[#2563EB] dark:border-[#3B82F6] text-white dark:text-[#0B0F1A]'
                      : 'bg-[#F5F7FB] dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#3B82F6]/60'
                  }`}
                >
                  <span>Against (Challenge It)</span>
                  <span className="font-mono-data text-xs opacity-90">
                    {currentVote ? `${pollAgainstPct}%` : '+15 XP'}
                  </span>
                </motion.button>
              </div>

              <AnimatePresence>
                {currentVote && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mt-7 max-w-2xl mx-auto space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between font-mono-data text-xs font-bold">
                        <span className="text-[#B83214] dark:text-[#FF8A70]">
                          {pollForPct}% For
                        </span>
                        <span className="text-[#1D4ED8] dark:text-[#7EA6FF]">
                          {pollAgainstPct}% Against
                        </span>
                      </div>
                      <div className="h-3.5 w-full rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/25 overflow-hidden flex border border-[#E2E8F0] dark:border-white/[0.08]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${pollForPct}%`,
                            scaleY: pollForPct >= pollAgainstPct ? [1, 1.18, 1] : 1,
                          }}
                          transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                          className="h-full bg-[#FF5A36]"
                        />
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${pollAgainstPct}%`,
                            scaleY: pollAgainstPct > pollForPct ? [1, 1.18, 1] : 1,
                          }}
                          transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                          className="h-full bg-[#3B82F6]"
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                        {currentPoll.communityTake}
                      </p>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() =>
                          navigateTo('practice', {
                            subTab: 'booth',
                            prompt: currentPoll.prompt,
                            focusId: 'speak-booth-panel',
                            pendingBoothTopic: {
                              prompt: currentPoll.prompt,
                              stance: currentVote === 'for' ? 'For' : 'Against',
                            },
                          })
                        }
                        className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl cta-coral-sheen bg-[#FF5A36] hover:bg-[#e84b28] text-[#0B0F1A] text-xs sm:text-sm font-bold shrink-0 transition-colors"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>Defend your side in the 30s Speak Booth</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </section>

        {/* ================================================================= */}
        {/* BEAT 4: UNIQUE FEATURE 5 — "BEFORE VS. AFTER" DRAG SLIDER         */}
        {/* ================================================================= */}
        <section id="beat-transform" className="scroll-mt-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <SectionHeader
              index="05 / 07"
              eyebrow={`TRANSFORMATION PREVIEW · ${sliderCopy.label}`}
              title="Drag to compare before vs. after InteractUp."
              description="See how structured weekly drills shift outcomes across every stage."
              accentColor={theme.accent}
            />
            <span className="font-mono-data text-xs text-[#475569] dark:text-[#8B9AB1] shrink-0">
              Drag handle (+15 XP)
            </span>
          </div>

          <motion.div
            ref={sliderBoxRef}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0.6, clipPath: 'inset(0 100% 0 0)' }
            }
            whileInView={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, clipPath: 'inset(0 0% 0 0)' }
            }
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            onPointerDown={(e) => {
              setIsDraggingSlider(true);
              updateSliderFromClientX(e.clientX, sliderBoxRef.current);
            }}
            className="relative h-56 sm:h-60 rounded-3xl border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden select-none touch-none bg-[#FFFFFF] dark:bg-[#0E1422]"
          >
            {/* Base Layer: BEFORE */}
            <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-between bg-[#F1F5F9] dark:bg-[#141C2E]">
              <div className="flex items-center justify-end">
                <span className="font-mono-data text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-[#262B38] text-[#475569] dark:text-[#94A3B8]">
                  {sliderCopy.beforeTitle}
                </span>
              </div>
              <div className="text-right max-w-lg ml-auto">
                <p className="font-display text-xl sm:text-2xl font-bold text-[#475569] dark:text-[#94A3B8]">
                  {sliderCopy.beforeText}
                </p>
              </div>
            </div>

            {/* Top Clipped Layer: AFTER INTERACTUP */}
            <div
              style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
              className={`absolute inset-0 p-6 sm:p-10 flex flex-col justify-between ${theme.sliderAfterClass}`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 ${theme.softOverlayClass}`}
              />
              <div className="flex items-center justify-start">
                <span
                  style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                  className="font-mono-data text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full"
                >
                  {sliderCopy.afterTitle}
                </span>
              </div>
              <div className="max-w-lg">
                <p className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {sliderCopy.afterText}
                </p>
              </div>
            </div>

            {/* Vertical Divider + Drag Handle */}
            <div
              style={{ left: `${sliderPct}%`, backgroundColor: theme.accent }}
              className="absolute top-0 bottom-0 w-[3px] -translate-x-1/2 pointer-events-none"
            >
              <div
                style={{ borderColor: theme.accent }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FFFFFF] dark:bg-[#0F172A] border-2 flex items-center justify-center shadow-sm"
              >
                <MoveHorizontal className="w-4 h-4 text-[#0F172A] dark:text-[#F8FAFC]" />
              </div>
            </div>

            {/* Accessible Keyboard/Touch Range Overlay */}
            <input
              type="range"
              min={4}
              max={96}
              value={sliderPct}
              aria-label="Before and after InteractUp comparison slider"
              onChange={(e) => {
                const next = Number(e.target.value);
                setSliderPct(next);
                if (!sliderXpEarned && (next >= 72 || next <= 28)) {
                  setSliderXpEarned(true);
                  awardXp(15, 'drag_slider', { currentTarget: sliderBoxRef.current });
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
            />
          </motion.div>
        </section>

        {/* ================================================================= */}
        {/* BEAT 5: SCROLL-VELOCITY HORIZONTAL "HALL OF MOMENTS" + COUNTERS   */}
        {/* ================================================================= */}
        <section id="beat-moments" ref={galleryRef} className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {IMPACT_COUNTERS.map((c, idx) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <CountUpMetric
                  target={c.target}
                  suffix={c.suffix}
                  label={c.label}
                  color={c.color}
                />
              </motion.div>
            ))}
          </div>

          <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <SectionHeader
                index="06 / 07"
                eyebrow="HALL OF MOMENTS"
                title="Real stages, press simulations, and founder rooms."
                description="Live field highlights filmed and documented across Indian college chapters."
                accentColor={theme.accent}
              />
              <button
                type="button"
                onClick={() => navigateTo('community')}
                className="text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>See all showcases</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-hidden">
              <motion.div
                style={{ x: prefersReducedMotion ? 0 : galleryX }}
                className="flex gap-4 will-change-transform"
              >
                {HALL_OF_MOMENTS.map((item) => (
                  <article
                    key={item.id}
                    className="card-edge-sweep w-[290px] sm:w-[340px] shrink-0 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 flex flex-col justify-between"
                    style={{ borderTop: `3px solid ${item.accent}` }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className="font-mono-data text-[11px] font-bold uppercase"
                          style={{ color: item.accent }}
                        >
                          {item.tag}
                        </span>
                        <span className="font-mono-data text-[11px] text-[#475569] dark:text-[#8B9AB1]">
                          {item.city}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-3 leading-relaxed">
                      {item.takeaway}
                    </p>
                  </article>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* BEAT 6: STICKY DECK FLOW, FAQ ACCORDION & CLOSING STAGE BANNER    */}
        {/* ================================================================= */}
        <section id="beat-steps" className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Sticky Stacking 3-Step Card Deck */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28 h-fit">
              <div className="inline-flex items-center gap-2.5">
                <span className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1]">
                  07 / 07
                </span>
                <span
                  className="font-mono-data text-xs font-semibold uppercase tracking-widest"
                  style={{ color: theme.accent }}
                >
                  HOW MOMENTUM HAPPENS
                </span>
              </div>
              <MaskedHeading className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] leading-[1.12] mt-2">
                Three steps from quiet observer to steady leader.
              </MaskedHeading>
              <p className="mt-4 text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                No long forms or gatekeeping. Start on a mic, ship a live project, and stack proof
                that employers and founders recognize immediately.
              </p>
            </div>

            <div ref={deckRef} className="lg:col-span-7 space-y-6 md:pb-12">
              {MOMENTUM_STEPS.map((st, idx) => {
                const topClass =
                  idx === 0 ? 'md:top-24' : idx === 1 ? 'md:top-28' : 'md:top-32';
                const cardStyle = prefersReducedMotion
                  ? { borderLeft: `4px solid ${theme.accent}` }
                  : idx === 0
                    ? { scale: card1Scale, opacity: card1Opacity, borderLeft: `4px solid ${theme.accent}` }
                    : idx === 1
                      ? { scale: card2Scale, opacity: card2Opacity, borderLeft: `4px solid ${theme.accent}` }
                      : { borderLeft: `4px solid ${theme.accent}` };

                return (
                  <motion.article
                    key={st.number}
                    style={cardStyle}
                    className={`card-edge-sweep md:sticky ${topClass} rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 shadow-sm will-change-transform`}
                  >
                    <span
                      style={{ color: theme.accent }}
                      className="font-mono-data text-xs font-bold uppercase tracking-wider"
                    >
                      STEP {st.number}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                      {st.title}
                    </h3>
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#E2E8F0] mt-1">
                      {st.subtitle}
                    </p>
                    <p className="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
                      {st.detail}
                    </p>
                  </motion.article>
                );
              })}
            </div>
          </div>

          {/* Clean FAQ Accordion (Opposing Split-Slide on Desktop, Vertical on Mobile) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : isDesktopLg
                    ? { opacity: 0, x: -28 }
                    : { opacity: 0, y: 20 }
              }
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-4"
            >
              <span className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#475569] dark:text-[#94A3B8]">
                FAQ
              </span>
              <MaskedHeading className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] mt-2">
                Straight answers before you join.
              </MaskedHeading>
            </motion.div>

            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : isDesktopLg
                    ? { opacity: 0, x: 28 }
                    : { opacity: 0, y: 20 }
              }
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8 space-y-3"
            >
              {CONCISE_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8F9FC] dark:hover:bg-[#162033] transition-colors"
                    >
                      <span className="font-display font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#475569] dark:text-[#94A3B8] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 pt-1 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed border-t border-[#E2E8F0]/70 dark:border-[#262B38]">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Expanding Closing Stage CTA Banner (Clip-Path Wipe + Ambient Coral Beat) */}
          <div id="beat-closing" ref={closingRef} className="scroll-mt-24">
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { clipPath: 'inset(0 100% 0 0)' }
              }
              whileInView={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { clipPath: 'inset(0 0% 0 0)' }
              }
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{
                scale: prefersReducedMotion ? 1 : closingScale,
                opacity: prefersReducedMotion ? 1 : closingOpacity,
                boxShadow: '0 24px 80px -24px rgba(255, 90, 54, 0.22)',
              }}
              className="border-beam-card card-edge-sweep rounded-3xl bg-[#141C2E] text-white p-8 sm:p-12 lg:p-14 border border-white/10 will-change-transform origin-center"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="max-w-2xl">
                  <span
                    style={{ color: theme.accent }}
                    className="font-mono-data text-xs font-semibold uppercase tracking-widest"
                  >
                    100% Free &bull; All Streams &amp; Cities Welcome
                  </span>
                  <MaskedHeading className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-[-0.03em] leading-tight mt-3">
                    Your first 30 seconds on the mic start right here.
                  </MaskedHeading>
                  <p className="mt-3 text-sm sm:text-base text-[#E2E8F0]">
                    Jump into the 30-Second Speak Booth or register for the next weekend arena in
                    seconds.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() =>
                      navigateTo('practice', { subTab: 'booth', focusId: 'speak-booth-panel' })
                    }
                    style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                    className="cta-coral-sheen group inline-flex items-center gap-2.5 px-6 py-4 rounded-2xl font-bold text-sm sm:text-base transition-opacity hover:opacity-90"
                  >
                    <Mic className="w-4 h-4 shrink-0" />
                    <span>Step Into the 30-Second Speak Booth</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={(e) =>
                      openModal(
                        {
                          title: 'Quick Weekend & Chapter Registration',
                          subtitle: `${theme.shortTag} · Free Access`,
                          description:
                            'Reserve your spot for weekend speaking circles, city audits, or campus partnership onboarding.',
                          cta: 'Complete Registration',
                          accent: theme.accent,
                        },
                        e
                      )
                    }
                    className="px-5 py-4 rounded-2xl bg-[#1E293B] hover:bg-[#334155] text-white font-semibold text-sm transition-colors"
                  >
                    Quick Register
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>

      {/* =================================================================== */}
      {/* COMPACT BOTTOM-LEFT HOME QUEST PILL (lg+ Pill / Mobile 44px Ring)   */}
      {/* =================================================================== */}
      <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-5 left-4 sm:left-5 z-40">
        <AnimatePresence>
          {questOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.18 }}
              className="mb-2.5 w-72 sm:w-80 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-4 shadow-md"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                <div>
                  <div className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" style={{ color: theme.accent }} />
                    <span>Home Quests</span>
                  </div>
                  <div className="font-mono-data text-[11px] text-[#475569] dark:text-[#8B9AB1] mt-0.5">
                    {questState.xp} XP &bull; {questsCompletedCount}/5 complete
                  </div>
                </div>
                {isInsider && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/20 border border-[#10B981]/30 text-[#047857] dark:text-[#34D399] font-mono-data text-[10px] font-bold">
                    <Award className="w-3 h-3" />
                    <span>Insider</span>
                  </span>
                )}
              </div>

              <div className="py-3 space-y-2">
                {HOME_QUESTS.map((q) => {
                  const done = questState.completed.includes(q.id);
                  return (
                    <div
                      key={q.id}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs border ${
                        done
                          ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981]/30 text-[#0F172A] dark:text-[#F8FAFC]'
                          : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {done ? (
                        <svg viewBox="0 0 16 16" className="w-4 h-4 text-[#10B981] shrink-0" fill="none" aria-hidden="true">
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
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#E2E8F0] dark:text-[#374054]" />
                      )}
                      <span className={done ? 'font-semibold' : ''}>{q.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Today's 3 Daily Quests (with Stage Pass Goal Quest #1) */}
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-white/[0.08] space-y-1.5">
                <div className="flex items-center justify-between font-mono-data text-[10px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#8B9AB1]">
                  <span>Today&apos;s Daily Quests</span>
                  <span className="text-[#10B981]">{passport.dailyCompleted.length}/3</span>
                </div>
                {passport.dailyQuests.map((dq) => {
                  const done = passport.dailyCompleted.includes(dq.id);
                  return (
                    <button
                      key={dq.id}
                      type="button"
                      onClick={() => {
                        setQuestOpen(false);
                        navigateTo(dq.tab, dq.payload);
                      }}
                      className={`w-full text-left flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[11px] border ${
                        done
                          ? 'bg-[#ECFDF5] dark:bg-[#10B981]/10 border-[#10B981]/30 text-[#0F172A] dark:text-[#F8FAFC]'
                          : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8] hover:border-[#FF5A36]/40'
                      }`}
                    >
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
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 opacity-40" />
                      )}
                      <span className="truncate">{dq.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Full Pill (lg+) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => setQuestOpen((o) => !o)}
          className="hidden lg:inline-flex min-h-[44px] items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold shadow-xs"
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: theme.accent }}
          />
          <span className="font-mono-data font-bold">Explorer XP: {questState.xp}</span>
          <span className="text-[#E2E8F0] dark:text-[#374054]">|</span>
          <span className="font-mono-data">Quests {questsCompletedCount}/5</span>
          {isInsider && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/20 text-[#047857] dark:text-[#34D399] font-mono-data text-[10px] font-bold">
              <Trophy className="w-3 h-3" />
              <span>Insider</span>
            </span>
          )}
          {questOpen ? (
            <ChevronDown className="w-3.5 h-3.5 text-[#475569] dark:text-[#8B9AB1]" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5 text-[#475569] dark:text-[#8B9AB1]" />
          )}
        </motion.button>

        {/* Mobile Compact 44px Circular Progress Button (< lg) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => setQuestOpen((o) => !o)}
          aria-label={`Home Quests: ${questsCompletedCount} of 5 complete, ${questState.xp} XP`}
          className="lg:hidden relative w-11 h-11 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] shadow-sm flex items-center justify-center"
        >
          <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="currentColor"
              className="text-[#E2E8F0] dark:text-white/10"
              strokeWidth="3"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke={theme.accent}
              strokeWidth="3"
              strokeDasharray="87.96"
              strokeDashoffset={87.96 * (1 - questsCompletedCount / HOME_QUESTS.length)}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute font-mono-data text-[10px] font-bold">
            {questsCompletedCount}/5
          </span>
        </motion.button>
      </div>

      {/* =================================================================== */}
      {/* REGISTRATION / CHAPTER / PARTNERSHIP MODAL                          */}
      {/* =================================================================== */}
      <Modal
        isOpen={Boolean(modalConfig)}
        onClose={() => setModalConfig(null)}
        title={modalConfig ? modalConfig.title : ''}
        subtitle={modalConfig ? modalConfig.subtitle : ''}
      >
        {modalConfig && !modalSubmitted && (
          <form onSubmit={handleModalSubmit} className="space-y-4">
            <p className="text-sm text-body leading-relaxed">{modalConfig.description}</p>
            <div>
              <label
                htmlFor="iu-reg-name"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Full Name
              </label>
              <input
                id="iu-reg-name"
                type="text"
                required
                value={modalForm.name}
                onChange={(e) => setModalForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Kabir Mehta"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div>
              <label
                htmlFor="iu-reg-email"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Email Address
              </label>
              <input
                id="iu-reg-email"
                type="email"
                required
                value={modalForm.email}
                onChange={(e) => setModalForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@college.edu or work email"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="iu-reg-org"
                  className="block text-xs font-medium text-heading mb-1.5"
                >
                  College / Brand / Stream
                </label>
                <input
                  id="iu-reg-org"
                  type="text"
                  required
                  value={modalForm.orgOrStream}
                  onChange={(e) => setModalForm((f) => ({ ...f, orgOrStream: e.target.value }))}
                  placeholder="e.g., B.Tech / D2C Brand"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
                />
              </div>
              <div>
                <label
                  htmlFor="iu-reg-city"
                  className="block text-xs font-medium text-heading mb-1.5"
                >
                  City
                </label>
                <input
                  id="iu-reg-city"
                  type="text"
                  required
                  value={modalForm.city}
                  onChange={(e) => setModalForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="e.g., Pune"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
                />
              </div>
            </div>
            <div className="pt-3 flex items-center justify-end gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setModalConfig(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-line bg-canvas text-xs font-semibold text-heading hover:bg-card-subtle"
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.96 }}
                style={{
                  backgroundColor: modalConfig.accent || theme.accent,
                  color: '#0B0F1A',
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold transition-opacity hover:opacity-90"
              >
                {modalConfig.cta || 'Confirm'}
              </motion.button>
            </div>
          </form>
        )}

        {modalConfig && modalSubmitted && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-startups/30 bg-startups-tint flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-startups-text" />
              <div>
                <p className="text-sm font-bold text-heading">
                  Confirmed for {modalForm.name}
                </p>
                <p className="text-xs text-body mt-1 leading-relaxed">
                  Your details for <strong>{modalConfig.title}</strong> have been saved for{' '}
                  {modalForm.email}.
                </p>
              </div>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setModalConfig(null)}
              className="w-full min-h-[44px] py-2.5 rounded-xl border border-line bg-canvas text-xs font-semibold text-heading hover:bg-card-subtle"
            >
              Done
            </motion.button>
          </div>
        )}
      </Modal>
    </div>
  );
}
