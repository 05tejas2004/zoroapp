// ─────────────────────────────────────────────────────────────────────────────
// dietPlanScorer.ts — Scoring engine for deterministic, personalized recipe
// selection. No API calls. Pure client-side. Seeded PRNG for reproducible
// variety across patients.
//
// Sprint 1 Priority 2 — Light v1 adaptation of generateLocalDietPlan
// ─────────────────────────────────────────────────────────────────────────────

import type { LibraryRecipe, DietType, ReligiousFilter } from '../data/recipeLibrary';

// ─── Public Types ───────────────────────────────────────────────────────────

export interface ScoringContext {
  /** Patient diet (hard filter — recipe is excluded if dietType not in recipe.dietTypes) */
  dietType: DietType;
  /** Religious filter (Jain etc.) */
  religion?: ReligiousFilter;
  /** Patient is diabetic — diabetes_safe recipes weighted ×2 */
  isDiabetic: boolean;
  /**
   * Patient is MASLD/fatty-liver.
   *
   * Sir's locked rule (2026-05-24): single-axis. Only carbs are restricted.
   * MASLD patients benefit automatically from `bookAligned` recipes (low
   * refined-carb, whole-food). No separate flag needed.
   *
   * Kept on context for downstream UI/educational copy and possible future
   * MASLD-specific adaptive rules.
   */
  isMASLD?: boolean;
  /**
   * Patient is post-MI / cardiac.
   *
   * Sir's locked rule (2026-05-24): cardiac protection = low carb (same axis
   * as bookAligned). NOT Mediterranean / omega-3 / anti-inflammatory framing
   * — those are mainstream defaults book explicitly rejects. Saturated fat,
   * eggs, ghee, paneer all FINE per book (Siri-Tarino 2010, Rinella 2023).
   */
  isCardiac?: boolean;
  /** Patient is PCOS — same as diabetic weighting */
  isPCOS?: boolean;
  /** Current day in 90-day protocol (used for variety penalty + phase weighting) */
  dayInProtocol: number;
  /** Patient's current phase ('clean' | 'heal' | 'maintain') */
  currentPhase: 'clean' | 'heal' | 'maintain' | 'extended';
  /** Slot context — Deep-audit fix 2026-05-24: 'snack' added so buildSnacks
   *  can correctly filter for snack recipes (previously passed 'breakfast'
   *  causing snack slot to receive full breakfast/lunch/dinner recipes). */
  slot: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  /** Recipe IDs used in last 7 days (variety penalty if recipe appears here) */
  recentlyUsedIds: string[];
  /** Recipe IDs that patient explicitly marked as favorite (huge boost) */
  favoriteIds?: string[];
  /** Recipe IDs patient explicitly blocked (hard exclude) */
  blocklist?: string[];
  /** Random seed for deterministic but varied picks (use dayInProtocol + slotIndex) */
  seed: number;
  /**
   * Patch R47 (2026-05-26) — Round 26 F3 CRITICAL fix.
   * Patient-unique salt mixed into seededIndex PRNG so two patients with
   * identical profiles (same dietType, same conditions, same day, same blocklist)
   * receive DIFFERENT recipe selections. Without this, the LCG was 100%
   * deterministic across patients — Anita and Laxmi on Day 3 would get
   * identical lunch, breaking perceived personalization.
   *
   * Derive from a stable user attribute: hash of name + birthYear, or
   * userData.id if present. Falls back to 0 (deterministic) if not provided
   * — preserves prior behavior for backwards-compat callers.
   */
  patientSalt?: number;
}

export interface ScoredRecipe {
  recipe: LibraryRecipe;
  score: number;
  /** Why this score — for debugging / future "explain" UX */
  breakdown: {
    base: number;
    bookAligned: number;
    diabeticSafe: number;
    conditionFit: number;
    variety: number;
    favorite: number;
    /**
     * Patch R53 (2026-05-27) — Round 29 C3-F1 fix:
     * Glycemic-index penalty for diabetic/MASLD patients eating medium/high GI.
     * Previously: glycemic_index was data-only — scorer never read it.
     * Now: diabetic + medium GI → -25; diabetic + high GI → -80.
     * Same penalty applies to MASLD patients (insulin resistance drives MASLD).
     */
    giPenalty: number;
  };
}

// ─── Seeded PRNG (LCG) — deterministic per-patient, varied across patients ─
// Patch R47 (2026-05-26) — Round 26 F3 CRITICAL fix:
// Accepts optional patientSalt to differentiate identical-profile patients.

function seededIndex(seed: number, modulo: number, patientSalt: number = 0): number {
  const a = 1664525;
  const c = 1013904223;
  // Mix patient-unique salt into seed so two patients with same profile
  // (same dietType + conditions + day) get DIFFERENT picks
  const mixedSeed = (seed + patientSalt) >>> 0;
  const next = ((mixedSeed * a) + c) >>> 0;
  return next % modulo;
}

/**
 * Patch R47 (2026-05-26) — Helper for callers to derive a stable patient salt
 * from userData. Uses name hash (FNV-1a) — fast, no crypto dep, deterministic
 * per-patient. Same patient always gets same salt → same plan across reloads.
 * Different patients (different names) get different salts → different picks.
 */
export function derivePatientSalt(name: string | undefined, birthYear?: number): number {
  if (!name || name.trim().length === 0) return 0;
  // FNV-1a 32-bit hash
  let hash = 0x811c9dc5;
  const s = name.trim().toLowerCase();
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = (hash * 0x01000193) >>> 0;
  }
  if (birthYear) hash = (hash ^ (birthYear * 2654435761)) >>> 0;
  return hash;
}

// ─── Hard Filter ────────────────────────────────────────────────────────────

/**
 * Recipe is EXCLUDED entirely if:
 * 1. diet violation — recipe doesn't support the patient's diet type
 * 2. Jain restriction — recipe contains root vegetables (only if religion === 'jain')
 * 3. Blocklisted — patient explicitly blocked this recipe
 */
function passesHardFilter(
  recipe: LibraryRecipe,
  context: ScoringContext,
): boolean {
  // Diet violation
  if (!recipe.dietTypes.includes(context.dietType)) return false;

  // Deep-audit fix 2026-05-24: tags is now typed on LibraryRecipe (no more `as any`)
  // Jain restriction — exclude recipes with root vegetables (onion/garlic/potato)
  if (context.religion === 'jain') {
    if (recipe.tags?.includes('contains_root_veg')) return false;
  }

  // Blocklisted
  if (context.blocklist?.includes(recipe.id)) return false;

  return true;
}

// ─── Phase Weight ───────────────────────────────────────────────────────────

/**
 * Phase-based score bonus.
 * - Phase 1 (Clean): boost recipes tagged 'clean_phase' or 'detox' by +20
 * - Phase 2 (Heal): boost recipes tagged 'heal_phase' or 'liquid' by +15
 * - Phase 3 (Maintain): boost recipes tagged 'maintenance_phase' by +10
 * - Extended (>90 days): no phase boost
 *
 * Uses recipe.phase array as primary signal; falls back to optional tags field.
 */
function computePhaseWeight(
  currentPhase: ScoringContext['currentPhase'],
  recipe: LibraryRecipe,
): number {
  // Deep-audit fix 2026-05-24: tags now typed on LibraryRecipe.
  const tags = recipe.tags ?? [];

  // Also respect recipe.phase array containing 'all' wildcard (Agent 2 audit A6 fix).
  const phaseMatches = (p: 'clean' | 'heal' | 'maintain'): boolean =>
    recipe.phase.includes(p) || recipe.phase.includes('all');

  switch (currentPhase) {
    case 'clean':
      if (phaseMatches('clean')) return 20;
      if (tags.includes('detox')) return 20;
      return 0;
    case 'heal':
      if (phaseMatches('heal')) return 15;
      if (tags.includes('liquid')) return 15;
      return 0;
    case 'maintain':
      if (phaseMatches('maintain')) return 10;
      if (tags.includes('maintenance_phase')) return 10;
      return 0;
    case 'extended':
      return 0;
  }
}

// ─── Single Recipe Scoring ─────────────────────────────────────────────────

function scoreOne(
  recipe: LibraryRecipe,
  context: ScoringContext,
): ScoredRecipe {
  // Deep-audit fix 2026-05-24: fields now typed on LibraryRecipe — no more `as any`.
  // Defensive `?? false` still applied since fields are optional (older recipes
  // may not have them populated; new ones should).
  //
  // Sir's clinical correction 2026-05-24 (Patch Round 6):
  // Removed `low_fat_friendly` entirely. The book ("Heal From The Root")
  // explicitly rejects mainstream "low-saturated-fat" framing for MASLD/
  // cardiac (see localDietService.ts buildDailyPlan — Siri-Tarino 2010,
  // Schwarz 2015, Rinella 2023, Kearns 2016). MASLD scoring now relies on
  // `bookAligned` boost (+50) since book-aligned recipes ARE the MASLD-
  // protocol-compliant pattern (low refined carb / whole food / good fats).
  const bookAligned = recipe.bookAligned ?? false;
  const cardiacFriendly = recipe.cardiac_friendly ?? false;

  // ─── Breakdown construction ───────────────────────────────────────────
  // Patch R18 (2026-05-25) — Round 11 audit finding 7.2:
  // PCOS now uses dedicated `pcos_friendly` tag at +40 (vs +30 fallback to
  // diabetes_safe). Logic precedence per persona:
  //   • Diabetic + diabetes_safe → +50 (max boost, T2D pathway)
  //   • PCOS + pcos_friendly      → +40 (specific PCOS optimization)
  //   • PCOS + diabetes_safe      → +30 (fallback — works but less precise)
  // pcos_friendly recipes typically: low GL, gut-supportive, omega/zinc-rich,
  // helps insulin sensitivity + cycle regularity.
  let diabeticSafe = 0;
  if (context.isDiabetic && recipe.diabetes_safe) diabeticSafe = 50;
  if (context.isPCOS && recipe.pcos_friendly) diabeticSafe = Math.max(diabeticSafe, 40);
  if (context.isPCOS && recipe.diabetes_safe) diabeticSafe = Math.max(diabeticSafe, 30);

  // Patch R50 (2026-05-26) — Round 26 F5 fix: wire MASLD + hypertension_safe
  // signals into conditionFit scoring. Previously isMASLD was collected in
  // context but never read → recipes with cardiac_friendly were scored
  // identically regardless of MASLD-specific suitability. Now MASLD patients
  // get explicit +25 boost on diabetes_safe (since liver healing also needs
  // glycemic control), and hypertension_safe recipes get +20 when patient
  // has hypertension in conditions.
  let conditionFit = 0;
  if (context.isCardiac && cardiacFriendly) conditionFit = 30;
  if (context.isMASLD && recipe.diabetes_safe) conditionFit = Math.max(conditionFit, 25);
  if (context.isMASLD && recipe.cardiac_friendly) conditionFit = Math.max(conditionFit, 20);
  // hypertension_safe is read from recipe; patient hypertension status
  // inferred from isCardiac (which encompasses post-MI + HT per Sir's protocol)
  if (context.isCardiac && recipe.hypertension_safe) conditionFit = Math.max(conditionFit, 25);

  const variety = context.recentlyUsedIds.includes(recipe.id) ? -80 : 0;
  const favorite = context.favoriteIds?.includes(recipe.id) ? 100 : 0;

  // Patch R53 (2026-05-27) — Round 29 C3-F1 CRITICAL fix:
  // GI filter was COSMETIC. R52 retagged 5 grain recipes 'low' → 'medium'
  // but the scorer never read recipe.glycemic_index. Diabetic / MASLD
  // patients were getting full +50/+25 boost regardless of post-prandial
  // glycemic load. This penalty makes the GI tier actually matter.
  let giPenalty = 0;
  const needsGlycemicControl = context.isDiabetic || context.isMASLD || context.isPCOS;
  if (needsGlycemicControl && recipe.glycemic_index === 'medium') giPenalty = -25;
  if (needsGlycemicControl && recipe.glycemic_index === 'high') giPenalty = -80;

  const breakdown = {
    base: 100,
    bookAligned: bookAligned ? 50 : 0,
    diabeticSafe,
    conditionFit,
    variety,
    favorite,
    giPenalty,
  };

  const phaseWeight = computePhaseWeight(context.currentPhase, recipe);

  const score = breakdown.base
    + breakdown.bookAligned
    + breakdown.diabeticSafe
    + breakdown.conditionFit
    + breakdown.variety
    + breakdown.favorite
    + breakdown.giPenalty
    + phaseWeight;

  return {
    recipe,
    score: Math.max(0, score),
    breakdown,
  };
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Score all candidate recipes for a slot, sorted highest-first.
 * Returns full ranked list — caller can pick top-N and randomize for variety.
 */
export function scoreRecipes(
  candidates: LibraryRecipe[],
  context: ScoringContext,
): ScoredRecipe[] {
  const eligible = candidates.filter(r => passesHardFilter(r, context));
  const scored = eligible.map(r => scoreOne(r, context));
  scored.sort((a, b) => b.score - a.score);
  return scored;
}

/**
 * Convenience: pick one recipe deterministically from top-N candidates.
 *
 * - Hard-filters by dietType + religion + blocklist
 * - Scores remaining candidates
 * - Picks from top-N (default 5) using seeded random — same seed = same pick
 * - Returns undefined if no candidates pass hard filter
 */
export function pickScoredRecipe(
  candidates: LibraryRecipe[],
  context: ScoringContext,
  topN: number = 5,
): LibraryRecipe | undefined {
  const scored = scoreRecipes(candidates, context);
  if (scored.length === 0) return undefined;

  const pool = scored.slice(0, Math.min(topN, scored.length));
  // Patch R47 (2026-05-26) — Round 26 F3 fix: pass patientSalt so identical
  // profiles get different picks. Falls back to 0 (legacy behavior) if not provided.
  const index = seededIndex(context.seed, pool.length, context.patientSalt);
  return pool[index].recipe;
}

/**
 * Patch R55 (2026-05-27) — Round 31 B5 fix: ScoredRecipe-returning variant.
 * Returns the FULL ScoredRecipe (with breakdown + score) so the caller can
 * surface "Why this recipe?" transparently on the MealCard. The plain
 * `pickScoredRecipe()` returns only `LibraryRecipe` for backwards-compat
 * with existing call sites in localDietService.ts.
 */
export function pickScoredRecipeFull(
  candidates: LibraryRecipe[],
  context: ScoringContext,
  topN: number = 5,
): ScoredRecipe | undefined {
  const scored = scoreRecipes(candidates, context);
  if (scored.length === 0) return undefined;
  const pool = scored.slice(0, Math.min(topN, scored.length));
  const index = seededIndex(context.seed, pool.length, context.patientSalt);
  return pool[index];
}
