import { useEffect, useRef, useState } from "react";
import Card2D from "@/components/Card2D";

const deviconSlugs: Record<string, string> = {
  html: "html5", html5: "html5",
  css: "css3", css3: "css3",
  javascript: "javascript", js: "javascript",
  typescript: "typescript", ts: "typescript",
  react: "react", reactjs: "react", "react native": "react",
  nextjs: "nextjs", "next.js": "nextjs",
  vue: "vuejs", vuejs: "vuejs", "vue.js": "vuejs",
  angular: "angularjs", svelte: "svelte",
  tailwind: "tailwindcss", "tailwind css": "tailwindcss", tailwindcss: "tailwindcss",
  bootstrap: "bootstrap", sass: "sass", "material ui": "materialui", mui: "materialui",
  node: "nodejs", nodejs: "nodejs", "node.js": "nodejs",
  express: "express", "express.js": "express", nestjs: "nestjs", "nest.js": "nestjs",
  php: "php", laravel: "laravel", filament: "filament", wordpress: "wordpress",
  python: "python", django: "django", flask: "flask",
  java: "java", spring: "spring", "spring boot": "spring",
  "c++": "cplusplus", cplusplus: "cplusplus", csharp: "csharp", "c#": "csharp", c: "c",
  dart: "dart", flutter: "flutter", swift: "swift", kotlin: "kotlin",
  mysql: "mysql", postgresql: "postgresql", postgres: "postgresql", sqlite: "sqlite",
  mongodb: "mongodb", mongo: "mongodb", redis: "redis", supabase: "supabase", firebase: "firebase",
  prisma: "prisma", graphql: "graphql",
  git: "git", github: "github", gitlab: "gitlab",
  docker: "docker", kubernetes: "kubernetes", linux: "linux", aws: "amazonwebservices",
  figma: "figma", photoshop: "photoshop", illustrator: "illustrator",
  vite: "vitejs", vitejs: "vitejs", webpack: "webpack", jest: "jest", postman: "postman",
  jquery: "jquery", redux: "redux", "react query": "react",
};

const slugFor = (name: string) => deviconSlugs[name.trim().toLowerCase()];

const initialsFor = (name: string) =>
  name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "?";

export const SkillChip = ({ name, fullWidth = false }: { name: string; fullWidth?: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const slug = slugFor(name);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "120px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={fullWidth ? "w-full min-w-0" : "shrink-0"}>
      <Card2D className={`group flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 px-4 py-3 shadow-[0_14px_34px_-22px_rgba(0,0,0,0.55)] backdrop-blur-sm transition-colors hover:border-foreground/30 ${fullWidth ? "w-full" : ""}`}>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-[0_8px_20px_-12px_rgba(0,0,0,0.55)] dark:bg-white">
          {slug && visible && !failed ? (
            <img
              src={`https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${slug}/${slug}-original.svg`}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-6 w-6 object-contain transition-transform duration-300 group-hover:scale-110"
              onError={() => setFailed(true)}
            />
          ) : (
            <span className="text-xs font-black tracking-tight text-slate-700">{initialsFor(name)}</span>
          )}
        </div>
        <span className={`${fullWidth ? "min-w-0 flex-1 truncate" : "whitespace-nowrap"} text-sm font-semibold text-foreground`}>
          {name}
        </span>
      </Card2D>
    </div>
  );
};
