import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { HomeView } from "./HomeView";

/** The stats are computed in the browser from the loaded export; see HomeView. */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HomeView />
    </Suspense>
  );
}
