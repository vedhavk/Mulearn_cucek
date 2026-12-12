import type { Question } from "../../content/quiz";

export function chooseQuestions(bank: readonly Question[], random = Math.random) {
  const pick = (pool: readonly Question[]) => pool[Math.floor(random() * pool.length)];
  const categories = ["Kuttanad", "Tech", "μLearn"] as const;
  const chosen = categories.flatMap((topic) => {
    const pool = bank.filter((question) => question.topic === topic);
    return pool.length ? [pick(pool)] : [];
  });
  const rest = bank.filter((question) => !chosen.includes(question));
  while (chosen.length < 5 && rest.length) chosen.push(rest.splice(Math.floor(random() * rest.length), 1)[0]);
  for (let index = chosen.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [chosen[index], chosen[swap]] = [chosen[swap], chosen[index]];
  }
  return chosen;
}
export function quizScore(questions: readonly Question[], answers: Readonly<Record<string, number>>) {
  return questions.reduce((score, question) => score + Number(answers[question.id] === question.answer), 0);
}
