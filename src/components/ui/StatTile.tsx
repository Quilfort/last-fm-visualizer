import Link from "next/link";

interface StatTileProps {
  label: string;
  value: string;
  hint?: string;
  /** Makes the whole tile a link. */
  href?: string;
  /** "number" for figures, "text" for names (smaller, cut off with … when too long). */
  variant?: "number" | "text";
}

const TILE = "block rounded-2xl border border-border bg-surface p-5";

/** A single headline value with a label: a figure, or a name like "#1 artist". */
export function StatTile({ label, value, hint, href, variant = "number" }: StatTileProps) {
  const content = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p
        className={`mt-1 truncate font-semibold tracking-tight ${
          variant === "number" ? "text-3xl tabular-nums" : "text-xl"
        }`}
        title={value}
      >
        {value}
      </p>
      {hint && (
        <p className="mt-1 truncate text-xs text-muted" title={hint}>
          {hint}
        </p>
      )}
    </>
  );

  return href ? (
    <Link href={href} className={`${TILE} transition-colors hover:border-accent`}>
      {content}
    </Link>
  ) : (
    <div className={TILE}>{content}</div>
  );
}
