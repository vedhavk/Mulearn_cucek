import { gamesEnabled } from "@/lib/journey/flag";
import { kuttanad } from "@/content/kuttanad";
import { NextHeat } from "@/components/journey/next-heat";
import { EventGrid } from "@/components/shared/cards";
import { Container, EmptyState, SectionHeading } from "@/components/shared/layout";
import { getPastEvents, getUpcomingEvents } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { EventEditor } from "@/components/events/event-editor";
import { isAdmin } from "@/lib/auth/session";
import { getSession, requireSession } from "@/lib/auth/server";
export const revalidate = 60;
export function generateMetadata() { return pageMetadata("Events", "Upcoming and past MuLearn CUCEK events.", "/events"); }
export default async function EventsPage() {
  await requireSession();
  const [upcoming, past] = await Promise.all([getUpcomingEvents(), getPastEvents()]);
  return <Container className="py-section">
    <SectionHeading level={1} title={gamesEnabled ? kuttanad.calendar : "Events"} description="Discover chapter workshops, meetups and learning sessions." />
    {isAdmin(await getSession()) && <div className="mb-6"><EventEditor /></div>}
    <div className="space-y-section">{[{ title: gamesEnabled ? kuttanad.heats : "Upcoming", events: upcoming, empty: "No upcoming events yet" }, { title: gamesEnabled ? kuttanad.finished : "Past", events: past, empty: "No past events yet" }].map(({ title, events, empty }) =>
      <section key={title}><SectionHeading title={title} />{gamesEnabled && events === upcoming && <NextHeat events={events} />}{events.length ? <EventGrid events={events} raceBanner /> : <EmptyState title={empty} />}</section>
    )}</div>
  </Container>;
}
