import React, { useState, useEffect, useRef } from 'react';
import { Award, Flame, Mic, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getRankInfo, getEarnedBadges } from './speakingProfile';

export default function SpeakingProfilePill({ profile, onStartFirstTalk }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  const rank = getRankInfo(profile.xp);
  const badges = getEarnedBadges(profile);
  const isNewVisitor = profile.sessions === 0;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      const t = e.target;
      const tag = t?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) {
        return;
      }
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onOutsideClick = (e) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onOutsideClick);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onOutsideClick);
    };
  }, [open]);

  return (
    <div className="relative">
      <motion.button
        ref={triggerRef}
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-label="Your Speaking Profile"
        className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-line bg-card text-xs font-medium text-heading hover:bg-card-subtle transition-colors"
      >
        <Mic className="w-3.5 h-3.5 text-speaking-text shrink-0" />
        {isNewVisitor ? (
          <span className="font-semibold">Start your first 30s talk</span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <span className="font-semibold hidden sm:inline">{rank.name}</span>
            <span className="font-mono-data text-speaking-text font-semibold">{profile.xp} XP</span>
            <span className="font-mono-data text-community-text inline-flex items-center gap-0.5">
              <Flame className="w-3 h-3" />
              {profile.streak}d
            </span>
          </span>
        )}
      </motion.button>

      {/* Desktop Popover + Mobile Bottom Sheet */}
      <AnimatePresence>
        {open && (
          <>
            {/* Mobile backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-heading/40 md:hidden"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-label="Your Speaking Profile details"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl md:rounded-2xl md:inset-auto md:right-0 md:top-full md:mt-2 md:w-88 bg-card border border-line shadow-lg p-5 pb-8 md:pb-5"
            >
              <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-line">
                <div>
                  <p className="font-mono-data text-[11px] text-speaking-text font-medium">
                    Your Speaking Profile
                  </p>
                  <h3 className="font-display text-lg font-bold text-heading mt-0.5">
                    {isNewVisitor ? 'Ready for your first mic' : rank.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close speaking profile"
                  className="min-w-[44px] min-h-[44px] -mt-1 -mr-1 rounded-xl flex items-center justify-center text-body hover:bg-card-subtle"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isNewVisitor ? (
                <div className="pt-4 space-y-4">
                  <p className="text-sm text-body leading-relaxed">
                    Record one 30-second impromptu talk to earn your first 25 XP, start a daily streak, and unlock your speaking telemetry log.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setOpen(false);
                      onStartFirstTalk();
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-speaking text-speaking-ink font-semibold text-sm inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Start your first 30s talk</span>
                  </motion.button>
                  <p className="text-xs text-muted">
                    Progress is saved on this device only.
                  </p>
                </div>
              ) : (
                <div className="pt-4 space-y-4">
                  {/* Rank Progress */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-mono-data font-semibold text-heading">{profile.xp} XP</span>
                      <span className="text-muted">
                        {rank.nextName ? `${rank.xpToNext} XP to ${rank.nextName}` : 'Top rank reached'}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-card-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full bg-speaking transition-all duration-300"
                        style={{ width: `${rank.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Streak & Sessions */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-community-tint border border-community/20 p-3">
                      <div className="text-xs text-community-text font-medium inline-flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5" />
                        <span>Daily Streak</span>
                      </div>
                      <div className="font-mono-data text-xl font-bold text-heading mt-0.5">
                        {profile.streak} {profile.streak === 1 ? 'day' : 'days'}
                      </div>
                    </div>
                    <div className="rounded-xl bg-projects-tint border border-projects/20 p-3">
                      <div className="text-xs text-projects-text font-medium inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" />
                        <span>Booth Takes</span>
                      </div>
                      <div className="font-mono-data text-xl font-bold text-heading mt-0.5">
                        {profile.sessions}
                      </div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div>
                    <p className="text-xs font-medium text-muted mb-2">Badges</p>
                    {badges.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {badges.map((b) => (
                          <span
                            key={b}
                            className="text-xs font-medium px-2.5 py-1 rounded-lg bg-startups-tint text-startups-text border border-startups/20"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-body">Complete a session to unlock badges.</p>
                    )}
                  </div>

                  {/* Recent Booth Attempts */}
                  <div>
                    <p className="text-xs font-medium text-muted mb-2">Recent Booth Attempts</p>
                    <div className="space-y-1.5">
                      {profile.recentAttempts.slice(0, 3).map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-canvas border border-line"
                        >
                          <span className="truncate font-medium text-heading max-w-[140px]">
                            {att.category}
                          </span>
                          <span className="font-mono-data text-body">
                            {att.fluencyScore}/100 · {att.wpm} WPM
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-[11px] text-muted pt-1 border-t border-line">
                    Progress is saved on this device only.
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
