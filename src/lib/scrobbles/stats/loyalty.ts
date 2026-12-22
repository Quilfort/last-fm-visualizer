import { latestPlay } from "../period";
import type { RankedItem, Scrobble } from "../types";
import { daysBetween } from "./detail";
import { keyOf } from "./rank";
import { topArtists } from "./top";

/*
 * Which artists you keep coming back to, and which ones you left behind. Both
 * lists look at the whole export; undated plays only count for `playsRank`.
 */

/** Artists with fewer dated plays than this are left out: too few to call it a habit. */
export const MIN_PLAYS = 100;

/** An artist you have known for a year or less has not had the time to be consistent. */
const MIN_KNOWN_MONTHS = 13;

const FORGOTTEN_AFTER_DAYS = 365;

export interface LoyalArtist extends RankedItem {
  /** Place in the all-time ranking by plays, as on the artist's page. */
  playsRank: number;
  lastPlayed: Date;
}

/** `count` is the share of the known months in which the artist was played, 0–1. */
export interface ConsistentArtist extends LoyalArtist {
  activeMonths: number;
  /** Months from the first play up to and including the last month of the export. */
  knownMonths: number;
}

interface ArtistHistory {
  key: string;
  label: string;
  plays: number;
  /** The UTC months with a play, as `monthIndex`. */
  months: Set<number>;
  last: Date;
}

/** Months since year 0, so two of them can be subtracted. */
function monthIndex(date: Date): number {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

/** The dated history of every artist with enough plays. */
function artistHistories(all: Scrobble[]): ArtistHistory[] {
  const histories = new Map<string, ArtistHistory>();
  for (const { artist, playedAt } of all) {
    if (!playedAt) continue;
    const key = keyOf(artist);
    let history = histories.get(key);
    if (!history) {
      history = { key, label: artist, plays: 0, months: new Set(), last: playedAt };
      histories.set(key, history);
    }
    history.plays += 1;
    history.months.add(monthIndex(playedAt));
    if (playedAt > history.last) history.last = playedAt;
  }
  return [...histories.values()].filter((history) => history.plays >= MIN_PLAYS);
}

function playsRanks(all: Scrobble[]): Map<string, number> {
  return new Map(topArtists(all).map((item) => [item.key, item.rank]));
}

/** Artists by the share of months, since their first play, in which you played them. */
export function consistentArtists(all: Scrobble[]): ConsistentArtist[] {
  const ranks = playsRanks(all);
  const lastMonth = monthIndex(new Date(latestPlay(all)));

  return artistHistories(all)
    .map((history) => {
      const knownMonths = lastMonth - Math.min(...history.months) + 1;
      return { ...history, knownMonths, share: history.months.size / knownMonths };
    })
    .filter((history) => history.knownMonths >= MIN_KNOWN_MONTHS)
    .sort((a, b) => b.share - a.share || b.plays - a.plays || a.label.localeCompare(b.label))
    .map(({ key, label, months, last, knownMonths, share }, index) => ({
      key,
      label,
      rank: index + 1,
      count: share,
      activeMonths: months.size,
      knownMonths,
      playsRank: ranks.get(key)!,
      lastPlayed: last,
    }));
}

/** Artists you played a lot but not in the last year of the export; `count` is the number of dated plays. */
export function forgottenArtists(all: Scrobble[]): LoyalArtist[] {
  const ranks = playsRanks(all);
  const now = new Date(latestPlay(all));

  return artistHistories(all)
    .filter((history) => daysBetween(history.last, now) > FORGOTTEN_AFTER_DAYS)
    .sort((a, b) => b.plays - a.plays || a.label.localeCompare(b.label))
    .map(({ key, label, plays, last }, index) => ({
      key,
      label,
      rank: index + 1,
      count: plays,
      playsRank: ranks.get(key)!,
      lastPlayed: last,
    }));
}
