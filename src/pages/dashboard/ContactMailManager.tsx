import { useEffect, useRef, useState } from "react";
import { ExternalLink, FileUp, Inbox, Mail, RefreshCw, Save, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import PageLoader from "@/components/PageLoader";
import { SettingsManagerSkeleton } from "@/components/Skeletons";
import {
  isValidEmail,
  listContactMessages,
  sendContactMessage,
  type ContactMessageRow,
} from "@/lib/contactMail";
import { saveSiteSettings, useSiteSettings, type SiteSettings } from "@/lib/siteSettings";
import { assertContactAttachment, contactAttachmentAccept } from "@/lib/uploads";

export default function ContactMailManager() {
  const settings = useSiteSettings();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [messages, setMessages] = useState<ContactMessageRow[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const [compose, setCompose] = useState({
    to: "",
    name: "Portfolio Admin",
    email: "",
    subject: "",
    message: "",
  });
  const [attachment, setAttachment] = useState<File | null>(null);

  useEffect(() => {
    setForm(settings);
    setCompose(current => ({
      ...current,
      to: current.to || settings.contactEmail,
      email: current.email || settings.contactEmail,
    }));
  }, [settings]);

  const loadInbox = async () => {
    setLoadingInbox(true);
    try {
      setMessages(await listContactMessages());
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Inbox table is not ready yet. Run the contact_messages SQL migration in Supabase.",
      );
    } finally {
      setLoadingInbox(false);
    }
  };

  useEffect(() => {
    void loadInbox();
  }, []);

  const save = async () => {
    const email = form.contactEmail.trim();
    if (!isValidEmail(email)) {
      toast.error("Enter a valid Gmail address.");
      return;
    }
    setSaving(true);
    try {
      await saveSiteSettings({ ...form, contactEmail: email });
      setCompose(current => ({
        ...current,
        to: email,
        email: current.email.trim() ? current.email : email,
      }));
      toast.success("Receiver Gmail saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save contact Gmail");
    } finally {
      setSaving(false);
    }
  };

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

  const sendEmail = async () => {
    const to = compose.to.trim();
    if (!isValidEmail(to)) {
      toast.error("Enter a valid receiver email in the Send Email form.");
      return;
    }
    if (!compose.name.trim() || !compose.email.trim() || !compose.subject.trim() || !compose.message.trim()) {
      toast.error("Fill in name, reply-to email, subject, and message.");
      return;
    }
    if (!isValidEmail(compose.email)) {
      toast.error("Enter a valid reply-to email.");
      return;
    }

    setSending(true);
    try {
      await sendContactMessage(to, {
        name: compose.name,
        email: compose.email,
        subject: compose.subject,
        message: compose.message,
        attachment,
      });
      toast.success(`Email sent to ${to}`);
      setCompose(current => ({
        ...current,
        subject: "",
        message: "",
      }));
      setAttachment(null);
      if (fileRef.current) fileRef.current.value = "";
      await loadInbox();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to send email");
    } finally {
      setSending(false);
    }
  };

  return (
    <PageLoader skeleton={<SettingsManagerSkeleton />}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <div className="mb-1 flex items-center gap-3">
            <div className="rounded-xl bg-gradient-primary p-2.5">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold">Contact Mail</h1>
          </div>
          <p className="text-muted-foreground">
            Set the Gmail that receives contact form messages, and send an email from this page.
          </p>
        </div>

        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle>Receiver Gmail</CardTitle>
            <CardDescription>
              Public contact form submissions (including attachments) are emailed to this address.
              The first message may ask you to confirm the address in your inbox.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Receiver Gmail</Label>
              <Input
                id="contactEmail"
                type="email"
                dir="ltr"
                value={form.contactEmail}
                onChange={e => setForm(current => ({ ...current, contactEmail: e.target.value }))}
                placeholder="you@gmail.com"
                className="glass-card border-0"
              />
            </div>
            <div className="flex justify-end">
              <Button
                onClick={() => void save()}
                disabled={saving || !form.contactEmail.trim()}
                className="gap-2 bg-gradient-primary text-white"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving…" : "Save receiver Gmail"}
                <Sparkles className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              Send email
            </CardTitle>
            <CardDescription>
              Compose and send one email now. Defaults to your receiver Gmail, but you can change the To address.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="composeTo">To</Label>
                <Input
                  id="composeTo"
                  type="email"
                  dir="ltr"
                  value={compose.to}
                  onChange={e => setCompose(current => ({ ...current, to: e.target.value }))}
                  placeholder="receiver@gmail.com"
                  className="glass-card border-0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="composeReply">Reply-to email</Label>
                <Input
                  id="composeReply"
                  type="email"
                  dir="ltr"
                  value={compose.email}
                  onChange={e => setCompose(current => ({ ...current, email: e.target.value }))}
                  placeholder="your@email.com"
                  className="glass-card border-0"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="composeName">From name</Label>
                <Input
                  id="composeName"
                  value={compose.name}
                  onChange={e => setCompose(current => ({ ...current, name: e.target.value }))}
                  placeholder="Your name"
                  className="glass-card border-0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="composeSubject">Subject</Label>
                <Input
                  id="composeSubject"
                  value={compose.subject}
                  onChange={e => setCompose(current => ({ ...current, subject: e.target.value }))}
                  placeholder="Message subject"
                  className="glass-card border-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="composeMessage">Message</Label>
              <Textarea
                id="composeMessage"
                rows={6}
                value={compose.message}
                onChange={e => setCompose(current => ({ ...current, message: e.target.value }))}
                placeholder="Write your email…"
                className="glass-card resize-y border-0"
              />
            </div>

            <div className="space-y-2">
              <Label>Attachment (optional)</Label>
              <input
                ref={fileRef}
                type="file"
                accept={contactAttachmentAccept}
                className="hidden"
                onChange={e => handleAttachment(e.target.files?.[0])}
              />
              {attachment ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/50 px-3 py-2.5">
                  <p className="truncate text-sm">{attachment.name}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => {
                      setAttachment(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2"
                  onClick={() => fileRef.current?.click()}
                >
                  <FileUp className="h-4 w-4" />
                  Upload image, PDF, Word, Excel, or PowerPoint
                </Button>
              )}
            </div>

            <div className="flex justify-end">
              <Button
                onClick={() => void sendEmail()}
                disabled={sending}
                className="gap-2 bg-gradient-primary text-white"
              >
                <Send className="h-4 w-4" />
                {sending ? "Sending…" : "Send email"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Inbox className="h-5 w-5" />
                Recent messages
              </CardTitle>
              <CardDescription>Copies stored after visitors submit the contact form or you send from here.</CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => void loadInbox()} disabled={loadingInbox}>
              <RefreshCw className={`h-4 w-4 ${loadingInbox ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </CardHeader>
          <CardContent>
            {messages.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border/70 bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                No stored messages yet. Save a receiver Gmail, then send from this page or the public contact form.
              </p>
            ) : (
              <div className="space-y-3">
                {messages.map(item => (
                  <article key={item.id} className="rounded-2xl border border-border/60 bg-background/50 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{item.subject}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.name} ·{" "}
                          <a className="underline-offset-2 hover:underline" href={`mailto:${item.email}`}>
                            {item.email}
                          </a>
                        </p>
                      </div>
                      <time className="text-xs text-muted-foreground">
                        {new Date(item.created_at).toLocaleString()}
                      </time>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-foreground/85">{item.message}</p>
                    {item.attachment_url && (
                      <a
                        href={item.attachment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-2 hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        {item.attachment_name || "Open attachment"}
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageLoader>
  );
}
