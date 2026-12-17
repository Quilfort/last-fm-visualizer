import { Card } from "@/components/ui/Card";
import { RankedList } from "@/components/ui/RankedList";
import { ViewAllLink } from "@/components/ui/ViewAllLink";
import type { RankedItem } from "@/lib/scrobbles/types";

interface TopListCardProps {
  title: string;
  subtitle?: string;
  items: RankedItem[];
  /** Link to the full overview, shown as "View all" in the header. */
  viewAllHref?: string;
  /** Makes each label a link, e.g. to the artist's page. */
  hrefFor?: (item: RankedItem) => string;
}

/** A Card holding a RankedList: top artists, top songs, top albums... */
export function TopListCard({ title, subtitle, items, viewAllHref, hrefFor }: TopListCardProps) {
  return (
    <Card title={title} subtitle={subtitle} action={viewAllHref && <ViewAllLink href={viewAllHref} />}>
      <RankedList items={items} hrefFor={hrefFor} />
    </Card>
  );
}
