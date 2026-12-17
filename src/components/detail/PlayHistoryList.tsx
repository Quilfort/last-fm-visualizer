import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import type { Scrobble } from "@/lib/scrobbles/types";

interface PlayHistoryListProps {
  plays: Scrobble[];
  /** Links an album name to its page; leave out to hide the album column. */
  albumHrefFor?: (play: Scrobble) => string;
}

/** Plays with their date and time, newest first. */
export function PlayHistoryList({ plays, albumHrefFor }: PlayHistoryListProps) {
  if (plays.length === 0) {
    return <p className="text-sm text-muted">No plays in this period.</p>;
  }

  return (
    <ol className="flex flex-col divide-y divide-border">
      {plays.map((play, index) => (
        <li key={index} className="grid grid-cols-[9.5rem_1fr] gap-x-4 py-2 text-sm sm:grid-cols-[11rem_1fr]">
          <span className="tabular-nums text-muted font-stretch-[87.5%]">
            {play.playedAt ? `${formatDateTime(play.playedAt)}` : "Unknown date"}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium" title={play.track}>
              {play.track}
            </p>
            {albumHrefFor && play.album && (
              <p className="truncate text-muted" title={play.album}>
                <Link href={albumHrefFor(play)} className="hover:text-accent hover:underline">
                  {play.album}
                </Link>
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
