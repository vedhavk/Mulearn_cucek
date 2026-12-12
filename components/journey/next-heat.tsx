import { isUpcoming } from "@/lib/data";
import type { ChapterEvent } from "@/lib/data/types";
import { kuttanad } from "@/content/kuttanad";
import { RaceCountdown } from "./entry";

export function NextHeat({ events }: { events: ChapterEvent[] }) {
  const event = events.find(isUpcoming);
  if (!event) return null;
  return <div className="mb-5 rounded-xl border border-line bg-[#e2f1e9] px-4 py-3 text-ink">
    <div className="min-h-6 font-extrabold"><RaceCountdown startsAt={event.starts_at} /></div>
    <p className="text-sm text-muted"><span className="sr-only">{kuttanad.heats} · </span>{event.title}</p>
  </div>;
}
