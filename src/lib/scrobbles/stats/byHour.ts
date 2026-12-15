import type { HourBucket, Scrobble } from "../types";

/** Number of plays per hour of the day (UTC). Undated plays are skipped. */
export function countByHour(scrobbles: Scrobble[]): HourBucket[] {
  const counts = new Array<number>(24).fill(0);
  for (const { playedAt } of scrobbles) {
    if (playedAt) counts[playedAt.getUTCHours()] += 1;
  }
  return counts.map((count, hour) => ({ hour, count }));
}

/** The busiest hour, or `null` when there are no dated plays. */
export function peakHour(buckets: HourBucket[]): HourBucket | null {
  const peak = buckets.reduce<HourBucket | null>((best, b) => (!best || b.count > best.count ? b : best), null);
  return peak && peak.count > 0 ? peak : null;
}
