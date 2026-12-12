"use client";
import { Container, SectionHeading } from "@/components/shared/layout";
import { buttonVariants } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <Container className="py-section"><SectionHeading level={1} title="Something went wrong" description="Try loading the page again." /><button className={buttonVariants()} onClick={reset}>Try again</button></Container>;
}
