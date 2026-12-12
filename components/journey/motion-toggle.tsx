"use client";

import { useEffect } from "react";
import { journey } from "@/content/journey";
import { dispatch, loadProgress, useProgress } from "@/lib/journey/store";

export default function MotionToggle() {
  const { reduced } = useProgress();
  useEffect(() => { loadProgress(); }, []);
  return <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
    <input type="checkbox" className="size-4 accent-brand" checked={reduced}
      onChange={(event) => dispatch({ type: "reduced", value: event.target.checked })} />{journey.reduce}
  </label>;
}
