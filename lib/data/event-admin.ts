import { createClient } from "@supabase/supabase-js";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/server";
import { isAdmin } from "@/lib/auth/session";
import { eventFormSchema } from "@/lib/events";
import { supabaseUrl, useMock } from "@/lib/supabase/config";
import { serverClient } from "@/lib/supabase/server";
import { webUrl } from "@/lib/utils";

type EventVenue = { id: string; venue_type: "online" | "offline" | null; meeting_url: string | null };

function eventStore() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (useMock || !supabaseUrl || !secretKey) return null;
  return createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function getEditableVenues(ids: string[]) {
  const store = eventStore();
  if (!ids.length || !isAdmin(await getSession()) || !store) return new Map<string, EventVenue>();
  const { data, error } = await store.from("events").select("id,venue_type,meeting_url")
    .eq("is_published", true).in("id", ids).returns<EventVenue[]>();
  if (error) throw new Error(error.message);
  return new Map(data.map((venue) => [venue.id, venue]));
}

export async function getMeetingUrl(id: string) {
  const user = await getSession();
  if (!user || user.role === "guest") return null;
  const store = !useMock && user.role === "admin" && "email" in user ? await serverClient() : eventStore();
  if (!store) return null;
  const { data, error } = await store.from("events").select("meeting_url")
    .eq("id", id).eq("is_published", true).eq("venue_type", "online").maybeSingle();
  if (error) throw new Error(error.message);
  return webUrl(data?.meeting_url);
}

export async function saveChapterEvent(request: NextRequest, id?: string) {
  const reply = (message: string, status: number) => NextResponse.json({ message }, { status });
  const user = await getSession();
  if (!user || !isAdmin(user)) return reply("Only admins can manage events.", 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply("Send the event as JSON.", 415);
  }
  if (id !== undefined && !z.string().uuid().safeParse(id).success) return reply("Event not found.", 404);
  const parsed = eventFormSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply("Check the event fields and try again.", 400);
  const store = !useMock && "email" in user ? await serverClient() : eventStore();
  if (!store) return reply("Event saving is not configured.", 503);

  const { title, date, time, venueType, location } = parsed.data;
  const startsAt = new Date(date + "T" + time + ":00+05:30");
  const details = {
    title,
    starts_at: startsAt.toISOString(),
    venue_type: venueType,
    venue: venueType === "online" ? "Online" : location,
    meeting_url: venueType === "online" ? webUrl(location) : null,
  };
  let slug: string;
  if (id === undefined) {
    const prefix = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 70).replace(/^-+|-+$/g, "");
    slug = (prefix || "event") + "-" + crypto.randomUUID();
    const { error } = await store.from("events").insert({
      ...details, slug, description: "", ends_at: new Date(+startsAt + 3600000).toISOString(), is_published: true,
    });
    if (error) return reply("Could not create the event. Try again.", 502);
  } else {
    const { data: current, error: readError } = await store.from("events").select("slug,starts_at,ends_at").eq("id", id).maybeSingle();
    if (readError) return reply("Could not load the event. Try again.", 502);
    if (!current) return reply("Event not found.", 404);
    slug = current.slug;
    const duration = Date.parse(current.ends_at) - Date.parse(current.starts_at);
    const { data, error } = await store.from("events").update({
      ...details, ends_at: new Date(+startsAt + duration).toISOString(),
    }).eq("id", id).eq("starts_at", current.starts_at).eq("ends_at", current.ends_at).select("id").maybeSingle();
    if (error) return reply("Could not update the event. Try again.", 502);
    if (!data) return reply("The event changed while you were saving. Refresh the page and try again.", 409);
  }
  revalidateTag("events");
  revalidatePath("/events");
  revalidatePath("/events/" + slug);
  return reply(id === undefined ? "Event created." : "Event updated.", id === undefined ? 201 : 200);
}
