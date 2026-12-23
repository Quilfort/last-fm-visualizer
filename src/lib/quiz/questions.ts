import { formatHour, formatMonth } from "../format";
import type { GenreIndex } from "../genres/genres";
import { UNKNOWN } from "../genres/groups";
import { topArtists, topTracks } from "../scrobbles/stats/top";
import type { RankedItem, Scrobble } from "../scrobbles/types";
import { normalizeName } from "./artists";

export type QuestionKind = "year" | "month" | "hour" | "genre" | "song";

/** A question whose answer is an artist. */
export interface Question {
  kind: QuestionKind;
  text: string;
  /** How many places at the top of `ranking` are right. */
  places: number;
  /** Every artist the question is about, most plays first. */
  ranking: RankedItem[];
}

export const ROUND_LENGTH = 10;

/** With fewer plays than this, a year, month, hour or genre says little about a favourite. */
const MIN_PLAYS = 50;
/** Song questions are about the most played songs, so there is a fair chance to know them. */
const SONG_POOL = 100;

/** Makes a question when it is needed, or null when there is too little to ask about. */
type Candidate = () => Question | null;

function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Splits plays into groups; a play with the key null is left out. */
function groupPlays<K>(scrobbles: Scrobble[], keyFor: (scrobble: Scrobble) => K | null): [K, Scrobble[]][] {
  const groups = new Map<K, Scrobble[]>();
  for (const scrobble of scrobbles) {
    const key = keyFor(scrobble);
    if (key === null) continue;
    const group = groups.get(key);
    if (group) group.push(scrobble);
    else groups.set(key, [scrobble]);
  }
  return [...groups];
}

/** One question per group: who is at the top of it? */
function topCandidates<K>(
  groups: [K, Scrobble[]][],
  kind: QuestionKind,
  places: number,
  textFor: (key: K) => string,
): Candidate[] {
  return groups
    .filter(([, plays]) => plays.length >= MIN_PLAYS)
    .map(([key, plays]) => () => {
      const ranking = topArtists(plays);
      return ranking.length > places ? { kind, text: textFor(key), places, ranking } : null;
    });
}

function songCandidates(scrobbles: Scrobble[]): Candidate[] {
  const titles = new Map(topTracks(scrobbles, SONG_POOL).map(({ label }) => [normalizeName(label), label]));
  return [...titles].map(([title, label]) => () => {
    const ranking = topArtists(scrobbles.filter(({ track }) => normalizeName(track) === title));
    const givesAnswerAway = ranking.some((artist) => title.includes(normalizeName(artist.label)));
    return givesAnswerAway ? null : { kind: "song", text: `Who made “${label}”?`, places: ranking.length, ranking };
  });
}

/**
 * A new round of at most ten questions, with the kinds mixed evenly. Pass null for
 * `genreOf` while the genres are not loaded. `random` gives numbers like Math.random.
 */
export function makeRound(
  scrobbles: Scrobble[],
  genreOf: GenreIndex["genreOf"] | null,
  random: () => number,
): Question[] {
  const years = groupPlays(scrobbles, ({ playedAt }) => playedAt && playedAt.getUTCFullYear());
  const months = groupPlays(scrobbles, ({ playedAt }) => playedAt && playedAt.getUTCFullYear() * 12 + playedAt.getUTCMonth());
  const hours = groupPlays(scrobbles, ({ playedAt }) => playedAt && playedAt.getUTCHours());
  const genres = groupPlays(scrobbles, ({ artist }) => {
    const genre = genreOf?.(artist) ?? UNKNOWN;
    return genre === UNKNOWN ? null : genre;
  });

  const kinds = [
    topCandidates(years, "year", 1, (year) => `Which artist did you play most in ${year}?`),
    topCandidates(
      months,
      "month",
      3,
      (month) => `Which artist was in your top 3 of ${formatMonth(Math.floor(month / 12), month % 12)}?`,
    ),
    topCandidates(
      hours,
      "hour",
      5,
      (hour) => `Which artist do you often play between ${formatHour(hour)} and ${formatHour((hour + 1) % 24)} UTC?`,
    ),
    topCandidates(genres, "genre", 5, (genre) => `Which artist is in your ${genre} top 5?`),
    songCandidates(scrobbles),
  ].map((candidates) => shuffled(candidates, random));

  // One of every kind in turn, until the round is full or nothing is left.
  const round: Question[] = [];
  while (round.length < ROUND_LENGTH && kinds.some((candidates) => candidates.length > 0)) {
    for (const candidates of shuffled(kinds, random)) {
      let question: Question | null = null;
      while (!question && candidates.length > 0) question = candidates.pop()!();
      if (question && round.length < ROUND_LENGTH) round.push(question);
    }
  }
  return shuffled(round, random);
}

/** The artists that count as right, ties with the last right place included. */
export function rightAnswers({ ranking, places }: Question): RankedItem[] {
  const last = ranking[Math.min(places, ranking.length) - 1];
  return last ? ranking.filter(({ count }) => count >= last.count) : [];
}

/** Where an artist is in the question's ranking, or null when it is not in it. */
export function placeOf({ ranking }: Question, artist: string): RankedItem | null {
  return ranking.find(({ label }) => normalizeName(label) === normalizeName(artist)) ?? null;
}

export function isRight(question: Question, artist: string): boolean {
  const name = normalizeName(artist);
  return rightAnswers(question).some(({ label }) => normalizeName(label) === name);
}
