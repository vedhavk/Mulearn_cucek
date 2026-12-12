import { kuttanadFacts } from "./kuttanad";

export type Question = {
  id: string;
  topic: "Kuttanad" | "Tech" | "μLearn";
  prompt: string;
  options: readonly string[];
  answer: number;
  explanation: string;
  review?: "TODO: verify";
};
export const questions: readonly Question[] = [
  { id: "farming", topic: "Kuttanad", prompt: "Where are some Kuttanad paddy fields cultivated?", options: ["On snowy peaks", "Below sea level", "On sand dunes", "On cliffs"], answer: 1, explanation: kuttanadFacts.farming.text, review: kuttanadFacts.farming.review },
  { id: "rice", topic: "Kuttanad", prompt: "What nickname is associated with Kuttanad?", options: ["Spice Coast", "Tea Garden of Kerala", "Rice Bowl of Kerala", "City of Lakes"], answer: 2, explanation: kuttanadFacts.rice.text, review: kuttanadFacts.rice.review },
  { id: "punnamada", topic: "Kuttanad", prompt: "Where is the Nehru Trophy Boat Race held?", options: ["Punnamada Lake", "Ashtamudi Lake", "Sasthamkotta Lake", "Pookode Lake"], answer: 0, explanation: kuttanadFacts.race.text, review: kuttanadFacts.race.review },
  { id: "html", topic: "Tech", prompt: "Which language gives a webpage its structure?", options: ["SQL", "CSS", "Git", "HTML"], answer: 3, explanation: "HTML elements give a page structure and meaning." },
  { id: "git", topic: "Tech", prompt: "What does a Git commit record?", options: ["Website traffic", "A snapshot of staged changes", "A server password", "The current network speed"], answer: 1, explanation: "A commit records the staged project snapshot in Git history." },
  { id: "binary", topic: "Tech", prompt: "Which digits are used in binary?", options: ["0 and 1", "1 and 2", "0 through 9", "2 and 8"], answer: 0, explanation: "Binary is base two and has two digits, 0 and 1." },
  { id: "fifo", topic: "Tech", prompt: "Which data structure usually serves the oldest item first?", options: ["Stack", "Set", "Queue", "Tree"], answer: 2, explanation: "A first-in, first-out queue serves items in arrival order." },
  { id: "alt", topic: "Tech", prompt: "What helps a screen reader user understand a meaningful image?", options: ["A larger file", "Descriptive alt text", "A rounded border", "A shorter URL"], answer: 1, explanation: "Alt text conveys the image's purpose or information." },
  { id: "peer", topic: "μLearn", prompt: "What does peer learning involve?", options: ["Blocking feedback", "Working in isolation", "Avoiding practice", "Learning with and from others"], answer: 3, explanation: "Peers can share work, give feedback and practise together." },
  { id: "ig", topic: "μLearn", prompt: "What helps you meet peers interested in the same topic?", options: ["An Interest Group", "A browser bookmark", "A password manager", "An email filter"], answer: 0, explanation: "Interest Groups bring learners together around a shared topic." },
  { id: "join", topic: "μLearn", prompt: "Where do the chapter's Join buttons take you?", options: ["The race results", "The chapter admin page", "app.mulearn.org", "The quiz"], answer: 2, explanation: "Chapter onboarding takes place on the official MuLearn platform at app.mulearn.org." },
  { id: "activity", topic: "μLearn", prompt: "Before submitting a MuLearn task, what should you check?", options: ["The boat colour", "The task instructions", "Your quiz score", "Your Passport stamps"], answer: 1, explanation: "The official instructions tell you what to complete and how to submit it." },
];
