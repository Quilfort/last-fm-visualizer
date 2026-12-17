import type { Period, PeriodOption, Scrobble } from "./types";

const ALL: Period = { kind: "all" };
const DAY_MS = 24 * 60 * 60 * 1000;

/** Turns a `?period=` value into a Period; anything unknown means all time. */
export function parsePeriod(value: string | string[] | undefined): Period {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "last12") return { kind: "last12" };
  if (raw && /^\d{4}$/.test(raw)) return { kind: "year", year: Number(raw) };
  return ALL;
}

export function periodToValue(period: Period): string {
  switch (period.kind) {
    case "all":
      return "all";
    case "last12":
      return "last12";
    case "year":
      return String(period.year);
  }
}

/** The period as words that finish a sentence: "since your first scrobble", "in the last 12 months", "in 2024". */
export function periodPhrase(period: Period): string {
  switch (period.kind) {
    case "all":
      return "since your first scrobble";
    case "last12":
      return "in the last 12 months";
    case "year":
      return `in ${period.year}`;
  }
}

export function periodLabel(period: Period): string {
  switch (period.kind) {
    case "all":
      return "All time";
    case "last12":
      return "Last 12 months";
    case "year":
      return String(period.year);
  }
}

/** The newest real play time, used as "now" so an older export still makes sense. */
export function latestPlay(scrobbles: Scrobble[]): number {
  let latest = 0;
  for (const { playedAt } of scrobbles) {
    if (playedAt && playedAt.getTime() > latest) latest = playedAt.getTime();
  }
  return latest;
}

/**
 * Keeps the scrobbles inside the period. All time keeps everything, including
 * undated plays; the other periods only keep plays with a real timestamp.
 */
export function filterByPeriod(scrobbles: Scrobble[], period: Period): Scrobble[] {
  switch (period.kind) {
    case "all":
      return scrobbles;
    case "last12": {
      const end = latestPlay(scrobbles);
      const start = end - 365 * DAY_MS;
      return scrobbles.filter((s) => s.playedAt !== null && s.playedAt.getTime() > start);
    }
    case "year":
      return scrobbles.filter((s) => s.playedAt?.getUTCFullYear() === period.year);
  }
}

/** Years that contain at least one play, newest first. */
export function availableYears(scrobbles: Scrobble[]): number[] {
  const years = new Set<number>();
  for (const { playedAt } of scrobbles) {
    if (playedAt) years.add(playedAt.getUTCFullYear());
  }
  return [...years].sort((a, b) => b - a);
}

/** The choices shown in the period filter. */
export function periodOptions(scrobbles: Scrobble[]): PeriodOption[] {
  const periods: Period[] = [
    ALL,
    { kind: "last12" },
    ...availableYears(scrobbles).map((year): Period => ({ kind: "year", year })),
  ];
  return periods.map((p) => ({ value: periodToValue(p), label: periodLabel(p) }));
}
