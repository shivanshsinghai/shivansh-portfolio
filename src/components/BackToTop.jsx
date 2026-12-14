
import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    function handleScroll() {
      setVisible(window.scrollY > 600);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{
            opacity: 0,
            y: reduceMotion ? 0 : 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            y: reduceMotion ? 0 : 20,
          }}
          whileHover={
            reduceMotion ? undefined : { scale: 1.08 }
          }
          whileTap={
            reduceMotion ? undefined : { scale: 0.95 }
          }
          transition={{ duration: reduceMotion ? 0 : 0.25 }}
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          title="Back to top"
          className="fixed bottom-6 right-6
          md:bottom-8 md:right-8 z-40
          w-12 h-12 md:w-14 md:h-14
          flex items-center justify-center
          rounded-xl bg-[#0D1424]/95
          backdrop-blur-xl
          border border-cyan-400/40
          text-cyan-400
          shadow-[0_0_25px_#22d3ee15]
          hover:bg-cyan-400
          hover:text-[#050810]
          hover:shadow-[0_0_30px_#22d3ee40]
          transition-colors duration-300"
        >
          <ArrowUp size={23} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
