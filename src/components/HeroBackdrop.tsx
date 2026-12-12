import { useEffect, useRef } from "react";

type HeroBackdropProps = {
  className?: string;
};

const COLOR = "255, 255, 255";
const GLYPHS = "{}[]()<>/=+*;:._$#01|&%".split("");
const WORDS = ["const", "let", "fn", "async", "await", "return", "=>", "</>", "npm", "git", "if", "for", "class", "div", "map", "null"];

type Column = {
  x: number;
  head: number;
  speed: number;
  trail: number;
  glyphs: string[];
};

const HeroBackdrop = ({ className = "" }: HeroBackdropProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const fontSize = 13;
    const lineHeight = 20;

    let columns: Column[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    let running = false;

    const randomGlyph = () =>
      Math.random() < 0.18
        ? WORDS[Math.floor(Math.random() * WORDS.length)]
        : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

    const seed = () => {
      const gap = width < 640 ? 34 : 28;
      const count = Math.max(6, Math.ceil(width / gap));
      columns = Array.from({ length: count }, (_, index) => ({
        x: index * gap + gap / 2,
        head: Math.random() * height,
        speed: 0.55 + Math.random() * 1.4,
        trail: 8 + Math.floor(Math.random() * 10),
        glyphs: Array.from({ length: 28 }, randomGlyph),
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reducedMotion) {
        ctx.clearRect(0, 0, width, height);
        ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        ctx.textAlign = "center";
        for (const column of columns) {
          for (let step = 0; step < Math.min(4, column.trail); step++) {
            const y = column.head - step * lineHeight;
            ctx.fillStyle = `rgba(${COLOR}, ${0.08 + (1 - step / 4) * 0.2})`;
            ctx.fillText(column.glyphs[step % column.glyphs.length], column.x, y);
          }
        }
      }
    };

    const render = () => {
      if (!visible || reducedMotion) {
        running = false;
        return;
      }
      running = true;
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.textAlign = "center";

      for (const column of columns) {
        for (let step = 0; step < column.trail; step++) {
          const y = column.head - step * lineHeight;
          if (y < -lineHeight || y > height + lineHeight) continue;
          const fade = 1 - step / column.trail;
          ctx.fillStyle = `rgba(${COLOR}, ${0.05 + fade * fade * 0.42})`;
          ctx.fillText(
            column.glyphs[(step + Math.floor(column.head / lineHeight)) % column.glyphs.length],
            column.x,
            y,
          );
        }
        column.head += column.speed;
        if (column.head - column.trail * lineHeight > height) {
          column.head = -Math.random() * height * 0.4;
          column.speed = 0.55 + Math.random() * 1.4;
          column.trail = 8 + Math.floor(Math.random() * 10);
        }
      }

      raf = requestAnimationFrame(render);
    };

    const start = () => {
      if (!running && visible && !reducedMotion) render();
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      running = false;
    };

    resize();
    start();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    visibilityObserver.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
};

export default HeroBackdrop;
