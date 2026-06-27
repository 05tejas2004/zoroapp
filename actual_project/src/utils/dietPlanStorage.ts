// ─────────────────────────────────────────────────────────────────────────────
// dietPlanStorage.ts — localStorage persistence for diet plan state.
//
// All keys use `zoro:` prefix for DPDPA compliance — included in exportAllData()
// and wiped by clearAllData() in the privacy hook.
//
// Stored state survives reloads, makes swap experience feel "real":
//   - Today's 3 meal choices (TodaysDietPreview)
//   - Weekly chart (7 days × 3 slots) (WeeklyChart)
//   - Patient blocklist (swap "never show again")
//   - Patient swap history (for learning layer)
//   - Recently used recipe IDs (for variety preservation across sessions)
// ─────────────────────────────────────────────────────────────────────────────

import type { LibraryRecipe } from '../data/recipeLibrary';
import type { SwapReason } from './recipeSwap';
import { toLocalDateString } from './dateUtils';

const KEYS = {
  todaysChoices:   'zoro:diet:todaysChoices',
  weeklyChart:     'zoro:diet:weeklyChart',
  blocklist:       'zoro:diet:blocklist',
  swapHistory:     'zoro:diet:swapHistory',
  cookedSlots:     'zoro:diet:cookedSlots',
  generatedWeekAt: 'zoro:diet:generatedWeekAt',
  // Patch R14 ARCH-2 (2026-05-24): favorite recipes wired into scoring.
  // Patient can mark recipes ⭐ → +100 boost in dietPlanScorer.
  favorites:       'zoro:diet:favorites',
} as const;

// ─── Today's Choices (3 meals) ────────────────────────────────────────────

export interface TodaysChoicesPersisted {
  breakfastId?: string;
  lunchId?: string;
  dinnerId?: string;
  /** ISO date string of when this state was set (for staleness checks). */
  setAtIso: string;
}

export function saveTodaysChoices(c: TodaysChoicesPersisted): void {
  try {
    localStorage.setItem(KEYS.todaysChoices, JSON.stringify(c));
  } catch {}
}

export function loadTodaysChoices(): TodaysChoicesPersisted | null {
  try {
    const raw = localStorage.getItem(KEYS.todaysChoices);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Returns true if today's choices were set on a different calendar day. */
export function todaysChoicesAreStale(c: TodaysChoicesPersisted | null): boolean {
  if (!c) return true;
  const setAt = new Date(c.setAtIso);
  const now = new Date();
  return (
    setAt.getFullYear() !== now.getFullYear() ||
    setAt.getMonth() !== now.getMonth() ||
    setAt.getDate() !== now.getDate()
  );
}

// ─── Weekly Chart (7 days × 3 slots) ──────────────────────────────────────

export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface WeeklyChartPersisted {
  generatedAtIso: string;
  plan: Record<DayKey, { breakfastId?: string; lunchId?: string; dinnerId?: string }>;
}

export function saveWeeklyChart(w: WeeklyChartPersisted): void {
  try {
    localStorage.setItem(KEYS.weeklyChart, JSON.stringify(w));
  } catch {}
}

export function loadWeeklyChart(): WeeklyChartPersisted | null {
  try {
    const raw = localStorage.getItem(KEYS.weeklyChart);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Returns true if the weekly chart is older than 7 days. */
export function weeklyChartIsStale(w: WeeklyChartPersisted | null): boolean {
  if (!w) return true;
  const generatedAt = new Date(w.generatedAtIso).getTime();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - generatedAt >= sevenDaysMs;
}

// ─── Blocklist ────────────────────────────────────────────────────────────

export function loadBlocklist(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.blocklist);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToBlocklist(recipeId: string): string[] {
  const current = loadBlocklist();
  if (current.includes(recipeId)) return current;
  const next = [...current, recipeId];
  try {
    localStorage.setItem(KEYS.blocklist, JSON.stringify(next));
  } catch {}
  return next;
}

export function removeFromBlocklist(recipeId: string): string[] {
  const next = loadBlocklist().filter(id => id !== recipeId);
  try {
    localStorage.setItem(KEYS.blocklist, JSON.stringify(next));
  } catch {}
  return next;
}

// ─── Favorites (Patch R14 ARCH-2, 2026-05-24) ─────────────────────────────
// Recipes patient explicitly likes → +100 boost in dietPlanScorer.

export function loadFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.favorites);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addFavorite(recipeId: string): string[] {
  const current = loadFavoriteIds();
  if (current.includes(recipeId)) return current;
  const next = [...current, recipeId];
  try {
    localStorage.setItem(KEYS.favorites, JSON.stringify(next));
  } catch {}
  return next;
}

export function removeFavorite(recipeId: string): string[] {
  const next = loadFavoriteIds().filter(id => id !== recipeId);
  try {
    localStorage.setItem(KEYS.favorites, JSON.stringify(next));
  } catch {}
  return next;
}

// ─── Swap History (for learning layer) ────────────────────────────────────

export interface SwapHistoryEntry {
  fromRecipeId: string;
  toRecipeId: string;
  reason: SwapReason;
  dateIso: string;
  /** Which slot this swap happened in. */
  slot: 'breakfast' | 'lunch' | 'dinner';
}

export function loadSwapHistory(): SwapHistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.swapHistory);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function appendSwapHistory(entry: SwapHistoryEntry): SwapHistoryEntry[] {
  const next = [...loadSwapHistory(), entry];
  // Keep last 100 entries
  const trimmed = next.length > 100 ? next.slice(-100) : next;
  try {
    localStorage.setItem(KEYS.swapHistory, JSON.stringify(trimmed));
  } catch {}
  return trimmed;
}

// ─── Cooked Slots (today's logged meals) ─────────────────────────────────

export interface CookedSlotsPersisted {
  dateIso: string;
  slots: string[];
}

export function loadCookedSlots(): CookedSlotsPersisted {
  try {
    const raw = localStorage.getItem(KEYS.cookedSlots);
    if (!raw) return { dateIso: '', slots: [] };
    const parsed = JSON.parse(raw);
    // Reset if it's a different day — Patch R73 (H10): IST/local-aware
    const today = toLocalDateString();
    if (parsed.dateIso !== today) return { dateIso: today, slots: [] };
    return parsed;
  } catch {
    return { dateIso: toLocalDateString(), slots: [] };
  }
}

export function saveCookedSlots(slots: string[]): void {
  try {
    // Patch R73 (H10): IST/local-aware
    const today = toLocalDateString();
    localStorage.setItem(KEYS.cookedSlots, JSON.stringify({ dateIso: today, slots }));
  } catch {}
}

// ─── Aggregate helpers ───────────────────────────────────────────────────

/**
 * Returns IDs of recipes used in the patient's recent swap history (last 7 days).
 * Drives the "variety preservation" filter in swap algorithm.
 */
export function getRecentlyUsedRecipeIds(): string[] {
  const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return loadSwapHistory()
    .filter(e => new Date(e.dateIso).getTime() >= sevenDaysAgoMs)
    .flatMap(e => [e.fromRecipeId, e.toRecipeId]);
}

/**
 * Hydrate a Patient's swap preferences from history.
 * Counts how many times each cuisine/ingredient appeared in 'from' vs 'to' swaps
 * to detect dislikes (cuisines patient consistently swaps AWAY from).
 */
export function deriveLearnedDislikes(
  recipeLookup: Map<string, LibraryRecipe>,
): {
  dislikedCuisines: string[];
  dislikedIngredients: string[];
} {
  const history = loadSwapHistory();
  const swappedFromCuisines = new Map<string, number>();
  const swappedFromIngredients = new Map<string, number>();

  for (const entry of history) {
    const fromRecipe = recipeLookup.get(entry.fromRecipeId);
    if (!fromRecipe) continue;
    swappedFromCuisines.set(fromRecipe.cuisine, (swappedFromCuisines.get(fromRecipe.cuisine) ?? 0) + 1);
    for (const ing of fromRecipe.ingredients) {
      swappedFromIngredients.set(ing.id, (swappedFromIngredients.get(ing.id) ?? 0) + 1);
    }
  }

  // Cuisines swapped from 3+ times → likely dislike
  const dislikedCuisines = Array.from(swappedFromCuisines.entries())
    .filter(([, count]) => count >= 3)
    .map(([id]) => id);

  // Ingredients appearing in 5+ swapped-from recipes → likely aversion
  const dislikedIngredients = Array.from(swappedFromIngredients.entries())
    .filter(([, count]) => count >= 5)
    .map(([id]) => id);

  return { dislikedCuisines, dislikedIngredients };
}
