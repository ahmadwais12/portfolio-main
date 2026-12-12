import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { ArrowUpRight, FileText, Mail, MapPin, MessageSquare, Paperclip, Phone, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { SectionHeader } from "@/components/SectionHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackAnalyticsEvent } from "@/analytics/tracker";
import { sendContactMessage } from "@/lib/contactMail";
import { useUiText } from "@/lib/localization";
import { useSiteSettings } from "@/lib/siteSettings";
import { usePortfolio } from "@/lib/store";
import { assertContactAttachment, contactAttachmentAccept } from "@/lib/uploads";

const Contact = () => {
  const t = useUiText();
  const ref = useRef(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const { about } = usePortfolio();
  const { contactEmail } = useSiteSettings();

  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [attachment, setAttachment] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  useEffect(() => {
    if (isInView) void trackAnalyticsEvent("contact_section_view");
  }, [isInView]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleAttachment = (file: File | undefined) => {
    if (!file) return;
    try {
      assertContactAttachment(file);
      setAttachment(file);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Invalid attachment");
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim()) {
      toast.error(t("contact.recipientMissing", "Contact email is not configured yet. Please try again later."));
      return;
    }

    setSending(true);
    try {
      await sendContactMessage(contactEmail, { ...formData, attachment });
      toast.success(t("contact.sent", "Message sent! I'll get back to you soon."));
      setFormData({ name: "", email: "", subject: "", message: "" });
      setAttachment(null);
      if (fileRef.current) fileRef.current.value = "";
      void trackAnalyticsEvent("contact_form_submit");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("contact.sendFailed", "Unable to send your message."));
    } finally {
      setSending(false);
    }
  };

  const contactDetails = [
    { icon: Mail, label: t("contact.email", "Email"), value: about.email, href: about.email && `mailto:${about.email}` },
    { icon: Phone, label: t("contact.phone", "Phone"), value: about.phone, href: about.phone && `tel:${about.phone.replace(/\s+/g, "")}` },
    { icon: MapPin, label: t("contact.location", "Location"), value: about.location, href: "" },
  ].filter(c => c.value.trim());

  return (
    <section className="relative overflow-hidden px-4 py-20 sm:py-24" id="contact" ref={ref}>
      <div className="container relative z-10 mx-auto">
        <SectionHeader
          eyebrow={t("contact.eyebrow", "Let's talk")}
          icon={MessageSquare}
          title={t("contact.title", "Get In")}
          highlight={t("contact.highlight", "Touch")}
          description={t("contact.description", "Have a project in mind? Let's build something amazing together.")}
        />

        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/60 p-8 backdrop-blur-sm">
              <h3 className="mb-6 flex items-center gap-2 text-xl font-bold text-gold">
                <div className="rounded-lg bg-gold/10 p-2 text-gold">
                  <Send className="h-4 w-4" />
                </div>
                {t("contact.formTitle", "Send a Message")}
              </h3>

              <form onSubmit={e => void handleSubmit(e)} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { name: "name", label: t("contact.name", "Name"), type: "text", placeholder: t("contact.namePlaceholder", "Your name") },
                    { name: "email", label: t("contact.email", "Email"), type: "email", placeholder: t("contact.emailPlaceholder", "your@email.com") },
                  ].map(field => (
                    <motion.div
                      key={field.name}
                      className="space-y-1.5"
                      animate={{ scale: focused === field.name ? 1.01 : 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{field.label}</label>
                      <Input
                        name={field.name}
                        type={field.type}
                        value={formData[field.name as keyof typeof formData]}
                        onChange={handleChange}
                        required
                        placeholder={field.placeholder}
                        onFocus={() => setFocused(field.name)}
                        onBlur={() => setFocused(null)}
                        className={`border bg-background/40 transition-colors duration-300 ${focused === field.name ? "border-gold/60" : "border-border/60"}`}
                      />
                    </motion.div>
                  ))}
                </div>

                <motion.div className="space-y-1.5" animate={{ scale: focused === "subject" ? 1.01 : 1 }} transition={{ duration: 0.2 }}>
                  <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("contact.subject", "Subject")}</label>
                  <Input
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    placeholder={t("contact.subjectPlaceholder", "How can I help?")}
                    onFocus={() => setFocused("subject")}
                    onBlur={() => setFocused(null)}
                    className={`border bg-background/40 transition-colors duration-300 ${focused === "subject" ? "border-gold/60" : "border-border/60"}`}
                  />
                </motion.div>

                <motion.div className="space-y-1.5" animate={{ scale: focused === "message" ? 1.005 : 1 }} transition={{ duration: 0.2 }}>
                  <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("contact.message", "Message")}</label>
                  <Textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    placeholder={t("contact.messagePlaceholder", "Tell me about your project...")}
                    rows={5}
                    onFocus={() => setFocused("message")}
                    onBlur={() => setFocused(null)}
                    className={`resize-none border bg-background/40 transition-colors duration-300 ${focused === "message" ? "border-gold/60" : "border-border/60"}`}
                  />
                </motion.div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t("contact.attachment", "Attachment")}
                      <span className="ml-1.5 font-normal normal-case tracking-normal text-muted-foreground/70">
                        ({t("contact.optional", "optional")})
                      </span>
                    </label>
                    <span className="hidden text-[10px] text-muted-foreground/70 sm:inline">
                      {t("contact.attachmentFormats", "IMG · PDF · DOC · XLS · PPT · 10MB")}
                    </span>
                  </div>

                  <input
                    ref={fileRef}
                    type="file"
                    className="hidden"
                    accept={contactAttachmentAccept}
                    onChange={e => handleAttachment(e.target.files?.[0])}
                  />

                  {attachment ? (
                    <div className="flex h-10 items-center gap-2 rounded-xl border border-gold/35 bg-gold/[0.06] px-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gold/15 text-gold">
                        <FileText className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground/90">
                        {attachment.name}
                      </span>
                      <button
                        type="button"
                        className="shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
                        onClick={() => fileRef.current?.click()}
                      >
                        {t("contact.changeFile", "Change")}
                      </button>
                      <button
                        type="button"
                        aria-label={t("contact.removeAttachment", "Remove attachment")}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => {
                          setAttachment(null);
                          if (fileRef.current) fileRef.current.value = "";
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="group flex h-10 w-full items-center gap-2.5 rounded-xl border border-dashed border-border/70 bg-background/30 px-2.5 text-left transition-colors hover:border-gold/45 hover:bg-gold/[0.04]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border/60 bg-background/50 text-muted-foreground transition-colors group-hover:border-gold/40 group-hover:text-gold">
                        <Paperclip className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground transition-colors group-hover:text-foreground/80">
                        {t("contact.attachFile", "Attach a file")}
                      </span>
                      <span className="shrink-0 rounded-md bg-foreground/[0.06] px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground/70 transition-colors group-hover:bg-gold/15 group-hover:text-gold">
                        {t("contact.browse", "Browse")}
                      </span>
                    </button>
                  )}
                </div>

                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    disabled={sending}
                    className="h-12 w-full gap-2 bg-gold text-base font-semibold text-gold-foreground hover:bg-gold/90"
                  >
                    {sending ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                        <Sparkles className="h-5 w-5" />
                      </motion.div>
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                    {sending ? t("contact.sending", "Sending...") : t("contact.sendMessage", "Send Message")}
                  </Button>
                </motion.div>
              </form>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-3 rounded-2xl border border-green-400/20 bg-green-500/5 p-4"
            >
              <motion.div
                className="h-3 w-3 flex-shrink-0 rounded-full bg-green-400"
                animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <div>
                <p className="text-sm font-semibold text-green-400">{t("contact.availableForWork", "Available for Work")}</p>
                <p className="text-xs text-muted-foreground">{t("contact.opportunities", "Open to freelance & full-time opportunities")}</p>
              </div>
            </motion.div>

            {contactDetails.length > 0 && (
              <div className="space-y-3">
                {contactDetails.map((detail, i) => {
                  const body = (
                    <>
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-foreground/[0.06] text-gold transition-colors group-hover:text-gold">
                        <detail.icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{detail.label}</span>
                        <span className="block truncate font-semibold">{detail.value}</span>
                      </span>
                      {detail.href && (
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
                      )}
                    </>
                  );
                  const cls = "group flex items-center gap-4 rounded-2xl border border-border/70 bg-card/60 p-4 backdrop-blur-sm transition-colors hover:border-gold/40";
                  return (
                    <motion.div
                      key={detail.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={isInView ? { opacity: 1, y: 0 } : {}}
                      transition={{ delay: 0.45 + i * 0.08 }}
                    >
                      {detail.href ? (
                        <a
                          href={detail.href}
                          onClick={() => void trackAnalyticsEvent(`${detail.label.toLowerCase()}_click`)}
                          className={cls}
                        >
                          {body}
                        </a>
                      ) : (
                        <div className={cls}>{body}</div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
