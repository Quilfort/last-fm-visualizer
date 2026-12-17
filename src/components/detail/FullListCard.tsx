import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { RankedList } from "@/components/ui/RankedList";
import { formatNumber } from "@/lib/format";
import { paginate } from "@/lib/pagination";
import type { RankedItem, Scrobble } from "@/lib/scrobbles/types";
import type { DetailList } from "@/lib/url";
import { PlayHistoryList } from "./PlayHistoryList";

const PAGE_SIZE = 50;

interface FullListCardProps {
  list: DetailList;
  page: number;
  /** Every song, ranked by plays. */
  songs: RankedItem[];
  /** Every play, newest first. */
  history: Scrobble[];
  /** Link to a tab and page of this list, keeping the period. */
  hrefFor: (list: DetailList, page: number) => string;
  /** Links albums in the play history; leave out to hide them. */
  albumHrefFor?: (play: Scrobble) => string;
}

const TABS: { id: DetailList; label: string }[] = [
  { id: "songs", label: "All songs" },
  { id: "history", label: "Play history" },
];

/** Every song, or every play: two tabs, 50 rows per page. Follows the period. */
export function FullListCard({ list, page, songs, history, hrefFor, albumHrefFor }: FullListCardProps) {
  const songsPage = paginate(songs, page, PAGE_SIZE);
  const historyPage = paginate(history, page, PAGE_SIZE);
  const current = list === "songs" ? songsPage : historyPage;

  const first = (current.page - 1) * PAGE_SIZE + 1;
  const last = first + current.items.length - 1;
  const subtitle =
    current.totalItems > 0
      ? `${formatNumber(first)}–${formatNumber(last)} of ${formatNumber(current.totalItems)} ${list === "songs" ? "songs" : "plays"}`
      : undefined;

  const tabs = (
    <nav aria-label="List" className="flex gap-1 rounded-lg bg-track p-1 text-sm">
      {TABS.map((tab) => (
        <Link
          key={tab.id}
          href={hrefFor(tab.id, 1)}
          scroll={false}
          aria-current={tab.id === list ? "page" : undefined}
          className={`rounded-md px-3 py-1 font-medium ${
            tab.id === list ? "bg-surface text-foreground shadow-sm" : "text-muted hover:text-foreground"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <Card title="Full list" subtitle={subtitle} action={tabs}>
      <div className="flex flex-col gap-6">
        {list === "songs" ? (
          <RankedList items={songsPage.items} maxCount={songs[0]?.count} />
        ) : (
          <PlayHistoryList plays={historyPage.items} albumHrefFor={albumHrefFor} />
        )}
        {/* The list is at the bottom of a long page: stay there when paging. */}
        <Pagination
          page={current.page}
          totalPages={current.totalPages}
          hrefFor={(p) => hrefFor(list, p)}
          scroll={false}
        />
      </div>
    </Card>
  );
}
