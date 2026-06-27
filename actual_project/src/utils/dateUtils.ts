// ─────────────────────────────────────────────────────────────────────────────
// utils/dateUtils.ts
//
// Patch R73 (2026-05-28 late night) — Streak Timezone IST Fix (H10)
//
// THE BUG (silent for ~70 patches):
// The codebase was sprinkled with `new Date().toISOString().split('T')[0]`
// patterns to derive YYYY-MM-DD date strings. `toISOString()` always returns
// UTC. For Indian users between midnight IST and 5:30 AM IST, the UTC date
// is still YESTERDAY. This caused:
//   - Streaks "broken" at midnight IST because lookup key didn't match the
//     log key from yesterday evening.
//   - Day-1 lessons skipping when the user opened the app at 12:30 AM IST.
//   - Daily logs filed under the wrong calendar day during early-morning
//     usage.
//
// THE FIX:
// Use the LOCAL timezone's calendar date (year/month/day) NOT the UTC date.
// For Indian users this is IST. For users elsewhere it's their local date —
// which is what they perceive as "today" anyway.
//
// MIGRATION:
// All ~40 callsites of `new Date().toISOString().split('T')[0]` and
// `d.toISOString().split('T')[0]` now go through `toLocalDateString(d?)`.
// Historical UTC-stored data may have edge-case mismatches for log entries
// recorded between midnight IST and 5:30 AM IST, but new writes will be
// timezone-consistent and the discrepancy decays naturally.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns a YYYY-MM-DD string in the user's LOCAL timezone (NOT UTC).
 *
 * For an Indian user at 1 AM IST on May 29, this returns "2026-05-29",
 * NOT "2026-05-28" (which is what toISOString().split('T')[0] would return
 * because UTC is still on May 28 until 5:30 AM IST).
 *
 * Use this everywhere the app records "what day did the user do this" —
 * meal logs, streak calculations, achievement dates, journal entries.
 *
 * @param date Optional Date to convert. Defaults to `new Date()` (now).
 * @returns YYYY-MM-DD string in local timezone.
 */
export function toLocalDateString(date?: Date): string {
  const d = date ?? new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the user's local timezone offset in hours (positive for IST: +5.5).
 * Useful for debugging or for explicit cross-timezone comparisons.
 *
 * Note: JavaScript's Date.getTimezoneOffset() returns minutes WEST of UTC
 * (positive for timezones behind UTC, negative for ahead). We invert the
 * sign here so IST returns +5.5, not -5.5.
 */
export function getLocalTimezoneOffsetHours(): number {
  return -new Date().getTimezoneOffset() / 60;
}

/**
 * Returns today's local date at midnight (start of local day).
 * Use this when you need a Date object anchored to the start of the user's
 * local "today" — for example, when computing day-N protocol dates relative
 * to commitment-signed-on date.
 */
export function getLocalStartOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Returns the local date string for `daysAgo` days before today.
 * Used by streak calculation loops that walk backwards from today.
 *
 * Example: `getLocalDateStringNDaysAgo(0)` is today, `(1)` is yesterday,
 * `(7)` is a week ago — all in the user's local timezone.
 */
export function getLocalDateStringNDaysAgo(daysAgo: number): string {
  const d = getLocalStartOfToday();
  d.setDate(d.getDate() - daysAgo);
  return toLocalDateString(d);
}
