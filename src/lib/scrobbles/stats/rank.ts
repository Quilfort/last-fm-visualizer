import type { RankedItem, RankSubject, Scrobble } from "../types";

/**
 * The one ranking engine behind every "top X" list.
 *
 * `toSubject` says what a scrobble counts towards (return `null` to skip it).
 * Scrobbles with the same `key` are counted together; the label of the first
 * one seen is shown (scrobbles are newest first, so the latest spelling wins).
 * Without a `limit` the full ranking is returned.
 */
export function rankBy(
  scrobbles: Scrobble[],
  toSubject: (scrobble: Scrobble) => RankSubject | null,
  limit?: number,
): RankedItem[] {
  const counts = new Map<string, RankSubject & { count: number }>();

  for (const scrobble of scrobbles) {
    const subject = toSubject(scrobble);
    if (!subject) continue;

    const entry = counts.get(subject.key);
    if (entry) entry.count += 1;
    else counts.set(subject.key, { ...subject, count: 1 });
  }

  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

/** Case-insensitive grouping key built from one or more names. */
export function keyOf(...parts: string[]): string {
  return parts.map((part) => part.toLowerCase()).join("\u0000");
}
