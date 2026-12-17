export interface NavItem {
  href: string;
  label: string;
}

/** The sections of the site, in menu order. Add a page here to show it in the menu. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/artists", label: "Artists" },
  { href: "/songs", label: "Songs" },
  { href: "/albums", label: "Albums" },
  { href: "/special", label: "Special" },
];

/** A nav item is active on its own page and on every page below it. */
export function isActive(item: NavItem, pathname: string): boolean {
  return item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
