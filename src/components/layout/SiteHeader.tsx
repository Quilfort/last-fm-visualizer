import Link from "next/link";
import { Suspense } from "react";
import { DataSourceBadge } from "./DataSourceBadge";
import { NavLinks, NavLinksWithPeriod } from "./NavLinks";

/** Site name and navigation, in a bar along the top of every page. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-10 gap-y-1 px-4 pt-4 sm:px-6 lg:px-10">
        <Link href="/" className="text-lg font-extrabold tracking-tight font-stretch-[125%]">
          Last.fm Visualizer
        </Link>
        <nav aria-label="Main" className="-mx-1 overflow-x-auto px-1">
          {/* Reading the URL's search params needs a Suspense boundary; the fallback is the same menu without the period. */}
          <Suspense fallback={<NavLinks />}>
            <NavLinksWithPeriod />
          </Suspense>
        </nav>
        <div className="ml-auto min-w-0">
          <DataSourceBadge />
        </div>
      </div>
    </header>
  );
}
