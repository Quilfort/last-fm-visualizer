import type { RankedItem, Scrobble } from "./types";
import { topArtists, topTracks } from "./stats/top";

export interface TimeSlot {
  id: "night" | "morning" | "afternoon" | "evening";
  label: string;
  /** First hour of the slot, inclusive (UTC). */
  startHour: number;
  /** Last hour of the slot, exclusive (UTC). */
  endHour: number;
}

/** The day split into four equal parts. Hours are UTC, like the export. */
export const TIME_SLOTS: readonly TimeSlot[] = [
  { id: "morning", label: "Morning", startHour: 6, endHour: 12 },
  { id: "afternoon", label: "Afternoon", startHour: 12, endHour: 18 },
  { id: "evening", label: "Evening", startHour: 18, endHour: 24 },
  { id: "night", label: "Night", startHour: 0, endHour: 6 },
];

/** Keeps plays whose UTC hour is in [startHour, endHour). Undated plays are skipped. */
export function filterByHours(scrobbles: Scrobble[], startHour: number, endHour: number): Scrobble[] {
  return scrobbles.filter((s) => {
    if (!s.playedAt) return false;
    const hour = s.playedAt.getUTCHours();
    return hour >= startHour && hour < endHour;
  });
}

export interface TimeSlotRanking {
  slot: TimeSlot;
  totalPlays: number;
  items: RankedItem[];
}

/** Applies a ranking (e.g. top artists) to the plays of every time slot. */
export function rankByTimeOfDay(
  scrobbles: Scrobble[],
  rank: (inSlot: Scrobble[]) => RankedItem[],
): TimeSlotRanking[] {
  return TIME_SLOTS.map((slot) => {
    const inSlot = filterByHours(scrobbles, slot.startHour, slot.endHour);
    return { slot, totalPlays: inSlot.length, items: rank(inSlot) };
  });
}

export function topArtistsByTimeOfDay(scrobbles: Scrobble[], limit = 5): TimeSlotRanking[] {
  return rankByTimeOfDay(scrobbles, (inSlot) => topArtists(inSlot, limit));
}

export function topSongsByTimeOfDay(scrobbles: Scrobble[], limit = 5): TimeSlotRanking[] {
  return rankByTimeOfDay(scrobbles, (inSlot) => topTracks(inSlot, limit));
}
