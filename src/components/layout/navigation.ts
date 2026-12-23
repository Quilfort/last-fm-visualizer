export interface NavItem {
  href: string;
  label: string;
  /** Other paths that belong to this section, e.g. its detail page. */
  also?: readonly string[];
}

/** The sections of the site, in menu order. Add a page here to show it in the menu. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/artists", label: "Artists", also: ["/artist"] },
  { href: "/songs", label: "Songs" },
  { href: "/albums", label: "Albums", also: ["/album"] },
  { href: "/genres", label: "Genres", also: ["/genre"] },
  { href: "/special", label: "Special" },
  { href: "/quiz", label: "Quiz" },
];

/** A nav item is active on its own pages (and every page below them). */
export function isActive(item: NavItem, pathname: string): boolean {
  if (item.href === "/") return pathname === "/";
  return [item.href, ...(item.also ?? [])].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
