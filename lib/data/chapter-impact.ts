import { z } from "zod";
import { hostedEventPosts, impactFallback, impactLabels, type ImpactKey, type ImpactMetric } from "@/content/impact";
import { instagramActivities } from "@/content/instagram-activities";

const nonnegative = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const rank = nonnegative.positive();
const campusFields = {
  college_name: z.string().optional(),
  campus_code: z.string().optional(),
  total_karma: nonnegative.optional(),
  total_members: nonnegative.optional(),
  active_members: nonnegative.optional(),
  active_ig_chapters: z.array(z.unknown()).optional(),
  rank: rank.optional(),
};
const campusSchema = z.object({ response: z.object(campusFields) });
const entry = z.object({
  id: z.string().optional(), code: z.string().optional(), title: z.string().optional(),
  total_karma: nonnegative.optional(), students: nonnegative.optional(), total_students: nonnegative.optional(),
  rank: rank.optional(),
});
const boardSchema = z.object({ response: z.union([z.array(entry), z.object({ data: z.array(entry) })]) });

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

export async function readCampusApi(path: string, origin: string, authorized = false) {
  const token = authorized ? process.env.MULEARN_API_TOKEN : undefined;
  try {
    const response = await fetch(new URL(path, origin), {
      headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
      redirect: "error",
    });
    if (response.ok) return await response.json() as unknown;
  } catch { /* Fall back when the campus service is unavailable. */ }
  return null;
}

type LiveMetrics = Partial<Record<Exclude<ImpactKey, "events">, number | undefined>>;

export async function findCucekCollege(origin: string, authorized = false) {
  const configuredId = process.env.MULEARN_CAMPUS_ID;
  const board = boardSchema.safeParse(await readCampusApi("/api/v1/leaderboard/college/?search=Kuttanad&pageIndex=1&perPage=20", origin, authorized));
  const rows = board.success ? (Array.isArray(board.data.response) ? board.data.response : board.data.response.data) : [];
  return rows.find((row) => isCucek(row.code, row.title) && (!configuredId || !row.id || row.id === configuredId));
}

async function liveMetrics(): Promise<LiveMetrics> {
  const origin = officialOrigin();
  if (!origin) return {};
  const configuredId = process.env.MULEARN_CAMPUS_ID;
  const college = await findCucekCollege(origin, true);
  const id = configuredId || college?.id;
  const detail = id && /^[\w-]+$/.test(id)
    ? campusSchema.safeParse(await readCampusApi(`/api/v1/dashboard/campus/${encodeURIComponent(id)}/`, origin, true)) : null;
  const campus = detail?.success && isCucek(detail.data.response.college_name, detail.data.response.campus_code)
    ? detail.data.response : undefined;
  return {
    members: campus?.total_members ?? college?.total_students ?? college?.students,
    interestGroups: campus?.active_ig_chapters?.length,
    karma: campus?.total_karma ?? college?.total_karma,
    rank: campus?.rank ?? college?.rank,
    learners: campus?.active_members,
  };
}

export async function getChapterImpact(): Promise<ImpactMetric[]> {
  const live = await liveMetrics();
  const published = new Set(instagramActivities.map(({ slug }) => slug));
  return (Object.keys(impactLabels) as ImpactKey[]).map((key) => {
    if (key === "events") return {
      key, value: hostedEventPosts.filter((posts) => published.has(posts[0])).length,
      note: "Distinct hosted events confirmed in our archive",
    };
    const snapshot = impactFallback[key];
    const value = live[key];
    return { key, value: value ?? snapshot?.value ?? null, note: value !== undefined ? "μLearn campus data" : snapshot?.note ?? "Awaiting verified data" };
  });
}
