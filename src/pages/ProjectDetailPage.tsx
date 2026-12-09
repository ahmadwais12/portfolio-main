import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Code2, Eye, ExternalLink, FolderGit2, FolderKanban, Github, Images, Layers, ListChecks, Star, Tag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { usePortfolio } from "@/lib/store";
import { useProjectGalleries } from "@/lib/projectGalleries";
import { getPublicProjectViewCount } from "@/lib/analytics";
import { trackAnalyticsEvent } from "@/analytics/tracker";
import NotFound from "@/pages/NotFound";

const ProjectDetailPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { projects, status } = usePortfolio();
  const galleries = useProjectGalleries();
  const project = projects.find((item) => item.id === projectId);
  const images = project ? [...new Set([project.image, ...(galleries[project.id] ?? [])].filter(Boolean))] : [];
  const [activeImage, setActiveImage] = useState(0);
  const [viewCount, setViewCount] = useState<number | null>(null);

  useEffect(() => {
    if (project) void trackAnalyticsEvent("project_detail_open", { project_id: project.id });
  }, [project?.id]);
  useEffect(() => setActiveImage(0), [project?.id]);
  useEffect(() => {
    if (!project) return;
    let current = true;
    setViewCount(null);
    void getPublicProjectViewCount(project.id).then(({ views }) => {
      if (current) setViewCount(views);
    }).catch(() => { if (current) setViewCount(null); });
    return () => { current = false; };
  }, [project?.id]);
  useEffect(() => {
    if (images.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % images.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [images.length]);

  if (!project && status !== "ready" && status !== "error") {
    return <div className="min-h-screen bg-background"><Navbar /><main className="grid min-h-[60vh] place-items-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-gold" /></main><Footer /></div>;
  }
  if (!project) return <NotFound />;

  const number = String(projects.findIndex((item) => item.id === project.id) + 1).padStart(2, "0");
  const details = [
    { label: "Project type", value: project.category, icon: Tag },
    { label: "Status", value: "Completed", icon: CheckCircle2 },
    { label: "Technologies", value: project.tags.length ? `${project.tags.length} tools` : "Not specified", icon: Code2 },
    { label: "Project links", value: `${Number(Boolean(project.demo_url)) + Number(Boolean(project.github_url))} available`, icon: ExternalLink },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="bg-background text-foreground">
        <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-28 sm:px-8 sm:pt-32 lg:px-12">
          <div className="mb-7 flex items-center justify-between text-sm">
            <Link to="/projects" className="inline-flex items-center gap-2 text-muted-foreground transition hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All projects</Link>
            <span className="text-xs text-muted-foreground">Projects / {project.category}</span>
          </div>

          <div className="grid gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-start md:gap-8 xl:gap-12">
            <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="md:sticky md:top-40 md:self-start">
              <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl border border-border bg-muted/40">
                {images.length > 0 ? (
                  <AnimatePresence initial={false}>
                    <motion.img
                      key={images[activeImage]}
                      src={images[activeImage]}
                      alt={`${project.title} preview ${activeImage + 1}`}
                      className="absolute inset-0 h-full w-full object-cover"
                      initial={{ opacity: 0, scale: 1.01 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.75, ease: "easeInOut" }}
                    />
                  </AnimatePresence>
                ) : <FolderGit2 className="h-20 w-20 text-muted-foreground/40" />}
                {project.favorite && <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-2 text-xs font-bold text-gold shadow-sm"><Star className="h-3.5 w-3.5 fill-current" /> Featured</span>}
                <span className="absolute bottom-4 left-4 rounded-full border border-border bg-card/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Preview {String(activeImage + 1).padStart(2, "0")}</span>
              </div>
              {images.length > 1 && <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">{images.map((image, index) => <button key={`${image}-${index}`} type="button" onClick={() => setActiveImage(index)} aria-label={`Show project image ${index + 1}`} aria-pressed={activeImage === index} className={`overflow-hidden rounded-lg border-2 bg-muted/40 p-1 transition ${activeImage === index ? "border-gold" : "border-transparent hover:border-border"}`}><img src={image} alt="" className="aspect-square w-full object-contain" /></button>)}</div>}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="flex min-h-20 items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted text-gold"><Eye className="h-5 w-5" /></span><div><p className="text-xs text-muted-foreground">Project views</p><p className="text-lg font-bold tabular-nums">{viewCount === null ? "—" : viewCount.toLocaleString()}</p></div></div>
                <div className="flex min-h-20 items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted text-gold"><Images className="h-5 w-5" /></span><div><p className="text-xs text-muted-foreground">Gallery images</p><p className="text-lg font-bold tabular-nums">{images.length}</p></div></div>
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.08 }} className="md:pt-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{project.category} project</p>
              <h1 className="mt-3 text-3xl font-extrabold uppercase leading-tight tracking-tight sm:text-4xl">{project.title}</h1>
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border pb-5 text-sm"><span className="text-2xl font-bold text-gold">Project {number}</span><span className="text-border">|</span><span className="text-muted-foreground">{project.tags.length} technologies</span>{project.favorite && <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold"><Star className="h-3.5 w-3.5 fill-current" /> Featured</span>}</div>
              <p className="mt-6 whitespace-pre-line text-sm leading-7 text-muted-foreground">{project.description}</p>

              <div className="mt-7 rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-sm font-semibold"><Layers className="h-4 w-4 text-gold" /> Project details</div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-muted/50 p-3"><dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><FolderKanban className="h-3.5 w-3.5" /> Category</dt><dd className="mt-1.5 font-semibold">{project.category}</dd></div>
                  <div className="rounded-lg bg-muted/50 p-3"><dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5" /> Status</dt><dd className="mt-1.5 font-semibold">Completed</dd></div>
                  <div className="rounded-lg bg-muted/50 p-3"><dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><Layers className="h-3.5 w-3.5" /> Technologies</dt><dd className="mt-1.5 font-semibold">{project.tags.length}</dd></div>
                </dl>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {project.demo_url ? <a href={project.demo_url} target="_blank" rel="noreferrer" onClick={() => void trackAnalyticsEvent("project_demo_click", { project_id: project.id })} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-center text-xs font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-sm"><ExternalLink className="h-4 w-4 shrink-0" /> LIVE PREVIEW</a> : <span aria-disabled="true" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border bg-muted/30 px-3 text-center text-xs font-semibold text-muted-foreground sm:text-sm"><ExternalLink className="h-4 w-4 shrink-0" /> PREVIEW UNAVAILABLE</span>}
                {project.github_url ? <a href={project.github_url} target="_blank" rel="noreferrer" onClick={() => void trackAnalyticsEvent("project_github_click", { project_id: project.id })} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-input bg-background px-3 text-center text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-sm"><Github className="h-4 w-4 shrink-0" /> SOURCE CODE</a> : <span aria-disabled="true" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border bg-muted/30 px-3 text-center text-xs font-semibold text-muted-foreground sm:text-sm"><Github className="h-4 w-4 shrink-0" /> SOURCE UNAVAILABLE</span>}
              </div>
            </motion.section>
          </div>

          <section id="overview" className="scroll-mt-32 grid gap-5 border-t border-border py-10 md:grid-cols-[240px_minmax(0,1fr)] md:gap-10 md:py-14">
            <header className="md:pt-2"><span className="font-mono text-[10px] font-bold tracking-[0.2em] text-gold">01 / PROJECT</span><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Overview</h2><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">A closer look at the purpose and story behind this project.</p></header>
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"><span aria-hidden="true" className="absolute right-5 top-0 text-7xl font-black leading-none text-muted/70">01</span><p className="relative whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">{project.long_description || project.description}</p></div>
          </section>

          {project.tags.length > 0 && <section id="technology-stack" className="scroll-mt-32 grid gap-5 border-t border-border py-10 md:grid-cols-[240px_minmax(0,1fr)] md:gap-10 md:py-14"><header className="md:pt-2"><span className="font-mono text-[10px] font-bold tracking-[0.2em] text-gold">02 / TOOLKIT</span><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Technologies used</h2><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">The tools and technologies that bring this project to life.</p></header><div className="flex min-h-36 flex-wrap content-center gap-3 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">{project.tags.map((tag) => <Badge key={tag} variant="outline" className="rounded-full border-border bg-muted/40 px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors hover:border-gold/50 hover:bg-muted">{tag}</Badge>)}</div></section>}

          <section id="specifications" className="scroll-mt-32 grid gap-5 border-t border-border py-10 md:grid-cols-[240px_minmax(0,1fr)] md:gap-10 md:py-14"><header className="md:pt-2"><span className="font-mono text-[10px] font-bold tracking-[0.2em] text-gold">03 / DETAILS</span><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Specifications</h2><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">Key facts and useful details at a glance.</p></header><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{details.map((item) => <article key={item.label} className="group min-h-36 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-gold/40 hover:shadow-md"><span className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-muted text-gold transition-colors group-hover:bg-gold/10"><item.icon className="h-5 w-5" /></span><p className="text-xs font-medium text-muted-foreground">{item.label}</p><p className="mt-1 break-all text-sm font-bold">{item.value}</p></article>)}</div></section>

          {images.length > 1 && <section id="gallery" className="border-t border-border py-10"><h2 className="mb-6 text-lg font-bold">Project gallery</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{images.map((image, index) => <button key={`${image}-${index}`} type="button" onClick={() => { setActiveImage(index); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="group overflow-hidden rounded-xl border border-border bg-muted/40 p-2 text-left"><img src={image} alt={`${project.title} image ${index + 1}`} loading="lazy" className="aspect-[4/3] w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]" /><span className="block px-2 py-3 text-xs text-muted-foreground">Image {String(index + 1).padStart(2, "0")}</span></button>)}</div></section>}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProjectDetailPage;
