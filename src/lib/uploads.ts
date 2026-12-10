import { supabase } from "@/lib/supabase";

export type PortfolioBucket = "portfolio-assets" | "profile-images";

const CONTACT_DOC_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];

// Mirrors the bucket limits set in the Supabase migration.
const bucketRules: Record<PortfolioBucket, { maxBytes: number; types: string[] }> = {
  "portfolio-assets": { maxBytes: 10 * 1024 * 1024, types: CONTACT_DOC_TYPES },
  "profile-images": { maxBytes: 5 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp"] },
};

export const contactAttachmentAccept =
  ".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx," +
  CONTACT_DOC_TYPES.join(",");

export const acceptFor = (bucket: PortfolioBucket, kind: "image" | "pdf" | "contact" = "image") => {
  if (kind === "contact") return contactAttachmentAccept;
  return bucketRules[bucket].types
    .filter(type => (kind === "pdf" ? type === "application/pdf" : type.startsWith("image/")))
    .join(",");
};

export function assertContactAttachment(file: File) {
  const rules = bucketRules["portfolio-assets"];
  const extension = file.name.includes(".") ? `.${file.name.split(".").pop()!.toLowerCase()}` : "";
  const allowedExt = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx"];
  if (!rules.types.includes(file.type) && !allowedExt.includes(extension)) {
    throw new Error("Allowed files: images, PDF, Word, Excel, and PowerPoint.");
  }
  if (file.size > rules.maxBytes) {
    throw new Error(`File is too large. The limit is ${rules.maxBytes / 1024 / 1024} MB.`);
  }
}

const ALLOWED_CONTACT_EXTENSIONS = new Set([
  "jpg", "jpeg", "png", "webp", "gif", "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
]);

/** Uploads a file to the bucket root and returns its public URL. */
export async function uploadPortfolioFile(file: File, bucket: PortfolioBucket, prefix: string): Promise<string> {
  const rules = bucketRules[bucket];
  const extension = file.name.includes(".")
    ? file.name.split(".").pop()!.toLowerCase()
    : (file.type.split("/")[1] || "bin");
  const typeAllowed = rules.types.includes(file.type);
  const extensionAllowed = bucket === "portfolio-assets" && ALLOWED_CONTACT_EXTENSIONS.has(extension);
  if (!typeAllowed && !extensionAllowed) {
    throw new Error("This file type is not allowed. Use images, PDF, Word, Excel, or PowerPoint.");
  }
  if (file.size > rules.maxBytes) throw new Error(`File is too large. The limit is ${rules.maxBytes / 1024 / 1024} MB.`);

  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "file";
  const path = `${prefix}-${Date.now()}-${base}.${extension}`;
  const contentType = file.type || "application/octet-stream";

  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType, cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** Deletes an old file only when its URL belongs to this project's public bucket. */
export async function deletePortfolioFile(url: string, bucket: PortfolioBucket): Promise<void> {
  if (!url) return;
  const publicBase = supabase.storage.from(bucket).getPublicUrl("").data.publicUrl;
  let base: URL;
  let candidate: URL;
  try {
    base = new URL(publicBase);
    candidate = new URL(url);
  } catch {
    return;
  }
  const prefix = `${base.pathname.replace(/\/$/, "")}/`;
  if (candidate.origin !== base.origin || !candidate.pathname.startsWith(prefix)) return;

  let objectPath: string;
  try {
    objectPath = candidate.pathname.slice(prefix.length).split("/").map(decodeURIComponent).join("/");
  } catch {
    return;
  }
  if (!objectPath) return;
  const { error } = await supabase.storage.from(bucket).remove([objectPath]);
  if (error) throw new Error(error.message);
}

/** Upload a replacement and remove the previous project-owned file. */
export async function replacePortfolioFile(file: File, bucket: PortfolioBucket, prefix: string, previousUrl: string): Promise<string> {
  const nextUrl = await uploadPortfolioFile(file, bucket, prefix);
  try {
    await deletePortfolioFile(previousUrl, bucket);
    return nextUrl;
  } catch (error) {
    try {
      await deletePortfolioFile(nextUrl, bucket);
    } catch {
      // Preserve the original deletion error; the replacement URL is not committed.
    }
    throw error;
  }
}
