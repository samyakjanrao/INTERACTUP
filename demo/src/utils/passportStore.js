// Shared InteractUp Passport Store
// Unifies XP, Ranks, Badges, Daily Quests, Combo Chains, Tab Stamps, 7-Day Streaks, and Sparks.
import { syncProfileToSupabase } from '../lib/supabase';

export const PASSPORT_EVENT = 'interactup-passport-update';
export const GAMIFICATION_FX_EVENT = 'interactup-gamification-fx';

const PASSPORT_STORAGE_KEY = 'interactup-passport-v2';

export const PASSPORT_RANKS = [
  { name: 'Mic Rookie', minXp: 0, nextXp: 100, nextName: 'Finding Flow' },
  { name: 'Finding Flow', minXp: 100, nextXp: 250, nextName: 'Stage Ready' },
  { name: 'Stage Ready', minXp: 250, nextXp: 500, nextName: 'Nexus Leader' },
  { name: 'Nexus Leader', minXp: 500, nextXp: null, nextName: null },
];

export const DAILY_QUEST_POOL = [
  {
    id: 'dq_fillers',
    label: 'Zap all 4 filler words in Home Workspace A',
    tab: 'home',
    payload: { audience: 'students', focusId: 'beat-workspaces' },
  },
  {
    id: 'dq_booth',
    label: 'Complete a speaking round in the 30s Speak Booth',
    tab: 'practice',
    payload: { subTab: 'booth', focusId: 'speak-booth-panel' },
  },
  {
    id: 'dq_audit',
    label: 'Submit the Mini Mystery Audit field simulation',
    tab: 'projects',
    payload: { subTab: 'live', focusId: 'live-projects-panel' },
  },
  {
    id: 'dq_pitch',
    label: 'Run the 60-Second Startup Pitch Pacer',
    tab: 'projects',
    payload: { subTab: 'startup', focusId: 'pitch-timer-panel' },
  },
  {
    id: 'dq_stack',
    label: 'Lock a Club Stack inside 13+ Ecosystems',
    tab: 'community',
    payload: { focusId: 'community-ecosystems-panel' },
  },
  {
    id: 'dq_campus',
    label: 'Generate a Campus MOU or Partner Inquiry',
    tab: 'partners',
    payload: { focusId: 'partners-campus-panel' },
  },
];

export const ALL_TAB_STAMPS = [
  { id: 'home', label: 'Home', color: '#FF5A36' },
  { id: 'practice', label: 'Arena', color: '#FF5A36' },
  { id: 'projects', label: 'Projects', color: '#3B82F6' },
  { id: 'community', label: 'Community', color: '#F59E0B' },
  { id: 'partners', label: 'Partners', color: '#10B981' },
];

export const SPARK_IDS = [
  'spark-home',
  'spark-practice',
  'spark-projects',
  'spark-community',
  'spark-partners',
];

export const CROSS_SITE_BADGES = [
  {
    id: 'Filler Zapper',
    label: 'Filler Zapper',
    source: 'Home · Workspace A',
    description: 'Clear all 4 filler words in the 10s drill.',
    accent: '#FF5A36',
    softBg: 'bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border-[#FF5A36]/35 text-[#B83214] dark:text-[#FF8A70]',
    tab: 'home',
    payload: { audience: 'students' },
  },
  {
    id: 'Stage Ready',
    label: 'Stage Ready',
    source: 'Practice Arena · Speak Booth',
    description: 'Complete a 30s Live or 10s Demo speaking take.',
    accent: '#FF5A36',
    softBg: 'bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border-[#FF5A36]/35 text-[#B83214] dark:text-[#FF8A70]',
    tab: 'practice',
    payload: { subTab: 'booth', focusId: 'speak-booth-panel' },
  },
  {
    id: 'Field Auditor',
    label: 'Field Auditor',
    source: 'Projects & Startups · Live Projects',
    description: 'Submit the Mini Mystery Audit field simulation.',
    accent: '#3B82F6',
    softBg: 'bg-[#EFF6FF] dark:bg-[#3B82F6]/[0.08] border-[#3B82F6]/35 text-[#1D4ED8] dark:text-[#7EA6FF]',
    tab: 'projects',
    payload: { subTab: 'live', focusId: 'live-projects-panel' },
  },
  {
    id: 'Pitch Tested',
    label: 'Pitch Tested',
    source: 'Projects & Startups · Startup Launch',
    description: 'Complete the 60s Elevator Pitch Pacer clock.',
    accent: '#10B981',
    softBg: 'bg-[#ECFDF5] dark:bg-[#10B981]/[0.08] border-[#10B981]/35 text-[#047857] dark:text-[#34D399]',
    tab: 'projects',
    payload: { subTab: 'startup', focusId: 'pitch-timer-panel' },
  },
  {
    id: 'Stack Builder',
    label: 'Stack Builder',
    source: 'Community & Events · 13+ Ecosystems',
    description: 'Lock your Personal Club Pass with InteractUp wings.',
    accent: '#F59E0B',
    softBg: 'bg-[#FFFBEB] dark:bg-[#F59E0B]/[0.08] border-[#F59E0B]/35 text-[#92400E] dark:text-[#FBBF24]',
    tab: 'community',
    payload: {},
  },
  {
    id: 'Campus Champion',
    label: 'Campus Champion',
    source: 'Partners & Impact · College Chapters',
    description: 'Generate a Campus MOU Summary or submit a Chapter request.',
    accent: '#3B82F6',
    softBg: 'bg-[#EFF6FF] dark:bg-[#3B82F6]/[0.08] border-[#3B82F6]/35 text-[#1D4ED8] dark:text-[#7EA6FF]',
    tab: 'partners',
    payload: {},
  },
  {
    id: 'Quest Master',
    label: 'Quest Master',
    source: 'Daily Quests · 3/3 Completed',
    description: 'Finish all 3 of today’s seeded InteractUp quests.',
    accent: '#F59E0B',
    softBg: 'bg-[#FFFBEB] dark:bg-[#F59E0B]/[0.08] border-[#F59E0B]/35 text-[#92400E] dark:text-[#FBBF24]',
    tab: 'home',
    payload: {},
  },
  {
    id: 'Explorer',
    label: 'Explorer',
    source: 'Passport Stamps · 5/5 Hubs',
    description: 'Visit and stamp all 5 InteractUp hubs.',
    accent: '#10B981',
    softBg: 'bg-[#ECFDF5] dark:bg-[#10B981]/[0.08] border-[#10B981]/35 text-[#047857] dark:text-[#34D399]',
    tab: 'practice',
    payload: {},
  },
  {
    id: 'Spark Hunter',
    label: 'Spark Hunter',
    source: 'Hidden Collectibles · 5/5 Sparks',
    description: 'Discover and collect all 5 hidden stage sparks across hubs.',
    accent: '#FF5A36',
    softBg: 'bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border-[#FF5A36]/35 text-[#B83214] dark:text-[#FF8A70]',
    tab: 'home',
    payload: {},
  },
  {
    id: 'Streak Starter',
    label: 'Streak Starter',
    source: 'Consistency · 3-Day Streak',
    description: 'Earn XP on 3 consecutive days across InteractUp.',
    accent: '#F59E0B',
    softBg: 'bg-[#FFFBEB] dark:bg-[#F59E0B]/[0.08] border-[#F59E0B]/35 text-[#92400E] dark:text-[#FBBF24]',
    tab: 'practice',
    payload: { subTab: 'streak' },
  },
];

let inMemoryFallback = {};

function safeStorageGet(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Blocked localStorage fallback
  }
  return Object.prototype.hasOwnProperty.call(inMemoryFallback, key)
    ? inMemoryFallback[key]
    : null;
}

function safeStorageSet(key, value) {
  inMemoryFallback[key] = value;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore blocked storage errors
  }
}

function safeReadJson(key) {
  const raw = safeStorageGet(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getTodayKey(offsetDays = 0) {
  const d = new Date();
  if (offsetDays !== 0) d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDailyQuestsForDate(dateKey = getTodayKey()) {
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const pool = [...DAILY_QUEST_POOL];
  const chosen = [];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const idx = seed % pool.length;
    chosen.push(pool.splice(idx, 1)[0]);
  }
  return chosen;
}

function computeStreakCount(activeDays = []) {
  const set = new Set(activeDays);
  const today = getTodayKey(0);
  const yesterday = getTodayKey(-1);
  if (!set.has(today) && !set.has(yesterday)) return 0;

  let count = 0;
  let offset = set.has(today) ? 0 : -1;
  while (set.has(getTodayKey(offset))) {
    count += 1;
    offset -= 1;
    if (count > 365) break;
  }
  return count;
}

export function getPassportRank(totalXp) {
  let active = PASSPORT_RANKS[0];
  for (const tier of PASSPORT_RANKS) {
    if (totalXp >= tier.minXp) active = tier;
  }
  if (!active.nextXp) {
    return { ...active, progressPct: 100, xpToNext: 0 };
  }
  const span = active.nextXp - active.minXp;
  const pct = Math.min(100, Math.max(0, Math.round(((totalXp - active.minXp) / span) * 100)));
  return {
    ...active,
    progressPct: pct,
    xpToNext: Math.max(0, active.nextXp - totalXp),
  };
}

const DEFAULT_V2 = () => ({
  version: 2,
  bonusXp: 0,
  extraBadges: [],
  stampedTabs: [],
  collectedSparks: [],
  streakDays: [],
  dailyDate: getTodayKey(),
  dailyCompleted: [],
  dailyBonusAwarded: false,
  stageEntryAwarded: false,
  onboardingXpGranted: false,
  stagePassXpAwarded: false,
  stagePassAwardDate: null,
  comboCount: 0,
  comboExpiresAt: 0,
});

function readV2State() {
  const saved = safeReadJson(PASSPORT_STORAGE_KEY);
  const today = getTodayKey();
  if (!saved || typeof saved !== 'object') {
    return DEFAULT_V2();
  }
  const isNewDay = saved.dailyDate !== today;
  const now = Date.now();
  const comboAlive = Number(saved.comboExpiresAt || 0) > now;
  return {
    version: 2,
    bonusXp: Number(saved.bonusXp) || 0,
    extraBadges: Array.isArray(saved.extraBadges) ? saved.extraBadges : [],
    stampedTabs: Array.isArray(saved.stampedTabs) ? saved.stampedTabs : [],
    collectedSparks: Array.isArray(saved.collectedSparks) ? saved.collectedSparks : [],
    streakDays: Array.isArray(saved.streakDays) ? saved.streakDays.slice(-14) : [],
    dailyDate: today,
    dailyCompleted: isNewDay
      ? []
      : Array.isArray(saved.dailyCompleted)
        ? saved.dailyCompleted
        : [],
    dailyBonusAwarded: isNewDay ? false : Boolean(saved.dailyBonusAwarded),
    stageEntryAwarded: Boolean(saved.stageEntryAwarded),
    onboardingXpGranted: Boolean(
      saved.onboardingXpGranted || saved.stagePassXpAwarded || saved.stagePassAwardDate
    ),
    stagePassXpAwarded: Boolean(
      saved.onboardingXpGranted || saved.stagePassXpAwarded || saved.stagePassAwardDate
    ),
    stagePassAwardDate: typeof saved.stagePassAwardDate === 'string' ? saved.stagePassAwardDate : null,
    comboCount: comboAlive ? Number(saved.comboCount) || 0 : 0,
    comboExpiresAt: comboAlive ? Number(saved.comboExpiresAt) || 0 : 0,
  };
}

function writeV2State(state) {
  safeStorageSet(PASSPORT_STORAGE_KEY, JSON.stringify(state));
}

function readLegacyTotals() {
  const homeV2 = safeReadJson('interactup-home-quest-v2');
  const homeV1 = safeReadJson('interactup-home-quest-v1');
  const studio = safeReadJson('interactup-studio-state-v1');
  const speakingProfile = safeReadJson('interactup-speaking-profile');
  const projects = safeReadJson('interactup-projects-hub-v1');
  const community = safeReadJson('interactup-community-hub-v1');
  const partners = safeReadJson('interactup-partners-hub-v1');

  const homeXp = Math.max(Number(homeV2?.xp) || 0, Number(homeV1?.xp) || 0);
  const studioXp = Math.max(Number(studio?.xp) || 0, Number(speakingProfile?.xp) || 0);
  const projectsXp = Number(projects?.xp) || 0;
  const communityXp = Number(community?.xp) || 0;
  const partnersXp = Number(partners?.xp) || 0;

  const pageBadges = [];
  if (Array.isArray(homeV2?.completed) && homeV2.completed.includes('zap_fillers')) {
    pageBadges.push('Filler Zapper');
  }
  if (
    Boolean(studio?.dailyDrillDone) ||
    Number(studio?.xp) >= 50 ||
    Number(speakingProfile?.sessions) >= 1
  ) {
    pageBadges.push('Stage Ready');
  }
  if (Array.isArray(projects?.badges) && projects.badges.includes('Field Auditor')) {
    pageBadges.push('Field Auditor');
  }
  if (Array.isArray(projects?.badges) && projects.badges.includes('Pitch Tested')) {
    pageBadges.push('Pitch Tested');
  }
  if (Array.isArray(community?.badges) && community.badges.includes('Stack Builder')) {
    pageBadges.push('Stack Builder');
  }
  if (Array.isArray(partners?.badges) && partners.badges.includes('Campus Champion')) {
    pageBadges.push('Campus Champion');
  }

  return {
    legacyXp: homeXp + studioXp + projectsXp + communityXp + partnersXp,
    pageBadges,
  };
}

export function getComboMultiplier(comboCount) {
  if (comboCount >= 3) return 3;
  if (comboCount === 2) return 2;
  return 1;
}

let activeStagePassQuest = null;

export function setStagePassQuest(goalMeta) {
  if (!goalMeta || !goalMeta.goal) {
    activeStagePassQuest = null;
  } else {
    activeStagePassQuest = {
      id: goalMeta.goal.questId || 'dq_fillers',
      label: `Try ${goalMeta.goal.featureName}`,
      tab: goalMeta.goal.tab,
      payload: goalMeta.goal.payload || {},
    };
  }
  notifyPassportUpdate();
}

function getEffectiveDailyQuests(dateKey) {
  const base = getDailyQuestsForDate(dateKey);
  if (!activeStagePassQuest) return base;
  const filtered = base.filter((q) => q.id !== activeStagePassQuest.id);
  return [activeStagePassQuest, ...filtered].slice(0, 3);
}

function buildSnapshot() {
  if (typeof window === 'undefined') {
    return {
      totalXp: 0,
      rank: getPassportRank(0),
      unlockedBadges: [],
      stampedTabs: [],
      collectedSparks: [],
      streakDays: [],
      streakCount: 0,
      last7Days: [],
      dailyQuests: getDailyQuestsForDate(),
      dailyCompleted: [],
      dailyBonusAwarded: false,
      stageEntryAwarded: false,
      comboCount: 0,
      comboMultiplier: 1,
      comboExpiresAt: 0,
    };
  }

  const v2 = readV2State();
  const { legacyXp, pageBadges } = readLegacyTotals();
  const totalXp = legacyXp + v2.bonusXp;
  const rank = getPassportRank(totalXp);

  const badgeSet = new Set([...pageBadges, ...v2.extraBadges]);
  const streakSet = new Set(v2.streakDays);
  const last7Days = [];
  for (let i = -6; i <= 0; i++) {
    const dk = getTodayKey(i);
    last7Days.push({ date: dk, active: streakSet.has(dk) });
  }

  return {
    totalXp,
    rank,
    unlockedBadges: Array.from(badgeSet),
    stampedTabs: v2.stampedTabs,
    collectedSparks: v2.collectedSparks,
    streakDays: v2.streakDays,
    streakCount: computeStreakCount(v2.streakDays),
    last7Days,
    dailyQuests: getEffectiveDailyQuests(v2.dailyDate),
    dailyCompleted: v2.dailyCompleted,
    dailyBonusAwarded: v2.dailyBonusAwarded,
    stageEntryAwarded: v2.stageEntryAwarded,
    comboCount: v2.comboCount,
    comboMultiplier: getComboMultiplier(v2.comboCount),
    comboExpiresAt: v2.comboExpiresAt,
  };
}

let cachedSnapshot = buildSnapshot();
const listeners = new Set();

function emitFx(fxPayload) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(GAMIFICATION_FX_EVENT, { detail: fxPayload }));
}

export function notifyPassportUpdate() {
  cachedSnapshot = buildSnapshot();
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  });
  if (typeof window !== 'undefined') {
    queueMicrotask(() => {
      window.dispatchEvent(new Event(PASSPORT_EVENT));
    });
  }
}

export function subscribePassport(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPassportSnapshot() {
  return cachedSnapshot;
}

export function getRank(totalXp) {
  return getPassportRank(totalXp);
}

function resolveCoords(source) {
  if (source && typeof source.x === 'number' && typeof source.y === 'number') {
    return { x: source.x, y: source.y };
  }
  const el = source?.currentTarget || (source instanceof Element ? source : null);
  if (el && typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect();
    return {
      x: Math.min(Math.max(70, rect.left + rect.width / 2), window.innerWidth - 70),
      y: Math.max(84, rect.top + 8),
    };
  }
  if (typeof window !== 'undefined') {
    return { x: window.innerWidth - 130, y: 92 };
  }
  return { x: 200, y: 100 };
}

export function unlockBadge(badgeId) {
  const prevSnap = cachedSnapshot;
  const v2 = readV2State();
  if (prevSnap.unlockedBadges.includes(badgeId) || v2.extraBadges.includes(badgeId)) {
    return false;
  }
  v2.extraBadges = [...v2.extraBadges, badgeId];
  writeV2State(v2);
  notifyPassportUpdate();

  const meta = CROSS_SITE_BADGES.find((b) => b.id === badgeId) || {
    id: badgeId,
    label: badgeId,
    accent: '#FF5A36',
    description: 'Achievement unlocked.',
  };
  emitFx({
    type: 'badge',
    badge: meta,
  });
  return true;
}

export function awardXP(baseAmount, reasonOrOpts = 'Activity', source = null, opts = {}) {
  const safeBase = Math.max(0, Number(baseAmount) || 0);
  if (safeBase === 0) return 0;

  let resolvedReason = 'Activity';
  let resolvedSource = source;
  let resolvedOpts = opts || {};

  if (reasonOrOpts && typeof reasonOrOpts === 'object') {
    resolvedReason = reasonOrOpts.source || 'Activity';
    resolvedSource = reasonOrOpts.origin || source;
    resolvedOpts = {
      ...resolvedOpts,
      color: reasonOrOpts.pillar || reasonOrOpts.color || resolvedOpts.color,
      skipCombo: reasonOrOpts.skipCombo ?? resolvedOpts.skipCombo,
      silentBurst: reasonOrOpts.silentBurst ?? resolvedOpts.silentBurst,
    };
  } else if (typeof reasonOrOpts === 'string') {
    resolvedReason = reasonOrOpts;
  }

  const prevSnap = cachedSnapshot;
  const v2 = readV2State();
  const now = Date.now();
  const withinCombo = v2.comboExpiresAt > now;
  const nextComboCount = resolvedOpts.skipCombo
    ? v2.comboCount
    : withinCombo
      ? Math.min(3, v2.comboCount + 1)
      : 1;
  const mult = resolvedOpts.skipCombo ? 1 : nextComboCount;
  const comboBonus = !resolvedOpts.skipCombo && nextComboCount > 1 ? nextComboCount * 2 : 0;
  const finalAmount = safeBase + comboBonus;

  v2.bonusXp += finalAmount;
  if (!resolvedOpts.skipCombo) {
    v2.comboCount = nextComboCount;
    v2.comboExpiresAt = now + 25000;
  }
  const today = getTodayKey();
  const wasTodayRecorded = v2.streakDays.includes(today);
  if (!wasTodayRecorded) {
    v2.streakDays = [...v2.streakDays, today].slice(-14);
  }
  writeV2State(v2);
  notifyPassportUpdate();

  const nextSnap = cachedSnapshot;
  const coords = resolveCoords(resolvedSource);

  syncProfileToSupabase({
    xp: nextSnap.totalXp,
    badges: nextSnap.unlockedBadges,
    streak_days: nextSnap.streakCount,
  });

  if (!resolvedOpts.silentBurst) {
    emitFx({
      type: 'xp',
      amount: finalAmount,
      multiplier: mult,
      reason: resolvedReason,
      x: coords.x,
      y: coords.y,
      color: resolvedOpts.color || '#FF5A36',
    });
  }

  if (nextSnap.rank.name !== prevSnap.rank.name) {
    emitFx({
      type: 'rankup',
      oldRank: prevSnap.rank,
      rank: nextSnap.rank,
      totalXp: nextSnap.totalXp,
    });
  }

  // Streak milestone toasts at 3, 7, 14 days + Streak Starter badge
  if (!wasTodayRecorded) {
    if (nextSnap.streakCount === 3 || nextSnap.streakCount === 7 || nextSnap.streakCount === 14) {
      emitFx({
        type: 'toast',
        title: `${nextSnap.streakCount}-Day Streak Milestone`,
        subtitle: 'Consistent stage energy across InteractUp.',
        accent: '#F59E0B',
      });
    }
    if (nextSnap.streakCount >= 3) {
      unlockBadge('Streak Starter');
    }
  }

  return finalAmount;
}

export function completeQuest(questId, source = null) {
  const v2 = readV2State();
  const todayQuests = getEffectiveDailyQuests(v2.dailyDate);
  const matching = todayQuests.find((q) => q.id === questId);
  if (!matching || v2.dailyCompleted.includes(questId)) {
    return false;
  }
  v2.dailyCompleted = [...v2.dailyCompleted, questId];
  const allThreeDone = todayQuests.every((q) => v2.dailyCompleted.includes(q.id));
  const shouldAwardBonus = allThreeDone && !v2.dailyBonusAwarded;
  if (shouldAwardBonus) {
    v2.dailyBonusAwarded = true;
  }
  writeV2State(v2);
  notifyPassportUpdate();

  emitFx({
    type: 'toast',
    title: 'Daily Quest Complete',
    subtitle: matching.label,
    accent: '#10B981',
  });

  if (shouldAwardBonus) {
    awardXP(50, 'Daily Quest Master Bonus', source, { skipCombo: true, color: '#F59E0B' });
    unlockBadge('Quest Master');
  }
  return true;
}

export function stampTab(tabId) {
  if (!ALL_TAB_STAMPS.some((t) => t.id === tabId)) return false;
  const v2 = readV2State();
  if (v2.stampedTabs.includes(tabId)) return false;

  v2.stampedTabs = [...v2.stampedTabs, tabId];
  writeV2State(v2);
  notifyPassportUpdate();

  awardXP(10, `Stamped ${tabId}`, null, { skipCombo: true, silentBurst: true });
  if (v2.stampedTabs.length >= ALL_TAB_STAMPS.length) {
    unlockBadge('Explorer');
  }
  return true;
}

export function collectSpark(sparkId, sourceEl = null) {
  if (!SPARK_IDS.includes(sparkId)) return false;
  const v2 = readV2State();
  if (v2.collectedSparks.includes(sparkId)) return false;

  v2.collectedSparks = [...v2.collectedSparks, sparkId];
  writeV2State(v2);
  notifyPassportUpdate();

  const coords = resolveCoords(sourceEl);
  emitFx({
    type: 'spark',
    sparkId,
    x: coords.x,
    y: coords.y,
    count: v2.collectedSparks.length,
    total: SPARK_IDS.length,
  });

  awardXP(15, 'Hidden Spark Found', coords, { color: '#F59E0B' });
  if (v2.collectedSparks.length >= SPARK_IDS.length) {
    unlockBadge('Spark Hunter');
  }
  return true;
}

export function awardStageEntryBonus() {
  const v2 = readV2State();
  if (v2.stageEntryAwarded) return false;
  v2.stageEntryAwarded = true;
  writeV2State(v2);
  notifyPassportUpdate();
  awardXP(25, 'Stage Entry Bonus', null, { color: '#FF5A36' });
  return true;
}

const STAGE_PASS_XP_KEY = 'interactup:stagepass:xp:awarded';
let stagePassXpGuard = false;

export function hasAwardedStagePassBonus({ hasPriorPass = false } = {}) {
  if (stagePassXpGuard) return true;
  if (safeStorageGet(STAGE_PASS_XP_KEY) === '1') return true;
  const v2 = readV2State();
  if (v2.onboardingXpGranted || v2.stagePassXpAwarded || v2.stagePassAwardDate) return true;
  if (hasPriorPass) return true;
  const snap = cachedSnapshot || buildSnapshot();
  if ((snap?.totalXp || 0) > 0) return true;
  return false;
}

export function awardStagePassBonus(
  pillarColor = '#FF5A36',
  sourceEl = null,
  { hasPriorPass = false } = {}
) {
  if (hasAwardedStagePassBonus({ hasPriorPass })) {
    // Persist the granted flag so legacy users stay marked cleanly across reloads
    stagePassXpGuard = true;
    safeStorageSet(STAGE_PASS_XP_KEY, '1');
    const v2 = readV2State();
    if (!v2.onboardingXpGranted) {
      v2.onboardingXpGranted = true;
      v2.stagePassXpAwarded = true;
      writeV2State(v2);
    }
    return false;
  }
  stagePassXpGuard = true;
  const today = getTodayKey();
  safeStorageSet(STAGE_PASS_XP_KEY, '1');
  const v2 = readV2State();
  v2.onboardingXpGranted = true;
  v2.stagePassXpAwarded = true;
  v2.stagePassAwardDate = v2.stagePassAwardDate || today;
  writeV2State(v2);
  notifyPassportUpdate();
  awardXP(20, 'Stage Pass Ready', sourceEl, { color: pillarColor, skipCombo: true });
  return true;
}

let bridgeInstalled = false;

function handleLegacyStorageDelta(key, oldSnapshot, newValueRaw) {
  let parsed = null;
  try {
    parsed = newValueRaw ? JSON.parse(newValueRaw) : null;
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== 'object') return;

  const afterSnap = buildSnapshot();
  const deltaXp = Math.max(0, afterSnap.totalXp - oldSnapshot.totalXp);

  // Record today's streak activity + combo bump + Rank-Up detection
  if (deltaXp > 0) {
    const v2 = readV2State();
    const now = Date.now();
    const withinCombo = v2.comboExpiresAt > now;
    v2.comboCount = withinCombo ? Math.min(4, v2.comboCount + 1) : 1;
    v2.comboExpiresAt = now + 25000;
    const today = getTodayKey();
    if (!v2.streakDays.includes(today)) {
      v2.streakDays = [...v2.streakDays, today].slice(-14);
    }
    writeV2State(v2);
  }

  // Newly unlocked badges from page keys
  for (const bId of afterSnap.unlockedBadges) {
    if (!oldSnapshot.unlockedBadges.includes(bId)) {
      const meta = CROSS_SITE_BADGES.find((b) => b.id === bId);
      if (meta) emitFx({ type: 'badge', badge: meta });
    }
  }

  if (afterSnap.rank.name !== oldSnapshot.rank.name) {
    emitFx({ type: 'rankup', rank: afterSnap.rank, totalXp: afterSnap.totalXp });
  }

  // Map page milestones -> Daily Quests
  if (key === 'interactup-home-quest-v2' && Array.isArray(parsed.completed) && parsed.completed.includes('zap_fillers')) {
    completeQuest('dq_fillers');
  }
  if (key === 'interactup-studio-state-v1' && parsed.dailyDrillDone) {
    completeQuest('dq_booth');
  }
  if (key === 'interactup-projects-hub-v1' && Array.isArray(parsed.badges)) {
    if (parsed.badges.includes('Field Auditor')) completeQuest('dq_audit');
    if (parsed.badges.includes('Pitch Tested')) completeQuest('dq_pitch');
  }
  if (key === 'interactup-community-hub-v1' && Array.isArray(parsed.badges) && parsed.badges.includes('Stack Builder')) {
    completeQuest('dq_stack');
  }
  if (key === 'interactup-partners-hub-v1' && Array.isArray(parsed.badges) && parsed.badges.includes('Campus Champion')) {
    completeQuest('dq_campus');
  }
}

// Observes localStorage writes to interactup-* keys so every tab updates Passport live
export function installPassportStorageBridge() {
  if (typeof window === 'undefined' || bridgeInstalled) return;
  bridgeInstalled = true;

  try {
    const proto = Object.getPrototypeOf(window.localStorage);
    const originalSetItem = proto.setItem;
    proto.setItem = function patchedSetItem(key, value) {
      const isPageKey =
        typeof key === 'string' &&
        key.startsWith('interactup-') &&
        key !== PASSPORT_STORAGE_KEY &&
        key !== 'interactup-theme';
      const before = isPageKey ? buildSnapshot() : null;
      originalSetItem.call(this, key, value);
      if (isPageKey && before) {
        handleLegacyStorageDelta(key, before, value);
        notifyPassportUpdate();
      }
    };
  } catch {
    // Ignore read-only Storage prototype in restricted environments
  }

  // Development debug helper (strictly dev-only)
  if (import.meta.env.DEV) {
    window.__interactupDebug = {
      award: (amount = 50, reason = 'Debug Bonus') => awardXP(amount, reason),
      unlock: (badgeId = 'Stage Ready') => unlockBadge(badgeId),
      completeQuest: (questId) => completeQuest(questId),
      collectSpark: (sparkId = 'spark-home') => collectSpark(sparkId),
      stampTab: (tabId = 'home') => stampTab(tabId),
      openGate: () => window.dispatchEvent(new CustomEvent('interactup:debug-open-gate')),
      reset: () => {
        inMemoryFallback = {};
        try {
          Object.keys(window.localStorage)
            .filter((k) => k.startsWith('interactup-') && k !== 'interactup-theme')
            .forEach((k) => window.localStorage.removeItem(k));
        } catch {
          // ignore
        }
        notifyPassportUpdate();
      },
      snapshot: () => getPassportSnapshot(),
    };
  }
}
