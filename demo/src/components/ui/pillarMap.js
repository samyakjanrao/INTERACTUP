import { Mic, Briefcase, Rocket, HeartHandshake } from 'lucide-react';

// Shared map driving all four InteractUp pillars with complete Tailwind class strings (no dynamic concatenation).
export const PILLAR_MAP = {
  speaking: {
    id: 'speaking',
    label: 'Speaking & Stage',
    Icon: Mic,
    fillBtn: 'bg-speaking text-speaking-ink hover:opacity-90',
    pillActive: 'bg-speaking text-speaking-ink',
    tintBg: 'bg-speaking-tint border-speaking/25 text-speaking-text',
    textShade: 'text-speaking-text',
    dotBg: 'bg-speaking',
    barFill: 'bg-speaking',
  },
  projects: {
    id: 'projects',
    label: 'Live Projects & Hard Skills',
    Icon: Briefcase,
    fillBtn: 'bg-projects text-projects-ink hover:opacity-90',
    pillActive: 'bg-projects text-projects-ink',
    tintBg: 'bg-projects-tint border-projects/25 text-projects-text',
    textShade: 'text-projects-text',
    dotBg: 'bg-projects',
    barFill: 'bg-projects',
  },
  startups: {
    id: 'startups',
    label: 'Startups & Builders',
    Icon: Rocket,
    fillBtn: 'bg-startups text-startups-ink hover:opacity-90',
    pillActive: 'bg-startups text-startups-ink',
    tintBg: 'bg-startups-tint border-startups/25 text-startups-text',
    textShade: 'text-startups-text',
    dotBg: 'bg-startups',
    barFill: 'bg-startups',
  },
  community: {
    id: 'community',
    label: 'Community & Wellness',
    Icon: HeartHandshake,
    fillBtn: 'bg-community text-community-ink hover:opacity-90',
    pillActive: 'bg-community text-community-ink',
    tintBg: 'bg-community-tint border-community/25 text-community-text',
    textShade: 'text-community-text',
    dotBg: 'bg-community',
    barFill: 'bg-community',
  },
};

export function getPillarMeta(pillarKey) {
  return PILLAR_MAP[pillarKey] || PILLAR_MAP.speaking;
}
