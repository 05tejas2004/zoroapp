// ─────────────────────────────────────────────────────────────────────────────
// recipeFilter.ts — Deterministic recipe filter engine for Zoro NutriDiet.
//
// Sir's directives (2026-05-16):
//   • NO AI for clinical decisions — this is pure hardcoded TypeScript
//   • Same patient profile + same day → same recipes, every time
//   • Auditable: every exclusion has a documented reason
//   • Fast: zero API calls, runs in browser
//   • Offline-first: works in PWA
//
// Inputs:  PatientProfile + slot (or component) + optional day-of-protocol
// Output:  LibraryRecipe[]  (filtered, sorted by relevance)
//
// Filter pipeline (deterministic order):
//   1. Slot/component match
//   2. Diet preference (3 types only — Sir's directive)
//   3. Medical conditions (diabetic tier, CKD, thyroid, gout, etc.)
//   4. Phase awareness (Clean/Heal/Maintain)
//   5. Allergies + dislikes (patient explicit exclusions)
//   6. Seasonality (optional surface)
//   7. Cleansing liquids gating (supervised, day-specific)
//
// NO religion filter — beef + pork simply absent from DB.
// ─────────────────────────────────────────────────────────────────────────────

import type { LibraryRecipe, LiquidCategory, ComponentType } from '../data/recipeLibrary';
import type { MealSlot } from '../data/foodRules';
import {
  PatientProfile,
  currentSeason,
  Season,
} from '../types/patientProfile';
import {
  getBlockedRecipeIds,
  getCorrectionFlags,
} from '../utils/correctionsStorage';

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Filter recipes for a meal slot (breakfast/lunch/dinner/snack/juice).
 * Returns the deterministic visible set for this patient at this moment.
 */
export function filterRecipesForSlot(
  library: LibraryRecipe[],
  profile: PatientProfile,
  slot: MealSlot,
  now: Date = new Date(),
): LibraryRecipe[] {
  const season = currentSeason(now);
  const blockedIds = getBlockedRecipeIds(now);
  const flags = getCorrectionFlags(now);
  return library
    .filter((r) => passesSlot(r, slot))
    .filter((r) => passesDietPreference(r, profile))
    .filter((r) => passesMedicalConditions(r, profile))
    .filter((r) => passesPhase(r, profile))
    .filter((r) => passesAllergiesAndDislikes(r, profile))
    .filter((r) => passesSeasonality(r, season))
    .filter((r) => passesCleansingGate(r, profile))
    .filter((r) => passesCorrections(r, slot, blockedIds, flags))
    .sort(byRelevance(profile));
}

/**
 * Filter recipes for a specific component slot (salad / cooked_veg / protein / grain / fruit).
 * Used in the component-based lunch/dinner builder UI.
 */
export function filterRecipesForComponent(
  library: LibraryRecipe[],
  profile: PatientProfile,
  component: ComponentType,
  now: Date = new Date(),
): LibraryRecipe[] {
  const season = currentSeason(now);
  const blockedIds = getBlockedRecipeIds(now);
  const flags = getCorrectionFlags(now);
  return library
    .filter((r) => r.componentType === component)
    .filter((r) => passesDietPreference(r, profile))
    .filter((r) => passesMedicalConditions(r, profile))
    .filter((r) => passesPhase(r, profile))
    .filter((r) => passesAllergiesAndDislikes(r, profile))
    .filter((r) => passesSeasonality(r, season))
    .filter((r) => passesCleansingGate(r, profile))
    .filter((r) => passesCorrectionsByComponent(r, component, blockedIds, flags))
    .sort(byRelevance(profile));
}

/**
 * Filter liquid recipes by sub-category.
 * Cleansing liquids only visible on prescribed cleanse days.
 */
export function filterLiquidsByCategory(
  library: LibraryRecipe[],
  profile: PatientProfile,
  category: LiquidCategory,
  now: Date = new Date(),
): LibraryRecipe[] {
  const season = currentSeason(now);
  return library
    .filter((r) => r.liquidCategory === category)
    .filter((r) => passesDietPreference(r, profile))
    .filter((r) => passesMedicalConditions(r, profile))
    .filter((r) => passesPhase(r, profile))
    .filter((r) => passesAllergiesAndDislikes(r, profile))
    .filter((r) => passesSeasonality(r, season))
    .filter((r) => passesCleansingGate(r, profile))
    .sort(byRelevance(profile));
}

// ─── Filter primitives ───────────────────────────────────────────────────────

function passesSlot(r: LibraryRecipe, slot: MealSlot): boolean {
  return r.slot === slot;
}

function passesDietPreference(r: LibraryRecipe, p: PatientProfile): boolean {
  // Sir's 3-tier diet system. Beef + Pork already absent from DB universally.
  switch (p.diet) {
    case 'vegetarian':
      // No eggs, no fish, no meat
      return r.proteinCategory === 'veg';
    case 'eggetarian':
      // Eggs + veg only
      return r.proteinCategory === 'veg' || r.proteinCategory === 'egg';
    case 'non_vegetarian':
      // All allowed (DB already has no beef/pork)
      return true;
  }
}

function passesMedicalConditions(r: LibraryRecipe, p: PatientProfile): boolean {
  const c = p.conditions;

  // Diabetic tier filtering
  if (c.diabetic === 'severe' && !r.diabetes_safe) return false;
  if (c.diabetic === 'severe' && r.componentType === 'grain') return false;       // zero grain for severe
  if (c.diabetic === 'severe' && r.glycemic_index === 'high') return false;       // hard GI cap
  if (c.diabetic === 'moderate' && r.glycemic_index === 'high') return false;
  if (c.diabetic === 'mild' && r.glycemic_index === 'high') return false;

  // CKD — limits high-protein, certain potassium-heavy items
  if (c.ckd && !r.ckd_safe) return false;

  // Thyroid hypo — limit high-goitrogen raw cruciferous recipes
  if (c.thyroid_hypo && r.goitrogenHigh) return false;

  // Gout / uric acid
  if (c.gout && !r.uric_acid_safe) return false;

  // IBS
  if (c.ibs && !r.ibs_safe) return false;

  // Patch R26 (2026-05-25) — Round 16 Fix 1: Hypertension filter (was DEAD CODE).
  // Codebuff caught: `c.hypertension` field existed in MedicalConditions but
  // was never checked here. India's #1 comorbidity had ZERO algorithmic
  // protection. Default behavior: undefined/true = treat as hypertension-safe
  // (since protocol is naturally low-sodium whole-food), only exclude recipes
  // explicitly tagged `hypertension_safe: false` (high sodium or processed).
  if (c.hypertension && r.hypertension_safe === false) return false;

  return true;
}

function passesPhase(r: LibraryRecipe, p: PatientProfile): boolean {
  // 'all' phase always permitted; otherwise phase must include current.
  if (r.phase.includes('all')) return true;
  return r.phase.includes(p.phase);
}

function passesAllergiesAndDislikes(r: LibraryRecipe, p: PatientProfile): boolean {
  const excluded = new Set([...p.allergies, ...p.dislikes]);
  if (excluded.size === 0) return true;
  return !r.ingredients.some((i) => excluded.has(i.id));
}

function passesSeasonality(r: LibraryRecipe, season: Season): boolean {
  if (!r.seasonality || r.seasonality.length === 0) return true;
  return r.seasonality.includes(season) || r.seasonality.includes('all');
}

/**
 * Cleansing liquids — only show on prescribed cleanse days.
 * Days: 25 (1st liver) · 32 (1st kidney) · 50 (2nd liver) · 60 (2nd kidney) · 75 (3rd liver)
 */
function passesCleansingGate(r: LibraryRecipe, p: PatientProfile): boolean {
  if (r.liquidCategory !== 'cleansing') return true;
  if (!r.supervised) return true;
  // Only show on the matching cleanse day (or +/-1 day grace window)
  if (r.cleanseDay === undefined) return false;
  return Math.abs(p.phaseDay - r.cleanseDay) <= 1;
}

/**
 * Sir's active corrections — by slot.
 * - blockedIds: specific recipe IDs Sir has blocked
 * - blockGrainAtLunch: hide grain recipes from lunch slot
 * - blockDairy: hide recipes whose protein source is dairy-based
 * - limitFruitsToDinner: hide vit-c-fruit recipes outside dinner slot
 */
function passesCorrections(
  r: LibraryRecipe,
  slot: MealSlot,
  blockedIds: Set<string>,
  flags: ReturnType<typeof getCorrectionFlags>,
): boolean {
  if (blockedIds.has(r.id)) return false;
  if (flags.blockGrainAtLunch && r.componentType === 'grain' && slot === 'lunch') return false;
  if (flags.blockDairy && isDairyRecipe(r)) return false;
  if (flags.limitFruitsToDinner && r.componentType === 'vit_c_fruit' && slot !== 'dinner') return false;
  return true;
}

/**
 * Same as above but driven by component (used in PlateBuilder picker).
 */
function passesCorrectionsByComponent(
  r: LibraryRecipe,
  component: ComponentType,
  blockedIds: Set<string>,
  flags: ReturnType<typeof getCorrectionFlags>,
): boolean {
  if (blockedIds.has(r.id)) return false;
  if (flags.blockGrainAtLunch && component === 'grain') return false;
  if (flags.blockDairy && isDairyRecipe(r)) return false;
  return true;
}

function isDairyRecipe(r: LibraryRecipe): boolean {
  // Heuristic: protein source or ingredients reveal dairy presence
  const src = r.proteinSource.toLowerCase();
  if (src.includes('paneer') || src.includes('dahi') || src.includes('buttermilk') || src.includes('curd') || src.includes('probiotic_milk')) return true;
  return r.ingredients.some((i) => {
    const id = i.id.toLowerCase();
    return id.includes('paneer') || id.includes('dahi') || id.includes('buttermilk') || id.includes('milk_') || id.includes('curd');
  });
}

// ─── Sorting ─────────────────────────────────────────────────────────────────

/**
 * Relevance sort:
 *  1. Patient favorites first
 *  2. Sir's Picks next
 *  3. Component recipes before plates (for builder UI)
 *  4. Alphabetic fallback
 */
function byRelevance(p: PatientProfile) {
  const favSet = new Set(p.favoriteRecipeIds);
  return (a: LibraryRecipe, b: LibraryRecipe): number => {
    const aFav = favSet.has(a.id) ? 1 : 0;
    const bFav = favSet.has(b.id) ? 1 : 0;
    if (aFav !== bFav) return bFav - aFav;

    const aPick = a.sirPick ? 1 : 0;
    const bPick = b.sirPick ? 1 : 0;
    if (aPick !== bPick) return bPick - aPick;

    return a.name.en.localeCompare(b.name.en);
  };
}

// ─── Diagnostic helpers (auditability — Sir's directive) ─────────────────────

export interface ExclusionReason {
  recipeId: string;
  reason: string;
}

/**
 * For audit / explainability: returns ALL recipes with the explicit reason
 * each one was kept or excluded. Useful for Sir to verify the engine.
 */
export function explainFilter(
  library: LibraryRecipe[],
  profile: PatientProfile,
  slot: MealSlot,
  now: Date = new Date(),
): { kept: LibraryRecipe[]; excluded: ExclusionReason[] } {
  const kept: LibraryRecipe[] = [];
  const excluded: ExclusionReason[] = [];
  const season = currentSeason(now);

  for (const r of library) {
    if (!passesSlot(r, slot))                       { excluded.push({ recipeId: r.id, reason: `slot mismatch: ${r.slot} ≠ ${slot}` }); continue; }
    if (!passesDietPreference(r, profile))          { excluded.push({ recipeId: r.id, reason: `diet preference: ${r.proteinCategory} not allowed for ${profile.diet}` }); continue; }
    if (!passesMedicalConditions(r, profile))       { excluded.push({ recipeId: r.id, reason: `medical conditions (diabetic=${profile.conditions.diabetic}, ckd=${profile.conditions.ckd}, etc.)` }); continue; }
    if (!passesPhase(r, profile))                   { excluded.push({ recipeId: r.id, reason: `phase mismatch: ${r.phase.join(',')} ≠ ${profile.phase}` }); continue; }
    if (!passesAllergiesAndDislikes(r, profile))    { excluded.push({ recipeId: r.id, reason: `contains allergen or dislike` }); continue; }
    if (!passesSeasonality(r, season))              { excluded.push({ recipeId: r.id, reason: `not in season (${season})` }); continue; }
    if (!passesCleansingGate(r, profile))           { excluded.push({ recipeId: r.id, reason: `cleansing recipe gated to day ${r.cleanseDay}, current day ${profile.phaseDay}` }); continue; }
    kept.push(r);
  }

  return { kept: kept.sort(byRelevance(profile)), excluded };
}

// ─── Convenience: bucket all liquids for a patient ───────────────────────────

/**
 * Returns the unified Liquids Library, bucketed by category, for the patient.
 * Used in the LiquidsBrowser screen.
 */
export function getLiquidsForPatient(
  library: LibraryRecipe[],
  profile: PatientProfile,
  now: Date = new Date(),
): Record<LiquidCategory, LibraryRecipe[]> {
  const categories: LiquidCategory[] = [
    'morning_detox',
    'liquid_phase',
    'antioxidant_juice',
    'antioxidant_soup',
    'green_kashay',
    'cleansing',
  ];

  const result = {} as Record<LiquidCategory, LibraryRecipe[]>;
  for (const cat of categories) {
    result[cat] = filterLiquidsByCategory(library, profile, cat, now);
  }
  return result;
}
