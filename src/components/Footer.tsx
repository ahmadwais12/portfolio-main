import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Heart, Sparkles, MapPin, ArrowUp } from "lucide-react";
import { usePortfolio } from "@/lib/store";
import { getSocialIcon, rgba } from "@/lib/socials";
import { useUiText } from "@/lib/localization";
import FeedbackForm from "@/components/FeedbackForm";

const navLinks = [
  { label: "About",        href: "/about" },
  { label: "Skills",       href: "/skills" },
  { label: "Projects",     href: "/projects" },
  { label: "Resume",       href: "/resume" },
  { label: "Services",     href: "/services" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact",      href: "/contact" },
];

const MotionLink = motion.create(Link);

const Footer = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const { about, socialLinks: savedSocialLinks } = usePortfolio();
  const t = useUiText();
  const brandName = about.full_name.trim() || "Portfolio";

  // Social platforms managed from Dashboard → Social Media
  const socialLinks = savedSocialLinks.filter(s => s.enabled && s.url.trim()).map((s) => ({
      icon: getSocialIcon(s.icon),
      label: s.label,
      href: s.url,
      color: s.color,
    }));

  return (
    <footer className="relative overflow-hidden border-t border-border/60 bg-background/40" ref={ref}>
      <div className="container mx-auto px-4 pt-16 pb-0 relative z-10">

        {/* ── Top: Logo + tagline + nav ── */}
        <div className="grid grid-cols-1 gap-10 mb-12 items-start sm:grid-cols-2 lg:grid-cols-[1.15fr_0.6fr_0.85fr_1fr]">

          {/* Brand */}
          <motion.div initial={{ opacity:0, y:20 }} animate={isInView ? { opacity:1, y:0 } : {}} transition={{ duration:0.9, ease:[0.22, 1, 0.36, 1] }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xl font-black text-foreground">
                {brandName}
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed mb-3 max-w-xs">
              {about.bio.split("\n")[0] || t("footer.designingExperiences", "Designing and building modern, fast and accessible web experiences.")}
            </p>
            {about.location && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                {about.location}
              </p>
            )}

            {socialLinks.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-gold" /> {t("footer.findMeOn", "Find Me On")}
                </p>
                <div className="flex max-w-xs flex-wrap gap-1.5">
                  {socialLinks.map((s, i) => (
                    <motion.a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      title={s.label}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={isInView ? { opacity: 1, scale: 1 } : {}}
                      transition={{ delay: 0.25 + i * 0.03, type: "spring", bounce: 0.4 }}
                      whileHover={{ y: -2, boxShadow: `0 8px 18px ${rgba(s.color, 0.3)}` }}
                      whileTap={{ scale: 0.92 }}
                      style={{ color: s.color, borderColor: rgba(s.color, 0.3), background: rgba(s.color, 0.08) }}
                      className="grid h-8 w-8 place-items-center rounded-full border transition-colors"
                    >
                      <s.icon className="h-3.5 w-3.5" />
                    </motion.a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Quick nav */}
          <motion.div initial={{ opacity:0, y:20 }} animate={isInView ? { opacity:1, y:0 } : {}} transition={{ duration:0.9, delay:0.1, ease:[0.22, 1, 0.36, 1] }}>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-gold" /> {t("footer.quickLinks", "Quick Links")}
            </p>
            <div className="flex flex-col gap-y-2.5">
              {navLinks.map((link, i) => (
                <MotionLink key={link.label} to={link.href}
                  initial={{ opacity:0, x:-10 }} animate={isInView ? { opacity:1, x:0 } : {}}
                  transition={{ delay:0.15+i*0.05 }}
                  whileHover={{ x:4 }}
                  className="group flex items-center gap-1 text-sm text-muted-foreground transition-colors duration-200 hover:text-gold"
                >
                  <span className="w-1 h-1 rounded-full bg-gold/40 group-hover:bg-gold transition-colors flex-shrink-0" />
                  {t(`nav.${link.label.toLowerCase()}`, link.label)}
                </MotionLink>
              ))}
            </div>
          </motion.div>

          {/* Availability card */}
          <motion.div initial={{ opacity:0, y:20 }} animate={isInView ? { opacity:1, y:0 } : {}} transition={{ duration:0.9, delay:0.2, ease:[0.22, 1, 0.36, 1] }}>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-gold" /> {t("footer.status", "Status")}
            </p>
            <div className="flex items-center gap-3 rounded-xl border border-green-400/20 bg-green-500/5 p-3">
              <motion.div className="w-2.5 h-2.5 rounded-full bg-green-400 flex-shrink-0"
                animate={{ scale:[1,1.4,1], opacity:[1,0.5,1] }} transition={{ duration:2, repeat:Infinity }} />
              <div>
                <p className="text-xs font-bold text-green-400">{t("footer.availableForWork", "Available for Work")}</p>
                <p className="text-[10px] text-muted-foreground">{t("footer.opportunities", "Open to new opportunities")}</p>
              </div>
            </div>
          </motion.div>

          {/* Add feedback */}
          <motion.div
            initial={{ opacity:0, y:20 }}
            animate={isInView ? { opacity:1, y:0 } : {}}
            transition={{ duration:0.9, delay:0.3, ease:[0.22, 1, 0.36, 1] }}
            className="w-full"
          >
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-gold" /> {t("footer.addFeedback", "Add Feedback")}
            </p>
            <div className="w-full rounded-xl border border-border/60 bg-card/40 p-4">
              <FeedbackForm />
            </div>
          </motion.div>
        </div>

        {/* ── Bottom bar ── */}
        <motion.div initial={{ scaleX:0 }} animate={isInView ? { scaleX:1 } : {}} transition={{ duration:1.2, delay:0.55, ease:[0.22, 1, 0.36, 1] }}
          className="h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />

        <motion.div initial={{ opacity:0, y:10 }} animate={isInView ? { opacity:1, y:0 } : {}} transition={{ delay:0.65 }}
          className="flex flex-col items-center justify-between gap-4 py-6 text-center md:flex-row md:text-left">

          <div className="space-y-1">
            {/* Copyright */}
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()}{" "}
              <span className="font-bold text-foreground">
                {brandName}
              </span>
              . {t("footer.rights", "All rights reserved.")}
            </p>

            {/* Crafted with */}
            <p className="text-xs text-muted-foreground flex items-center gap-1.5 flex-wrap justify-center md:justify-start">
              {t("footer.craftedWith", "Crafted with")}
              <motion.span animate={{ scale:[1,1.35,1] }} transition={{ duration:1.1, repeat:Infinity }}>
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              </motion.span>
              {t("footer.andPassion", "and passion")}{about.location && <> {t("footer.in", "in")}
              <span className="font-semibold text-gold">
                {about.location}
              </span></>}
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/60 px-4 py-2 text-xs font-semibold text-muted-foreground backdrop-blur-sm transition-all hover:border-gold/50 hover:text-gold"
          >
            {t("footer.backToTop", "Back to top")}
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </motion.div>

      </div>
    </footer>
  );
};

export default Footer;
