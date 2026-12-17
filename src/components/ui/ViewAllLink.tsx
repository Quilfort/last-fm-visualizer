import Link from "next/link";

export function ViewAllLink({ href, label = "View all" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="shrink-0 text-sm font-semibold text-accent underline-offset-4 hover:underline">
      {label}
    </Link>
  );
}
