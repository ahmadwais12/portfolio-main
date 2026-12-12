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
 * the skeleton away once portfolio content is ready.
 */
const PageLoader = ({ skeleton, children, delay = 0 }: PageLoaderProps) => {
  const [waiting, setWaiting] = useState(delay > 0);
  const { status } = usePortfolio();

  useEffect(() => {
    if (delay <= 0) {
      setWaiting(false);
      return;
    }
    const t = setTimeout(() => setWaiting(false), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const contentPending = status === "idle" || status === "loading";
  const showSkeleton = waiting || contentPending;

  return (
    <div className="relative">
      <motion.div
        initial={false}
        animate={{ opacity: showSkeleton ? 0 : 1, y: showSkeleton ? 8 : 0 }}
        transition={{ duration: 0.35, ease: EASE }}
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
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {skeleton}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PageLoader;
