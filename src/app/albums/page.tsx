import type { Metadata } from "next";
import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { AlbumsView } from "./AlbumsView";

export const metadata: Metadata = { title: "Albums" };

/** The stats are computed in the browser from the loaded export; see AlbumsView. */
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <AlbumsView />
    </Suspense>
  );
}
