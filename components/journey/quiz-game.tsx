"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { journey } from "@/content/journey";
import { questions } from "@/content/quiz";
import { buttonVariants } from "@/components/ui/button";
import { chooseQuestions, quizScore } from "@/lib/journey/quiz";
import { istDay } from "@/lib/journey/progress";
import { dispatch } from "@/lib/journey/store";
import { PointsNote } from "./points-note";

const copy = journey.quiz;
export default function QuizGame() {
  const [round, setRound] = useState<ReturnType<typeof chooseQuestions>>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number>();
  const [finished, setFinished] = useState(false);
  const nextHeading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const question = round[index];
  const answered = question && answers[question.id] !== undefined;
  const score = quizScore(round, answers);
  useEffect(() => { nextHeading.current?.focus(); }, [index, finished, question]);
  useEffect(() => { if (answered) feedback.current?.focus(); }, [answered]);
  const start = () => { setRound(chooseQuestions(questions)); setAnswers({}); setIndex(0); setSelected(undefined); setFinished(false); };
  const advance = (event: FormEvent) => {
    event.preventDefault();
    if (selected === undefined || !question) return;
    if (!answered) { setAnswers({ ...answers, [question.id]: selected }); return; }
    if (index === round.length - 1) {
      dispatch({ type: "quiz", day: istDay(), correct: score, total: round.length });
      setFinished(true);
    } else { setIndex(index + 1); setSelected(undefined); }
  };

  if (!question) return <div className="space-y-4">
    <p className="text-muted">{copy.reward}</p><PointsNote />
    <button type="button" className={buttonVariants()} onClick={start}>{copy.start}</button>
  </div>;
  if (finished) return <section className="space-y-4 rounded-panel border border-line bg-white p-5">
    <h2 ref={nextHeading} tabIndex={-1} className="text-xl font-bold">{copy.score} · {score} / {round.length}</h2>
    <p role="status" className="sr-only">{copy.score} {score} / {round.length}</p>
    <p className="text-muted">{copy.reward}</p><PointsNote />
    <button type="button" className={buttonVariants()} onClick={start}>{copy.retry}</button>
  </section>;

  return <form onSubmit={advance} className="space-y-4 rounded-panel border border-line bg-white p-4 sm:p-7">
    <p className="text-sm font-extrabold text-brand">{copy.question} {index + 1} {copy.of} {round.length} · {question.topic}</p>
    <h2 id="quiz-prompt" ref={nextHeading} tabIndex={-1} className="text-xl font-extrabold">{question.prompt}</h2>
    <fieldset disabled={answered} className="space-y-2" aria-labelledby="quiz-prompt">
      {question.options.map((option, value) => <label key={option} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line p-3 has-[:checked]:border-brand has-[:checked]:bg-lavender">
        <input type="radio" name="quiz-option" className="size-4 shrink-0 accent-brand" checked={selected === value} onChange={() => setSelected(value)} />
        {option}
      </label>)}
    </fieldset>
    {answered && <div ref={feedback} tabIndex={-1} role="status" className="rounded-lg bg-lavender p-3">
      <p className="font-bold">{selected === question.answer ? copy.correct : copy.incorrect}</p>
      {selected !== question.answer && <p className="font-semibold">{copy.answer} · {question.options[question.answer]}</p>}
      <p>{question.explanation}</p>
    </div>}
    <button className={buttonVariants()} type="submit" disabled={selected === undefined}>
      {answered ? (index === round.length - 1 ? copy.finish : copy.next) : copy.submit}
    </button>
  </form>;
}
