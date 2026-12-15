import React from 'react';
import { motion } from 'framer-motion';
import { getPillarMeta } from './pillarMap';

export default function GlidingTabBar({ tabs, activeId, onSelect, layoutId, ariaLabel }) {
  return (
    <div
      className="inline-flex flex-wrap gap-1 p-1.5 rounded-2xl bg-card border border-line"
      role="tablist"
      aria-label={ariaLabel}
    >
      {tabs.map((tab) => {
        const active = activeId === tab.id;
        const pillar = tab.pillar ? getPillarMeta(tab.pillar) : null;
        const activeBg = pillar ? pillar.pillActive : 'bg-projects text-projects-ink';

        return (
          <motion.button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(tab.id)}
            className={`relative min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              active ? '' : 'text-body hover:text-heading'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className={`absolute inset-0 rounded-xl z-0 ${activeBg}`}
              />
            )}
            <span
              className={`relative z-10 ${
                active ? (pillar && pillar.id !== 'projects' ? 'text-speaking-ink' : 'text-projects-ink') : ''
              }`}
            >
              {tab.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
