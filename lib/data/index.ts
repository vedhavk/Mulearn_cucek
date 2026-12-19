import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { makeMockEvents } from "@/lib/mock";
import { verifiedActivities, type ActivityStory } from "@/content/activities";
import { mediaUrl, publishableKey, supabaseUrl, useMock } from "@/lib/supabase/config";
import type { ChapterEvent, EventDetail } from "./types";
import { instagramActivities } from "@/content/instagram-activities";

function client() {
  return createClient(supabaseUrl!, publishableKey!, { auth: { persistSession: false, autoRefreshToken: false } });
}
function unwrap<T>(result: { data: unknown; error: { message: string } | null }) {
  if (result.error) throw new Error(result.error.message);
  return result.data as T;
}
const eventColumns = "id,slug,title,description,schedule,speakers,venue,starts_at,ends_at,cover_path,registration_url,is_published";

async function events(past: boolean, limit?: number): Promise<ChapterEvent[]> {
  const now = new Date().toISOString();
  const sortKey = past ? "ends_at" : "starts_at";
  if (useMock) return makeMockEvents().filter((event) => (event.ends_at < now) === past)
    .sort((a, b) => (past ? -1 : 1) * a[sortKey].localeCompare(b[sortKey])).slice(0, limit);
  let query = client().from("events").select(eventColumns).eq("is_published", true);
  query = past ? query.lt("ends_at", now) : query.gte("ends_at", now);
  query = query.order(sortKey, { ascending: !past }).order("id");
  if (limit !== undefined) query = query.limit(limit);
  return unwrap<ChapterEvent[]>(await query);
}
export const getUpcomingEvents = unstable_cache(async (limit?: number) => events(false, limit), ["upcoming"], { revalidate: 60, tags: ["events"] });
export const getPastEvents = unstable_cache(async (limit?: number) => events(true, limit), ["past"], { revalidate: 60, tags: ["events"] });
const getPublishedStoryEvents = unstable_cache(async (): Promise<EventDetail[]> => {
  const before = new Date().toISOString();
  const pageSize = 250;
  const collected: EventDetail[] = [];
  for (let offset = 0; ; offset += pageSize) {
    const entries = unwrap<EventDetail[]>(await client().from("events").select(`${eventColumns},event_photos(*)`)
      .eq("is_published", true).lt("ends_at", before).order("starts_at", { ascending: false }).order("id")
      .order("sort_order", { referencedTable: "event_photos" }).range(offset, offset + pageSize - 1));
    collected.push(...entries);
    if (entries.length < pageSize) return collected;
  }
}, ["constellation-events"], { revalidate: 300 });

export async function getActivityStories(): Promise<ActivityStory[]> {
  const bySlug = new Map<string, ActivityStory>();
  const published = useMock ? [] : await getPublishedStoryEvents().catch(() => []);
  for (const event of published) {
    const photos = new Map<string, { src: string; alt: string }>();
    const addPhoto = (path: string | null, alt: string) => {
      if (!path || path.startsWith("/sample/")) return;
      const src = mediaUrl(path);
      if (src) photos.set(src, { src, alt });
    };
    addPhoto(event.cover_path, event.title);
    for (const photo of event.event_photos) addPhoto(photo.path, photo.alt_text || event.title);
    bySlug.set(event.slug, {
      slug: event.slug, heading: event.title, title: event.title, date: event.starts_at, venue: event.venue,
      description: event.description, photos: [...photos.values()],
    });
  }
  for (const story of verifiedActivities) bySlug.set(story.slug, story);
  for (const story of instagramActivities) bySlug.set(story.slug, { ...bySlug.get(story.slug), ...story });
  return [...bySlug.values()].sort((first, second) => Date.parse(second.date) - Date.parse(first.date));
}

export const getEventBySlug = unstable_cache(async (slug: string): Promise<EventDetail | null> => {
  if (useMock) return makeMockEvents().find((event) => event.slug === slug) ?? null;
  return unwrap<EventDetail | null>(await client().from("events").select(`${eventColumns},event_photos(*)`)
    .eq("is_published", true).eq("slug", slug).order("sort_order", { referencedTable: "event_photos" }).maybeSingle());
}, ["event"], { revalidate: 60, tags: ["events"] });
export function isUpcoming(event: ChapterEvent) { return Date.parse(event.starts_at) > Date.now(); }
export function eventDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) + " IST";
}
