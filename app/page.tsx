import { gamesEnabled } from "@/lib/journey/flag";
import { kuttanad } from "@/content/kuttanad";
import { Backwaters } from "@/components/journey/backwaters";
import { SnakeBoat } from "@/components/journey/boats";
import { PlayTeaser } from "@/components/journey/teaser";
import { NextHeat } from "@/components/journey/next-heat";
import { CalendarDays, CircleDollarSign, Compass, UsersRound } from "lucide-react";
import { Container, EmptyState, JoinButton, JoinCta, Logo, MoreLink, SectionHeading } from "@/components/shared/layout";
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
export function generateMetadata() { return pageMetadata(site.name, site.description, "/"); }
const offers = [
  { title: "Interest Groups", text: "Explore a topic alongside students who share your interests.", icon: Compass },
  { title: "Learning Circles", text: "Practise together and share what you learn.", icon: UsersRound },
  { title: "Karma Points", text: "Earn recognition for eligible tasks on the MuLearn platform.", icon: CircleDollarSign },
  { title: "Events", text: "Meet peers at chapter sessions, workshops and meetups.", icon: CalendarDays },
];
export default async function HomePage() {
  const [upcoming, past, team] = await Promise.all([getUpcomingEvents(gamesEnabled ? undefined : 3), getPastEvents(1), getTeamMembers()]);
  return <>
    <section className={gamesEnabled ? "bg-[#f5eed9]" : "bg-lavender"}>
      <Container className="grid items-center gap-8 py-section md:grid-cols-[1.35fr_1fr]">
        <div><Logo large /><h1 className="mt-6 text-display font-black">{site.name}</h1>
          <p className="mt-4 text-2xl font-bold">{site.tagline}</p>{gamesEnabled && <p className="mt-2 font-semibold text-kuttanad-backwater">{kuttanad.hero}</p>}<p className="mb-7 mt-3 max-w-md text-muted">{site.description}</p><JoinButton />
        </div>
        {gamesEnabled ? <Backwaters /> : <div aria-hidden="true" className="relative hidden aspect-square overflow-hidden rounded-panel bg-brand md:block">
          <div className="absolute -right-10 top-8 size-60 rounded-full border-[28px] border-lavender/40" />
          <div className="absolute -bottom-12 -left-10 size-72 rounded-full bg-lime" />
          <div className="absolute inset-0 grid place-items-center text-[clamp(6rem,16vw,13rem)] font-black leading-none text-white">μ</div>
        </div>}
      </Container>
    </section>
    <Container className="space-y-section py-section">
      <section><SectionHeading title="About MuLearn" description={story[0]} /><MoreLink href="/about">About the chapter</MoreLink></section>
      <section><SectionHeading title="What we offer" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {offers.map(({ title, text, icon: Icon }) => <Card key={title} className="p-5">
          <Icon aria-hidden="true" className="mb-4 text-brand" /><h3 className="mb-2 text-lg font-bold">{title}</h3><p className="text-muted">{text}</p>
        </Card>)}
      </div></section>
      <section className="rounded-panel bg-lime p-6 sm:p-9"><SectionHeading title="Chapter impact" />
        <dl className="grid gap-5 sm:grid-cols-3">{impact.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd className="mt-1 text-lg font-extrabold">{value}</dd></div>)}</dl>
      </section>
      <section><SectionHeading title={gamesEnabled ? kuttanad.crews : "Interest Groups"} /><ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {interestGroups.map(({ name, description, status }) => <li key={name} tabIndex={gamesEnabled ? 0 : undefined} className="crew-card rounded-panel border border-line bg-white p-5">
          {gamesEnabled && <SnakeBoat className="color-boat mb-2 w-20" />}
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
