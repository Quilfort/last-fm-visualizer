import type { Scrobble } from "../types";
import { daysBetween } from "./detail";
import { keyOf } from "./rank";

/*
 * Records of a listening history. Milestones and comebacks are worked out over
 * the whole export; a period only chooses which of them to show.
 */

/** Whether a moment is in the chosen period, see `periodTest`. */
type DateTest = (playedAt: Date | null) => boolean;

type DatedScrobble = Scrobble & { playedAt: Date };

/**
 * The dated plays, oldest first. An export is newest first, so reversing before
 * the (stable) sort keeps plays within the same second in the right order.
 */
function oldestFirst(scrobbles: Scrobble[]): DatedScrobble[] {
  return scrobbles
    .filter((s): s is DatedScrobble => s.playedAt !== null)
    .reverse()
    .sort((a, b) => a.playedAt.getTime() - b.playedAt.getTime());
}

export interface Repeat {
  artist: string;
  track: string;
  count: number;
  /** When the first play of the run started. */
  start: Date;
}

/** The song played most times directly after itself (the earliest run on a tie), or null when none was. */
export function longestRepeat(scrobbles: Scrobble[]): Repeat | null {
  let best: Repeat | null = null;
  let current: Repeat | null = null;
  let currentKey = "";

  for (const { artist, track, playedAt } of oldestFirst(scrobbles)) {
    const key = keyOf(artist, track);
    if (current && key === currentKey) current.count += 1;
    else current = { artist, track, count: 1, start: playedAt };
    currentKey = key;
    if (current.count > (best?.count ?? 1)) best = current;
  }
  return best;
}

export interface Milestone {
  /** 1 for the first play ever, 1000 for the thousandth... */
  number: number;
  play: Scrobble;
}

const FIRST_MILESTONES = [1, 1_000, 5_000, 10_000];
const MILESTONE_STEP = 25_000;

/** The 1st, 1.000th, 5.000th, 10.000th and every 25.000th dated play that fall in the period. */
export function milestones(all: Scrobble[], inPeriod: DateTest): Milestone[] {
  const plays = oldestFirst(all);
  const numbers = FIRST_MILESTONES.filter((number) => number <= plays.length);
  for (let number = MILESTONE_STEP; number <= plays.length; number += MILESTONE_STEP) numbers.push(number);

  return numbers
    .map((number) => ({ number, play: plays[number - 1] }))
    .filter(({ play }) => inPeriod(play.playedAt));
}

export interface Comeback {
  /** Grouping key of the artist. */
  key: string;
  label: string;
  /** Length of the silence in UTC days. */
  days: number;
  /** The last play before the silence and the first one after it. */
  from: Date;
  to: Date;
}

const COMEBACK_MIN_PLAYS = 50;
const COMEBACK_MIN_DAYS = 365;
const COMEBACK_MIN_PLAYS_AFTER = 10;

/**
 * Artists you returned to after a year or more, longest silence first. One visit
 * is not a comeback: it takes 10 plays from the return on. Each artist is listed
 * once, with the longest silence that ended in the period.
 */
export function comebacks(all: Scrobble[], inPeriod: DateTest, limit = 10): Comeback[] {
  const byArtist = new Map<string, DatedScrobble[]>();
  for (const play of oldestFirst(all)) {
    const key = keyOf(play.artist);
    const plays = byArtist.get(key);
    if (plays) plays.push(play);
    else byArtist.set(key, [play]);
  }

  const found: Comeback[] = [];
  for (const [key, plays] of byArtist) {
    if (plays.length < COMEBACK_MIN_PLAYS) continue;

    let longest: Comeback | null = null;
    for (let i = 1; i <= plays.length - COMEBACK_MIN_PLAYS_AFTER; i++) {
      const from = plays[i - 1].playedAt;
      const to = plays[i].playedAt;
      const days = daysBetween(from, to);
      if (days < COMEBACK_MIN_DAYS || days <= (longest?.days ?? 0) || !inPeriod(to)) continue;
      longest = { key, label: plays[plays.length - 1].artist, days, from, to };
    }
    if (longest) found.push(longest);
  }

  return found.sort((a, b) => b.days - a.days || a.label.localeCompare(b.label)).slice(0, limit);
}
