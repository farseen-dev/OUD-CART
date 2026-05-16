import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 20,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="fixed left-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#5a4116] via-[#c6a15b] to-[#f6deb0]"
      style={{ scaleX, width: "100%" }}
    />
  );
}
