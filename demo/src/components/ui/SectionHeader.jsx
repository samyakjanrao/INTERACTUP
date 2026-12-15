import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  accentColor = '#FF5A36',
  action = null,
  align = 'left',
  as = 'h2',
}) {
  const prefersReducedMotion = useReducedMotion();
  const HeadingTag = as;

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${
        align === 'center' ? 'text-center sm:flex-col sm:items-center max-w-3xl mx-auto' : ''
      }`}
    >
      <div className={align === 'center' ? 'text-center' : 'min-w-0'}>
        <div
          className={`inline-flex items-center gap-2.5 ${
            align === 'center' ? 'justify-center' : ''
          }`}
        >
          {index && (
            <span className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1]">
              {index}
            </span>
          )}
          {eyebrow && (
            <span
              className="font-mono-data text-xs font-semibold uppercase tracking-widest"
              style={{ color: accentColor }}
            >
              {eyebrow}
            </span>
          )}
        </div>

        <div className="overflow-hidden mt-2">
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeadingTag className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] [text-wrap:balance]">
              {title}
            </HeadingTag>
          </motion.div>
        </div>

        {description && (
          <p className="mt-2 text-sm sm:text-base text-[#475569] dark:text-[#8B9AB1] leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
