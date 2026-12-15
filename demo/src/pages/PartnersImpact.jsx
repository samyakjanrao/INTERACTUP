import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  GraduationCap,
  BarChart3,
  Users,
  Briefcase,
  CheckCircle2,
  Check,
  Copy,
  Award,
  ChevronDown,
  MapPin,
  ArrowRight,
  Clock,
  ShieldCheck,
  Send,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup, useInView, useReducedMotion } from 'framer-motion';
import Modal from '../components/ui/Modal';
import HiddenSpark from '../components/HiddenSpark';
import StatTile from '../components/ui/StatTile';
import ToolShell from '../components/ui/ToolShell';
import { GoalNudgeTag } from '../context/StagePassContext';

// === DEVELOPER 2 & 3 WORKSPACE ===
// Partners & Impact Desk: Campus Chapter & ROI Calculator, Interactive Impact Proof Dashboard,
// Expandable National Core Committee Directory, and Brand Collaboration Selector.

// ---------------------------------------------------------------------------
// 1. PERSISTENCE, BADGES & SELF-CONTAINED DATA
// ---------------------------------------------------------------------------
const PARTNERS_STORAGE_KEY = 'interactup-partners-hub-v1';

const PARTNER_BADGES = [
  { id: 'Campus Champion', label: 'Campus Champion' },
  { id: 'Impact Verified', label: 'Impact Verified' },
  { id: 'Brand Partner', label: 'Brand Partner' },
];

function loadPartnersState() {
  try {
    const raw = localStorage.getItem(PARTNERS_STORAGE_KEY);
    if (!raw) return { xp: 0, badges: [] };
    const p = JSON.parse(raw);
    return {
      xp: Number(p.xp) || 0,
      badges: Array.isArray(p.badges) ? p.badges : [],
    };
  } catch {
    return { xp: 0, badges: [] };
  }
}

const COLLEGE_BENEFITS_LIST = [
  {
    id: 'ben-comp',
    num: '01',
    title: 'Campus Competitions & Debate Leagues',
    detail: 'Turnkey JAM 2.0, Mock Press, and 3-person Casing leagues with national finals slots.',
  },
  {
    id: 'ben-rd',
    num: '02',
    title: 'Skill R&D & Curriculum Modules',
    detail: 'Connect academic faculty research with pan-India primary survey cohorts.',
  },
  {
    id: 'ben-audits',
    num: '03',
    title: 'On-Campus Pan-India Live Audits',
    detail: 'Mystery, Fixed Asset, and Stock audit sprints open across every academic stream.',
  },
  {
    id: 'ben-intern',
    num: '04',
    title: 'Curated Internships & Corporate Referrals',
    detail: 'Priority partner hiring pipelines for top speaking streak and audit performers.',
  },
  {
    id: 'ben-intl',
    num: '05',
    title: 'International Student Delegations',
    detail: 'Cross-border speaking showcases and global testing rooms via InteractUp International.',
  },
  {
    id: 'ben-delhi',
    num: '06',
    title: 'New Delhi University Immersion Priority',
    detail: 'Guaranteed delegate allocations for the 3-day flagship New Delhi edition.',
  },
  {
    id: 'ben-perks',
    num: '07',
    title: 'Zero-Fee Evolving Partner Perks',
    detail: 'Invite-only CA/CFA, AI workflow, and HR leader briefings unlocked for active chapters.',
  },
];

const KPI_STRIP = [
  { id: 'kpi-1', target: 6000, suffix: '+', label: 'Active Members', detail: 'Across UG, PG & early pros', color: '#3B82F6' },
  { id: 'kpi-2', target: 45, suffix: '+', label: 'Partner Campuses', detail: 'Active university chapters', color: '#10B981' },
  { id: 'kpi-3', target: 120, suffix: '+', label: 'Live Showcases', detail: 'Debates, press & pitch rooms', color: '#FF5A36' },
  { id: 'kpi-4', target: 45, suffix: '+', label: 'Indian Cities', detail: 'Metro & Tier-2/3 execution', color: '#F59E0B' },
];

const PROOF_TABS = {
  outcomes: {
    id: 'outcomes',
    label: 'Student Outcomes',
    summary: 'Measured member progression across weekend speaking batches and field projects.',
    bars: [
      { label: 'Stage Confidence Progression (After 4 Weeks)', pct: 88, color: '#3B82F6' },
      { label: 'First-Time Speaker Retention Past Weekend 2', pct: 84, color: '#10B981' },
      { label: 'Active Peer Debate & Casing Participation', pct: 79, color: '#FF5A36' },
      { label: 'Live Audit Completion & Scorecard Quality', pct: 92, color: '#F59E0B' },
    ],
  },
  diversity: {
    id: 'diversity',
    label: 'Stream Diversity',
    summary: 'Pan-stream distribution across InteractUp speaking circles and live audit cohorts.',
    bars: [
      { label: 'Engineering', pct: 28, color: '#3B82F6' },
      { label: 'Management & BBA/MBA', pct: 26, color: '#10B981' },
      { label: 'Commerce & Finance', pct: 20, color: '#F59E0B' },
      { label: 'Law & Policy', pct: 14, color: '#FF5A36' },
      { label: 'Arts, Media & Humanities', pct: 12, color: '#64748B' },
    ],
  },
  reach: {
    id: 'reach',
    label: 'Corporate Reach',
    summary: 'Geographic distribution of student audit runners, chapters, and international cohorts.',
    bars: [
      { label: 'Metro Hubs (Delhi NCR, Mumbai, Bengaluru, Pune, Kolkata)', pct: 52, color: '#10B981' },
      { label: 'Tier-2 / Tier-3 University Cities', pct: 36, color: '#3B82F6' },
      { label: 'Global Roundtables (InteractUp International)', pct: 12, color: '#F59E0B' },
    ],
  },
};

const COMMITTEE_FILTERS = [
  'All Leads',
  'Core Leadership',
  'City & Audit Leads',
  'Mentors & Fluency',
];

const COMMITTEE_LEADS = [
  {
    id: 'lead-1',
    initials: 'IU',
    name: 'National Vision & Ecosystem Desk',
    role: 'Founder & National Vision',
    category: 'Core Leadership',
    city: 'New Delhi',
    domain: 'Strategic Partnerships',
    color: '#3B82F6',
    topics: [
      'University-wide speaking & skill mandates',
      'National sponsor & ecosystem alliances',
      'Flagship New Delhi Immersion keynotes',
    ],
  },
  {
    id: 'lead-2',
    initials: 'SS',
    name: 'Mrs. Shweta Shukla',
    role: 'Fluency & Speaking Lead',
    category: 'Mentors & Fluency',
    city: 'Pan-India Online',
    domain: 'Fluency & Stage Craft',
    color: '#FF5A36',
    topics: [
      'Small-group beginner fluency curriculum',
      '30-Second Speak Booth & filler reduction rubrics',
      'Faculty & student moderator onboarding',
    ],
  },
  {
    id: 'lead-3',
    initials: 'MK',
    name: 'Meera Krishnan',
    role: 'Pan-India Live Audits Lead',
    category: 'City & Audit Leads',
    city: 'Bengaluru',
    domain: 'Field Operations & QA',
    color: '#10B981',
    topics: [
      'Mystery, Fixed Asset & Stock audit deployments',
      'Multi-city observer checklists & photo verification',
      'Corporate retail & brand SLA timelines',
    ],
  },
  {
    id: 'lead-4',
    initials: 'AK',
    name: 'Aarav Kulkarni',
    role: 'Campus Chapters & MOUs Lead',
    category: 'Core Leadership',
    city: 'Pune',
    domain: 'University Relations',
    color: '#3B82F6',
    topics: [
      'Official 7-benefit campus chapter MOUs',
      'Inter-college JAM 2.0 & Casing qualifiers',
      'Placement cell & R&D integration',
    ],
  },
  {
    id: 'lead-5',
    initials: 'SD',
    name: 'Siddharth Deshmukh',
    role: 'Startup & Blueprint Syndicate Lead',
    category: 'City & Audit Leads',
    city: 'Mumbai',
    domain: 'Ventures & Pitching',
    color: '#10B981',
    topics: [
      'Funding expos & 60s pitch arenas',
      'Blueprint Syndicate teardown rooms',
      'Campus youth market validation studies',
    ],
  },
  {
    id: 'lead-6',
    initials: 'AN',
    name: 'Ananya Sen',
    role: 'InteractUp International Lead',
    category: 'Core Leadership',
    city: 'New Delhi & Global',
    domain: 'Global Delegations',
    color: '#F59E0B',
    topics: [
      'Cross-border student roundtables & delegations',
      'Global idea-testing cohorts across timezones',
      'International university exchange tracks',
    ],
  },
];

const COLLAB_MODELS = [
  {
    id: 'collab-audits',
    title: 'Pan-India Field Audits',
    tagline: 'Mystery, Fixed Asset & Stock Audits across 45+ cities',
    turnaround: '7–10 Days',
    deliverables: [
      'Standardized store & branch scorecards with timestamped photo verification',
      'Physical barcode/asset tag reconciliation and SKU stock variance sheets',
      'City-wise executive exception brief compiled within 72 hours of field close',
    ],
    timeline: [
      'Day 1–2: Checklist calibration & cohort briefing',
      'Day 3–7: Simultaneous on-ground visits across target hubs',
      'Day 8–10: QA verification & client-ready insight deck',
    ],
  },
  {
    id: 'collab-activations',
    title: 'Campus Brand Activations',
    tagline: 'Direct youth engagement & product trials across 45+ colleges',
    turnaround: '2 Weeks',
    deliverables: [
      'Trained chapter coordinators managing on-campus product sampling & workshops',
      'Verified student footfall logs and structured post-trial feedback sheets',
      'High-signal campus sentiment analysis across Engineering, Commerce & Arts',
    ],
    timeline: [
      'Day 1–3: Chapter selection & campus coordinator alignment',
      'Day 4–11: On-ground activation sprints & trial capture',
      'Day 12–14: Consolidated campus adoption & conversion readout',
    ],
  },
  {
    id: 'collab-leagues',
    title: 'Sponsored Case & Debate Leagues',
    tagline: 'Branded national competitions, talent pipelines & employer branding',
    turnaround: '3 Weeks',
    deliverables: [
      'Custom problem-statement casing or Mock Press tournament across 45+ campuses',
      'Co-branded live showcases and direct finalist interview shortlists',
      'Employer brand visibility across 6,000+ active speakers and working fellows',
    ],
    timeline: [
      'Week 1: Case prompt design & multi-campus registration launch',
      'Week 2: Regional qualifying rounds & live jury scoring',
      'Week 3: National finals showcase & finalist hiring handoff',
    ],
  },
];

// ---------------------------------------------------------------------------
// 2. COUNT-UP KPI COMPONENT
// ---------------------------------------------------------------------------
function CountUpKpi({ target, suffix, label, detail, color }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    let raf = null;
    const start = performance.now();
    const duration = 1000;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [inView, target]);

  return (
    <div
      ref={ref}
      className="rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-5 sm:p-6"
    >
      <div className="font-mono-data text-3xl sm:text-4xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
        {new Intl.NumberFormat('en-US').format(val)}
        <span style={{ color }}>{suffix}</span>
      </div>
      <div className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC] mt-1.5">
        {label}
      </div>
      <div className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">{detail}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. MAIN PARTNERS & IMPACT COMPONENT
// ---------------------------------------------------------------------------
export default function PartnersImpact({ initialOpenModal = false, navTimestamp }) {
  const [subTab, setSubTab] = useState('chapters'); // 'chapters' | 'impact' | 'committee' | 'brands'

  // Persistent XP & Badges
  const [partnerProgress, setPartnerProgress] = useState(loadPartnersState);
  const [xpPops, setXpPops] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(PARTNERS_STORAGE_KEY, JSON.stringify(partnerProgress));
    } catch {
      // Ignore storage errors
    }
  }, [partnerProgress]);

  const awardPartnerXp = useCallback((amount, badgeName, eventOrEl) => {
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

    setPartnerProgress((prev) => ({
      xp: prev.xp + amount,
      badges:
        badgeName && !prev.badges.includes(badgeName)
          ? [...prev.badges, badgeName]
          : prev.badges,
    }));
  }, []);

  // Zone 1 State: Campus Chapter & ROI Calculator
  const [campusSize, setCampusSize] = useState(1500);
  const [selectedBenefits, setSelectedBenefits] = useState(() =>
    COLLEGE_BENEFITS_LIST.map((b) => b.id)
  );
  const [copiedMou, setCopiedMou] = useState(false);

  const toggleBenefit = (id) => {
    setSelectedBenefits((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const projectedImpact = useMemo(() => {
    const benefitRatio = selectedBenefits.length / COLLEGE_BENEFITS_LIST.length;
    const speakersPerYear = Math.max(
      25,
      Math.round(campusSize * (0.06 + benefitRatio * 0.08))
    );
    const hasAudits = selectedBenefits.includes('ben-audits');
    const auditSeats = Math.max(
      10,
      Math.round(campusSize * (hasAudits ? 0.045 : 0.015) * (0.5 + benefitRatio * 0.5))
    );
    const showcases = 4 + selectedBenefits.length * 2;
    return { speakersPerYear, auditSeats, showcases };
  }, [campusSize, selectedBenefits]);

  const handleCopyMou = async (e) => {
    const chosenTitles = COLLEGE_BENEFITS_LIST.filter((b) =>
      selectedBenefits.includes(b.id)
    ).map((b) => `- ${b.title}`);

    const summary = [
      `InteractUp Official Campus Chapter MOU Summary`,
      `Campus Size: ${campusSize.toLocaleString('en-US')} Students`,
      `Projected Annual Speakers Trained: ${projectedImpact.speakersPerYear}`,
      `Live Corporate Audit Seats Unlocked: ${projectedImpact.auditSeats}`,
      `Annual Showcases & Workshops: ${projectedImpact.showcases}`,
      `Partner Fee: Rs 0 (100% Free Ecosystem)`,
      `Selected Perks (${chosenTitles.length}/7):`,
      ...chosenTitles,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      // Clipboard fallback
    }
    setCopiedMou(true);
    setTimeout(() => setCopiedMou(false), 2000);
    awardPartnerXp(25, 'Campus Champion', e);
  };

  // Zone 2 State: Impact Report Proof Explorer
  const [proofTabId, setProofTabId] = useState('outcomes');
  const [copiedImpact, setCopiedImpact] = useState(false);
  const activeProof = PROOF_TABS[proofTabId] || PROOF_TABS.outcomes;

  const handleCopyImpactSummary = async (e) => {
    const text = [
      `InteractUp (interactup.in) — Executive Impact Summary`,
      `6,000+ Active Members | 45+ Partner Campuses | 120+ Live Showcases | 45+ Indian Cities`,
      `Stream Diversity: Engineering (28%), Management & BBA/MBA (26%), Commerce & Finance (20%), Law & Policy (14%), Arts, Media & Humanities (12%)`,
      `Stage Confidence Progression: 88% | Live Audit Scorecard Quality: 92%`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopiedImpact(true);
    setTimeout(() => setCopiedImpact(false), 2000);
    awardPartnerXp(15, 'Impact Verified', e);
  };

  // Zone 3 State: National Core Committee Directory
  const [committeeFilter, setCommitteeFilter] = useState('All Leads');
  const [expandedLeadId, setExpandedLeadId] = useState(COMMITTEE_LEADS[0].id);

  const filteredCommittee = useMemo(() => {
    if (committeeFilter === 'All Leads') return COMMITTEE_LEADS;
    return COMMITTEE_LEADS.filter((l) => l.category === committeeFilter);
  }, [committeeFilter]);

  // Zone 4 State: Brand Partnerships Selector
  const [selectedCollabId, setSelectedCollabId] = useState(COLLAB_MODELS[0].id);
  const activeCollab =
    COLLAB_MODELS.find((c) => c.id === selectedCollabId) || COLLAB_MODELS[0];

  // Shared Partner Inquiry Modal
  const [modalOpen, setModalOpen] = useState(Boolean(initialOpenModal));
  const [modalSubmitted, setModalSubmitted] = useState(false);
  const [modalSourceBadge, setModalSourceBadge] = useState(null);
  const modalSubmitBtnRef = useRef(null);
  const [partnerForm, setPartnerForm] = useState({
    partnerType: 'College / University Chapter',
    organization: '',
    contactName: '',
    email: '',
    city: '',
    notes: '',
  });

  const openPartnerModal = useCallback(
    ({
      partnerType = 'College / University Chapter',
      notes = '',
      badgeOnSubmit = null,
    } = {}) => {
      setPartnerForm({
        partnerType,
        organization: '',
        contactName: '',
        email: '',
        city: '',
        notes,
      });
      setModalSourceBadge(badgeOnSubmit);
      setModalSubmitted(false);
      setModalOpen(true);
    },
    []
  );

  useEffect(() => {
    if (initialOpenModal) {
      openPartnerModal({ partnerType: 'College / University Chapter' });
    }
  }, [initialOpenModal, navTimestamp, openPartnerModal]);

  const handlePartnerSubmit = (e) => {
    e.preventDefault();
    setModalSubmitted(true);
    awardPartnerXp(25, modalSourceBadge, modalSubmitBtnRef.current);
  };
  const prefersReducedMotion = useReducedMotion();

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
              className="fixed -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A] font-mono-data text-xs font-bold"
            >
              +{pop.amount} XP
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ================================================================= */}
        {/* COMPACT PARTNERS HUD + STICKY GLIDING SUB-TABS                    */}
        {/* ================================================================= */}
        <motion.section
          id="partners-hero-panel"
          tabIndex={-1}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] shadow-[var(--card-shadow)] p-6 sm:p-8 space-y-6 focus:outline-none"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-widest text-[#047857] dark:text-[#34D399]">
                <Layers className="w-3.5 h-3.5 text-[#10B981]" />
                <span>05 / PARTNERS &amp; IMPACT DESK</span>
              </span>
              <div className="overflow-hidden mt-2">
                <motion.h1
                  initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em]"
                >
                  Institutional Impact &amp; Pan-India Partnerships
                </motion.h1>
              </div>
              <p className="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
                Built for college leadership, corporate audit partners, and ecosystem sponsors
                backing measurable youth execution across 45+ cities.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5">
                <StatTile value={45} suffix="+" label="Partner Campuses" accentColor="#10B981" />
                <StatTile value={6000} suffix="+" label="Active Youth" accentColor="#3B82F6" />
                <StatTile value={partnerProgress.xp} suffix=" XP" label="Partner XP" accentColor="#F59E0B" />
              </div>
            </div>

            {/* Partner Explorer Pill */}
            <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 space-y-3 lg:min-w-[360px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                  Partner Explorer
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-data text-xs font-bold px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] tabular-nums">
                    {partnerProgress.xp} XP
                  </span>
                  <HiddenSpark sparkId="spark-partners" accent="#10B981" />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PARTNER_BADGES.map((b) => {
                  const unlocked = partnerProgress.badges.includes(b.id);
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
          <LayoutGroup id="partners-impact-tabs">
            <div
              role="tablist"
              aria-label="Partners and Impact Zones"
              className="inline-flex flex-wrap gap-1"
            >
              {[
                { id: 'chapters', label: 'College Chapters', Icon: GraduationCap, fill: '#3B82F6', textClass: 'text-white dark:text-[#0B0F1A]' },
                { id: 'impact', label: 'Impact Report', Icon: BarChart3, fill: '#10B981', textClass: 'text-[#0B0F1A]' },
                { id: 'committee', label: 'National Committee', Icon: Users, fill: '#3B82F6', textClass: 'text-white dark:text-[#0B0F1A]' },
                { id: 'brands', label: 'Brand Partnerships', Icon: Briefcase, fill: '#10B981', textClass: 'text-[#0B0F1A]' },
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
                        layoutId="partnersImpactSubTab"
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
        {/* SUB-TAB VIEWS                                                     */}
        {/* ================================================================= */}
        <AnimatePresence mode="wait">
          {/* --------------------------------------------------------------- */}
          {/* ZONE 1: COLLEGE CHAPTERS — CAMPUS CHAPTER & ROI CALCULATOR      */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'chapters' && (
            <motion.section
              key="zone-chapters"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left 7 Cols: Interactive Campus Configurator */}
              <div id="partners-campus-panel" className="lg:col-span-7">
                <ToolShell
                  toolCode="TOOL 01"
                  title="Campus Chapter & ROI Calculator"
                  description="Slide campus strength and toggle benefits to compute projected annual speaking and audit impact."
                  Icon={GraduationCap}
                  pillar="emerald"
                  xpReward={20}
                  completed={partnerProgress.badges.includes('Campus Champion')}
                  difficulty={1}
                  timeEstimate="1 min"
                  featureId="campus-roi"
                >
                <div className="space-y-6">

                {/* Campus Size Slider */}
                <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="campus-size-slider"
                      className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      Total Campus Student Strength
                    </label>
                    <span className="font-mono-data text-sm font-bold px-3 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/20 text-[#1D4ED8] dark:text-[#7EA6FF]">
                      {campusSize.toLocaleString('en-US')} Students
                    </span>
                  </div>
                  <input
                    id="campus-size-slider"
                    type="range"
                    min={300}
                    max={5000}
                    step={100}
                    value={campusSize}
                    onChange={(e) => setCampusSize(Number(e.target.value))}
                    className="w-full accent-[#3B82F6] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono-data text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    <span>300</span>
                    <span>2,500</span>
                    <span>5,000+</span>
                  </div>
                </div>

                {/* 7 Toggleable Partner College Benefits */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                    <span>TOGGLE 7 PARTNER COLLEGE BENEFITS</span>
                    <span>{selectedBenefits.length}/7 INCLUDED</span>
                  </div>

                  {COLLEGE_BENEFITS_LIST.map((ben) => {
                    const active = selectedBenefits.includes(ben.id);
                    return (
                      <motion.button
                        key={ben.id}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onClick={() => toggleBenefit(ben.id)}
                        className={`w-full text-left rounded-2xl border p-4 transition-colors flex items-start gap-3.5 ${
                          active
                            ? 'bg-[#EFF6FF] dark:bg-[#3B82F6]/15 border-[#3B82F6]/45'
                            : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08]'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            active
                              ? 'bg-[#2563EB] dark:bg-[#3B82F6] border-[#2563EB] dark:border-[#3B82F6] text-white dark:text-[#0B0F1A]'
                              : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-[#374054] text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                              {ben.title}
                            </span>
                            <span className="font-mono-data text-[11px] font-bold text-[#1D4ED8] dark:text-[#7EA6FF]">
                              {ben.num}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                            {ben.detail}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
                </div>
                </ToolShell>
              </div>

              {/* Right 5 Cols (Sticky): Live Projected Annual Campus Impact Card */}
              <aside className="lg:col-span-5 lg:sticky lg:top-36 h-fit rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] border-t-4 border-t-[#3B82F6] p-6 sm:p-7 space-y-5">
                <div className="pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                  <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                    Live Projection
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                    Projected Annual Campus Impact
                  </h2>
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-medium text-[#475569] dark:text-[#94A3B8]">
                      Estimated Active Speakers Trained / Year
                    </span>
                    <span className="font-mono-data text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {projectedImpact.speakersPerYear}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-medium text-[#475569] dark:text-[#94A3B8]">
                      Live Corporate Audit Seats Unlocked
                    </span>
                    <span className="font-mono-data text-xl font-bold text-[#1D4ED8] dark:text-[#7EA6FF]">
                      {projectedImpact.auditSeats}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-medium text-[#475569] dark:text-[#94A3B8]">
                      Annual Showcases &amp; Workshops Hosted
                    </span>
                    <span className="font-mono-data text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {projectedImpact.showcases}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#ECFDF5] dark:bg-[#10B981]/15 border border-[#10B981]/35 p-4 flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-semibold text-[#047857] dark:text-[#34D399]">
                      Partner Fee
                    </span>
                    <span className="font-mono-data text-sm font-bold text-[#047857] dark:text-[#34D399]">
                      ₹0 (100% Free Ecosystem)
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCopyMou}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#EFF6FF] dark:hover:bg-[#3B82F6]/15"
                  >
                    {copiedMou ? (
                      <>
                        <Check className="w-4 h-4 text-[#10B981]" />
                        <span>Copied! (+25 XP)</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Campus MOU Summary</span>
                      </>
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      openPartnerModal({
                        partnerType: 'College / University Chapter',
                        notes: `Campus Strength: ${campusSize} students | Selected Perks (${selectedBenefits.length}/7): ${COLLEGE_BENEFITS_LIST.filter(
                          (b) => selectedBenefits.includes(b.id)
                        )
                          .map((b) => b.title)
                          .join(', ')}`,
                        badgeOnSubmit: 'Campus Champion',
                      })
                    }
                    className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A] font-semibold text-sm transition-colors"
                  >
                    <span>Request Official Campus Chapter</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </motion.button>
                </div>
              </aside>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 2: IMPACT REPORT — INTERACTIVE PROOF DASHBOARD             */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'impact' && (
            <motion.section
              key="zone-impact"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              {/* Top Animated KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {KPI_STRIP.map((kpi) => (
                  <CountUpKpi
                    key={kpi.id}
                    target={kpi.target}
                    suffix={kpi.suffix}
                    label={kpi.label}
                    detail={kpi.detail}
                    color={kpi.color}
                  />
                ))}
              </div>

              {/* Tabbed Proof Explorer */}
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                  <LayoutGroup id="impact-proof-tabs">
                    <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08]">
                      {Object.values(PROOF_TABS).map((tab) => {
                        const active = tab.id === proofTabId;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setProofTabId(tab.id)}
                            className={`relative px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                              active
                                ? 'text-[#0F172A]'
                                : 'text-[#475569] dark:text-[#94A3B8]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="impactProofTab"
                                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                className="absolute inset-0 rounded-xl bg-[#10B981]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </LayoutGroup>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCopyImpactSummary}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] dark:bg-[#1E293B] border border-transparent dark:border-white/15 text-white dark:text-[#F8FAFC] text-xs font-semibold shrink-0"
                  >
                    {copiedImpact ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>Copied! (+15 XP)</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Executive Impact Summary</span>
                      </>
                    )}
                  </motion.button>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProof.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
                      {activeProof.summary}
                    </p>

                    <div className="space-y-4">
                      {activeProof.bars.map((bar) => (
                        <div key={bar.label} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                              {bar.label}
                            </span>
                            <span
                              className="font-mono-data font-bold"
                              style={{ color: bar.color }}
                            >
                              {bar.pct}%
                            </span>
                          </div>
                          <div className="h-3 rounded-full bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${bar.pct}%` }}
                              transition={{ duration: 0.55, ease: 'easeOut' }}
                              style={{ backgroundColor: bar.color }}
                              className="h-full rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                      {/* Scroll-Drawn SVG Trajectory Line */}
                      <div className="pt-2 flex items-center justify-between gap-4 rounded-2xl bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] px-4 py-3">
                        <span className="font-mono-data text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                          Pan-India Execution Trajectory (2024 &rarr; 2026)
                        </span>
                        <svg width="160" height="28" viewBox="0 0 160 28" fill="none" aria-hidden="true">
                          <motion.path
                            d="M4 24 C 36 22, 58 14, 88 12 C 115 10, 134 5, 156 3"
                            stroke="#10B981"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                            whileInView={{ pathLength: 1 }}
                            viewport={{ once: true, amount: 0.5 }}
                            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </svg>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 3: NATIONAL CORE COMMITTEE — "WHO HANDLES WHAT" DIRECTORY  */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'committee' && (
            <motion.section
              key="zone-committee"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {COMMITTEE_FILTERS.map((cat) => {
                    const active = committeeFilter === cat;
                    return (
                      <motion.button
                        key={cat}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setCommitteeFilter(cat)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A] border-[#3B82F6]'
                            : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8]'
                        }`}
                      >
                        {cat}
                      </motion.button>
                    );
                  })}
                </div>
                <span className="font-mono-data text-xs text-[#475569] dark:text-[#94A3B8]">
                  Click any lead to see exact responsibilities
                </span>
              </div>

              <motion.div layout className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {filteredCommittee.map((lead) => {
                    const isExpanded = expandedLeadId === lead.id;
                    return (
                      <motion.div
                        key={lead.id}
                        layout
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] overflow-hidden"
                      >
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedLeadId(isExpanded ? null : lead.id)}
                          className="w-full p-5 sm:p-6 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F9FC] dark:hover:bg-[#162033] transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <span
                              style={{ backgroundColor: lead.color }}
                              className="w-11 h-11 rounded-2xl text-white font-mono-data text-xs font-bold flex items-center justify-center shrink-0"
                            >
                              {lead.initials}
                            </span>
                            <div>
                              <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A] dark:text-[#F8FAFC]">
                                {lead.role}
                              </h3>
                              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                                {lead.name}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                              <MapPin className="w-3 h-3 text-[#3B82F6]" />
                              <span>{lead.city}</span>
                            </span>
                            <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#1D4ED8] dark:text-[#7EA6FF] font-mono-data text-[11px] font-semibold">
                              {lead.domain}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#475569] dark:text-[#94A3B8] transition-transform ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </button>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: 'easeOut' }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-[#E2E8F0] dark:border-white/[0.08] bg-[#F5F7FB]/80 dark:bg-[#141C2E] flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                  <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#7EA6FF]">
                                    Reach Out To Me For...
                                  </span>
                                  <ul className="mt-2 space-y-1.5">
                                    {lead.topics.map((tp) => (
                                      <li
                                        key={tp}
                                        className="flex items-center gap-2 text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                                      >
                                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                                        <span>{tp}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.97 }}
                                  onClick={() =>
                                    openPartnerModal({
                                      partnerType: `Committee Inquiry · ${lead.domain}`,
                                      notes: `Addressed to: ${lead.name} (${lead.role})`,
                                    })
                                  }
                                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] dark:bg-[#3B82F6] hover:bg-[#1d4ed8] dark:hover:bg-[#60A5FA] text-white dark:text-[#0B0F1A] text-xs font-semibold shrink-0 self-start md:self-center"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>Send Inquiry</span>
                                </motion.button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </motion.section>
          )}

          {/* --------------------------------------------------------------- */}
          {/* ZONE 4: BRAND PARTNERSHIPS — FAST-TRACK COLLABORATION SELECTOR  */}
          {/* --------------------------------------------------------------- */}
          {subTab === 'brands' && (
            <motion.section
              key="zone-brands"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-6"
            >
              {/* 3 Selectable Collaboration Model Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {COLLAB_MODELS.map((model) => {
                  const active = model.id === selectedCollabId;
                  return (
                    <motion.button
                      key={model.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedCollabId(model.id)}
                      className={`text-left rounded-3xl border p-6 flex flex-col justify-between transition-all ${
                        active
                          ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#10B981] border-2'
                          : 'bg-[#FFFFFF] dark:bg-[#0E1422] border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#10B981]/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="inline-flex items-center gap-1.5 font-mono-data text-xs font-bold text-[#047857] dark:text-[#34D399]">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{model.turnaround}</span>
                          </span>
                          <span
                            className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                              active
                                ? 'bg-[#10B981] border-[#10B981] text-[#0F172A]'
                                : 'bg-[#F5F7FB]/80 dark:bg-[#141C2E] border-[#E2E8F0] dark:border-[#374054] text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {model.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
                          {model.tagline}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Dynamic Deliverables & Timeline Preview Panel (Clip-Path Wipe + Goal Nudge) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCollab.id}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0.4, clipPath: 'inset(0 100% 0 0)' }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, clipPath: 'inset(0 0% 0 0)' }
                  }
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="card-edge-sweep rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] border-l-4 border-l-[#10B981] p-6 sm:p-8 space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-white/[0.08]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#34D399]">
                          Selected Model &middot; Turnaround: {activeCollab.turnaround}
                        </span>
                        <GoalNudgeTag featureId="brand-partners" />
                      </div>
                      <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                        {activeCollab.title}
                      </h2>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={(e) => {
                        awardPartnerXp(25, 'Brand Partner', e);
                        openPartnerModal({
                          partnerType: `Corporate Brand Collaboration · ${activeCollab.title}`,
                          notes: `Model: ${activeCollab.title} (${activeCollab.turnaround})`,
                          badgeOnSubmit: 'Brand Partner',
                        });
                      }}
                      className="group inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] font-bold text-sm shrink-0"
                    >
                      <span>Launch Brand Collaboration</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </motion.button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 space-y-3">
                      <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                        Deliverables Included
                      </span>
                      {(activeCollab?.deliverables || []).map((del) => (
                        <div
                          key={del}
                          className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-4 flex items-start gap-3 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                          <span>{del}</span>
                        </div>
                      ))}
                    </div>

                    <div className="lg:col-span-5 space-y-3">
                      <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                        Execution Timeline
                      </span>
                      <div className="rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-5 space-y-3">
                        {(activeCollab?.timeline || []).map((step, idx) => (
                          <div key={step} className="flex items-start gap-3 text-xs sm:text-sm">
                            <span className="font-mono-data font-bold text-[#047857] dark:text-[#34D399]">
                              0{idx + 1}
                            </span>
                            <span className="text-[#475569] dark:text-[#94A3B8]">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* =================================================================== */}
      {/* PARTNER INQUIRY / CHAPTER / BRAND COLLABORATION MODAL               */}
      {/* =================================================================== */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={partnerForm.partnerType}
        subtitle="National committee responds within 48 hours"
      >
        {!modalSubmitted ? (
          <form onSubmit={handlePartnerSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="pi-modal-org"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Institution / Brand Name
              </label>
              <input
                id="pi-modal-org"
                type="text"
                required
                value={partnerForm.organization}
                onChange={(e) =>
                  setPartnerForm((f) => ({ ...f, organization: e.target.value }))
                }
                placeholder="e.g., Symbiosis / Retail Brand Ops"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="pi-modal-name"
                  className="block text-xs font-medium text-heading mb-1.5"
                >
                  Contact Name
                </label>
                <input
                  id="pi-modal-name"
                  type="text"
                  required
                  value={partnerForm.contactName}
                  onChange={(e) =>
                    setPartnerForm((f) => ({ ...f, contactName: e.target.value }))
                  }
                  placeholder="Your full name"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
                />
              </div>
              <div>
                <label
                  htmlFor="pi-modal-city"
                  className="block text-xs font-medium text-heading mb-1.5"
                >
                  City / Hub
                </label>
                <input
                  id="pi-modal-city"
                  type="text"
                  required
                  value={partnerForm.city}
                  onChange={(e) => setPartnerForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="e.g., Pune / Delhi NCR"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="pi-modal-email"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Work / Institutional Email
              </label>
              <input
                id="pi-modal-email"
                type="email"
                required
                value={partnerForm.email}
                onChange={(e) => setPartnerForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="dean@college.edu or team@brand.in"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>

            <div>
              <label
                htmlFor="pi-modal-notes"
                className="block text-xs font-medium text-heading mb-1.5"
              >
                Scope / Pre-Filled Configuration
              </label>
              <textarea
                id="pi-modal-notes"
                rows={3}
                value={partnerForm.notes}
                onChange={(e) => setPartnerForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Share campus size, target cities, or collaboration goals"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-canvas border border-line text-heading"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setModalOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-line bg-canvas text-xs font-semibold text-heading"
              >
                Cancel
              </motion.button>
              <motion.button
                ref={modalSubmitBtnRef}
                type="submit"
                whileTap={{ scale: 0.97 }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#2563EB] dark:bg-[#3B82F6] text-white dark:text-[#0B0F1A] text-xs font-bold hover:opacity-90"
              >
                Submit Inquiry (+25 XP)
              </motion.button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-startups/30 bg-startups-tint flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-startups-text" />
              <div>
                <p className="text-sm font-bold text-heading">
                  Inquiry Logged for {partnerForm.organization}
                </p>
                <p className="text-xs text-body mt-1 leading-relaxed">
                  Our National Core Committee will reply to {partnerForm.email} within 48 hours.
                </p>
              </div>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setModalOpen(false)}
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
