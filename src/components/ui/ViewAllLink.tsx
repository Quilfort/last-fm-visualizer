import Link from "next/link";
import { Icon } from "./Icon";

export function ViewAllLink({ href, label = "View all" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-medium text-accent hover:underline">
      {label}
      <Icon name="arrowRight" className="size-4" />
    </Link>
  );
}
