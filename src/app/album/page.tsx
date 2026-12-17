import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { AlbumView } from "./AlbumView";

/** The album comes from the query (`?artist=…&album=…`), so the page works in a static export. */
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <AlbumView />
    </Suspense>
  );
}
