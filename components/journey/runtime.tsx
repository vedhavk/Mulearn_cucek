"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "./use-reduced-motion";
import { journey, levels, stamps } from "@/content/journey";
import { dispatch, loadProgress, useProgress } from "@/lib/journey/store";
import { levelIndex } from "@/lib/journey/progress";
import { SnakeBoat } from "./boats";
import { PointsNote } from "./points-note";

const Passport = dynamic(() => import("./passport"), { ssr: false });
const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export default function JourneyRuntime() {
  const pathname = usePathname();
  const state = useProgress();
  const reduce = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [celebration, celebrate] = useState<{ index: number; id: number } | null>(null);
  const [fleet, setFleet] = useState(0);
  const previous = useRef<string | null>(null);
  const priorLevel = useRef<number | null>(null);
  const passport = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      root.dataset.journeyHidden = String(document.hidden);
      for (const target of document.querySelectorAll("#content, [data-page-ripple], [data-checkpoint]")) {
        for (const effect of target.getAnimations()) {
          if (document.hidden && effect.playState === "running") effect.pause();
          else if (!document.hidden && effect.playState === "paused") effect.play();
        }
      }
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => { document.removeEventListener("visibilitychange", update); delete root.dataset.journeyHidden; };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.journeyReduced = String(reduce);
    return () => { delete document.documentElement.dataset.journeyReduced; };
  }, [reduce]);

  useEffect(() => {
    const initial = loadProgress();
    if (priorLevel.current === null) priorLevel.current = levelIndex(initial.points);
    if (previous.current !== pathname && previous.current !== null && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches && !initial.reduced) {
      document.getElementById("content")?.animate([{ opacity: 0.8 }, { opacity: 1 }], { duration: 260 });
      const ring = document.querySelector("[data-page-ripple]");
      ring?.animate([{ transform: "scale(.07)", opacity: .3 }, { transform: "scale(1)", opacity: 0 }], { duration: 540 });
    }
    previous.current = pathname;
    // Keep the original Passport key so saved Home stamps still count.
    const stamp = stamps.find(({ path }) =>
      path === "/" ? pathname === "/home" : pathname === path || (path === "/play" && pathname === "/play/quiz")
    );
    if (stamp) dispatch({ type: "visit", path: stamp.path });
    const event = pathname.match(/^\/events\/([^/]+)$/)?.[1];
    const creditEvent = () => {
      if (event && document.querySelector("[data-journey-event]")?.getAttribute("data-journey-event") === event) dispatch({ type: "event", id: event });
    };
    creditEvent();
    const main = document.getElementById("content");
    if (!event || !main || main.querySelector("[data-journey-event]")?.getAttribute("data-journey-event") === event) return;
    const observer = new MutationObserver(() => {
      creditEvent();
      if (main.querySelector("[data-journey-event]")?.getAttribute("data-journey-event") === event) observer.disconnect();
    });
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const index = levelIndex(loadProgress().points);
    if (priorLevel.current !== null && index > priorLevel.current) celebrate({ index, id: Date.now() });
    if (index < (priorLevel.current ?? 0)) celebrate(null);
    priorLevel.current = index;
  }, [state.points]);
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => celebrate(null), 4200);
    return () => window.clearTimeout(timer);
  }, [celebration]);

  useEffect(() => {
    if (reduce) return;
    let keys: string[] = [];
    let timer = 0;
    const onKey = (event: KeyboardEvent) => {
      if (document.hidden || event.repeat || (event.target instanceof HTMLElement && event.target.closest("input,textarea,select,[contenteditable],[data-race]"))) return;
      keys = [...keys.slice(-9), event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (keys.length === konami.length && keys.every((key, index) => key === konami[index])) {
        setFleet(Date.now());
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setFleet(0), 4400);
        keys = [];
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); window.clearTimeout(timer); };
  }, [reduce]);
  useEffect(() => {
    if (reduce) return;
    let frame = 0;
    let ripple: Animation | undefined;
    let bob: Animation | undefined;
    let lastRipple = 0;
    const clear = () => {
      cancelAnimationFrame(frame);
      ripple?.cancel();
      bob?.cancel();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || document.hidden || !matchMedia("(hover: hover) and (pointer: fine)").matches || !(event.target instanceof Element)) return;
      const scene = event.target.closest<HTMLElement>("[data-scene]");
      if (!scene) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = scene.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        scene.style.setProperty("--parallax-x", (x - .5) * 14 + "px");
        scene.style.setProperty("--parallax-y", (y - .5) * 9 + "px");
        if (y > .67 && performance.now() - lastRipple > 230) {
          lastRipple = performance.now();
          const position = scene.querySelector("[data-ripple-position]");
          const matrix = scene.querySelector("svg")?.getScreenCTM();
          if (!matrix) return;
          const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
          position?.setAttribute("transform", `translate(${point.x} ${point.y})`);
          ripple?.cancel();
          ripple = scene.querySelector("[data-ripple-shape]")?.animate([{ transform: "scale(.35)", opacity: .85 }, { transform: "scale(1.7)", opacity: 0 }], 620);
        }
      });
    };
    const onOut = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const scene = event.target.closest<HTMLElement>("[data-scene]");
      if (!scene || (event.relatedTarget instanceof Node && scene.contains(event.relatedTarget))) return;
      cancelAnimationFrame(frame);
      scene.style.removeProperty("--parallax-x");
      scene.style.removeProperty("--parallax-y");
    };
    const onClick = (event: MouseEvent) => {
      if (document.hidden || !(event.target instanceof Element)) return;
      const scene = event.target.closest("[data-houseboat]")?.closest("[data-scene]");
      if (!scene) return;
      bob?.cancel();
      bob = scene.querySelector("[data-houseboat-art]")?.animate([{ transform: "translateY(0) rotate(0)" }, { transform: "translateY(-6px) rotate(-3deg)" }, { transform: "translateY(0) rotate(0)" }], 650);
      scene.querySelector("[data-ripple-position]")?.setAttribute("transform", "translate(938 363)");
      ripple?.cancel();
      ripple = scene.querySelector("[data-ripple-shape]")?.animate([{ transform: "scale(.5)", opacity: .9 }, { transform: "scale(2.5)", opacity: 0 }], 650);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", clear);
    return () => {
      clear();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [reduce]);

  if (pathname.startsWith("/admin")) return null;
  return <>
    <div data-page-ripple aria-hidden="true" className="journey-page-ripple" />
    <button ref={passport} type="button" onClick={() => setOpened(true)} aria-label={journey.open}
      className="passport-launch fixed z-30 grid size-12 place-items-center rounded-pill border-2 border-white bg-brand text-white shadow-lg">
      <SnakeBoat className="w-8" />
    </button>
    {opened && <Passport onClose={() => { setOpened(false); passport.current?.focus(); }} />}
    <div role="status" aria-live="polite" className="sr-only">{state.points} {journey.points}. {journey.notice}</div>
    <div role="status" aria-live="polite" className="journey-toast">{celebration && <div className="rounded-panel border border-line bg-white p-4 shadow-lg">
      <p className="font-bold">{journey.levelUp} · {levels[celebration.index].label}</p><PointsNote />
    </div>}</div>
    {celebration && !reduce && <div key={celebration.id} className="journey-confetti" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => <i key={index} className="confetti-piece" style={{ "--piece": index } as React.CSSProperties} />)}
    </div>}
    {fleet > 0 && !reduce && <div key={fleet} className="journey-fleet" aria-hidden="true">
      {[0, 1, 2].map((row) => <SnakeBoat key={row} className="fleet-boat color-boat" />)}
    </div>}
  </>;
}
