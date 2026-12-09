import { motion } from "motion/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Layers, FolderGit2, ArrowUpRight, Search, X, ListFilter, ChevronDown } from "lucide-react";
import { EmptyState, SectionHeader } from "@/components/SectionHeader";
import { usePortfolio, type ProjectItem } from "@/lib/store";
import { trackAnalyticsEvent } from "@/analytics/tracker";
import { useUiText } from "@/lib/localization";
import SectionViewAll from "@/components/SectionViewAll";
import Card2D from "@/components/Card2D";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type ProjectCardProps = {
  project: ProjectItem;
  index: number;
  onOpen: (project: ProjectItem) => void;
};

/* ─── Project Card ────────────────────────────────────────────── */
const ProjectCard = ({ project, index, onOpen }: ProjectCardProps) => {
  const t = useUiText();

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.015 }}
      whileTap={{ scale: 0.99 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.09, 0.32), ease: [0.22, 1, 0.36, 1] }}
      className="h-full motion-reduce:transform-none"
    >
      <Card2D
        as="article"
        onClick={() => onOpen(project)}
        className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-card/60 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.45)] backdrop-blur-sm ${
          project.favorite ? "border-foreground/35 hover:border-foreground/60" : "border-border/70 hover:border-foreground/35"
        }`}
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted/40">
              <FolderGit2 className="h-12 w-12 text-muted-foreground/40" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          {project.favorite && (
            <Badge className="absolute right-3 top-3 gap-1 border-0 bg-gold text-gold-foreground">
              <Star className="h-3 w-3 fill-current" />
              {t("projects.featured", "Featured")}
            </Badge>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors duration-300 group-hover:text-foreground/70">
            <span>{project.category}</span>
            <span aria-hidden="true">•</span>
            <span className="flex items-center gap-1 normal-case tracking-normal">
              <Layers className="h-3 w-3" />
              {t("projects.toolsCount", "{count} tools").replace("{count}", String(project.tags.length))}
            </span>
          </div>

          <h3 className="text-xl font-bold tracking-tight text-gold transition-transform duration-300 ease-out group-hover:translate-x-0.5">
            {project.title}
          </h3>
          <p className="mb-5 mt-2 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground transition-colors duration-300 group-hover:text-foreground/75">
            {project.description || project.long_description}
          </p>

          <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-4 text-sm font-semibold text-gold/80 transition-colors group-hover:text-gold">
            {t("projects.viewProject", "View Project")}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
        </div>
      </Card2D>
    </motion.div>
  );
};

/* ─── Section Label ───────────────────────────────────────────── */
const SectionLabel = ({ children }: { children: ReactNode }) => (
  <div className="mb-5 flex items-center gap-3">
    <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-glow" />
    <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-gold">{children}</h3>
    <span className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
  </div>
);

/* ─── Project Detail (full-screen case study) ─────────────────── */
const Projects = ({ limit }: { limit?: number }) => {
  const t = useUiText();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const { projects } = usePortfolio();
  // Dashboard order is the display order; the home section only shows the first few.
  const visible = limit ? projects.slice(0, limit) : projects;
  const categories = useMemo(() => ["All", ...new Set(projects.map((project) => project.category.trim()).filter(Boolean))], [projects]);
  const filteredProjects = useMemo(() => visible.filter((project) => {
    const matchesCategory = activeCategory === "All" || project.category.trim() === activeCategory;
    const searchText = `${project.title} ${project.description} ${project.long_description} ${project.category} ${project.tags.join(" ")}`.toLocaleLowerCase();
    return matchesCategory && searchText.includes(query.trim().toLocaleLowerCase());
  }), [visible, activeCategory, query]);

  return (
    <section id="projects" className="relative overflow-hidden py-20 sm:py-24">
      <div className="container relative mx-auto px-4">
        <SectionHeader
          eyebrow={t("projects.eyebrow", "Latest Projects")}
          icon={Layers}
          title={t("projects.featuredTitle", "Featured")}
          highlight={t("projects.workTitle", "Work")}
          description={t("projects.workDescription", "A selection of recent projects focused on clean design, modern technologies, and great user experiences.")}
        />

        {projects.length === 0 ? (
          <EmptyState icon={FolderGit2} title={t("projects.emptyTitle", "No projects yet")} description={t("projects.emptyDescription", "Projects added from the dashboard will appear here.")} />
        ) : (
          <>
          {!limit && (
            <div className="mx-auto mb-6 flex max-w-6xl min-w-0 items-center gap-4 rounded-2xl border border-border/70 bg-card/60 p-4 shadow-[0_18px_45px_-32px_rgba(0,0,0,0.45)] backdrop-blur-sm sm:p-5">
              <label className="relative block w-80 shrink-0">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects..." aria-label="Search projects" className="h-11 w-full rounded-xl border border-border/70 bg-background/80 pl-10 pr-10 text-sm outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/15" />
                {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"><X className="h-4 w-4" /></button>}
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline" className="ml-auto h-11 shrink-0 gap-2 rounded-xl border-border/70 bg-background/80 px-4 shadow-sm transition hover:border-gold/50 hover:bg-gold/5">
                    <ListFilter className="h-4 w-4 text-gold" />
                    <span>Filter</span>
                    <span className="max-w-32 truncate rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{activeCategory}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-xl border-border/70 bg-popover/95 p-2 shadow-xl backdrop-blur-md">
                  <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Filter by category</DropdownMenuLabel>
                  <DropdownMenuSeparator className="my-1.5" />
                  <DropdownMenuRadioGroup value={activeCategory} onValueChange={setActiveCategory}>
                    {categories.map((category) => {
                      const count = category === "All" ? projects.length : projects.filter((project) => project.category.trim() === category).length;
                      return (
                        <DropdownMenuRadioItem key={category} value={category} className="min-h-10 cursor-pointer rounded-lg py-2 pl-9 pr-3 focus:bg-accent">
                          <span className="font-medium">{category === "All" ? "All projects" : category}</span>
                          <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{count}</span>
                        </DropdownMenuRadioItem>
                      );
                    })}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
          {filteredProjects.length ? <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onOpen={(item) => { navigate(`/projects/${encodeURIComponent(item.id)}`); void trackAnalyticsEvent("project_detail_open", { project_id: item.id }); }}
              />
            ))}
          </div> : <div className="mx-auto max-w-6xl rounded-2xl border border-dashed border-border/70 bg-card/40 px-6 py-12 text-center"><p className="font-semibold">No projects found</p><p className="mt-1 text-sm text-muted-foreground">Try another search or choose a different category.</p></div>}
          </>
        )}

        {limit && projects.length > limit ? <SectionViewAll to="/projects" /> : null}
      </div>

    </section>
  );
};

export default Projects;
