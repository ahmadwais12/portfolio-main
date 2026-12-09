import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUiText } from "@/lib/localization";

const FeedbackForm = () => {
  const t = useUiText();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const setField = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    window.setTimeout(() => {
      toast.success(t("feedback.sent", "Thanks for your feedback!"));
      setForm({ name: "", email: "", message: "" });
      setSending(false);
    }, 900);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <Input
          required
          value={form.name}
          onChange={setField("name")}
          aria-label={t("feedback.name", "Name")}
          placeholder={t("feedback.name", "Name")}
          className="h-9 border-border/60 bg-background/40 px-3 text-xs"
        />
        <Input
          required
          type="email"
          value={form.email}
          onChange={setField("email")}
          aria-label={t("feedback.email", "Email")}
          placeholder={t("feedback.email", "Email")}
          className="h-9 border-border/60 bg-background/40 px-3 text-xs"
        />
      </div>
      <Textarea
        required
        rows={3}
        value={form.message}
        onChange={setField("message")}
        aria-label={t("feedback.message", "Your feedback")}
        placeholder={t("feedback.messagePlaceholder", "Your feedback...")}
        className="min-h-[76px] resize-none border-border/60 bg-background/40 px-3 py-2 text-xs"
      />
      <Button
        type="submit"
        disabled={sending}
        className="h-9 w-full gap-1.5 bg-gold text-xs font-semibold text-gold-foreground hover:bg-gold/90"
      >
        {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
        {sending ? t("feedback.sending", "Sending...") : t("feedback.submit", "Send Feedback")}
      </Button>
    </form>
  );
};

export default FeedbackForm;
