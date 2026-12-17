import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { AlbumView } from "./AlbumView";

/** The album comes from the query (`?artist=…&album=…`), so the page works in a static export. */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AlbumView />
    </Suspense>
  );
}
