import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  GraduationCap,
  Landmark,
  Building2,
  Rocket,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { STAGE_PASS_ROLES } from '../data/interactupData';
import { useStagePass } from '../context/StagePassContext';
import { awardStagePassBonus } from '../utils/passportStore';
import {
  StageBackdrop,
  ENTRY_Z_INDEX,
  STAGE_EASE_CURTAIN,
  STAGE_EASE_REVEAL,
} from './stage/StageBackdrop';
import { StageWaveform, StageWordmark, StageSkipPill } from './stage/StageHUD';
import SpotlightCursor from './SpotlightCursor';

const ROLE_ICONS = {
  GraduationCap,
  Landmark,
  Building2,
  Rocket,
};

function isEditableOrModalOpen(target) {
  if (!target) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
    return true;
  }
  return Boolean(
    document.querySelector('[data-action-modal="open"], [data-quick-launcher="open"]')
  );
}

export default function OnboardingGate({ isActive, onComplete, onSkip }) {
  const prefersReducedMotion = useReducedMotion();
  const { lastPass, hadPriorPass, setPass } = useStagePass();

  const [step, setStep] = useState(1);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [hoveredRoleId, setHoveredRoleId] = useState(null);
  const [hoveredGoalId, setHoveredGoalId] = useState(null);
  const [issuedState, setIssuedState] = useState(null); // { label, accent, rgb }

  const roleCardRefs = useRef([]);
  const firstGoalRef = useRef(null);
  const finishTimerRef = useRef(null);
  const goalRefs = useRef([]);
  const completedRef = useRef(false);

  const selectedRole = STAGE_PASS_ROLES.find((r) => r.id === selectedRoleId) || null;
  const activeVisualRole =
    selectedRole ||
    STAGE_PASS_ROLES.find((r) => r.id === hoveredRoleId) ||
    (lastPass?.role ? STAGE_PASS_ROLES.find((r) => r.id === lastPass.role) : null);

  const activeRgb = activeVisualRole?.rgb || '255, 90, 54';
  const activeAccent = issuedState?.accent || activeVisualRole?.accent || '#FF5A36';

  // Reset state whenever gate opens fresh
  useEffect(() => {
    if (isActive) {
      completedRef.current = false;
      setStep(1);
      setSelectedRoleId(null);
      setHoveredRoleId(null);
      setHoveredGoalId(null);
      setIssuedState(null);
    }
    return () => {
      if (finishTimerRef.current) {
        clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
    };
  }, [isActive]);

  // Focus first role/goal control when gate activates
  useEffect(() => {
    if (!isActive) return undefined;

    const focusTimer = setTimeout(() => {
      if (step === 1 && roleCardRefs.current[0]) {
        roleCardRefs.current[0].focus();
      } else if (step === 2 && firstGoalRef.current) {
        firstGoalRef.current.focus();
      }
    }, 80);

    return () => {
      clearTimeout(focusTimer);
    };
  }, [isActive, step]);

  const handleSelectRole = useCallback(
    (roleId) => {
      if (issuedState) return;
      setSelectedRoleId(roleId);
      setHoveredGoalId(null);
      setStep(2);
    },
    [issuedState]
  );

  const handleBackToStep1 = useCallback(() => {
    if (issuedState) return;
    setStep(1);
    setHoveredGoalId(null);
  }, [issuedState]);

  const handleSelectGoal = useCallback(
    (goalId, sourceEl = null) => {
      if (!selectedRole || issuedState || completedRef.current) return;
      const goalMeta = selectedRole.goals.find((g) => g.id === goalId);
      if (!goalMeta) return;

      completedRef.current = true;
      const awarded = awardStagePassBonus(selectedRole.accent, sourceEl, {
        hasPriorPass: hadPriorPass,
      });
      setPass(selectedRole.id, goalMeta.id);

      setIssuedState({
        label: awarded ? 'STAGE PASS ISSUED · +20 XP' : 'STAGE PASS READY · WELCOME BACK',
        accent: selectedRole.accent,
        inkLight: selectedRole.inkLight || selectedRole.accent,
        rgb: selectedRole.rgb,
      });

      const delayMs = prefersReducedMotion ? 220 : 550;
      finishTimerRef.current = setTimeout(() => {
        onComplete?.({ role: selectedRole.id, goal: goalMeta.id });
      }, delayMs);
    },
    [selectedRole, issuedState, hadPriorPass, setPass, prefersReducedMotion, onComplete]
  );

  const handleSkip = useCallback(() => {
    if (issuedState || completedRef.current) return;
    completedRef.current = true;
    if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
    onSkip?.();
  }, [issuedState, onSkip]);

  // Keyboard-first navigation: 1-4 selects, Backspace/ArrowLeft goes back, Esc skips
  useEffect(() => {
    if (!isActive || issuedState) return undefined;
    const onKeyDown = (e) => {
      if (isEditableOrModalOpen(e.target)) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
        return;
      }

      if (step === 2 && (e.key === 'Backspace' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        handleBackToStep1();
        return;
      }

      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (step === 1 && STAGE_PASS_ROLES[idx]) {
          e.preventDefault();
          handleSelectRole(STAGE_PASS_ROLES[idx].id);
        } else if (step === 2 && selectedRole?.goals[idx]) {
          e.preventDefault();
          handleSelectGoal(selectedRole.goals[idx].id, goalRefs.current[idx] || null);
        }
        return;
      }

      if (step === 1 && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) {
        const activeIdx = roleCardRefs.current.indexOf(document.activeElement);
        if (activeIdx >= 0) {
          e.preventDefault();
          const nextIdx = (activeIdx + 1) % STAGE_PASS_ROLES.length;
          roleCardRefs.current[nextIdx]?.focus();
        }
      } else if (step === 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) {
        const activeIdx = roleCardRefs.current.indexOf(document.activeElement);
        if (activeIdx >= 0) {
          e.preventDefault();
          const prevIdx =
            (activeIdx - 1 + STAGE_PASS_ROLES.length) % STAGE_PASS_ROLES.length;
          roleCardRefs.current[prevIdx]?.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, issuedState, step, selectedRole, handleSelectRole, handleBackToStep1, handleSelectGoal, handleSkip]);

  const progressScale = issuedState ? 1 : step === 1 ? 0.5 : 1;
  const cursorAudience = selectedRole?.id || hoveredRoleId || 'students';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-pass-heading"
      aria-hidden={!isActive}
      inert={!isActive ? true : undefined}
      initial={false}
      animate={{
        opacity: isActive ? 1 : 0.99,
        y: 0,
      }}
      exit={
        prefersReducedMotion
          ? { opacity: 0, transition: { duration: 0.25 } }
          : { opacity: 0, y: -12, transition: { duration: 0.42, ease: STAGE_EASE_CURTAIN } }
      }
      style={{ zIndex: ENTRY_Z_INDEX.gate }}
      className="fixed inset-0 min-h-[100svh] overflow-y-auto overflow-x-clip bg-[#F5F7FB] dark:bg-[#060911] flex flex-col justify-between"
    >
      {/* Identical Scene 1 / Scene 2 canvas backdrop: dot grid, radial vignette & 4-pillar hairline */}
      <StageBackdrop
        accentRgb={activeRgb}
        spotlightOpacity={hoveredRoleId || selectedRole ? 0.14 : 0.11}
        showHairline
        hairlinePosition="top"
        isReduced={prefersReducedMotion}
      />

      {/* Ambient background pointer spotlight sitting cleanly behind foreground z-10 content */}
      <SpotlightCursor audience={cursorAudience} enabled={isActive} zIndexClass="z-[1]" />

      {/* Top Stage HUD: Wordmark + 5-bar waveform left, Telemetry & progress right */}
      <header className="relative z-10 max-w-5xl mx-auto w-full px-6 pt-6 sm:pt-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <StageWordmark size="sm" />
          <StageWaveform size="sm" isReduced={prefersReducedMotion} />
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <div className="eyebrow-mono text-slate-700 dark:text-[#CBD5E1]">
            STAGE PASS &middot; {step === 1 ? 'STEP 01 / 02' : 'STEP 02 / 02'}
          </div>
          <div
            className="h-[2px] w-28 sm:w-36 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden"
            aria-hidden="true"
          >
            <motion.div
              className="h-full w-full origin-left bg-[#FF5A36]"
              initial={false}
              animate={{ scaleX: progressScale }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: STAGE_EASE_REVEAL }}
            />
          </div>
        </div>
      </header>

      {/* Main Unboxed Open-Canvas Stage Content */}
      <main className="relative z-10 max-w-5xl mx-auto w-full px-6 pt-8 pb-24 sm:py-12 my-auto">
        {issuedState ? (
          <motion.div
            key="stage-pass-issued"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: STAGE_EASE_REVEAL }}
            className="flex flex-col items-center justify-center text-center py-16 sm:py-24"
          >
            <div
              className="inline-flex items-center gap-2.5 font-mono-data text-sm sm:text-base font-bold tracking-[0.2em] uppercase text-[var(--ink-light)] dark:text-[var(--ink-dark)]"
              style={{
                '--ink-light': issuedState.inkLight || issuedState.accent,
                '--ink-dark': issuedState.accent,
              }}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{issuedState.label}</span>
            </div>
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: STAGE_EASE_REVEAL }}
              className="mt-3 h-[2px] w-56 sm:w-72 origin-left rounded-full"
              style={{ backgroundColor: issuedState.accent }}
            />
            {selectedRole && (
              <p className="mt-4 text-sm text-slate-600 dark:text-[#94A3B8]">
                Entering tailored stage for{' '}
                <span className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  {selectedRole.label}
                </span>
              </p>
            )}
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.section
                key="step-1"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -32 }}
                transition={{ duration: prefersReducedMotion ? 0.18 : 0.35, ease: STAGE_EASE_REVEAL }}
              >
                <div className="mb-7 sm:mb-9">
                  <div className="overflow-clip">
                    <motion.h1
                      id="stage-pass-heading"
                      initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
                      animate={
                        isActive
                          ? { y: '0%', opacity: 1 }
                          : prefersReducedMotion
                            ? { opacity: 0 }
                            : { y: '100%', opacity: 0 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0.2 : 0.48,
                        ease: STAGE_EASE_REVEAL,
                      }}
                      className="font-display font-bold text-[clamp(2rem,1.1rem+3.6vw,3.75rem)] tracking-[-0.03em] text-slate-900 dark:text-[#F8FAFC] leading-[1.08]"
                    >
                      Who&apos;s stepping onto the stage?
                    </motion.h1>
                  </div>
                  <motion.p
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={
                      isActive
                        ? { opacity: 1, y: 0 }
                        : prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 8 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.2 : 0.4,
                      delay: prefersReducedMotion || !isActive ? 0 : 0.08,
                      ease: STAGE_EASE_REVEAL,
                    }}
                    className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-[#94A3B8]"
                  >
                    Pick your role. We&apos;ll tailor your stage.
                  </motion.p>
                </div>

                {/* 4 Pillar Cards echoing the 4 curtain columns */}
                <div
                  role="radiogroup"
                  aria-labelledby="stage-pass-heading"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
                >
                  {STAGE_PASS_ROLES.map((roleItem, idx) => {
                    const Icon = ROLE_ICONS[roleItem.iconName] || GraduationCap;
                    const isHovered = hoveredRoleId === roleItem.id;
                    const isLastPass = lastPass?.role === roleItem.id;
                    const isDarkHighlight = isHovered;

                    return (
                      <motion.button
                        key={roleItem.id}
                        ref={(el) => {
                          roleCardRefs.current[idx] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selectedRoleId === roleItem.id}
                        aria-label={`${roleItem.label}: ${roleItem.quote}`}
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                        animate={
                          isActive
                            ? { opacity: 1, y: 0 }
                            : prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: 18 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0.2 : 0.42,
                          delay: prefersReducedMotion || !isActive ? 0 : idx * 0.07,
                          ease: STAGE_EASE_REVEAL,
                        }}
                        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                        onMouseEnter={() => setHoveredRoleId(roleItem.id)}
                        onMouseLeave={() => setHoveredRoleId(null)}
                        onFocus={() => setHoveredRoleId(roleItem.id)}
                        onBlur={() => setHoveredRoleId(null)}
                        onClick={() => handleSelectRole(roleItem.id)}
                        style={{
                          boxShadow: isDarkHighlight
                            ? `0 16px 32px -14px rgba(${roleItem.rgb}, 0.16), 0 0 0 1px rgba(${roleItem.rgb}, 0.35)`
                            : undefined,
                          borderColor: isDarkHighlight ? `rgba(${roleItem.rgb}, 0.45)` : undefined,
                          '--tw-ring-color': roleItem.accent,
                          '--ink-light': roleItem.inkLight || roleItem.accent,
                          '--ink-dark': roleItem.accent,
                        }}
                        className="group relative overflow-hidden min-h-[212px] flex flex-col justify-between rounded-2xl bg-white/95 dark:bg-[#0E1422]/90 border border-slate-900/[0.08] dark:border-white/[0.08] shadow-[var(--card-shadow)] p-5 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F7FB] dark:focus-visible:ring-offset-[#060911]"
                      >
                        {/* 3px Top Pillar Accent Bar matching curtain column edge */}
                        <span
                          aria-hidden="true"
                          className="absolute top-0 inset-x-0 h-[3px]"
                          style={{ backgroundColor: roleItem.accent }}
                        />

                        <div>
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <span className="font-mono-data text-[11px] font-bold tracking-widest text-slate-600 dark:text-[#94A3B8] tabular-nums">
                              0{idx + 1}
                            </span>

                            <div className="flex items-center gap-1.5">
                              {isLastPass && (
                                <span
                                  className="px-1.5 py-0.5 rounded font-mono-data text-[9px] font-bold uppercase tracking-wider border text-[var(--ink-light)] dark:text-[var(--ink-dark)]"
                                  style={{
                                    borderColor: `rgba(${roleItem.rgb}, 0.35)`,
                                    backgroundColor: `rgba(${roleItem.rgb}, 0.08)`,
                                  }}
                                >
                                  Last time
                                </span>
                              )}
                              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 font-mono-data text-[10px] font-semibold text-slate-600 dark:text-[#94A3B8]">
                                {idx + 1}
                              </kbd>
                            </div>
                          </div>

                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center mb-3.5 border text-[var(--ink-light)] dark:text-[var(--ink-dark)]"
                            style={{
                              backgroundColor: `rgba(${roleItem.rgb}, 0.1)`,
                              borderColor: `rgba(${roleItem.rgb}, 0.24)`,
                            }}
                          >
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </div>

                          <h2 className="font-display font-semibold text-base sm:text-[17px] tracking-[-0.02em] text-slate-900 dark:text-[#F8FAFC] leading-snug">
                            {roleItem.label}
                          </h2>
                          <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                            {roleItem.quote}
                          </p>
                        </div>

                        <div className="mt-5 pt-3 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono-data font-semibold">
                          <span className="text-[var(--ink-light)] dark:text-[var(--ink-dark)]">
                            {roleItem.shortLabel}
                          </span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 text-[var(--ink-light)] dark:text-[var(--ink-dark)]"
                            aria-hidden="true"
                          />
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.section>
            ) : (
              <motion.section
                key="step-2"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -32 }}
                transition={{ duration: prefersReducedMotion ? 0.18 : 0.35, ease: STAGE_EASE_REVEAL }}
              >
                {/* Step 2 Top Row: <- Change Role + Selected Role Pillar Badge */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <button
                    type="button"
                    onClick={handleBackToStep1}
                    className="min-h-[44px] inline-flex items-center gap-2 px-3 py-2 -ml-3 rounded-xl text-xs font-mono-data font-semibold text-slate-700 dark:text-[#CBD5E1] hover:text-slate-950 dark:hover:text-[#F8FAFC] hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Change Role</span>
                  </button>

                  {selectedRole && (
                    <div
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono-data font-semibold text-[var(--ink-light)] dark:text-[var(--ink-dark)]"
                      style={{
                        backgroundColor: `rgba(${selectedRole.rgb}, 0.1)`,
                        borderColor: `rgba(${selectedRole.rgb}, 0.3)`,
                        '--ink-light': selectedRole.inkLight || selectedRole.accent,
                        '--ink-dark': selectedRole.accent,
                      }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: selectedRole.accent }}
                        aria-hidden="true"
                      />
                      <span>{selectedRole.label}</span>
                    </div>
                  )}
                </div>

                <div className="mb-7">
                  <h1
                    id="stage-pass-heading"
                    className="font-display font-bold text-[clamp(2rem,1.1rem+3.6vw,3.75rem)] tracking-[-0.03em] text-slate-900 dark:text-[#F8FAFC] leading-[1.08]"
                  >
                    What brings you here today?
                  </h1>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-[#94A3B8]">
                    Select your priority to unlock your tailored workspace launchpad.
                  </p>
                </div>

                {/* 2x2 Tactile Goal Rows */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {selectedRole?.goals.map((goalItem, idx) => {
                    const isGoalHovered = hoveredGoalId === goalItem.id;
                    return (
                      <motion.button
                        key={goalItem.id}
                        ref={(el) => {
                          goalRefs.current[idx] = el;
                          if (idx === 0) firstGoalRef.current = el;
                        }}
                        type="button"
                        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                        onMouseEnter={() => setHoveredGoalId(goalItem.id)}
                        onMouseLeave={() => setHoveredGoalId(null)}
                        onFocus={() => setHoveredGoalId(goalItem.id)}
                        onBlur={() => setHoveredGoalId(null)}
                        onClick={(e) => handleSelectGoal(goalItem.id, e.currentTarget)}
                        style={{
                          borderColor: isGoalHovered
                            ? `rgba(${selectedRole.rgb}, 0.55)`
                            : undefined,
                          boxShadow: isGoalHovered
                            ? `0 14px 28px -12px rgba(${selectedRole.rgb}, 0.16), 0 0 0 1px rgba(${selectedRole.rgb}, 0.35)`
                            : undefined,
                          '--tw-ring-color': selectedRole.accent,
                          '--ink-light': selectedRole.inkLight || selectedRole.accent,
                          '--ink-dark': selectedRole.accent,
                        }}
                        className="group relative min-h-[68px] flex items-center justify-between gap-4 rounded-2xl bg-white/95 dark:bg-[#0E1422]/90 border border-slate-900/[0.08] dark:border-white/[0.08] shadow-[var(--card-shadow)] px-5 py-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F7FB] dark:focus-visible:ring-offset-[#060911]"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="font-mono-data text-xs font-bold tracking-widest mt-0.5 shrink-0 tabular-nums text-[var(--ink-light)] dark:text-[var(--ink-dark)]">
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="block font-display font-semibold text-base sm:text-lg tracking-[-0.02em] text-slate-900 dark:text-[#F8FAFC] leading-snug">
                              {goalItem.label}
                            </span>
                            <span className="mt-1 inline-block font-mono-data text-[11px] text-slate-600 dark:text-[#94A3B8]">
                              Start here &rarr; {goalItem.featureName}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {lastPass?.role === selectedRole?.id && lastPass?.goal === goalItem.id && (
                            <span
                              className="px-1.5 py-0.5 rounded font-mono-data text-[9px] font-bold uppercase tracking-wider border text-[var(--ink-light)] dark:text-[var(--ink-dark)]"
                              style={{
                                borderColor: `rgba(${selectedRole.rgb}, 0.35)`,
                                backgroundColor: `rgba(${selectedRole.rgb}, 0.08)`,
                              }}
                            >
                              Last time
                            </span>
                          )}
                          <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 font-mono-data text-[10px] font-semibold text-slate-600 dark:text-[#94A3B8]">
                            {idx + 1}
                          </kbd>
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 text-[var(--ink-light)] dark:text-[var(--ink-dark)]"
                            aria-hidden="true"
                          />
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Bottom HUD matching IntroLoader exact bottom-left telemetry & bottom-right Skip pill */}
      {!issuedState && (
        <>
          <div
            className="hidden sm:flex fixed bottom-6 left-6 z-20 items-center gap-2 font-mono-data text-[11px] font-semibold tracking-wider text-slate-500 dark:text-[#94A3B8] uppercase pointer-events-none"
            aria-hidden="true"
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: activeAccent }}
            />
            <span>
              {step === 1 ? 'KEYS 1-4 SELECT · ESC SKIP' : 'KEYS 1-4 CHOOSE · BACKSPACE BACK'}
            </span>
          </div>

          <StageSkipPill
            label="Skip & Explore All"
            icon={ArrowRight}
            isReduced={prefersReducedMotion}
            onClick={handleSkip}
            className="pointer-events-auto fixed bottom-5 right-5 z-20"
          />
        </>
      )}
    </motion.div>
  );
}
