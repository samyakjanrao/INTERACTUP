import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Clock, AlertCircle, Inbox } from 'lucide-react';
import { GoalNudgeTag } from '../../context/StagePassContext';

const ACCENT_TOKENS = {
  coral: { hex: '#FF5A36', rgb: '255, 90, 54', textClass: 'text-[#B83214] dark:text-[#FF8A70]' },
  blue: { hex: '#3B82F6', rgb: '59, 130, 246', textClass: 'text-[#1D4ED8] dark:text-[#7EA6FF]' },
  emerald: { hex: '#10B981', rgb: '16, 185, 129', textClass: 'text-[#047857] dark:text-[#34D399]' },
  amber: { hex: '#F59E0B', rgb: '245, 158, 11', textClass: 'text-[#92400E] dark:text-[#FBBF24]' },
};

export default function ToolShell({
  toolCode = 'TOOL 01',
  title,
  description,
  Icon,
  pillar = 'coral',
  xpReward = 15,
  completed = false,
  difficulty = 0, // 0 hides bars, 1-3 renders 3 difficulty bars
  timeEstimate = null,
  featureId = null,
  loading = false,
  error = null,
  empty = null,
  className = '',
  children,
}) {
  const token = ACCENT_TOKENS[pillar] || ACCENT_TOKENS.coral;

  return (
    <div
      className={`card-edge-sweep rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] shadow-[var(--card-shadow)] p-5 sm:p-7 space-y-5 ${className}`}
    >
      {/* Top Tool Chrome Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-white/[0.08]">
        <div className="flex items-start gap-3.5 min-w-0">
          <span
            style={{
              backgroundColor: `rgba(${token.rgb}, 0.12)`,
              borderColor: `rgba(${token.rgb}, 0.28)`,
              color: token.hex,
            }}
            className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5"
          >
            {Icon ? <Icon className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-mono-data text-[11px] font-bold uppercase tracking-wider ${token.textClass}`}>
                {toolCode}
              </span>
              {timeEstimate && (
                <span className="inline-flex items-center gap-1 font-mono-data text-[11px] text-[#475569] dark:text-[#8B9AB1]">
                  <Clock className="w-3 h-3" />
                  <span>{timeEstimate}</span>
                </span>
              )}
              {difficulty > 0 && (
                <span
                  className="inline-flex items-end gap-0.5 h-3"
                  aria-label={`Difficulty ${difficulty} of 3`}
                  title={`Difficulty ${difficulty}/3`}
                >
                  {[1, 2, 3].map((lvl) => (
                    <span
                      key={lvl}
                      style={{
                        height: lvl === 1 ? 5 : lvl === 2 ? 8 : 11,
                        backgroundColor:
                          lvl <= difficulty ? token.hex : 'rgba(148, 163, 184, 0.3)',
                      }}
                      className="w-1 rounded-full block"
                    />
                  ))}
                </span>
              )}
              {featureId && <GoalNudgeTag featureId={featureId} />}
            </div>

            {title && (
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Right: XP Reward Chip + Status Chip */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {xpReward > 0 && (
            <span
              style={{
                backgroundColor: `rgba(${token.rgb}, 0.10)`,
                borderColor: `rgba(${token.rgb}, 0.28)`,
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-mono-data text-[11px] font-bold ${token.textClass}`}
            >
              <Zap className="w-3 h-3" />
              <span>+{xpReward} XP</span>
            </span>
          )}

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono-data text-[11px] font-bold transition-colors ${
              completed
                ? 'bg-[#ECFDF5] dark:bg-[#10B981]/[0.10] border-[#10B981]/35 text-[#047857] dark:text-[#34D399]'
                : 'bg-[#F5F7FB] dark:bg-[#141C2E] border-[#E2E8F0] dark:border-white/[0.08] text-[#475569] dark:text-[#8B9AB1]'
            }`}
          >
            {completed && (
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
                <motion.path
                  d="M3.5 8.5L6.5 11.5L12.5 4.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                />
              </svg>
            )}
            <span>{completed ? 'Completed' : 'Not tried'}</span>
          </span>
        </div>
      </div>

      {/* Consistent Loading / Error / Empty / Content States */}
      {loading ? (
        <div className="space-y-3 py-4" aria-busy="true" aria-label="Loading tool">
          <div className="h-4 w-2/3 rounded-lg bg-[#E2E8F0]/70 dark:bg-white/[0.06] animate-pulse" />
          <div className="h-24 w-full rounded-2xl bg-[#E2E8F0]/50 dark:bg-white/[0.04] animate-pulse" />
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-[#FFF2EE] dark:bg-[#FF5A36]/[0.08] border border-[#FF5A36]/30 p-4 flex items-center gap-3 text-sm text-[#B83214] dark:text-[#FF8A70]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : empty ? (
        <div className="rounded-2xl bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] p-6 text-center text-sm text-[#475569] dark:text-[#8B9AB1] flex flex-col items-center gap-2">
          <Inbox className="w-5 h-5 opacity-70" />
          <span>{empty}</span>
        </div>
      ) : (
        <div>{children}</div>
      )}
    </div>
  );
}
