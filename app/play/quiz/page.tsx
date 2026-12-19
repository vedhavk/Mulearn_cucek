import { redirect } from "next/navigation";
import { Container, JoinCta, MoreLink, SectionHeading } from "@/components/shared/layout";
import { QuizGame } from "@/components/journey/entry";
import { journey } from "@/content/journey";
import { gamesEnabled } from "@/lib/journey/flag";
import { pageMetadata } from "@/lib/seo";
import { requireSession } from "@/lib/auth/server";

export function generateMetadata() { return pageMetadata(journey.quiz.title, journey.quizDescription, "/play/quiz"); }
export default async function QuizPage() {
  await requireSession();
  if (!gamesEnabled) redirect("/home");
  return <Container className="space-y-7 py-section">
    <SectionHeading level={1} title={journey.quiz.title} description={journey.quizDescription} />
    <MoreLink href="/play">{journey.quiz.back}</MoreLink>
    <QuizGame />
    <JoinCta />
  </Container>;
}
