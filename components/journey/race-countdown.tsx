"use client";

import { useEffect, useState } from "react";
import { kuttanad } from "@/content/kuttanad";

export default function RaceCountdown({ startsAt }: { startsAt: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => { if (!document.hidden) setNow(Date.now()); };
    update();
    const timer = window.setInterval(update, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
  }, []);
  if (now === null) return null;
  if (Date.parse(startsAt) <= now) return <p>{kuttanad.underway}</p>;
  const minutes = Math.ceil((Date.parse(startsAt) - now) / 60_000);
  const { day, hour, minute } = kuttanad.unit;
  const remaining = `${Math.floor(minutes / 1440)}${day} ${Math.floor(minutes / 60) % 24}${hour} ${minutes % 60}${minute}`;
  return <p>{kuttanad.countdown} {remaining}</p>;
}
