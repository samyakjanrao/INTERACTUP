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
      whileHover={prefersReducedMotion || collected ? undefined : { scale: 1.12, rotate: 8 }}
      whileTap={collected ? undefined : { scale: 0.92 }}
      disabled={collected}
      onClick={(e) => {
        if (!collected) collectSpark(sparkId, e.currentTarget);
      }}
      aria-label={collected ? `Hidden spark ${sparkId} collected` : 'Collect hidden ecosystem spark (+20 XP)'}
      title={collected ? 'Spark collected' : 'Hidden Ecosystem Spark (+20 XP)'}
      className={`min-w-[44px] min-h-[44px] rounded-2xl border inline-flex items-center justify-center transition-colors ${
        collected
          ? 'bg-[#ECFDF5] dark:bg-[#10B981]/[0.08] border-[#10B981]/30 text-[#047857] dark:text-[#34D399] cursor-default'
          : 'bg-[#FFFFFF] dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] opacity-75 hover:opacity-100'
      } ${className}`}
      style={collected ? undefined : { color: accent }}
    >
      {collected ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
    </motion.button>
  );
}
