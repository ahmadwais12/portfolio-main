import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";
import { cleanMediaList } from "@/lib/utils";

/** Ordered gallery image URLs per project id. Stored in portfolio_settings.extra. */
export type ProjectGalleries = Record<string, string[]>;

const toGalleries = (extra: unknown): ProjectGalleries => {
  const root = extra && typeof extra === "object" ? extra as Record<string, unknown> : {};
  const row = root.projectGalleries && typeof root.projectGalleries === "object" ? root.projectGalleries as Record<string, unknown> : {};
  const next: ProjectGalleries = {};
  Object.entries(row).forEach(([id, urls]) => {
    const list = cleanMediaList(urls);
    if (list.length && id.trim()) next[id] = list;
  });
  return next;
};

let value: ProjectGalleries = {};
let loaded = false;
let request: Promise<void> | null = null;
const listeners = new Set<() => void>();
const publish = (next: ProjectGalleries) => { value = next; listeners.forEach(listener => listener()); };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function loadProjectGalleries() {
  if (loaded) return Promise.resolve();
  if (request) return request;
  request = (async () => {
    const { data, error } = await supabase.from("portfolio_settings").select("extra").eq("id", "main").maybeSingle();
    if (!error) {
      publish(toGalleries(data?.extra));
      loaded = true;
    }
  })().finally(() => { request = null; });
  return request;
}

export async function saveProjectGalleries(galleries: ProjectGalleries) {
  const { data, error: readError } = await supabase.from("portfolio_settings").select("extra").eq("id", "main").maybeSingle();
  if (readError) throw new Error(readError.message);
  const extra = data?.extra && typeof data.extra === "object" ? data.extra as Record<string, unknown> : {};
  const cleaned: ProjectGalleries = {};
  Object.entries(galleries).forEach(([id, urls]) => {
    const list = cleanMediaList(urls);
    if (list.length && id.trim()) cleaned[id] = list;
  });
  const { error } = await supabase.from("portfolio_settings").upsert({ id: "main", extra: { ...extra, projectGalleries: cleaned } }, { onConflict: "id" });
  if (error) throw new Error(error.message);
  loaded = true;
  publish(cleaned);
}

export const getProjectGalleries = () => value;

export function useProjectGalleries() {
  const galleries = useSyncExternalStore(subscribe, () => value, () => value);
  useEffect(() => { void loadProjectGalleries(); }, []);
  return galleries;
}
