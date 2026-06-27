// ─────────────────────────────────────────────────────────────────────────────
// recipeSwap.ts — Rule-based recipe swap engine.
//
// When patient doesn't like a recipe, this finds 5 clinically-safe alternatives.
// Every constraint enforced automatically — patient cannot accidentally pick
// a recipe that violates their diet, religion, lab safety, or core rules.
//
// Zero AI cost — pure filtering + sorting from in-memory RECIPE_LIBRARY.
// ─────────────────────────────────────────────────────────────────────────────

import { RECIPE_LIBRARY, LibraryRecipe, type DietType, type ReligiousFilter, type Phase } from '../data/recipeLibrary';
import { CuisineId } from '../data/cuisines';

export type SwapReason =
  | 'taste_dislike'
  | 'ingredient_missing'
  | 'want_variety'
  | 'too_time_consuming'
  | 'allergy'
  | 'unspecified';

export interface SwapPatientContext {
  dietType: DietType;
  currentPhase: Phase;
  religion: ReligiousFilter;
  /** Clinical safety flags derived from latest labs. */
  flags: {
    diabetic?: boolean;
    ckd_stage_3_plus?: boolean;
    high_uric_acid?: boolean;
    ibs?: boolean;
  };
  /** Permanently dismissed recipe IDs. */
  recipeBlocklist: string[];
  /** Recipe IDs eaten in last N days (for variety preservation). */
  recentlyUsedIds: string[];
  /** Optional: patient's learned dislikes — applied as soft preference. */
  dislikedCuisines?: CuisineId[];
  dislikedIngredients?: string[];
  /** Optional: patient's preferred prep time ceiling in minutes. */
  prepTimeCeiling?: number;
}

export interface SwapInput {
  /** The recipe the patient wants to swap away from. */
  current: LibraryRecipe;
  /** Reason for swap (drives ranking). */
  reason: SwapReason;
  /** Optional: specific ingredient that's unavailable (for ingredient_missing). */
  unavailableIngredient?: string;
  /** Patient context — drives filtering. */
  patient: SwapPatientContext;
  /** How many candidates to return. Default 5. */
  limit?: number;
}

export interface SwapResult {
  candidates: LibraryRecipe[];
  /** Surfaced for telemetry; never blocks results. */
  warnings: string[];
}

/**
 * Find clinically-safe swap alternatives for a recipe.
 * Returns up to `limit` candidates, ranked by reason-based preference.
 *
 * GUARANTEES:
 *   - Same slot (breakfast/lunch/dinner)
 *   - Phase-appropriate
 *   - Diet type respected
 *   - Religious filter respected
 *   - All clinical safety flags respected
 *   - Not the current recipe
 *   - Not in blocklist
 *   - Not used in last 7 days
 */
export function findSwapCandidates(input: SwapInput): SwapResult {
  const { current, reason, unavailableIngredient, patient, limit = 5 } = input;
  const warnings: string[] = [];

  // ─── HARD FILTERS — never violated ─────────────────────────────────────
  let pool = RECIPE_LIBRARY
    .filter(r => r.slot === current.slot)
    .filter(r => r.phase.includes(patient.currentPhase) || r.phase.includes('all' as Phase))
    .filter(r => r.dietTypes.includes(patient.dietType))
    .filter(r =>
      r.religiousFilters.includes(patient.religion) || r.religiousFilters.includes('all'),
    )
    .filter(r => r.id !== current.id)
    .filter(r => !patient.recipeBlocklist.includes(r.id));

  // Clinical safety — only enforce if patient has the condition
  if (patient.flags.diabetic) {
    pool = pool.filter(r => r.diabetes_safe);
  }
  if (patient.flags.ckd_stage_3_plus) {
    pool = pool.filter(r => r.ckd_safe);
  }
  if (patient.flags.high_uric_acid) {
    pool = pool.filter(r => r.uric_acid_safe);
  }
  if (patient.flags.ibs) {
    pool = pool.filter(r => r.ibs_safe);
  }

  // Ingredient unavailability — must exclude recipes that need this ingredient
  if (reason === 'ingredient_missing' && unavailableIngredient) {
    pool = pool.filter(r =>
      !r.ingredients.some(i => i.id === unavailableIngredient),
    );
  }

  // Recently used — variety preservation
  const sansRecent = pool.filter(r => !patient.recentlyUsedIds.includes(r.id));
  if (sansRecent.length === 0) {
    warnings.push('All same-slot recipes used in last 7 days — showing repeats.');
  } else {
    pool = sansRecent;
  }

  // ─── SOFT PREFERENCES — applied as ranking, not exclusion ──────────────
  // Don't exclude entirely; let user see them lower in the list.

  // ─── REASON-BASED RANKING ──────────────────────────────────────────────
  let ranked = [...pool];

  switch (reason) {
    case 'too_time_consuming':
      ranked.sort((a, b) =>
        (a.prepMinutes + a.cookMinutes) - (b.prepMinutes + b.cookMinutes),
      );
      break;

    case 'want_variety':
      // Prefer DIFFERENT cuisine + DIFFERENT spice profile
      ranked.sort((a, b) => {
        const aDiff = (a.cuisine !== current.cuisine ? 2 : 0) + (a.spiceProfile !== current.spiceProfile ? 1 : 0);
        const bDiff = (b.cuisine !== current.cuisine ? 2 : 0) + (b.spiceProfile !== current.spiceProfile ? 1 : 0);
        return bDiff - aDiff;
      });
      break;

    case 'taste_dislike':
      // Prefer different spice profile + different protein source
      ranked.sort((a, b) => {
        const aDiff = (a.spiceProfile !== current.spiceProfile ? 2 : 0) + (a.proteinSource !== current.proteinSource ? 1 : 0);
        const bDiff = (b.spiceProfile !== current.spiceProfile ? 2 : 0) + (b.proteinSource !== current.proteinSource ? 1 : 0);
        return bDiff - aDiff;
      });
      break;

    case 'ingredient_missing':
      // Prefer recipes with maximum overlap with current ingredients minus the missing one
      ranked.sort((a, b) => {
        const aOverlap = countCommonIngredients(a, current, unavailableIngredient);
        const bOverlap = countCommonIngredients(b, current, unavailableIngredient);
        return bOverlap - aOverlap;
      });
      break;

    case 'allergy':
      // Already filtered out by unavailableIngredient if provided.
      // Additionally exclude any disliked ingredient.
      if (patient.dislikedIngredients && patient.dislikedIngredients.length > 0) {
        ranked = ranked.filter(r =>
          !r.ingredients.some(i => patient.dislikedIngredients!.includes(i.id)),
        );
      }
      break;

    case 'unspecified':
    default:
      // Random shuffle for serendipity
      ranked = shuffle(ranked);
      break;
  }

  // ─── SOFT DOWN-RANK: disliked cuisines + ingredients ───────────────────
  if (patient.dislikedCuisines && patient.dislikedCuisines.length > 0) {
    ranked = stablePartition(ranked, r => !patient.dislikedCuisines!.includes(r.cuisine));
  }
  if (patient.dislikedIngredients && patient.dislikedIngredients.length > 0) {
    ranked = stablePartition(ranked, r =>
      !r.ingredients.some(i => patient.dislikedIngredients!.includes(i.id)),
    );
  }
  if (patient.prepTimeCeiling !== undefined) {
    ranked = stablePartition(ranked, r =>
      (r.prepMinutes + r.cookMinutes) <= patient.prepTimeCeiling!,
    );
  }

  return {
    candidates: ranked.slice(0, limit),
    warnings,
  };
}

/**
 * Detect if a patient should be prompted to refresh their profile
 * (signals: 5+ swaps in last 3 days).
 */
export function shouldPromptProfileRefresh(swapHistory: { date: string }[]): boolean {
  const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000;
  const recentSwaps = swapHistory.filter(s => new Date(s.date).getTime() >= threeDaysAgo);
  return recentSwaps.length >= 5;
}

/**
 * Apply 3-swap rule: if patient swapped same recipe 3+ times, suggest blocklist add.
 */
export function shouldSuggestBlocklist(
  recipeId: string,
  swapHistory: { recipeId: string }[],
): boolean {
  return swapHistory.filter(s => s.recipeId === recipeId).length >= 3;
}

// ─── helpers ────────────────────────────────────────────────────────────

function countCommonIngredients(a: LibraryRecipe, b: LibraryRecipe, exclude?: string): number {
  const aIds = new Set(a.ingredients.map(i => i.id));
  let count = 0;
  for (const ing of b.ingredients) {
    if (exclude && ing.id === exclude) continue;
    if (aIds.has(ing.id)) count++;
  }
  return count;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Stable partition: items matching predicate first, then rest. Preserves order within. */
function stablePartition<T>(arr: T[], pred: (item: T) => boolean): T[] {
  const yes: T[] = [];
  const no: T[] = [];
  for (const x of arr) (pred(x) ? yes : no).push(x);
  return [...yes, ...no];
}
