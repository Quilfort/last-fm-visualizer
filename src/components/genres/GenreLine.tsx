import Link from "next/link";
import type { Genre } from "@/lib/genres/groups";
import { genreHref } from "@/lib/url";

interface GenreLineProps {
  genre: Genre;
  /** The artist's precise genres. */
  labels: string[];
  /** Current period, kept in the link. */
  period: string;
}

/** An artist's main genre, as a link, with the precise genres next to it. */
export function GenreLine({ genre, labels, period }: GenreLineProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <Link href={genreHref(genre, { period })} className="text-accent hover:underline">
        {genre === "Unknown" ? "Unknown genre" : genre}
      </Link>
      {labels.length > 0 && (
        <ul aria-label="Precise genres" className="flex flex-wrap gap-1.5 text-sm font-normal">
          {labels.map((label) => (
            <li key={label} className="bg-surface px-2 py-0.5">
              {label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
