import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { GenreView } from "./GenreView";

/** The genre comes from the query (`?name=…`), like the artist on the artist page. */
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <GenreView />
    </Suspense>
  );
}
