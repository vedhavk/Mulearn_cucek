import { describe, expect, it } from "vitest";
import { stamps } from "../../content/journey";
import { decodeProgress, emptyProgress, istDay, levelIndex, reduceProgress } from "./progress";

describe("journey progression", () => {
  it("stamps each page once and gives the completion reward only once", () => {
    const full = stamps.reduce((state, { path }) => reduceProgress(state, { type: "visit", path }), emptyProgress);
    expect(full.points).toBe(110);
    expect(full.badges).toContain("explorer");
    expect(reduceProgress(full, { type: "visit", path: "/" })).toBe(full);
  });

  it("counts each event detail only once", () => {
    const first = reduceProgress(emptyProgress, { type: "event", id: "heat-1" });
    expect(first.points).toBe(5);
    expect(reduceProgress(first, { type: "event", id: "heat-1" })).toBe(first);
    expect(reduceProgress(first, { type: "event", id: "heat-2" }).points).toBe(10);
  });

  it("awards the first finish and podium each IST day while updating records on retries", () => {
    const first = reduceProgress(emptyProgress, { type: "race", day: "2026-06-01", seconds: 29, position: 2, perfect: true, mode: "standard" });
    const retry = reduceProgress(first, { type: "race", day: "2026-06-01", seconds: 28, position: 1, perfect: false, mode: "standard" });
    const tomorrow = reduceProgress(retry, { type: "race", day: "2026-06-02", seconds: 35, position: 4, perfect: false, mode: "relaxed" });
    expect(first.points).toBe(30);
    expect(retry.points).toBe(30);
    expect(tomorrow.points).toBe(50);
    expect(tomorrow.best).toEqual({ standard: 28, relaxed: 35 });
    expect(tomorrow.badges).toEqual(["firstRow", "rhythm"]);
  });

  it("counts only the first quiz each day and awards Quiz Whiz on a later perfect retry", () => {
    const first = reduceProgress(emptyProgress, { type: "quiz", day: "2026-06-01", correct: 3, total: 5 });
    const retry = reduceProgress(first, { type: "quiz", day: "2026-06-01", correct: 5, total: 5 });
    expect(retry.points).toBe(15);
    expect(retry.badges).toContain("quiz");
    expect(reduceProgress(retry, { type: "quiz", day: "2026-06-02", correct: 5, total: 5 }).points).toBe(40);
  });

  it("uses IST for daily resets", () => {
    expect(istDay(new Date("2026-06-01T18:29:59Z"))).toBe("2026-06-01");
    expect(istDay(new Date("2026-06-01T18:30:00Z"))).toBe("2026-06-02");
  });

  it("uses inclusive thresholds at all five levels", () => {
    expect([0, 29, 30, 79, 80, 149, 150, 249, 250, 999].map(levelIndex)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it("resets progress and safely discards unsupported or malformed storage", () => {
    const first = reduceProgress(emptyProgress, { type: "visit", path: "/" });
    expect(reduceProgress(first, { type: "reset" })).toBe(emptyProgress);
    expect(decodeProgress("invalid")).toBe(emptyProgress);
    expect(decodeProgress('{"version":2,"points":999}')).toBe(emptyProgress);
    expect(decodeProgress('{"version":1,"points":-8,"stamps":["/","/","/x"]}')).toMatchObject({ points: 0, stamps: ["/"] });
  });
});
