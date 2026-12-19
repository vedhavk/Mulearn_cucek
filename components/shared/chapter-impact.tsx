"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, CalendarDays, Layers3, Sparkles, Trophy, UsersRound } from "lucide-react";
import { impactLabels, type ImpactMetric } from "@/content/impact";

const icons = { members: UsersRound, events: CalendarDays, interestGroups: Layers3, karma: Sparkles, rank: Trophy, learners: Activity };
const format = new Intl.NumberFormat("en-IN");

function PaddyLines() {
  return (
    <svg className="impact-paddy" width="198" height="86" viewBox="0 0 198 86" fill="none" aria-hidden="true">
      <path d="M4 72c37-26 103-27 190-20M30 81c46-21 104-23 160-18M101 85c30-11 59-13 91-12" stroke="currentColor" strokeWidth="1.5" opacity=".65" />
      <path d="M111 53c0-12-7-24-17-31 1 10 7 18 17 23m0 8c0-19 7-29 18-35-3 12-9 20-18 26m30 6c0-18-3-25-11-33 0 11 4 18 11 23m0 10c1-15 7-25 16-30-2 9-7 16-16 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="m51 28 5-5 5 5-5 5-5-5Zm16 0 5-5 5 5-5 5-5-5Z" stroke="currentColor" opacity=".65" />
    </svg>
  );
}

export function ChapterImpact({ metrics, hasApiData }: { metrics: ImpactMetric[]; hasApiData: boolean }) {
  const section = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const node = section.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = () => motion.matches || document.documentElement.dataset.journeyReduced === "true";
    if (reduced()) return;

    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((item) => item.isIntersecting)) return;
      observer.disconnect();
      if (reduced()) return;
      const start = performance.now();
      setProgress(0);
      function tick(now: number) {
        const elapsed = reduced() ? 1 : Math.min((now - start) / 1000, 1);
        setProgress(1 - (1 - elapsed) ** 3);
        if (elapsed < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.15 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <section className="chapter-impact rounded-panel p-6 text-paper sm:p-9" ref={section} aria-labelledby="chapter-impact-title">
    <div className="impact-heading">
      <h2 id="chapter-impact-title" className="text-heading font-extrabold">Chapter impact</h2>
      <PaddyLines />
    </div>
    <dl className="impact-metrics">
      {metrics.map(({ key, value }) => {
        const Icon = icons[key];
        const prefix = key === "rank" ? "#" : "";
        const finalValue = value === null ? "Unavailable" : prefix + format.format(value);
        return <div className="impact-metric" key={key}>
          <dt><Icon size={17} aria-hidden="true" />{impactLabels[key]}</dt>
          <dd>
            <div className="impact-value">
              <span className="sr-only">{finalValue}</span>
              <span aria-hidden="true">{value === null ? "—" : prefix + format.format(Math.round(value * progress))}</span>
            </div>
            {key === "learners" && value !== null && <p>Snapshot</p>}
          </dd>
        </div>;
      })}
    </dl>
    <p className="mt-4 text-sm text-paper">
      {hasApiData ? "Updated automatically from μLearn" : "Showing saved campus statistics"}
    </p>
  </section>;
}
