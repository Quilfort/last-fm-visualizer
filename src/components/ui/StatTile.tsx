interface StatTileProps {
  label: string;
  value: string;
  hint?: string;
}

/** A single headline number with a label. */
export function StatTile({ label, value, hint }: StatTileProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
