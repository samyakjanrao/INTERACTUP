import React, { useSyncExternalStore } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Check } from 'lucide-react';
import {
  collectSpark,
  getPassportSnapshot,
  subscribePassport,
} from '../utils/passportStore';

export default function HiddenSpark({ sparkId, accent = '#F59E0B', className = '' }) {
  const prefersReducedMotion = useReducedMotion();
  const passport = useSyncExternalStore(subscribePassport, getPassportSnapshot);
  const collected = passport.collectedSparks.includes(sparkId);

  return (
    <motion.button
      type="button"
      animate={
        !prefersReducedMotion && !collected
          ? { opacity: [0.4, 0.75, 0.4] }
          : { opacity: collected ? 1 : 0.5 }
      }
      transition={
        !prefersReducedMotion && !collected
          ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
          : undefined
      }
      whileHover={prefersReducedMotion || collected ? undefined : { scale: 1.12, rotate: 8, opacity: 1 }}
      whileTap={collected ? undefined : { scale: 0.92 }}
      disabled={collected}
      onClick={(e) => {
        if (!collected) collectSpark(sparkId, e.currentTarget);
      }}
      aria-label={collected ? `Hidden spark ${sparkId} collected` : 'Hidden spark, collect for 15 XP'}
      title={collected ? 'Spark collected' : 'Hidden Ecosystem Spark (+15 XP)'}
      className={`min-w-[44px] min-h-[44px] rounded-2xl border inline-flex items-center justify-center transition-colors ${
        collected
          ? 'bg-[#ECFDF5] dark:bg-[#10B981]/[0.08] border-[#10B981]/30 text-[#047857] dark:text-[#34D399] cursor-default'
          : 'bg-[#FFFFFF] dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] hover:opacity-100'
      } ${className}`}
      style={collected ? undefined : { color: accent }}
    >
      {collected ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
    </motion.button>
  );
}
