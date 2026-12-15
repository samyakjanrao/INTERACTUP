import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { findStagePassGoalMeta, STAGE_PASS_ROLES } from '../data/interactupData';
import { setStagePassQuest } from '../utils/passportStore';

const STAGE_PASS_STORAGE_KEY = 'interactup:stagepass';

const StagePassContext = createContext({
  role: null,
  goal: null,
  lastPass: null,
  hasSavedPass: false,
  passMeta: null,
  setPass: () => {},
  clearPass: () => {},
  openGate: () => {},
});

function parseStoredPass(raw) {
  if (!raw) return null;
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object') return null;
  const validRole = STAGE_PASS_ROLES.find((r) => r.id === parsed.role);
  if (!validRole) return null;
  const validGoal = validRole.goals.find((g) => g.id === parsed.goal);
  return {
    role: validRole.id,
    goal: validGoal ? validGoal.id : null,
  };
}

function readStoredStagePass() {
  try {
    if (typeof window === 'undefined') return null;
    const localRaw = window.localStorage?.getItem(STAGE_PASS_STORAGE_KEY);
    if (localRaw) {
      const parsedLocal = parseStoredPass(localRaw);
      if (parsedLocal) return parsedLocal;
    }
    const sessionRaw = window.sessionStorage?.getItem(STAGE_PASS_STORAGE_KEY);
    if (sessionRaw) {
      return parseStoredPass(sessionRaw);
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredStagePass(payload) {
  try {
    if (typeof window === 'undefined') return;
    if (!payload) {
      window.localStorage?.removeItem(STAGE_PASS_STORAGE_KEY);
      window.sessionStorage?.removeItem(STAGE_PASS_STORAGE_KEY);
    } else {
      const serialized = JSON.stringify(payload);
      window.localStorage?.setItem(STAGE_PASS_STORAGE_KEY, serialized);
      window.sessionStorage?.setItem(STAGE_PASS_STORAGE_KEY, serialized);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export function StagePassProvider({ children, onOpenGate }) {
  const [initialSaved] = useState(() => readStoredStagePass());
  const [role, setRole] = useState(() => initialSaved?.role || null);
  const [goal, setGoal] = useState(() => initialSaved?.goal || null);
  const [lastPass, setLastPass] = useState(() => initialSaved);

  useEffect(() => {
    if (initialSaved?.role && initialSaved?.goal) {
      const meta = findStagePassGoalMeta(initialSaved.role, initialSaved.goal);
      if (meta) setStagePassQuest(meta);
    }
  }, [initialSaved]);

  const setPass = useCallback((nextRole, nextGoal) => {
    const meta = findStagePassGoalMeta(nextRole, nextGoal);
    if (!meta) return;
    setRole(meta.role.id);
    setGoal(meta.goal.id);
    const saved = { role: meta.role.id, goal: meta.goal.id };
    setLastPass(saved);
    writeStoredStagePass(saved);
    setStagePassQuest(meta);
  }, []);

  const clearPass = useCallback(({ preserveLast = false } = {}) => {
    setRole(null);
    setGoal(null);
    setStagePassQuest(null);
    if (!preserveLast) {
      setLastPass(null);
      writeStoredStagePass(null);
    }
  }, []);

  const openGate = useCallback(() => {
    onOpenGate?.();
  }, [onOpenGate]);

  const passMeta = useMemo(() => findStagePassGoalMeta(role, goal), [role, goal]);
  const hasSavedPass = Boolean(role && goal && passMeta);

  const value = useMemo(
    () => ({
      role,
      goal,
      lastPass,
      hasSavedPass,
      passMeta,
      setPass,
      clearPass,
      openGate,
    }),
    [role, goal, lastPass, hasSavedPass, passMeta, setPass, clearPass, openGate]
  );

  return <StagePassContext.Provider value={value}>{children}</StagePassContext.Provider>;
}

export function useStagePass() {
  return useContext(StagePassContext);
}

export function GoalNudgeTag({ featureId, onStartHere, className = '' }) {
  const { passMeta } = useStagePass();
  if (!passMeta || passMeta.goal.featureId !== featureId) return null;
  const accent = passMeta.role.accent;
  const rgb = passMeta.role.rgb;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono-data text-[10px] font-bold uppercase tracking-wider border ${className}`}
      style={{
        backgroundColor: `rgba(${rgb}, 0.12)`,
        borderColor: `rgba(${rgb}, 0.38)`,
        color: accent,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: accent }}
      />
      <span>Your pick</span>
      {typeof onStartHere === 'function' && (
        <button
          type="button"
          onClick={onStartHere}
          className="ml-1 underline underline-offset-2 hover:opacity-80"
        >
          Start here
        </button>
      )}
    </span>
  );
}
