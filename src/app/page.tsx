import { ListeningByHour } from "@/components/dashboard/ListeningByHour";
import { SummaryTiles } from "@/components/dashboard/SummaryTiles";
import { TopListCard } from "@/components/dashboard/TopListCard";
import { PeriodSelect } from "@/components/filters/PeriodSelect";
import { loadScrobbles } from "@/lib/scrobbles/load";
import { filterByPeriod, parsePeriod, periodLabel, periodOptions, periodToValue } from "@/lib/scrobbles/period";
import { countByHour } from "@/lib/scrobbles/stats/byHour";
import { summarize } from "@/lib/scrobbles/stats/summary";
import { topAlbums, topArtists, topTracks } from "@/lib/scrobbles/stats/top";

export default async function DashboardPage({ searchParams }: PageProps<"/">) {
  const period = parsePeriod((await searchParams).period);
  const allScrobbles = await loadScrobbles();
  const scrobbles = filterByPeriod(allScrobbles, period);
  const label = periodLabel(period);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Last.fm Visualizer</h1>
          <p className="text-sm text-muted">What I listen to most · {label}</p>
        </div>
        <PeriodSelect options={periodOptions(allScrobbles)} value={periodToValue(period)} />
      </header>

      <SummaryTiles summary={summarize(scrobbles)} />

      <div className="grid gap-6 lg:grid-cols-3">
        <TopListCard title="Top artists" subtitle={label} items={topArtists(scrobbles)} />
        <TopListCard title="Top tracks" subtitle={label} items={topTracks(scrobbles)} />
        <TopListCard title="Top albums" subtitle={label} items={topAlbums(scrobbles)} />
      </div>

      <ListeningByHour data={countByHour(scrobbles)} />
    </main>
  );
}
