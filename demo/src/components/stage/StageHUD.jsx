import { motion } from 'framer-motion';
import { SkipForward } from 'lucide-react';
import { STAGE_EASE_REVEAL } from './StageBackdrop';

export const STAGE_WAVE_BARS = [
  { ratio: 0.45, isCenter: false },
  { ratio: 0.78, isCenter: false },
  { ratio: 1.0, isCenter: true },
  { ratio: 0.78, isCenter: false },
  { ratio: 0.45, isCenter: false },
];

export function StageWaveform({
  bars = STAGE_WAVE_BARS,
  isReduced = false,
  size = 'md',
  className = '',
}) {
  const heightPx = size === 'sm' ? 16 : 22;
  const barWidthClass = size === 'sm' ? 'w-[2px]' : 'w-[3px]';
  const gapClass = size === 'sm' ? 'gap-[3px]' : 'gap-1';

  return (
    <div
      className={`inline-flex items-center justify-center ${gapClass} ${className}`}
      style={{ height: `${heightPx}px` }}
      aria-hidden="true"
    >
      {bars.map((bar, idx) => (
        <motion.span
          key={idx}
          className={`${barWidthClass} rounded-full origin-center ${
            bar.isCenter ? 'bg-[#FF5A36]' : 'bg-slate-600/70 dark:bg-[#F8FAFC]/60'
          }`}
          style={{ height: `${Math.round(heightPx * bar.ratio)}px` }}
          animate={
            isReduced
              ? { scaleY: bar.ratio }
              : { scaleY: [0.35 * bar.ratio, bar.ratio, 0.45 * bar.ratio] }
          }
          transition={
            isReduced
              ? { duration: 0 }
              : {
                  duration: 0.8,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut',
                  delay: idx * 0.08,
                }
          }
        />
      ))}
    </div>
  );
}

export function StageWordmark({ size = 'sm', className = '' }) {
  const textSize =
    size === 'lg'
      ? 'text-[clamp(44px,8vw,86px)] leading-[1.02]'
      : 'text-base sm:text-lg leading-none';

  return (
    <span
      className={`font-display font-extrabold tracking-[-0.04em] text-slate-900 dark:text-[#F8FAFC] select-none ${textSize} ${className}`}
    >
      Interact<span className="text-[#FF5A36]">Up</span>
    </span>
  );
}

export function StageSkipPill({
  label = 'Skip Intro',
  onClick,
  delay = 0,
  isReduced = false,
  className = '',
  icon: Icon = SkipForward,
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={delay > 0 ? { opacity: 0, y: isReduced ? 0 : 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: isReduced ? 0 : delay, ease: STAGE_EASE_REVEAL }}
      className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/[0.06] hover:bg-slate-900/[0.12] border border-slate-900/15 text-slate-800 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] dark:border-white/15 dark:text-[#F8FAFC] text-xs font-mono-data font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F7FB] dark:focus-visible:ring-offset-[#060911] ${className}`}
    >
      <span>{label}</span>
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
    </motion.button>
  );
}
