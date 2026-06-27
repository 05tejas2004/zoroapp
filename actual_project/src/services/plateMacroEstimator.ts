// ─────────────────────────────────────────────────────────────────────────────
// plateMacroEstimator.ts — Deterministic macro estimation for plate components.
//
// Sir's directive (2026-05-16): NO AI for clinical decisions. Macro estimates
// use a deterministic per-component table — adjustable per recipe via override
// fields. Patient gets kcal/protein/carbs/fat for their assembled plate.
//
// Estimation methodology:
//   1. Per-component baseline (book-derived heuristic)
//   2. Per-recipe override if recipe has macro fields populated
//   3. Sum across plate slots
// ─────────────────────────────────────────────────────────────────────────────

import type { LibraryRecipe, ComponentType } from '../data/recipeLibrary';

export interface MacroBreakdown {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

/**
 * Component-baseline macros (per single serving).
 * Derived from book Ch.12 plate composition + clinical practice.
 * Conservative averages — actual recipes can override.
 */
const COMPONENT_BASELINE: Record<ComponentType, MacroBreakdown> = {
  // 30% salad — raw mix + olive oil dressing
  salad:        { kcal:  85, proteinG:  3, carbsG: 10, fatG:  4, fiberG: 4 },
  // 30% cooked veg — sautéed in 1 tsp ghee
  cooked_veg:   { kcal: 120, proteinG:  4, carbsG: 12, fatG:  6, fiberG: 5 },
  // Protein centerpiece (~100-150g)
  protein:      { kcal: 220, proteinG: 28, carbsG:  4, fatG: 10, fiberG: 1 },
  // 30% grain (millet/ragi/jowar/oats) — non-diabetic only
  grain:        { kcal: 160, proteinG:  5, carbsG: 30, fatG:  2, fiberG: 4 },
  // Vit C fruits (dinner) — replaces grain slot
  vit_c_fruit:  { kcal:  60, proteinG:  1, carbsG: 14, fatG:  0, fiberG: 3 },
  // Good fat (10%) — ghee/butter, already in cooking
  fat:          { kcal:  45, proteinG:  0, carbsG:  0, fatG:  5, fiberG: 0 },
  // Complete plates carry their own macros
  complete_plate: { kcal: 350, proteinG: 22, carbsG: 18, fatG: 18, fiberG: 6 },
  // Liquids — minimal
  liquid:       { kcal:  15, proteinG:  0, carbsG:  3, fatG:  0, fiberG: 0 },
};

/**
 * Per-recipe-specific overrides. Cuisine or special preparation that meaningfully
 * differs from baseline. Add new entries as Sir audits/approves.
 */
const RECIPE_OVERRIDES: Record<string, Partial<MacroBreakdown>> = {
  // Egg-based proteins skew higher fat from yolk
  'protein_egg_methi_omelette':        { kcal: 240, proteinG: 22, fatG: 16 },
  'protein_egg_shakshuka':             { kcal: 280, proteinG: 22, carbsG: 12, fatG: 17 },
  'protein_egg_boiled_curry':          { kcal: 210, proteinG: 18, fatG: 14 },
  // Fish proteins — leaner
  'protein_fish_pan_fried_pomfret':    { kcal: 220, proteinG: 32, fatG:  9 },
  'protein_fish_kerala_moilee':        { kcal: 240, proteinG: 30, fatG: 13 },
  // Chicken — leanest
  'protein_chicken_grilled_lemon':     { kcal: 200, proteinG: 35, fatG:  6 },
  'protein_chicken_methi_curry':       { kcal: 250, proteinG: 32, fatG: 11 },
  // Paneer — vegetarian protein with more fat
  'protein_paneer_lasooni':            { kcal: 280, proteinG: 20, fatG: 20 },
  'protein_paneer_tikka_dry':          { kcal: 260, proteinG: 22, fatG: 17 },
  'protein_paneer_palak_no_cream':     { kcal: 290, proteinG: 22, carbsG:  8, fatG: 18 },

  // Starter Foods (complete plates)
  'pm_standard_non_diabetic':          { kcal: 380, proteinG: 22, carbsG: 28, fatG: 22, fiberG: 6 },
  'pm_half_portion_moderate_diabetic': { kcal: 220, proteinG: 12, carbsG:  8, fatG: 16, fiberG: 3 },
  'diabetic_bf_egg_palak_scramble':    { kcal: 320, proteinG: 22, carbsG:  6, fatG: 22, fiberG: 4 },
  'diabetic_bf_paneer_bhurji':         { kcal: 350, proteinG: 20, carbsG:  8, fatG: 26, fiberG: 4 },
  'protein_egg_podimas_curry_leaves':  { kcal: 280, proteinG: 22, carbsG:  4, fatG: 18, fiberG: 1 },

  // Vit C fruits — adjust per fruit
  'fruit_green_apple_sliced':          { kcal:  55, proteinG: 0, carbsG: 14, fatG: 0, fiberG: 3 },
  'fruit_guava_diced':                 { kcal:  68, proteinG: 3, carbsG: 14, fatG: 1, fiberG: 5 },
  'fruit_kiwi_sliced':                 { kcal:  50, proteinG: 1, carbsG: 12, fatG: 0, fiberG: 2 },
  'fruit_mosambi_segments':            { kcal:  45, proteinG: 1, carbsG: 11, fatG: 0, fiberG: 2 },
  'fruit_pomegranate_arils':           { kcal:  70, proteinG: 1, carbsG: 17, fatG: 0, fiberG: 2 },
  'fruit_mixed_berry_bowl':            { kcal:  35, proteinG: 1, carbsG:  8, fatG: 0, fiberG: 2 },
  'fruit_papaya_bowl':                 { kcal:  45, proteinG: 1, carbsG: 11, fatG: 0, fiberG: 2 },
  'fruit_black_grapes_with_seeds':     { kcal:  60, proteinG: 1, carbsG: 16, fatG: 0, fiberG: 1 },
};

/**
 * Estimate macros for a single recipe.
 * Returns COMPONENT_BASELINE merged with any RECIPE_OVERRIDES.
 */
export function estimateRecipeMacros(recipe: LibraryRecipe): MacroBreakdown {
  const componentBase = recipe.componentType
    ? (COMPONENT_BASELINE[recipe.componentType] ?? COMPONENT_BASELINE.complete_plate)
    : COMPONENT_BASELINE.complete_plate;

  const override = RECIPE_OVERRIDES[recipe.id] ?? {};

  return {
    kcal:     override.kcal     ?? componentBase.kcal,
    proteinG: override.proteinG ?? componentBase.proteinG,
    carbsG:   override.carbsG   ?? componentBase.carbsG,
    fatG:     override.fatG     ?? componentBase.fatG,
    fiberG:   override.fiberG   ?? componentBase.fiberG,
  };
}

/**
 * Sum macros across a list of recipes (one plate, or daily total).
 * If grain is not picked at lunch for non-diabetic, just don't include the grain recipe.
 * If fat is not in the recipe list, add 10% fat baseline (ghee/butter in cooking — always).
 */
export function sumPlateMacros(recipes: (LibraryRecipe | undefined)[], opts?: { addCookingFat?: boolean }): MacroBreakdown {
  const valid = recipes.filter((r): r is LibraryRecipe => !!r);
  const total: MacroBreakdown = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 };
  for (const r of valid) {
    const m = estimateRecipeMacros(r);
    total.kcal     += m.kcal;
    total.proteinG += m.proteinG;
    total.carbsG   += m.carbsG;
    total.fatG     += m.fatG;
    total.fiberG   += m.fiberG;
  }
  // Add automatic ghee/butter (10% slot of 30-30-30-10 plate) if any cooked items are present
  if (opts?.addCookingFat && valid.length > 0) {
    total.kcal += COMPONENT_BASELINE.fat.kcal;
    total.fatG += COMPONENT_BASELINE.fat.fatG;
  }
  return total;
}

/**
 * Compare to common targets — useful for UI badges.
 */
export interface MacroVsTarget {
  metric: keyof MacroBreakdown;
  value: number;
  target: number;
  pctOfTarget: number;
  status: 'low' | 'on_track' | 'high';
}

export function compareToTargets(
  macros: MacroBreakdown,
  targets: { kcal: number; proteinG: number; carbsG: number; fatG: number },
): MacroVsTarget[] {
  const out: MacroVsTarget[] = [];
  (['kcal', 'proteinG', 'carbsG', 'fatG'] as const).forEach((k) => {
    const value = macros[k];
    const target = targets[k];
    const pct = target > 0 ? (value / target) * 100 : 0;
    const status: MacroVsTarget['status'] = pct < 70 ? 'low' : pct > 130 ? 'high' : 'on_track';
    out.push({ metric: k, value, target, pctOfTarget: pct, status });
  });
  return out;
}
