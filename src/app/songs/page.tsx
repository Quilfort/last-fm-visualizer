import type { Metadata } from "next";
import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { SongsView } from "./SongsView";

export const metadata: Metadata = { title: "Songs" };

/** The stats are computed in the browser from the loaded export; see SongsView. */
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <SongsView />
    </Suspense>
  );
}
