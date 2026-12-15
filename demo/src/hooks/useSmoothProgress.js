import { useScroll, useSpring } from 'framer-motion';

export default function useSmoothProgress(options) {
  const { scrollYProgress } = useScroll(options);
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 28,
    mass: 0.4,
  });

  return { scrollYProgress, smoothProgress };
}
