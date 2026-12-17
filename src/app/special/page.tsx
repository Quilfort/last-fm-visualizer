import type { Metadata } from "next";
import { ListeningByHour } from "@/components/dashboard/ListeningByHour";
import { TimeOfDayRankings } from "@/components/dashboard/TimeOfDayRankings";
import { PageHeader } from "@/components/layout/PageHeader";
import { getPeriodData } from "@/lib/scrobbles/pageData";
import { countByHour } from "@/lib/scrobbles/stats/byHour";
import { topArtistsByTimeOfDay, topSongsByTimeOfDay } from "@/lib/scrobbles/timeOfDay";
import { artistHref } from "@/lib/url";

export const metadata: Metadata = { title: "Special" };

export default async function SpecialPage({ searchParams }: PageProps<"/special">) {
  const data = await getPeriodData(await searchParams);

  return (
    <>
      <PageHeader
        title="Special"
        description={`When you listen, and to what, ${data.periodPhrase}.`}
        periodOptions={data.periodOptions}
        periodValue={data.periodValue}
      />
      <ListeningByHour data={countByHour(data.scrobbles)} />
      <TimeOfDayRankings
        title="Top artists by time of day"
        subtitle="Morning 06–12, afternoon 12–18, evening 18–24, night 00–06 (UTC)"
        rankings={topArtistsByTimeOfDay(data.scrobbles)}
        hrefFor={(item) => artistHref(item.label, { period: data.periodValue })}
      />
      <TimeOfDayRankings
        title="Top songs by time of day"
        rankings={topSongsByTimeOfDay(data.scrobbles)}
        hrefFor={(item) => artistHref(item.sublabel ?? "", { period: data.periodValue })}
      />
    </>
  );
}
