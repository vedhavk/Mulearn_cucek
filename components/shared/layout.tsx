import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>{children}</div>;
}
export function Logo({ large = false }: { large?: boolean }) {
  return <span aria-hidden="true" className={cn("inline-grid shrink-0 place-items-center rounded-2xl bg-lime font-black leading-none text-ink", large ? "size-20 text-5xl" : "size-10 text-2xl")}>μ</span>;
}
export function SectionHeading({ title, description, level = 2 }: { title: string; description?: string; level?: 1 | 2 }) {
  const Heading = level === 1 ? "h1" : "h2";
  return <div className="mb-7 max-w-2xl">
    <Heading className="text-heading font-extrabold">{title}</Heading>
    {description && <p className="mt-3 max-w-prose text-muted">{description}</p>}
  </div>;
}
export function JoinButton() {
  return <a href={site.onboardingUrl} className={buttonVariants()}>Join MuLearn <ArrowUpRight aria-hidden="true" size={16} /></a>;
}
export function JoinCta() {
  return <section className="rounded-panel bg-ink px-6 py-10 text-white sm:px-10">
    <h2 className="text-heading font-extrabold">Ready to get involved?</h2>
    <p className="mb-6 mt-3 text-lavender">Get started on the official MuLearn platform.</p>
    <JoinButton />
  </section>;
}
export function EmptyState({ title, text }: { title: string; text?: string }) {
  return <div className="rounded-panel border border-dashed border-line px-5 py-8 text-center">
    <CalendarDays aria-hidden="true" className="mx-auto mb-3 text-brand" />
    <p className="font-bold">{title}</p>{text && <p className="mt-1 text-muted">{text}</p>}
  </div>;
}
export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={buttonVariants({ variant: "secondary" })}>{children}<ArrowUpRight aria-hidden="true" size={16} /></Link>;
}
