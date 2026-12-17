import { filterByHours, TIME_SLOTS, type TimeSlot } from "../timeOfDay";
import type { RankedItem, Scrobble } from "../types";
import { keyOf } from "./rank";

/*
 * Stats for the detail page of one artist or album. Every function takes the
 * plays to look at and returns plain data; undated plays are skipped by
 * everything that needs a time.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** The plays of one artist (name matched case-insensitively). */
export function filterByArtist(scrobbles: Scrobble[], artist: string): Scrobble[] {
  const key = keyOf(artist);
  return scrobbles.filter((s) => keyOf(s.artist) === key);
}

/** The plays of one album of one artist (both matched case-insensitively). */
export function filterByAlbum(scrobbles: Scrobble[], artist: string, album: string): Scrobble[] {
  const key = keyOf(artist, album);
  return scrobbles.filter((s) => s.album !== "" && keyOf(s.artist, s.album) === key);
}

/** The entry with this key in a ranking, or undefined when it isn't in it. */
export function findRank(ranking: RankedItem[], key: string): RankedItem | undefined {
  return ranking.find((item) => item.key === key);
}

export interface YearCount {
  year: number;
  count: number;
}

/** Plays per UTC year for every year from `fromYear` to `toYear`, with 0 for quiet years. */
export function playsByYear(scrobbles: Scrobble[], fromYear: number, toYear: number): YearCount[] {
  const counts = new Map<number, number>();
  for (const { playedAt } of scrobbles) {
    if (!playedAt) continue;
    const year = playedAt.getUTCFullYear();
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }

  const result: YearCount[] = [];
  for (let year = fromYear; year <= toYear; year++) {
    result.push({ year, count: counts.get(year) ?? 0 });
  }
  return result;
}

export interface MonthCount {
  year: number;
  /** 0 = January. */
  month: number;
  count: number;
}

/** The month with the most plays (the earliest one on a tie), or null without dated plays. */
export function bestMonth(scrobbles: Scrobble[]): MonthCount | null {
  const counts = new Map<number, number>();
  for (const { playedAt } of scrobbles) {
    if (!playedAt) continue;
    const index = playedAt.getUTCFullYear() * 12 + playedAt.getUTCMonth();
    counts.set(index, (counts.get(index) ?? 0) + 1);
  }

  let best: MonthCount | null = null;
  for (const [index, count] of [...counts].sort((a, b) => a[0] - b[0])) {
    if (!best || count > best.count) best = { year: Math.floor(index / 12), month: index % 12, count };
  }
  return best;
}

export interface YearRank {
  year: number;
  /** Position in that year's ranking; null when there were no plays that year. */
  rank: number | null;
  count: number;
}

/**
 * The position of one subject (an artist, an album...) in the ranking of each
 * year. `rank` turns a year's plays into a ranking, e.g. `topArtists`.
 */
export function rankPerYear(
  scrobbles: Scrobble[],
  years: number[],
  key: string,
  rank: (plays: Scrobble[]) => RankedItem[],
): YearRank[] {
  const byYear = new Map<number, Scrobble[]>();
  for (const scrobble of scrobbles) {
    const year = scrobble.playedAt?.getUTCFullYear();
    if (year === undefined) continue;
    const plays = byYear.get(year);
    if (plays) plays.push(scrobble);
    else byYear.set(year, [scrobble]);
  }

  return years.map((year) => {
    const entry = findRank(rank(byYear.get(year) ?? []), key);
    return { year, rank: entry?.rank ?? null, count: entry?.count ?? 0 };
  });
}

export interface FirstAndLast {
  first: Scrobble | null;
  last: Scrobble | null;
}

/** The earliest and the latest dated play. */
export function firstAndLastPlay(scrobbles: Scrobble[]): FirstAndLast {
  let first: Scrobble | null = null;
  let last: Scrobble | null = null;
  for (const scrobble of scrobbles) {
    const time = scrobble.playedAt?.getTime();
    if (time === undefined) continue;
    if (!first || time < first.playedAt!.getTime()) first = scrobble;
    if (!last || time > last.playedAt!.getTime()) last = scrobble;
  }
  return { first, last };
}

/** Whole UTC days from `from` to `to` (0 on the same day). */
export function daysBetween(from: Date, to: Date): number {
  return Math.floor(to.getTime() / DAY_MS) - Math.floor(from.getTime() / DAY_MS);
}

export interface DayCount {
  /** Midnight UTC of the day. */
  date: Date;
  count: number;
}

/** UTC day numbers (days since 1970) of the dated plays, with the plays per day. */
function playsPerDay(scrobbles: Scrobble[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const { playedAt } of scrobbles) {
    if (!playedAt) continue;
    const day = Math.floor(playedAt.getTime() / DAY_MS);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return counts;
}

/** The day with the most plays (the earliest one on a tie), or null without dated plays. */
export function busiestDay(scrobbles: Scrobble[]): DayCount | null {
  let best: { day: number; count: number } | null = null;
  for (const [day, count] of [...playsPerDay(scrobbles)].sort((a, b) => a[0] - b[0])) {
    if (!best || count > best.count) best = { day, count };
  }
  return best && { date: new Date(best.day * DAY_MS), count: best.count };
}

export interface Streak {
  days: number;
  /** Midnight UTC of the first and the last day. */
  start: Date;
  end: Date;
}

/** The longest run of consecutive UTC days with at least one play (the earliest one on a tie). */
export function longestStreak(scrobbles: Scrobble[]): Streak | null {
  const days = [...playsPerDay(scrobbles).keys()].sort((a, b) => a - b);
  if (days.length === 0) return null;

  let best = { start: days[0], end: days[0] };
  let current = { start: days[0], end: days[0] };
  for (const day of days.slice(1)) {
    current = day === current.end + 1 ? { start: current.start, end: day } : { start: day, end: day };
    if (current.end - current.start > best.end - best.start) best = current;
  }

  return {
    days: best.end - best.start + 1,
    start: new Date(best.start * DAY_MS),
    end: new Date(best.end * DAY_MS),
  };
}

export interface WeekdayCount {
  /** 0 = Monday ... 6 = Sunday. */
  weekday: number;
  label: string;
  count: number;
}

export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/** Plays per UTC day of the week, Monday first. */
export function countByWeekday(scrobbles: Scrobble[]): WeekdayCount[] {
  const counts = new Array<number>(7).fill(0);
  for (const { playedAt } of scrobbles) {
    if (playedAt) counts[(playedAt.getUTCDay() + 6) % 7] += 1;
  }
  return counts.map((count, weekday) => ({ weekday, label: WEEKDAY_LABELS[weekday], count }));
}

export interface FavouriteSlot {
  slot: TimeSlot;
  count: number;
  /** Part of the dated plays in this slot, 0–1. */
  share: number;
}

/** The part of the day with the most plays, or null without dated plays. */
export function favouriteTimeSlot(scrobbles: Scrobble[]): FavouriteSlot | null {
  const dated = scrobbles.filter((s) => s.playedAt).length;
  if (dated === 0) return null;

  const counted = TIME_SLOTS.map((slot) => ({
    slot,
    count: filterByHours(scrobbles, slot.startHour, slot.endHour).length,
  }));
  const top = counted.reduce((best, entry) => (entry.count > best.count ? entry : best));
  return { ...top, share: top.count / dated };
}

export interface DetailStats {
  /** Position and plays in the all-time ranking. */
  allTime: RankedItem | undefined;
  /** Position and plays in the ranking of the chosen period. */
  inPeriod: RankedItem | undefined;
  /** Part of all plays in the period that went to this subject, 0–1. */
  share: number;
  first: Scrobble | null;
  last: Scrobble | null;
  /** Days from the last play to the newest play in the export; null without dated plays. */
  daysSinceLast: number | null;
  /** Plays per year from the first play to the last year of the export. */
  years: YearCount[];
  bestYear: YearCount | null;
  bestMonth: MonthCount | null;
  /** Position in each year's ranking, for the same years. */
  yearRanks: YearRank[];
  weekdays: WeekdayCount[];
  favouriteSlot: FavouriteSlot | null;
  busiestDay: DayCount | null;
  longestStreak: Streak | null;
}

interface DetailInput {
  /** Every play in the export. */
  all: Scrobble[];
  /** Every play in the chosen period. */
  allInPeriod: Scrobble[];
  /** The plays of this subject, all time. */
  subjectAll: Scrobble[];
  /** The plays of this subject in the chosen period. */
  subjectInPeriod: Scrobble[];
  /** The subject's ranking key, e.g. `keyOf(artist)`. */
  key: string;
  /** Turns plays into the ranking the subject is part of, e.g. `topArtists`. */
  rank: (plays: Scrobble[]) => RankedItem[];
}

/**
 * Everything the stats sections of a detail page show. The timeline (first
 * and last play, years, rank per year) and `allTime` always cover all time;
 * the rest follows the period.
 */
export function detailStats({ all, allInPeriod, subjectAll, subjectInPeriod, key, rank }: DetailInput): DetailStats {
  const { first, last } = firstAndLastPlay(subjectAll);
  const latestInExport = firstAndLastPlay(all).last?.playedAt ?? null;
  const lastYear = latestInExport?.getUTCFullYear();
  const firstYear = first?.playedAt?.getUTCFullYear();

  const years = firstYear !== undefined && lastYear !== undefined ? playsByYear(subjectAll, firstYear, lastYear) : [];
  const bestYear = years.reduce<YearCount | null>((best, y) => (y.count > (best?.count ?? 0) ? y : best), null);

  return {
    allTime: findRank(rank(all), key),
    inPeriod: all === allInPeriod ? undefined : findRank(rank(allInPeriod), key),
    share: allInPeriod.length > 0 ? subjectInPeriod.length / allInPeriod.length : 0,
    first,
    last,
    daysSinceLast: last?.playedAt && latestInExport ? daysBetween(last.playedAt, latestInExport) : null,
    years,
    bestYear,
    bestMonth: bestMonth(subjectAll),
    yearRanks: rankPerYear(all, years.map((y) => y.year), key, rank),
    weekdays: countByWeekday(subjectInPeriod),
    favouriteSlot: favouriteTimeSlot(subjectInPeriod),
    busiestDay: busiestDay(subjectInPeriod),
    longestStreak: longestStreak(subjectInPeriod),
  };
}
