"use client";

import { useMemo, useState } from "react";
import { DataStatus } from "@/components/data/DataStatus";
import { useGenres } from "@/components/data/GenresProvider";
import { usePeriodView } from "@/components/data/usePeriodView";
import { PageHeader } from "@/components/layout/PageHeader";
import { QuestionCard, type Answer } from "@/components/quiz/QuestionCard";
import { QuizResult } from "@/components/quiz/QuizResult";
import { Button } from "@/components/ui/Button";
import { artistNames } from "@/lib/quiz/artists";
import { makeRound, ROUND_LENGTH, type Question } from "@/lib/quiz/questions";
import type { Scrobble } from "@/lib/scrobbles/types";

export function QuizView() {
  const view = usePeriodView();
  if (!view) return <DataStatus />;

  return (
    <>
      <PageHeader title="Quiz" description="How well do you know your own listening history? Every answer is an artist." />
      <Quiz all={view.all} />
    </>
  );
}

/** The round lives only here: leaving the page ends it. */
function Quiz({ all }: { all: Scrobble[] }) {
  const genres = useGenres();
  const names = useMemo(() => artistNames(all), [all]);
  const [round, setRound] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [current, setCurrent] = useState(0);

  function start() {
    setRound(makeRound(all, genres.status === "ready" ? genres.index.genreOf : null, Math.random));
    setAnswers([]);
    setCurrent(0);
  }

  if (!round) {
    return (
      <div className="max-w-[60ch]">
        <p>
          You get {ROUND_LENGTH} questions about your favourites: per year, per month, per hour of the day, per genre, and
          who made a song. Start typing and pick an artist from the list. You have one try per question.
        </p>
        <Button className="mt-6" onClick={start}>
          Start the quiz
        </Button>
      </div>
    );
  }
  if (round.length === 0) {
    return <p className="text-muted">There are not enough plays in this export to make a quiz.</p>;
  }
  if (current === round.length) return <QuizResult round={round} answers={answers} onAgain={start} />;

  return (
    <QuestionCard
      key={current}
      question={round[current]}
      number={current + 1}
      total={round.length}
      names={names}
      answer={answers[current]}
      onAnswer={(answer) => setAnswers([...answers, answer])}
      onNext={() => setCurrent(current + 1)}
    />
  );
}
