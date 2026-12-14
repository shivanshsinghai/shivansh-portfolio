
import { motion, useScroll, useSpring, useReducedMotion } from "motion/react";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduceMotion = useReducedMotion();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px]
      z-[100] origin-left pointer-events-none
      bg-gradient-to-r from-cyan-400
      via-blue-500 to-violet-500"
      style={{
        scaleX: reduceMotion
          ? scrollYProgress
          : smoothProgress,
      }}
    />
  );
}
