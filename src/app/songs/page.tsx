import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { SongsView } from "./SongsView";

export const metadata: Metadata = { title: "Songs" };

/** The stats are computed in the browser from the loaded export; see SongsView. */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SongsView />
    </Suspense>
  );
}
