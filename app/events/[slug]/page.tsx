import { gamesEnabled } from "@/lib/journey/flag";
import { notFound } from "next/navigation";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Container, SectionHeading } from "@/components/shared/layout";
import { EventCover, Portrait } from "@/components/shared/cards";
import { Gallery } from "@/components/shared/gallery";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { eventDate, getEventBySlug, isUpcoming } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { requireSession } from "@/lib/auth/server";
import { mediaUrl } from "@/lib/supabase/config";
import { getMeetingUrl } from "@/lib/data/event-admin";
import { webUrl } from "@/lib/utils";
import { site, siteUrl } from "@/content/site";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  await requireSession();
  const event = await getEventBySlug((await params).slug);
  if (!event) notFound();
  return pageMetadata(event.title, event.description, "/events/" + event.slug, mediaUrl(event.cover_path) ?? undefined);
}
export default async function EventDetailPage({ params }: Props) {
  await requireSession();
  const event = await getEventBySlug((await params).slug);
  if (!event) notFound();
  const ended = Date.parse(event.ends_at) < Date.now();
  const registration = isUpcoming(event) ? webUrl(event.registration_url) : null;
  const meetingUrl = !ended ? await getMeetingUrl(event.id) : null;
  const cover = mediaUrl(event.cover_path);
  const photos = event.event_photos.flatMap((photo) => {
    const src = mediaUrl(photo.path);
    return src ? [{ id: photo.id, src, alt: photo.alt_text }] : [];
  });
  const url = new URL("/events/" + event.slug, siteUrl).href;
  const structured = {
    "@context": "https://schema.org", "@type": "Event",
    name: event.title, startDate: event.starts_at, endDate: event.ends_at, description: event.description, url,
    location: { "@type": "Place", name: event.venue },
    organizer: { "@type": "Organization", name: site.name, url: siteUrl },
    image: cover ? new URL(cover, siteUrl).href : undefined,
  };
  return <Container className="space-y-10 py-section">
    {gamesEnabled && <span hidden data-journey-event={event.slug} />}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
    <div><SectionHeading title={event.title} level={1} />
      <p className="font-semibold text-brand"><time dateTime={event.starts_at}>{eventDate(event.starts_at)}</time> – <time dateTime={event.ends_at}>{eventDate(event.ends_at)}</time></p>
      <p className="mt-2 flex items-center gap-2 text-muted"><MapPin aria-hidden="true" size={17} className="shrink-0" />{event.venue}</p>
      {ended && <p className="mt-3 font-bold">This event has ended</p>}
      {meetingUrl && <a href={meetingUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ className: "mt-4" })}>Join online meeting</a>}
      {registration && <a href={registration} target="_blank" rel="noopener" className={buttonVariants({ className: "mt-4" })}>Register <ArrowUpRight aria-hidden="true" size={16} /></a>}
    </div>
    <EventCover event={event} priority />
    <section><SectionHeading title="About this event" /><p className="max-w-prose whitespace-pre-wrap break-words text-muted">{event.description}</p></section>
    {event.schedule.length > 0 && <section><SectionHeading title="Schedule" /><ol className="space-y-4 border-l-2 border-brand pl-5">
      {event.schedule.map((item, index) => <li key={index}><p className="font-semibold text-brand">{item.time}</p><p>{item.title}</p></li>)}
    </ol></section>}
    {event.speakers.length > 0 && <section><SectionHeading title="Speakers" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {event.speakers.map((speaker, index) => <Card key={index} className="flex items-center gap-4 p-4">
        <Portrait name={speaker.name} path={speaker.photo_path} /><div className="min-w-0"><h3 className="font-bold">{speaker.name}</h3><p className="text-muted">{speaker.role}</p></div>
      </Card>)}
    </div></section>}
    {photos.length > 0 && <section><SectionHeading title="Event photos" /><Gallery photos={photos} /></section>}
  </Container>;
}
