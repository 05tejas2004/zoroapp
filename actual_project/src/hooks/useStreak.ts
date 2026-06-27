import { useEffect, useMemo, useState } from 'react';
import type { DailyLogs } from '../types';
import { toLocalDateString } from '../utils/dateUtils';

const STORAGE_LONGEST = 'zoro:streak:longest';
const STORAGE_LAST_ACTIVE = 'zoro:streak:lastActiveDate';
// Patch R61 (2026-05-27) — Round 36 C8 fix:
// Dual-streak architecture. learningStreak = any logged day (current behavior).
// perfectStreak = consecutive days with log AND no slip recorded.
// slipDays = YYYY-MM-DD strings; each addition resets perfectStreak.
const STORAGE_SLIP_DAYS = 'zoro:streak:slipDays';
const STORAGE_LONGEST_PERFECT = 'zoro:streak:longestPerfect';

// ─── Slip tracking helpers (exported for ChipMealLogger / SlipRecoveryModal) ─

function todayYmd(): string {
  // Patch R73 (H10): use IST/local date instead of UTC date — prevents
  // streak "broken" at midnight IST when UTC is still on yesterday.
  return toLocalDateString();
}

export function loadSlipDays(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_SLIP_DAYS);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((s): s is string => typeof s === 'string');
  } catch {
    return [];
  }
}

function persistSlipDays(days: string[]): void {
  try {
    // Cap history to last 365 entries (1 year) — older slips don't matter
    const trimmed = days.slice(-365);
    localStorage.setItem(STORAGE_SLIP_DAYS, JSON.stringify(trimmed));
  } catch {
    // fail-soft
  }
}

/** Add today (or a specific YYYY-MM-DD) to the slip-day list. Idempotent. */
export function addSlipDay(date?: string): void {
  const d = date || todayYmd();
  const existing = loadSlipDays();
  if (existing.includes(d)) return;
  persistSlipDays([...existing, d]);
}

/** Returns true if a slip was recorded today. Used by SlipRecoveryModal trigger. */
export function hasSlippedToday(): boolean {
  return loadSlipDays().includes(todayYmd());
}

/**
 * Compute current streak from dailyLogs (meal-logged days).
 * Allows a 1-day grace period for today (so streak doesn't drop just
 * because user hasn't logged yet today).
 */
export function calculateStreakFromLogs(logs: DailyLogs): number {
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const loggedDates = new Set(Object.keys(logs).filter(d => logs[d]?.length > 0));

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    // Patch R73 (H10): toLocalDateString respects IST/local — avoids UTC drift.
    const dateString = toLocalDateString(d);

    if (loggedDates.has(dateString)) {
      streak++;
    } else {
      // Grace period: if today (i=0) has no logs but streak hasn't started, look at yesterday
      if (i === 0 && streak === 0) continue;
      break;
    }
  }
  return streak;
}

/**
 * Patch R61 (2026-05-27) — Round 36 C8: dual streak calculation.
 * Counts consecutive days back from today where: day was logged AND day is
 * NOT in slipDays. A single slip resets perfect streak to 0 even if learning
 * streak continues. Same grace-period semantics as calculateStreakFromLogs.
 */
export function calculatePerfectStreakFromLogs(
  logs: DailyLogs,
  slipDays: string[],
): number {
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const loggedDates = new Set(Object.keys(logs).filter(d => logs[d]?.length > 0));
  const slipSet = new Set(slipDays);

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    // Patch R73 (H10): toLocalDateString for IST/local-aware streak.
    const dateString = toLocalDateString(d);

    if (loggedDates.has(dateString) && !slipSet.has(dateString)) {
      streak++;
    } else {
      // Grace for today only when streak hasn't started
      if (i === 0 && streak === 0 && !slipSet.has(dateString)) continue;
      break;
    }
  }
  return streak;
}

/**
 * Streak hook — single source of truth for streak across the app.
 * Persists longest streak ever in localStorage.
 *
 * Patch R61 returns BOTH:
 *   - learningStreak  (was: currentStreak — any logged day counts)
 *   - perfectStreak   (NEW — only fully-compliant days count)
 *   - slipDays        (NEW — YYYY-MM-DD list, for SlipRecoveryModal)
 *
 * Backwards compatibility: legacy `currentStreak` alias is still returned
 * pointing to learningStreak, so existing callers don't break.
 */
export function useStreak(dailyLogs: DailyLogs) {
  const learningStreak = useMemo(() => calculateStreakFromLogs(dailyLogs), [dailyLogs]);

  // Slip days are stored in localStorage and don't change reactively without
  // a custom trigger. We re-read on every render; the storage is tiny.
  const slipDays = useMemo(() => loadSlipDays(), [dailyLogs]);
  const perfectStreak = useMemo(
    () => calculatePerfectStreakFromLogs(dailyLogs, slipDays),
    [dailyLogs, slipDays],
  );

  const [longestStreak, setLongestStreak] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const stored = localStorage.getItem(STORAGE_LONGEST);
      return stored ? parseInt(stored, 10) : 0;
    } catch {
      return 0;
    }
  });

  const [longestPerfectStreak, setLongestPerfectStreak] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const stored = localStorage.getItem(STORAGE_LONGEST_PERFECT);
      return stored ? parseInt(stored, 10) : 0;
    } catch {
      return 0;
    }
  });

  // Persist longest learning streak whenever current beats it
  useEffect(() => {
    if (learningStreak > longestStreak) {
      setLongestStreak(learningStreak);
      try {
        localStorage.setItem(STORAGE_LONGEST, String(learningStreak));
      } catch {
        // Quota / private mode — silent fail
      }
    }
  }, [learningStreak, longestStreak]);

  // Persist longest PERFECT streak (separate ceiling)
  useEffect(() => {
    if (perfectStreak > longestPerfectStreak) {
      setLongestPerfectStreak(perfectStreak);
      try {
        localStorage.setItem(STORAGE_LONGEST_PERFECT, String(perfectStreak));
      } catch {
        // Quota / private mode — silent fail
      }
    }
  }, [perfectStreak, longestPerfectStreak]);

  // Also persist last active date for future "calendar streak" features
  useEffect(() => {
    if (learningStreak > 0) {
      try {
        // Patch R73 (H10): toLocalDateString — IST-aware
        const today = toLocalDateString();
        localStorage.setItem(STORAGE_LAST_ACTIVE, today);
      } catch {
        // ignore
      }
    }
  }, [learningStreak]);

  // "Days on journey" — count distinct logged days ever (cumulative)
  const totalActiveDays = useMemo(
    () => Object.keys(dailyLogs).filter(d => dailyLogs[d]?.length > 0).length,
    [dailyLogs]
  );

  // Patch R54 (2026-05-27) — Round 30 T6 fix: Variable-reward streak.
  // Linear streak (7→isOnFire, 30→isLegend) is predictable and behaviorally
  // weak. Add a randomBonus that fires on ~15% of active days using a
  // patient-deterministic seed (FNV-1a on streakDay) so:
  //   • Bonus is REPRODUCIBLE per patient per day (debuggable)
  //   • Bonus arrives unpredictably across patient base (variable schedule)
  //   • Same dopamine architecture as slot machines (Kahneman, Habitica RCT)
  // No additional storage — pure derivation from learningStreak.
  const randomBonus = useMemo(() => {
    if (learningStreak < 2) return null; // No bonuses on day 1 — earn it first
    // FNV-1a hash of streakDay → number 0-99
    let h = 2166136261 >>> 0;
    const s = `streak-${learningStreak}-day`;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const roll = h % 100;
    if (roll < 5) return { kind: 'gold', label: 'Surprise! Hidden Gold Star ⭐', boost: 5 };
    if (roll < 15) return { kind: 'silver', label: 'Bonus day — Silver Star ☆', boost: 2 };
    return null;
  }, [learningStreak]);

  return {
    // Patch R61 (2026-05-27) — Round 36 C8: dual streak surface.
    // `currentStreak` kept as alias of `learningStreak` for backwards compatibility.
    currentStreak: learningStreak,
    learningStreak,
    perfectStreak,
    longestStreak,
    longestPerfectStreak,
    totalActiveDays,
    isOnFire: learningStreak >= 7,
    isLegend: learningStreak >= 30,
    isPerfectWeek: perfectStreak >= 7,
    isPerfectMonth: perfectStreak >= 30,
    randomBonus,
    slippedToday: slipDays.includes(todayYmd()),
    slipDays,
  };
}
