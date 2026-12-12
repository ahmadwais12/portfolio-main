import { supabase } from "@/lib/supabase";
import { assertContactAttachment, uploadPortfolioFile } from "@/lib/uploads";

const CONTACT_TABLE = "portfolio_contact_messages";

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
  attachment?: File | null;
};

export type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  attachment_url: string | null;
  attachment_name: string | null;
  recipient_email: string | null;
  status: string;
  created_at: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string) {
  return EMAIL_RE.test(value.trim());
}

/** Upload optional attachment and return public URL + original filename. */
export async function uploadContactAttachment(file: File) {
  assertContactAttachment(file);
  const url = await uploadPortfolioFile(file, "portfolio-assets", "contact");
  return { url, name: file.name };
}

/**
 * Send the contact message to the configured Gmail via FormSubmit,
 * and store a copy in Supabase when the table exists.
 * Attachments are uploaded to storage and linked in the email body
 * (FormSubmit AJAX does not reliably forward raw files).
 */
export async function sendContactMessage(recipientEmail: string, payload: ContactPayload) {
  const to = recipientEmail.trim();
  if (!isValidEmail(to)) {
    throw new Error("Set a valid recipient Gmail in Dashboard → Contact Mail first.");
  }
  if (!payload.name.trim() || !payload.email.trim() || !payload.subject.trim() || !payload.message.trim()) {
    throw new Error("Please fill in all required fields.");
  }
  if (!isValidEmail(payload.email)) {
    throw new Error("Please enter a valid email address.");
  }

  let attachmentUrl: string | null = null;
  let attachmentName: string | null = null;

  if (payload.attachment) {
    const uploaded = await uploadContactAttachment(payload.attachment);
    attachmentUrl = uploaded.url;
    attachmentName = uploaded.name;
  }

  const messageBody = [
    payload.message.trim(),
    attachmentUrl ? `\n\nAttachment: ${attachmentName || "file"}\n${attachmentUrl}` : "",
  ].join("");

  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      name: payload.name.trim(),
      email: payload.email.trim(),
      subject: payload.subject.trim(),
      message: messageBody,
      _subject: `Portfolio contact: ${payload.subject.trim()}`,
      _template: "table",
      _captcha: "false",
      _replyto: payload.email.trim(),
      ...(attachmentUrl
        ? {
            attachment_name: attachmentName,
            attachment_url: attachmentUrl,
          }
        : {}),
    }),
  });

  const result = await response.json().catch(() => ({} as Record<string, unknown>));
  if (!response.ok) {
    const message =
      typeof result.message === "string"
        ? result.message
        : "Unable to send your message. Please try again.";
    throw new Error(message);
  }

  const { error: storeError } = await supabase.from(CONTACT_TABLE).insert({
    name: payload.name.trim(),
    email: payload.email.trim(),
    subject: payload.subject.trim(),
    message: payload.message.trim(),
    attachment_url: attachmentUrl,
    attachment_name: attachmentName,
    recipient_email: to,
    status: "new",
    read_at: null,
    handled_by: null,
  });
  if (storeError) {
    console.warn("portfolio_contact_messages insert skipped:", storeError.message);
  }

  return { attachmentUrl, attachmentName };
}

export async function listContactMessages(): Promise<ContactMessageRow[]> {
  const { data, error } = await supabase
    .from(CONTACT_TABLE)
    .select("id,name,email,subject,message,attachment_url,attachment_name,recipient_email,status,created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data || []) as ContactMessageRow[];
}
