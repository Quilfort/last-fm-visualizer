import { Button } from "@/components/ui/Button";
import { RankedList } from "@/components/ui/RankedList";
import { formatNumber } from "@/lib/format";
import { isRight, placeOf, rightAnswers, type Question } from "@/lib/quiz/questions";
import { ArtistPicker } from "./ArtistPicker";

/** An artist, or null for "I don't know". */
export type Answer = string | null;

interface QuestionCardProps {
  question: Question;
  /** 1-based. */
  number: number;
  total: number;
  names: string[];
  /** Undefined until the question is answered. */
  answer: Answer | undefined;
  onAnswer: (answer: Answer) => void;
  onNext: () => void;
}

/** What counts as right, said before you answer. */
function rule({ kind, places }: Question): string {
  if (kind === "song") return "The artist you played this song by.";
  return places === 1 ? "Only your number 1 is right." : `Anyone in the top ${places} is right.`;
}

/** Where the answer really was, or who it should have been. */
function explain(question: Question, answer: Answer): string {
  const right = rightAnswers(question);
  const place = answer === null ? null : placeOf(question, answer);

  if (question.kind === "song") {
    const made = `You played it by ${right.map(({ label }) => label).join(", ")}.`;
    return answer !== null && !place ? `Not ${answer}. ${made}` : made;
  }
  if (place) {
    const plays = place.count === 1 ? "1 play" : `${formatNumber(place.count)} plays`;
    return `${place.label} is number ${formatNumber(place.rank)} here, with ${plays}.`;
  }
  return answer === null ? "This is how it was." : `You have no plays of ${answer} here.`;
}

/** One question: the field to answer it, and after that the verdict with the real ranking. */
export function QuestionCard({ question, number, total, names, answer, onAnswer, onNext }: QuestionCardProps) {
  const right = typeof answer === "string" && isRight(question, answer);

  return (
    <section>
      <p className="text-sm font-semibold text-muted tabular-nums">
        Question {number} of {total}
      </p>
      <h2 className="mt-1 max-w-[24ch] text-3xl leading-tight font-black tracking-tight break-words font-stretch-[112%] sm:text-4xl">
        {question.text}
      </h2>

      {answer === undefined ? (
        <>
          <p className="mt-2 mb-6 text-muted">{rule(question)}</p>
          <ArtistPicker names={names} onAnswer={onAnswer} onSkip={() => onAnswer(null)} />
        </>
      ) : (
        <div className="mt-6 max-w-xl">
          <div id="verdict">
            <p className={`text-2xl font-extrabold font-stretch-[125%] ${right ? "text-accent" : "text-highlight"}`}>
              {right ? "Right!" : answer === null ? "No answer" : "Not this one"}
            </p>
            <p className="mt-1 mb-6 break-words">{explain(question, answer)}</p>
          </div>
          <RankedList items={question.ranking.slice(0, 5)} />
          {/* The focus moves here, so Enter goes on and a screen reader reads the verdict. */}
          <Button className="mt-8" onClick={onNext} autoFocus aria-describedby="verdict">
            {number === total ? "See your score" : "Next question"}
          </Button>
        </div>
      )}
    </section>
  );
}
