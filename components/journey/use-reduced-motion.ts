"use client";

import { useSyncExternalStore } from "react";
import { useProgress } from "@/lib/journey/store";

const query = "(prefers-reduced-motion: reduce)";
function subscribe(callback: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
export function useReducedMotion() {
  const { reduced } = useProgress();
  const system = useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
  return system || reduced;
}
