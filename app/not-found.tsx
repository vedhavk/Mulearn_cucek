import { gamesEnabled } from "@/lib/journey/flag";
import { kuttanad } from "@/content/kuttanad";
import { SnakeBoat } from "@/components/journey/boats";
import { Container, MoreLink, SectionHeading } from "@/components/shared/layout";
export default function NotFound() {
  if (gamesEnabled) return <Container className="py-section">
    <SectionHeading level={1} title={kuttanad.missing} description={kuttanad.missingText} />
    <div className="mb-6 max-w-md overflow-hidden rounded-panel bg-[#d4ede1] p-4"><SnakeBoat className="lost-boat color-boat w-28" /></div>
    <MoreLink href="/home">{kuttanad.home}</MoreLink>
  </Container>;
  return <Container className="py-section"><SectionHeading level={1} title="Page not found" description="The page may have moved or the link may be incorrect." /><MoreLink href="/home">Return home</MoreLink></Container>; }
