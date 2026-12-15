import { HourlyChart } from "@/components/charts/HourlyChart";
import { Card } from "@/components/ui/Card";
import type { HourBucket } from "@/lib/scrobbles/types";

export function ListeningByHour({ data }: { data: HourBucket[] }) {
  return (
    <Card title="Listening by hour" subtitle="Plays per hour of the day (UTC)">
      <HourlyChart data={data} />
    </Card>
  );
}
