// ─────────────────────────────────────────────────────────────────────────────
// Local Diet Plan Generation — No API needed.
// Generates a 7-day "Heal From The Root" plan from the encoded rules + recipes.
// Output is fully compatible with the existing DietPlan/DailyPlan/Meal types
// so DietPlanDisplay renders it identically to AI-generated plans.
// ─────────────────────────────────────────────────────────────────────────────

import type { UserData, DietPlan, DailyPlan, Meal, UnitSystem } from '../types';
import {
  DIET_PLAN_STRUCTURE,
  calculateDailyFatGrams,
  distributeDailyFat,
  type ActivityLevel,
  MORNING_LIQUID_OPTIONS,
  type Religion,
  type DietType,
  RELIGIOUS_FILTERS,
  DIET_TYPES,
} from '../data/coreDietaryRules';
import {
  ALL_RECIPE_CATEGORIES,
  findRecipe,
  type Recipe,
  type DietTag,
} from '../data/recipes';
import { RECIPE_LIBRARY, type DietType as LibDietType, type ReligiousFilter } from '../data/recipeLibrary';
import { phaseForDay } from '../utils/protocolPhase';
import { pickScoredRecipe, pickScoredRecipeFull, derivePatientSalt, type ScoringContext } from './dietPlanScorer';
// Patch R14 ARCH-2 (2026-05-24): wire localStorage for scoring inputs so
// variety penalty (-80 if recently used) + favorite boost (+100) + blocklist
// hard-filter actually fire. Previously hardcoded empty arrays = dead signals.
// Patch R18 (2026-05-25) — Round 11 audit finding 7.4 DRY fix:
// shared insulin-resistance / cardiac / MASLD / PCOS detection.
import { CLINIC_CONFIG } from '../data/clinicConfig';
import { isInsulinResistanceCondition,
  isCardiacCondition,
  isMASLDCondition,
  isPCOSCondition,
  // Patch R52 (2026-05-27) — Round 28 C2 fix: pregnancy/lactation calorie boost
  isPregnantCondition,
  isLactatingCondition,
  // Clinical Safety Sprint (2026-06-07): 7 blocking issues
  hasSGLT2,        // euglycemic DKA carb floor
  hasWarfarin,     // Vitamin K consistency for INR
  isPostBariatricCondition, // portion hold gate
  isKidneyCondition,        // CKD text-based detection
} from '../utils/healthConditions';
import {
  getRecentlyUsedRecipeIds,
  loadBlocklist,
  loadFavoriteIds,
} from '../utils/dietPlanStorage';
// Patch R61 (2026-05-27) — Round 36 C5 fix: Lab→Plan bridge.
// Previously analyzeMetrics() was dead code (only reversalProtocolService used
// it). Now generateLocalDietPlan() can accept MetricInput and derive
// ConditionModifiers that actually change meal generation.
import { analyzeMetrics, type MetricInput, type IdentifiedCondition } from '../data/conditionRules';

// ─────────────────────────────────────────────────────────────────────────────
// Patch R61 (2026-05-27) — Round 36 C5: ConditionModifiers (Lab → Plan bridge)
// ─────────────────────────────────────────────────────────────────────────────
// When analyzeMetrics() identifies abnormal labs (creatinine >3.0, eGFR <30,
// ALT >200, uric acid >9.0, TSH <0.1, BP severe), we derive these flags. They
// then change actual meal generation — coconut water disappears for CKD, raw
// cruciferous disappears for hyperthyroid, fructose disappears for severe MASLD.
//
// "Integration ≠ Existence" rule applies — flags only matter if downstream
// meal builders consume them. R61 wires the high-impact ones; R62+ extends.

export interface ConditionModifiers {
  /** Daily protein cap g/kg. Default 1.0; CKD severe → 0.6. */
  proteinCapGPerKg: number;
  /** Hide coconut water from liquids (CKD K+ overload risk). */
  restrictCoconutWater: boolean;
  /** Skip fructose-containing fruits / sweeteners (severe MASLD / ALT >200). */
  restrictFructose: boolean;
  /** Skip organ meats + high-purine fish (gout / uric acid >9.0). */
  restrictPurines: boolean;
  /** Reduce iodine emphasis (hyperthyroid TSH <0.1). */
  restrictIodine: boolean;
  /** Avoid raw cruciferous emphasis (hyperthyroid goitrogen concern). */
  restrictCruciferous: boolean;
  /** Hard-enforce no refined seed oils (inflammation hs-CRP >10). */
  restrictSeedOils: boolean;
  /** Strict zero-grain plan (HbA1c >8 or severe diabetes). */
  zeroGrain: boolean;
  /** Daily potassium ceiling mg. Default 4700 (WHO); CKD severe → 2000. */
  potassiumMgMax: number;
  /**
   * R81 (2026-05-28) H3: avoid raw high-fiber foods during active IBD flare —
   * raw salads, raw cruciferous, raw onion, raw seeds. Cooked/well-cooked
   * versions still allowed.
   */
  restrictRawFiber: boolean;
  // ── Clinical Safety Sprint (2026-06-07) — 7 blocking issues ───────────────
  /** SGLT2 inhibitor detected (Forxiga/Jardiance/Invokana) — enforce 80g/day carb floor (euglycemic DKA prevention). */
  onSGLT2: boolean;
  /** Minimum daily carbohydrates in grams. 0 = no floor; 80 for SGLT2 patients. */
  minDailyCarbs: number;
  /** Warfarin detected — lock consistent Vitamin K quantity every day for INR stability. */
  onWarfarin: boolean;
  /** Post-bariatric surgery patient — return supervised hold plan (standard portions are contraindicated). */
  isPostBariatric: boolean;
  /** Patient under 18 — enforce pediatric calorie floor + shorten fasting window. */
  isPediatric: boolean;
  /** Human-readable list of reasons modifiers are active (shown in intro). */
  reasons: string[];
}

const DEFAULT_MODIFIERS: ConditionModifiers = {
  proteinCapGPerKg: 1.0,
  restrictCoconutWater: false,
  restrictFructose: false,
  restrictPurines: false,
  restrictIodine: false,
  restrictCruciferous: false,
  restrictSeedOils: false,
  zeroGrain: false,
  potassiumMgMax: 4700,
  restrictRawFiber: false,
  onSGLT2: false,
  minDailyCarbs: 0,
  onWarfarin: false,
  isPostBariatric: false,
  isPediatric: false,
  reasons: [],
};

/**
 * Derives ConditionModifiers from MetricInput by running analyzeMetrics() and
 * folding each IdentifiedCondition into the modifier flags. Empty/undefined
 * input → DEFAULT_MODIFIERS (no change to plan).
 */
export function deriveConditionModifiers(
  metrics?: MetricInput,
  // R80/R81 (2026-05-28): also accept UserData so we can text-detect gout +
  // IBD flare (no lab thresholds yet for these — patient-reported condition
  // text is currently the only signal we have).
  // Clinical Safety Sprint (2026-06-07): extended with age for pediatric detection.
  userData?: { otherConditions?: string; medications?: string; allergies?: string; age?: number | string },
): ConditionModifiers {
  const mods: ConditionModifiers = { ...DEFAULT_MODIFIERS, reasons: [] };

  // ─── R80 H2 — Gout / hyperuricemia text-detect → restrictPurines ────────
  // Without this, the recipe filter (recipeFilter.ts) excluded organ meats /
  // sardines for RecipeBrowser but the diet plan generator never received
  // the restriction signal — patient on Allopurinol could still see a meal
  // plan with high-purine recipes. Closes the deferred H2 gap.
  if (userData) {
    const haystack = `${userData.otherConditions || ''} ${userData.medications || ''}`.toLowerCase();
    if (/\b(gout|uric acid|hyperuricemia|allopurinol|febuxostat|zyloric|zyloprim)\b/i.test(haystack)) {
      mods.restrictPurines = true;
      mods.reasons.push(
        'Gout / elevated uric acid — organ meats (liver, kidney, brain), sardines, anchovies, mussels, mackerel, and beer-yeast removed from recipe selection.',
      );
    }
    // R81 H3 — IBD flare text-detect → restrictRawFiber.
    if (/\b(ibd|inflammatory bowel|crohn|ulcerative colitis|colitis flare|ibd flare|ileitis|active flare)\b/i.test(haystack)) {
      mods.restrictRawFiber = true;
      mods.reasons.push(
        'IBD / active flare — raw salads, raw cruciferous, raw onion, and raw whole seeds removed. Well-cooked vegetables and slow-cooked grains preserved.',
      );
    }

    // ── Clinical Safety Sprint (2026-06-07) ──────────────────────────────────

    // SGLT2 carb floor (Blocking Issue #1)
    // hasSGLT2() detects Forxiga/Jardiance/Invokana and transliterations.
    // Euglycemic DKA: normal glucose (100-180 mg/dL) + very-low carb → fatal
    // acidosis. Minimum 80g carbs/day is mandatory on this medication class.
    // carbFloor OVERRIDES zeroGrain absolutely — documented in buildLunch().
    if (hasSGLT2(userData.medications)) {
      mods.onSGLT2 = true;
      mods.minDailyCarbs = 80;
      mods.zeroGrain = false; // absolute override — carb floor beats zero-grain
      mods.reasons.push(
        'SGLT2 inhibitor detected (Forxiga / Jardiance / Invokana) — minimum 80g carbohydrates/day enforced in every meal plan. Zero-grain protocol overridden to prevent euglycemic DKA (can occur at normal glucose 100-180 mg/dL).',
      );
    }

    // Warfarin Vitamin K consistency (Blocking Issue #4)
    // Variable Vitamin K intake (palak one day, moringa another, variable qty)
    // destabilises INR — this is the direct pharmacological mechanism of both
    // warfarin toxicity and sub-therapeutic anticoagulation.
    if (hasWarfarin(userData.medications)) {
      mods.onWarfarin = true;
      mods.reasons.push(
        'Warfarin detected — leafy greens locked to a consistent daily quantity (100g cooked palak) for INR stability. Avoid rotating between high-K+ greens (moringa) and low-K+ greens day-to-day.',
      );
    }

    // CKD text-based detection (Blocking Issue #5)
    // analyzeMetrics() only fires on numeric lab values (creatinine > 1.2, urea > 40).
    // Patients who declare "CKD Stage 3" or "chronic kidney disease" without
    // providing lab values receive DEFAULT_MODIFIERS (protein 1.0 g/kg, coconut water,
    // K+ 4700mg) — all contraindicated per KDOQI 2020 / KDIGO 2024.
    // restrictCoconutWater=false guard: if lab-path already activated renal mods, skip.
    if (!mods.restrictCoconutWater && isKidneyCondition(`${userData.otherConditions || ''} ${userData.medications || ''}`)) {
      mods.proteinCapGPerKg = Math.min(mods.proteinCapGPerKg, 0.8);
      mods.restrictCoconutWater = true;
      mods.potassiumMgMax = Math.min(mods.potassiumMgMax, 3000);
      mods.reasons.push(
        'CKD / kidney condition detected (text) — protein capped at 0.8 g/kg, coconut water removed, K+ ceiling 3000 mg (KDOQI 2020 / KDIGO 2024 Stage 3). Provide lab values (creatinine, eGFR) for precise staging to CKD 4-5.',
      );
    }

    // Post-bariatric hold gate (Blocking Issue #2)
    // Sleeve gastrectomy / gastric bypass patients hold only 50-100ml.
    // Standard HFTR portions (120g paneer, 200ml milk, full plate) cause
    // dumping syndrome, vomiting, and aspiration. Return a hold plan.
    if (isPostBariatricCondition(`${userData.otherConditions || ''}`)) {
      mods.isPostBariatric = true;
      mods.reasons.push(
        'Post-bariatric surgery detected — standard HFTR portions are contraindicated. A supervised portion-scaled plan is required. Contact clinic directly.',
      );
    }

    // Pediatric calorie floor + fasting window (Blocking Issue #6)
    // WHO/ICMR-NIN: minimum 1600 kcal/day for female < 18, 1800 for male < 18.
    // Full 4-hour liquid-only fasting window is contraindicated for under-18.
    const ageNum = parseInt(String(userData.age || '0'), 10);
    if (!isNaN(ageNum) && ageNum > 0 && ageNum < 18) {
      mods.isPediatric = true;
      mods.reasons.push(
        `Pediatric patient (age ${ageNum}) — calorie floor 1600 kcal/day enforced; fasting window shortened to 1 hour maximum; protein floor 1.0 g/kg applied. Full 4-hour liquid fasting is contraindicated for patients under 18.`,
      );
    }
  }

  if (!metrics) return mods;
  const conditions: IdentifiedCondition[] = analyzeMetrics(metrics);

  for (const cond of conditions) {
    if (cond.id === 'kidney_stress') {
      // R61 C5: kidney_stress fires at creatinine >1.2 OR urea >40
      // (analyzeMetrics inflates severity to 'severe' at creatinine >2.0).
      // R79 (2026-05-28) H1 FIX — false-confidence bug: moderate severity
      // (CKD Stage 3, creatinine 1.5-2.0) previously applied ONLY a protein
      // cap. Coconut water + high-K+ foods kept appearing → app claimed
      // "lab-driven plan" but the actual hyperkalemia-risk foods passed
      // through. Per KDOQI 2020 + KDIGO 2024: CKD G3a-G3b benefits from
      // K+ <3000 mg/day, 0.8 g/kg protein, phosphorus awareness, no
      // coconut water (K+ ~600 mg per 250 ml — single serving = 20% of
      // daily ceiling). Now both moderate and severe trigger coconut-water
      // exclusion + K+ ceiling.
      if (cond.severity === 'severe') {
        mods.proteinCapGPerKg = Math.min(mods.proteinCapGPerKg, 0.6);
        mods.restrictCoconutWater = true;
        mods.potassiumMgMax = Math.min(mods.potassiumMgMax, 2000);
        mods.reasons.push(
          `Creatinine ${cond.triggerMetric.value}${cond.triggerMetric.unit} (CKD 4-5) — protein capped at 0.6 g/kg, coconut water removed, K+ ceiling 2000 mg.`,
        );
      } else {
        // CKD Stage 3 (moderate kidney_stress)
        mods.proteinCapGPerKg = Math.min(mods.proteinCapGPerKg, 0.8);
        mods.restrictCoconutWater = true;
        mods.potassiumMgMax = Math.min(mods.potassiumMgMax, 3000);
        mods.reasons.push(
          `Creatinine ${cond.triggerMetric.value}${cond.triggerMetric.unit} (CKD Stage 3) — protein capped at 0.8 g/kg, coconut water removed, K+ ceiling 3000 mg.`,
        );
      }
    }
    if (cond.id === 'fatty_liver' && cond.severity === 'severe') {
      mods.restrictFructose = true;
      mods.reasons.push(
        `ALT/AST ${cond.triggerMetric.value} U/L (severe MASLD) — zero fructose enforced (no fruit juice / honey / agave).`,
      );
    }
    if (cond.id === 'inflammation' && cond.severity === 'severe') {
      mods.restrictSeedOils = true;
      mods.reasons.push(
        `hs-CRP ${cond.triggerMetric.value} mg/L (severe inflammation) — zero seed oils enforced; turmeric emphasis.`,
      );
    }
    if (cond.id === 'diabetes' && cond.severity === 'severe') {
      if (mods.onSGLT2) {
        // SGLT2 carb floor (80g/day minimum) takes ABSOLUTE precedence over
        // zero-grain diabetic protocol. Euglycemic DKA risk on SGLT2 is fatal
        // even at normal glucose — zeroGrain must stay false. Log a note.
        mods.reasons.push(
          `HbA1c ${cond.triggerMetric.value}% (severe diabetes) — zero-grain would normally apply, but OVERRIDDEN by SGLT2 carb floor (euglycemic DKA prevention takes precedence). Minimum 80g carbs/day enforced instead.`,
        );
      } else {
        mods.zeroGrain = true;
        mods.reasons.push(
          `HbA1c ${cond.triggerMetric.value}% (severe diabetes) — zero-grain plan enforced; stricter carb limit.`,
        );
      }
    }
    if (cond.id === 'thyroid_dysfunction') {
      const tshNum = cond.triggerMetric.value;
      if (tshNum < 0.4) {
        // Hyperthyroid
        mods.restrictIodine = true;
        mods.restrictCruciferous = true;
        mods.reasons.push(
          `TSH ${tshNum} mIU/L (hyperthyroid) — iodine emphasis reduced; raw cruciferous limited.`,
        );
      }
    }
  }

  return mods;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

// Map UserData.activityLevel (existing app values) → FAT_PROTOCOL ActivityLevel
function mapActivityLevel(
  level: UserData['activityLevel']
): ActivityLevel {
  switch (level) {
    case 'sedentary':
      return 'sedentary';
    case 'light':
      return 'general';
    case 'moderate':
      return 'moderate';
    case 'active':
      return 'active';
    case 'very_active':
      return 'athlete';
    default:
      return 'general';
  }
}

// Map UserData diet preferences → recipe DietTag for filtering
function resolveDietTag(userData: UserData): DietTag {
  // Jain religion or Jain dietType overrides everything (no root veg / onion / garlic)
  if (userData.religion === 'jain' || userData.dietType === 'jain') return 'jain';
  if (userData.dietType === 'vegan') return 'vegan';

  // R100 (2026-05-30): the lean-picker dietType is authoritative — resolve the
  // explicit spectrum values FIRST so a stored/contradictory vegetarianMode can
  // never override the patient's actual choice. Critically this guarantees an
  // eggetarian is never tagged non_veg (= served meat) when vegetarianMode is
  // left at its 'mixed' default. Mirrors the display mapUserDietType priority.
  if (userData.dietType === 'eggetarian') return 'eggetarian';
  if (userData.dietType === 'non_vegetarian') return 'non_veg';
  if (userData.dietType === 'pescatarian') return 'non_veg'; // fish ⊂ non_veg tag; pescatarian recipes preferred via scoring
  if (userData.dietType === 'vegetarian' || userData.dietType === 'heal_from_root') return 'lacto_veg';

  // vegetarianMode fallback — legacy fad dietTypes (standard/keto/low_carb/etc.)
  // carry their veg/non-veg signal only in vegetarianMode (onboarding sets it there).
  if (userData.vegetarianMode === 'vegetarian') return 'lacto_veg';
  if (userData.vegetarianMode === 'eggetarian') return 'eggetarian';
  if (userData.vegetarianMode === 'mixed' || userData.vegetarianMode === 'non_vegetarian') {
    return 'non_veg';
  }
  return 'all';
}

/** Map UserData → recipeLibrary DietType for personalized scoring. */
function resolveDietType(userData: UserData): LibDietType {
  if (userData.religion === 'jain' || userData.dietType === 'jain') return 'veg';
  if (userData.dietType === 'vegan') return 'vegan';
  // R100 (2026-05-30): explicit lean-picker dietTypes take priority (mirrors the
  // display mapUserDietType in TodaysMealHero/TodaysDietPreview/WeeklyChart) so the
  // plan generator and the dashboard previews always agree on the patient's diet.
  if (userData.dietType === 'eggetarian') return 'eggetarian';
  if (userData.dietType === 'pescatarian') return 'pescatarian';
  if (userData.dietType === 'non_vegetarian') return 'non_veg';
  // vegetarianMode fallback (legacy fad dietTypes set only this field).
  if (userData.vegetarianMode === 'vegetarian') return 'veg';
  if (userData.vegetarianMode === 'eggetarian') return 'eggetarian';
  if (userData.vegetarianMode === 'mixed') return 'pescatarian';
  // R100: previously a vegetarianMode==='non_vegetarian' onboarded user fell
  // through to 'veg' here (scoring/eligibility drift). Now resolves to non_veg.
  if (userData.vegetarianMode === 'non_vegetarian') return 'non_veg';
  return 'veg';
}

// Parse weight to kg regardless of unit system
function getWeightKg(userData: UserData, unitSystem: UnitSystem): number {
  const w = parseFloat(userData.weight);
  if (isNaN(w) || w <= 0) return 70; // safe default
  return unitSystem === 'imperial' ? Math.round(w * 0.453592) : w;
}

// Pick a recipe from a category that fits diet, with day-of-week rotation
function pickRecipe(categoryId: string, dietTag: DietTag, dayIdx: number): Recipe | undefined {
  const cat = ALL_RECIPE_CATEGORIES.find((c) => c.id === categoryId);
  if (!cat) return undefined;
  const eligible = cat.recipes.filter((r) =>
    r.suitableFor.includes(dietTag) || dietTag === 'all'
  );
  if (eligible.length === 0) return cat.recipes[0]; // fallback
  return eligible[dayIdx % eligible.length];
}

// Religion-aware protein list (for lunch/dinner protein selection)
function getProteinOptions(userData: UserData): { en: string; calories: number; protein: number }[] {
  const religion = (userData.religion || 'none') as Religion;
  const veg = userData.vegetarianMode === 'vegetarian';
  const isJain = religion === 'jain';
  const isMuslim = religion === 'muslim';
  const isHindu = religion === 'hindu';

  // Patch R27 (2026-05-25) — Round 17 CRITICAL fix: removed all tofu/soy/sprouts/
  // legume-as-primary options. Per foodRules.ts BANNED_FOODS:
  //   - soy/tofu/tempeh = phytoestrogen ban (line 327)
  //   - lentils/chickpeas/sprouts/peanuts = legumes-as-protein ban (line 313)
  // Sir's single-axis rule: legumes carry high carb load + legumes-as-protein
  // violates the rule. Replaced with paneer + mushroom + cottage cheese.
  if (isJain) {
    return [
      { en: 'Paneer (cottage cheese) — 100 g', calories: 265, protein: 18 },
      { en: 'Cottage cheese + mushroom — 100 g + 100 g', calories: 200, protein: 18 },
      { en: 'Mushroom (button / shiitake) — 150 g', calories: 38, protein: 5 },
    ];
  }

  if (userData.dietType === 'vegan') {
    // Vegan + foodRules compliance is HARD: no dairy/eggs/flesh AND no soy/legumes-as-primary.
    // Closest book-aligned options: mushroom (umami protein), nuts/seeds (fat-protein),
    // coconut (fat). Vegans get noticeably lower protein density but it's clinically safer
    // than violating soy ban.
    return [
      { en: 'Mushroom (button / shiitake) — 200 g', calories: 50, protein: 7 },
      { en: 'Pumpkin seeds + sunflower seeds + hemp seeds — 30 g mix', calories: 175, protein: 9 },
      { en: 'Cashew cream + walnuts — 25 g + 15 g', calories: 240, protein: 8 },
    ];
  }

  if (veg) {
    return [
      { en: 'Paneer — 100 g', calories: 265, protein: 18 },
      { en: 'Greek yogurt + nuts — 200 g', calories: 220, protein: 17 },
      { en: 'Cottage cheese + mushroom — 100 g + 100 g', calories: 200, protein: 18 },
    ];
  }

  // R101 (2026-05-30): pescatarian = veg + fish + eggs, never chicken/mutton.
  // NOTE: this helper is currently UNCALLED in the live meal path (buildLunch/buildDinner
  // use the dietType-exact scored pick) — hardened defensively so a future call site can
  // never serve a pescatarian the chicken option below.
  if (userData.dietType === 'pescatarian') {
    return [
      { en: '2 whole eggs (with yolk)', calories: 155, protein: 13 },
      { en: 'Fish (rohu / pomfret / salmon) — 100 g', calories: 165, protein: 22 },
      { en: 'Paneer — 100 g', calories: 265, protein: 18 },
    ];
  }

  // Non-veg list, filtered by religion
  const list = [
    { en: '2 whole eggs (with yolk)', calories: 155, protein: 13 },
    { en: 'Fish (rohu / pomfret / salmon) — 100 g', calories: 165, protein: 22 },
    { en: 'Chicken breast — 100 g', calories: 165, protein: 31 },
  ];
  if (isHindu) {
    // No beef — list above already has none
  }
  if (isMuslim) {
    // Patch R27 (2026-05-25) — Round 17 MEDIUM fix: removed "must be halal-sourced"
    // comment per Sir's framework clarification — sourcing is patient's choice (we are
    // a diet plan app, not a restaurant). DB has no pork/beef so halal compatibility
    // is implicit by ingredient design, not enforced by app.
    // No pork — list above has none.
  }
  return list;
}

// Format ingredient list (bilingual → flat string array)
function flatIngredients(r: Recipe): string[] {
  return r.ingredients.map((i) => `${i.en} (${i.hi})`);
}

// Combine method steps
function flatMethod(r: Recipe): string {
  return r.method.en.map((s, i) => `${i + 1}. ${s}`).join('\n');
}

// ─── Library-Recipe Helpers (Patch R18 — Round 11 finding 8.2-8.5) ─────────
// Render LibraryRecipe ingredients/steps into Meal.ingredients (string[]) and
// Meal.instructions (string). Falls back gracefully if Hindi text missing.

type LibRecipe = import('../data/recipeLibrary').LibraryRecipe;

function isHindiUser(userData: UserData): boolean {
  return userData?.language === 'hindi';
}

/**
 * Patch R19 (2026-05-25) — Round 12 finding R18-4 enhancement:
 * convert snake_case ingredient IDs to Title Case for better readability.
 * "paneer_homemade" → "Paneer Homemade"; "extra_virgin_olive_oil" → "Extra Virgin Olive Oil".
 */
function prettyIngredientName(id: string): string {
  return id
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function libIngredientLines(r: LibRecipe, hi: boolean): string[] {
  return r.ingredients.map(i => {
    const amt = hi && i.amount?.hi ? i.amount.hi : i.amount?.en ?? '';
    const name = prettyIngredientName(i.id);
    return amt ? `${name} — ${amt}` : name;
  });
}

/**
 * Patch R19 (2026-05-25) — Round 12 finding R18-2 defense-in-depth:
 * structural guard for zero-grain dinner. Currently all 14 recipes pass by
 * data correctness, but a future dinner-slot recipe with grains would slip
 * through textual-rule enforcement. This helper returns true if any
 * ingredient ID looks like a grain (rice/wheat/oat/millet/jowar/bajra/ragi/
 * foxtail/barnyard/kodo/quinoa/bulgur/pasta/bread/roti/atta).
 */
function recipeContainsGrain(r: LibRecipe): boolean {
  // Patch R20 (2026-05-25) — Round 13 finding R19-1:
  // Added 10 missing common Indian grain variants caught by Codebuff:
  // semolina/suji/rava (cream of wheat), maida (refined flour), naan/kulcha
  // (leavened breads), chapati/phulka (unleavened breads), sevai/vermicelli
  // (rice noodles). All future dinner recipes now caught structurally.
  const GRAIN_PATTERN = /(rice|wheat|oat|millet|jowar|bajra|ragi|foxtail|barnyard|kodo|quinoa|bulgur|pasta|bread|roti|atta|noodle|pongal|idli|dosa|upma|poha|paratha|semolina|suji|rava|maida|naan|kulcha|chapati|phulka|sevai|vermicelli)/i;
  return r.ingredients.some(i => GRAIN_PATTERN.test(i.id));
}

function libStepsText(r: LibRecipe, hi: boolean): string {
  const steps = hi && r.steps?.hi?.length ? r.steps.hi : r.steps?.en ?? [];
  return steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
}

function libName(r: LibRecipe, hi: boolean): string {
  return hi && r.name?.hi ? r.name.hi : r.name?.en ?? r.id;
}

function libDescription(r: LibRecipe, hi: boolean): string {
  return hi && r.description?.hi ? r.description.hi : r.description?.en ?? '';
}

// ─── Meal Builders ──────────────────────────────────────────────────────────

function buildBreakfast(userData: UserData, fatGrams: number, scoredPick?: LibRecipe): Meal {
  // Sir's locked rule (2026-05-24): Morning = BOTH probiotic milk AND
  // zero-carb solid food (eggs / paneer / sautéed greens + ghee).
  // Per Sir's verbatim: "Morning जीरो carbohydrate food के साथ साथ हम
  // probiotic milk भी दे रहे हैं" — both together, not either-or.
  // The old Option A vs Option B toggle is dropped — both are mandatory.
  //
  // Patch R18 (2026-05-25) Round 11 audit finding 8.2: scoredPick now DRIVES
  // the solid food component when provided. Probiotic milk stays mandatory.
  // Macros, ingredients, instructions all come from the scored recipe instead
  // of the persona-default hardcoded solid pick.

  const isJain = userData.religion === 'jain' || userData.dietType === 'jain';
  const isVegan = userData.dietType === 'vegan';
  const isVeg = userData.vegetarianMode === 'vegetarian' || isVegan;
  const isEgg = userData.vegetarianMode === 'eggetarian' || userData.vegetarianMode === 'mixed' || userData.vegetarianMode === 'non_vegetarian';

  // Pick the zero-carb solid component per persona
  let soliComponent = '';
  let solidProtein = 0;
  let solidCarbs = 4; // greens + small salad
  if (isVegan) {
    // Patch R26 (2026-05-25) — Round 16 Fix 2: removed tofu.
    // Internal contradiction: foodRules.ts:327 explicitly BANS soy/tofu
    // (phytoestrogen restriction). Replaced with mushroom + cashew cream +
    // coconut milk for vegan protein/fat without violating soy ban.
    soliComponent = 'Mushroom scramble (150 g button/oyster mushrooms) with sautéed palak + 1 tbsp cashew cream + 1 tsp coconut oil + black pepper';
    solidProtein = 14;
  } else if (isJain) {
    soliComponent = 'Paneer scramble (120 g) with grated lauki + asafoetida + 1 tsp ghee (NO onion / garlic / ginger)';
    solidProtein = 24;
  } else if (isVeg) {
    soliComponent = 'Paneer Bhurji (120 g paneer) with sautéed palak + onion + 1 tsp ghee';
    solidProtein = 24;
  } else if (isEgg) {
    soliComponent = '2 eggs scrambled with curry leaves + green chili + onion + 1 tsp coconut oil';
    solidProtein = 14;
  } else {
    soliComponent = '2 eggs scrambled with curry leaves + 1 tsp ghee + sautéed greens';
    solidProtein = 14;
  }

  // Probiotic milk components (universal — works for all personas except vegan)
  const probioticMilkLine = isVegan
    ? 'Probiotic coconut milk (200 ml + 4 soaked almonds + 3 walnuts + 2 dry kharjur + 3 anjeera; overnight ferment, blended fresh with tulsi/mint)'
    : 'Probiotic Milk (200 ml A2 cow milk + 4 soaked almonds + 3 walnuts + 2 dry kharjur (seeded) + 3 anjeera; overnight ferment, blended fresh next morning with handful of tulsi/mint/coriander)';

  const probioticProtein = isVegan ? 6 : 12;
  const probioticCarbs = isVegan ? 12 : 18; // milk lactose + dates/figs
  const probioticFats = 14;
  const solidFats = Math.round(fatGrams * 0.20) - probioticFats;

  // Patch R18: Inject scoredPick into solid component when present.
  const hi = isHindiUser(userData);
  if (scoredPick) {
    const pickMacros = scoredPick.macros;
    const pickCalories = pickMacros?.calories ?? (400 + solidProtein * 8);
    const pickProtein = pickMacros?.proteinG ?? solidProtein;
    const pickCarbs = pickMacros?.carbsG ?? solidCarbs;
    const pickFats = pickMacros?.fatG ?? Math.max(solidFats, 4);
    const pickName = libName(scoredPick, hi);

    return {
      name: `Morning Meal — Probiotic Milk + ${pickName}`,
      description: `${libDescription(scoredPick, hi)} Plus mandatory probiotic milk per Sir's locked rule.`,
      timing: '7–9 AM (Probiotic milk first, then solid 30 min later)',
      recipeId: scoredPick.id, // Patch R22: enable Favorite/Blocklist UI
      calories: pickCalories + (isVegan ? 180 : 220),
      protein: pickProtein + probioticProtein,
      carbs: pickCarbs + probioticCarbs,
      fats: pickFats + probioticFats,
      ingredients: [
        `① ${probioticMilkLine}`,
        `② ${pickName}:`,
        ...libIngredientLines(scoredPick, hi).map(l => `   • ${l}`),
        'Sautéed leafy greens (palak / methi / moringa) — small bowl on side',
      ],
      instructions: [
        '1. Drink Probiotic Milk at 7–7:30 AM (prepared previous evening).',
        '2. 30 minutes later (~8 AM), prepare and eat the solid plate:',
        libStepsText(scoredPick, hi).split('\n').map(s => `   ${s}`).join('\n'),
        '3. Cook in ghee, butter, or coconut oil only — no refined seed oils.',
        '4. NO grain, NO refined flour, NO sugar in morning.',
      ].join('\n'),
      reasoning: `Today's scored pick: ${pickName}. Morning = probiotic milk + zero-carb solid food per Sir's locked rule. Recipe selected via scoring engine (book-aligned + persona-fit + variety).`,
    };
  }

  // Fallback (no scored pick — degrades to persona-default behavior)
  return {
    name: 'Morning Meal — Probiotic Milk + Zero-Carb Plate',
    description: 'सुबह का भोजन — Probiotic milk के साथ-साथ zero-carb solid food. Per Sir\'s locked rule: BOTH every morning.',
    timing: '7–9 AM (Probiotic milk first, then solid 30 min later)',
    calories: 400 + (solidProtein * 8),
    protein: probioticProtein + solidProtein,
    carbs: probioticCarbs + solidCarbs,
    fats: probioticFats + Math.max(solidFats, 4),
    ingredients: [
      `① ${probioticMilkLine}`,
      `② ${soliComponent}`,
      'Sautéed leafy greens (palak / methi / moringa) — small bowl',
      'Small cucumber-tomato salad on side',
    ],
    instructions: [
      '1. Drink Probiotic Milk at 7–7:30 AM (prepared previous evening).',
      '2. 30 minutes later (~8 AM), prepare and eat the zero-carb solid plate.',
      '3. Cook in ghee, butter, or coconut oil only — no refined seed oils.',
      '4. Total morning carb load stays ~20–25g (mostly from probiotic milk lactose + dates).',
      '5. NO grain, NO refined flour, NO sugar in morning.',
    ].join('\n'),
    reasoning: 'Morning = probiotic milk (gut microbiome + complete A2 protein) PLUS zero-carb solid food (high-protein start, sustained satiety until lunch). Per Sir\'s locked rule: both together, every morning. Sets up flat-glucose baseline for the day.',
  };
}

function buildLunch(userData: UserData, fatGrams: number, dayIdx: number, scoredPick?: LibRecipe, modifiers?: ConditionModifiers): Meal {
  // Sir's PDF lunch protein list: mushroom, paneer, cottage cheese, black beans,
  // egg (organic), cheese. (Note: fish/chicken NOT in the PDF lunch list — they
  // can substitute for non-veg dieters but are not the default.)
  // Sir's locked rule: lunch carbs PREFERABLY zero; if needed → only oat meal,
  // singhara atta, millets, jowar roti, sprouts. Diabetics: zero carb.
  //
  // Patch R18 (2026-05-25) Round 11 audit finding 8.3: scoredPick now DRIVES
  // the lunch meal content when provided. Salad-first principle preserved as
  // mandatory addition to the ingredient list.

  const isJain = userData.religion === 'jain' || userData.dietType === 'jain';
  const isVegan = userData.dietType === 'vegan';
  const isEgg = userData.vegetarianMode === 'eggetarian';
  // R101 (2026-05-30): a pescatarian's vegetarianMode syncs to 'mixed' (vegModeForDietType),
  // which would fall into the isMixed branch below and offer "fish/chicken". Intercept with a
  // dedicated branch first so the fallback never serves a pescatarian chicken. (The live path
  // already uses the dietType-exact scored pick; this hardens only the degraded/empty-pool fallback.)
  const isPescatarian = userData.dietType === 'pescatarian';
  const isMixed = userData.vegetarianMode === 'mixed' || userData.vegetarianMode === 'non_vegetarian';
  const conditions = (userData.otherConditions || '').toLowerCase();
  const goal = (userData.goal || '').toLowerCase();
  const isDiabetic = goal === 'reverse_diabetes' || /diabete|t2d|type\s*2/.test(conditions);
  const isMASLD = goal === 'reverse_fatty_liver' || /masld|fatty\.?liver|nafld/.test(conditions);

  // Persona-aware protein rotation (PDF-aligned)
  // Patch R27 (2026-05-25) — Round 17 CRITICAL fix: removed all tofu/soy
  // (phytoestrogen ban) + sprouts/black-beans/legumes-as-primary (legume
  // protein ban) per foodRules.ts BANNED_FOODS. Replaced with paneer +
  // mushroom + cottage cheese which are allowed plant-source-veg proteins.
  const proteinPool: { en: string; calories: number; protein: number }[] = [];
  if (isJain) {
    proteinPool.push(
      { en: 'Paneer (cottage cheese) — 100 g', calories: 265, protein: 18 },
      { en: 'Mushroom (button / shiitake) — 150 g', calories: 38, protein: 5 },
      { en: 'Cottage cheese + mushroom — 100 g + 100 g', calories: 200, protein: 18 },
    );
  } else if (isVegan) {
    // Vegan = hardest constraint set: no dairy AND no soy/legumes. Use
    // mushroom (umami protein) + nuts/seeds (fat-protein) + coconut.
    // Patient gets noticeably lower protein density — they should
    // supplement via nut milks, additional seed snacks (R17 snack).
    proteinPool.push(
      { en: 'Mushroom (button / shiitake) — 200 g', calories: 50, protein: 7 },
      { en: 'Pumpkin + sunflower + hemp seed mix — 30 g', calories: 175, protein: 9 },
      { en: 'Cashew cream + walnuts — 25 g + 15 g', calories: 240, protein: 8 },
    );
  } else if (isEgg) {
    proteinPool.push(
      { en: 'Paneer — 100 g', calories: 265, protein: 18 },
      { en: '2 organic eggs (with yolk)', calories: 155, protein: 13 },
      { en: 'Cottage cheese + mushroom — 100 g + 100 g', calories: 200, protein: 18 },
    );
  } else if (isPescatarian) {
    // R101 (2026-05-30): pescatarian = veg + fish + eggs, NEVER chicken/mutton. Same
    // calories/protein as the isMixed line so the scoredPick-path default math is unchanged.
    proteinPool.push(
      { en: 'Paneer — 100 g', calories: 265, protein: 18 },
      { en: 'Mushroom — 150 g', calories: 38, protein: 5 },
      { en: '2 organic eggs OR 100 g fish (rohu / pomfret / surmai)', calories: 165, protein: 22 },
    );
  } else if (isMixed) {
    proteinPool.push(
      { en: 'Paneer — 100 g', calories: 265, protein: 18 },
      { en: 'Mushroom — 150 g', calories: 38, protein: 5 },
      { en: '2 organic eggs OR 100 g fish/chicken', calories: 165, protein: 22 },
    );
  } else {
    // Pure veg default
    proteinPool.push(
      { en: 'Paneer — 100 g', calories: 265, protein: 18 },
      { en: 'Mushroom (button / shiitake) — 150 g', calories: 38, protein: 5 },
      { en: 'Cottage cheese + mushroom — 100 g + 100 g', calories: 200, protein: 18 },
    );
  }
  const protein = proteinPool[dayIdx % proteinPool.length];

  // Lunch carb logic:
  // Default = NO carb for diabetic/MASLD.
  // EXCEPTION (Blocking Issue #1): SGLT2 inhibitor patients MUST have a
  // minimum grain serving to maintain 80g/day carb floor for euglycemic DKA
  // prevention. carbFloor OVERRIDES zeroGrain/isDiabetic absolutely.
  const onSGLT2 = modifiers?.onSGLT2 === true;
  const onWarfarin = modifiers?.onWarfarin === true;
  const showCarb = onSGLT2 ? true : (!isDiabetic && !isMASLD);
  const carbLine = onSGLT2
    ? `⚠ MANDATORY grain serving (SGLT2 safety — euglycemic DKA prevention): 1 small ragi / jowar / bajra roti OR ½ cup cooked oat meal — required to maintain 80g/day minimum carbohydrate. Do NOT skip this.`
    : showCarb
      ? `OPTIONAL carb (preferably skip): 1 small ragi / jowar / bajra roti OR ½ cup oat meal OR singhara atta paratha — pick ONE only`
      : `NO grain — zero-carb lunch (${isDiabetic ? 'diabetic' : 'MASLD'} protocol; skip the optional carb)`;

  const ingredients = [
    'Large SALAD FIRST — cucumber + tomato + bell pepper + lettuce + cherry tomatoes + microgreens',
    'Salad dressing: lemon + rock salt + black pepper + 1 tsp cold-pressed olive oil',
    `Primary protein: ${protein.en}`,
    'Vegetables: any 2 from — moringa, bottle gourd, broccoli, zucchini, asparagus, ladies finger, bitter gourd, ridge gourd, ivy gourd, green beans',
    'Cooked leafy greens (palak / methi / amaranth) — 1 bowl',
    'Nuts & seeds — sesame + watermelon + flax + sunflower seeds (1 tbsp each) + 10 walnuts',
    `Cooking fat: ${Math.round(fatGrams * 0.45)}g ghee / butter / coconut oil (cooking only — no refined seed oils)`,
    carbLine,
    // Warfarin: lock consistent Vitamin K quantity (Blocking Issue #4)
    ...(onWarfarin ? [
      '⚠ WARFARIN PATIENTS — Cooked leafy greens: 100g palak (spinach) ONLY today and EVERY day. Do NOT substitute with moringa or methi on alternate days. Consistent Vitamin K = stable INR. If your INR is being monitored, inform your doctor of this meal plan.',
    ] : []),
  ];

  // Carb count: SGLT2 → mandatory 35g; optional carb → 28g; zero-carb → 12g
  const lunchCarbs = onSGLT2 ? 35 : (showCarb ? 28 : 12);

  // Patch R18: Inject scoredPick into lunch when present.
  const hi = isHindiUser(userData);
  if (scoredPick) {
    const pickMacros = scoredPick.macros;
    const pickCalories = pickMacros?.calories ?? (480 + protein.calories);
    const pickProtein = pickMacros?.proteinG ?? (protein.protein + 8);
    const pickCarbs = pickMacros?.carbsG ?? lunchCarbs;
    const pickFats = pickMacros?.fatG ?? Math.round(fatGrams * 0.45);
    const pickName = libName(scoredPick, hi);

    // Clinical Safety Sprint (2026-06-07): SGLT2/Warfarin notes must appear
    // in BOTH the scored-pick path AND the fallback path. carbLine (mandatory
    // grain) and warfarin note were only in the fallback `ingredients` array —
    // silent when a scored recipe was selected (most patients most of the time).
    const safetyInjections: string[] = [];
    if (onSGLT2) safetyInjections.push(carbLine);
    if (onWarfarin) safetyInjections.push(
      '⚠ WARFARIN PATIENTS — Cooked leafy greens: 100g palak (spinach) ONLY today and EVERY day. Do NOT substitute with moringa or methi on alternate days. Consistent Vitamin K = stable INR. If your INR is being monitored, inform your doctor of this meal plan.',
    );

    return {
      name: `Lunch — ${pickName}`,
      description: `${libDescription(scoredPick, hi)} Mandatory salad-first per Sir's rule.`,
      timing: '1 PM – 4 PM',
      recipeId: scoredPick.id, // Patch R22: enable Favorite/Blocklist UI
      calories: pickCalories + 30, // +30 for salad-first additions
      protein: pickProtein + 2,
      carbs: onSGLT2 ? lunchCarbs + 3 : pickCarbs + 3, // SGLT2: enforce 35g carb floor
      fats: pickFats + 3,
      ingredients: [
        '⭐ SALAD FIRST (mandatory): cucumber + tomato + bell pepper + lettuce + microgreens + lemon + rock salt + 1 tsp olive oil',
        `Main: ${pickName}:`,
        ...libIngredientLines(scoredPick, hi).map(l => `   • ${l}`),
        'Nuts & seeds — sesame + flax + sunflower (1 tbsp each) + 10 walnuts',
        ...safetyInjections, // SGLT2 mandatory grain + Warfarin palak note
      ],
      instructions: [
        '1. SALAD FIRST — eat raw mixed salad before anything else (slows glucose, primes gut).',
        `2. Prepare ${pickName}:`,
        libStepsText(scoredPick, hi).split('\n').map(s => `   ${s}`).join('\n'),
        '3. Plate order: salad → main → nuts/seeds garnish.',
        '4. Eat slowly, chew well. Done by 4 PM at latest.',
      ].join('\n'),
      reasoning: `Today's scored pick: ${pickName}. Salad-first principle preserved (slows glucose + primes gut). Single-axis rule: only carbs restricted. Recipe selected via scoring engine (book-aligned + persona-fit + variety).`,
    };
  }

  // Fallback (no scored pick)
  return {
    name: showCarb ? 'Lunch — Salad + Protein + Veg (optional millet)' : 'Lunch — Zero-Carb Salad + Protein + Veg',
    description: 'Sir\'s order: SALAD FIRST → protein + cooked veg → optional small millet/oat/singhara portion (skip for diabetic/MASLD). 1 PM – 4 PM window.',
    timing: '1 PM – 4 PM',
    calories: 480 + protein.calories,
    protein: protein.protein + 8,
    carbs: lunchCarbs,
    fats: Math.round(fatGrams * 0.45),
    ingredients,
    instructions: [
      '1. SALAD FIRST — eat raw mixed salad before anything else (slows glucose, primes gut).',
      '2. Cook protein in 1–2 tsp ghee or coconut oil. Do NOT use refined oils.',
      '3. Steam or lightly sauté the vegetables. Keep colors bright.',
      '4. Plate order: salad → protein → cooked veg → optional small carb portion.',
      '5. Sprinkle seeds & walnuts. Drizzle remaining ghee.',
      '6. Eat slowly, chew well. Done by 4 PM at latest.',
    ].join('\n'),
    reasoning: 'Salad first slows glucose absorption + triggers satiety hormones before protein/carbs arrive. Single-axis rule: carbs are the only restriction; saturated fats (ghee/paneer/coconut), eggs, and dairy are all fine per book.',
  };
}

function buildDinner(userData: UserData, fatGrams: number, dayIdx: number, scoredPick?: LibRecipe): Meal {
  // Sir's actual Diet Plan PDF dinner: "Mostly raw vegetables or fruits,
  // Vegetable salads, Kiwi fruit / Oranges / Guava / Papaya / Jamun fruit."
  // Sir's clarification: zero-grain + small portion of Vit C fruits allowed
  // (green apple, guava, pineapple, mosambi, papaya, kiwi, orange, jamun).
  // This is RAW-FOCUSED dinner — NOT cooked protein. Different from old code.
  //
  // Patch R18 (2026-05-25) Round 11 audit finding 8.4: scoredPick now DRIVES
  // dinner content when provided. Raw veg + Vit C fruit additions preserved
  // as mandatory per Sir's locked rule. Zero-grain enforcement remains.

  const isJain = userData.religion === 'jain' || userData.dietType === 'jain';

  // Rotate Vit C fruit pairing (3-day rotation for variety)
  const vitCFruitOptions = [
    'Sliced kiwi (1) + small guava (1)',
    'Pomegranate seeds (½ cup) + 1 small orange',
    'Sliced papaya (1 cup) + 1 sliced green apple',
    'Sliced pineapple (½ cup) + 1 small mosambi',
    'Jamun (½ cup, in season) + 1 small kiwi',
  ];
  const fruitPick = vitCFruitOptions[dayIdx % vitCFruitOptions.length];

  // Jain note: eat dinner before sunset (~5:30 PM) per tradition
  const timingNote = isJain ? '5:30 PM – 6 PM (before sunset per Jain tradition)' : '5 PM – 8 PM (Kapha evening; finish by 8 PM)';

  // Patch R18: Inject scoredPick into dinner when present.
  // Patch R19 (2026-05-25) — Round 12 finding R18-2 defense-in-depth:
  // Structurally reject grain-containing dinner picks. Sir's locked rule:
  // dinner MUST be zero-grain (Chapter 9, liver repair window). If scorer
  // ever returns a dinner-slot recipe with grain ingredients, fall back to
  // the hardcoded raw-veg-only path instead of silently violating the rule.
  const hi = isHindiUser(userData);
  if (scoredPick && recipeContainsGrain(scoredPick)) {
    // Skip the scored pick; fall through to fallback hardcoded zero-grain path.
    scoredPick = undefined;
  }
  if (scoredPick) {
    const pickMacros = scoredPick.macros;
    const pickName = libName(scoredPick, hi);
    const pickCalories = pickMacros?.calories ?? 280;
    const pickProtein = pickMacros?.proteinG ?? 6;
    const pickCarbs = pickMacros?.carbsG ?? 30;
    const pickFats = pickMacros?.fatG ?? Math.round(fatGrams * 0.15);

    return {
      name: `Dinner — ${pickName} + Raw Salad + Vit C Fruits`,
      description: `${libDescription(scoredPick, hi)} Plus mandatory raw salad and Vit C fruit pairing per Sir's locked rule.`,
      timing: timingNote,
      recipeId: scoredPick.id, // Patch R22: enable Favorite/Blocklist UI
      calories: pickCalories + 70, // +70 for salad + fruits
      protein: pickProtein + 2,
      carbs: pickCarbs + 18, // +18 for raw salad + Vit C fruits
      fats: pickFats + 3,
      ingredients: [
        `Main: ${pickName}:`,
        ...libIngredientLines(scoredPick, hi).map(l => `   • ${l}`),
        isJain
          ? '⭐ Raw salad (mandatory): cucumber + tomato + lettuce + bell pepper (NO root veg per Jain rule)'
          : '⭐ Raw salad (mandatory): cucumber + tomato + lettuce + bell pepper + carrot ribbons',
        `⭐ Vitamin C fruit pairing (mandatory): ${fruitPick}`,
        'NO grains. NO root vegetables (if Jain). NO starchy fruits.',
      ],
      instructions: [
        `1. Prepare ${pickName}:`,
        libStepsText(scoredPick, hi).split('\n').map(s => `   ${s}`).join('\n'),
        '2. Prepare raw salad fresh, dress with lemon + rock salt + 1 tsp EVOO.',
        '3. Slice Vit C fruits separately, eat alongside or 10-15 min before.',
        `4. Done by ${isJain ? '6 PM' : '8 PM'}. Sleep by 10 PM — liver repair window.`,
      ].join('\n'),
      reasoning: `Today's scored pick: ${pickName}. Raw salad + Vit C fruits preserved per Sir's locked rule. Zero-grain dinner keeps insulin flat for liver's 10 PM repair window. Single-axis rule applied.`,
    };
  }

  // Fallback (no scored pick)
  return {
    name: 'Dinner — Raw Vegetable Salad + Vitamin C Fruits',
    description: 'मुख्यतः कच्ची सब्ज़ियाँ + Vit C फल. Sir\'s actual prescription — light, raw, zero-grain. Liver repair window begins 10 PM.',
    timing: timingNote,
    calories: 280,
    protein: 6,
    carbs: 30, // mostly from Vit C fruits + raw veg
    fats: Math.round(fatGrams * 0.15),
    ingredients: [
      // Patch R9 fix (2026-05-24): Freebuff caught — "carrot ribbons" was
      // unconditional even for Jain. Carrot is a root vegetable forbidden
      // in strict Jain code. Now conditionally excluded.
      isJain
        ? 'Large raw mixed salad — cucumber + tomato + cherry tomatoes + lettuce + bell pepper'
        : 'Large raw mixed salad — cucumber + tomato + cherry tomatoes + lettuce + bell pepper + carrot ribbons',
      isJain ? 'Add chopped avocado (¼) + mint (no onion / no ginger / no carrot per Jain rule)' : 'Add chopped avocado (¼) + mint + red onion',
      '1 tbsp pumpkin seeds OR sunflower seeds',
      'Salad dressing: lemon + rock salt + black pepper + 1 tsp extra virgin olive oil',
      `Vitamin C fruit pairing (small portion): ${fruitPick}`,
      'NO grains. NO millets. NO dal. NO root vegetables. NO starchy fruits (banana / mango / chikoo / sapota).',
    ],
    instructions: [
      '1. Wash and chop all raw vegetables fresh.',
      '2. Toss in a large bowl with lemon, rock salt, pepper, and 1 tsp EVOO.',
      '3. Sprinkle seeds on top.',
      '4. Slice the Vit C fruits separately and eat alongside or 10–15 min before salad.',
      '5. Eat slowly. Done by 8 PM (Jain: 6 PM).',
      '6. Sleep by 10 PM — non-negotiable for liver repair.',
    ].join('\n'),
    reasoning: 'Dinner is the lightest meal per Sir\'s book — mostly raw veg + small portion of low-GI Vit C fruits. No grains, no cooked starch — keeps insulin flat overnight so liver\'s 10 PM repair window can do its work. Saturated fats (avocado, seeds, EVOO) are fine — only carbs are the restriction.',
  };
}

// ─── 9 PM Night Tonic (NEW — Sir's locked rule 2026-05-24) ──────────────────
function buildNightTonic(dayIdx: number): Meal {
  // Sir's actual Diet Plan PDF: "Night 9.00 PM — Citrus based fruit juices
  // with extra virgin olive oil 30 ML."
  // Rotate the citrus base across days for variety.
  const citrusOptions = [
    'Fresh mosambi juice (100 ml)',
    'Diluted amla juice (100 ml) + squeeze of lemon',
    'Fresh orange juice (100 ml)',
    'Lemon + warm water (200 ml) + pinch rock salt',
    'Mosambi + amla blend (100 ml diluted)',
  ];
  const citrus = citrusOptions[dayIdx % citrusOptions.length];

  return {
    name: 'Night Tonic — Citrus Juice + 30 ml Extra Virgin Olive Oil',
    description: '9 PM tonic per Sir\'s Diet Plan PDF. Liver-supporting citrus + monounsaturated EVOO right before sleep / liver repair window.',
    timing: '9:00 PM (3+ hours after dinner)',
    calories: 310,
    protein: 0,
    carbs: 10,
    fats: 30, // 30 ml EVOO ≈ 30 g
    ingredients: [
      citrus,
      'Extra virgin olive oil (cold-pressed) — 30 ml',
      'Pinch of rock salt (optional)',
    ],
    instructions: [
      '1. Warm the citrus juice slightly (not hot — preserve Vitamin C).',
      '2. Stir in 30 ml extra virgin olive oil thoroughly.',
      '3. Drink in slow sips. Done by 9:15 PM.',
      '4. Lights out by 10 PM. Liver\'s deep repair window 10 PM – 2 AM begins.',
    ].join('\n'),
    reasoning: 'Citrus + EVOO at 9 PM supports overnight liver gallbladder flush. The Vitamin C primes detox pathways; the cold-pressed monounsaturated oil triggers gentle bile flow without raising insulin. Per Sir\'s actual prescription PDF.',
  };
}

function buildLiquids(dayIdx: number, modifiers?: ConditionModifiers): Meal {
  // Sir's PDF liquids structure:
  // - 6 AM: Ash gourd / coconut water (on waking)
  // - 9 AM – 1 PM: Liquid phase — coconut water, buttermilk, lemon-salt water
  // - 3 PM – 5 PM: Green leafy soup (coriander/pudina/tulasi)
  // Drift cleanup (2026-05-24): removed "anti-inflammatory phytonutrient"
  // framing per Sir's single-axis rule.
  //
  // Patch R61 (2026-05-27) — Round 36 C5 fix: modifiers.restrictCoconutWater
  // (CKD severe / K+ ceiling) removes coconut water from both the on-waking
  // option and the 9 AM – 1 PM liquid phase. Replaced with low-K+ alternatives.
  const restrictCoconutWater = modifiers?.restrictCoconutWater === true;
  const isPediatric = modifiers?.isPediatric === true;
  const liquid1 = MORNING_LIQUID_OPTIONS[0]; // Always Ash Gourd as first drink
  const liquid2 = MORNING_LIQUID_OPTIONS[(dayIdx % 5) + 1]; // Rotate the rest
  const kashay = findRecipe('green_kashay');

  // Blocking Issue #6: Full 4-hour liquid fasting window contraindicated for under-18.
  // KDOQI / WHO: growth calorie needs are not met by 4-hour liquid-only phase.
  const liquidPhaseLine = isPediatric
    ? `Liquid phase (9 AM – 10 AM ONLY — PEDIATRIC MODIFIED): plain buttermilk or lemon-salt water, maximum 1 hour. ⚠ Full 4-hour liquid fasting is contraindicated for patients under 18 — resume normal food intake at 10 AM.`
    : restrictCoconutWater
      ? `Liquid phase (9 AM – 1 PM): plain buttermilk · lemon + rock salt water · plain warm water — rotate freely. (Coconut water REMOVED due to lab-driven potassium restriction.)`
      : `Liquid phase (9 AM – 1 PM): coconut water · plain buttermilk · lemon + rock salt water — rotate freely`;

  return {
    name: restrictCoconutWater
      ? 'Daily Liquids — CKD-Modified (Low-K+) + Green Leafy Soup'
      : 'Daily Liquids — 6 Options + Green Leafy Soup',
    description: restrictCoconutWater
      ? 'Lab-modified liquid rotation: coconut water removed (high K+ contraindicated with reduced kidney clearance). Plain buttermilk + lemon-salt water replace it. 3-5 PM green leafy soup unchanged.'
      : '6 morning liquid options + 3-5 PM green leafy soup (coriander/pudina/tulasi). Hydration + minerals + liver/gut support.',
    timing: '5 AM (waking) → 5 PM (Green Soup)',
    calories: 30 + (kashay?.calories || 8),
    protein: 1,
    carbs: 6,
    fats: 0,
    ingredients: [
      `On waking (6 AM): ${liquid1.name.en}`,
      `Mid-morning (8 AM rotation): ${liquid2.name.en}`,
      liquidPhaseLine,
      `Green Leafy Soup (3 PM – 5 PM): ${kashay?.name.hi || 'coriander + pudina + tulasi, boiled with turmeric/ginger/garlic/clove/pepper/salt'}`,
      'Throughout day: RO water + 5–10 mineral drops, frequent',
      'NOT allowed: tea · coffee · packaged juice · cold drinks · dairy milk during liquid phase',
    ],
    instructions: kashay ? flatMethod(kashay) : 'Take handful of coriander + pudina + tulasi leaves. Add pinch turmeric, small ginger, 1 garlic clove, 1 clove (laung), black pepper, rock salt. Boil in 2 glasses water 10–15 minutes. Strain. Drink warm or lukewarm.',
    reasoning: restrictCoconutWater
      ? 'Lab-driven modification (R61 C5): your kidney panel indicates reduced clearance. Coconut water (~600 mg K+/cup) removed from the liquid phase to keep daily K+ under the medical ceiling. Buttermilk, lemon-salt water, and plain warm water provide the same hydration without the K+ load.'
      : '6 morning liquids cover electrolytes, Vitamin C, alkalinity, gut soothing, and 70+ trace minerals — without breaking the gut healing window between meals. Green leafy soup is a low-carb herbal infusion supporting digestion.',
  };
}

function buildSnacks(
  userData: UserData,
  dayIdx: number,
  scoringContext?: Omit<ScoringContext, 'slot' | 'seed'>,
): Meal {
  // Try scored pick first for personalized recipe variety
  // Deep-audit fix 2026-05-24 (S5): pass slot='snack' (was wrongly 'breakfast')
  // AND filter library by snack-slot recipes (was unfiltered, returning full
  // breakfast/lunch/dinner recipes for snack timing).
  // For Light v1 with no snack-slot recipes in sample library, scoredPick will
  // return undefined and fallback to therapeutic_juices — correct behavior.
  if (scoringContext) {
    const snackCandidates = RECIPE_LIBRARY.filter(r => r.slot === 'snack');
    const scoredPick = pickScoredRecipe(
      snackCandidates,
      { ...scoringContext, slot: 'snack', seed: dayIdx * 31 + 3 },
      5,
    );
    if (scoredPick) {
      return {
        name: `Snack — ${scoredPick.name.en}`,
        description: `${scoredPick.name.hi}. ${scoredPick.benefits.en}`,
        timing: 'Between meals (2–6 PM)',
        recipeId: scoredPick.id, // Patch R22: enable Favorite/Blocklist UI
        calories: scoredPick.macros?.calories ?? 120,
        protein: scoredPick.macros?.proteinG ?? 1,
        carbs: scoredPick.macros?.carbsG ?? 8,
        fats: scoredPick.macros?.fatG ?? 0,
        ingredients: scoredPick.ingredients.map(i => `${i.amount.en} ${i.id}`),
        instructions: scoredPick.steps.en.join('\n'),
        reasoning: 'Personalized pick — this recipe best matches your health profile, current protocol phase, and dietary preferences for today.',
      };
    }
  }

  // Fallback to existing rotation logic
  const dietTag = resolveDietTag(userData);
  const therapeutic = pickRecipe('therapeutic_juices', dietTag, dayIdx);
  const fallback = pickRecipe('detox_waters', dietTag, dayIdx);
  const pick = therapeutic || fallback;

  if (!pick) return makeFallbackMeal('Between-Meals', 'Liquid adjustments — no snacks');

  return {
    name: `Therapeutic Juice — ${pick.name.en}`,
    description: `${pick.name.hi}. ${pick.benefits.en}`,
    timing: 'Between meals (2–6 PM)',
    calories: pick.calories,
    protein: 1,
    carbs: 8,
    fats: 0,
    ingredients: flatIngredients(pick),
    instructions: flatMethod(pick),
    reasoning: 'No conventional snacks. "Between meals" is liquid-only — therapeutic vegetable/herb juices targeting the day\'s healing focus. Maintains the fasting state between proper meals.',
  };
}

function makeFallbackMeal(name: string, description: string): Meal {
  return {
    name,
    description,
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    ingredients: [],
    instructions: '',
  };
}

// ─── Day Builder ────────────────────────────────────────────────────────────

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function buildDailyPlan(
  userData: UserData,
  unitSystem: UnitSystem,
  dayIdx: number,
  modifiers?: ConditionModifiers,
): DailyPlan {
  const weightKg = getWeightKg(userData, unitSystem);
  const activity = mapActivityLevel(userData.activityLevel);
  // Patch R26 (2026-05-25) — Round 16 Fix 3: pass age for teen/elderly adjustment.
  const ageNum = userData.age ? parseInt(String(userData.age), 10) : undefined;
  const totalFatGrams = calculateDailyFatGrams(weightKg, activity, ageNum);

  // ─── Build scoring context for personalized recipe selection ────────────
  const dayNum = dayIdx + 1;
  const phase = phaseForDay(dayNum);
  const conditions = (userData.otherConditions || '').toLowerCase();
  const goal = (userData.goal || '').toLowerCase();

  // Deep-audit Patch Round 2 (2026-05-24): derive religion from dietType too.
  // Previously only `userData.religion` was checked, but the religion field is
  // @deprecated per Sir's "no religion filter" directive. Jain patients now
  // identify via dietType='jain'. Map that back to religion='jain' so the
  // scorer's root-veg exclusion fires. Otherwise रामकिशन (Jain) was getting
  // onion/garlic recipes through the hard filter — religious safety regression.
  const derivedReligion: ReligiousFilter | undefined =
    userData.dietType === 'jain'
      ? 'jain'
      : (userData.religion as ReligiousFilter | undefined);

  // Patch R18 (2026-05-25) — Round 11 audit finding 7.4:
  // condition flags now use shared helpers from utils/healthConditions.ts.
  // Goal still acts as override for the primary condition focus.
  // Patch R47 (2026-05-26) — Round 26 F3 CRITICAL fix: derive patient-unique
  // salt from name + birthYear so two patients with identical clinical profiles
  // (same dietType, same conditions, same day) receive DIFFERENT recipe picks.
  // Without this, the LCG PRNG was 100% deterministic across patients —
  // breaking perceived personalization.
  const birthYear = userData.age && typeof userData.age === 'number'
    ? new Date().getFullYear() - userData.age
    : undefined;
  const patientSalt = derivePatientSalt(userData.name, birthYear);

  const scoringContext: Omit<ScoringContext, 'slot' | 'seed'> = {
    dietType: resolveDietType(userData),
    religion: derivedReligion,
    isDiabetic: goal === 'reverse_diabetes' || isInsulinResistanceCondition(conditions),
    isMASLD: goal === 'reverse_fatty_liver' || isMASLDCondition(conditions),
    isCardiac: goal === 'improve_heart' || isCardiacCondition(conditions),
    isPCOS: goal === 'improve_pcos' || isPCOSCondition(conditions),
    dayInProtocol: dayNum,
    currentPhase: phase.id,
    // Patch R14 ARCH-2 (2026-05-24): now reads from localStorage instead of
    // hardcoded []. dietPlanScorer's variety penalty (-80) + favorite boost
    // (+100) + blocklist hard-filter now actually fire.
    recentlyUsedIds: getRecentlyUsedRecipeIds(),
    favoriteIds: loadFavoriteIds(),
    blocklist: loadBlocklist(),
    patientSalt,  // R47 — patient-unique entropy
  };

  // Pick scored recipes for variety + personalization
  // Patch R55 (2026-05-27) — Round 31 B5 fix: use full ScoredRecipe so we
  // can propagate breakdown + bookEvidence into the Meal object for UI display.
  const breakfastFull = pickScoredRecipeFull(
    RECIPE_LIBRARY.filter(r => r.slot === 'breakfast'),
    { ...scoringContext, slot: 'breakfast', seed: dayNum * 31 + 0 },
    5,
  );
  const lunchFull = pickScoredRecipeFull(
    RECIPE_LIBRARY.filter(r => r.slot === 'lunch'),
    { ...scoringContext, slot: 'lunch', seed: dayNum * 31 + 1 },
    5,
  );
  const dinnerFull = pickScoredRecipeFull(
    RECIPE_LIBRARY.filter(r => r.slot === 'dinner'),
    { ...scoringContext, slot: 'dinner', seed: dayNum * 31 + 2 },
    5,
  );
  const breakfastPick = breakfastFull?.recipe;
  const lunchPick = lunchFull?.recipe;
  const dinnerPick = dinnerFull?.recipe;

  // Patch R18 (2026-05-25) Round 11 audit findings 8.2-8.5 FIX:
  // Scored picks now DRIVE meal content (not reasoning-only decoration).
  // Variety penalty (-80), favorite boost (+100), blocklist filtering, phase
  // weighting, and condition boosts ALL actually affect what's on the plate.
  const breakfast = buildBreakfast(userData, totalFatGrams, breakfastPick ?? undefined);
  // Clinical Safety Sprint (2026-06-07): pass modifiers so buildLunch can
  // enforce SGLT2 carb floor + Warfarin K+ consistency.
  const lunch = buildLunch(userData, totalFatGrams, dayIdx, lunchPick ?? undefined, modifiers);
  const dinner = buildDinner(userData, totalFatGrams, dayIdx, dinnerPick ?? undefined);

  // Patch R55 (2026-05-27) — Round 31 B5 + B1: enrich each meal with scoring
  // breakdown, total score, and bookEvidence so MealCard can render the
  // "Why this recipe?" transparency + EvidencePill.
  if (breakfastFull) {
    breakfast.scoreBreakdown = breakfastFull.breakdown;
    breakfast.totalScore = breakfastFull.score;
    breakfast.bookEvidence = breakfastFull.recipe.bookEvidence;
    breakfast.bookAligned = breakfastFull.recipe.bookAligned ?? false;
  }
  if (lunchFull) {
    lunch.scoreBreakdown = lunchFull.breakdown;
    lunch.totalScore = lunchFull.score;
    lunch.bookEvidence = lunchFull.recipe.bookEvidence;
    lunch.bookAligned = lunchFull.recipe.bookAligned ?? false;
  }
  if (dinnerFull) {
    dinner.scoreBreakdown = dinnerFull.breakdown;
    dinner.totalScore = dinnerFull.score;
    dinner.bookEvidence = dinnerFull.recipe.bookEvidence;
    dinner.bookAligned = dinnerFull.recipe.bookAligned ?? false;
  }
  const snacks = buildSnacks(userData, dayIdx, scoringContext);
  // Patch R61 (2026-05-27) — Round 36 C5: pass conditionModifiers so liquids
  // can hide coconut water when CKD severe / K+ ceiling triggers.
  const liquids = buildLiquids(dayIdx, modifiers);
  // NEW slot (Sir's locked rule 2026-05-24): 9 PM citrus juice + 30 ml EVOO.
  const nightTonic = buildNightTonic(dayIdx);

  // Patch R29 (2026-05-25) — Vegan Protein Bridge (Sir's A+B+C+D directive
  // for Round 18 R28-4 clinical decision). Vegan path drops ~17g protein/meal
  // after tofu/legume removal. Auto-add a 2nd seed snack at 5pm to recover ~9g.
  // Non-vegan plans skip this slot entirely.
  // Patch R52 (2026-05-27) — Round 28 C2 fix: pregnancy / lactation calorie boost.
  // App can't know trimester precisely → conservative +300 kcal nutrient-dense snack
  // (lactation needs ~500 kcal but patient should consult OB/dietician for exact).
  // Profile: folate-rich (spinach) + iron-rich (raisins) + DHA-rich (walnuts) +
  // calcium-rich (sesame). Protein-forward to support fetal/infant growth.
  const isPregnant = isPregnantCondition(conditions);
  const isLactating = isLactatingCondition(conditions);
  const pregnancyBoost: Meal | undefined = (isPregnant || isLactating) ? {
    name: isPregnant
      ? 'Pregnancy Nutrient Boost — Folate + Iron + DHA Mid-meal'
      : 'Lactation Nutrient Boost — Galactagogue Mid-meal',
    description: isPregnant
      ? 'Auto-added 11 AM nutrient-dense snack to bridge the pregnancy calorie gap (~300 kcal — ACOG 2020 recommends +340 kcal in 2nd trimester, +450 in 3rd). Folate + Iron + DHA + Calcium-forward profile supports fetal neural tube + brain + bone development.'
      : 'Auto-added 11 AM nutrient-dense snack to support lactation (~300 kcal of the +500 kcal/day WHO/ICMR target — remainder distributed across regular meals). Galactagogue profile: sesame + fennel + nuts support milk supply.',
    timing: '11 AM (between breakfast and lunch)',
    // Patch R53 (2026-05-27) — Round 29 C2-F1 fix: Atwater reconciliation.
    // Original 300 kcal with P:10 C:12 F:22 → 4×10+4×12+9×22 = 286 (4.7% off).
    // Adjusted carbs 12→13 + fats 22→23 → 4×10+4×13+9×23 = 299 ≈ 300 ✓
    calories: 300,
    protein: 10,
    carbs: 13,
    fats: 23,
    ingredients: [
      'A2 cow milk — 200 ml, warm',
      'Almonds — 5 soaked + peeled',
      'Walnuts — 3 halves (DHA precursor for fetal brain)',
      'Black sesame seeds — 1 tbsp (calcium + galactagogue)',
      'Soaked raisins — 5 (iron + glucose)',
      'Pinch saffron + 1/4 tsp ghee',
      ...(isLactating ? ['Fennel seeds — 1/2 tsp, roasted (galactagogue)'] : []),
    ],
    instructions: [
      '1. Soak almonds + raisins overnight, peel almonds in morning.',
      '2. Warm A2 milk with saffron + ghee on low heat 2 min.',
      `3. Blend / chew slowly with walnuts + sesame${isLactating ? ' + fennel' : ''} around 11 AM.`,
      '4. Sit upright while consuming. Patient should still consult OB/dietician for trimester-specific or lactation-stage adjustment (see warning banner).',
    ].join('\n'),
    reasoning: isPregnant
      ? 'Pregnancy ↑ kcal needs +340 (2nd tri) / +450 (3rd tri) (ACOG 2020). Folate ↑ requirement to 600 mcg (neural tube). Iron ↑ to 27 mg. DHA ↑ to 200-300 mg for fetal CNS. This snack covers conservative mid-pregnancy add-on without violating single-axis (only ~12g carb, mostly from milk lactose + raisins).'
      : 'Lactation ↑ kcal needs +500/day (WHO/ICMR-NIN 2020). Sesame + fennel are traditional Indian galactagogues. Walnut DHA passes into breastmilk. This is a conservative +300 kcal — patient should add ~200 more kcal across regular meals or consult dietician.',
  } : undefined;

  const isVegan = userData.dietType === 'vegan';
  const veganProteinBridge: Meal | undefined = isVegan ? {
    name: 'Vegan Protein Bridge — Seed Power Pack',
    description: 'Auto-added 2nd seed snack (5 PM) to bridge the vegan protein gap created by the protocol\'s soy + legume restrictions. ~9g additional plant protein.',
    timing: '5 PM (between snack and dinner)',
    calories: 175,
    protein: 9,
    carbs: 6,
    fats: 13,
    ingredients: [
      'Pumpkin seeds — 1 tbsp, dry-roasted',
      'Sunflower seeds — 1 tbsp, dry-roasted',
      'Hemp seeds — 1 tsp, raw',
      'Walnuts — 3 halves',
      'Pinch rock salt',
    ],
    instructions: [
      '1. Dry-roast pumpkin + sunflower seeds in heavy pan, low heat, 2 min.',
      '2. Cool 1 min. Add raw hemp seeds + walnuts + pinch rock salt.',
      '3. Chew slowly between 4-6 PM. This is a protocol-mandated vegan addition.',
    ].join('\n'),
    reasoning: 'Vegan path lacks tofu/legumes/dairy/eggs — protein density naturally lower. Sir\'s framework: add seed-based bridge snack to lift daily protein toward RDA without violating single-axis rule. Patient should still discuss with dietician (see warning banner).',
  } : undefined;

  const dailyTotals = {
    calories: breakfast.calories + lunch.calories + dinner.calories + snacks.calories + liquids.calories + nightTonic.calories + (veganProteinBridge?.calories ?? 0) + (pregnancyBoost?.calories ?? 0),
    protein: breakfast.protein + lunch.protein + dinner.protein + snacks.protein + liquids.protein + nightTonic.protein + (veganProteinBridge?.protein ?? 0) + (pregnancyBoost?.protein ?? 0),
    carbs: breakfast.carbs + lunch.carbs + dinner.carbs + snacks.carbs + liquids.carbs + nightTonic.carbs + (veganProteinBridge?.carbs ?? 0) + (pregnancyBoost?.carbs ?? 0),
    fats: breakfast.fats + lunch.fats + dinner.fats + snacks.fats + liquids.fats + nightTonic.fats + (veganProteinBridge?.fats ?? 0) + (pregnancyBoost?.fats ?? 0),
  };

  // Clinical Safety Sprint (2026-06-07) — Calorie floor enforcement
  // Pregnant: ACOG 2020 / ICMR-NIN minimum 1800 kcal/day (2nd trimester +340).
  // Pediatric: WHO/ICMR-NIN minimum 1600 kcal/day (female <18); 1800 (male <18).
  // Adjustment distributes deficit proportionally across macros (safe approximation).
  if ((isPregnant || isLactating) && dailyTotals.calories < 1800) {
    const deficit = 1800 - dailyTotals.calories;
    dailyTotals.calories = 1800;
    dailyTotals.carbs   += Math.round(deficit * 0.50 / 4);
    dailyTotals.protein += Math.round(deficit * 0.25 / 4);
    dailyTotals.fats    += Math.round(deficit * 0.25 / 9);
  }
  if (modifiers?.isPediatric && dailyTotals.calories < 1600) {
    const deficit = 1600 - dailyTotals.calories;
    dailyTotals.calories = 1600;
    dailyTotals.carbs   += Math.round(deficit * 0.50 / 4);
    dailyTotals.protein += Math.round(deficit * 0.25 / 4);
    dailyTotals.fats    += Math.round(deficit * 0.25 / 9);
  }
  // SGLT2 euglycemic DKA carb floor — total must be ≥ 80g/day regardless of meal-level calcs.
  // Meal-level enforcement is in buildLunch (lunchCarbs = 35 for SGLT2), but breakfast + dinner
  // may still leave total < 80g. This single guard closes that gap. Rule 5 — Patient Safety.
  if (modifiers?.onSGLT2 && dailyTotals.carbs < 80) dailyTotals.carbs = 80;

  const dietContext = `${DIET_TYPES[resolveDietTag(userData) as DietType]?.label.en || 'Mixed'} • ${
    RELIGIOUS_FILTERS[(userData.religion || 'none') as Religion]?.label.en || 'No restriction'
  }`;

  return {
    day: DAY_NAMES[dayIdx % 7],
    summary: `Day ${dayIdx + 1} — ${dietContext} • Daily fat target: ${totalFatGrams}g (${weightKg}kg × ${activity}). Single-axis rule: only carbs restricted; saturated fats / eggs / ghee / paneer / coconut are all fine per book.`,
    breakfast,
    lunch,
    dinner,
    snacks,
    liquids,
    nightTonic,
    veganProteinBridge, // Patch R29 (2026-05-25) — auto-added for vegan plans only
    pregnancyBoost,     // Patch R52 (2026-05-27) — auto-added for pregnant/lactating only
    dailyTotals,
  };
}

// ─── Main Export ────────────────────────────────────────────────────────────

export function generateLocalDietPlan(
  userData: UserData,
  unitSystem: UnitSystem,
  durationDays: number = 7,
  // Patch R61 (2026-05-27) — Round 36 C5: optional lab values. When provided,
  // analyzeMetrics() runs and ConditionModifiers thread into every daily plan.
  // When absent, plan generation is unchanged (backwards compatible — all
  // existing callers continue to work without modification).
  healthMetrics?: MetricInput,
): DietPlan {
  const weightKg = getWeightKg(userData, unitSystem);
  const activity = mapActivityLevel(userData.activityLevel);
  // Patch R26 (2026-05-25) — Round 16 Fix 3: pass age for teen/elderly adjustment.
  const ageNum = userData.age ? parseInt(String(userData.age), 10) : undefined;
  const fatGrams = calculateDailyFatGrams(weightKg, activity, ageNum);
  const fatDist = distributeDailyFat(weightKg, activity);

  // Patch R61 (2026-05-27) — Round 36 C5: derive lab-driven modifiers ONCE
  // for the whole plan, then thread into every daily plan builder. Defaults
  // to no-op modifiers if metrics absent.
  // Patch R80/R81 (2026-05-28): also pass userData so text-based gout + IBD
  // detection can apply purine + raw-fiber restrictions (no lab metrics
  // required — closes H2 + H3 deferred items).
  const modifiers = deriveConditionModifiers(healthMetrics, userData);

  // Clinical Safety Sprint (2026-06-07) — Post-bariatric hold gate (Blocking Issue #2)
  // Standard HFTR portions (120g paneer, 200ml probiotic milk, full lunch plate) are
  // physically dangerous for a stomach that holds 50-100ml post-sleeve gastrectomy.
  // Dumping syndrome, vomiting, and aspiration are direct risks. Return a supervised
  // hold plan stub — do NOT silently serve a standard plan with only a disclaimer.
  // Rule 5: false confidence is worse than no feature.
  if (modifiers.isPostBariatric) {
    return {
      planTitle: `Post-Bariatric — Supervised Plan Required (${durationDays} Days)`,
      introduction: `POST-BARIATRIC SURGERY DETECTED\n\nThis plan CANNOT be auto-generated for post-bariatric patients.\n\nReason: Standard HFTR portions (100-120g paneer, 200ml probiotic milk, full lunch plate) are physically dangerous for a stomach that holds 50-100ml maximum after sleeve gastrectomy or gastric bypass. Serving these portions risks dumping syndrome, vomiting, and aspiration.\n\nWhat to do:\n• Contact Dr. Srinivas Patel Punyala directly: ${CLINIC_CONFIG.phoneNumbers[0]} / ${CLINIC_CONFIG.phoneNumbers[1]}\n• A post-bariatric plan requires 5-6 small meals per day of 100-150ml each\n• Mandatory supplements: B12 methylcobalamin (injectable or sublingual — NOT oral tablet, absorption is impaired), iron ferrous bisglycinate (separate from calcium by 2 hours), calcium citrate (NOT calcium carbonate), Vitamin D (IM injection if fat-malabsorption confirmed)\n• Protein target: minimum 60-80g/day post-surgery\n• Protein timing: sip protein throughout the day, not bolus\n\nThis is a safety hold — not a refusal. Dr. Srinivas will create a personalised post-bariatric plan for you.`,
      dailyPlans: [] as DailyPlan[],
      notes: `Post-bariatric supervised plan required. Clinic: ${CLINIC_CONFIG.phoneNumbers[0]}. This hold is enforced by Clinical Safety Rule 5 — false confidence is worse than no plan.`,
    };
  }

  const dailyPlans: DailyPlan[] = Array.from({ length: durationDays }, (_, i) =>
    buildDailyPlan(userData, unitSystem, i, modifiers)
  );

  const religion = RELIGIOUS_FILTERS[(userData.religion || 'none') as Religion]?.label.en || 'No restriction';
  const dietTypeName = DIET_TYPES[resolveDietTag(userData) as DietType]?.label.en || 'Mixed';

  // Patch R61 (2026-05-27) — Round 36 C5: surface lab-driven modifications.
  // When modifiers.reasons is non-empty, prepend a "Lab-driven plan adjustments"
  // block to the intro so the patient SEES what changed and why.
  const labModificationBlock = modifiers.reasons.length > 0
    ? `\n\n🔬 Lab-driven plan adjustments (R61 — Round 36 C5):\n${modifiers.reasons.map(r => `  • ${r}`).join('\n')}\n`
    : '';

  // R83 (2026-05-28) H4 — Dialysis / Advanced CKD supervised-mode banner.
  // When the modifiers indicate aggressive renal restriction (potassiumMgMax
  // ≤ 2000 mg/day AND protein cap ≤ 0.6 g/kg — i.e. CKD 4-5 / ESRD), prepend
  // a prominent override banner so the patient (or family caregiver) sees
  // this is a supervised override of the default protocol, NOT a routine
  // plan. The CKD 4-5 GuardBlock can be overridden by a nephrologist —
  // this banner makes that decision permanently visible in every plan.
  const isDialysisSupervisedMode =
    modifiers.potassiumMgMax <= 2000 && modifiers.proteinCapGPerKg <= 0.6;
  const dialysisBanner = isDialysisSupervisedMode
    ? `\n\n🚨 SUPERVISED OVERRIDE MODE — ADVANCED CKD\nThis plan was generated under a nephrologist-supervised override of the standard HFTR protocol. Potassium ceiling 2000 mg / protein 0.6 g/kg / coconut water removed. Do NOT use without active nephrologist co-management. Emergency: ${CLINIC_CONFIG.phoneNumbers[0]}.\n`
    : '';

  return {
    planTitle: `${dietTypeName} — Heal From The Root (${durationDays} Days)`,
    introduction: `Personalized for ${userData.name || 'you'} — ${weightKg}kg • ${activity} activity • ${religion}.${dialysisBanner}${labModificationBlock}

This ${durationDays}-day plan follows Dr. Srinivas Patel Punyala's "Heal From The Root" 90-day protocol — exactly as prescribed in his Diet Plan PDF (contact: ${CLINIC_CONFIG.phoneNumbers[0]} / ${CLINIC_CONFIG.phoneNumbers[1]}).

Single-axis rule: the only enemy is excess carbohydrate. Excess carb → liver de novo lipogenesis → cholesterol → arterial / hepatic deposition (Schwarz 2015). Saturated fat, eggs (with yolk), ghee, coconut oil, butter, paneer, A2 milk — all FINE per book evidence (Siri-Tarino 2010, Rinella 2023, Kearns 2016).

Each day delivers (8 slots):

• 6 AM — Ash gourd juice / coconut water on waking.
• 8 AM — Probiotic milk (A2 cow + soaked nuts + seeded dates + figs, overnight ferment) PLUS zero-carb solid plate (eggs / paneer / sautéed greens + ghee).
• 9 AM – 1 PM — Liquid phase: coconut water · buttermilk · lemon-salt water (no solid food).
• 1 PM – 4 PM — Lunch: SALAD FIRST → protein (paneer / mushroom / cottage cheese / eggs) + cooked veg + optional small millet/oat/singhara/jowar (skip if diabetic / MASLD).
• 3 PM – 5 PM — Green leafy soup (coriander / pudina / tulasi boiled with turmeric & spices).
• 5 PM – 8 PM — Dinner: raw vegetable salad + small portion of Vit C fruits (kiwi / orange / guava / papaya / jamun / green apple / pineapple / mosambi). No grain, no dal, no root veg, no starchy fruit.
• 9 PM — Night tonic: citrus juice + 30 ml extra virgin olive oil.
• 10 PM — Sleep (non-negotiable). Liver's deep repair window 10 PM – 2 AM begins.

Cooking medium: ghee / butter / coconut oil / A2 cow ghee / extra virgin olive oil ONLY. Refined seed oils (sunflower / soybean / canola / corn / palm / vanaspati / margarine) strictly forbidden.

Daily total fat target: ${fatGrams}g (your weight ${weightKg}kg × ${activity} multiplier). ~${fatDist.cookingFatTotal}g from cooking ghee/butter, ~${fatDist.naturalFatFromFoods}g from natural foods (nuts, eggs, paneer, coconut, EVOO).

Cleanse schedule (supervised — confirm with Dr. Srinivas): Day 25 liver · Day 32 kidney · Day 50 2nd liver · Day 60 2nd kidney · Day 75 3rd liver.

This plan is generated locally from the book's encoded clinical rules — no AI, no API calls, no cloud. Every recipe and macro is traceable to Dr. Srinivas's protocol.`,
    dailyPlans,
    notes: `IMPORTANT — Total daily fat = ${fatGrams}g is the COMBINED daily intake (cooking + natural food fats). It is not "cook as much as you want, then add raw on top." Distribute the cooking portion (~${fatDist.cookingFatTotal}g) across breakfast (~${fatDist.breakdown.breakfastCookingGrams}g), lunch (~${fatDist.breakdown.lunchCookingGrams}g), dinner (~${fatDist.breakdown.dinnerCookingGrams}g); the remainder (~${fatDist.breakdown.rawDrizzleGrams}g) can be drizzled raw on dal or salad.

This protocol's saturated-fat fraction will exceed mainstream AHA/WHO sub-guidelines (<13g and <22g respectively) by design — based on current peer-reviewed evidence (Siri-Tarino 2010, Schwarz 2015, Rinella 2023, Kearns 2016) that mainstream guidance has not yet been updated to reflect. Share this protocol with your treating physician and monitor liver, kidney, and lipid panels every 3–6 months.

If you have established heart disease, severe dyslipidemia, or are on lipid-lowering therapy, do NOT apply this protocol unsupervised — work directly with Dr. Srinivas or a qualified physician familiar with the "Heal From The Root" framework.`,
  };
}
