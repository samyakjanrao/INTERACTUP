import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

export default function StatTile({
  value,
  suffix = '',
  label,
  delta = null,
  accentColor = '#FF5A36',
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const isNumeric = typeof value === 'number' && Number.isFinite(value);
  const [displayNum, setDisplayNum] = useState(prefersReducedMotion && isNumeric ? value : 0);

  useEffect(() => {
    if (!isNumeric) return undefined;
    if (prefersReducedMotion) {
      setDisplayNum(value);
      return undefined;
    }
    if (!inView) return undefined;

    let raf = null;
    const t0 = performance.now();
    const duration = 900;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayNum(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [inView, value, isNumeric, prefersReducedMotion]);

  const formatted = isNumeric ? new Intl.NumberFormat('en-US').format(displayNum) : value;

  return (
    <div
      ref={ref}
      className={`card-edge-sweep rounded-2xl bg-[#F5F7FB]/80 dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] px-4 py-3.5 ${className}`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <div className="font-mono-data tabular-nums text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
          {formatted}
          {suffix && <span style={{ color: accentColor }}>{suffix}</span>}
        </div>
        {delta && (
          <span
            style={{ color: accentColor }}
            className="font-mono-data text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08]"
          >
            {delta}
          </span>
        )}
      </div>
      <div className="text-xs font-medium text-[#475569] dark:text-[#8B9AB1] mt-1">{label}</div>
    </div>
  );
}
