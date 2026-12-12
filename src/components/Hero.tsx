import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowRight, Download, MapPin, MoveDown } from "lucide-react";
import { refreshHeroSettings, useHeroSettings } from "@/lib/heroSettings";
import { initialsOf } from "@/lib/utils";
import { useUiText, splitLocalizedList } from "@/lib/localization";
import { usePortfolio } from "@/lib/store";
import HeroBackdrop from "@/components/HeroBackdrop";

const RotatingTitles = ({ titles, intervalMs = 3000 }: { titles: string[]; intervalMs?: number }) => {
  const [index, setIndex] = useState(0);
  const count = titles.length;

  useEffect(() => {
    setIndex(current => (current < count ? current : 0));
    if (count < 2) return;
    const timer = setInterval(() => setIndex(current => (current + 1) % count), intervalMs);
    return () => clearInterval(timer);
  }, [count, intervalMs]);

  if (count === 0) return null;
  const title = titles[Math.min(index, count - 1)];

  return (
    <span className="relative inline-block overflow-hidden" style={{ padding: "0.12em 0", margin: "-0.12em 0" }}>
      <AnimatePresence mode="wait">
        <motion.span
          key={title}
          initial={{ opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "-100%" }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="block text-white/85"
        >
          {title}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.05, delay, ease: [0.22, 1, 0.36, 1] as const },
});

const Hero = () => {
  const hero = useHeroSettings();
  const { about } = usePortfolio();
  const t = useUiText();

  const displayName = hero.headline.trim() || about.full_name.trim() || "Portfolio";
  const headline = displayName;
  const nameParts = headline.split(/\s+/);
  const lastName = nameParts.length > 1 ? nameParts.pop() || "" : "";
  const firstLine = nameParts.join(" ");

  const titles = splitLocalizedList(hero.roles);
  const intro = hero.intro.trim();

  const cvUrl = about.resume_url.trim();
  const backgroundUrls = hero.backgrounds;
  const photoUrls = hero.photos;
  const location = hero.location.trim();
  const badgeText = hero.badge.trim() || t("hero.available", "Available for freelance & full-time roles");
  const primaryLabel = hero.primaryLabel.trim() || t("hero.aboutMe", "About Me");
  const primaryHref = hero.primaryHref.trim() || "#about";
  const secondaryLabel = hero.secondaryLabel.trim() || t("hero.downloadCv", "Download CV");
  const secondaryHref = hero.secondaryHref.trim() || cvUrl;
  const initials = initialsOf(displayName) || "ME";
  const hasPhoto = photoUrls.length > 0;
  const showSecondary = Boolean(secondaryHref);

  const [bgIndex, setBgIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    setBgIndex(0);
    if (backgroundUrls.length < 2) return;
    const timer = setInterval(() => setBgIndex(current => (current + 1) % backgroundUrls.length), 4500);
    return () => clearInterval(timer);
  }, [backgroundUrls.length]);

  useEffect(() => {
    setPhotoIndex(0);
    if (photoUrls.length < 2) return;
    const timer = setInterval(() => setPhotoIndex(current => (current + 1) % photoUrls.length), 4000);
    return () => clearInterval(timer);
  }, [photoUrls.length]);

  // Dashboard edits land in portfolio_settings; refresh when the visitor comes back to the tab.
  useEffect(() => {
    void refreshHeroSettings();
    const refresh = () => { if (document.visibilityState === "visible") void refreshHeroSettings(); };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  const stats = hero.showStats ? [
    { value: hero.yearsExperience, label: t("about.yearsExperience", "Years Experience") },
    { value: hero.projectsCompleted, label: t("about.projectsCompleted", "Projects Completed") },
    { value: hero.technologies, label: t("about.technologies", "Technologies") },
  ].filter(stat => stat.value.trim()) : [];

  return (
    <section id="hero" className="relative flex min-h-[85vh] items-center overflow-hidden bg-zinc-900 pb-16 pt-24 text-white sm:pb-20 sm:pt-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-blueprint absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_35%,#000_10%,transparent_75%)] opacity-70" />
        <div className="hero-aura absolute -top-40 right-[-10%] h-[38rem] w-[38rem] rounded-full bg-white/[0.12] blur-[130px]" />
        <div className="hero-aura-slow absolute -bottom-48 left-[-8%] h-[34rem] w-[34rem] rounded-full bg-white/[0.06] blur-[120px]" />
        <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent_0%,black_45%,black_80%,rgba(0,0,0,0.6)_100%)]">
          {backgroundUrls.length ? (
            <AnimatePresence initial={false}>
              <motion.img
                key={backgroundUrls[Math.min(bgIndex, backgroundUrls.length - 1)]}
                src={backgroundUrls[Math.min(bgIndex, backgroundUrls.length - 1)]}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="low"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, ease: "easeInOut" }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
          ) : <HeroBackdrop />}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/95 via-zinc-900/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto px-4">
        <div className="mx-auto grid max-w-5xl items-start gap-8 sm:gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.75fr)] lg:items-stretch lg:gap-12">
          <div className="flex h-full w-full flex-col justify-center text-center lg:text-left">
            {hero.badgeVisible && (
              <motion.div {...fadeUp(0)} className="mb-4 flex justify-center lg:justify-start">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur-md sm:text-[11px]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                  </span>
                  {badgeText}
                </span>
              </motion.div>
            )}

            <motion.h1
              {...fadeUp(0.08)}
              className="font-display text-balance text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl"
            >
              {firstLine || displayName}
              {lastName && (
                <>
                  <br />
                  <span className="relative inline-block text-white">
                    {lastName}
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 1.3, delay: 1, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute -bottom-1.5 left-0 h-[2px] w-full origin-left rounded-full bg-gradient-to-r from-white via-white/70 to-transparent"
                    />
                  </span>
                </>
              )}
            </motion.h1>

            {titles.length > 0 && (
              <motion.div
                {...fadeUp(0.16)}
                className="mt-3 min-h-[1.8em] overflow-hidden text-lg font-semibold tracking-tight text-white sm:text-xl lg:text-2xl"
              >
                <RotatingTitles titles={titles} />
              </motion.div>
            )}

            {intro && (
              <motion.p {...fadeUp(0.24)} className="mx-auto mt-3 line-clamp-3 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base lg:mx-0">
                {intro}
              </motion.p>
            )}

            <motion.div {...fadeUp(0.32)} className="mt-5 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
              <a
                href={primaryHref}
                className="group relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-xl border border-white/20 bg-white px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
              >
                {primaryLabel}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </a>
              {showSecondary && (
                <a
                  href={secondaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-xl border border-white/25 bg-transparent px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/90 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/10"
                >
                  {secondaryLabel}
                  <Download className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
                </a>
              )}
            </motion.div>

            {stats.length > 0 && (
              <motion.dl
                {...fadeUp(0.4)}
                className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-white/10 pt-4 lg:justify-start"
              >
                {stats.map((stat, i) => (
                  <div key={stat.label} className="flex items-center gap-6">
                    {i > 0 && <span aria-hidden="true" className="hidden h-7 w-px bg-white/10 sm:block" />}
                    <div className="flex flex-col-reverse">
                      <dt className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/45">
                        {stat.label}
                      </dt>
                      <dd className="font-display text-xl font-bold text-white sm:text-2xl">{stat.value}</dd>
                    </div>
                  </div>
                ))}
              </motion.dl>
            )}
          </div>

          <motion.div
            {...fadeUp(0.2)}
            className="order-first w-full lg:order-none lg:h-full lg:max-h-[22rem]"
          >
            <div className="relative mx-auto h-56 w-full max-w-[14rem] sm:h-64 sm:max-w-[16rem] lg:mx-0 lg:h-full lg:max-h-[22rem] lg:max-w-none">
              <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-white/15 blur-3xl" />

              <div className="relative h-full w-full">
                <div className="hero-ring absolute -inset-[2px] rounded-[1.75rem] opacity-80" />
                <div className="absolute inset-0 overflow-hidden rounded-[1.75rem] bg-zinc-950">
                  {hasPhoto ? (
                    <>
                      <AnimatePresence initial={false}>
                        <motion.img
                          key={photoUrls[photoIndex % photoUrls.length]}
                          src={photoUrls[photoIndex % photoUrls.length]}
                          alt={displayName}
                          loading="eager"
                          decoding="async"
                          fetchPriority="high"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.8, ease: "easeInOut" }}
                          className="absolute inset-0 h-full w-full object-cover object-center"
                        />
                      </AnimatePresence>
                      {photoUrls.length > 1 && (
                        <div className="absolute right-2.5 top-2.5 z-10 flex gap-1.5">
                          {photoUrls.map((url, index) => (
                            <button
                              key={`${url}-${index}`}
                              type="button"
                              onClick={() => setPhotoIndex(index)}
                              aria-label={`${t("hero.photo", "Photo")} ${index + 1}`}
                              className={`h-1.5 rounded-full transition-all duration-300 ${index === photoIndex ? "w-4 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"}`}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.22),transparent_65%)] text-5xl font-extrabold tracking-wide text-white sm:text-6xl">
                      {initials}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent" />
                </div>

                <span className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-white/10" />
              </div>

              {location && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-zinc-950/85 px-3 py-1.5 text-[11px] font-medium text-white/80 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md"
                >
                  <MapPin className="h-3 w-3 text-white" />
                  {location}
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#about"
        aria-label={t("hero.scrollDown", "Scroll to content")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/35 transition-colors hover:text-white/70 lg:flex"
      >
        <span>{t("hero.scroll", "Scroll")}</span>
        <span className="scroll-cue flex h-8 w-8 items-center justify-center rounded-full border border-white/15">
          <MoveDown className="h-3.5 w-3.5" />
        </span>
      </motion.a>
    </section>
  );
};

export default Hero;
