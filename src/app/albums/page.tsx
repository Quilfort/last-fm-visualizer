import type { Metadata } from "next";
import { RankingOverview } from "@/components/dashboard/RankingOverview";
import { PageHeader } from "@/components/layout/PageHeader";
import { parsePage } from "@/lib/pagination";
import { getPeriodData } from "@/lib/scrobbles/pageData";
import { topAlbums } from "@/lib/scrobbles/stats/top";
import { albumHref } from "@/lib/url";

export const metadata: Metadata = { title: "Albums" };

export default async function AlbumsPage({ searchParams }: PageProps<"/albums">) {
  const params = await searchParams;
  const data = await getPeriodData(params);

  return (
    <>
      <PageHeader
        title="Albums"
        description={`Every album you listened to, ranked by plays · ${data.periodLabel}`}
        periodOptions={data.periodOptions}
        periodValue={data.periodValue}
      />
      <RankingOverview
        ranking={topAlbums(data.scrobbles)}
        noun="albums"
        page={parsePage(params.page)}
        basePath="/albums"
        period={data.periodValue}
        hrefFor={(item) => albumHref(item.sublabel ?? "", item.label, { period: data.periodValue })}
      />
    </>
  );
}
