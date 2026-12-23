import { groupOf } from "./table.ts";

/** The parts of a MusicBrainz artist search result that are used. */
export interface SearchArtist {
  name: string;
  tags?: { name: string; count: number }[];
  aliases?: { name: string }[];
}

/** A name without the differences that don't matter: case and the style of quotes and hyphens. */
export function normalizeName(name: string): string {
  return name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/[‐‑‒–—−]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** The genres among the tags of a search result, which mixes them with tags like "seen live". */
export function genresOfResult(artist: SearchArtist): Record<string, number> {
  const genres: Record<string, number> = {};
  for (const { name, count } of artist.tags ?? []) {
    if (count > 0 && groupOf(name) !== undefined) genres[name.toLowerCase()] = count;
  }
  return genres;
}

/**
 * The search result that is surely the artist with this name, or null. Several
 * artists can share a name; then only one with genres settles it. No answer is
 * better than the genre of somebody else.
 */
export function pickArtist(name: string, results: SearchArtist[]): SearchArtist | null {
  const wanted = normalizeName(name);
  const matches = results.filter((artist) =>
    [artist.name, ...(artist.aliases ?? []).map((alias) => alias.name)].some((n) => normalizeName(n) === wanted),
  );
  if (matches.length <= 1) return matches[0] ?? null;

  const withGenres = matches.filter((artist) => Object.keys(genresOfResult(artist)).length > 0);
  return withGenres.length === 1 ? withGenres[0] : null;
}
