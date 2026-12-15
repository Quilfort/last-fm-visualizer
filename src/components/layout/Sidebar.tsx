import Link from "next/link";
import { Suspense } from "react";
import { NavLinks, NavLinksWithPeriod } from "./NavLinks";

/** Site navigation: a sidebar on large screens, a bar along the top on small ones. */
export function Sidebar() {
  return (
    <aside className="sticky top-0 z-10 border-b border-border bg-surface lg:h-screen lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
      <div className="flex flex-col gap-3 px-4 py-3 lg:gap-8 lg:px-4 lg:py-6">
        <Link href="/" className="px-3 text-base font-semibold tracking-tight">
          Last.fm <span className="text-accent">Visualizer</span>
        </Link>
        <nav aria-label="Main" className="-mx-1 overflow-x-auto px-1">
          {/* Reading the URL's search params needs a Suspense boundary; the fallback is the same menu without the period. */}
          <Suspense fallback={<NavLinks />}>
            <NavLinksWithPeriod />
          </Suspense>
        </nav>
      </div>
    </aside>
  );
}
