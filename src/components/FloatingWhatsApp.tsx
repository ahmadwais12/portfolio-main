import { useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { SiWhatsapp } from "react-icons/si";

import { usePortfolio } from "@/lib/store";
import { useUiText } from "@/lib/localization";

const FloatingWhatsApp = () => {
  const { about, socialLinks } = usePortfolio();
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const t = useUiText();

  const savedWhatsApp = socialLinks.find(
    (item) => item.enabled && item.url.trim() && (item.id === "whatsapp" || item.icon === "whatsapp"),
  )?.url.trim();
  const digits = (about.phone || "").replace(/[^\d]/g, "");
  const href = savedWhatsApp || about.social_links.whatsapp.trim() || (digits ? `https://wa.me/${digits}` : "");

  const isPrivateArea = location.pathname.startsWith("/dashboard") || location.pathname.startsWith("/admin");
  if (!href || isPrivateArea) return null;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("floating.whatsapp", "Chat on WhatsApp")}
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.7, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={reducedMotion ? undefined : { scale: 1.07, y: -3 }}
      whileTap={{ scale: 0.94 }}
      className="group fixed bottom-5 right-4 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_14px_34px_-8px_rgba(37,211,102,0.65)] ring-1 ring-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25d366] focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:bottom-7 sm:right-7"
    >
      {!reducedMotion && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#25d366] opacity-40 [animation:ping_2.4s_cubic-bezier(0,0,0.2,1)_infinite]"
        />
      )}
      <SiWhatsapp className="relative h-7 w-7" aria-hidden="true" />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full border border-border/60 bg-background/95 px-3 py-1.5 text-xs font-semibold text-foreground opacity-0 shadow-lg backdrop-blur transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
        {t("floating.whatsapp", "Chat on WhatsApp")}
      </span>
    </motion.a>
  );
};

export default FloatingWhatsApp;
