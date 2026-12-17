import type { Metadata } from "next";
import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { ArtistsView } from "./ArtistsView";

export const metadata: Metadata = { title: "Artists" };

/** The stats are computed in the browser from the loaded export; see ArtistsView. */
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <ArtistsView />
    </Suspense>
  );
}
