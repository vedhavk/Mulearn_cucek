import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { z } from "zod";
import { hostedEventPosts, impactFallback, impactLabels, type ImpactKey, type ImpactMetric } from "@/content/impact";
import { instagramActivities } from "@/content/instagram-activities";

const nonnegative = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const publicImpactSchema = z.object({
  hasError: z.literal(false),
  response: z.object({
    campus_details: z.object({
      campus_code: z.literal("CUCEK"),
      total_members: nonnegative,
      total_karma: nonnegative,
      rank: nonnegative,
      active_ig_chapters: z.array(z.object({
        ig_code: z.string().trim().min(1),
        ig_name: z.string().trim().min(1),
        member_count: nonnegative.nullish(),
        description: z.string().trim().nullish(),
      })),
    }),
  }),
});
export function isCucek(...names: (string | undefined)[]) {
  return names.some((name) => {
    const normalized = name?.replace(/[^a-z0-9]/gi, "").toLowerCase();
    return normalized === "cucek" || normalized === "cochinuniversitycollegeofengineeringkuttanad"
      || normalized === "cochinuniversitycollegeofengineeringkuttanadcucek";
  });
}

export function officialOrigin() {
  try {
    const url = new URL(process.env.MULEARN_API_BASE_URL ?? "");
    if (url.protocol === "https:" && !url.port && !url.username && !url.password
      && (url.hostname === "mulearn.org" || url.hostname.endsWith(".mulearn.org"))) return url.origin;
  } catch { /* The manual snapshots are available without an API URL. */ }
  return null;
}

export async function readCampusApi(path: string, origin: string) {
  try {
    const response = await fetch(new URL(path, origin), {
      headers: { Accept: "application/json" },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
      redirect: "error",
    });
    if (response.ok) return await response.json() as unknown;
  } catch { /* Fall back when the campus service is unavailable. */ }
  return null;
}

const publicCampusUrl = "https://mulearn.org/api/v1/public/campus-details/CUCEK/";

// Persist only the validated metrics, group fields and fetch time.
export const getPublicCampus = cache(unstable_cache(async () => {
  const response = await fetch(publicCampusUrl, {
    headers: { Accept: "application/json" },
    credentials: "omit",
    signal: AbortSignal.timeout(4000),
    redirect: "error",
  });
  if (!response.ok) throw new Error(`Campus details request failed (${response.status})`);

  const { response: { campus_details: campus } } = publicImpactSchema.parse(await response.json());
  const values: Partial<Record<ImpactKey, number>> = {
    members: campus.total_members,
    interestGroups: campus.active_ig_chapters.length,
    karma: campus.total_karma,
    rank: campus.rank,
  };
  return { values, activeGroups: campus.active_ig_chapters, fetchedAt: Date.now() };
}, ["cucek-public-campus"], { revalidate: 900 }));

export async function getChapterImpact() {
  const live = await getPublicCampus().catch(() => null);
  const published = new Set(instagramActivities.map(({ slug }) => slug));
  const metrics: ImpactMetric[] = (Object.keys(impactLabels) as ImpactKey[]).map((key) => {
    if (key === "events") {
      return { key, value: hostedEventPosts.filter((posts) => published.has(posts[0])).length };
    }
    return { key, value: live?.values[key] ?? impactFallback[key]?.value ?? null };
  });
  return { metrics, hasApiData: live !== null };
}
