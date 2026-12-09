import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Calendar, Code, Award, Mail, Phone, UserRound, Download, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/SectionHeader";
import { usePortfolio } from "@/lib/store";
import { initialsOf } from "@/lib/utils";
import { useUiText, splitLocalizedList } from "@/lib/localization";
import { useAboutGallery } from "@/lib/aboutGallery";

const About = ({ preview = false }: { preview?: boolean }) => {
  const { about: data } = usePortfolio();
  const gallery = useAboutGallery();
  const displayedGallery = preview ? gallery.slice(0, 4) : gallery;
  const t = useUiText();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const showAvatar = Boolean(data.avatar_url) && !avatarFailed;
  useEffect(() => setAvatarFailed(false), [data.avatar_url]);
  const paragraphs = data.bio.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const titles = splitLocalizedList(data.title.replace(/\|/g, ","));
  const initials = initialsOf(data.full_name);

  const stats = [
    { icon: Calendar, label: t("about.yearsExperience", "Years Experience"), value: data.years_experience },
    { icon: Code, label: t("about.projectsCompleted", "Projects Completed"), value: data.projects_completed },
    { icon: Award, label: t("about.technologies", "Technologies"), value: data.technologies },
  ].filter(s => s.value.trim());

  const contacts = [
    { icon: Mail, label: t("about.email", "Email"), value: data.email, href: data.email && `mailto:${data.email}` },
    { icon: Phone, label: t("about.phone", "Phone"), value: data.phone, href: data.phone && `tel:${data.phone.replace(/\s+/g, "")}` },
    { icon: MapPin, label: t("about.location", "Location"), value: data.location, href: "" },
  ].filter(c => c.value.trim());

  return (
    <section id="about" className="relative overflow-hidden py-20 sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-24 h-96 w-96 rounded-full bg-gold/[0.06] blur-[100px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-48 top-[30rem] h-[28rem] w-[28rem] rounded-full bg-primary/[0.05] blur-[110px]" />
      <div className="container relative mx-auto px-4">
        <SectionHeader
          eyebrow={t("about.eyebrow", "Get to know me")}
          icon={UserRound}
          title={t("about.title", "About")}
          highlight={t("about.highlight", "Me")}
          description={titles.length ? titles.join(" · ") : t("about.description", "A little about who I am and what I do.")}
        />

        {preview ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.95 }}
            className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[minmax(0,340px)_1fr] md:gap-12 lg:grid-cols-[minmax(0,460px)_1fr] lg:gap-16"
          >
            <div className="relative mx-auto w-full max-w-[340px] lg:max-w-[460px]">
              <div className="aspect-square overflow-hidden rounded-3xl border border-border/70 bg-card shadow-lg">
                {showAvatar ? (
                  <img
                    src={data.avatar_url}
                    alt={data.full_name || t("about.profilePhoto", "Profile photo")}
                    loading="eager"
                    decoding="async"
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold/20 via-background to-gold/10">
                    {initials
                      ? <span className="text-gold-gradient text-8xl font-extrabold">{initials}</span>
                      : <UserRound className="h-24 w-24 text-foreground/40" />}
                  </div>
                )}
              </div>
            </div>

            <div>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {paragraphs[0] || t("about.bioFallback", "Add your bio from the dashboard to introduce yourself here.")}
              </p>

              {titles.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {titles.map(title => (
                    <li
                      key={title}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-medium text-foreground/80"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                      {title}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="group inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-gold-foreground transition-colors hover:bg-gold/90"
                >
                  {t("about.readMore", "More about me")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                {data.resume_url && (
                  <a
                    href={data.resume_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-border/70 bg-card/60 px-6 text-sm font-semibold text-foreground/80 backdrop-blur-sm transition-colors hover:border-gold/50 hover:text-gold"
                  >
                    <Download className="h-4 w-4" />
                    {t("about.downloadCv", "Download CV")}
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start lg:gap-10">
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-2xl border border-border/70 bg-card/60 backdrop-blur-sm"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  {showAvatar ? (
                    <img
                      src={data.avatar_url}
                      alt={data.full_name || t("about.profilePhoto", "Profile photo")}
                      loading="eager"
                      decoding="async"
                      onError={() => setAvatarFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold/20 via-background to-gold/10">
                      {initials
                        ? <span className="text-gold-gradient text-8xl font-extrabold">{initials}</span>
                        : <UserRound className="h-24 w-24 text-foreground/40" />}
                    </div>
                  )}
                  <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background/80 to-transparent" />
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border/60 px-5 py-4">
                  <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-gold" />
                    {data.location || t("about.location", "Location")}
                  </span>
                  <span className="rounded-full bg-foreground px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-background">
                    {t("about.profile", "Profile")}
                  </span>
                </div>
              </motion.div>

              {contacts.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.95, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-border/70 bg-card/60 p-5 backdrop-blur-sm"
                >
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                    {t("about.contact", "Contact")}
                  </h3>
                  <div className="mt-4 space-y-4">
                    {contacts.map(contact => {
                      const body = (
                        <>
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold transition-colors group-hover:bg-gold group-hover:text-gold-foreground">
                            <contact.icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{contact.label}</span>
                            <span className="block truncate text-sm font-semibold text-foreground">{contact.value}</span>
                          </span>
                          {contact.href && <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />}
                        </>
                      );
                      return contact.href
                        ? <a key={contact.label} href={contact.href} className="group flex items-center gap-3">{body}</a>
                        : <div key={contact.label} className="group flex items-center gap-3">{body}</div>;
                    })}
                  </div>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.95, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-3"
              >
                <Button asChild size="lg" className="h-12 rounded-xl bg-gold font-semibold text-gold-foreground shadow-glow hover:bg-gold/90">
                  <Link to="/contact">
                    {t("about.workTogether", "Let's work together")}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                {data.resume_url && (
                  <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-border/70 font-semibold hover:border-gold/50 hover:text-gold">
                    <a href={data.resume_url} target="_blank" rel="noopener noreferrer">
                      <Download className="mr-2 h-4 w-4" />
                      {t("about.downloadCv", "Download CV")}
                    </a>
                  </Button>
                )}
              </motion.div>
            </div>

            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.95, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-border/70 bg-card/60 p-6 backdrop-blur-sm sm:p-8"
              >
                <h3 className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
                  {data.full_name
                    ? <>{t("about.im", "I'm {name}").split("{name}")[0]}<span className="text-gold-gradient">{data.full_name}</span></>
                    : t("about.whoIAm", "Who I am")}
                </h3>

                {titles.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {titles.map(title => (
                      <li
                        key={title}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-medium text-foreground/80"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                        {title}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6 space-y-4">
                  {paragraphs.length ? (
                    paragraphs.map((paragraph, index) => (
                      <p key={index} className="text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">{paragraph}</p>
                    ))
                  ) : (
                    <p className="leading-relaxed text-muted-foreground">{t("about.bioFallback", "Add your bio from the dashboard to introduce yourself here.")}</p>
                  )}
                </div>
              </motion.div>

              {stats.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.95, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="grid gap-4 sm:grid-cols-3"
                >
                  {stats.map(stat => (
                    <div key={stat.label} className="group rounded-2xl border border-border/70 bg-card/60 p-5 text-center backdrop-blur-sm transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-glow">
                      <stat.icon className="mx-auto mb-2 h-5 w-5 text-gold transition-transform group-hover:scale-110" />
                      <p className="text-3xl font-extrabold text-gold-gradient">{stat.value}</p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{stat.label}</p>
                    </div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        )}

        {displayedGallery.length > 0 && (
          <div className="mx-auto mt-12 grid max-w-6xl grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {displayedGallery.map((url, index) => (
              <img key={`${url}-${index}`} src={url} alt={`${data.full_name || "About"} photo ${index + 1}`} loading="lazy" className="aspect-[4/3] w-full rounded-2xl border border-border/60 object-cover shadow-sm" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default About;
