import { formatDate, formatNumber } from "@/lib/format";
import type { ListeningSummary } from "@/lib/scrobbles/types";

/** The period's totals in one row: figures set narrow, each with a short label under it. */
export function SummaryTiles({ summary }: { summary: ListeningSummary }) {
  const totals = [
    { label: "plays", value: formatNumber(summary.totalScrobbles) },
    { label: "artists", value: formatNumber(summary.uniqueArtists) },
    { label: "tracks", value: formatNumber(summary.uniqueTracks) },
  ];
  const range =
    summary.firstScrobble && summary.lastScrobble
      ? `From ${formatDate(summary.firstScrobble)} to ${formatDate(summary.lastScrobble)}`
      : null;

  return (
    <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        {totals.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-5xl leading-none font-extrabold tabular-nums font-stretch-[62%]">{value}</dd>
          </div>
        ))}
      </dl>
      {range && <p className="pb-0.5 text-sm text-muted">{range}</p>}
    </div>
  );
}
