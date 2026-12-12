import { describe, expect, it } from "vitest";
import { questions } from "../../content/quiz";
import { chooseQuestions, quizScore } from "./quiz";

describe("Kuttanad & Tech quiz", () => {
  it("chooses five unique questions and includes all three topics", () => {
    const round = chooseQuestions(questions, () => .5);
    expect(round).toHaveLength(5);
    expect(new Set(round.map(({ id }) => id)).size).toBe(5);
    expect(new Set(round.map(({ topic }) => topic))).toEqual(new Set(["Kuttanad", "Tech", "μLearn"]));
  });

  it("can pick different rounds when the random seed changes", () => {
    expect(chooseQuestions(questions, () => .01)).not.toEqual(chooseQuestions(questions, () => .99));
  });

  it("awards a point of quiz score per matching answer and ignores unknown IDs", () => {
    const round = questions.slice(0, 5);
    const all = Object.fromEntries(round.map(({ id, answer }) => [id, answer]));
    expect(quizScore(round, {})).toBe(0);
    expect(quizScore(round, { [round[0].id]: round[0].answer, [round[1].id]: -1, unknown: 1 })).toBe(1);
    expect(quizScore(round, all)).toBe(5);
  });

  it("marks every Kuttanad trivia question for review", () => {
    expect(questions.filter(({ topic }) => topic === "Kuttanad").every(({ review }) => review === "TODO: verify")).toBe(true);
  });
});
