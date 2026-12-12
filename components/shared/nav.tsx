"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { gamesEnabled } from "@/lib/journey/flag";
import { site } from "@/content/site";
import { Container, JoinButton, Logo } from "./layout";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const desktop = gamesEnabled ? "lg:flex" : "md:flex";
  const joinDesktop = gamesEnabled ? "lg:block" : "md:block";
  const mobile = gamesEnabled ? "lg:hidden" : "md:hidden";
  useEffect(() => { setOpen(false); }, [path]);
  const links = site.nav.map(({ href, label }) => {
    const active = href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
    return <Link key={href} onClick={() => setOpen(false)} href={href} aria-current={active ? "page" : undefined}
      className={"rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-lavender " + (active ? "text-brand" : "text-muted")}>{label}</Link>;
  });
  return <header className="border-b border-line bg-white" onKeyDown={(event) => {
    if (event.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); }
  }}>
    <Container className="flex min-h-20 items-center justify-between gap-4">
      <Link href="/" className="inline-flex items-center gap-3 font-extrabold"><Logo />{site.name}</Link>
      <nav aria-label="Main navigation" className={"hidden items-center gap-1 " + desktop}>{links}</nav>
      <div className={"hidden " + joinDesktop}><JoinButton /></div>
      <button ref={toggle} type="button" className={"grid size-11 place-items-center rounded-lg border border-line " + mobile}
        aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </Container>
    <div id="mobile-menu" hidden={!open} className={"border-t border-line " + mobile}>
      <Container className="py-4"><nav aria-label="Mobile navigation" className="mb-4 grid">{links}</nav><JoinButton /></Container>
    </div>
  </header>;
}
