export type ScheduleItem = { time: string; title: string };
export type Speaker = { name: string; role: string; photo_path?: string };
export type Socials = Partial<Record<"instagram" | "linkedin" | "github" | "x" | "website", string>>;
export type ChapterEvent = {
  id: string; slug: string; title: string; description: string;
  schedule: ScheduleItem[]; speakers: Speaker[]; venue: string;
  starts_at: string; ends_at: string; cover_path: string | null;
  registration_url: string | null; is_published: boolean;
};
export type EventPhoto = { id: string; event_id: string; path: string; alt_text: string; sort_order: number };
export type EventDetail = ChapterEvent & { event_photos: EventPhoto[] };
export type TeamMember = { id: string; name: string; role: string; role_group: string; photo_path: string | null; socials: Socials; sort_order: number };
export type Admin = { email: string; name: string; role: "super_admin" | "editor" };
export const roleGroups = ["Campus Lead", "Enablers", "IG Leads", "Design", "Media"];
