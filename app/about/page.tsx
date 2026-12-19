import { gamesEnabled } from "@/lib/journey/flag";
import { Course } from "@/components/journey/course";
import { Container, JoinCta, SectionHeading } from "@/components/shared/layout";
import { milestones, steps, story } from "@/content/about";
import { pageMetadata } from "@/lib/seo";
import { requireSession } from "@/lib/auth/server";
export function generateMetadata() { return pageMetadata("About", "Learn about MuLearn and its CUCEK chapter.", "/about"); }
export default async function AboutPage() {
  await requireSession();
  return <Container className="space-y-section py-section">
    <section><SectionHeading level={1} title="About MuLearn CUCEK" /><div className="max-w-prose space-y-4 text-lg text-muted">{story.map((text) => <p key={text}>{text}</p>)}</div></section>
    <section><SectionHeading title="Chapter milestones" /><ol className="space-y-4 border-l-2 border-brand pl-5">
      {milestones.map(({ date, title }) => <li key={title}><p className="text-sm font-semibold text-brand">{date}</p><p className="font-bold">{title}</p></li>)}
    </ol></section>
    {gamesEnabled ? <Course /> : <section><SectionHeading title="How it works" /><ol className="grid list-decimal gap-5 pl-6 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(({ title, text }) => <li key={title} className="rounded-panel border border-line bg-white p-5 marker:font-bold marker:text-brand"><h3 className="font-bold">{title}</h3><p className="mt-2 text-muted">{text}</p></li>)}
    </ol></section>}<JoinCta />
  </Container>;
}
