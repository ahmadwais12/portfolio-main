import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { usePortfolio } from "@/lib/store";

const MIN_HOLD = 450;
const MAX_HOLD = 1800;

const SiteIntro = () => {
  const { pathname } = useLocation();
  const { status } = usePortfolio();
  const mountedAt = useRef(Date.now());
  const finishing = useRef(false);
  const [gone, setGone] = useState(false);

  const isPrivate = pathname.startsWith("/admin") || pathname.startsWith("/dashboard");

  useEffect(() => {
    if (isPrivate || gone) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isPrivate, gone]);

  useEffect(() => {
    if (isPrivate || gone || finishing.current) return;
    const elapsed = Date.now() - mountedAt.current;
    const contentReady = status === "ready" || status === "error";
    const remaining = contentReady
      ? Math.max(0, MIN_HOLD - elapsed)
      : Math.max(0, MAX_HOLD - elapsed);
    const t = window.setTimeout(() => {
      finishing.current = true;
      setGone(true);
    }, remaining);
    return () => window.clearTimeout(t);
  }, [status, isPrivate, gone]);

  if (isPrivate || gone) return null;

  return (
    <div
      aria-hidden="true"
      role="presentation"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-background"
    >
      <div className="h-9 w-9 rounded-full border-2 border-foreground/15 border-t-foreground animate-spin" />
    </div>
  );
};

export default SiteIntro;
