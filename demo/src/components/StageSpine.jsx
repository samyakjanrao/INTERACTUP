import React, { useEffect, useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const MILESTONE_COLORS = ['#FF5A36', '#3B82F6', '#10B981', '#F59E0B'];

export default function StageSpine({
  containerRef,
  beatIds = [],
  smoothProgress,
  accentColor = '#FF5A36',
  activeAudience = 'students',
}) {
  const prefersReducedMotion = useReducedMotion();
  const [spineHeight, setSpineHeight] = useState(0);
  const [milestones, setMilestones] = useState([]);
  const [progressVal, setProgressVal] = useState(0);

  const measure = useCallback(() => {
    const container = containerRef?.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const nextHeight = Math.max(120, container.scrollHeight - 40);
    setSpineHeight(nextHeight);

    const points = beatIds
      .map((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const top = Math.max(8, Math.round(r.top - cRect.top + 12));
        return {
          id,
          top,
          ratio: nextHeight > 0 ? Math.min(1, Math.max(0, top / nextHeight)) : 0,
          color: MILESTONE_COLORS[idx % MILESTONE_COLORS.length],
        };
      })
      .filter(Boolean);

    setMilestones(points);
  }, [containerRef, beatIds]);

  useEffect(() => {
    measure();
    const container = containerRef?.current;
    let ro = null;
    if (container && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measure());
      ro.observe(container);
    }
    const onResize = () => measure();
    window.addEventListener('resize', onResize, { passive: true });
    const t = setTimeout(measure, 380);

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', onResize);
      clearTimeout(t);
    };
  }, [measure, containerRef, activeAudience]);

  useEffect(() => {
    if (!smoothProgress) return undefined;
    return smoothProgress.on('change', (v) => {
      setProgressVal(v);
    });
  }, [smoothProgress]);

  if (!spineHeight) return null;

  return (
    <div
      aria-hidden="true"
      className="hidden xl:block pointer-events-none absolute top-8 left-2 2xl:left-[max(0.75rem,calc(50%-38.5rem))] bottom-8 w-6 z-20"
    >
      <svg
        width="24"
        height={spineHeight}
        viewBox={`0 0 24 ${spineHeight}`}
        fill="none"
        className="overflow-visible"
      >
        {/* Background Track */}
        <line
          x1="12"
          y1="0"
          x2="12"
          y2={spineHeight}
          stroke="currentColor"
          strokeWidth="1"
          className="text-[#0F172A]/[0.08] dark:text-white/[0.08]"
        />

        {/* Scroll-Drawn Active Pillar Line */}
        <motion.line
          x1="12"
          y1="0"
          x2="12"
          y2={spineHeight}
          stroke={accentColor}
          strokeWidth="1.5"
          strokeOpacity="0.6"
          strokeLinecap="round"
          style={{
            pathLength: prefersReducedMotion ? 1 : smoothProgress,
          }}
        />
      </svg>

      {/* Pillar-Colored Milestone Dots */}
      {milestones.map((m) => {
        const passed = progressVal >= Math.max(0, m.ratio - 0.04);
        return (
          <div
            key={m.id}
            style={{ top: m.top }}
            className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          >
            {passed && !prefersReducedMotion && (
              <motion.span
                initial={{ scale: 0.8, opacity: 0.7 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                style={{ borderColor: m.color }}
                className="absolute w-3 h-3 rounded-full border"
              />
            )}
            <motion.span
              animate={{
                scale: passed ? 1.4 : 1,
                backgroundColor: passed ? m.color : 'rgba(148, 163, 184, 0.35)',
              }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="w-2 h-2 rounded-full block"
              style={{
                boxShadow: passed ? `0 0 0 2px rgba(6, 9, 17, 0.85)` : undefined,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
