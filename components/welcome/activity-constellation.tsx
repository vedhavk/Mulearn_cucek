"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import type { ActivityStory } from "@/content/activities";
import { DuckIcon } from "@/components/journey/duck-icon";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });
const groupSize = 6;

function Ripples() {
  return <svg className="memory-water" viewBox="0 0 180 72" fill="none" aria-hidden="true">
    <ellipse cx="90" cy="36" rx="87" ry="30" /><ellipse cx="90" cy="36" rx="66" ry="21" /><ellipse cx="90" cy="36" rx="45" ry="12" />
  </svg>;
}

export function ActivityConstellation({ stories }: { stories: ActivityStory[] }) {
  const [active, setActive] = useState<ActivityStory | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!active || !dialog.current) return;
    dialog.current.showModal();
    heading.current?.focus({ preventScroll: true });
  }, [active]);

  function openStory(event: MouseEvent<HTMLButtonElement>, story: ActivityStory) {
    trigger.current = event.currentTarget;
    const dot = event.currentTarget.querySelector(".memory-dot")?.getBoundingClientRect();
    if (dot) {
      dialog.current?.style.setProperty("--story-x", `${dot.left + dot.width / 2}px`);
      dialog.current?.style.setProperty("--story-y", `${dot.top + dot.height / 2}px`);
    }
    setActive(story);
  }

  const chunks = Array.from({ length: Math.max(1, Math.ceil(stories.length / groupSize)) },
    (_, index) => stories.slice(index * groupSize, (index + 1) * groupSize));

  return <>
    <div className="memory-constellation">
      {chunks.map((items, group) => <div className={`memory-canvas${items.length ? "" : " memory-canvas-empty"}`} key={group}>
        <Ripples />
        <span className="memory-diamonds" aria-hidden="true"><i /><i /><i /></span>
        <DuckIcon className="memory-duck" />
        {items.map((story, slot) => <button key={story.slug} type="button" className="memory-node"
          style={{ "--slot": slot } as CSSProperties} aria-haspopup="dialog" onClick={(event) => openStory(event, story)}>
          <span className="memory-dot" aria-hidden="true" />
          <span className="memory-label">{story.heading}</span>
        </button>)}
        {items.length === 0 && <p className="memory-empty">Verified activity stories will appear here.</p>}
      </div>)}
    </div>
    <dialog className="memory-story welcome-page" aria-labelledby="memory-story-title" ref={dialog}
      onClose={() => { setActive(null); trigger.current?.focus({ preventScroll: true }); }}>
      {active && <article className="memory-story-content">
        <button type="button" className="memory-back" onClick={() => dialog.current?.close()}>
          <ArrowLeft size={18} aria-hidden="true" /> Back to the map
        </button>
        <header className="memory-story-heading">
          <p>
            {active.dateLabel && <>{active.dateLabel} </>}
            {active.endDate ? (
              <time dateTime={active.date}>{dateFormat.formatRange(new Date(active.date), new Date(active.endDate))}</time>
            ) : <time dateTime={active.date}>{dateFormat.format(new Date(active.date))}</time>}
            {active.venue && <> · {active.venue}</>}
          </p>
          <h2 id="memory-story-title" ref={heading} tabIndex={-1}>{active.title}</h2>
        </header>
        {active.description && <p className="memory-story-description">{active.description}</p>}
        {!!active.achievements?.length && <section className="memory-achievements">
          <h3>Achievements</h3><ul>{active.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>
        </section>}
        {active.photos.map(({ src, alt }) => <figure className="memory-story-photo" key={src}>
          <Image src={src} alt={alt} width={1100} height={750} sizes="(max-width: 900px) 95vw, 860px" unoptimized={src.startsWith("https://mulearn.org/")} />
        </figure>)}
        {active.media?.map((item, index) => <figure className="memory-story-photo" key={`${item.src}-${index}`}>
          {item.kind === "image" ? (
            <Image src={item.src} alt={item.alt} width={item.width ?? 1100} height={item.height ?? 750} sizes="(max-width: 900px) 95vw, 860px" unoptimized />
          ) : (
            <video src={item.src} poster={item.poster} controls playsInline preload="none" aria-label={item.alt || `Video ${index + 1}: ${active.title}`} />
          )}
        </figure>)}
        {!!active.sources?.length && <ul className="memory-source-links" aria-label="Story sources">
          {active.sources.map(({ label, href }) => <li key={href}><a href={href}>{label}</a></li>)}
        </ul>}
      </article>}
    </dialog>
  </>;
}
