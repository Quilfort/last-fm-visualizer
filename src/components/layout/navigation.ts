import type { IconName } from "@/components/ui/Icon";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

/** The sections of the site, in sidebar order. Add a page here to show it in the menu. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/artists", label: "Artists", icon: "artist" },
  { href: "/songs", label: "Songs", icon: "song" },
  { href: "/albums", label: "Albums", icon: "album" },
  { href: "/special", label: "Special", icon: "clock" },
];

/** A nav item is active on its own page and on every page below it. */
export function isActive(item: NavItem, pathname: string): boolean {
  return item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
