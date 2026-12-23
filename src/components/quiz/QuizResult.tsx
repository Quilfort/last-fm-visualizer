import Link from "next/link";
import { Fragment } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ChartTopper } from "@/components/ui/ChartTopper";
import { isRight, rightAnswers, type Question } from "@/lib/quiz/questions";
import { artistHref } from "@/lib/url";
import type { Answer } from "./QuestionCard";

interface QuizResultProps {
  round: Question[];
  answers: Answer[];
  onAgain: () => void;
}

function verdict(share: number): string {
  if (share === 1) return "Nobody knows you better";
  if (share >= 0.7) return "You know your music";
  if (share >= 0.4) return "Not bad at all";
  return "Time to listen again";
}

/** The score, and every question with what you said and what was right. */
export function QuizResult({ round, answers, onAgain }: QuizResultProps) {
  const right = round.map((question, i) => {
    const answer = answers[i];
    return typeof answer === "string" && isRight(question, answer);
  });
  const score = right.filter(Boolean).length;

  return (
    <>
      <ChartTopper
        rank={score}
        caption="Your score"
        name={verdict(score / round.length)}
        band={`${score} of ${round.length} right`}
      />
      <div>
        <Button onClick={onAgain} autoFocus>
          Play again
        </Button>
      </div>
      <Card title="Your answers">
        <ol className="flex max-w-3xl flex-col divide-y divide-border">
          {round.map((question, i) => (
            <li key={question.text} className="py-4 first:pt-0">
              <p className="font-semibold break-words">{question.text}</p>
              <p className="mt-1 text-sm break-words">
                <span className={`font-semibold ${right[i] ? "text-accent" : "text-highlight"}`}>
                  {right[i] ? "Right" : "Wrong"}
                </span>
                <span className="text-muted">
                  {" "}
                  {answers[i] ? `You said ${answers[i]}.` : "You didn’t know."} Right:{" "}
                  {rightAnswers(question).map(({ key, label }, j) => (
                    <Fragment key={key}>
                      {j > 0 && ", "}
                      <Link href={artistHref(label)} className="font-semibold text-foreground hover:text-accent hover:underline">
                        {label}
                      </Link>
                    </Fragment>
                  ))}
                  .
                </span>
              </p>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
