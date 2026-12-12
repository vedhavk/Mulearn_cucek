"use client";

import { useEffect } from "react";
import { useReducedMotion } from "./use-reduced-motion";

export default function CourseMotion() {
  const reduce = useReducedMotion();
  useEffect(() => {
    const section = document.getElementById("backwater-course");
    if (!section || reduce) return;
    let frame = 0;
    const rails = Array.from(section.querySelectorAll<SVGPathElement>("[data-river-path]")).map((path) => ({
      path, marker: path.parentElement?.querySelector<SVGGElement>("[data-river-marker]"), length: path.getTotalLength(),
    }));
    const checkpoints = section.querySelectorAll<HTMLElement>("[data-checkpoint]");
    const reveal = new IntersectionObserver((entries) => {
      if (document.hidden) return;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.animate([{ transform: "translateY(12px)" }, { transform: "translateY(0)" }], { duration: 420, easing: "ease-out" });
        reveal.unobserve(target);
      }
    }, { threshold: .18 });
    checkpoints.forEach((checkpoint) => reveal.observe(checkpoint));
    const draw = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      frame = requestAnimationFrame(() => {
        const { top, height } = section.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (innerHeight * .76 - top) / (height + innerHeight * .2)));
        for (const { path, marker, length } of rails) {
          const point = path.getPointAtLength(length * progress);
          marker?.setAttribute("transform", `translate(${point.x} ${point.y})`);
        }
      });
    };
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    document.addEventListener("visibilitychange", draw);
    draw();
    return () => {
      reveal.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
      document.removeEventListener("visibilitychange", draw);
      checkpoints.forEach((checkpoint) => checkpoint.getAnimations().forEach((animation) => animation.cancel()));
      for (const { path, marker } of rails) {
        const point = path.getPointAtLength(0);
        marker?.setAttribute("transform", `translate(${point.x} ${point.y})`);
      }
    };
  }, [reduce]);
  return null;
}
