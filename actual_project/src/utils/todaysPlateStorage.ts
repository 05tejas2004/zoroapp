// ─────────────────────────────────────────────────────────────────────────────
// todaysPlateStorage.ts — Persist today's plate picks (lunch + dinner).
//
// Sir's directive (2026-05-16): patient picks per component (salad / veg /
// protein / grain), saves a thali. App remembers for the day; resets each
// morning. Foundation for daily logging + corrections loop.
//
// Storage shape per day:
//   {
//     date: 'YYYY-MM-DD',
//     lunch:  { saladId, cookedVegId, proteinId, grainId? },
//     dinner: { saladId, cookedVegId, proteinId, vitCFruitId? },
//     savedAt: ISO
//   }
// ─────────────────────────────────────────────────────────────────────────────

export interface PlateSlots {
  saladId?: string;
  cookedVegId?: string;
  proteinId?: string;
  grainId?: string;        // lunch only, non-diabetic only
  vitCFruitId?: string;    // dinner only — replaces grain slot
}

export interface TodaysPlate {
  date: string;               // YYYY-MM-DD
  lunch: PlateSlots;
  dinner: PlateSlots;
  savedAt: string;            // ISO
}

import { toLocalDateString } from './dateUtils';

const STORAGE_KEY = 'zoro:todaysPlate';

function todayStr(): string {
  // Patch R73 (H10): IST/local-aware date string
  return toLocalDateString();
}

function emptyPlate(): TodaysPlate {
  return {
    date: todayStr(),
    lunch: {},
    dinner: {},
    savedAt: new Date().toISOString(),
  };
}

/**
 * Load today's plate. Returns empty plate if none saved or if saved plate is stale (different day).
 */
export function loadTodaysPlate(): TodaysPlate {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyPlate();
    const parsed = JSON.parse(raw) as TodaysPlate;
    // Stale check — auto-reset at midnight
    if (parsed.date !== todayStr()) return emptyPlate();
    return parsed;
  } catch {
    return emptyPlate();
  }
}

/**
 * Save today's plate. Overwrites any existing.
 */
export function saveTodaysPlate(plate: TodaysPlate): void {
  try {
    const toSave: TodaysPlate = {
      ...plate,
      date: todayStr(),
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch { /* ignore */ }
}

/**
 * Update one slot in the lunch or dinner plate, save immediately.
 */
export function updatePlateSlot(
  meal: 'lunch' | 'dinner',
  slot: keyof PlateSlots,
  recipeId: string | undefined,
): TodaysPlate {
  const current = loadTodaysPlate();
  const next: TodaysPlate = {
    ...current,
    [meal]: { ...current[meal], [slot]: recipeId },
    savedAt: new Date().toISOString(),
  };
  saveTodaysPlate(next);
  return next;
}

/**
 * Clear today's plate (Reset button).
 */
export function resetTodaysPlate(): TodaysPlate {
  const empty = emptyPlate();
  saveTodaysPlate(empty);
  return empty;
}

/**
 * Quick completion check — for progress UI.
 */
export function plateCompletion(plate: TodaysPlate, opts: { lunchNeedsGrain: boolean }): {
  lunchPct: number;
  dinnerPct: number;
  overallPct: number;
} {
  const lunchSlotsNeeded = opts.lunchNeedsGrain ? 4 : 3; // salad+veg+protein (+grain if non-diabetic)
  const lunchFilled =
    (plate.lunch.saladId ? 1 : 0) +
    (plate.lunch.cookedVegId ? 1 : 0) +
    (plate.lunch.proteinId ? 1 : 0) +
    (opts.lunchNeedsGrain && plate.lunch.grainId ? 1 : 0);

  const dinnerSlotsNeeded = 4; // salad + veg + protein + Vit C fruit
  const dinnerFilled =
    (plate.dinner.saladId ? 1 : 0) +
    (plate.dinner.cookedVegId ? 1 : 0) +
    (plate.dinner.proteinId ? 1 : 0) +
    (plate.dinner.vitCFruitId ? 1 : 0);

  const lunchPct = Math.round((lunchFilled / lunchSlotsNeeded) * 100);
  const dinnerPct = Math.round((dinnerFilled / dinnerSlotsNeeded) * 100);
  const overallPct = Math.round(((lunchFilled + dinnerFilled) / (lunchSlotsNeeded + dinnerSlotsNeeded)) * 100);
  return { lunchPct, dinnerPct, overallPct };
}
