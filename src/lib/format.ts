const numberFormat = new Intl.NumberFormat("nl-NL");
const megabyteFormat = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const percentFormat = new Intl.NumberFormat("nl-NL", { style: "percent", maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** 12_400_000 bytes → "12,4 MB" */
export function formatMegabytes(bytes: number): string {
  return `${megabyteFormat.format(bytes / 1_000_000)} MB`;
}

/** 0.024 → "2,4%" */
export function formatPercent(share: number): string {
  return percentFormat.format(share);
}

/** Like formatPercent, but "<0,1%" for something that would round to nothing. */
export function formatShare(share: number): string {
  return share > 0 && share < 0.001 ? `<${percentFormat.format(0.001)}` : percentFormat.format(share);
}

/** 0.828 → "83%" */
export function formatWholePercent(share: number): string {
  return `${formatNumber(Math.round(share * 100))}%`;
}

export function formatDate(value: Date | null): string {
  return value ? dateFormat.format(value) : "–";
}

/** "17 Dec 2026, 10:05" (UTC) */
export function formatDateTime(value: Date | null): string {
  return value ? dateTimeFormat.format(value) : "–";
}

/** (2019, 2) → "March 2019"; month 0 is January. */
export function formatMonth(year: number, month: number): string {
  return monthFormat.format(new Date(Date.UTC(year, month, 1)));
}

/** 7 → "07:00" */
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

/** 1 → "1 day", 12 → "12 days" */
export function formatDays(days: number): string {
  return `${formatNumber(days)} ${days === 1 ? "day" : "days"}`;
}
