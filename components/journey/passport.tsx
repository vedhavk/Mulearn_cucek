"use client";

import { useEffect, useRef } from "react";
import { Stamp as StampIcon, X } from "lucide-react";
import { badges, journey, levels, stamps } from "@/content/journey";
import { dispatch, useProgress } from "@/lib/journey/store";
import { levelIndex, type Badge } from "@/lib/journey/progress";
import { JoinButton } from "@/components/shared/layout";
import { buttonVariants } from "@/components/ui/button";
import { PointsNote } from "./points-note";

export default function Passport({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const state = useProgress();
  const index = levelIndex(state.points);
  const level = levels[index];
  const next = levels[index + 1];
  const fill = next ? (state.points - level.min) / (next.min - level.min) : 1;
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);
  return <dialog ref={dialog} onClose={onClose} aria-labelledby="passport-heading" className="passport-panel h-dvh max-h-none w-full max-w-md overflow-y-auto border-l border-line bg-paper p-5 text-ink backdrop:bg-ink/55 sm:p-7">
    <header className="mb-6 flex items-center justify-between gap-3">
      <h2 id="passport-heading" className="text-2xl font-black">{journey.passport}</h2>
      <button type="button" onClick={() => dialog.current?.close()} aria-label={journey.close} className="grid size-11 shrink-0 place-items-center rounded-pill border border-line bg-white"><X aria-hidden="true" size={18} /></button>
    </header>
    <div className="space-y-5">
      <section className="rounded-panel border border-line bg-white p-4">
        <p className="text-sm text-muted">{journey.level}</p>
        <p className="text-2xl font-extrabold">{level.label}</p>
        <p className="mb-2 text-sm font-bold text-brand">{state.points} {journey.points}</p>
        <PointsNote />
        <div role="progressbar" aria-label={journey.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(fill * 100)}
          className="paddy-progress mt-4" style={{ "--paddy-fill": fill } as React.CSSProperties}><span /></div>
        <p className="mt-2 text-sm text-muted">{next ? `${next.min - state.points} VP ${journey.toNext} ${next.label}` : journey.highest}</p>
      </section>
      <section><h3 className="mb-2 font-bold">{journey.stamps}</h3><ul className="grid grid-cols-2 gap-2">
        {stamps.map(({ path, label }) => {
          const collected = state.stamps.includes(path);
          return <li key={path} className={`rounded-xl border p-3 ${collected ? "border-kuttanad-paddy bg-lime" : "border-line bg-white"}`}>
            <StampIcon aria-hidden="true" size={16} /><p className="font-bold">{label}</p>
            <p className="text-xs text-muted">{collected ? journey.collected : journey.uncollected}</p>
          </li>;
        })}
      </ul></section>
      <section><h3 className="mb-2 font-bold">{journey.badges}</h3><ul className="grid gap-2">
        {(Object.entries(badges) as [Badge, (typeof badges)[Badge]][]).map(([id, badge]) => <li key={id} className="rounded-xl border border-line bg-white p-3">
          <p className="text-sm font-bold">{badge.label} <span className="text-xs font-medium text-muted">· {state.badges.includes(id) ? journey.collected : journey.uncollected}</span></p>
          <p className="text-sm text-muted">{badge.description}</p>
        </li>)}
      </ul></section>
      {state.badges.includes("explorer") && <section className="rounded-panel bg-lime p-4">
        <h3 className="mb-3 font-extrabold">{journey.ready}</h3><JoinButton />
      </section>}
      <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={() => { if (window.confirm(journey.confirmReset)) dispatch({ type: "reset" }); }}>{journey.reset}</button>
      <p role="status" className="sr-only">{state.stamps.length} / {stamps.length} {journey.stamps}. {state.points} {journey.points}. {journey.notice}</p>
    </div>
  </dialog>;
}
