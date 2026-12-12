import { gamesEnabled } from "@/lib/journey/flag";
import { kuttanad } from "@/content/kuttanad";
import { crewLabel } from "@/content/crew-labels";
import { TeamCard } from "@/components/shared/cards";
import { Container, EmptyState, SectionHeading } from "@/components/shared/layout";
import { getTeamMembers } from "@/lib/data";
import { roleGroups } from "@/lib/data/types";
import { pageMetadata } from "@/lib/seo";
export const revalidate = 60;
export function generateMetadata() { return pageMetadata("Team", "Meet the MuLearn CUCEK core team.", "/team"); }
export default async function TeamPage() {
  const members = await getTeamMembers();
  const groups = [...roleGroups, ...Array.from(new Set(members.map((member) => member.role_group))).filter((group) => !roleGroups.includes(group)).sort()];
  return <Container className="py-section"><SectionHeading level={1} title={gamesEnabled ? kuttanad.team : "Core team"} description="Meet the students who help run the chapter." />
    {!members.length && <EmptyState title="Team profiles are coming soon" />}
    <div className="space-y-10">{groups.map((group) => {
      const entries = members.filter((member) => member.role_group === group);
      return entries.length > 0 && <section key={group}><SectionHeading title={gamesEnabled ? crewLabel(group) : group} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {entries.map((member) => <TeamCard key={member.id} member={member} />)}
      </div></section>;
    })}</div>
  </Container>;
}
