"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { journey } from "@/content/journey";
import { JoinButton } from "@/components/shared/layout";
import { buttonVariants } from "@/components/ui/button";
import { istDay } from "@/lib/journey/progress";
import { dispatch, loadProgress, useProgress } from "@/lib/journey/store";
import { advanceRace, beatMs, createRace, lanes, result, row, type Side, type Stroke } from "@/lib/journey/race";
import { SnakeBoat } from "./boats";
import { PointsNote } from "./points-note";
import { useReducedMotion } from "./use-reduced-motion";

const copy = journey.race;
const laneNames = [copy.player, ...copy.opponents];
const colours = ["text-kuttanad-boat", "text-kuttanad-brown", "text-kuttanad-paddy", "text-brand"];
const seconds = (time: number) => time.toFixed(2) + "s";
const keySide: Readonly<Record<string, Side>> = { arrowleft: "left", a: "left", arrowright: "right", d: "right" };
type Phase = "idle" | "countdown" | "running" | "paused" | "done";
type Outcome = ReturnType<typeof result> & { relaxed: boolean };

export default function RaceGame() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [relaxed, setRelaxed] = useState(false);
  const [remaining, setRemaining] = useState(3);
  const [feedback, setFeedback] = useState<Stroke>();
  const [outcome, setOutcome] = useState<Outcome>();
  const [shareStatus, setShareStatus] = useState("");
  const [percent, setPercent] = useState(0);
  const { best, sound } = useProgress();
  const reduced = useReducedMotion();
  const race = useRef(createRace("standard"));
  const runPhase = useRef<Phase>("idle");
  const countdownRemaining = useRef(3000);
  const board = useRef<HTMLDivElement>(null);
  const region = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const laneMarkers = useRef<(HTMLDivElement | null)[]>([]);
  const focus = useRef<HTMLHeadingElement>(null);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    loadProgress();
    return () => { void audio.current?.close().catch(() => {}); };
  }, []);
  useEffect(() => {
    if (phase === "countdown" || phase === "running") {
      if (!region.current?.contains(document.activeElement) || phase === "countdown") board.current?.focus();
    } else if (phase === "paused" || phase === "done") focus.current?.focus();
  }, [phase]);

  function changePhase(next: Phase) { runPhase.current = next; setPhase(next); }
  function openAudio() {
    try {
      audio.current ??= new AudioContext();
      void audio.current.resume().catch(() => {});
    } catch { /* Audio support is optional. */ }
  }
  const playTone = useCallback((frequency: number) => {
    const context = audio.current;
    if (!loadProgress().sound || !context || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    gain.gain.setValueAtTime(.1, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .1);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + .11);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }, []);
  const stroke = useCallback((side: Side) => {
    if (runPhase.current !== "running" || document.hidden) return;
    const before = race.current.lastStroke;
    row(race.current, side);
    setFeedback(race.current.feedback);
    if (before !== race.current.lastStroke) playTone(race.current.feedback === "onBeat" ? 420 : 285);
  }, [playTone]);

  useEffect(() => {
    const pause = () => {
      if (runPhase.current === "running" || runPhase.current === "countdown") changePhase("paused");
    };
    const onVisibility = () => { if (document.hidden) pause(); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { pause(); return; }
      const key = event.key.toLowerCase();
      const side = Object.hasOwn(keySide, key) ? keySide[key] : undefined;
      if (side && runPhase.current === "running" && region.current?.contains(document.activeElement) &&
          !(event.target instanceof HTMLElement && event.target.closest("input")) && !event.altKey && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        if (!event.repeat) stroke(side);
      }
    };
    window.addEventListener("blur", pause);
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", pause);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [stroke]);

  useEffect(() => {
    if (phase !== "countdown" && phase !== "running") return;
    let frame = 0;
    let last = 0;
    let lastIndicator = -Infinity;
    const draw = (now: number) => {
      if (runPhase.current !== phase || document.hidden) return;
      const delta = last ? Math.min(100, now - last) : 0;
      last = now;
      if (phase === "countdown") {
        countdownRemaining.current = Math.max(0, countdownRemaining.current - delta);
        setRemaining(Math.ceil(countdownRemaining.current / 1000));
        if (countdownRemaining.current <= 0) { changePhase("running"); return; }
      } else {
        const current = race.current;
        const previousBeat = Math.floor((current.elapsed - beatMs / 2) / beatMs);
        advanceRace(current, delta);
        if (Math.floor((current.elapsed - beatMs / 2) / beatMs) !== previousBeat) playTone(630);
        if (!reduced || now - lastIndicator >= 200 || current.progress >= 1) {
          lanes(current).forEach((distance, index) => {
            const boat = laneMarkers.current[index];
            if (boat) boat.style.transform = `translateX(${distance * 100}%)`;
          });
          if (marker.current) marker.current.style.transform = `translateX(${(current.elapsed % beatMs) / beatMs * 100}%)`;
        }
        if (now - lastIndicator >= (reduced ? 200 : 500)) {
          lastIndicator = now;
          setPercent(Math.floor(current.progress * 100));
        }
        if (current.progress >= 1) {
          const finished = result(current);
          dispatch({ type: "race", day: istDay(), ...finished, mode: current.mode });
          setOutcome({ ...finished, relaxed: current.mode === "relaxed" });
          changePhase("done");
          return;
        }
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [phase, reduced, playTone]);

  function begin() {
    if (sound) openAudio();
    race.current = createRace(relaxed ? "relaxed" : "standard");
    countdownRemaining.current = 3000;
    laneMarkers.current.forEach((lane) => { if (lane) lane.style.removeProperty("transform"); });
    setPercent(0);
    setRemaining(3);
    setShareStatus("");
    setOutcome(undefined);
    setFeedback(undefined);
    changePhase("countdown");
  }
  async function share() {
    if (!outcome) return;
    setShareStatus("");
    const text = `${copy.title} · ${copy.position} ${outcome.position}/4 · ${seconds(outcome.seconds)}`;
    const url = location.origin + "/play";
    try {
      if (navigator.share) {
        try { await navigator.share({ title: copy.title, text, url }); return; }
        catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
      }
      await navigator.clipboard.writeText(text + " " + url);
      setShareStatus(copy.copied);
    } catch { setShareStatus(copy.cannotShare); }
  }

  const active = phase === "countdown" || phase === "running";
  const bestTime = outcome && best[outcome.relaxed ? "relaxed" : "standard"];
  return <section ref={region} data-race aria-label={copy.title} className="space-y-5 rounded-panel border border-line bg-white p-4 sm:p-7">
    <div className="space-y-2"><p className="text-muted">{copy.instructions}</p><p className="text-sm text-muted">{copy.reward}</p><PointsNote /></div>
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      <label className="inline-flex min-h-11 items-center gap-2 font-semibold">
        <input type="checkbox" className="size-4 accent-brand" checked={relaxed} disabled={active || phase === "paused"} onChange={(event) => setRelaxed(event.target.checked)} />{copy.relaxed}
      </label>
      <label className="inline-flex min-h-11 items-center gap-2 font-semibold">
        <input type="checkbox" className="size-4 accent-brand" checked={sound} onChange={(event) => {
          const value = event.target.checked;
          dispatch({ type: "sound", value });
          if (value) openAudio(); else void audio.current?.suspend().catch(() => {});
        }} />{copy.sound}
      </label>
    </div>
    <div ref={board} tabIndex={-1}
      className="race-board relative overflow-hidden rounded-panel border border-kuttanad-backwater p-3"
      onClick={(event) => {
        if (event.detail === 0) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        stroke(event.clientX < bounds.left + bounds.width / 2 ? "left" : "right");
      }}>
      <div aria-hidden="true" className="space-y-1">
        {laneNames.map((name, index) => <div key={name} className="race-lane rounded-lg bg-white/75 px-2 pb-1 pt-2">
          <p className="text-xs font-bold text-ink">{name}</p>
          <div className="race-distance h-8"><div ref={(element) => { laneMarkers.current[index] = element; }} className="w-full">
            <SnakeBoat className={`h-8 w-16 ${colours[index]}`} />
          </div></div>
        </div>)}
      </div>
    </div>
    <p role="status" aria-live="polite" className="font-extrabold">
      {phase === "countdown" ? (remaining > 2 ? copy.ready : remaining > 1 ? copy.set : "1") : phase === "running" ? copy.row : ""}
    </p>
    {phase === "running" && <>
      {(!reduced || !relaxed) && <div aria-hidden="true"><p className="text-sm font-semibold">{copy.beat}</p>
        <div className="beat-track"><span ref={marker} /></div>
      </div>}
      <p className="text-sm text-muted">{copy.progress} · {percent}%</p>
      <p role="status" className="min-h-5 text-sm font-bold text-brand">{feedback ? copy.stroke + " · " + copy[feedback] : ""}</p>
    </>}
    <div className="grid grid-cols-2 gap-2">
      {(["left", "right"] as const).map((side) => <button type="button" key={side} disabled={phase !== "running"}
        className={buttonVariants({ variant: "secondary", className: "px-3" })}
        onClick={() => stroke(side)}>{side === "left" ? copy.left : copy.right}</button>)}
    </div>
    {phase === "idle" && <button type="button" className={buttonVariants()} onClick={begin}>{copy.start}</button>}
    {active && <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={() => changePhase("paused")}>{copy.pause}</button>}
    {phase === "paused" && <div className="space-y-3">
      <h2 ref={focus} tabIndex={-1} className="text-xl font-bold">{copy.paused}</h2>
      <button type="button" className={buttonVariants()} onClick={() => {
        if (sound) openAudio();
        changePhase(countdownRemaining.current > 0 ? "countdown" : "running");
      }}>{copy.resume}</button>
    </div>}
    {phase === "done" && outcome && <div className="space-y-4 rounded-panel bg-[#e2f1e9] p-4">
      <div role="status">
        <h2 ref={focus} tabIndex={-1} className="text-xl font-extrabold">{copy.position} · {outcome.position} / 4</h2>
        <p>{copy.time} · {seconds(outcome.seconds)}</p>
        {bestTime && <p>{outcome.relaxed ? copy.bestRelaxed : copy.best} · {seconds(bestTime)}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={begin}>{copy.retry}</button>
        <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={share}>{copy.share}</button>
        <JoinButton />
      </div>
      <p role="status" className="text-sm">{shareStatus}</p>
    </div>}
  </section>;
}
