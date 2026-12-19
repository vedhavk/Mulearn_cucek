import { ExecomGrid, ExecomHeader } from "@/components/shared/execom";
import { Container } from "@/components/shared/layout";
import { getExecomMembers, type ExecomMember } from "@/lib/data/execom";
import { pageMetadata } from "@/lib/seo";
import { requireSession } from "@/lib/auth/server";

export const revalidate = 60;
export function generateMetadata() {
  return pageMetadata("Team", "Meet the MuLearn CUCEK executive committee.", "/team");
}

export default async function TeamPage() {
  await requireSession();
  const members = await getExecomMembers();
  const groups = new Map<string, ExecomMember[]>();
  for (const member of members) {
    const group = groups.get(member.group) ?? [];
    group.push(member);
    groups.set(member.group, group);
  }

  return <Container className="max-w-none py-section">
    <ExecomHeader level={1} title="Meet our team" />
    {!members.length && <p className="text-muted">No public Execom profiles are available right now.</p>}
    <div className="space-y-10">
      {[...groups].map(([group, entries]) => <section key={group} aria-label={group}>
        <h2 className="mb-4 text-xl font-extrabold text-ink">{group}</h2>
        <ExecomGrid members={entries} />
      </section>)}
    </div>
  </Container>;
}
