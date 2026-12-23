import type { Metadata } from "next";
import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { GenresView } from "./GenresView";

export const metadata: Metadata = { title: "Genres" };
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <GenresView />
    </Suspense>
  );
}
