import Link from "next/link";

interface StatTileProps {
  label: string;
  value: string;
  hint?: string;
  /** Lets a long hint continue on a second line instead of cutting it off with …. */
  wrapHint?: boolean;
  /** Makes the whole tile a link. */
  href?: string;
  /** "number" for figures, "text" for names (smaller, cut off with … when too long). */
  variant?: "number" | "text";
}

const TILE = "block bg-surface px-4 pt-3 pb-4";

/** A single fact on a tint of blue ink: a figure, or a name like the #1 song. */
export function StatTile({ label, value, hint, wrapHint = false, href, variant = "number" }: StatTileProps) {
  const content = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p
        className={`mt-1 truncate font-bold ${href ? "group-hover:text-accent" : ""} ${
          variant === "number"
            ? "text-4xl leading-none tabular-nums font-stretch-[62%]"
            : "text-lg leading-snug tracking-tight font-stretch-[112%]"
        }`}
        title={value}
      >
        {value}
      </p>
      {hint && (
        <p className={`mt-1 text-sm text-muted ${wrapHint ? "break-words" : "truncate"}`} title={hint}>
          {hint}
        </p>
      )}
    </>
  );

  return href ? (
    <Link href={href} className={`${TILE} group hover:bg-track`}>
      {content}
    </Link>
  ) : (
    <div className={TILE}>{content}</div>
  );
}
