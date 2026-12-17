import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { SpecialView } from "./SpecialView";

export const metadata: Metadata = { title: "Special" };

/** The stats are computed in the browser from the loaded export; see SpecialView. */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SpecialView />
    </Suspense>
  );
}
