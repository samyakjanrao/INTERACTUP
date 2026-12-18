import { useEffect, useState } from 'react';
import {
  motion,
  animate,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

/**
 * Lightweight ambient background spotlight cursor effect.
 * Mounted ONLY on the Opening Stage Pass gate and Home page behind foreground content.
 *
 * Uses Framer Motion motion values + spring physics (zero React state updates on mousemove)
 * and keeps the native OS cursor completely untouched.
 */

const AUDIENCE_SPOTLIGHTS = {
  students: {
    rgb: [255, 90, 54], // Coral / Orange (#FF5A36)
    secondaryRgb: [249, 115, 22], // Warm Orange (#F97316)
  },
  colleges: {
    rgb: [59, 130, 246], // Electric Blue (#3B82F6)
    secondaryRgb: [37, 99, 235], // Royal Blue (#2563EB)
  },
  companies: {
    rgb: [16, 185, 129], // Emerald Green (#10B981)
    secondaryRgb: [5, 150, 105], // Deep Emerald (#059669)
  },
  communities: {
    rgb: [250, 204, 21], // Luminous Yellow (#FACC15)
    secondaryRgb: [234, 179, 8], // Golden Yellow (#EAB308)
  },
};

function getAudienceConfig(audience) {
  return AUDIENCE_SPOTLIGHTS[audience] || AUDIENCE_SPOTLIGHTS.students;
}

export default function SpotlightCursor({
  audience = 'students',
  enabled = true,
  zIndexClass = 'z-0',
}) {
  const prefersReducedMotion = useReducedMotion();
  const [isPointerCapable, setIsPointerCapable] = useState(false);
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : true
  );

  // Motion values for coordinates (never trigger React re-renders)
  const rawX = useMotionValue(
    typeof window !== 'undefined' ? Math.round(window.innerWidth * 0.5) : 640
  );
  const rawY = useMotionValue(
    typeof window !== 'undefined' ? Math.round(window.innerHeight * 0.35) : 320
  );
  const spotX = useSpring(rawX, { stiffness: 170, damping: 28, mass: 0.35 });
  const spotY = useSpring(rawY, { stiffness: 170, damping: 28, mass: 0.35 });

  // Motion values for smooth RGB color transitions between audiences
  const initialCfg = getAudienceConfig(audience);
  const r1 = useMotionValue(initialCfg.rgb[0]);
  const g1 = useMotionValue(initialCfg.rgb[1]);
  const b1 = useMotionValue(initialCfg.rgb[2]);
  const r2 = useMotionValue(initialCfg.secondaryRgb[0]);
  const g2 = useMotionValue(initialCfg.secondaryRgb[1]);
  const b2 = useMotionValue(initialCfg.secondaryRgb[2]);

  // Tuned opacity & radius per dark/light mode for crisp readability
  const primaryAlpha = isDark ? 0.16 : 0.11;
  const secondaryAlpha = isDark ? 0.075 : 0.05;

  const spotlightBackground = useMotionTemplate`radial-gradient(640px circle at ${spotX}px ${spotY}px, rgba(${r1}, ${g1}, ${b1}, ${primaryAlpha}) 0%, rgba(${r2}, ${g2}, ${b2}, ${secondaryAlpha}) 38%, transparent 72%)`;

  // Detect pointer precision and reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const hoverNoneQuery = window.matchMedia('(hover: none)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapabilities = () => {
      setIsPointerCapable(!coarseQuery.matches && !hoverNoneQuery.matches && !reducedQuery.matches);
    };
    syncCapabilities();

    coarseQuery.addEventListener?.('change', syncCapabilities);
    hoverNoneQuery.addEventListener?.('change', syncCapabilities);
    reducedQuery.addEventListener?.('change', syncCapabilities);

    return () => {
      coarseQuery.removeEventListener?.('change', syncCapabilities);
      hoverNoneQuery.removeEventListener?.('change', syncCapabilities);
      reducedQuery.removeEventListener?.('change', syncCapabilities);
    };
  }, []);

  // Observe Obsidian Stage (dark) vs Studio Alabaster (light) theme switches
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
    const root = document.documentElement;
    const syncTheme = () => setIsDark(root.classList.contains('dark'));
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Animate RGB channels smoothly whenever active/hovered audience changes
  useEffect(() => {
    const cfg = getAudienceConfig(audience);
    const transition = { duration: 0.55, ease: [0.22, 1, 0.36, 1] };

    const animations = [
      animate(r1, cfg.rgb[0], transition),
      animate(g1, cfg.rgb[1], transition),
      animate(b1, cfg.rgb[2], transition),
      animate(r2, cfg.secondaryRgb[0], transition),
      animate(g2, cfg.secondaryRgb[1], transition),
      animate(b2, cfg.secondaryRgb[2], transition),
    ];

    return () => {
      animations.forEach((ctrl) => ctrl.stop());
    };
  }, [audience, r1, g1, b1, r2, g2, b2]);

  const shouldTrack = Boolean(enabled && isPointerCapable && !prefersReducedMotion);

  // Attach passive pointer listener only when active & fine-pointer capable
  useEffect(() => {
    if (!shouldTrack) return undefined;

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [shouldTrack, rawX, rawY]);

  if (!shouldTrack) return null;

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 ${zIndexClass}`}
      style={{ background: spotlightBackground }}
    />
  );
}
