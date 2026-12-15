import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Zap, Award, Sparkles, X, Trophy } from 'lucide-react';
import { GAMIFICATION_FX_EVENT } from '../utils/passportStore';

const CONFETTI_PARTICLES = Array.from({ length: 10 }, (_, idx) => {
  const angle = (idx * 36 * Math.PI) / 180;
  const colors = ['#FF5A36', '#3B82F6', '#10B981', '#F59E0B'];
  const dist = idx % 2 === 0 ? 64 : 46;
  return {
    id: idx,
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    color: colors[idx % colors.length],
  };
});

function ToastItem({ toast, onDismiss, prefersReducedMotion }) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const t = setTimeout(() => onDismiss(toast.id), 4500);
    return () => clearTimeout(t);
  }, [paused, onDismiss, toast.id]);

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
      className="relative w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.12] p-4 shadow-lg pointer-events-auto overflow-hidden"
      style={{ borderLeft: `4px solid ${toast.accent || '#FF5A36'}` }}
      role="status"
    >
      {/* Deterministic 10-particle geometric confetti at 36deg intervals */}
      {!prefersReducedMotion && toast.confetti && (
        <div className="absolute top-1/2 left-6 pointer-events-none" aria-hidden="true">
          {CONFETTI_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0.5, opacity: 1 }}
              animate={{ x: p.dx, y: p.dy, scale: 1, opacity: 0 }}
              transition={{ duration: 0.72, ease: 'easeOut' }}
              style={{ backgroundColor: p.color }}
              className="absolute w-1.5 h-1.5 rounded-full block"
            />
          ))}
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            style={{ backgroundColor: `${toast.accent || '#FF5A36'}1F`, color: toast.accent || '#FF5A36' }}
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
          >
            {toast.kind === 'rankup' ? <Trophy className="w-4 h-4" /> : <Award className="w-4 h-4" />}
          </span>
          <div className="min-w-0">
            <div className="font-mono-data text-[10px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#8B9AB1]">
              {toast.eyebrow}
            </div>
            <div className="font-display font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC] truncate">
              {toast.title}
            </div>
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
          className="w-7 h-7 rounded-lg text-[#475569] dark:text-[#8B9AB1] hover:bg-[#F5F7FB] dark:hover:bg-[#141C2E] flex items-center justify-center shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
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
        setBursts((prev) => [...prev.slice(-3), { ...detail, id: uid }]);
        const t = setTimeout(() => {
          setBursts((prev) => prev.filter((b) => b.id !== uid));
        }, 950);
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
        setToasts((prev) => [
          ...prev.slice(-2),
          {
            id: uid,
            kind: 'badge',
            eyebrow: 'Badge Unlocked',
            title: detail.badge.label,
            subtitle: detail.badge.description,
            accent: detail.badge.accent || '#FF5A36',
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
          const tg = setTimeout(() => setRankEdgeGlow(false), 1200);
          timersRef.current.push(tg);
        }
        setToasts((prev) => [
          ...prev.slice(-2),
          {
            id: uid,
            kind: 'rankup',
            eyebrow: 'Passport Rank Up',
            title: detail.rank.name,
            subtitle: `${detail.totalXp} total XP reached across InteractUp.`,
            accent: '#F59E0B',
            confetti: true,
          },
        ]);
      }

      if (detail.type === 'toast') {
        setToasts((prev) => [
          ...prev.slice(-2),
          {
            id: uid,
            kind: 'quest',
            eyebrow: 'Passport Milestone',
            title: detail.title,
            subtitle: detail.subtitle,
            accent: detail.accent || '#10B981',
            confetti: false,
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
        }, 700);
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

  return (
    <div className="fixed inset-0 z-[120] pointer-events-none" aria-live="polite">
      {/* Subtle Rank-Up Edge Screen Glow */}
      <AnimatePresence>
        {rankEdgeGlow && !prefersReducedMotion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            style={{ boxShadow: 'inset 0 0 80px rgba(245, 158, 11, 0.25)' }}
            className="fixed inset-0 pointer-events-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Floating +XP Bursts (max 4 concurrent) */}
      <AnimatePresence>
        {bursts.map((b) => (
          <div
            key={b.id}
            style={{ left: b.x, top: b.y }}
            className="fixed -translate-x-1/2 pointer-events-none"
          >
            {!prefersReducedMotion && (
              <motion.span
                initial={{ scale: 0.9, opacity: 0.7 }}
                animate={{ scale: 2.3, opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                style={{ borderColor: b.color || '#FF5A36' }}
                className="absolute inset-0 rounded-full border-2"
              />
            )}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 0, scale: 0.9 }}
              animate={
                prefersReducedMotion
                  ? { opacity: [0, 1, 1, 0] }
                  : { opacity: [0, 1, 1, 0], y: -36, scale: [0.9, 1.06, 1] }
              }
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              style={{ backgroundColor: b.color || '#FF5A36' }}
              className="relative inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[#0B0F1A] font-mono-data text-xs font-bold shadow-sm whitespace-nowrap"
            >
              <Zap className="w-3 h-3 shrink-0" />
              <span>+{b.amount} XP</span>
              {b.multiplier > 1 && <span className="opacity-80">x{b.multiplier}</span>}
            </motion.div>
          </div>
        ))}
      </AnimatePresence>

      {/* Flying Collectible Sparks -> Passport Pill */}
      <AnimatePresence>
        {!prefersReducedMotion &&
          sparks.map((s) => (
            <motion.div
              key={s.id}
              initial={{ x: s.fromX, y: s.fromY, scale: 1.2, opacity: 1 }}
              animate={{ x: s.toX, y: s.toY, scale: 0.5, opacity: 0.1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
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
    </div>
  );
}
