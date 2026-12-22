interface SelectFieldProps {
  label: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (next: string) => void;
  /** True while the page for the new choice is on its way. */
  pending?: boolean;
}

/** A labelled dropdown in the page header, e.g. the period filter. */
export function SelectField({ label, options, value, onChange, pending = false }: SelectFieldProps) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={pending}
        className="border-b-4 border-accent bg-surface py-1.5 pr-2 pl-3 font-semibold disabled:opacity-60"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {pending && <span className="text-xs text-muted">Updating…</span>}
    </label>
  );
}
