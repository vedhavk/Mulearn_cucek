import { gamesEnabled } from "@/lib/journey/flag";
import { MotionToggle } from "@/components/journey/entry";
import Link from "next/link";
import { site } from "@/content/site";
import { Container, Logo } from "./layout";
import { SocialLinks } from "./cards";
export function ChapterEmail() {
  return site.email ? <a className="text-brand underline" href={"mailto:" + site.email}>{site.email}</a> : <span>TODO: add chapter email</span>;
}
export function Footer() {
  return <footer className="border-t border-line bg-white py-10">
    <Container className="grid gap-7 sm:grid-cols-2">
      <div className="space-y-3"><Link href="/" className="inline-flex items-center gap-3 font-extrabold"><Logo />{site.name}</Link>
        <p className="text-sm text-muted">{site.address}</p><p className="text-sm"><ChapterEmail /></p><SocialLinks socials={site.socials} owner={site.name} />
      </div>
      <nav aria-label="Footer navigation" className="flex flex-wrap content-start gap-x-5 gap-y-3 text-sm font-semibold">
        {[...site.nav, { href: "/privacy", label: "Privacy" }].map(({ href, label }) => <Link key={href} href={href} className="hover:underline">{label}</Link>)}
        <a href={site.foundationUrl} className="hover:underline">MuLearn Foundation</a>
        {gamesEnabled && <div className="w-full"><MotionToggle /></div>}
      </nav>
    </Container>
  </footer>;
}
