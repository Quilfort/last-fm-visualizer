import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { ArtistView } from "./ArtistView";

/** The artist comes from the query (`?name=…`), so the page works in a static export. */
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <ArtistView />
    </Suspense>
  );
}
