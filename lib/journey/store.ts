"use client";

import { useSyncExternalStore } from "react";
import { decodeProgress, emptyProgress, reduceProgress, storageKey, type Action } from "./progress";

let snapshot = emptyProgress;
let initialized = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function loadProgress() {
  if (!initialized) {
    initialized = true;
    try { snapshot = decodeProgress(window.localStorage.getItem(storageKey)); } catch { /* Keep an in-memory copy. */ }
    emit();
  }
  return snapshot;
}
export function dispatch(action: Action) {
  const previous = loadProgress();
  snapshot = reduceProgress(previous, action);
  if (previous !== snapshot || action.type === "reset") {
    try {
      if (action.type === "reset") window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch { /* Progress is still available for this open page. */ }
    emit();
  }
  return snapshot;
}
export function useProgress() {
  return useSyncExternalStore(subscribe, () => snapshot, () => emptyProgress);
}
