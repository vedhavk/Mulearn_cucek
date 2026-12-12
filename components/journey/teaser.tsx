import { Card } from "@/components/ui/card";
import { MoreLink } from "@/components/shared/layout";
import { journey } from "@/content/journey";
import { SnakeBoat } from "./boats";

export function PlayTeaser() {
  return <Card className="grid gap-4 bg-[#f3f3db] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
    <div><SnakeBoat className="color-boat mb-2 w-24" />
      <h2 className="text-2xl font-black">{journey.race.title}</h2><p className="mt-2 text-muted">{journey.race.teaser}</p>
    </div>
    <div className="flex flex-wrap gap-2"><MoreLink href="/play">{journey.play}</MoreLink><MoreLink href="/play/quiz">{journey.quiz.title}</MoreLink></div>
  </Card>;
}
