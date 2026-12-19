import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { DuckIcon } from "@/components/journey/duck-icon";
import { ActivityConstellation } from "@/components/welcome/activity-constellation";
import { getActivityStories } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import "./welcome.css";
import "./activity-constellation.css";

const artwork = "/welcome/kuttanad-learning.webp";

export const revalidate = 300;
export function generateMetadata() {
  return pageMetadata("Welcome to μLearn CUCEK", "Rooted in Kuttanad. Growing together.", "/", artwork);
}

function Paddy() {
  return <svg viewBox="0 0 100 55" className="welcome-paddy" aria-hidden="true">
    <path d="M51 42Q47 22 22 9m28 33q1-25 15-39m-14 39q9-16 32-23M31 22l-14-2m25 12-19-1m30-4 16-11m-12 6L56 9m16 16 17 2" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <path d="M19 44q30 12 62 0M29 50q20 7 43 0" fill="none" stroke="#a590be" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

export default async function WelcomePage() {
  const stories = await getActivityStories();
  return <article className="welcome-page">
    <section className="welcome-hero" aria-labelledby="welcome-tagline">
      <div className="welcome-art">
        <Image src={artwork} alt="The original μLearn CUCEK lettering framed by Kuttanad paddy farmers, coconut palms, students and a duck in the backwaters."
          fill sizes="100vw" priority unoptimized />
      </div>
      <div className="welcome-hero-bottom">
        <h1 id="welcome-tagline">Rooted in Kuttanad. Growing together.</h1>
        <a className="welcome-scroll" href="#our-journey">Our Journey <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
    </section>

    <section className="welcome-journey" id="our-journey" aria-labelledby="welcome-journey-heading">
      <header className="welcome-section-heading">
        <Paddy />
        <h2 id="welcome-journey-heading">Every dot has a story.</h2>
      </header>
      <ActivityConstellation stories={stories} />
    </section>

    <section className="welcome-enter" aria-labelledby="welcome-enter-heading">
      <DuckIcon className="mx-auto mb-4 w-32" />
      <h2 id="welcome-enter-heading">Our journey continues. Be a part of it.</h2>
      <Link href="/login" className="welcome-button">
        Explore μLearn CUCEK <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
    </section>
  </article>;
}
