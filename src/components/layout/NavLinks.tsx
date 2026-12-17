"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { buildHref } from "@/lib/url";
import { isActive, NAV_ITEMS } from "./navigation";

interface NavLinksProps {
  /** Period to keep when switching pages; leave out for all time. */
  period?: string;
}

export function NavLinks({ period }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul className="flex gap-5">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item, pathname);
        return (
          <li key={item.href}>
            <Link
              href={buildHref(item.href, { period })}
              aria-current={active ? "page" : undefined}
              className={`block border-b-4 py-3 text-sm font-semibold whitespace-nowrap ${
                active ? "border-highlight text-foreground" : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** NavLinks that keep the current `?period=` when you switch pages. */
export function NavLinksWithPeriod() {
  const period = useSearchParams().get("period") ?? undefined;
  return <NavLinks period={period} />;
}
