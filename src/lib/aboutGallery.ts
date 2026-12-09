import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";

let images: string[] = [];
let loaded = false;
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();
const publish = (next: string[]) => { images = next; listeners.forEach(listener => listener()); };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export async function loadAboutGallery() {
  if (loaded) return;
  if (pending) return pending;
  pending = (async () => {
    const { data, error } = await supabase.from("portfolio_settings").select("extra").eq("id", "main").maybeSingle();
    if (error) return;
    const extra = data?.extra && typeof data.extra === "object" ? data.extra as Record<string, unknown> : {};
    publish(Array.isArray(extra.aboutImages) ? extra.aboutImages.filter((url): url is string => typeof url === "string" && !!url.trim()) : []);
    loaded = true;
  })().finally(() => { pending = null; });
  return pending;
}

export async function saveAboutGallery(next: string[]) {
  const { data, error: readError } = await supabase.from("portfolio_settings").select("extra").eq("id", "main").maybeSingle();
  if (readError) throw new Error(readError.message);
  const extra = data?.extra && typeof data.extra === "object" ? data.extra as Record<string, unknown> : {};
  const { error } = await supabase.from("portfolio_settings").upsert({ id: "main", extra: { ...extra, aboutImages: next } }, { onConflict: "id" });
  if (error) throw new Error(error.message);
  loaded = true;
  publish(next);
}

export function useAboutGallery() {
  const value = useSyncExternalStore(subscribe, () => images, () => []);
  useEffect(() => { void loadAboutGallery(); }, []);
  return value;
}
