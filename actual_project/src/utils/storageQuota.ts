// ─────────────────────────────────────────────────────────────────────────────
// storageQuota.ts — Patch R51 (2026-05-26) — Round 27 S4-C1 CRITICAL fix
//
// localStorage has a hard 5 MB quota per origin. When exceeded:
//   • setItem() throws QuotaExceededError silently if caller doesn't try/catch
//   • Patient unwittingly loses water/sleep/journal entries
//   • Sir's app accumulates ~100KB/month of daily logs over 90+ days
//   • Long-term users WILL hit quota
//
// This module provides:
//   1. estimateUsedBytes() — current localStorage usage
//   2. estimateQuotaBytes() — best-effort browser quota (Storage API if available)
//   3. getStoragePressure() — 'low' | 'medium' | 'high' | 'critical'
//   4. evictOldLogs() — remove old dailyLogs/journalEntries > N days
//   5. monitorStorage() — periodic check that surfaces warnings
//
// USAGE
//   import { getStoragePressure } from '../utils/storageQuota';
//   if (getStoragePressure() === 'critical') showWarning();
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Estimate bytes used by localStorage (UTF-16 encoded chars × 2).
 * Approximate but adequate for pressure detection.
 */
export function estimateUsedBytes(): number {
  if (typeof localStorage === 'undefined') return 0;
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key === null) continue;
    const value = localStorage.getItem(key) ?? '';
    // UTF-16 encoding: 2 bytes per char (key + value)
    total += (key.length + value.length) * 2;
  }
  return total;
}

/**
 * Best-effort browser quota estimate.
 * Modern browsers expose navigator.storage.estimate() which returns
 * disk quota across all origin storage (localStorage + IndexedDB + Cache).
 * Fallback: assume 5MB localStorage limit (Chrome/Firefox/Safari default).
 */
export async function estimateQuotaBytes(): Promise<number> {
  if (typeof navigator === 'undefined') return 5 * 1024 * 1024;
  try {
    const est = await navigator.storage?.estimate?.();
    if (est?.quota) return est.quota;
  } catch {
    /* fall through */
  }
  return 5 * 1024 * 1024;
}

export type StoragePressure = 'low' | 'medium' | 'high' | 'critical';

/**
 * Synchronous pressure check against assumed 5MB localStorage limit.
 * - low:      < 60% used
 * - medium:   60-80%
 * - high:     80-95%
 * - critical: > 95% — eviction urgent
 */
export function getStoragePressure(): StoragePressure {
  const used = estimateUsedBytes();
  const ratio = used / (5 * 1024 * 1024);
  if (ratio < 0.6) return 'low';
  if (ratio < 0.8) return 'medium';
  if (ratio < 0.95) return 'high';
  return 'critical';
}

/**
 * Get human-readable storage summary for UI display.
 */
export function getStorageSummary(): {
  usedKB: number;
  percentUsed: number;
  pressure: StoragePressure;
} {
  const used = estimateUsedBytes();
  const usedKB = Math.round(used / 1024);
  const percentUsed = Math.round((used / (5 * 1024 * 1024)) * 100);
  return { usedKB, percentUsed, pressure: getStoragePressure() };
}

/**
 * Evict oldest entries from a date-keyed localStorage object (e.g. dailyLogs).
 * Keeps the most recent `keepDays` entries.
 *
 * @param key localStorage key holding an object with YYYY-MM-DD keys
 * @param keepDays how many recent days to retain (default 90)
 * @returns number of entries removed
 */
export function evictOldDateKeyedEntries(key: string, keepDays: number = 90): number {
  if (typeof localStorage === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (!data || typeof data !== 'object') return 0;
    const dates = Object.keys(data)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort()
      .reverse(); // newest first
    if (dates.length <= keepDays) return 0;
    const toKeep = new Set(dates.slice(0, keepDays));
    const trimmed: Record<string, unknown> = {};
    for (const d of toKeep) trimmed[d] = data[d];
    localStorage.setItem(key, JSON.stringify(trimmed));
    return dates.length - keepDays;
  } catch {
    return 0;
  }
}

/**
 * One-shot cleanup pass. Call when getStoragePressure() returns 'high' or 'critical'.
 * Trims dailyLogs (keep 90 days), journalEntries (keep 180 days), cravingsLogger (keep 365).
 */
export function performStorageCleanup(): {
  before: number;
  after: number;
  evicted: { key: string; count: number }[];
} {
  const before = estimateUsedBytes();
  const evicted: { key: string; count: number }[] = [];

  // Daily logs — clinical relevance ~90 days (1 protocol cycle)
  const dailyLogsCount = evictOldDateKeyedEntries('zoro:dailyLogs', 90);
  if (dailyLogsCount > 0) evicted.push({ key: 'zoro:dailyLogs', count: dailyLogsCount });

  // Journal entries — patient may want longer history
  const journalCount = evictOldDateKeyedEntries('zoro:journalEntries', 180);
  if (journalCount > 0) evicted.push({ key: 'zoro:journalEntries', count: journalCount });

  // Cravings — useful pattern data but bulky
  const cravingsCount = evictOldDateKeyedEntries('zoro:cravings:byDate', 365);
  if (cravingsCount > 0) evicted.push({ key: 'zoro:cravings:byDate', count: cravingsCount });

  // Water/sleep/fasting — clinically less critical historically
  const waterCount = evictOldDateKeyedEntries('zoro:water:byDate', 90);
  if (waterCount > 0) evicted.push({ key: 'zoro:water:byDate', count: waterCount });

  const sleepCount = evictOldDateKeyedEntries('zoro:sleep:byDate', 90);
  if (sleepCount > 0) evicted.push({ key: 'zoro:sleep:byDate', count: sleepCount });

  const after = estimateUsedBytes();
  return { before, after, evicted };
}

/**
 * Safe localStorage write that handles QuotaExceededError.
 * If quota exceeded, runs cleanup and retries once.
 * Returns true on success, false on permanent failure.
 */
export function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      if (import.meta.env.DEV) console.warn('[storageQuota] Quota exceeded — running cleanup');
      performStorageCleanup();
      try {
        localStorage.setItem(key, value);
        return true;
      } catch {
        if (import.meta.env.DEV) console.error('[storageQuota] Still failed after cleanup');
        return false;
      }
    }
    return false;
  }
}
