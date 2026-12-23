/** The main genres, in the order that settles a tie. */
export const GENRE_GROUPS = [
  "Pop",
  "Indie & Alternative",
  "R&B & Soul",
  "Electronic",
  "Hip-hop",
  "Folk",
  "Rock",
  "Metal",
  "Punk",
  "Jazz",
  "Reggae",
  "Blues",
  "Country",
  "Latin & World",
  "Classical",
] as const;

export type GenreGroup = (typeof GENRE_GROUPS)[number];

/** Shown for artists without a genre. */
export const UNKNOWN = "Unknown";

export type Genre = GenreGroup | typeof UNKNOWN;

/** Finds a main genre (or Unknown) by name, ignoring case; null when there is none with that name. */
export function parseGenre(value: string): Genre | null {
  const wanted = value.trim().toLowerCase();
  const genres: Genre[] = [...GENRE_GROUPS, UNKNOWN];
  return genres.find((genre) => genre.toLowerCase() === wanted) ?? null;
}
