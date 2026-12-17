"use client";

import { DataStatus } from "@/components/data/DataStatus";
import { usePeriodView } from "@/components/data/usePeriodView";
import { RankingOverview } from "@/components/dashboard/RankingOverview";
import { PageHeader } from "@/components/layout/PageHeader";
import { parsePage } from "@/lib/pagination";
import { topTracks } from "@/lib/scrobbles/stats/top";
import { artistHref } from "@/lib/url";

export function SongsView() {
  const view = usePeriodView();
  if (!view) return <DataStatus />;
  const { params, data } = view;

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
