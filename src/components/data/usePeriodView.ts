"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { buildPeriodData, type PeriodData, type SearchParams } from "@/lib/scrobbles/pageData";
import type { Scrobble } from "@/lib/scrobbles/types";
import { useScrobbles } from "./ScrobblesProvider";

export interface PeriodView {
  /** The URL's search params, as a page's `searchParams` would hold them. */
  params: SearchParams;
  /** Every play in the loaded export. */
  all: Scrobble[];
  data: PeriodData;
}

/** The search params as a plain object; a repeated key keeps all its values. */
function toParams(search: URLSearchParams): SearchParams {
  const params: SearchParams = {};
  for (const key of new Set(search.keys())) {
    const values = search.getAll(key);
    params[key] = values.length > 1 ? values : values[0];
  }
  return params;
}

/**
 * What every page needs: the loaded scrobbles plus the chosen period and the
 * plays inside it. Null while the data loads or when it failed; render
 * `<DataStatus />` then. Needs a Suspense boundary (it reads the search params).
 */
export function usePeriodView(): PeriodView | null {
  const { state } = useScrobbles();
  const search = useSearchParams();
  const query = search.toString();
  const all = state.status === "ready" ? state.scrobbles : null;

  return useMemo(() => {
    if (!all) return null;
    const params = toParams(new URLSearchParams(query));
    return { params, all, data: buildPeriodData(all, params) };
  }, [all, query]);
}
