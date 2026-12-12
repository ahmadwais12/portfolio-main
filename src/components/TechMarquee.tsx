import { usePortfolio } from "@/lib/store";

/** Infinite band of technologies shown under the hero. */
const TechMarquee = () => {
  const { skills } = usePortfolio();
  const items = skills.map(skill => skill.name.trim()).filter(Boolean).slice(0, 18);
  if (items.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="marquee relative overflow-hidden border-y border-border/50 bg-black/[0.03] py-5 dark:bg-white/[0.04]"
    >
      <div className="mask-edges">
        <div className="marquee-track flex w-max will-change-transform">
          {[0, 1].map(group => (
            <div key={group} className="flex shrink-0 items-center gap-10 pr-10">
              {items.map((name, i) => (
                <span
                  key={`${group}-${name}-${i}`}
                  className="flex shrink-0 items-center gap-10 text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground/80"
                >
                  {name}
                  <span className="h-1.5 w-1.5 rounded-full bg-gold/60" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TechMarquee;
