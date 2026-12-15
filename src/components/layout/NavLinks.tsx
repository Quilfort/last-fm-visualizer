"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { buildHref } from "@/lib/url";
import { isActive, NAV_ITEMS } from "./navigation";

interface NavLinksProps {
  /** Period to keep when switching pages; leave out for all time. */
  period?: string;
}

export function NavLinks({ period }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul className="flex gap-1 lg:flex-col">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item, pathname);
        return (
          <li key={item.href}>
            <Link
              href={buildHref(item.href, { period })}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active ? "bg-accent/15 text-accent" : "text-muted hover:bg-track hover:text-foreground"
              }`}
            >
              <Icon name={item.icon} />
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
