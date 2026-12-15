import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Zap, Award, Sparkles, X, Trophy } from 'lucide-react';
import { GAMIFICATION_FX_EVENT } from '../utils/passportStore';

const SHAPES = ['square', 'triangle', 'circle', 'bar'];
const PILLAR_COLORS = ['#FF5A36', '#3B82F6', '#10B981', '#F59E0B'];

const CONFETTI_PARTICLES = Array.from({ length: 10 }, (_, idx) => {
  const angle = (idx * 36 * Math.PI) / 180;
  const dist = 42 + ((idx * 17) % 48); // deterministic spread 42-89px
  return {
    id: idx,
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    rotate: (idx % 2 === 0 ? 1 : -1) * (90 + idx * 24),
    color: PILLAR_COLORS[idx % PILLAR_COLORS.length],
    shape: SHAPES[idx % SHAPES.length],
  };
});

function ToastItem({ toast, onDismiss, prefersReducedMotion }) {
  const [paused, setPaused] = useState(false);
  const [showConfetti, setShowConfetti] = useState(Boolean(toast.confetti && !prefersReducedMotion));

  useEffect(() => {
    if (!showConfetti) return undefined;
    const tc = setTimeout(() => setShowConfetti(false), 950);
    return () => clearTimeout(tc);
  }, [showConfetti]);

  useEffect(() => {
    if (paused) return undefined;
    const t = setTimeout(() => onDismiss(toast.id), 4500);
    return () => clearTimeout(t);
  }, [paused, onDismiss, toast.id]);

  const isRankUp = toast.kind === 'rankup';

  return (
    <motion.div
      layout
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 40, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`relative w-[min(92vw,360px)] rounded-2xl bg-[#FFFFFF]/95 dark:bg-[#0E1422]/95 backdrop-blur-xl border border-[#E2E8F0] dark:border-white/[0.12] ${
        isRankUp ? 'p-5' : 'p-4'
      } shadow-xl pointer-events-auto overflow-hidden`}
      style={{ borderLeft: `4px solid ${toast.accent || '#FF5A36'}` }}
      role="status"
    >
      {/* Deterministic 10-particle geometric confetti (squares, triangles, circles, bars) */}
      {showConfetti && (
        <div className="absolute top-1/2 left-6 pointer-events-none" aria-hidden="true">
          {CONFETTI_PARTICLES.map((p) => {
            const shapeClass =
              p.shape === 'circle'
                ? 'w-2 h-2 rounded-full'
                : p.shape === 'bar'
                  ? 'w-3 h-1 rounded-full'
                  : p.shape === 'triangle'
                    ? 'w-2.5 h-2.5'
                    : 'w-2 h-2 rounded-[2px]';
            return (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0.4, rotate: 0, opacity: 1 }}
                animate={{ x: p.dx, y: p.dy, scale: 1, rotate: p.rotate, opacity: 0 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                style={{
                  backgroundColor: p.color,
                  clipPath:
                    p.shape === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : undefined,
                }}
                className={`absolute block ${shapeClass}`}
              />
            );
          })}
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <motion.span
            initial={prefersReducedMotion ? false : { rotate: -14, scale: 0.8 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            style={{
              backgroundColor: `${toast.accent || '#FF5A36'}1F`,
              color: toast.accent || '#FF5A36',
            }}
            className={`${
              isRankUp ? 'w-10 h-10' : 'w-8 h-8'
            } rounded-xl flex items-center justify-center shrink-0 mt-0.5`}
          >
            {isRankUp ? (
              <Trophy className="w-5 h-5" />
            ) : toast.kind === 'badge' ? (
              <Sparkles className="w-4 h-4" />
            ) : (
              <Award className="w-4 h-4" />
            )}
          </motion.span>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono-data text-[10px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#8B9AB1]">
                {toast.eyebrow}
              </span>
              {toast.xpChip && (
                <span
                  style={{ color: toast.accent || '#FF5A36' }}
                  className="font-mono-data text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/10"
                >
                  +{toast.xpChip} XP
                </span>
              )}
            </div>

            {isRankUp && toast.oldRankName ? (
              <div className="font-display font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC] mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span className="text-[#64748B] dark:text-[#8B9AB1] line-through text-xs">
                  {toast.oldRankName}
                </span>
                <span className="text-xs text-[#64748B]">&rarr;</span>
                <span>{toast.title}</span>
              </div>
            ) : (
              <div className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC] truncate mt-0.5">
                {toast.title}
              </div>
            )}

            {toast.subtitle && (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5 leading-snug">
                {toast.subtitle}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Dismiss notification"
          className="min-w-[32px] min-h-[32px] rounded-lg text-[#475569] dark:text-[#8B9AB1] hover:bg-[#F5F7FB] dark:hover:bg-[#141C2E] flex items-center justify-center shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 1px Bottom Countdown Hairline */}
      <div className="absolute bottom-0 inset-x-0 h-[1px] bg-[#E2E8F0] dark:bg-white/[0.06]">
        {!paused && !prefersReducedMotion && (
          <motion.div
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: 4.5, ease: 'linear' }}
            style={{ transformOrigin: 'left', backgroundColor: toast.accent || '#FF5A36' }}
            className="h-full w-full"
          />
        )}
      </div>
    </motion.div>
  );
}

export default function GamificationLayer() {
  const prefersReducedMotion = useReducedMotion();
  const [bursts, setBursts] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [sparks, setSparks] = useState([]);
  const [rankEdgeGlow, setRankEdgeGlow] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const timersRef = useRef([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const onFx = (event) => {
      const detail = event?.detail;
      if (!detail) return;
      const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (detail.type === 'xp') {
        setBursts((prev) => {
          const offsetIdx = prev.length % 4;
          const nextBurst = {
            ...detail,
            id: uid,
            offsetY: offsetIdx * -18,
            offsetX: (offsetIdx % 2 === 0 ? 1 : -1) * offsetIdx * 8,
          };
          return [...prev.slice(-3), nextBurst];
        });
        setAnnouncement(`Earned ${detail.amount} XP for ${detail.reason || 'activity'}.`);
        const t = setTimeout(() => {
          setBursts((prev) => prev.filter((b) => b.id !== uid));
        }, 1150);
        timersRef.current.push(t);
      }

      if (detail.type === 'badge' && detail.badge) {
        if (!prefersReducedMotion) {
          try {
            if (navigator.userActivation?.hasBeenActive) {
              navigator.vibrate?.(12);
            }
          } catch {
            // ignore
          }
        }
        setAnnouncement(`Badge unlocked: ${detail.badge.label}.`);
        setToasts((prev) => [
          ...prev.slice(-2),
          {
            id: uid,
            kind: 'badge',
            eyebrow: 'BADGE UNLOCKED',
            title: detail.badge.label,
            subtitle: detail.badge.description,
            accent: detail.badge.accent || '#FF5A36',
            xpChip: detail.badge.xp || null,
            confetti: true,
          },
        ]);
      }

      if (detail.type === 'rankup' && detail.rank) {
        if (!prefersReducedMotion) {
          try {
            if (navigator.userActivation?.hasBeenActive) {
              navigator.vibrate?.(12);
            }
          } catch {
            // ignore
          }
          setRankEdgeGlow(true);
          const tg = setTimeout(() => setRankEdgeGlow(false), 900);
          timersRef.current.push(tg);
        }
        setAnnouncement(`Rank up to ${detail.rank.name}.`);
        setToasts((prev) => [
          ...prev.slice(-2),
          {
            id: uid,
            kind: 'rankup',
            eyebrow: 'RANK UP',
            oldRankName: detail.oldRank?.name || null,
            title: detail.rank.name,
            subtitle: `${detail.totalXp} total XP reached across InteractUp.`,
            accent: '#F59E0B',
            confetti: true,
          },
        ]);
      }

      if (detail.type === 'toast') {
        setAnnouncement(`${detail.title}: ${detail.subtitle || ''}`);
        setToasts((prev) => [
          ...prev.slice(-2),
          {
            id: uid,
            kind: 'quest',
            eyebrow: 'PASSPORT MILESTONE',
            title: detail.title,
            subtitle: detail.subtitle,
            accent: detail.accent || '#10B981',
            confetti: Boolean(detail.confetti),
          },
        ]);
      }

      if (detail.type === 'spark') {
        const pill = document.querySelector('[data-passport-pill]');
        const rect = pill?.getBoundingClientRect();
        const targetX = rect ? rect.left + rect.width / 2 : window.innerWidth - 110;
        const targetY = rect ? rect.top + rect.height / 2 : 32;
        setSparks((prev) => [
          ...prev.slice(-2),
          {
            id: uid,
            fromX: detail.x,
            fromY: detail.y,
            toX: targetX,
            toY: targetY,
          },
        ]);
        const ts = setTimeout(() => {
          setSparks((prev) => prev.filter((s) => s.id !== uid));
        }, 720);
        timersRef.current.push(ts);
      }
    };

    window.addEventListener(GAMIFICATION_FX_EVENT, onFx);
    return () => {
      window.removeEventListener(GAMIFICATION_FX_EVENT, onFx);
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
  }, [prefersReducedMotion]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[120] pointer-events-none">
      {/* Screen-reader live region for XP, Badge, and Rank-Up awards */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* 0.9s Viewport-Edge Glow Pulse (10% opacity) on Rank-Up */}
      <AnimatePresence>
        {rankEdgeGlow && !prefersReducedMotion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            style={{ boxShadow: 'inset 0 0 90px rgba(245, 158, 11, 0.10)' }}
            className="fixed inset-0 pointer-events-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Floating +XP Bursts (max 4 concurrent, spring pop-in, 56px rise over 1.1s) */}
      <AnimatePresence>
        {bursts.map((b) => (
          <div
            key={b.id}
            style={{ left: b.x + (b.offsetX || 0), top: b.y + (b.offsetY || 0) }}
            className="fixed -translate-x-1/2 pointer-events-none"
          >
            {!prefersReducedMotion && (
              <motion.span
                initial={{ scale: 0.6, opacity: 0.5 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                style={{ borderColor: b.color || '#FF5A36' }}
                className="absolute inset-0 rounded-full border-2"
              />
            )}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 0, scale: 0.7 }}
              animate={
                prefersReducedMotion
                  ? { opacity: [0, 1, 1, 0] }
                  : { opacity: [0, 1, 1, 0], y: -56, scale: 1 }
              }
              exit={{ opacity: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.8 }
                  : {
                      y: { duration: 1.1, ease: 'easeOut' },
                      opacity: { duration: 1.1, ease: 'easeOut' },
                      scale: { type: 'spring', stiffness: 420, damping: 18 },
                    }
              }
              style={{
                backgroundColor: b.color || '#FF5A36',
                boxShadow: `0 6px 20px -4px ${b.color || '#FF5A36'}66`,
              }}
              className="relative inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[#0B0F1A] font-mono-data text-xs font-bold whitespace-nowrap"
            >
              <Zap className="w-3 h-3 shrink-0" />
              <span>+{b.amount} XP</span>
              {b.multiplier > 1 && <span className="opacity-80">x{b.multiplier}</span>}
            </motion.div>
          </div>
        ))}
      </AnimatePresence>

      {/* Flying Collectible Sparks -> Passport Pill (0.7s arc) */}
      <AnimatePresence>
        {!prefersReducedMotion &&
          sparks.map((s) => (
            <motion.div
              key={s.id}
              initial={{ x: s.fromX, y: s.fromY, scale: 1.2, opacity: 1 }}
              animate={{
                x: [s.fromX, (s.fromX + s.toX) / 2, s.toX],
                y: [s.fromY, Math.min(s.fromY, s.toY) - 42, s.toY],
                scale: [1.2, 1.0, 0.5],
                opacity: [1, 1, 0.1],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B] text-[#F59E0B] flex items-center justify-center"
            >
              <Sparkles className="w-4 h-4" />
            </motion.div>
          ))}
      </AnimatePresence>

      {/* Stacked Top-Right Toasts (max 3 visible) */}
      <div className="fixed top-20 right-4 flex flex-col gap-2.5 items-end pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastItem
              key={toast.id}
              toast={toast}
              onDismiss={dismissToast}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>,
    document.body
  );
}
