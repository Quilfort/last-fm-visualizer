import type { GenreIndex } from "../../genres/genres";
import { UNKNOWN, type Genre } from "../../genres/groups";
import { rankByTimeOfDay, type TimeSlotRanking } from "../timeOfDay";
import type { RankedItem, Scrobble } from "../types";
import { firstAndLastPlay } from "./detail";
import { keyOf, rankBy } from "./rank";

/* A play has the genre of its artist. `genreOf` comes from `useGenres()`. */

type GenreOf = GenreIndex["genreOf"];

/** The genres by plays. Unknown is not a genre, so it is left out. */
export function topGenres(scrobbles: Scrobble[], genreOf: GenreOf, limit?: number): RankedItem[] {
  return rankBy(
    scrobbles,
    ({ artist }) => {
      const genre = genreOf(artist);
      return genre === UNKNOWN ? null : { key: genre, label: genre };
    },
    limit,
  );
}

/** The plays of one genre, or of the artists without one. */
export function filterByGenre(scrobbles: Scrobble[], genreOf: GenreOf, genre: Genre): Scrobble[] {
  return scrobbles.filter(({ artist }) => genreOf(artist) === genre);
}

export function countArtists(scrobbles: Scrobble[]): number {
  return new Set(scrobbles.map(({ artist }) => keyOf(artist))).size;
}

export interface GenreYear {
  count: number;
  /** Part of all plays in that year, 0–1. */
  share: number;
  /** Whether this was the #1 genre of the year. */
  top: boolean;
}

export interface GenresPerYear {
  /** Every year from the first to the last dated play. */
  years: number[];
  /** Biggest genre of all time first; `cells` follow `years`. */
  rows: { genre: string; cells: GenreYear[] }[];
}

/** How big every genre was in each year. */
export function genresPerYear(scrobbles: Scrobble[], genreOf: GenreOf): GenresPerYear {
  const { first, last } = firstAndLastPlay(scrobbles);
  if (!first?.playedAt || !last?.playedAt) return { years: [], rows: [] };
  const firstYear = first.playedAt.getUTCFullYear();
  const years = Array.from({ length: last.playedAt.getUTCFullYear() - firstYear + 1 }, (_, i) => firstYear + i);

  const totals = years.map(() => 0);
  const counts = new Map<string, number[]>(topGenres(scrobbles, genreOf).map(({ label }) => [label, years.map(() => 0)]));
  for (const { artist, playedAt } of scrobbles) {
    if (!playedAt) continue;
    const i = playedAt.getUTCFullYear() - firstYear;
    totals[i] += 1;
    const perYear = counts.get(genreOf(artist));
    if (perYear) perYear[i] += 1;
  }

  const genres = [...counts];
  const winners = years.map((_, i) => {
    const most = Math.max(0, ...genres.map(([, perYear]) => perYear[i]));
    return most > 0 ? genres.find(([, perYear]) => perYear[i] === most)?.[0] : undefined;
  });

  return {
    years,
    rows: genres.map(([genre, perYear]) => ({
      genre,
      cells: perYear.map((count, i) => ({
        count,
        share: totals[i] > 0 ? count / totals[i] : 0,
        top: winners[i] === genre,
      })),
    })),
  };
}

/** The top genres of every part of the day. */
export function topGenresByTimeOfDay(scrobbles: Scrobble[], genreOf: GenreOf, limit = 5): TimeSlotRanking[] {
  return rankByTimeOfDay(scrobbles, (inSlot) => topGenres(inSlot, genreOf, limit));
}
