// ─────────────────────────────────────────────────────────────────────────────
// patientProfile.ts — Simplified Patient Profile for the deterministic
// recipe filter engine.
//
// Sir's directives (2026-05-16):
//   • NO religion field — beef + pork simply absent from DB
//   • 3 diet types only: vegetarian / eggetarian / non_vegetarian
//   • Medical conditions drive filter (from lab reports + onboarding)
//   • Phase-aware (Clean / Heal / Maintain)
//   • All deterministic — no AI in the filter
//
// This profile is the INPUT to `services/recipeFilter.ts`.
// Stored client-side (localStorage) + synced from existing `UserData` where possible.
// ─────────────────────────────────────────────────────────────────────────────

export type DietPreference = 'vegetarian' | 'eggetarian' | 'non_vegetarian';

export type ProtocolPhase = 'clean' | 'heal' | 'maintain';

export type DiabeticTier = 'none' | 'mild' | 'moderate' | 'severe';

export type Season = 'summer' | 'winter' | 'monsoon' | 'spring' | 'autumn';

/**
 * Medical conditions affecting recipe filtering.
 * Set by lab report uploads + onboarding answers.
 * Each condition has a documented filter rule (see recipeFilter.ts).
 */
export interface MedicalConditions {
  diabetic: DiabeticTier;
  ckd: boolean;            // chronic kidney disease — limits high-protein, high-potassium
  thyroid_hypo: boolean;   // hypothyroidism — limit goitrogen-heavy raw vegetables
  pcod: boolean;           // polycystic ovary — supports inositol-friendly recipes
  gout: boolean;           // limit purine-rich proteins
  fatty_liver: boolean;    // tighter carb restrictions
  hypertension: boolean;   // sodium-conscious recipes
  ibs: boolean;            // FODMAP awareness
  gerd_acidity: boolean;   // GERD / hyperacidity / indigestion / gas / bloating → Dipya Digestive Syrup
}

/**
 * Lab values (latest snapshot).
 * Optional — used for tier-grading (e.g., HbA1c > 9 → diabetic.severe)
 * AND supplement prescription engine (e.g., ferritin <30 → Modern Iron pick).
 */
export interface LabValues {
  hba1c?: number;          // % (>9 = severe, 7-9 = moderate, 6-7 = mild)
  fasting_glucose?: number;
  fasting_insulin?: number;
  creatinine?: number;
  egfr?: number;
  microalbumin?: number;
  tsh?: number;
  liver_fibrosis_kpa?: number;  // FibroScan
  cap_score?: number;            // steatosis score
  triglycerides?: number;
  hdl?: number;
  ldl?: number;
  vitamin_d?: number;            // 25-OH-D ng/mL — drives D3 dose rule
  b12?: number;                  // pg/mL
  ferritin?: number;             // ng/mL — drives Iron pick (Ayurvedic vs Modern)
  serum_zinc?: number;           // μg/dL — <70 triggers Zinc override
  homocysteine?: number;         // μmol/L — >10 triggers Methyl-folate
  antiTPO?: number;              // IU/mL — >35 triggers Hashimoto's Selenium
  selenium?: number;             // μg/L — <100 triggers Selenium
  free_t3?: number;
  free_t4?: number;
  last_updated?: string;         // ISO date
}

/**
 * Supplement-prescription markers — separate from MedicalConditions to keep
 * recipe filter clean. These flags are populated from onboarding questions
 * + lab uploads + Sir's clinical assessment.
 *
 * Drives the deterministic SupplementAdvisor engine.
 */
export interface SupplementMarkers {
  hair_fall: boolean;
  acne: boolean;
  wound_healing_issues: boolean;
  fertility_issue: boolean;
  cancer_support: boolean;
  pregnant: boolean;
  lactating: boolean;
  hashimoto: boolean;       // confirmed via anti-TPO
  joint_pain: boolean;
  skin_aging: boolean;      // anti-aging / mature skin
  stress: boolean;
  insomnia: boolean;
  heart_disease: boolean;
}

/**
 * Workout mode — Home strength vs Gym session.
 * Affects diet chart timing around workouts.
 */
export type WorkoutMode = 'home' | 'gym_morning' | 'gym_evening' | 'gym_both' | 'none';

// ─────────────────────────────────────────────────────────────────────────────
// Reflection Answers — 15-question introspective onboarding (Sir's PDF locked
// 2026-05-16). NOT a clinical assessment — captures patient's self-awareness
// and seeds the deterministic insights engine (services/reflectionInsights.ts).
//
// Each answer maps to one of 3 semantic buckets:
//   - 'affirmative' : "हां / often / yes" — confirmation of the pattern
//   - 'partial'     : "कभी-कभी / maybe / sometimes" — middle ground
//   - 'negative'    : "नहीं / rarely / disagree" — denial of the pattern
//
// IMPORTANT semantics for Q9 (energy stability): the option order in UI is
// inverted so that 'affirmative' = "अक्सर low energy" (i.e. PROBLEM present),
// keeping every question's 'affirmative' = a clinical/awareness signal.
// ─────────────────────────────────────────────────────────────────────────────

export type ReflectionAnswer = 'affirmative' | 'partial' | 'negative';

export interface ReflectionAnswers {
  // Part 1 · Self-Awareness (mandatory Q1-Q5)
  q1_confusion?: ReflectionAnswer;          // health advice confusion
  q2_body_signals?: ReflectionAnswer;       // body sends signals before disease
  q3_tiredness?: ReflectionAnswer;          // tiredness without effort
  q4_hunger_after_eating?: ReflectionAnswer;
  q5_cravings?: ReflectionAnswer;           // stress/emotion cravings

  // Part 2 · Daily Life Patterns (mandatory Q6-Q9)
  q6_sleep_belief?: ReflectionAnswer;       // sleep impacts health
  q7_home_food_paradox?: ReflectionAnswer;
  q8_stress_impact?: ReflectionAnswer;      // stress affects body physically
  q9_energy_stability?: ReflectionAnswer;   // affirmative = often low

  // Part 3 · Wisdom & Future (Q10 mandatory, Q11-Q14 optional via skip)
  q10_lifestyle_desire?: ReflectionAnswer;  // want to learn lifestyle changes
  q11_traditional_wisdom?: ReflectionAnswer;
  q12_screen_impact?: ReflectionAnswer;     // screen + sleep timing affect health
  q13_family_lifestyle?: ReflectionAnswer;  // lifestyle can affect family pattern
  q14_anti_fear?: ReflectionAnswer;         // prefer clear guidance over fear content
  q15_ready?: ReflectionAnswer;             // commitment moment

  /** ISO timestamp when patient finished onboarding reflection. */
  completedAt?: string;

  /** True if patient skipped optional Q11-Q14 wisdom block. */
  skippedWisdomBlock?: boolean;
}

/**
 * Empty reflection answers — used to initialise onboarding state.
 */
export function emptyReflectionAnswers(): ReflectionAnswers {
  return {
    skippedWisdomBlock: false,
  };
}

/**
 * The Patient Profile — single source of truth for all recipe filtering.
 * Built from onboarding + lab uploads + Sir's protocol assignment.
 */
export interface PatientProfile {
  /** Display name (from existing UserData if present). */
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';

  /** Diet preference — Sir's 3-option list (no religion). */
  diet: DietPreference;

  /** Current 90-day protocol phase. */
  phase: ProtocolPhase;
  /** Day within the 90-day protocol (1-90+). */
  phaseDay: number;

  /** Medical conditions affecting recipe filter. */
  conditions: MedicalConditions;

  /**
   * Supplement-only condition flags — drives `SupplementAdvisor` engine.
   * Optional for backward compatibility with profiles that predate
   * 2026-05-16 supplement catalog lock.
   */
  supplementMarkers?: SupplementMarkers;

  /** Latest lab values snapshot. */
  labs: LabValues;

  /** Workout mode preference. */
  workoutMode: WorkoutMode;

  /** Gym timing window (only if workoutMode = gym_*). */
  gymWindow?: { start: string; end: string };  // "HH:mm" format

  /** Personal favorites — recipe IDs the patient has starred. */
  favoriteRecipeIds: string[];

  /** Allergies / explicit dislikes — forces exclusion. */
  allergies: string[];   // canonical food IDs to exclude
  dislikes: string[];    // canonical food IDs to exclude

  /** Last updated. */
  updatedAt: string;     // ISO date
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Derive diabetic tier from HbA1c value.
 * Sir's clinical thresholds (book + practice):
 *   - severe: HbA1c > 9  (no grains, no Probiotic Milk, strict zero-carb)
 *   - moderate: HbA1c 7-9 (limited grain, half-portion Probiotic Milk)
 *   - mild: HbA1c 6.5-7 (full plate but careful with sweet fruits)
 *   - none: HbA1c < 6.5
 */
export function deriveDiabeticTier(hba1c?: number): DiabeticTier {
  if (hba1c === undefined) return 'none';
  if (hba1c > 9) return 'severe';
  if (hba1c >= 7) return 'moderate';
  if (hba1c >= 6.5) return 'mild';
  return 'none';
}

/**
 * Derive current phase from protocol day.
 * Book Ch.12:
 *   - Phase 1 Clean: days 1-30
 *   - Phase 2 Heal: days 31-75
 *   - Phase 3 Maintain: days 76+
 */
export function derivePhase(day: number): ProtocolPhase {
  if (day <= 30) return 'clean';
  if (day <= 75) return 'heal';
  return 'maintain';
}

/**
 * Current season (Northern hemisphere, India-centric).
 * Used for seasonal recipe surfacing (cooling vs warming drinks etc.).
 */
export function currentSeason(now: Date = new Date()): Season {
  const m = now.getMonth() + 1; // 1-12
  if (m >= 3 && m <= 5) return 'summer';
  if (m >= 6 && m <= 9) return 'monsoon';
  if (m >= 10 && m <= 11) return 'autumn';
  return 'winter';
}

/**
 * Empty profile factory — used in onboarding before data collection.
 */
export function emptyProfile(): PatientProfile {
  return {
    name: '',
    age: 0,
    gender: 'other',
    diet: 'vegetarian',
    phase: 'clean',
    phaseDay: 1,
    conditions: {
      diabetic: 'none',
      ckd: false,
      thyroid_hypo: false,
      pcod: false,
      gout: false,
      fatty_liver: false,
      hypertension: false,
      ibs: false,
      gerd_acidity: false,
    },
    supplementMarkers: {
      hair_fall: false,
      acne: false,
      wound_healing_issues: false,
      fertility_issue: false,
      cancer_support: false,
      pregnant: false,
      lactating: false,
      hashimoto: false,
      joint_pain: false,
      skin_aging: false,
      stress: false,
      insomnia: false,
      heart_disease: false,
    },
    labs: {},
    workoutMode: 'home',
    favoriteRecipeIds: [],
    allergies: [],
    dislikes: [],
    updatedAt: new Date().toISOString(),
  };
}
