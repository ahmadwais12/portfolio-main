import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";
import { cleanMediaList, cleanMediaUrl } from "@/lib/utils";

export type HeroSettings = {
  badge: string;
  badgeVisible: boolean;
  headline: string;
  roles: string;
  intro: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  photoUrl: string;
  photos: string[];
  location: string;
  backgroundImage: string;
  backgrounds: string[];
  showStats: boolean;
  yearsExperience: string;
  projectsCompleted: string;
  technologies: string;
};

/** Empty text means "use the portfolio/profile value" so existing content keeps working. */
export const heroDefaults: HeroSettings = {
  badge: "",
  badgeVisible: true,
  headline: "",
  roles: "",
  intro: "",
  primaryLabel: "",
  primaryHref: "",
  secondaryLabel: "",
  secondaryHref: "",
  photoUrl: "",
  photos: [],
  location: "",
  backgroundImage: "",
  backgrounds: [],
  showStats: true,
  yearsExperience: "",
  projectsCompleted: "",
  technologies: "",
};

const textFields = [
  "badge", "headline", "roles", "intro", "primaryLabel", "primaryHref",
  "secondaryLabel", "secondaryHref", "photoUrl", "location", "backgroundImage",
  "yearsExperience", "projectsCompleted", "technologies",
] as const;

const toHero = (extra: unknown): HeroSettings => {
  const root = extra && typeof extra === "object" ? extra as Record<string, unknown> : {};
  const row = root.hero && typeof root.hero === "object" ? root.hero as Record<string, unknown> : {};
  const next = { ...heroDefaults };
  textFields.forEach(field => { if (typeof row[field] === "string") next[field] = row[field] as string; });
  if (typeof row.badgeVisible === "boolean") next.badgeVisible = row.badgeVisible;
  if (typeof row.showStats === "boolean") next.showStats = row.showStats;
  next.photoUrl = cleanMediaUrl(next.photoUrl);
  next.backgroundImage = cleanMediaUrl(next.backgroundImage);
  // Keep real links; strip only old bundled files like /resume.pdf or /profile.jpg.
  const href = next.secondaryHref.trim();
  next.secondaryHref =
    href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http")
      ? href
      : cleanMediaUrl(href);
  next.photos = cleanMediaList(row.photos);
  next.backgrounds = cleanMediaList(row.backgrounds);
  // Older saves used a single photo/background.
  if (!next.photos.length && next.photoUrl) next.photos = [next.photoUrl];
  if (!next.backgrounds.length && next.backgroundImage) next.backgrounds = [next.backgroundImage];
  return next;
};

let value = heroDefaults;
let loaded = false;
let request: Promise<void> | null = null;
const listeners = new Set<() => void>();
const publish = (next: HeroSettings) => { value = next; listeners.forEach(listener => listener()); };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function loadHeroSettings() {
  if (loaded) return Promise.resolve();
  if (request) return request;
  request = (async () => {
    const { data, error } = await supabase.from("portfolio_settings").select("extra").eq("id", "main").maybeSingle();
    if (!error) {
      publish(toHero(data?.extra));
      loaded = true;
    }
  })().finally(() => { request = null; });
  return request;
}

export async function saveHeroSettings(settings: HeroSettings) {
  const { data, error: readError } = await supabase.from("portfolio_settings").select("extra").eq("id", "main").maybeSingle();
  if (readError) throw new Error(readError.message);
  const extra = data?.extra && typeof data.extra === "object" ? data.extra as Record<string, unknown> : {};
  const normalized: HeroSettings = {
    ...settings,
    photoUrl: settings.photos[0] ?? "",
    backgroundImage: settings.backgrounds[0] ?? "",
  };
  const { error } = await supabase.from("portfolio_settings").upsert({ id: "main", extra: { ...extra, hero: normalized } }, { onConflict: "id" });
  if (error) throw new Error(error.message);
  loaded = true;
  publish(normalized);
}

/** Re-reads the hero settings so public pages pick up dashboard edits. */
export async function refreshHeroSettings() {
  const { data, error } = await supabase.from("portfolio_settings").select("extra").eq("id", "main").maybeSingle();
  if (error) return;
  publish(toHero(data?.extra));
  loaded = true;
}

export function useHeroSettings() {
  const settings = useSyncExternalStore(subscribe, () => value, () => heroDefaults);
  useEffect(() => { void loadHeroSettings(); }, []);
  return settings;
}
