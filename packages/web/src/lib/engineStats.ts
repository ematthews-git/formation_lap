export interface CalendarRank {
  rank: number
  of: number
}

/** A `{rank, of}` pair from the sim's race_stats blob (rank 1 = the highest-ranked
 * circuit), or null when it's missing or malformed. */
export function calendarRank(field: unknown): CalendarRank | null {
  const obj = field as Record<string, unknown> | undefined
  const rank = obj?.rank
  const of = obj?.of
  if (typeof rank !== 'number' || typeof of !== 'number' || of <= 0) return null
  return { rank, of }
}

/** Map a calendar rank onto the 0–100 gauge, where rank 1 → 100. */
export function rankToGauge(field: unknown): number | null {
  const r = calendarRank(field)
  return r && (100 * (r.of - r.rank + 1)) / r.of
}
