"use client";

import { DataStatus } from "@/components/data/DataStatus";
import { usePeriodView } from "@/components/data/usePeriodView";
import { RankingOverview } from "@/components/dashboard/RankingOverview";
import { PageHeader } from "@/components/layout/PageHeader";
import { parsePage } from "@/lib/pagination";
import { topAlbums } from "@/lib/scrobbles/stats/top";
import { albumHref } from "@/lib/url";

export function AlbumsView() {
  const view = usePeriodView();
  if (!view) return <DataStatus />;
  const { params, data } = view;

  return (
    <>
      <PageHeader
        title="Albums"
        description={`Every album you listened to ${data.periodPhrase}, ranked by plays.`}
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
