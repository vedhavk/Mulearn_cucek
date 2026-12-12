import { steps } from "./about";

export const checkpoints = steps;
export const stamps = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
  { path: "/events", label: "Events" },
  { path: "/team", label: "Team" },
  { path: "/contact", label: "Contact" },
  { path: "/play", label: "Play" },
] as const;
export const levels = [
  { label: "Seedling", min: 0 }, { label: "Paddy Sprout", min: 30 },
  { label: "Farmer", min: 80 }, { label: "Rower", min: 150 }, { label: "Captain", min: 250 },
] as const;
export const badges = {
  firstRow: { label: "First Row", description: "Finish a race" },
  rhythm: { label: "Perfect Rhythm", description: "Land eight consecutive strokes on the beat" },
  quiz: { label: "Quiz Whiz", description: "Get every quiz answer right" },
  explorer: { label: "Backwater Explorer", description: "Collect every stamp" },
};
export const rewards = { stamp: 10, event: 5, race: 20, podium: 10, answer: 5, allStamps: 50 };
export const journey = {
  play: "Play",
  points: "Vallam Points (VP)",
  notice: "Just for fun, not real μLearn Karma. Earn that at app.mulearn.org",
  disclaimerPrefix: "Just for fun, not real μLearn Karma. Earn that at",
  passport: "Kuttanad Passport",
  open: "Open Kuttanad Passport",
  close: "Close Passport",
  reduce: "Reduce motion",
  collected: "Collected",
  uncollected: "Uncollected",
  badges: "Badges",
  stamps: "Page stamps",
  level: "Current level",
  progress: "Progress to next level",
  highest: "Highest level reached",
  toNext: "to",
  ready: "You're ready to row",
  reset: "Reset progress",
  confirmReset: "Clear the stamps, records and preferences saved on this device?",
  levelUp: "Level up",
  busy: "Loading the game…",
  playDescription: "Take a seat in a chundan vallam and row to the beat in a short backwater race.",
  quizDescription: "Try five questions about Kuttanad, technology and μLearn.",
  race: {
    title: "Vallam Kali Rush",
    teaser: "Practise rowing in rhythm, or test what you know about Kuttanad and tech.",
    instructions: "Race against three computer crews. Alternate Left and Right arrows or A and D. You can also use the two paddle buttons. Stroke near the middle of the beat for a boost. Turn on sound for an audible beat. Press Escape to pause.",
    start: "Start race", retry: "Race again", pause: "Pause race", resume: "Resume race",
    paused: "Race paused", ready: "Ready", set: "Set", row: "Row!",
    relaxed: "Relaxed mode", sound: "Sound on",
    left: "Row left", right: "Row right",
    beat: "Beat meter", stroke: "Last stroke", onBeat: "On beat",
    offBeat: "Off beat", steady: "Steady stroke", alternate: "Switch sides",
    progress: "Race progress", player: "You", opponents: ["Crew A", "Crew B", "Crew C"],
    position: "Finish position", time: "Finish time", best: "Best time",
    bestRelaxed: "Best relaxed time", share: "Share result", copied: "Result copied.",
    cannotShare: "Sharing is unavailable on this device.",
    reward: "Race rewards count once per day in IST.",
  },
  quiz: {
    title: "Kuttanad & Tech Quiz", start: "Start quiz", retry: "Try another quiz",
    question: "Question", of: "of", submit: "Check answer", next: "Next question", finish: "See results",
    correct: "Correct.", incorrect: "That's not the answer.", answer: "Correct answer",
    score: "Quiz score", reward: "Quiz rewards count once per day in IST.",
    back: "Back to the race",
  },
};
