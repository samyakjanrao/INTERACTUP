import React from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';

export default function StageBackground({ activePillarRgb = '255, 90, 54' }) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, mass: 0.4 });
  const gridY = useTransform(smoothProgress, [0, 1], [0, -48]);

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#F5F7FB] dark:bg-[#060911] transition-colors duration-500"
      aria-hidden="true"
    >
      {/* Active-Pillar Ambient Tint Crossfade (0.8s, capped <=9% dark / <=7% light) */}
      <div
        style={{
          background: `radial-gradient(ellipse 70% 50% at 50% 0%, rgba(${activePillarRgb}, 0.085) 0%, transparent 72%)`,
          transition: 'background 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="absolute inset-0 opacity-75 dark:opacity-100"
      />

      {/* 3 Slow Drifting Stage Spotlight Ribbons (30-45s, paused/static when reduced-motion) */}
      <div
        className={`${
          prefersReducedMotion ? '' : 'stage-ribbon-a'
        } absolute -top-36 -left-32 w-[640px] h-[640px] rounded-full opacity-[0.06] dark:opacity-[0.08]`}
        style={{
          background: `radial-gradient(circle at center, rgba(${activePillarRgb}, 0.85) 0%, rgba(${activePillarRgb}, 0.18) 44%, transparent 72%)`,
          transition: 'background 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      <div
        className={`${
          prefersReducedMotion ? '' : 'stage-ribbon-b'
        } absolute top-[24%] -right-36 w-[700px] h-[700px] rounded-full opacity-[0.05] dark:opacity-[0.07]`}
        style={{
          background:
            'radial-gradient(circle at center, rgba(59, 130, 246, 0.85) 0%, rgba(59, 130, 246, 0.16) 44%, transparent 72%)',
        }}
      />

      <div
        className={`${
          prefersReducedMotion ? '' : 'stage-ribbon-c'
        } absolute -bottom-44 left-[22%] w-[680px] h-[680px] rounded-full opacity-[0.05] dark:opacity-[0.065]`}
        style={{
          background:
            'radial-gradient(circle at center, rgba(245, 158, 11, 0.8) 0%, rgba(245, 158, 11, 0.14) 44%, transparent 72%)',
        }}
      />

      {/* Subtle Architectural Dot Grid (0.045 opacity) + Springed Scroll Parallax */}
      <motion.div
        style={{
          y: prefersReducedMotion ? 0 : gridY,
          maskImage: 'radial-gradient(ellipse at 50% 45%, black 36%, transparent 88%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 36%, transparent 88%)',
        }}
        className={`absolute -inset-12 ${
          prefersReducedMotion ? '' : 'studio-grid-drift'
        } opacity-[0.045]`}
      />

      {/* Inline SVG Subtle Film-Grain Noise Texture */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.025] dark:opacity-[0.03] mix-blend-overlay"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="stage-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#stage-noise)" />
      </svg>
    </div>
  );
}
