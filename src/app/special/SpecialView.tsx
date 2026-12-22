"use client";

import { DataStatus } from "@/components/data/DataStatus";
import { usePeriodView } from "@/components/data/usePeriodView";
import { ShowSelect } from "@/components/filters/ShowSelect";
import { PageHeader } from "@/components/layout/PageHeader";
import { ConsistencySection } from "@/components/special/ConsistencySection";
import { ForgottenSection } from "@/components/special/ForgottenSection";
import { RecordsSection } from "@/components/special/RecordsSection";
import { TimeOfDaySection } from "@/components/special/TimeOfDaySection";
import { parsePage } from "@/lib/pagination";
import { parseShow, type Show } from "@/lib/url";

function describe(show: Show, periodPhrase: string): string {
  switch (show) {
    case "time":
      return `When you listen, and to what, ${periodPhrase}.`;
    case "consistency":
      return "The artists you keep coming back to, since your first scrobble.";
    case "forgotten":
      return "Artists you played a lot and then left behind.";
    case "records":
      return `Your streaks, milestones and comebacks ${periodPhrase}.`;
  }
}

export function SpecialView() {
  const view = usePeriodView();
  if (!view) return <DataStatus />;
  const { params, all, data } = view;

  const show = parseShow(params.show);
  const page = parsePage(params.page);
  // Consistency and forgotten favourites always cover the whole history.
  const followsPeriod = show === "time" || show === "records";

  return (
    <>
      <PageHeader
        title="Special"
        description={describe(show, data.periodPhrase)}
        filters={<ShowSelect value={show} />}
        periodOptions={followsPeriod ? data.periodOptions : undefined}
        periodValue={data.periodValue}
      />
      {show === "time" && <TimeOfDaySection data={data} />}
      {show === "consistency" && <ConsistencySection all={all} page={page} period={data.periodValue} />}
      {show === "forgotten" && <ForgottenSection all={all} page={page} period={data.periodValue} />}
      {show === "records" && <RecordsSection all={all} data={data} />}
    </>
  );
}
