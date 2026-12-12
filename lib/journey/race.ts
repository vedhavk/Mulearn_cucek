export const beatMs = 690;
const tolerance = 150;
const baseSpeed = 1 / 40_000;
const durations = { standard: [27_500, 29_500, 31_000], relaxed: [34_000, 36_000, 38_000] } as const;
export type Side = "left" | "right";
export type Mode = keyof typeof durations;
export type Stroke = "onBeat" | "offBeat" | "steady" | "alternate";
export type Race = {
  mode: Mode;
  elapsed: number;
  progress: number;
  lastStroke: number;
  side?: Side;
  streak: number;
  bestStreak: number;
  feedback?: Stroke;
};
export function createRace(mode: Mode): Race {
  return { mode, elapsed: 0, progress: 0, lastStroke: -Infinity, streak: 0, bestStreak: 0 };
}
export function advanceRace(race: Race, delta: number) {
  const activeTime = Math.min(delta, Math.max(0, (1 - race.progress) / baseSpeed));
  race.elapsed += activeTime;
  race.progress = activeTime < delta ? 1 : Math.min(1, race.progress + activeTime * baseSpeed);
}
export function row(race: Race, side: Side) {
  if (race.elapsed - race.lastStroke < 165) return;
  if (race.side === side) { race.feedback = "alternate"; race.streak = 0; return; }
  race.side = side;
  race.lastStroke = race.elapsed;
  const phase = race.elapsed % beatMs;
  const onBeat = Math.abs(phase - beatMs / 2) <= tolerance;
  race.streak = onBeat ? race.streak + 1 : 0;
  race.bestStreak = Math.max(race.bestStreak, race.streak);
  race.feedback = onBeat ? "onBeat" : race.mode === "relaxed" ? "steady" : "offBeat";
  const boost = onBeat ? .009 : race.mode === "relaxed" ? .006 : -.0025;
  race.progress = Math.max(0, Math.min(1, race.progress + boost));
}
export function lanes(race: Race) {
  return [race.progress, ...durations[race.mode].map((duration) => Math.min(1, race.elapsed / duration))];
}
export function result(race: Race) {
  const position = 1 + durations[race.mode].filter((duration) => duration < race.elapsed).length;
  return { position, seconds: race.elapsed / 1000, perfect: race.bestStreak >= 8 };
}
