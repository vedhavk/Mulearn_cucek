import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>{children}</div>;
}
export function Logo() {
  return <span className="chapter-wordmark" aria-hidden="true">
    <Image src="/mulearn-logo.svg" width={105} height={25} alt="" unoptimized className="h-auto w-[105px]" />
    <abbr title="Cochin University College of Engineering Kuttanad">CUCEK</abbr>
  </span>;
}
export function SectionHeading({ title, description, level = 2 }: { title: string; description?: string; level?: 1 | 2 }) {
  const Heading = level === 1 ? "h1" : "h2";
  return <div className="mb-7 max-w-2xl">
    <Heading className="text-heading font-extrabold">{title}</Heading>
    {description && <p className="mt-3 max-w-prose text-muted">{description}</p>}
  </div>;
}
export function JoinButton({ className }: { className?: string }) {
  return <a href={site.onboardingUrl} className={buttonVariants({ className })}>Join MuLearn <ArrowUpRight aria-hidden="true" size={16} /></a>;
}
export function JoinCta() {
  return <section className="chapter-cta rounded-panel px-6 py-10 text-white sm:px-10">
    <h2 className="text-heading font-extrabold">Ready to get involved?</h2>
    <p className="mb-6 mt-3 text-lavender">Get started on the official MuLearn platform.</p>
    <JoinButton className="chapter-hero-join" />
  </section>;
}
export function EmptyState({ title, text }: { title: string; text?: string }) {
  return <div className="rounded-panel border border-dashed border-line px-5 py-8 text-center">
    <CalendarDays aria-hidden="true" className="mx-auto mb-3 text-brand" />
    <p className="font-bold">{title}</p>{text && <p className="mt-1 text-muted">{text}</p>}
  </div>;
}
export function MoreLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return <Link href={href} className={buttonVariants({ variant: "secondary", className })}>{children}<ArrowUpRight aria-hidden="true" size={16} /></Link>;
}
