import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const initialsOf = (name: string) =>
  name.trim().split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join("").toUpperCase();

/** Bundled template files that must never show as real portfolio media. */
const BUNDLED_MEDIA = new Set([
  "/logo.png",
  "/profile.jpg",
  "/placeholder.svg",
  "/coding-hero.svg",
  "/resume.pdf",
]);

/** Keep only real remote/uploaded media URLs; drop empty and old public defaults. */
export function cleanMediaUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url) return "";
  try {
    const path = url.startsWith("http://") || url.startsWith("https://")
      ? new URL(url).pathname
      : url.split("?")[0];
    const normalized = path.toLowerCase();
    if (BUNDLED_MEDIA.has(normalized) || [...BUNDLED_MEDIA].some(item => normalized.endsWith(item))) {
      return "";
    }
  } catch {
    return "";
  }
  return url;
}

export function cleanMediaList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values.map(cleanMediaUrl).filter(Boolean);
}
