import { motion } from 'framer-motion';

export const STAGE_EASE_CURTAIN = [0.76, 0, 0.24, 1];
export const STAGE_EASE_REVEAL = [0.22, 1, 0.36, 1];

export const ENTRY_Z_INDEX = {
  gate: 105,
  intro: 110,
};

export const STAGE_PILLARS = [
  { id: 'students', hex: '#FF5A36', rgb: '255, 90, 54' },
  { id: 'colleges', hex: '#3B82F6', rgb: '59, 130, 246' },
  { id: 'companies', hex: '#10B981', rgb: '16, 185, 129' },
  { id: 'communities', hex: '#F59E0B', rgb: '245, 158, 11' },
];

export const STAGE_HAIRLINE_GRADIENT =
  'linear-gradient(90deg, #FF5A36 0%, #3B82F6 35%, #10B981 70%, #F59E0B 100%)';

export function StageBackdrop({
  accentRgb = '255, 90, 54',
  spotlightOpacity = 0.12,
  showHairline = true,
  hairlinePosition = 'top',
  animateSpotlight = false,
  isReduced = false,
  children,
}) {
  const spotlightBackground = `radial-gradient(circle at center, rgba(${accentRgb}, 0.9) 0%, rgba(59, 130, 246, 0.35) 45%, transparent 72%)`;

  return (
    <>
      {/* Faint architectural dot grid matching IntroLoader / StageBackground */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.045] hidden dark:block"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(248, 250, 252, 0.28) 1px, transparent 0)',
          backgroundSize: '32px 32px',
          maskImage: 'radial-gradient(ellipse at 50% 45%, black 36%, transparent 88%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 36%, transparent 88%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.045] dark:hidden"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(15, 23, 42, 0.28) 1px, transparent 0)',
          backgroundSize: '32px 32px',
          maskImage: 'radial-gradient(ellipse at 50% 45%, black 36%, transparent 88%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 36%, transparent 88%)',
        }}
      />

      {/* Subtle radial spotlight vignette */}
      <motion.div
        aria-hidden="true"
        initial={animateSpotlight && !isReduced ? { scale: 0.8, opacity: 0 } : false}
        animate={
          animateSpotlight && !isReduced
            ? { scale: 1.05, opacity: spotlightOpacity }
            : { opacity: spotlightOpacity }
        }
        transition={{ duration: 0.85, ease: STAGE_EASE_REVEAL }}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full"
        style={{
          background: spotlightBackground,
          transition: 'background 400ms ease',
        }}
      />

      {/* 4-pillar hairline edge */}
      {showHairline && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 ${
            hairlinePosition === 'bottom' ? 'bottom-0' : 'top-0'
          } h-[2px] z-20`}
          style={{ background: STAGE_HAIRLINE_GRADIENT }}
        />
      )}

      {children}
    </>
  );
}
