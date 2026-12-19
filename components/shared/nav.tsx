"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleUserRound, Menu, X } from "lucide-react";
import { gamesEnabled } from "@/lib/journey/flag";
import { site } from "@/content/site";
import { Container, JoinButton, Logo } from "./layout";

export function Navbar({ signedIn, admin }: { signedIn: boolean; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const desktop = gamesEnabled ? "lg:flex" : "md:flex";
  const joinDesktop = gamesEnabled ? "lg:block" : "md:block";
  const mobile = gamesEnabled ? "lg:hidden" : "md:hidden";
  useEffect(() => { setOpen(false); setShowLoginPrompt(false); }, [path]);
  const logoClass = "inline-flex min-h-11 items-center";
  const destinations = admin ? [...site.nav, { href: "/admin", label: "Dashboard" }] : site.nav;
  const links = destinations.map(({ href, label }) => {
    const active = path === href || path.startsWith(href + "/");
    const className = "rounded-lg px-3 py-2.5 text-left text-sm font-semibold hover:bg-lavender " + (active ? "bg-lavender text-brand" : "text-muted");
    return signedIn
      ? <Link key={href} onClick={() => setOpen(false)} href={href} aria-current={active ? "page" : undefined} className={className}>{label}</Link>
      : <button key={href} type="button" onClick={() => setShowLoginPrompt(true)} className={className}>{label}</button>;
  });
  return <header className="chapter-nav border-b border-line" onKeyDown={(event) => {
    if (event.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); }
  }}>
    <Container className="flex min-h-20 items-center justify-between gap-2 sm:gap-4">
      {signedIn
        ? <Link href="/home" aria-label={site.name} className={logoClass}><Logo /></Link>
        : <button type="button" aria-label={site.name} className={logoClass} onClick={() => setShowLoginPrompt(true)}><Logo /></button>}
      <nav aria-label="Main navigation" className={"hidden items-center gap-1 " + desktop}>{links}</nav>
      <div className="flex shrink-0 items-center gap-2">
        <div className={"hidden " + joinDesktop}><JoinButton /></div>
        {signedIn && <Link href="/profile" onClick={() => setOpen(false)} aria-label="Profile" aria-current={path === "/profile" ? "page" : undefined}
          className={"grid size-11 place-items-center rounded-lg border border-line text-brand hover:bg-lavender " + (path === "/profile" ? "bg-lavender" : "")}>
          <CircleUserRound aria-hidden="true" size={22} />
        </Link>}
      </div>
      <button ref={toggle} type="button" className={"grid size-11 place-items-center rounded-lg border border-line " + mobile}
        aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </Container>
    <div id="mobile-menu" hidden={!open} className={"border-t border-line " + mobile}>
      <Container className="py-4"><nav aria-label="Mobile navigation" className="mb-4 grid">{links}</nav><JoinButton /></Container>
    </div>
    {!signedIn && <div role="status" aria-live="polite">
      {showLoginPrompt && <Container className="pb-4">
        <p className="rounded-lg border border-line bg-white px-4 py-3 text-sm">
          <Link href="/login" className="font-semibold text-brand underline">Log in</Link> or{" "}
          <Link href="/signin" className="font-semibold text-brand underline">sign up</Link> to view chapter pages.
        </p>
      </Container>}
    </div>}
  </header>;
}
