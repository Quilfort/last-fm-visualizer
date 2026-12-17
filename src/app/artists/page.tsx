import type { Metadata } from "next";
import { RankingOverview } from "@/components/dashboard/RankingOverview";
import { PageHeader } from "@/components/layout/PageHeader";
import { parsePage } from "@/lib/pagination";
import { getPeriodData } from "@/lib/scrobbles/pageData";
import { topArtists } from "@/lib/scrobbles/stats/top";
import { artistHref } from "@/lib/url";

export const metadata: Metadata = { title: "Artists" };

export default async function ArtistsPage({ searchParams }: PageProps<"/artists">) {
  const params = await searchParams;
  const data = await getPeriodData(params);

  return (
    <>
      <PageHeader
        title="Artists"
        description={`Every artist you listened to ${data.periodPhrase}, ranked by plays.`}
        periodOptions={data.periodOptions}
        periodValue={data.periodValue}
      />
      <RankingOverview
        ranking={topArtists(data.scrobbles)}
        noun="artists"
        page={parsePage(params.page)}
        basePath="/artists"
        period={data.periodValue}
        hrefFor={(item) => artistHref(item.label, { period: data.periodValue })}
      />
    </>
  );
}
