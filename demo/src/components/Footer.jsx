import React from 'react';
import { ArrowUpRight, ArrowUp, Globe, Mic, GraduationCap, Building2, Users } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import useSmoothProgress from '../hooks/useSmoothProgress';
import { NAV_TABS } from '../data/interactupData';

const AUDIENCE_QUICK_JUMPS = [
  { id: 'students', label: 'Students & Young Pros', accent: '#FF5A36', Icon: Mic },
  { id: 'colleges', label: 'Colleges & Institutions', accent: '#3B82F6', Icon: GraduationCap },
  { id: 'companies', label: 'Companies & Brands', accent: '#10B981', Icon: Building2 },
  { id: 'communities', label: 'Communities & Entrepreneurs', accent: '#F59E0B', Icon: Users },
];

const FOOTER_WAVE = [0.45, 0.78, 1.0, 0.78, 0.45];

export default function Footer({ onSelectTab }) {
  const prefersReducedMotion = useReducedMotion();
  const { smoothProgress } = useSmoothProgress();

  const handleLink = (e, tabId, payload = {}) => {
    e.preventDefault();
    onSelectTab(tabId, payload);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className="relative z-10 mt-16 bg-[#FFFFFF] dark:bg-[#0E1422] border-t border-[#E2E8F0] dark:border-white/[0.08] pb-24 md:pb-12 transition-colors duration-300">
      {/* 4-Pillar Color Divider Row */}
      <div className="grid grid-cols-4 h-[2px] w-full" aria-hidden="true">
        <span className="bg-[#FF5A36]" />
        <span className="bg-[#3B82F6]" />
        <span className="bg-[#10B981]" />
        <span className="bg-[#F59E0B]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E2E8F0] dark:border-white/[0.08]">
          {/* Brand & Ecosystem Badge */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-0.5 h-6 px-2 rounded-lg bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08]" aria-hidden="true">
                {FOOTER_WAVE.map((ratio, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: `${Math.round(ratio * 14)}px`,
                      backgroundColor: idx === 2 ? '#FF5A36' : 'currentColor',
                    }}
                    className={`w-[2px] rounded-full ${idx === 2 ? '' : 'text-[#64748B] dark:text-[#94A3B8]'}`}
                  />
                ))}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl tracking-[-0.04em] text-[#0F172A] dark:text-[#F8FAFC]">
                  Interact<span className="text-[#FF5A36]">Up</span>
                </span>
                <span className="font-mono-data text-xs text-[#475569] dark:text-[#8B9AB1]">
                  &middot; interactup.in
                </span>
              </div>
            </div>

            <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-prose">
              Connecting students across all academic streams, working professionals, founders,
              colleges, and corporate teams through live speaking practice and pan-India execution.
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] font-mono-data text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              <Globe className="w-3.5 h-3.5 text-[#10B981]" />
              <span>100% Free Global &amp; Pan-India Ecosystem</span>
            </div>
          </div>

          {/* 5 Main Navigation Links */}
          <div className="md:col-span-3">
            <h4 className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#8B9AB1] mb-3">
              Navigation
            </h4>
            <ul className="space-y-1">
              {NAV_TABS.map((tab, index) => (
                <li key={tab.id}>
                  <a
                    href={`#${tab.id}`}
                    onClick={(e) => handleLink(e, tab.id)}
                    className="link-slide-underline min-h-[44px] inline-flex items-center gap-2.5 text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    <span className="font-mono-data text-xs text-[#64748B] dark:text-[#8B9AB1]">0{index + 1}</span>
                    <span>{tab.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 4-Audience Quick Jump Links */}
          <div className="md:col-span-4 space-y-2.5">
            <h4 className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#8B9AB1] mb-3">
              Audience Workspaces
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {AUDIENCE_QUICK_JUMPS.map((aud) => {
                const Icon = aud.Icon;
                return (
                  <a
                    key={aud.id}
                    href="#home"
                    onClick={(e) => handleLink(e, 'home', { audience: aud.id })}
                    className="card-edge-sweep min-h-[44px] w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F5F7FB] dark:bg-[#141C2E] hover:bg-[#FFFFFF] dark:hover:bg-[#162033] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5" style={{ color: aud.accent }} />
                      <span>{aud.label}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B] dark:text-[#8B9AB1]" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#475569] dark:text-[#8B9AB1]">
          <p>InteractUp &middot; Zero membership fees for students, speakers &amp; peers.</p>

          <div className="flex items-center justify-between sm:justify-end gap-4">
            <p className="font-mono-data">Delhi NCR &middot; Mumbai &middot; Pune &middot; Bengaluru &middot; Kolkata</p>

            {/* Back to top button wrapped in scroll-progress ring */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={scrollToTop}
              aria-label="Back to top"
              title="Back to top"
              className="relative w-11 h-11 rounded-full bg-[#F5F7FB] dark:bg-[#141C2E] border border-[#E2E8F0] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center shrink-0 hover:border-[#FF5A36]/50 transition-colors"
            >
              <svg className="absolute inset-0 w-11 h-11 -rotate-90 pointer-events-none" viewBox="0 0 44 44" aria-hidden="true">
                <circle
                  cx="22"
                  cy="22"
                  r="19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-[#E2E8F0] dark:text-white/[0.08]"
                />
                <motion.circle
                  cx="22"
                  cy="22"
                  r="19"
                  fill="none"
                  stroke="#FF5A36"
                  strokeWidth="2"
                  strokeLinecap="round"
                  style={{ pathLength: prefersReducedMotion ? 1 : smoothProgress }}
                />
              </svg>
              <ArrowUp className="w-4 h-4 relative z-10" />
            </motion.button>
          </div>
        </div>
      </div>
    </footer>
  );
}
