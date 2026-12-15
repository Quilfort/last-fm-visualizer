import { Card } from "@/components/ui/Card";
import { RankedList } from "@/components/ui/RankedList";
import type { RankedItem } from "@/lib/scrobbles/types";

interface TopListCardProps {
  title: string;
  subtitle?: string;
  items: RankedItem[];
}

/** A Card holding a RankedList: top artists, top tracks, top albums... */
export function TopListCard({ title, subtitle, items }: TopListCardProps) {
  return (
    <Card title={title} subtitle={subtitle}>
      <RankedList items={items} />
    </Card>
  );
}
