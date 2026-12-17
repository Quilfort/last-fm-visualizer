import "server-only";
import { loadScrobbles } from "./load";
import { filterByPeriod, parsePeriod, periodLabel, periodOptions, periodPhrase, periodToValue } from "./period";
import type { Period, PeriodOption, Scrobble } from "./types";

export type SearchParams = Record<string, string | string[] | undefined>;

export interface PeriodData {
  period: Period;
  /** The `?period=` value of the current period. */
  periodValue: string;
  /** Human-readable name of the current period, e.g. "Last 12 months". */
  periodLabel: string;
  /** The period as the end of a sentence, e.g. "in 2024". */
  periodPhrase: string;
  periodOptions: PeriodOption[];
  /** The scrobbles inside the current period. */
  scrobbles: Scrobble[];
}

/** What every page needs: the chosen period and the scrobbles inside it. */
export async function getPeriodData(searchParams: SearchParams): Promise<PeriodData> {
  const period = parsePeriod(searchParams.period);
  const allScrobbles = await loadScrobbles();

  return {
    period,
    periodValue: periodToValue(period),
    periodLabel: periodLabel(period),
    periodPhrase: periodPhrase(period),
    periodOptions: periodOptions(allScrobbles),
    scrobbles: filterByPeriod(allScrobbles, period),
  };
}
