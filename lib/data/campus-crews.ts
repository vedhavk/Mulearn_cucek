import { crewSnapshot, type CampusCrew } from "@/content/interest-groups";
import { getPublicCampus } from "./chapter-impact";

const savedDescriptions = new Map(crewSnapshot.map(({ code, description }) => [code, description]));

export async function getCampusCrews(): Promise<{ groups: CampusCrew[]; hasApiData: boolean }> {
  const campus = await getPublicCampus().catch(() => null);
  if (!campus) return { groups: crewSnapshot, hasApiData: false };

  return {
    hasApiData: true,
    groups: campus.activeGroups.map((group) => ({
      code: group.ig_code,
      name: group.ig_name,
      description: group.description || savedDescriptions.get(group.ig_code.toUpperCase()),
      memberCount: group.member_count ?? undefined,
    })),
  };
}
