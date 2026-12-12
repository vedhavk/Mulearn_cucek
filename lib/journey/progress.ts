import { levels, rewards, stamps } from "../../content/journey";

export type Stamp = typeof stamps[number]["path"];
export type Badge = "firstRow" | "rhythm" | "quiz" | "explorer";
export type Mode = "standard" | "relaxed";
export type Progress = {
  version: 1;
  points: number;
  stamps: Stamp[];
  events: string[];
  badges: Badge[];
  days: Partial<Record<"race" | "quiz", string>>;
  best: Partial<Record<Mode, number>>;
  reduced: boolean;
  sound: boolean;
};
export const emptyProgress: Progress = { version: 1, points: 0, stamps: [], events: [], badges: [], days: {}, best: {}, reduced: false, sound: false };
export const storageKey = "cucek-journey-v1";
export type Action =
  | { type: "visit"; path: Stamp }
  | { type: "event"; id: string }
  | { type: "race"; day: string; position: number; seconds: number; perfect: boolean; mode: Mode }
  | { type: "quiz"; day: string; correct: number; total: number }
  | { type: "reduced" | "sound"; value: boolean }
  | { type: "reset" };

export function levelIndex(points: number) {
  return levels.reduce((index, level, next) => points >= level.min ? next : index, 0);
}
export function istDay(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-");
}
export function reduceProgress(state: Progress, action: Action): Progress {
  const addBadges = (...items: Badge[]) => Array.from(new Set([...state.badges, ...items]));
  switch (action.type) {
    case "reset": return emptyProgress;
    case "reduced": return { ...state, reduced: action.value };
    case "sound": return { ...state, sound: action.value };
    case "visit": {
      if (state.stamps.includes(action.path)) return state;
      const visited = [...state.stamps, action.path];
      const complete = visited.length === stamps.length;
      return { ...state, stamps: visited, points: state.points + rewards.stamp + (complete ? rewards.allStamps : 0), badges: complete ? addBadges("explorer") : state.badges };
    }
    case "event":
      return state.events.includes(action.id) ? state : { ...state, events: [...state.events, action.id], points: state.points + rewards.event };
    case "race": {
      const first = state.days.race !== action.day;
      const record = state.best[action.mode] ?? Infinity;
      return { ...state, best: { ...state.best, [action.mode]: Math.min(record, action.seconds) },
        badges: addBadges("firstRow", ...(action.perfect ? ["rhythm" as const] : [])),
        points: state.points + (first ? rewards.race + (action.position <= 2 ? rewards.podium : 0) : 0),
        days: { ...state.days, race: action.day } };
    }
    case "quiz": {
      const first = state.days.quiz !== action.day;
      const correct = Math.max(0, Math.min(5, action.total, Math.floor(action.correct)));
      return { ...state, badges: correct === 5 && action.total === 5 ? addBadges("quiz") : state.badges,
        points: state.points + (first ? correct * rewards.answer : 0), days: { ...state.days, quiz: action.day } };
    }
  }
}
function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}
export function decodeProgress(raw: string | null): Progress {
  try {
    const value = object(JSON.parse(raw ?? "null"));
    if (value.version !== 1) return emptyProgress;
    const unique = (items: unknown) => Array.isArray(items) ? Array.from(new Set<unknown>(items)) : [];
    const days = object(value.days);
    const best = object(value.best);
    const validDay = (date: unknown) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
    const time = (seconds: unknown) => typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
    return { ...emptyProgress,
      points: typeof value.points === "number" && Number.isSafeInteger(value.points) && value.points >= 0 ? value.points : 0,
      stamps: stamps.map(({ path }) => path).filter((path) => unique(value.stamps).includes(path)),
      events: unique(value.events).filter((id): id is string => typeof id === "string"),
      badges: (["firstRow", "rhythm", "quiz", "explorer"] as const).filter((badge) => unique(value.badges).includes(badge)),
      days: { race: validDay(days.race), quiz: validDay(days.quiz) },
      best: { standard: time(best.standard), relaxed: time(best.relaxed) },
      reduced: value.reduced === true, sound: value.sound === true,
    };
  } catch { return emptyProgress; }
}
