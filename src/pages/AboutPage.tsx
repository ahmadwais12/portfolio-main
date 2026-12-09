import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  Code2,
  Cpu,
  Download,
  FolderKanban,
  Handshake,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
  UserRound,
  UsersRound,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageLoader from "@/components/PageLoader";
import { AboutSkeleton } from "@/components/Skeletons";
import { SectionHeader } from "@/components/SectionHeader";
import { SkillChip } from "@/components/SkillChip";
import { usePortfolio } from "@/lib/store";
import { splitLocalizedList, useUiText } from "@/lib/localization";
import { getSocialIcon, rgba } from "@/lib/socials";
import { initialsOf } from "@/lib/utils";

const TechnologySliderRow = ({ names, duration, reverse = false }: { names: string[]; duration: number; reverse?: boolean }) => (
  <div className="marquee relative overflow-hidden py-1.5">
    <div className="mask-edges">
      <div
        className={`flex w-max ${reverse ? "marquee-track-reverse" : "marquee-track"}`}
        style={{ animationDuration: `${duration}s` }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-4 pr-4">
            {names.map((name, index) => <SkillChip key={`${copy}-${name}-${index}`} name={name} />)}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AboutPage = () => {
  const { about, services, skills, socialLinks } = usePortfolio();
  const t = useUiText();
  const bio = about.bio.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const titles = splitLocalizedList(about.title.replace(/\|/g, ","));
  const name = about.full_name.trim() || t("about.you", "Me");

  // Only show numbers the profile actually has — never invent fallbacks.
  const stats = [
    about.projects_completed.trim() && { value: about.projects_completed, label: t("about.projectsCompleted", "Projects completed") },
    about.years_experience.trim() && { value: about.years_experience, label: t("about.yearsExperience", "Years experience") },
    about.technologies.trim() && { value: about.technologies, label: t("about.technologies", "Technologies") },
  ].filter(Boolean) as Array<{ value: string; label: string }>;

  const offers = services.length
    ? services
    : [
        { id: "web", title: "Web development", description: "Responsive websites and web apps built around your goals.", features: [] as string[] },
        { id: "mobile", title: "Application development", description: "Useful, reliable applications with a smooth user experience.", features: [] as string[] },
        { id: "digital", title: "Digital solutions", description: "From planning to launch, thoughtful solutions for real needs.", features: [] as string[] },
      ];

  const skillGroups = useMemo(() => {
    const groups = new Map<string, string[]>();
    skills.forEach((skill) => {
      const name = skill.name.trim();
      if (!name) return;
      const category = skill.category.trim() || "Other";
      groups.set(category, [...(groups.get(category) ?? []), name]);
    });
    return [...groups.entries()];
  }, [skills]);

  const skillRows = useMemo(() => {
    const names = skillGroups.flatMap(([, groupNames]) => groupNames);
    const rows: string[][] = [[], [], []];
    names.forEach((skillName, index) => rows[index % 3].push(skillName));
    return rows.map((row, rowIndex) => {
      let next = rowIndex;
      if (row.length === 0 && names.length > 0) row.push(names[next % names.length]);
      while (row.length > 0 && row.length < 6) {
        row.push(names[next % names.length]);
        next += 1;
      }
      return row;
    });
  }, [skillGroups]);

  const values = [
    "Clear communication throughout the process",
    "Clean, accessible and responsive design",
    "Maintainable code and dependable results",
    "Solutions shaped around real user needs",
    "A careful eye for the details that matter",
  ];

  const steps = [
    { n: "01", title: "Share the idea", text: "We discuss your goals, audience, and what success should look like.", icon: UsersRound },
    { n: "02", title: "Plan and create", text: "I design and build a practical solution, with clear updates along the way.", icon: Code2 },
    { n: "03", title: "Launch together", text: "We review the finished work, prepare it for launch, and plan what comes next.", icon: Handshake },
  ];

  const contactRows = [
    about.email.trim() && { icon: Mail, label: t("about.email", "Email"), value: about.email, href: `mailto:${about.email}` },
    about.phone.trim() && { icon: Phone, label: t("about.phone", "Phone"), value: about.phone, href: `tel:${about.phone.replace(/\s+/g, "")}` },
    about.location.trim() && { icon: MapPin, label: t("about.location", "Location"), value: about.location, href: undefined },
  ].filter(Boolean) as Array<{ icon: typeof Mail; label: string; value: string; href?: string }>;

  // Platforms enabled in Dashboard → Social Media that have a URL.
  const activeSocials = socialLinks.filter((link) => link.enabled && link.url.trim());

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageLoader skeleton={<AboutSkeleton />}>
        <main>
          <section id="about" className="relative overflow-hidden py-20 sm:py-24">
            <div className="container relative mx-auto px-4">
              <SectionHeader
                eyebrow={t("about.eyebrow", "Get to know me")}
                icon={UserRound}
                title={t("about.title", "About")}
                highlight={t("about.highlight", "Me")}
              />

              <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/60 backdrop-blur-sm">
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
                      {about.avatar_url ? (
                        <img
                          src={about.avatar_url}
                          alt={name}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-gold/15 via-card to-card text-gold">
                          <span className="flex h-20 w-20 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10 text-2xl font-black">
                            {initialsOf(name) || <UserRound className="h-8 w-8" />}
                          </span>
                          <span className="text-sm font-semibold text-foreground/70">{titles[0] || t("about.developer", "Developer & Creator")}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-border/60 px-5 py-4">
                      <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 shrink-0 text-gold/80" />
                        <span className="truncate">{about.location.trim() || t("about.remote", "Remote")}</span>
                      </span>
                      <span className="shrink-0 rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                        {t("about.badge", "Profile")}
                      </span>
                    </div>
                  </div>

                  {contactRows.length > 0 && (
                    <div className="rounded-2xl border border-border/70 bg-card/60 p-5 backdrop-blur-sm">
                      <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">{t("about.contact", "Contact")}</p>
                      <ul className="space-y-1.5">
                        {contactRows.map(({ icon: Icon, label, value, href }) => {
                          const rowClass = "group/row -mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold/[0.07]";
                          const body = (
                            <>
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold transition-all duration-300 group-hover/row:-rotate-6 group-hover/row:scale-110 group-hover/row:border-gold/60 group-hover/row:bg-gold group-hover/row:text-gold-foreground">
                                <Icon className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
                                <p className="flex items-center gap-1 text-sm font-semibold text-foreground/85 transition-colors duration-300 group-hover/row:text-gold">
                                  <span className="truncate">{value}</span>
                                  {href && (
                                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/row:-translate-y-0.5 group-hover/row:translate-x-0.5" />
                                  )}
                                </p>
                              </div>
                            </>
                          );
                          return (
                            <li key={label}>
                              {href ? (
                                <a href={href} className={rowClass}>{body}</a>
                              ) : (
                                <div className={rowClass}>{body}</div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-border/70 bg-card/60 p-6 backdrop-blur-sm sm:p-8"
                >
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    {t("about.greeting", "I'm")} <span className="text-gold-gradient">{name}</span>
                  </h3>

                  <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
                    <p>{bio[0] || "I build digital products and web experiences that help people and businesses move forward."}</p>
                    {bio.length > 1 && <p>{bio[1]}</p>}
                    {bio.slice(2).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                  </div>

                  {titles.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {titles.map((title) => (
                        <span key={title} className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-semibold text-foreground/80">
                          <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                          {title}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-7 grid gap-3 border-t border-border/60 pt-6 sm:grid-cols-3">
                    <Link
                      to="/projects"
                      className="group inline-flex h-12 items-center justify-between gap-2 rounded-xl bg-gold px-4 text-sm font-semibold text-gold-foreground shadow-[0_14px_30px_-16px_rgba(212,175,55,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold/90 hover:shadow-[0_18px_38px_-16px_rgba(212,175,55,0.8)]"
                    >
                      <span className="flex items-center gap-2.5">
                        <FolderKanban className="h-4 w-4" />
                        {t("about.viewProjects", "Projects")}
                      </span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                    <Link
                      to="/services"
                      className="group inline-flex h-12 items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/60 px-4 text-sm font-semibold text-foreground/80 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/50 hover:text-gold hover:shadow-glow"
                    >
                      <span className="flex items-center gap-2.5">
                        <BriefcaseBusiness className="h-4 w-4 text-gold/80 transition-colors group-hover:text-gold" />
                        {t("about.viewServices", "Services")}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
                    </Link>
                    <Link
                      to="/contact"
                      className="group inline-flex h-12 items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/60 px-4 text-sm font-semibold text-foreground/80 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/50 hover:text-gold hover:shadow-glow"
                    >
                      <span className="flex items-center gap-2.5">
                        <Mail className="h-4 w-4 text-gold/80 transition-colors group-hover:text-gold" />
                        {t("about.contactMe", "Contact Me")}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
                    </Link>
                  </div>

                  {(activeSocials.length > 0 || about.resume_url.trim()) && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-6">
                      {activeSocials.length > 0 && (
                        <div>
                          <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
                            {t("about.findMeOn", "Find me on")}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {activeSocials.map((link) => {
                              const Icon = getSocialIcon(link.icon);
                              return (
                                <a
                                  key={link.id}
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={link.label}
                                  title={link.label}
                                  style={{ color: link.color, borderColor: rgba(link.color, 0.3), background: rgba(link.color, 0.08) }}
                                  className="grid h-10 w-10 place-items-center rounded-xl border transition-transform duration-300 hover:-translate-y-0.5"
                                >
                                  <Icon className="h-4 w-4" />
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {about.resume_url.trim() && (
                        <a
                          href={about.resume_url}
                          download={`${(about.full_name || "Resume").replace(/ /g, "_")}_Resume.pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex h-11 items-center gap-2 rounded-full border border-border/70 bg-card/60 px-5 text-sm font-semibold text-foreground/80 backdrop-blur-sm transition-colors hover:border-gold/50 hover:text-gold"
                        >
                          <Download className="h-4 w-4" />
                          {t("about.downloadResume", "Download Resume")}
                        </a>
                      )}
                    </div>
                  )}
                </motion.div>
              </div>

              {stats.length > 0 && (
                <div className="mx-auto mt-6 grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-3">
                  {stats.map(({ value, label }) => (
                    <div key={label} className="rounded-2xl border border-border/70 bg-card/60 px-6 py-5 backdrop-blur-sm">
                      <p className="text-3xl font-extrabold tracking-tight text-gold-gradient">{value}</p>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="relative overflow-hidden border-t border-border/60 py-20 sm:py-24">
            <div className="container relative mx-auto px-4">
              <SectionHeader
                eyebrow={t("about.philosophy", "My approach")}
                icon={Lightbulb}
                title={t("about.thinking", "How I")}
                highlight={t("about.work", "Work")}
                description={t("about.approachDescription", "Building useful things with purpose and care.")}
              />

              <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.2fr_.8fr]">
                <div className="space-y-4 text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
                  <p>{bio[2] || "I believe the best digital experiences make complicated things feel simple. I bring design, technology, and careful problem-solving together to create work that is clear, useful, and made to last."}</p>
                  <p>{bio[3] || "I work closely with clients from the first conversation through delivery, keeping the process transparent and the details considered."}</p>
                </div>
                <aside className="rounded-2xl border border-border/70 bg-card/60 p-6 backdrop-blur-sm">
                  <h3 className="text-lg font-bold tracking-tight text-gold">{t("about.values", "What I stand for")}</h3>
                  <ul className="mt-4 space-y-3">
                    {values.map((item) => (
                      <li key={item} className="flex gap-2.5 text-sm leading-6 text-muted-foreground">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-gold" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden py-20 sm:py-24">
            <div className="container relative mx-auto px-4">
              <SectionHeader
                eyebrow={t("about.offer", "What I offer")}
                icon={BriefcaseBusiness}
                title={t("about.ways", "Ways I can")}
                highlight={t("about.help", "Help")}
                description={t("about.offersDescription", "Services and support for your next project.")}
              />

              <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2 lg:grid-cols-3">
                {offers.map((service, index) => {
                  const Icon = [Code2, Lightbulb, BriefcaseBusiness][index % 3] ?? Code2;
                  const features = "features" in service && Array.isArray(service.features) ? service.features.filter(Boolean) : [];
                  return (
                    <motion.article
                      key={service.id}
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-60px" }}
                      transition={{ duration: 0.8, delay: Math.min(index * 0.08, 0.24), ease: [0.22, 1, 0.36, 1] }}
                      className="group card-sheen relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 p-6 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.4)] backdrop-blur-sm hover:border-foreground/30"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground text-background shadow-[0_12px_28px_-14px_rgba(0,0,0,0.45)] ring-1 ring-border/40 transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-110">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-6 text-xl font-bold tracking-tight text-gold">{service.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{service.description}</p>
                      {features.length > 0 && (
                        <ul className="mt-4 space-y-2 border-t border-border/60 pt-4">
                          {features.slice(0, 4).map((feature) => (
                            <li key={feature} className="flex gap-2 text-sm leading-6 text-muted-foreground">
                              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-gold" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {skillGroups.length > 0 && (
            <section className="relative overflow-hidden border-t border-border/60 py-20 sm:py-24">
              <div className="container relative mx-auto px-4">
                <SectionHeader
                  eyebrow={t("about.techEyebrow", "Tech stack")}
                  icon={Cpu}
                  title={t("about.techTitle", "Technologies")}
                  highlight={t("about.techHighlight", "I Use")}
                  description={t("about.techDescription", "The tools and technologies I rely on to build reliable, modern products.")}
                />

                <div className="mx-auto mt-2 max-w-6xl space-y-3 overflow-hidden sm:mt-4 sm:space-y-4">
                  <TechnologySliderRow names={skillRows[0]} duration={38} />
                  <TechnologySliderRow names={skillRows[1]} duration={48} reverse />
                  <TechnologySliderRow names={skillRows[2]} duration={42} />
                </div>
              </div>
            </section>
          )}

          <section className="relative overflow-hidden border-t border-border/60 py-20 sm:py-24">
            <div className="container relative mx-auto px-4">
              <SectionHeader
                eyebrow={t("about.process", "How it works")}
                icon={Handshake}
                title={t("about.clearProcess", "A clear")}
                highlight={t("about.processTitle", "Process")}
                description={t("about.processDescription", "A collaborative process keeps every project focused and straightforward.")}
              />

              <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
                {steps.map(({ n, title, text, icon: Icon }, index) => (
                  <motion.article
                    key={n}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.8, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="group relative h-full rounded-2xl border border-border/70 bg-card/60 p-6 backdrop-blur-sm transition-colors hover:border-gold/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold tracking-[0.18em] text-gold">{n}</span>
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold">
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <h3 className="mt-6 text-lg font-bold tracking-tight text-foreground">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
                  </motion.article>
                ))}
              </div>

              <div className="mx-auto mt-12 flex max-w-6xl flex-col items-start justify-between gap-5 rounded-2xl border border-border/70 bg-card/60 p-7 backdrop-blur-sm md:flex-row md:items-center">
                <div>
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                    {t("about.ctaTitle", "Let's work together")}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t("about.ctaDescription", "Have a project in mind? I'd love to hear about it.")}</p>
                </div>
                <Link
                  to="/contact"
                  className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-gold-foreground transition-colors hover:bg-gold/90"
                >
                  {t("about.getInTouch", "Get in touch")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </PageLoader>
    </div>
  );
};

export default AboutPage;
