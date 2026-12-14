import "server-only";
import { z } from "zod";
import { isCucek, officialOrigin, readCampusApi } from "./chapter-impact";

const label = z.string().trim().min(1).max(150);
const rosterSchema = z.object({
  response: z.object({
    campus_code: label,
    members: z.array(z.object({
      public_id: label,
      display_name: label,
      role_title: label,
      role_group: label,
      public_photo_url: z.string().nullish(),
      sort_order: z.number().int().nonnegative().optional(),
    })),
  }),
});

export type ExecomMember = {
  id: string;
  name: string;
  role: string;
  group: string;
  photoUrl: string | null;
};

const hierarchy = ["Campus Lead", "Co-Lead", "IG Leads", "Enablers"];

function roleRank(group: string) {
  const rank = hierarchy.findIndex((role) => role.toLowerCase() === group.toLowerCase());
  return rank === -1 ? hierarchy.length : rank;
}

function publicPhoto(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.port && !url.username && !url.password
      && !url.search && !url.hash
      && (url.hostname === "mulearn.org" || url.hostname.endsWith(".mulearn.org"))) return url.href;
  } catch { /* The card can render without a photo. */ }
  return null;
}

export async function getExecomMembers(): Promise<ExecomMember[]> {
  const origin = officialOrigin();
  const path = process.env.MULEARN_PUBLIC_EXECOM_PATH;
  if (!origin || !path || !/^\/api\/[\w-]+(?:\/[\w-]+)*\/$/.test(path)
    || path.startsWith("/api/v1/dashboard/campus/execom/")) return [];

  const result = rosterSchema.safeParse(await readCampusApi(path, origin));
  if (!result.success || !isCucek(result.data.response.campus_code)) return [];

  const ordered = result.data.response.members.sort((a, b) =>
    roleRank(a.role_group) - roleRank(b.role_group)
    || a.role_group.localeCompare(b.role_group, "en-IN")
    || (a.sort_order ?? 0) - (b.sort_order ?? 0)
    || a.display_name.localeCompare(b.display_name, "en-IN")
    || a.public_id.localeCompare(b.public_id));

  return ordered.map((member) => ({
    id: member.public_id,
    name: member.display_name,
    role: member.role_title,
    group: member.role_group,
    photoUrl: publicPhoto(member.public_photo_url),
  }));
}
