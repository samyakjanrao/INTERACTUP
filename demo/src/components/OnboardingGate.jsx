import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  GraduationCap,
  Landmark,
  Building2,
  Rocket,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Ticket,
} from 'lucide-react';
import { STAGE_PASS_ROLES } from '../data/interactupData';
import { useStagePass } from '../context/StagePassContext';
import { awardStagePassBonus } from '../utils/passportStore';

const ROLE_ICONS = {
  GraduationCap,
  Landmark,
  Building2,
  Rocket,
};

export default function OnboardingGate({ isActive, onComplete, onSkip }) {
  const prefersReducedMotion = useReducedMotion();
  const { lastPass, setPass } = useStagePass();

  const [step, setStep] = useState(1);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [hoveredRoleId, setHoveredRoleId] = useState(null);
  const [stampState, setStampState] = useState(null); // { role, goal, xpAwarded }

  const roleCardRefs = useRef([]);
  const goalCardRefs = useRef([]);
  const completeTimerRef = useRef(null);
  const focusTimerRef = useRef(null);
  const completedRef = useRef(false);

  const selectedRole = STAGE_PASS_ROLES.find((r) => r.id === selectedRoleId) || null;
  const hoveredRole = STAGE_PASS_ROLES.find((r) => r.id === hoveredRoleId) || null;
  const activeAccentRole = selectedRole || hoveredRole || STAGE_PASS_ROLES[0];
  const spotlightRgb = activeAccentRole?.rgb || '255, 90, 54';

  // Reset local gate state whenever gate becomes active again (e.g. Replay Stage Pass)
  useEffect(() => {
    if (!isActive) return undefined;
    completedRef.current = false;
    setStep(1);
    setSelectedRoleId(null);
    setHoveredRoleId(null);
    setStampState(null);

    const focusTimer = setTimeout(() => {
      roleCardRefs.current[0]?.focus();
    }, 60);

    return () => {
      clearTimeout(focusTimer);
    };
  }, [isActive]);

  // Lock body scroll while gate is active, guaranteed cleanup
  useEffect(() => {
    if (!isActive) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isActive]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (completeTimerRef.current) {
        clearTimeout(completeTimerRef.current);
        completeTimerRef.current = null;
      }
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, []);

  const handleSelectRole = useCallback((roleId) => {
    if (completedRef.current) return;
    setSelectedRoleId(roleId);
    setStep(2);
    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(() => {
      goalCardRefs.current[0]?.focus();
    }, 120);
  }, []);

  const handleSelectGoal = useCallback(
    (goalObj, eventOrNull) => {
      if (!selectedRole || completedRef.current) return;
      completedRef.current = true;
      setPass(selectedRole.id, goalObj.id);
      const xpAwarded = awardStagePassBonus(selectedRole.accent, eventOrNull?.currentTarget || null);
      setStampState({ role: selectedRole, goal: goalObj, xpAwarded });

      completeTimerRef.current = setTimeout(() => {
        document.body.style.overflow = '';
        onComplete?.(selectedRole.id, goalObj.id);
      }, 700);
    },
    [selectedRole, setPass, onComplete]
  );

  const handleSkipAll = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onSkip?.();
  }, [onSkip]);

  // Global keyboard shortcuts while gate is active (1-4 select, Esc back/skip)
  useEffect(() => {
    if (!isActive) return undefined;
    const onKeyDown = (e) => {
      if (completedRef.current) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (step === 2) {
          setStep(1);
          if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
          focusTimerRef.current = setTimeout(() => roleCardRefs.current[0]?.focus(), 60);
        } else {
          handleSkipAll();
        }
        return;
      }
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (step === 1 && STAGE_PASS_ROLES[idx]) {
          e.preventDefault();
          handleSelectRole(STAGE_PASS_ROLES[idx].id);
        } else if (step === 2 && selectedRole?.goals[idx]) {
          e.preventDefault();
          handleSelectGoal(selectedRole.goals[idx], { currentTarget: goalCardRefs.current[idx] });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, step, selectedRole, handleSelectRole, handleSelectGoal, handleSkipAll]);

  const handleGridArrowNav = (e, idx, total, refs) => {
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % total;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + total) % total;
    if (next !== null) {
      e.preventDefault();
      refs.current[next]?.focus();
    }
  };

  const headingId = step === 1 ? 'stage-pass-heading-1' : 'stage-pass-heading-2';

  return (
    <motion.div
      key="onboarding-stage-pass"
      data-stage-pass-gate
      inert={!isActive ? true : undefined}
      aria-hidden={!isActive}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      className={`fixed inset-0 z-[95] bg-[#060911] flex items-center justify-center p-3 sm:p-6 overflow-y-auto ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Subtle Architectural Dot Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.045]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(248, 250, 252, 0.45) 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Single Pillar-Tinted Spotlight (6-8% opacity) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: `radial-gradient(circle 640px at 50% 35%, rgba(${spotlightRgb}, 0.08) 0%, transparent 72%)`,
        }}
      />

      {/* Main Ticket Frame */}
      <div className="relative z-10 w-full max-w-3xl rounded-3xl bg-[#0E1422]/95 border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_28px_70px_-20px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Ticket-Style Header Strip with Perforation Notches */}
        <div className="relative flex items-center justify-between gap-3 px-4 sm:px-7 py-3 bg-[#0B101B] border-b border-dashed border-white/[0.12]">
          {/* Left & Right Ticket Notches */}
          <span
            aria-hidden="true"
            className="absolute -bottom-2 -left-2 w-4 h-4 rounded-full bg-[#060911] border border-white/[0.08]"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-[#060911] border border-white/[0.08]"
          />

          <div className="flex items-center gap-2 min-w-0">
            <Ticket
              className="w-3.5 h-3.5 shrink-0 transition-colors duration-300"
              style={{ color: activeAccentRole.accent }}
            />
            <span className="font-mono-data text-[10px] sm:text-xs font-bold tracking-[0.22em] text-[#F8FAFC] uppercase truncate">
              STAGE PASS &middot; ADMIT ONE
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-white/10 bg-[#141C2E]"
              style={{ color: activeAccentRole.accent }}
            >
              {step}/2
            </span>
          </div>
        </div>

        {/* Ticket Body */}
        <div className="relative p-4 sm:p-7">
          {stampState ? (
            /* Payoff Stamp Micro-Flash (~0.7s before gate fades out) */
            <div className="py-10 sm:py-14 flex flex-col items-center justify-center text-center">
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
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                style={{
                  borderColor: stampState.role.accent,
                  backgroundColor: `rgba(${stampState.role.rgb}, 0.12)`,
                  boxShadow: `0 0 36px rgba(${stampState.role.rgb}, 0.18)`,
                }}
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl border-2"
              >
                <CheckCircle2
                  className="w-5 h-5 shrink-0"
                  style={{ color: stampState.role.accent }}
                />
                <span className="font-mono-data text-sm sm:text-base font-bold tracking-wider uppercase text-[#F8FAFC]">
                  Stage Pass Ready
                  {stampState.xpAwarded ? ' · +20 XP' : ''}
                </span>
              </motion.div>

              <p className="mt-4 font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
                {stampState.role.label}
              </p>
              <p className="mt-1 font-mono-data text-xs text-[#94A3B8]">
                Focus: {stampState.goal.label}
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="gate-step-1"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -32 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mb-3.5 sm:mb-5">
                    <h2
                      id="stage-pass-heading-1"
                      className="font-display text-xl sm:text-3xl font-extrabold text-[#F8FAFC] tracking-[-0.03em]"
                    >
                      Who&apos;s stepping onto the stage?
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
                      Pick your track for a tailored workspace, or press 1&ndash;4.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5">
                    {STAGE_PASS_ROLES.map((r, idx) => {
                      const Icon = ROLE_ICONS[r.iconName] || GraduationCap;
                      const isLastPass = lastPass?.role === r.id;
                      const isHighlighted = hoveredRoleId === r.id;
                      return (
                        <motion.button
                          key={r.id}
                          ref={(el) => {
                            roleCardRefs.current[idx] = el;
                          }}
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
                          whileTap={{ scale: 0.97 }}
                          onMouseEnter={() => setHoveredRoleId(r.id)}
                          onMouseLeave={() => setHoveredRoleId(null)}
                          onFocus={() => setHoveredRoleId(r.id)}
                          onKeyDown={(e) =>
                            handleGridArrowNav(e, idx, STAGE_PASS_ROLES.length, roleCardRefs)
                          }
                          onClick={() => handleSelectRole(r.id)}
                          style={{
                            borderColor: isHighlighted ? r.accent : 'rgba(255,255,255,0.08)',
                          }}
                          className="group relative min-h-[56px] sm:min-h-[84px] text-left rounded-2xl bg-[#0E1422] border px-3.5 py-2.5 sm:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex items-center justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              style={{
                                backgroundColor: `rgba(${r.rgb}, 0.14)`,
                                borderColor: `rgba(${r.rgb}, 0.30)`,
                                color: r.accent,
                              }}
                              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0"
                            >
                              <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-display font-bold text-sm sm:text-base text-[#F8FAFC] leading-tight">
                                  {r.label}
                                </span>
                                {isLastPass && (
                                  <span
                                    style={{
                                      borderColor: `rgba(${r.rgb}, 0.35)`,
                                      color: r.accent,
                                    }}
                                    className="font-mono-data text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md border bg-[#141C2E]"
                                  >
                                    Last pass
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] sm:text-xs text-[#94A3B8] mt-0.5 line-clamp-1">
                                &ldquo;{r.quote}&rdquo;
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="hidden sm:inline font-mono-data text-[10px] text-[#8B9AB1]">
                              {idx + 1}
                            </span>
                            <ArrowRight
                              className="w-4 h-4 text-[#8B9AB1] group-hover:translate-x-0.5 transition-transform"
                              style={{ color: isHighlighted ? r.accent : undefined }}
                            />
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="gate-step-2"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                >
                  {/* Top Bar: Role Badge + Back Link */}
                  <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
                    <span
                      style={{
                        backgroundColor: `rgba(${selectedRole?.rgb || '255, 90, 54'}, 0.12)`,
                        borderColor: `rgba(${selectedRole?.rgb || '255, 90, 54'}, 0.32)`,
                        color: selectedRole?.accent || '#FF5A36',
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono-data text-[11px] font-bold"
                    >
                      <span>{selectedRole?.label}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
                        focusTimerRef.current = setTimeout(() => roleCardRefs.current[0]?.focus(), 60);
                      }}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-2.5 text-xs font-mono-data font-semibold text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  </div>

                  <div className="mb-3.5 sm:mb-5">
                    <h2
                      id="stage-pass-heading-2"
                      className="font-display text-xl sm:text-3xl font-extrabold text-[#F8FAFC] tracking-[-0.03em]"
                    >
                      What brings you here today?
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
                      Choose your focus to stamp your pass (+20 XP daily bonus).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5">
                    {selectedRole?.goals.map((g, idx) => {
                      const isLastGoal = lastPass?.role === selectedRole.id && lastPass?.goal === g.id;
                      return (
                        <motion.button
                          key={g.id}
                          ref={(el) => {
                            goalCardRefs.current[idx] = el;
                          }}
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
                          whileTap={{ scale: 0.97 }}
                          onKeyDown={(e) =>
                            handleGridArrowNav(e, idx, selectedRole.goals.length, goalCardRefs)
                          }
                          onClick={(e) => handleSelectGoal(g, e)}
                          className="group min-h-[52px] sm:min-h-[72px] text-left rounded-2xl bg-[#141C2E] border border-white/[0.08] hover:border-white/25 px-4 py-3 sm:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-display font-bold text-sm sm:text-base text-[#F8FAFC]">
                                {g.label}
                              </span>
                              {isLastGoal && (
                                <span
                                  style={{ color: selectedRole.accent }}
                                  className="font-mono-data text-[10px] font-bold uppercase"
                                >
                                  &bull; Last
                                </span>
                              )}
                            </div>
                            <span className="block font-mono-data text-[11px] text-[#8B9AB1] mt-0.5 truncate">
                              Nudge: {g.featureName}
                            </span>
                          </div>
                          <ArrowRight
                            className="w-4 h-4 shrink-0 text-[#8B9AB1] group-hover:translate-x-0.5 transition-transform"
                            style={{ color: selectedRole.accent }}
                          />
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* Bottom Bar: Skip & Explore All */}
          {!stampState && (
            <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
              <span className="hidden sm:inline font-mono-data text-[11px] text-[#8B9AB1]">
                Esc to {step === 2 ? 'go back' : 'skip'} &middot; Keys 1&ndash;4
              </span>
              <button
                type="button"
                onClick={handleSkipAll}
                className="ml-auto min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-data font-semibold text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.05] transition-colors"
              >
                <span>Skip &amp; Explore All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
