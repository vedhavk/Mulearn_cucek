import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Github, Globe, Instagram, Linkedin, MapPin, X } from "lucide-react";
import type { ChapterEvent, Socials, TeamMember } from "@/lib/data/types";
import { eventDate } from "@/lib/data";
import { mediaUrl } from "@/lib/supabase/config";
import { webUrl } from "@/lib/utils";
import { Card } from "@/components/ui/card";

const icons = { instagram: Instagram, linkedin: Linkedin, github: Github, x: X, website: Globe };
export function SocialLinks({ socials, owner }: { socials: Socials; owner: string }) {
  return <div className="flex flex-wrap gap-2">
    {(Object.keys(icons) as (keyof Socials)[]).map((name) => {
      const href = webUrl(socials[name]);
      const Icon = icons[name];
      return href && <a key={name} href={href} target="_blank" rel="noopener" aria-label={owner + " on " + name}
        className="grid size-11 place-items-center rounded-pill border border-line text-brand hover:bg-lavender"><Icon size={17} aria-hidden="true" /></a>;
    })}
  </div>;
}
export function Portrait({ name, path }: { name: string; path?: string | null }) {
  const url = mediaUrl(path);
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]?.toUpperCase()).join("");
  return <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-lavender text-xl font-extrabold text-brand">
    {url ? <Image src={url} fill sizes="80px" alt={name} className="object-cover" /> : <span aria-hidden="true">{initials}</span>}
  </div>;
}
export function TeamCard({ member }: { member: TeamMember }) {
  return <Card className="flex flex-col items-start gap-3 p-5">
    <Portrait name={member.name} path={member.photo_path} />
    <div><h3 className="text-lg font-bold">{member.name}</h3><p className="text-sm text-muted">{member.role}</p></div>
    <SocialLinks owner={member.name} socials={member.socials} />
  </Card>;
}
export function EventCover({ event, priority = false }: { event: ChapterEvent; priority?: boolean }) {
  const url = mediaUrl(event.cover_path);
  return <div className={"relative grid place-items-center overflow-hidden bg-lavender text-brand " + (priority ? "aspect-[16/7] min-h-44 rounded-panel" : "aspect-[16/9]")}>
    {url ? <Image src={url} alt="" fill sizes={priority ? "(max-width: 1152px) 95vw, 1088px" : "(max-width: 640px) 95vw, (max-width: 1024px) 48vw, 350px"} priority={priority} className="object-cover" /> :
      <CalendarDays aria-hidden="true" className="size-12" />}
  </div>;
}
export function EventCard({ event }: { event: ChapterEvent }) {
  return <Card className="overflow-hidden">
    <Link href={"/events/" + event.slug} className="block focus-visible:outline-offset-[-4px] hover:text-brand">
      <EventCover event={event} />
      <div className="space-y-2 p-5">
        <time dateTime={event.starts_at} className="text-sm font-semibold text-brand">{eventDate(event.starts_at)}</time>
        <h3 className="text-xl font-extrabold">{event.title}</h3>
        <p className="flex items-start gap-2 text-sm text-muted"><MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0" />{event.venue}</p>
      </div>
    </Link>
  </Card>;
}
export function EventGrid({ events }: { events: ChapterEvent[] }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventCard key={event.id} event={event} />)}</div>;
}
