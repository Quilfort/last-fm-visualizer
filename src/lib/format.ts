const numberFormat = new Intl.NumberFormat("nl-NL");
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatDate(value: Date | null): string {
  return value ? dateFormat.format(value) : "–";
}

/** 7 → "07:00" */
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}
