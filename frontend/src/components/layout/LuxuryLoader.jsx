import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

export function LuxuryLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060606]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8 } }}
        >
          <div className="text-center">
            <motion.div
              className="mx-auto mb-6 h-24 w-24 rounded-full border border-[#c6a15b]/50"
              animate={{ rotate: 360 }}
              transition={{ duration: 2.4, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            />
            <motion.p
              className="font-display text-4xl text-gradient-gold"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
            >
              Noir Oudh
            </motion.p>
            <p className="mt-2 text-xs uppercase tracking-[0.42em] text-white/45">
              Preparing the ritual
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
