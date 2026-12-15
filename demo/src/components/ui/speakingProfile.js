const STORAGE_KEY = 'interactup-speaking-profile';

const DEFAULT_PROFILE = {
  xp: 0,
  streak: 0,
  lastPracticeDate: null,
  sessions: 0,
  recentAttempts: [],
};

export const RANK_THRESHOLDS = [
  { name: 'New Speaker', minXp: 0, nextXp: 50, nextName: 'First Mic' },
  { name: 'First Mic', minXp: 50, nextXp: 150, nextName: 'Stage Ready' },
  { name: 'Stage Ready', minXp: 150, nextXp: 350, nextName: 'Debate Lead' },
  { name: 'Debate Lead', minXp: 350, nextXp: null, nextName: null },
];

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(date = new Date()) {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateKey(prev);
}

export function loadSpeakingProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PROFILE };

    const xp = Number.isFinite(parsed.xp) && parsed.xp >= 0 ? Math.floor(parsed.xp) : 0;
    const streak = Number.isFinite(parsed.streak) && parsed.streak >= 0 ? Math.floor(parsed.streak) : 0;
    const sessions = Number.isFinite(parsed.sessions) && parsed.sessions >= 0 ? Math.floor(parsed.sessions) : 0;
    const lastPracticeDate = typeof parsed.lastPracticeDate === 'string' ? parsed.lastPracticeDate : null;
    const recentAttempts = Array.isArray(parsed.recentAttempts)
      ? parsed.recentAttempts
          .filter((a) => a && typeof a === 'object' && typeof a.id === 'string')
          .slice(0, 5)
      : [];

    return { xp, streak, lastPracticeDate, sessions, recentAttempts };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function recordBoothAttempt({ category, fluencyScore, wpm, totalFillers }) {
  const current = loadSpeakingProfile();
  const today = getLocalDateKey();
  const yesterday = getYesterdayKey();

  let nextStreak = current.streak;
  if (current.lastPracticeDate === today) {
    nextStreak = Math.max(1, current.streak);
  } else if (current.lastPracticeDate === yesterday) {
    nextStreak = current.streak + 1;
  } else {
    nextStreak = 1;
  }

  const earnedXp = 25 + (fluencyScore >= 80 || totalFillers <= 2 ? 10 : 0);
  const attempt = {
    id: `att-${Date.now()}`,
    dateLabel: today,
    category: category || 'Impromptu',
    fluencyScore: Number(fluencyScore) || 0,
    wpm: Number(wpm) || 0,
    totalFillers: Number(totalFillers) || 0,
  };

  const nextProfile = {
    xp: current.xp + earnedXp,
    streak: nextStreak,
    lastPracticeDate: today,
    sessions: current.sessions + 1,
    recentAttempts: [attempt, ...current.recentAttempts].slice(0, 5),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
  } catch {
    // Ignore storage quota errors gracefully
  }

  return nextProfile;
}

export function getRankInfo(xp) {
  let active = RANK_THRESHOLDS[0];
  for (const tier of RANK_THRESHOLDS) {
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

export function getEarnedBadges(profile) {
  const badges = [];
  if (profile.sessions >= 1) badges.push('First Take');
  if (profile.recentAttempts.some((a) => a.totalFillers <= 2)) badges.push('Clean Delivery');
  if (profile.streak >= 3) badges.push('3-Day Streak');
  if (profile.sessions >= 5) badges.push('Stage Regular');
  return badges;
}
