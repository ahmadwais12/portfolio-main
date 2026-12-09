import { useState, useEffect, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePortfolio } from "@/lib/store";

interface PageLoaderProps {
  skeleton: ReactNode;
  children: ReactNode;
  delay?: number;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Keeps the real page mounted underneath a skeleton overlay, then cross-fades
 * the skeleton away so content appears with a soft, unhurried transition
 * instead of a sudden swap.
 */
const PageLoader = ({ skeleton, children, delay = 800 }: PageLoaderProps) => {
  const [waiting, setWaiting] = useState(true);
  const { status } = usePortfolio();

  useEffect(() => {
    const t = setTimeout(() => setWaiting(false), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const contentPending = status === "idle" || status === "loading";
  const showSkeleton = waiting || contentPending;

  return (
    <div className="relative">
      <motion.div
        initial={false}
        animate={{ opacity: showSkeleton ? 0 : 1, y: showSkeleton ? 16 : 0 }}
        transition={{ duration: 1.1, ease: EASE, delay: showSkeleton ? 0 : 0.15 }}
      >
        {children}
      </motion.div>

      <AnimatePresence initial={false}>
        {showSkeleton && (
          <motion.div
            key="portfolio-skeleton"
            aria-hidden="true"
            className="absolute inset-0 z-20 overflow-hidden bg-background"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: "easeInOut" }}
          >
            {skeleton}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PageLoader;
