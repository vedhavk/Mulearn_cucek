import type { EventDetail, TeamMember } from "@/lib/data/types";

const day = 86_400_000;
const examples = [
  { offset: 7, slug: "sample-web-workshop", title: "Web development workshop" },
  { offset: 14, slug: "sample-learning-circle", title: "Peer learning circle" },
  { offset: 21, slug: "sample-design-session", title: "UI/UX practice session" },
  { offset: -7, slug: "sample-dsa-practice", title: "DSA practice meetup" },
  { offset: -21, slug: "sample-community-intro", title: "Community introduction" },
];

export function makeMockEvents(): EventDetail[] {
  const nowInIst = Date.now() + 19_800_000;
  const today = Math.floor(nowInIst / day) * day;
  return examples.map(({ offset, slug, title }, index) => ({
    id: slug,
    slug,
    title: "Sample: " + title,
    description: "Sample event content for previewing the chapter website.",
    venue: "Sample venue · CUCEK",
    starts_at: new Date(today + offset * day + 14_400_000).toISOString(),
    ends_at: new Date(today + offset * day + 18_000_000).toISOString(),
    cover_path: "/sample/" + (index % 3) + ".png",
    registration_url: null,
    is_published: true,
    schedule: [{ time: "9:30 am", title: "Sample welcome" }, { time: "9:45 am", title: "Sample activity" }],
    speakers: [{ name: "Sample Speaker", role: "Sample facilitator" }],
    event_photos: offset < 0 ? [0, 1].map((slot) => ({
      id: slug + slot,
      event_id: slug,
      path: "/sample/" + ((index + slot) % 3) + ".png",
      alt_text: "Sample event illustration " + (slot + 1),
      sort_order: slot,
    })) : [],
  }));
}

export const mockTeam: TeamMember[] = ["Campus Lead", "Enablers", "Enablers", "IG Leads", "IG Leads", "Design", "Media", "Other"].map((role_group, index) => ({
  id: "sample-" + index,
  name: "Sample Member " + (index + 1),
  role: "Sample " + role_group,
  role_group,
  photo_path: null,
  socials: {},
  sort_order: index,
}));
