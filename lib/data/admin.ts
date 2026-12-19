import { serverClient } from "@/lib/supabase/server";
import { configured } from "@/lib/supabase/config";
import type { Admin, ChapterEvent, EventPhoto, TeamMember } from "./types";

import { cache } from "react";

export const getStaffAdmin = cache(async () => {
  if (!configured) return null;
  const supabase = await serverClient();
  const { data: auth } = await supabase.auth.getClaims();
  const claims = auth?.claims;
  if (typeof claims?.email !== "string") return null;
  const record = await supabase.from("admins").select("*").eq("email", claims.email.toLowerCase()).maybeSingle<Admin>();
  if (record.error) throw new Error(record.error.message);
  return record.data;
});

export async function getAdminWorkspace() {
  const admin = await getStaffAdmin();
  if (!admin) return null;
  const supabase = await serverClient();
  const [events, photos, members, admins] = await Promise.all([
    supabase.from("events").select("*").order("starts_at", { ascending: false }).returns<ChapterEvent[]>(),
    supabase.from("event_photos").select("*").order("sort_order").order("id").returns<EventPhoto[]>(),
    supabase.from("team_members").select("*").order("sort_order").order("id").returns<TeamMember[]>(),
    admin.role === "super_admin" ? supabase.from("admins").select("*").order("email").returns<Admin[]>() : Promise.resolve({ data: [], error: null }),
  ]);
  const error = events.error || photos.error || members.error || admins.error;
  if (error) throw new Error(error.message);
  return { admin, events: events.data ?? [], photos: photos.data ?? [], members: members.data ?? [], admins: admins.data ?? [] };
}
