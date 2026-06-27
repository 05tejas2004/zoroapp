import { describe, it, expect } from 'vitest';
import {
  toLocalDateString,
  getLocalTimezoneOffsetHours,
  getLocalStartOfToday,
  getLocalDateStringNDaysAgo,
} from './dateUtils';

// ─────────────────────────────────────────────────────────────────────────────
// dateUtils.test.ts — R73 H10 streak-timezone-IST-fix regression suite
//
// THE BUG these tests catch:
// `new Date().toISOString().split('T')[0]` returns UTC date. For an Indian
// user at 1 AM IST, UTC is still on yesterday — so the streak lookup goes
// to the wrong calendar day. `toLocalDateString()` returns the user's
// LOCAL calendar date (IST for Indian users) and so always matches what
// the user perceives as "today".
// ─────────────────────────────────────────────────────────────────────────────

describe('toLocalDateString', () => {
  it('returns YYYY-MM-DD format for current date', () => {
    const result = toLocalDateString();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('returns local-timezone date for a given Date object', () => {
    // Build a Date in LOCAL time (constructor uses local time)
    // 2026-05-28 18:30:00 LOCAL
    const localDate = new Date(2026, 4, 28, 18, 30, 0); // month is 0-indexed
    expect(toLocalDateString(localDate)).toBe('2026-05-28');
  });

  it('returns IST date NOT UTC date for late-night IST timestamps', () => {
    // The critical regression scenario:
    // 2026-05-29 01:00:00 IST = 2026-05-28 19:30:00 UTC
    // We construct the date in LOCAL time as the user would experience it.
    const lateNightIst = new Date(2026, 4, 29, 1, 0, 0); // May 29 1 AM local
    // toLocalDateString must return May 29 (local), NOT May 28 (UTC).
    expect(toLocalDateString(lateNightIst)).toBe('2026-05-29');
  });

  it('pads single-digit months and days with leading zeros', () => {
    const jan9 = new Date(2026, 0, 9, 14, 0, 0); // Jan 9
    expect(toLocalDateString(jan9)).toBe('2026-01-09');
  });

  it('handles end-of-year dates correctly', () => {
    const dec31 = new Date(2026, 11, 31, 23, 59, 0); // Dec 31
    expect(toLocalDateString(dec31)).toBe('2026-12-31');
  });

  it('R97-C: IST late-night log → correct local date, not UTC yesterday', () => {
    // 2026-05-29 01:00 IST = 2026-05-28 19:30 UTC
    // Using local Date constructor (which uses local time)
    const lateNightIST = new Date(2026, 4, 29, 1, 0, 0); // May 29 1 AM local
    expect(toLocalDateString(lateNightIST)).toBe('2026-05-29');
    expect(toLocalDateString(lateNightIST)).not.toBe('2026-05-28');
  });

  it('does NOT differ from system local — sanity baseline', () => {
    // toLocalDateString() and a manual construction should match.
    const d = new Date();
    const manual = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    expect(toLocalDateString()).toBe(manual);
  });
});

describe('getLocalTimezoneOffsetHours', () => {
  it('returns a number representing hours offset from UTC', () => {
    const offset = getLocalTimezoneOffsetHours();
    expect(typeof offset).toBe('number');
    // Valid offsets range from -12 to +14 (with some +5.5, +5.75 fractional)
    expect(offset).toBeGreaterThanOrEqual(-12);
    expect(offset).toBeLessThanOrEqual(14);
  });
});

describe('getLocalStartOfToday', () => {
  it('returns a Date at 00:00:00 local time', () => {
    const today = getLocalStartOfToday();
    expect(today.getHours()).toBe(0);
    expect(today.getMinutes()).toBe(0);
    expect(today.getSeconds()).toBe(0);
    expect(today.getMilliseconds()).toBe(0);
  });

  it('returns today (not tomorrow / yesterday) in local time', () => {
    const today = getLocalStartOfToday();
    const now = new Date();
    expect(today.getFullYear()).toBe(now.getFullYear());
    expect(today.getMonth()).toBe(now.getMonth());
    expect(today.getDate()).toBe(now.getDate());
  });
});

describe('getLocalDateStringNDaysAgo', () => {
  it('returns today for 0 days ago', () => {
    expect(getLocalDateStringNDaysAgo(0)).toBe(toLocalDateString());
  });

  it('returns a different date for 1 day ago', () => {
    const today = toLocalDateString();
    const yesterday = getLocalDateStringNDaysAgo(1);
    expect(yesterday).not.toBe(today);
    expect(yesterday).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('returns 7 distinct dates over 7 consecutive days', () => {
    const dates = new Set<string>();
    for (let i = 0; i < 7; i++) {
      dates.add(getLocalDateStringNDaysAgo(i));
    }
    expect(dates.size).toBe(7);
  });

  it('returns dates in descending order (today first, then yesterday, etc.)', () => {
    const today = getLocalDateStringNDaysAgo(0);
    const yesterday = getLocalDateStringNDaysAgo(1);
    const twoDaysAgo = getLocalDateStringNDaysAgo(2);
    // String comparison works for YYYY-MM-DD format
    expect(today > yesterday).toBe(true);
    expect(yesterday > twoDaysAgo).toBe(true);
  });
});
