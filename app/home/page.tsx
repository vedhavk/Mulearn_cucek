import { gamesEnabled } from "@/lib/journey/flag";
import { kuttanad } from "@/content/kuttanad";
import { Backwaters } from "@/components/journey/backwaters";
import { DuckIcon } from "@/components/journey/duck-icon";
import { PlayTeaser } from "@/components/journey/teaser";
import { NextHeat } from "@/components/journey/next-heat";
import { CalendarDays, CircleDollarSign, Compass, UsersRound } from "lucide-react";
import { Container, EmptyState, JoinButton, JoinCta, MoreLink, SectionHeading } from "@/components/shared/layout";
import { EventGrid, TeamCard } from "@/components/shared/cards";
import { Card } from "@/components/ui/card";
import { FaqAccordion } from "@/components/ui/accordion";
import { story } from "@/content/about";
import { faq } from "@/content/faq";
import { impact } from "@/content/impact";
import { interestGroups } from "@/content/interest-groups";
import { site } from "@/content/site";
import { getPastEvents, getTeamMembers, getUpcomingEvents } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export function generateMetadata() { return pageMetadata("Home", site.description, "/home"); }
const offers = [
  { title: "Interest Groups", text: "Explore a topic alongside students who share your interests.", icon: Compass },
  { title: "Learning Circles", text: "Practise together and share what you learn.", icon: UsersRound },
  { title: "Karma Points", text: "Earn recognition for eligible tasks on the MuLearn platform.", icon: CircleDollarSign },
  { title: "Events", text: "Meet peers at chapter sessions, workshops and meetups.", icon: CalendarDays },
];
export default async function HomePage() {
  const [upcoming, past, team] = await Promise.all([getUpcomingEvents(gamesEnabled ? undefined : 3), getPastEvents(1), getTeamMembers()]);
  return <>
    <section className="chapter-hero" aria-labelledby="chapter-title">
      <Container className="chapter-hero-content">
        <div className="chapter-hero-copy">
          <h1 id="chapter-title" className="sr-only">{site.name}</h1>
          <svg className="chapter-hero-wordmark" viewBox="546 236 692 230" aria-hidden="true" focusable="false">
            <defs>
              <filter id="hero-wordmark" colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 5 0 -1.15" result="wordmark-alpha" />
                <feComposite in="SourceGraphic" in2="wordmark-alpha" operator="in" />
              </filter>
            </defs>
            <image href="/welcome/kuttanad-learning.webp" width="1774" height="887" filter="url(#hero-wordmark)" />
          </svg>
          <p className="mt-4 text-lg font-extrabold text-mu-yellow sm:text-xl">{site.tagline}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-paper sm:text-base">{site.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <JoinButton className="chapter-hero-join" />
            <MoreLink href="/about" className="chapter-hero-more">About the chapter</MoreLink>
          </div>
        </div>
      </Container>
      <Backwaters interactive={gamesEnabled} />
    </section>
    <Container className="space-y-section py-section">
      <section className="max-w-3xl"><SectionHeading title="About MuLearn" description={story[0]} />{gamesEnabled && <p className="font-semibold text-kuttanad-forest">{kuttanad.hero}</p>}</section>
      <section><SectionHeading title="What we offer" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {offers.map(({ title, text, icon: Icon }) => <Card key={title} className="chapter-offer p-5">
          <span className="chapter-offer-icon mb-4 text-ink"><Icon aria-hidden="true" size={21} /></span><h3 className="mb-2 text-lg font-bold">{title}</h3><p className="text-muted">{text}</p>
        </Card>)}
      </div></section>
      <section className="chapter-impact rounded-panel p-6 text-paper sm:p-9"><SectionHeading title="Chapter impact" />
        <dl className="grid gap-5 sm:grid-cols-3">{impact.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd className="mt-1 text-lg font-extrabold text-mu-yellow">{value}</dd></div>)}</dl>
      </section>
      <section id="crews"><SectionHeading title={gamesEnabled ? kuttanad.crews : "Interest Groups"} /><ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {interestGroups.map(({ name, description, status }) => <li key={name} tabIndex={gamesEnabled ? 0 : undefined} className="crew-card rounded-panel border border-line bg-white p-5">
          {gamesEnabled && <DuckIcon className="mb-2 w-20" />}
          <h3 className="font-bold">{name}</h3><p className="mt-1 text-muted">{description}</p><p className="mt-2 text-sm font-semibold text-brand">{status}</p>
        </li>)}
      </ul></section>
      <section><SectionHeading title={gamesEnabled ? kuttanad.calendar : "Chapter events"} />
        {gamesEnabled && <NextHeat events={upcoming} />}
        {upcoming.length ? <><h3 className="mb-3 font-bold">{gamesEnabled ? kuttanad.heats : "Upcoming"}</h3><EventGrid events={upcoming.slice(0, 3)} /></> : <EmptyState title="No upcoming events yet" />}
        {past.length > 0 && <div className="mt-6"><h3 className="mb-3 font-bold">{gamesEnabled ? kuttanad.latest : "Latest past event"}</h3><EventGrid events={past} /></div>}
        <div className="mt-5"><MoreLink href="/events">All events</MoreLink></div>
      </section>
      {team.length > 0 && <section><SectionHeading title={gamesEnabled ? kuttanad.team : "Core team"} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {team.slice(0, 4).map((member) => <TeamCard key={member.id} member={member} />)}
      </div><div className="mt-5"><MoreLink href="/team">Meet the team</MoreLink></div></section>}
      {gamesEnabled && <PlayTeaser />}
      <section><SectionHeading title="Frequently asked questions" /><FaqAccordion items={faq} /></section>
      <JoinCta />
    </Container>
  </>;
}
