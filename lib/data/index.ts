import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { makeMockEvents, mockTeam } from "@/lib/mock";
import { publishableKey, supabaseUrl, useMock } from "@/lib/supabase/config";
import type { ChapterEvent, EventDetail, TeamMember } from "./types";

function client() {
  return createClient(supabaseUrl!, publishableKey!, { auth: { persistSession: false, autoRefreshToken: false } });
}
function unwrap<T>(result: { data: unknown; error: { message: string } | null }) {
  if (result.error) throw new Error(result.error.message);
  return result.data as T;
}
async function events(past: boolean, limit?: number): Promise<ChapterEvent[]> {
  const now = new Date().toISOString();
  const sortKey = past ? "ends_at" : "starts_at";
  if (useMock) return makeMockEvents().filter((event) => (event.ends_at < now) === past)
    .sort((a, b) => (past ? -1 : 1) * a[sortKey].localeCompare(b[sortKey])).slice(0, limit);
  let query = client().from("events").select("*").eq("is_published", true);
  query = past ? query.lt("ends_at", now) : query.gte("ends_at", now);
  query = query.order(sortKey, { ascending: !past }).order("id");
  if (limit !== undefined) query = query.limit(limit);
  return unwrap<ChapterEvent[]>(await query);
}
export const getUpcomingEvents = unstable_cache(async (limit?: number) => events(false, limit), ["upcoming"], { revalidate: 60 });
export const getPastEvents = unstable_cache(async (limit?: number) => events(true, limit), ["past"], { revalidate: 60 });
export const getWelcomeEvents = unstable_cache(async (): Promise<EventDetail[]> => {
  if (useMock) return [];
  const activities: EventDetail[] = [];
  const pageSize = 250;
  const before = new Date().toISOString();
  for (let offset = 0; ; offset += pageSize) {
    const page = unwrap<EventDetail[]>(await client().from("events").select("*,event_photos(*)")
      .eq("is_published", true).lt("ends_at", before).order("starts_at").order("id")
      .order("sort_order", { referencedTable: "event_photos" }).range(offset, offset + pageSize - 1));
    activities.push(...page);
    if (page.length < pageSize) return activities;
  }
}, ["welcome-activities"], { revalidate: 300 });
export const getEventBySlug = unstable_cache(async (slug: string): Promise<EventDetail | null> => {
  if (useMock) return makeMockEvents().find((event) => event.slug === slug) ?? null;
  return unwrap<EventDetail | null>(await client().from("events").select("*,event_photos(*)")
    .eq("is_published", true).eq("slug", slug).order("sort_order", { referencedTable: "event_photos" }).maybeSingle());
}, ["event"], { revalidate: 60 });
export const getTeamMembers = unstable_cache(async (): Promise<TeamMember[]> => useMock ? mockTeam :
  unwrap<TeamMember[]>(await client().from("team_members").select("*").order("sort_order").order("id")), ["team"], { revalidate: 60 });
export function isUpcoming(event: ChapterEvent) { return Date.parse(event.starts_at) > Date.now(); }
export function eventDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) + " IST";
}
