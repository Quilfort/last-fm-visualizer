import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { ArtistView } from "./ArtistView";

/** The artist comes from the query (`?name=…`), so the page works in a static export. */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ArtistView />
    </Suspense>
  );
}
