import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "react-router-dom";
import { MessageSquareQuote, Quote, Building2, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeader, EmptyState } from "@/components/SectionHeader";
import { usePortfolio } from "@/lib/store";
import { initialsOf } from "@/lib/utils";
import { useUiText } from "@/lib/localization";
import SectionViewAll from "@/components/SectionViewAll";
import Card2D from "@/components/Card2D";

const SLIDE_HOLD_MS = 2000;

const TestimonialAvatar = ({ item }: { item: { image: string; name: string } }) => {
  const [failed, setFailed] = useState(false);
  if (item.image && !failed) {
    return (
      <img
        src={item.image}
        alt={item.name}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-12 w-12 rounded-full object-cover ring-1 ring-white/10 transition-transform duration-300 ease-out group-hover:scale-105"
      />
    );
  }
  return (
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.06] text-sm font-bold text-foreground ring-1 ring-white/10 transition-transform duration-300 ease-out group-hover:scale-105">
      {initialsOf(item.name) || "?"}
    </span>
  );
};

const Testimonials = () => {
  const { testimonials: allTestimonials } = usePortfolio();
  const testimonials = allTestimonials.filter(item => item.published !== false);
  const t = useUiText();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start", duration: 38 });
  const [selected, setSelected] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);
  const [canScroll, setCanScroll] = useState(false);
  const [inView, setInView] = useState(false);
  const [hoverPause, setHoverPause] = useState(false);
  const [focusPause, setFocusPause] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [docHidden, setDocHidden] = useState(false);

  useEffect(() => {
    if (!emblaApi) return;
    const update = () => {
      setSnaps(emblaApi.scrollSnapList());
      setSelected(emblaApi.selectedScrollSnap());
      const slides = emblaApi.slideNodes();
      const total = slides.reduce((sum, slide) => sum + slide.offsetWidth, 0);
      const gap = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft - slides[0].offsetWidth : 0;
      setCanScroll(total + gap * Math.max(0, slides.length - 1) > emblaApi.rootNode().clientWidth + 1);
    };
    update();
    emblaApi.on("select", update).on("reInit", update).on("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(emblaApi.rootNode());
    observer.observe(emblaApi.containerNode());
    return () => {
      observer.disconnect();
      emblaApi.off("select", update).off("reInit", update).off("resize", update);
    };
  }, [emblaApi]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    io.observe(node);
    return () => io.disconnect();
  }, [testimonials.length]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onVisibility = () => setDocHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const running = canScroll && inView && !hoverPause && !focusPause && !reducedMotion && !docHidden && testimonials.length > 1;

  useEffect(() => {
    if (!emblaApi || !running) return;
    const id = window.setInterval(() => emblaApi.scrollNext(), SLIDE_HOLD_MS);
    return () => window.clearInterval(id);
  }, [emblaApi, running, selected]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <section id="testimonials" className="relative overflow-hidden py-20 sm:py-24">
      <div className="container relative mx-auto px-4">
        <SectionHeader
          eyebrow={t("testimonials.eyebrow", "Testimonials")}
          icon={MessageSquareQuote}
          title={t("testimonials.whatPeopleSay", "What People")}
          highlight={t("testimonials.say", "Say")}
          description={t("testimonials.description", "Don't just take my word for it. Here's what people say about working with me.")}
        />

        {testimonials.length === 0 ? (
          <EmptyState icon={MessageSquareQuote} title={t("testimonials.emptyTitle", "No testimonials yet")} description={t("testimonials.emptyDescription", "Testimonials added from the dashboard will appear here.")} />
        ) : (
          <div
            ref={sectionRef}
            className="mx-auto max-w-6xl"
            onMouseEnter={() => setHoverPause(true)}
            onMouseLeave={() => setHoverPause(false)}
            onFocusCapture={() => setFocusPause(true)}
            onBlurCapture={() => setFocusPause(false)}
          >
            <div className="overflow-hidden" ref={emblaRef} aria-roledescription="carousel" aria-label={t("testimonials.carousel", "Testimonials")}>
              <div className={`flex -ml-4 touch-pan-y ${testimonials.length === 1 ? "justify-center" : ""}`}>
                {testimonials.map((item, i) => (
                  <div
                    key={item.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${i + 1} / ${testimonials.length}`}
                    className={`min-w-0 shrink-0 grow-0 pl-4 ${testimonials.length === 1 ? "max-w-md basis-full" : "basis-full sm:basis-1/2 xl:basis-1/3"}`}
                  >
                    <Card2D
                      as="figure"
                      className="card-sheen group flex h-full flex-col rounded-2xl border border-border/70 bg-card/60 p-6 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.4)] backdrop-blur-sm hover:border-foreground/30"
                    >
                  <div className="flex items-center gap-3">
                    <TestimonialAvatar item={item} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gold">{item.name}</p>
                      {item.role && <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">{item.role}</p>}
                    </div>
                  </div>

                  <Quote className="mt-5 h-6 w-6 shrink-0 text-gold/25 transition-all duration-500 ease-out group-hover:rotate-6 group-hover:text-gold/50" />

                  <blockquote className="mt-2 line-clamp-4 flex-1 text-sm leading-6 text-muted-foreground transition-colors duration-300 group-hover:text-foreground/80">{item.content}</blockquote>

                  {item.company && (
                    <p className="mt-5 flex items-center gap-2 text-sm text-foreground/80">
                      <Building2 className="h-4 w-4 shrink-0 text-gold" />
                      <span className="truncate">{item.company}</span>
                    </p>
                  )}

                  <figcaption className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-xs font-medium transition-colors duration-300 group-hover:border-gold/25">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors duration-300 group-hover:text-foreground/70">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {t("testimonials.feedback", "Feedback")}
                    </span>
                    <Link to="/testimonials" className="inline-flex items-center gap-1 text-gold transition-all duration-300 hover:text-gold/80 group-hover:translate-x-0.5 group-hover:underline group-hover:underline-offset-4">
                      {t("testimonials.readMore", "Read more")}
                    </Link>
                  </figcaption>
                    </Card2D>
                  </div>
                ))}
              </div>
            </div>

            {canScroll && testimonials.length > 1 && (
              <div className="mt-6 space-y-4">
                <div className="h-1 overflow-hidden rounded-full bg-foreground/10">
                  <motion.div
                    key={`${selected}-${running}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: running ? 1 : 0 }}
                    transition={{ duration: running ? SLIDE_HOLD_MS / 1000 : 0.25, ease: "linear" }}
                    className="h-full origin-left rounded-full bg-gold"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {snaps.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Go to testimonial ${i + 1}`}
                        aria-current={selected === i ? "true" : undefined}
                        onClick={() => emblaApi?.scrollTo(i)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${selected === i ? "w-6 bg-gold" : "w-1.5 bg-foreground/25 hover:bg-foreground/40"}`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={scrollPrev}
                      aria-label={t("testimonials.previous", "Previous testimonial")}
                      className="grid h-9 w-9 place-items-center rounded-full border border-border/70 bg-card/60 text-foreground/70 transition-colors hover:border-gold/50 hover:text-gold"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={scrollNext}
                      aria-label={t("testimonials.next", "Next testimonial")}
                      className="grid h-9 w-9 place-items-center rounded-full border border-border/70 bg-card/60 text-foreground/70 transition-colors hover:border-gold/50 hover:text-gold"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {testimonials.length > 0 && <SectionViewAll to="/testimonials" />}
      </div>
    </section>
  );
};

export default Testimonials;
