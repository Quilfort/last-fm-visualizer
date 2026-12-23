import type { Metadata } from "next";
import { Suspense } from "react";
import { MusicLoader } from "@/components/ui/MusicLoader";
import { QuizView } from "./QuizView";

export const metadata: Metadata = { title: "Quiz" };

/** The questions are made in the browser from the loaded export; see QuizView. */
export default function Page() {
  return (
    <Suspense fallback={<MusicLoader />}>
      <QuizView />
    </Suspense>
  );
}
