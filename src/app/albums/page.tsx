import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { AlbumsView } from "./AlbumsView";

export const metadata: Metadata = { title: "Albums" };

/** The stats are computed in the browser from the loaded export; see AlbumsView. */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AlbumsView />
    </Suspense>
  );
}
