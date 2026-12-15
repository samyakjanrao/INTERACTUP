import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { SkipForward } from 'lucide-react';
import {
  StageBackdrop,
  ENTRY_Z_INDEX,
  STAGE_EASE_CURTAIN,
  STAGE_EASE_REVEAL,
  STAGE_HAIRLINE_GRADIENT,
  STAGE_PILLARS,
} from './stage/StageBackdrop';
import { StageSkipPill, STAGE_WAVE_BARS } from './stage/StageHUD';

const FLASH_WORDS = [
  { word: 'SPEAK', dotColor: '#FF5A36' },
  { word: 'BUILD', dotColor: '#3B82F6' },
  { word: 'LEAD', dotColor: '#10B981' },
];

const BRAND_LETTERS = ['I', 'n', 't', 'e', 'r', 'a', 'c', 't', 'U', 'p'];

const CURTAIN_COLUMNS = STAGE_PILLARS.map((pillar, idx) => ({
  id: `col-${idx + 1}`,
  accent: pillar.hex,
  glow: `rgba(${pillar.rgb}, 0.25)`,
}));

export default function IntroLoader({ onCurtainLift, onFinish }) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState(() => (prefersReducedMotion ? 'reduced' : 'words'));
  const [wordIdx, setWordIdx] = useState(0);
  const [micPct, setMicPct] = useState(0);
  const [isSkipping, setIsSkipping] = useState(false);
  const [fontsReady, setFontsReady] = useState(
    () => typeof document === 'undefined' || !document.fonts
  );

  // Hold wordmark/headline reveal until document.fonts.ready resolves (capped at 1200ms)
  useEffect(() => {
    if (fontsReady) return undefined;
    let active = true;
    const capTimer = setTimeout(() => {
      if (active) setFontsReady(true);
    }, 1200);
    document.fonts.ready
      .then(() => {
        if (active) setFontsReady(true);
      })
      .catch(() => {
        if (active) setFontsReady(true);
      });
    return () => {
      active = false;
      clearTimeout(capTimer);
    };
  }, [fontsReady]);

  const timersRef = useRef([]);
  const rafRef = useRef(null);
  const curtainStartedRef = useRef(false);
  const liftedRef = useRef(false);
  const finishedRef = useRef(false);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const triggerFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (!liftedRef.current) {
      liftedRef.current = true;
      onCurtainLift?.();
    }
    onFinish?.();
  }, [onCurtainLift, onFinish]);

  const startCurtainLift = useCallback(
    (fastSkip = false) => {
      if (curtainStartedRef.current) return;
      curtainStartedRef.current = true;
      clearAllTimers();
      setMicPct(100);
      setIsSkipping(fastSkip);
      setPhase('curtain');

      const liftDelay = fastSkip ? 220 : 450; // ~3.20s in normal timeline (2.75 + 0.45)
      const totalLiftMs = fastSkip ? 680 : 1120; // ~3.87s in normal timeline (2.75 + 0.27 + 0.85)

      const tMid = setTimeout(() => {
        if (!liftedRef.current) {
          liftedRef.current = true;
          onCurtainLift?.();
        }
      }, liftDelay);

      const tEnd = setTimeout(() => {
        triggerFinish();
      }, totalLiftMs);

      timersRef.current.push(tMid, tEnd);
    },
    [clearAllTimers, onCurtainLift, triggerFinish]
  );

  // Reduced-motion timeline: 1.2s lockup crossfade -> fade out (never skips gate)
  useEffect(() => {
    if (!prefersReducedMotion) return undefined;
    const tLift = setTimeout(() => {
      if (!liftedRef.current) {
        liftedRef.current = true;
        onCurtainLift?.();
      }
    }, 1050);
    const tDone = setTimeout(() => {
      triggerFinish();
    }, 1200);
    const tFailSafe = setTimeout(() => {
      triggerFinish();
    }, 6000);
    return () => {
      clearTimeout(tLift);
      clearTimeout(tDone);
      clearTimeout(tFailSafe);
    };
  }, [prefersReducedMotion, onCurtainLift, triggerFinish]);

  // Full 3.9s cinematic timeline
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    // Phase A: Kinetic words (0.00s - 1.35s, ~0.45s each)
    const tW1 = setTimeout(() => setWordIdx(1), 450);
    const tW2 = setTimeout(() => setWordIdx(2), 900);

    // Phase B: Signature InteractUp lockup (1.35s - 2.75s, includes 0.75s hold)
    const tLockup = setTimeout(() => setPhase('lockup'), 1350);

    // Phase C: 4-column staggered curtain lift starts at 2.75s
    const tCurtain = setTimeout(() => startCurtainLift(false), 2750);

    // 6-second hard fail-safe timeout
    const tFailSafe = setTimeout(() => {
      triggerFinish();
    }, 6000);

    timersRef.current.push(tW1, tW2, tLockup, tCurtain, tFailSafe);

    // Smooth MIC CHECK 00% -> 100% counter by 2.00s
    const startMs = performance.now();
    const tick = (now) => {
      const ratio = Math.min(1, (now - startMs) / 2000);
      setMicPct(Math.round(ratio * 100));
      if (ratio < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      clearAllTimers();
      curtainStartedRef.current = false;
    };
  }, [prefersReducedMotion, startCurtainLift, triggerFinish, clearAllTimers]);

  // Escape key to skip intro
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (prefersReducedMotion) triggerFinish();
        else startCurtainLift(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [prefersReducedMotion, startCurtainLift, triggerFinish]);

  // Reduced-motion render
  if (prefersReducedMotion) {
    return (
      <motion.div
        key="intro-reduced"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        style={{ zIndex: ENTRY_Z_INDEX.intro }}
        className="fixed inset-0 bg-[#060911] flex flex-col items-center justify-center px-6"
        role="status"
        aria-label="Loading InteractUp"
      >
        <div className="font-display text-5xl sm:text-6xl font-extrabold tracking-[-0.04em]">
          <span className="text-[#F8FAFC]">Interact</span>
          <span className="text-[#FF5A36]">Up</span>
        </div>
        <p className="mt-3 font-mono-data text-xs tracking-[0.28em] text-[#94A3B8] uppercase">
          INDIA&apos;S FREE STAGE &amp; EXECUTION NETWORK
        </p>
      </motion.div>
    );
  }

  const isCurtainLifting = phase === 'curtain';
  const colDuration = isSkipping ? 0.5 : 0.85;
  const colStagger = isSkipping ? 0.05 : 0.09;

  return (
    <motion.div
      key="intro-stage"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      style={{ zIndex: ENTRY_Z_INDEX.intro }}
      className="fixed inset-0 pointer-events-none select-none overflow-hidden"
      role="status"
      aria-label="Loading InteractUp"
    >
      {/* 4-Column Staggered Pillar Curtain Backdrop */}
      <div className="grid grid-cols-4 fixed inset-0 pointer-events-auto">
        {CURTAIN_COLUMNS.map((col, idx) => (
          <motion.div
            key={col.id}
            initial={{ y: '0%' }}
            animate={{ y: isCurtainLifting ? '-100%' : '0%' }}
            transition={{
              duration: colDuration,
              delay: isCurtainLifting ? idx * colStagger : 0,
              ease: STAGE_EASE_CURTAIN,
            }}
            className="relative h-full bg-[#060911] border-r border-white/[0.03] last:border-r-0 will-change-transform"
          >
            {/* 4px Bottom Pillar Accent Edge + Faint Glow */}
            <div
              style={{
                backgroundColor: col.accent,
                boxShadow: `0 4px 18px ${col.glow}`,
              }}
              className="absolute bottom-0 inset-x-0 h-[4px]"
            />
          </motion.div>
        ))}
      </div>

      {/* Shared Scene 1/2 dot-grid + radial vignette + top 4-pillar hairline */}
      {!isCurtainLifting && (
        <StageBackdrop
          accentRgb="255, 90, 54"
          spotlightOpacity={phase === 'words' ? 0.08 : 0.12}
          showHairline
          hairlinePosition="top"
          animateSpotlight={phase !== 'words'}
          isReduced={prefersReducedMotion}
        />
      )}

      {/* Foreground Kinetic Stage Content */}
      <motion.div
        animate={{
          opacity: isCurtainLifting ? 0 : 1,
          y: isCurtainLifting ? -20 : 0,
        }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="fixed inset-0 z-10 flex flex-col items-center justify-center px-6 pointer-events-none"
      >
        {/* Phase A: Readable Kinetic Words (0.00s - 1.35s) */}
        {phase === 'words' && fontsReady && (
          <div
            style={{ fontSize: 'clamp(64px, 14vw, 180px)' }}
            className="relative w-full h-[1.2em] flex items-center justify-center overflow-clip"
          >
            <AnimatePresence mode="sync">
              <motion.div
                key={FLASH_WORDS[wordIdx].word}
                initial={{ y: '100%', opacity: 0.9 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '-100%', opacity: 0.9 }}
                transition={{ duration: 0.42, ease: STAGE_EASE_CURTAIN }}
                className="absolute inset-0 flex items-center justify-center font-display font-extrabold tracking-[-0.04em] leading-none text-[#F8FAFC] uppercase whitespace-nowrap will-change-transform"
              >
                <span>
                  {FLASH_WORDS[wordIdx].word}
                  <span style={{ color: FLASH_WORDS[wordIdx].dotColor }}>.</span>
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* Phase B: Signature "InteractUp" Stage Lockup (1.35s - 2.75s) */}
        {phase !== 'words' && fontsReady && (
          <div className="relative flex flex-col items-center text-center">
            {/* Subtle Ambient Spotlight Ring (peak opacity 12%) */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.05, opacity: 0.12 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                background:
                  'radial-gradient(circle at center, rgba(255, 90, 54, 0.9) 0%, rgba(59, 130, 246, 0.35) 45%, transparent 72%)',
              }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full pointer-events-none"
              aria-hidden="true"
            />

            {/* 5-Bar Animated Stage Audio Waveform (scaleY from center) */}
            <div className="relative z-10 flex items-center justify-center gap-1.5 h-8 mb-5" aria-hidden="true">
              {STAGE_WAVE_BARS.map((bar, idx) => (
                <motion.span
                  key={idx}
                  initial={{ scaleY: 0.3 }}
                  animate={{ scaleY: [0.35, bar.ratio, 0.45, bar.ratio * 0.85] }}
                  transition={{
                    duration: 0.8,
                    delay: idx * 0.08,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut',
                  }}
                  style={{
                    height: 28,
                    transformOrigin: 'center',
                    backgroundColor: bar.isCenter ? '#FF5A36' : 'rgba(248, 250, 252, 0.6)',
                  }}
                  className="w-1.5 rounded-full block"
                />
              ))}
            </div>

            {/* Letter-by-Letter Masked Wordmark Reveal */}
            <div
              className="relative z-10 flex items-baseline justify-center overflow-hidden py-1"
              aria-label="InteractUp"
            >
              {BRAND_LETTERS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.025,
                    ease: STAGE_EASE_REVEAL,
                  }}
                  className={`font-display text-5xl sm:text-7xl font-extrabold tracking-[-0.04em] leading-none ${
                    idx >= 8 ? 'text-[#FF5A36]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {char}
                </motion.span>
              ))}
            </div>

            {/* Mono Sub-Label */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.12, ease: 'easeOut' }}
              className="relative z-10 mt-4 font-mono-data text-[11px] sm:text-xs font-semibold tracking-[0.28em] text-[#94A3B8] uppercase"
            >
              INDIA&apos;S FREE STAGE &amp; EXECUTION NETWORK
            </motion.p>

            {/* 4 Small Pillar Dots (6px) Popping in with 0.06s Spring Stagger */}
            <div className="relative z-10 flex items-center justify-center gap-2.5 mt-4" aria-hidden="true">
              {CURTAIN_COLUMNS.map((col, idx) => (
                <motion.span
                  key={col.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 420,
                    damping: 20,
                    delay: 0.24 + idx * 0.06,
                  }}
                  style={{ backgroundColor: col.accent }}
                  className="w-[6px] h-[6px] rounded-full block"
                />
              ))}
            </div>
          </div>
        )}

        {/* Bottom-Left: Synced MIC CHECK Counter */}
        <div className="fixed bottom-6 left-6 z-20 flex items-center gap-2 font-mono-data text-xs font-bold tracking-wider">
          <motion.span
            animate={micPct >= 100 ? { opacity: [1, 0.35, 1] } : { opacity: 1 }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            className={`w-2 h-2 rounded-full ${
              micPct >= 100 ? 'bg-[#10B981]' : 'bg-[#FF5A36]'
            }`}
          />
          <span className={micPct >= 100 ? 'text-[#10B981]' : 'text-[#94A3B8]'}>
            {micPct >= 100
              ? 'MIC CHECK · 100% · ON AIR'
              : `MIC CHECK · ${String(micPct).padStart(2, '0')}%`}
          </span>
        </div>

        {/* Bottom-Right: Skip Intro Button (44px tap target) */}
        {!isCurtainLifting && (
          <StageSkipPill
            label="Skip Intro"
            icon={SkipForward}
            delay={0.3}
            isReduced={prefersReducedMotion}
            onClick={() => startCurtainLift(true)}
            className="pointer-events-auto fixed bottom-5 right-5 z-20"
          />
        )}

        {/* 1px Bottom Hairline Progress Bar Filling Across the Intro */}
        <div className="fixed bottom-0 inset-x-0 h-[1px] bg-white/10 pointer-events-none">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: isCurtainLifting ? 1 : 1 }}
            transition={{ duration: isSkipping ? 0.45 : 3.87, ease: 'linear' }}
            style={{
              transformOrigin: 'left',
              background: STAGE_HAIRLINE_GRADIENT,
            }}
            className="h-full w-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
