import { redirect } from "next/navigation";
import { Container, JoinCta, MoreLink, SectionHeading } from "@/components/shared/layout";
import { RaceGame } from "@/components/journey/entry";
import { journey } from "@/content/journey";
import { gamesEnabled } from "@/lib/journey/flag";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() { return pageMetadata(journey.race.title, journey.playDescription, "/play"); }
export default function PlayPage() {
  if (!gamesEnabled) redirect("/home");
  return <Container className="space-y-7 py-section">
    <SectionHeading level={1} title={journey.race.title} description={journey.playDescription} />
    <MoreLink href="/play/quiz">{journey.quiz.title}</MoreLink>
    <RaceGame />
    <JoinCta />
  </Container>;
}
