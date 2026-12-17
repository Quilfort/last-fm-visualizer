import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { HomeView } from "./HomeView";

/** The stats are computed in the browser from the loaded export; see HomeView. */
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <HomeView />
    </Suspense>
  );
}
