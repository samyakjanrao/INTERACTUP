import React from 'react';
import { ArrowUpRight, Globe, Mic, GraduationCap, Building2, Users } from 'lucide-react';
import { NAV_TABS } from '../data/interactupData';

const AUDIENCE_QUICK_JUMPS = [
  { id: 'students', label: 'Students & Young Pros', accent: '#FF5A36', Icon: Mic },
  { id: 'colleges', label: 'Colleges & Institutions', accent: '#3B82F6', Icon: GraduationCap },
  { id: 'companies', label: 'Companies & Brands', accent: '#10B981', Icon: Building2 },
  { id: 'communities', label: 'Communities & Entrepreneurs', accent: '#F59E0B', Icon: Users },
];

export default function Footer({ onSelectTab }) {
  const handleLink = (e, tabId, payload = {}) => {
    e.preventDefault();
    onSelectTab(tabId, payload);
  };

  return (
    <footer className="relative z-10 mt-16 bg-[#FFFFFF] dark:bg-[#0E1422] border-t border-[#E2E8F0] dark:border-white/[0.08] pb-24 md:pb-12 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E2E8F0] dark:border-white/[0.08]">
          {/* Brand & Ecosystem Badge */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#FF5A36] text-[#0B0F1A] font-mono-data text-xs font-bold flex items-center justify-center">
                IU
              </span>
              <span className="font-display font-extrabold text-base text-[#0F172A] dark:text-[#F8FAFC]">
                InteractUp
              </span>
              <span className="font-mono-data text-xs text-[#475569] dark:text-[#8B9AB1]">
                &middot; interactup.in
              </span>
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
                    className="min-h-[44px] w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F5F7FB] dark:bg-[#141C2E] hover:bg-[#FFFFFF] dark:hover:bg-[#162033] hover:-translate-y-0.5 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] transition-all duration-200"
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

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#475569] dark:text-[#8B9AB1]">
          <p>InteractUp &middot; Zero membership fees for students, speakers &amp; peers.</p>
          <p className="font-mono-data">Delhi NCR &middot; Mumbai &middot; Pune &middot; Bengaluru &middot; Kolkata</p>
        </div>
      </div>
    </footer>
  );
}
