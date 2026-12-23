import Link from "next/link";
import type { ReactNode } from "react";
import { formatNumber } from "@/lib/format";

interface ChartTopperProps {
  /** The position shown as the big pink number. */
  rank: number;
  /** What the rank is, in words, e.g. "Most played artist, all time". Also tells screen readers the rank. */
  caption: string;
  /** The name: an artist, song or album. */
  name: string;
  /** Makes the name a link. */
  href?: string;
  /** A line under the name, e.g. "by Phoebe Bridgers". */
  byline?: ReactNode;
  /** The text printed on the blue band, e.g. "4.017 plays". */
  band: ReactNode;
  /** h1 on a detail page, where this is the page's title; h2 elsewhere. */
  as?: "h1" | "h2";
}

// Fewer digits can be set bigger and still leave room for the name.
function numeralSize(rank: number): string {
  const digits = formatNumber(rank).length;
  if (digits <= 1) return "text-[clamp(7rem,20vw,15rem)]";
  if (digits === 2) return "text-[clamp(5.5rem,16vw,12rem)]";
  return "text-[clamp(4rem,11vw,9rem)]";
}

/**
 * The top of the chart: a huge pink rank number printed over a blue band,
 * where the two inks mix. Used once per page, for the subject that matters most.
 */
export function ChartTopper({ rank, caption, name, href, byline, band, as: Heading = "h2" }: ChartTopperProps) {
  return (
    <section className="isolate flex items-end gap-3 sm:gap-5">
      <span
        aria-hidden
        className={`overprint relative z-10 shrink-0 leading-[0.72] font-black tabular-nums text-highlight font-stretch-[62%] ${numeralSize(
          rank,
        )}`}
      >
        {formatNumber(rank)}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-muted">{caption}</p>
        {/* The clamp cuts off what sticks out of the tight lines, so padding makes room for a "g" or an
            accent. More at the bottom would show a strip of a hidden fourth line. */}
        <Heading className="mt-[calc(0.25rem-0.14em)] -mb-[0.06em] line-clamp-3 pt-[0.14em] pb-[0.06em] text-[clamp(2rem,5.5vw,4.5rem)] leading-[0.95] font-black tracking-tight break-words font-stretch-[112%]">
          {href ? (
            <Link href={href} className="decoration-accent decoration-4 underline-offset-[0.12em] hover:underline">
              {name}
            </Link>
          ) : (
            name
          )}
        </Heading>
        {byline && <div className="mt-2 text-lg font-semibold">{byline}</div>}

        {/* The band reaches back under the numeral so the inks overlap. */}
        <p className="print-band mt-4 -ml-10 flex min-h-10 items-center bg-accent py-1.5 pr-3 pl-12 font-semibold text-on-accent tabular-nums font-stretch-[87.5%] sm:-ml-20 sm:min-h-12 sm:py-2 sm:pr-4 sm:pl-[5.75rem] sm:text-lg">
          {band}
        </p>
      </div>
    </section>
  );
}
