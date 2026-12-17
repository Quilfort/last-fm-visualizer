import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { ArtistsView } from "./ArtistsView";

export const metadata: Metadata = { title: "Artists" };

/** The stats are computed in the browser from the loaded export; see ArtistsView. */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ArtistsView />
    </Suspense>
  );
}
