"use client";

import { DataStatus } from "@/components/data/DataStatus";
import { useGenres } from "@/components/data/GenresProvider";
import { useScrobbles } from "@/components/data/ScrobblesProvider";
import { MusicLoader } from "@/components/ui/MusicLoader";

/** What a genre page shows while the plays or the genres load, or why it can't show them. */
export function GenresStatus() {
  const { state } = useScrobbles();
  const genres = useGenres();
  if (state.status !== "ready") return <DataStatus />;
  if (genres.status === "loading") return <MusicLoader title="Loading the genres" />;
  if (genres.status === "ready") return null;

  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-3xl font-black tracking-tight font-stretch-[125%]">No genres to show</h1>
      <p className="max-w-[70ch] text-muted">
        The list of genres could not be loaded. Reload the page to try again; the other pages work without it.
      </p>
    </div>
  );
}
