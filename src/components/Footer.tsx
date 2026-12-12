import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Heart, Mail } from "lucide-react";
import { usePortfolio } from "@/lib/store";
import { getSocialIcon, normalizeSocialHref, rgba } from "@/lib/socials";
import { useUiText } from "@/lib/localization";
import { useSiteSettings } from "@/lib/siteSettings";
import FeedbackForm from "@/components/FeedbackForm";

const navLinks = [
  { label: "About", href: "/about" },
  { label: "Skills", href: "/skills" },
  { label: "Projects", href: "/projects" },
  { label: "Resume", href: "/resume" },
  { label: "Services", href: "/services" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
];

const MotionLink = motion.create(Link);
const ease = [0.22, 1, 0.36, 1] as const;

const Footer = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const { about, socialLinks: savedSocialLinks } = usePortfolio();
  const { websiteLogo, splashLogo, launcherLogo, contactEmail } = useSiteSettings();
  const t = useUiText();
  const brandName = about.full_name.trim() || "Portfolio";
  const logo = websiteLogo.trim() || splashLogo.trim() || launcherLogo.trim();
  const email = about.email.trim() || contactEmail.trim();

  const socialLinks = savedSocialLinks.filter(s => s.enabled && s.url.trim()).map(s => ({
    icon: getSocialIcon(s.icon),
    label: s.label,
    href: normalizeSocialHref(s),
    color: s.color,
    isPhone: s.id === "phone" || s.icon === "phone",
  }));

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-border/40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,hsl(var(--foreground)/0.06),transparent_42%),radial-gradient(ellipse_at_90%_100%,hsl(var(--foreground)/0.05),transparent_40%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(hsl(var(--foreground))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground))_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
      />

      <div className="container relative z-10 mx-auto px-4 pb-0 pt-16 sm:pt-20">
        {/* Brand row */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.85, ease }}
          className="mb-12 flex flex-col gap-8 border-b border-border/50 pb-12 lg:mb-14 lg:flex-row lg:items-end lg:justify-between lg:pb-14"
        >
          <Link to="/" className="group inline-flex max-w-full items-center gap-4 sm:gap-5">
            {logo ? (
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-card/70 shadow-[0_18px_40px_-28px_hsl(var(--foreground)/0.55)] transition-transform duration-500 group-hover:scale-[1.04] sm:h-16 sm:w-16">
                <img src={logo} alt="" className="h-full w-full object-contain p-2" />
              </span>
            ) : (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-foreground text-xl font-black text-background sm:h-16 sm:w-16 sm:text-2xl">
                {brandName.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-display text-3xl font-semibold tracking-[-0.04em] text-foreground transition-colors group-hover:text-foreground/80 sm:text-4xl lg:text-5xl">
                {brandName}
              </span>
              <span className="mt-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                {t("footer.availableForWork", "Available for Work")}
              </span>
            </span>
          </Link>

          {socialLinks.length > 0 && (
            <div className="flex flex-wrap gap-2.5 lg:justify-end">
              {socialLinks.map((s, i) => (
                <motion.a
                  key={s.label}
                  href={s.href}
                  target={s.isPhone ? undefined : "_blank"}
                  rel={s.isPhone ? undefined : "noopener noreferrer"}
                  aria-label={s.label}
                  title={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.18 + i * 0.035, duration: 0.45, ease }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.94 }}
                  style={{
                    color: s.color,
                    borderColor: rgba(s.color, 0.32),
                    background: rgba(s.color, 0.1),
                  }}
                  className="grid h-10 w-10 place-items-center rounded-xl border transition-shadow duration-300 hover:shadow-[0_12px_28px_-16px_currentColor]"
                >
                  <s.icon className="h-4 w-4" />
                </motion.a>
              ))}
            </div>
          )}
        </motion.div>

        {/* Content columns */}
        <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:mb-14 lg:grid-cols-[0.85fr_0.75fr_1.2fr] lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.12, ease }}
          >
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              {t("footer.quickLinks", "Quick Links")}
            </p>
            <nav className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {navLinks.map((link, i) => (
                <MotionLink
                  key={link.label}
                  to={link.href}
                  initial={{ opacity: 0, x: -8 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.16 + i * 0.03, duration: 0.4 }}
                  whileHover={{ x: 3 }}
                  className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="h-px w-3 bg-border transition-all duration-300 group-hover:w-5 group-hover:bg-foreground" />
                  {t(`nav.${link.label.toLowerCase()}`, link.label)}
                </MotionLink>
              ))}
            </nav>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.18, ease }}
            className="space-y-5"
          >
            <div>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {t("footer.status", "Status")}
              </p>
              <p className="max-w-[16rem] text-sm leading-relaxed text-muted-foreground">
                {t("footer.opportunities", "Open to new opportunities")}
              </p>
            </div>
            {email && (
              <a
                href={`mailto:${email}`}
                className="group inline-flex items-center gap-2.5 text-sm font-medium text-foreground transition-colors hover:text-foreground/70"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-border/70 bg-foreground/[0.03] transition-colors group-hover:border-foreground/30">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="underline-offset-4 group-hover:underline">{email}</span>
              </a>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.24, ease }}
          >
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              {t("footer.addFeedback", "Add Feedback")}
            </p>
            <div className="rounded-2xl border border-border/60 bg-background/50 p-4 shadow-[0_24px_60px_-40px_hsl(var(--foreground)/0.45)] backdrop-blur-sm">
              <FeedbackForm />
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="relative border-t border-border/50">
          <motion.p
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.35, duration: 1 }}
            className="pointer-events-none absolute inset-x-0 -top-8 select-none truncate text-center font-display text-[clamp(2.5rem,10vw,7rem)] font-semibold leading-none tracking-[-0.06em] text-foreground/[0.035]"
          >
            {brandName}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.4, duration: 0.55 }}
            className="relative flex flex-col items-center gap-4 py-7 text-center"
          >
            <div className="space-y-1.5">
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()}{" "}
                <span className="font-semibold text-foreground">{brandName}</span>
                . {t("footer.rights", "All rights reserved.")}
              </p>
              <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
                {t("footer.craftedWith", "Crafted with")}
                <motion.span
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                </motion.span>
                {t("footer.andPassion", "and passion")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group inline-flex items-center gap-2 rounded-full border border-border/70 bg-foreground/[0.03] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-all hover:border-foreground/35 hover:bg-foreground hover:text-background"
            >
              {t("footer.backToTop", "Back to top")}
              <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
            </button>
          </motion.div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
