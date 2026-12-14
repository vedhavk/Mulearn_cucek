import { z } from "zod";
import { crewSnapshot, type CampusCrew } from "@/content/interest-groups";
import { findCucekCollege, isCucek, officialOrigin, readCampusApi } from "./chapter-impact";

const optionalText = z.string().trim().nullish();
const publicCampus = z.object({
  response: z.object({
    college_name: optionalText,
    campus_code: optionalText,
    active_ig_chapters: z.array(z.object({
      ig_name: z.string().trim().min(1),
      description: optionalText,
      member_count: z.number().int().nonnegative().nullish(),
      icon_link: optionalText,
      ig_icon_image: optionalText,
      public_lead_name: optionalText,
      public_mentor_name: optionalText,
    })),
  }),
});

function publicIcon(value: string | null | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.port && !url.username && !url.password
      && !url.search && !url.hash
      && (url.hostname === "mulearn.org" || url.hostname.endsWith(".mulearn.org"))) return url.href;
  } catch { /* An unsupported icon falls back to the duck illustration. */ }
  return undefined;
}

export async function getCampusCrews(): Promise<{ source: "live" | "snapshot" | "error"; groups: CampusCrew[] }> {
  const origin = officialOrigin();
  const fallback = { source: origin ? "error" as const : "snapshot" as const, groups: crewSnapshot };
  if (!origin) return fallback;
  const id = process.env.MULEARN_CAMPUS_ID || (await findCucekCollege(origin))?.id;
  const path = process.env.MULEARN_PUBLIC_CREWS_PATH
    || (id && /^[\w-]+$/.test(id) ? `/api/v1/dashboard/campus/${encodeURIComponent(id)}/` : "");
  if (!/^\/api\/[\w/-]+\/$/.test(path)) return fallback;
  const result = publicCampus.safeParse(await readCampusApi(path, origin));
  if (!result.success) return fallback;
  const campus = result.data.response;
  if (!isCucek(campus.college_name ?? undefined, campus.campus_code ?? undefined)) return fallback;
  return {
    source: "live",
    groups: campus.active_ig_chapters.map((row) => ({
      name: row.ig_name,
      description: row.description || undefined,
      memberCount: row.member_count ?? undefined,
      icon: publicIcon(row.icon_link) ?? publicIcon(row.ig_icon_image),
      lead: row.public_lead_name || undefined,
      mentor: row.public_mentor_name || undefined,
    })),
  };
}
