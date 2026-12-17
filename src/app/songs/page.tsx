import type { Metadata } from "next";
import { RankingOverview } from "@/components/dashboard/RankingOverview";
import { PageHeader } from "@/components/layout/PageHeader";
import { parsePage } from "@/lib/pagination";
import { getPeriodData } from "@/lib/scrobbles/pageData";
import { topTracks } from "@/lib/scrobbles/stats/top";
import { artistHref } from "@/lib/url";

export const metadata: Metadata = { title: "Songs" };

export default async function SongsPage({ searchParams }: PageProps<"/songs">) {
  const params = await searchParams;
  const data = await getPeriodData(params);

  return (
    <>
      <PageHeader
        title="Songs"
        description={`Every song you listened to ${data.periodPhrase}, ranked by plays.`}
        periodOptions={data.periodOptions}
        periodValue={data.periodValue}
      />
      <RankingOverview
        ranking={topTracks(data.scrobbles)}
        noun="songs"
        page={parsePage(params.page)}
        basePath="/songs"
        period={data.periodValue}
        hrefFor={(item) => artistHref(item.sublabel ?? "", { period: data.periodValue })}
      />
    </>
  );
}
