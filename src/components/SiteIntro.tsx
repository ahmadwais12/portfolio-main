import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { usePortfolio } from "@/lib/store";
import { useSiteSettings } from "@/lib/siteSettings";

const MIN_HOLD = 1500;
const MAX_HOLD = 3000;
const EXIT_DURATION = 1.05;
const SOFT_EASE = [0.22, 1, 0.36, 1] as const;
const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;

const SiteIntro = () => {
  const reducedMotion = useReducedMotion();
  const { pathname } = useLocation();
  const { about, status } = usePortfolio();
  const { splashLogo, websiteLogo, launcherLogo, launcherText } = useSiteSettings();
  const mountedAt = useRef(Date.now());
  const brandShownAt = useRef(0);
  const finishing = useRef(false);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const [percent, setPercent] = useState(0);
  const progress = useMotionValue(0);

  const isPrivate = pathname.startsWith("/admin") || pathname.startsWith("/dashboard");
  const splashImage = splashLogo.trim() || websiteLogo.trim() || launcherLogo.trim();
  const brandName = about.full_name.trim() || launcherText.trim();
  const tagline = (about.title || "").split("\n")[0]?.trim();

  const beginExit = () => {
    if (finishing.current) return;
    finishing.current = true;
    animate(progress, 1, { duration: 0.35, ease: "easeOut" });
    window.setTimeout(() => setLeaving(true), 400);
  };

  useEffect(() => {
    const unsubscribe = progress.on("change", value => setPercent(Math.round(Math.min(1, Math.max(0, value)) * 100)));
    return unsubscribe;
  }, [progress]);

  useEffect(() => {
    if (reducedMotion || isPrivate) return;
    const controls = animate(progress, 0.9, { duration: 1.9, ease: [0.4, 0, 0.2, 1] });
    return () => controls.stop();
  }, [progress, reducedMotion, isPrivate]);

  useEffect(() => {
    if (reducedMotion || isPrivate || leaving) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const safety = window.setTimeout(
      () => { document.body.style.overflow = previous; },
      MAX_HOLD + EXIT_DURATION * 1000 + 400
    );
    return () => {
      window.clearTimeout(safety);
      document.body.style.overflow = previous;
    };
  }, [reducedMotion, isPrivate, leaving]);

  useEffect(() => {
    if ((brandName || splashImage) && !brandShownAt.current) brandShownAt.current = Date.now();
  }, [brandName, splashImage]);

  useEffect(() => {
    if (reducedMotion || isPrivate || gone) return;
    const elapsed = Date.now() - mountedAt.current;
    const contentReady = status === "ready" || status === "error";
    const brandWait = brandShownAt.current ? Math.max(0, brandShownAt.current + 800 - Date.now()) : 0;
    const remaining = contentReady
      ? Math.max(0, MIN_HOLD - elapsed, brandWait)
      : Math.max(0, MAX_HOLD - elapsed);
    const t = window.setTimeout(beginExit, remaining);
    return () => window.clearTimeout(t);
  }, [status, reducedMotion, isPrivate, gone, brandName]);

  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setGone(true), EXIT_DURATION * 1000 + 300);
    return () => window.clearTimeout(t);
  }, [leaving]);

  if (reducedMotion || isPrivate || gone) return null;

  return (
    <motion.div
      aria-hidden="true"
      role="presentation"
      className="fixed inset-0 z-[200] overflow-hidden bg-background text-foreground"
      initial={false}
      animate={{ y: leaving ? "-100%" : "0%" }}
      transition={{ duration: EXIT_DURATION, ease: CURTAIN_EASE }}
      onAnimationComplete={() => { if (leaving) setGone(true); }}
    >
      <div className="splash-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-28 top-[18%] h-72 w-72 rounded-full bg-gold/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-[16%] h-72 w-72 rounded-full bg-primary/15 blur-[120px]" />

      <motion.div
        className="relative flex h-full flex-col items-center justify-center px-6"
        animate={leaving ? { opacity: 0, scale: 1.04, y: -16 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.75, ease: SOFT_EASE }}
      >
        <div className="flex w-full flex-col items-center justify-center gap-4 text-center">
          {splashImage ? (
            <motion.div
              className="flex flex-col items-center gap-4"
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: SOFT_EASE, delay: 0.08 }}
            >
              <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-background/40 shadow-lg sm:h-28 sm:w-28">
                <img src={splashImage} alt="" className="h-full w-full object-contain p-2" />
              </div>
              {brandName && (
                <span className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {brandName}
                </span>
              )}
              {tagline && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted-foreground">
                  {tagline}
                </span>
              )}
            </motion.div>
          ) : brandName ? (
            <motion.div
              className="flex flex-col items-center gap-2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: SOFT_EASE, delay: 0.1 }}
            >
              <span className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                {brandName}
              </span>
              {tagline && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-muted-foreground">
                  {tagline}
                </span>
              )}
            </motion.div>
          ) : (
            <motion.div
              className="flex flex-col items-center gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, ease: SOFT_EASE, delay: 0.15 }}
            >
              <div className="h-24 w-24 animate-pulse rounded-2xl bg-foreground/10" />
              <div className="h-8 w-48 animate-pulse rounded-full bg-foreground/10" />
              <div className="h-2.5 w-28 animate-pulse rounded-full bg-foreground/10" />
            </motion.div>
          )}
        </div>

        <motion.div
          className="mt-10 w-64 sm:w-72"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: SOFT_EASE, delay: 0.25 }}
        >
          <div className="mb-2.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            <span>Loading</span>
            <span className="tabular-nums text-foreground">{percent}%</span>
          </div>
          <div className="relative h-[6px] overflow-hidden rounded-full bg-foreground/10">
            <motion.div
              className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-gold via-primary to-gold bg-[length:220%_100%] shadow-[0_0_18px_hsl(var(--gold)/0.5)]"
              style={{ scaleX: progress }}
            />
          </div>
        </motion.div>

        <motion.p
          className="mt-6 text-xs text-muted-foreground/80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: SOFT_EASE, delay: 0.4 }}
        >
          Preparing your experience
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

export default SiteIntro;
