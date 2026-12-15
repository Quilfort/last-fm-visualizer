import type { HourBucket, Scrobble } from "../types";

/** Number of plays per hour of the day (UTC). Undated plays are skipped. */
export function countByHour(scrobbles: Scrobble[]): HourBucket[] {
  const counts = new Array<number>(24).fill(0);
  for (const { playedAt } of scrobbles) {
    if (playedAt) counts[playedAt.getUTCHours()] += 1;
  }
  return counts.map((count, hour) => ({ hour, count }));
}
