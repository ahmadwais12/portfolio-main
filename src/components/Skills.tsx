import { useMemo, useState } from "react";
import { Code2, Search, X } from "lucide-react";
import { usePortfolio } from "@/lib/store";
import { EmptyState, SectionHeader } from "@/components/SectionHeader";
import { useUiText } from "@/lib/localization";
import SectionViewAll from "@/components/SectionViewAll";
import { SkillChip } from "@/components/SkillChip";

/** Lightweight text chip for marquees — avoids CDN icon storms (skills × rows × copies). */
const MarqueeChip = ({ name }: { name: string }) => (
  <span className="inline-flex shrink-0 items-center rounded-full border border-border/70 bg-card/70 px-4 py-2 text-sm font-semibold text-foreground/90 shadow-[0_10px_24px_-18px_rgba(0,0,0,0.5)] backdrop-blur-sm">
    {name}
  </span>
);

const MarqueeRow = ({ items, duration, reverse = false }: { items: string[]; duration: number; reverse?: boolean }) => (
  <div className="marquee relative overflow-hidden py-1.5">
    <div className="mask-edges">
      <div
        className={`flex w-max will-change-transform ${reverse ? "marquee-track-reverse" : "marquee-track"}`}
        style={{ animationDuration: `${duration}s` }}
      >
        {[0, 1].map(copy => (
          <div key={copy} className="flex shrink-0 items-center gap-4 pr-4">
            {items.map((name, index) => (
              <MarqueeChip key={`${copy}-${name}-${index}`} name={name} />
            ))}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const splitRows = (items: string[]) => {
  const rows: string[][] = [[], [], []];
  items.forEach((name, index) => rows[index % 3].push(name));
  return rows.map((row, rowIndex) => {
    let index = rowIndex;
    if (row.length === 0 && items.length) row.push(items[index % items.length]);
    while (row.length > 0 && row.length < 6) {
      row.push(items[index % items.length]);
      index += 1;
    }
    return row;
  });
};

const Skills = ({ standalone = false }: { standalone?: boolean }) => {
  const { skills } = usePortfolio();
  const t = useUiText();
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");

  const entries = useMemo(
    () =>
      skills
        .map(skill => ({ name: skill.name.trim(), category: skill.category.trim() || "Other" }))
        .filter(skill => skill.name),
    [skills],
  );
  const names = useMemo(() => entries.map(skill => skill.name), [entries]);
  const rows = useMemo(() => splitRows(names), [names]);
  const categories = useMemo(() => ["All", ...new Set(entries.map(skill => skill.category))], [entries]);
  const filteredEntries = useMemo(
    () =>
      entries.filter(skill => {
        const matchesCategory = activeCategory === "All" || skill.category === activeCategory;
        const matchesQuery = skill.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
        return matchesCategory && matchesQuery;
      }),
    [entries, activeCategory, query],
  );
  const categoryCount = (category: string) =>
    category === "All" ? entries.length : entries.filter(skill => skill.category === category).length;

  return (
    <section id="skills" className="relative overflow-hidden py-20 sm:py-24">
      <div className="container relative mx-auto px-4">
        <SectionHeader
          eyebrow={t("skills.eyebrow", "Technical Arsenal")}
          icon={Code2}
          title={t("skills.technologyTitle", "Technical")}
          highlight={t("skills.stackTitle", "Arsenal")}
          description={t("skills.description", "Technologies and tools I use to bring ideas to life.")}
        />
      </div>

      <div className="container relative mx-auto px-4">
        {names.length === 0 ? (
          <EmptyState
            icon={Code2}
            title={t("skills.emptyTitle", "No skills yet")}
            description={t("skills.emptyDescription", "Skills added from the dashboard will appear here.")}
          />
        ) : standalone ? (
          <div className="mx-auto mt-2 max-w-6xl sm:mt-4">
            <div className="rounded-2xl border border-border/70 bg-card/60 p-4 shadow-[0_18px_45px_-32px_rgba(0,0,0,0.45)] backdrop-blur-sm sm:p-5">
              <div className="flex min-w-0 items-center gap-4">
                <label className="relative block w-64 shrink-0">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    placeholder="Search technologies..."
                    aria-label="Search technologies"
                    className="h-11 w-full rounded-xl border border-border/70 bg-background/80 pl-10 pr-10 text-sm outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/15"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </label>
                <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1" aria-label="Filter technologies by category">
                  {categories.map(category => {
                    const selected = activeCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setActiveCategory(category)}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-all ${
                          selected
                            ? "border-foreground bg-foreground text-background shadow-sm"
                            : "border-border/70 bg-background/70 text-muted-foreground hover:border-gold/40 hover:bg-gold/10 hover:text-foreground"
                        }`}
                      >
                        <span>{category}</span>
                        <span className={`text-xs ${selected ? "text-background/70" : "text-muted-foreground/70"}`}>
                          {categoryCount(category)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {filteredEntries.length ? (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredEntries.map((skill, index) => (
                  <SkillChip key={`${skill.category}-${skill.name}-${index}`} name={skill.name} fullWidth />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-border/70 bg-card/40 px-6 py-12 text-center">
                <p className="font-semibold">No technologies found</p>
                <p className="mt-1 text-sm text-muted-foreground">Try another search or choose a different category.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto mt-2 max-w-6xl space-y-3 overflow-hidden sm:mt-4 sm:space-y-4">
            <MarqueeRow items={rows[0]} duration={38} />
            <MarqueeRow items={rows[1]} duration={48} reverse />
            <MarqueeRow items={rows[2]} duration={42} />
          </div>
        )}

        {skills.length > 0 && <SectionViewAll to="/skills" />}
      </div>
    </section>
  );
};

export default Skills;
