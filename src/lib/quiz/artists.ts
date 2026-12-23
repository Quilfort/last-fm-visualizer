import { keyOf } from "../scrobbles/stats/rank";
import { topArtists } from "../scrobbles/stats/top";
import type { Scrobble } from "../scrobbles/types";

/** A name as people type it: without capitals, accents or extra spaces. */
export function normalizeName(name: string): string {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Every artist once, alphabetically: an order by plays would give answers away. */
export function artistNames(scrobbles: Scrobble[]): string[] {
  return topArtists(scrobbles)
    .map(({ label }) => label)
    .sort((a, b) => a.localeCompare(b));
}

/** How well a name fits, 0 is best; null when the text is not in it. */
function matchLevel(name: string, text: string): number | null {
  if (name === text) return 0;
  if (name.startsWith(text)) return 1;
  if (name.includes(` ${text}`)) return 2;
  return name.includes(text) ? 3 : null;
}

/** The artists to suggest for a text. Keeps the order of `names` within equally good matches. */
export function searchArtists(names: string[], text: string, limit = 8): string[] {
  const wanted = normalizeName(text);
  if (!wanted) return [];

  const levels: string[][] = [[], [], [], []];
  for (const name of names) {
    const level = matchLevel(normalizeName(name), wanted);
    if (level !== null) levels[level].push(name);
  }
  return levels.flat().slice(0, limit);
}

/** The artist with exactly this name, or null when it is not in the list. */
export function findArtist(names: string[], text: string): string | null {
  const wanted = normalizeName(text);
  if (!wanted) return null;
  const matches = names.filter((name) => normalizeName(name) === wanted);
  return matches.find((name) => keyOf(name) === keyOf(text.trim())) ?? matches[0] ?? null;
}
