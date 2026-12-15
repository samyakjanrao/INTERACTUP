import { useEffect, useState } from 'react';

const DEFAULT_BEAT_IDS = ['beat-hero', 'beat-debate', 'beat-transform', 'beat-closing'];

export default function useStageBeat(beatIds = DEFAULT_BEAT_IDS, onChange = null) {
  const [activeBeat, setActiveBeat] = useState(beatIds[0] || 'beat-hero');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const els = beatIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (els.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            if (onChange) {
              onChange(id);
            } else {
              setActiveBeat(id);
            }
          }
        }
      },
      { rootMargin: '-35% 0px -42% 0px', threshold: 0.05 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [beatIds, onChange]);

  return activeBeat;
}
