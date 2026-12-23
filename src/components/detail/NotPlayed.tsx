import Link from "next/link";
import { DocumentTitle } from "@/components/data/DocumentTitle";
import { buildHref } from "@/lib/url";

interface NotPlayedProps {
  kind: "artist" | "album" | "genre";
  name: string;
  /** Current period, kept in the link to the overview. */
  period: string;
}

const TEXTS = {
  artist: {
    overview: "/artists",
    title: "Artist not found",
    missing: "is not in your plays",
    hint: "This artist does not appear in the loaded export.",
  },
  album: {
    overview: "/albums",
    title: "Album not found",
    missing: "is not in your plays",
    hint: "This album does not appear in the loaded export.",
  },
  genre: {
    overview: "/genres",
    title: "Genre not found",
    missing: "is not one of the genres",
    hint: "The site sorts artists into a fixed list of main genres.",
  },
} as const;

/** Shown on a detail page for an artist, album or genre that does not exist. */
export function NotPlayed({ kind, name, period }: NotPlayedProps) {
  const { overview, title, missing, hint } = TEXTS[kind];
  return (
    <div className="flex flex-col items-start gap-3">
      <DocumentTitle title={title} />
      <h1 className="text-3xl font-black tracking-tight break-words font-stretch-[125%]">
        {name ? `“${name}” ${missing}` : `No ${kind} chosen`}
      </h1>
      <p className="max-w-[70ch] text-muted">
        {hint} Pick one from the list instead.
      </p>
      <Link href={buildHref(overview, { period })} className="font-semibold text-accent hover:underline">
        All {kind}s
      </Link>
    </div>
  );
}
