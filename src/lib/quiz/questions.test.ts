import { describe, expect, it } from "vitest";
import type { Genre } from "../genres/groups";
import { at, newestFirst, scrobble } from "../scrobbles/testing";
import type { Scrobble } from "../scrobbles/types";
import { isRight, makeRound, rightAnswers, type Question } from "./questions";

/** Always the same "random" numbers. */
function seeded(seed = 1) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const ARTISTS = ["A", "B", "C", "D", "E", "F", "G"];
/** A plays most, then B…; all in one hour of one month. */
const ranked = (playedAt: string, most = 20): Scrobble[] =>
  ARTISTS.flatMap((artist, i) => at(artist, playedAt, most - i));
const ofKind = (questions: Question[], kind: Question["kind"]) => questions.filter((q) => q.kind === kind);

describe("makeRound", () => {
  const plays = newestFirst(ranked("2024-03-05T17:59:59Z"), ranked("2023-07-05T08:00:00Z"));
  const hipHop = (): Genre => "Hip-hop";

  it("asks about years, months, hours, genres and songs, each question once", () => {
    const round = makeRound(plays, hipHop, seeded());
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.text)).size).toBe(10);
    expect(new Set(round.map((q) => q.kind))).toEqual(new Set(["year", "month", "hour", "genre", "song"]));
    expect(ofKind(round, "year").map((q) => q.text).sort()).toEqual([
      "Which artist did you play most in 2023?",
      "Which artist did you play most in 2024?",
    ]);
    expect(ofKind(round, "hour").map((q) => q.text).sort()).toEqual([
      "Which artist do you often play between 08:00 and 09:00 UTC?",
      "Which artist do you often play between 17:00 and 18:00 UTC?",
    ]);
  });

  it("leaves genres out while they are not known", () => {
    expect(ofKind(makeRound(plays, null, seeded()), "genre")).toEqual([]);
    expect(ofKind(makeRound(plays, () => "Unknown", seeded()), "genre")).toEqual([]);
  });

  it("skips a time with fewer than 50 plays, and undated plays", () => {
    const few = at("A", "2020-01-01T10:00:00Z", 49);
    const round = makeRound([...few, ...at("B", null, 100)], null, seeded());
    expect(round.filter((q) => q.kind !== "song")).toEqual([]);
  });

  it("skips a top 5 when there are no more than 5 artists", () => {
    const five = ARTISTS.slice(0, 5).flatMap((artist) => at(artist, "2024-03-05T17:00:00Z", 20));
    expect(ofKind(makeRound(five, null, seeded()), "hour")).toEqual([]);
  });

  it("skips songs that name their artist, and gives no questions without plays", () => {
    expect(makeRound([scrobble("Gorillaz", "Gorillaz Theme")], null, seeded())).toEqual([]);
    expect(makeRound([], hipHop, seeded())).toEqual([]);
  });
});

describe("isRight", () => {
  const [year] = ofKind(makeRound(ranked("2024-03-05T17:00:00Z"), null, seeded()), "year");
  const [hour] = ofKind(makeRound(ranked("2024-03-05T17:00:00Z"), null, seeded()), "hour");

  it("wants the number 1 for a year and anyone in the top 5 for an hour", () => {
    expect(isRight(year, "A")).toBe(true);
    expect(isRight(year, "B")).toBe(false);
    expect(isRight(hour, "E")).toBe(true);
    expect(isRight(hour, "F")).toBe(false);
    expect(isRight(hour, "Z")).toBe(false);
    expect(rightAnswers(hour).map((a) => a.label)).toEqual(["A", "B", "C", "D", "E"]);
  });

  it("accepts everyone who ties with the last right place", () => {
    const tied = ["Á", "B"].flatMap((artist) => at(artist, "2024-03-05T17:00:00Z", 30));
    const [question] = ofKind(makeRound(tied, null, seeded()), "year");
    expect(isRight(question, "a")).toBe(true);
    expect(isRight(question, "B")).toBe(true);
  });

  it("accepts every artist you played a song title by", () => {
    const [question] = makeRound([scrobble("Nena", "Hurt"), scrobble("Johnny Cash", "hurt")], null, seeded());
    expect(question.text).toMatch(/hurt/i);
    expect(isRight(question, "Nena")).toBe(true);
    expect(isRight(question, "Johnny Cash")).toBe(true);
  });
});
