// ─────────────────────────────────────────────────────────────────────────────
// patientProfileBootstrap.ts — Builds a PatientProfile from existing UserData.
//
// Bridge between the legacy `UserData` interface (which has religion + many
// other fields) and the new clean `PatientProfile` (Sir's directive 2026-05-16:
// no religion, 3 diet types only).
//
// This bootstrap is the ADAPTER — existing onboarding data flows through here
// to feed the deterministic filter engine without breaking the existing app.
// ─────────────────────────────────────────────────────────────────────────────

import type { UserData, HealthMetric } from '../types';
import {
  PatientProfile,
  DietPreference,
  WorkoutMode,
  deriveDiabeticTier,
  derivePhase,
  emptyProfile,
} from '../types/patientProfile';

/**
 * Map legacy UserData.vegetarianMode → new 3-tier DietPreference.
 * Existing values: 'non_vegetarian' | 'vegetarian' | 'mixed' | 'eggetarian'
 *  • 'mixed' → 'non_vegetarian' (most permissive)
 *  • 'eggetarian' → 'eggetarian'
 *  • 'vegetarian' → 'vegetarian'
 *  • 'non_vegetarian' → 'non_vegetarian'
 */
function mapDietPreference(mode: UserData['vegetarianMode'] | undefined): DietPreference {
  switch (mode) {
    case 'vegetarian': return 'vegetarian';
    case 'eggetarian': return 'eggetarian';
    case 'mixed':
    case 'non_vegetarian':
      return 'non_vegetarian';
    default:
      return 'vegetarian';
  }
}

/**
 * Detect medical conditions from `otherConditions` free-text + `medications` field.
 * Simple keyword match — Sir reviews via lab reports later for precision.
 */
function detectConditions(userData: UserData) {
  const haystack = `${userData.otherConditions || ''} ${userData.medications || ''} ${userData.allergies || ''}`.toLowerCase();
  return {
    ckd: /\b(ckd|chronic kidney|kidney disease|renal failure|dialysis)\b/.test(haystack),
    thyroid_hypo: /\b(hypothyroid|hashimoto|low thyroid|thyroid medication|thyronorm|eltroxin)\b/.test(haystack),
    pcod: /\b(pcod|pcos|polycystic)\b/.test(haystack),
    gout: /\b(gout|uric acid|hyperuricemia)\b/.test(haystack),
    fatty_liver: /\b(fatty liver|nafld|masld|steatosis)\b/.test(haystack),
    hypertension: /\b(hypertension|high blood pressure|bp|amlodipine|telmisartan)\b/.test(haystack),
    ibs: /\b(ibs|irritable bowel|gut sensitivity)\b/.test(haystack),
    gerd_acidity: /\b(gerd|acidity|hyperacidity|reflux|indigestion|dyspepsia|gas|bloating|heartburn|pantoprazole|omeprazole|rabeprazole)\b/.test(haystack),
  };
}

/**
 * Find the latest HbA1c value (if present) — drives diabetic tier.
 */
function latestHbA1c(metrics: HealthMetric[]): number | undefined {
  const hba1cMetrics = metrics
    .filter((m) => m.type === 'hba1c')
    .sort((a, b) => b.date.localeCompare(a.date));
  if (hba1cMetrics.length === 0) return undefined;
  const v = parseFloat(hba1cMetrics[0].value);
  return isNaN(v) ? undefined : v;
}

/**
 * Find latest of any metric type — used to populate LabValues.
 */
function latestMetric(metrics: HealthMetric[], type: HealthMetric['type']): number | undefined {
  const found = metrics
    .filter((m) => m.type === type)
    .sort((a, b) => b.date.localeCompare(a.date));
  if (found.length === 0) return undefined;
  const v = parseFloat(found[0].value);
  return isNaN(v) ? undefined : v;
}

/**
 * Derive workout mode — currently legacy UserData has no such field.
 * Defaults to 'home'. Sir's gym-vs-home onboarding question (feedback_gym_option_workouts.md)
 * will populate this directly once added to UserInputForm.
 */
function mapWorkoutMode(_userData: UserData): WorkoutMode {
  // TODO: read from a future userData.workoutMode field once onboarding is updated.
  return 'home';
}

/**
 * Compute protocol day from startDate.
 */
function computePhaseDay(startDate: string | undefined): number {
  if (!startDate) return 1;
  const start = new Date(startDate);
  if (isNaN(start.getTime())) return 1;
  const now = new Date();
  const ms = now.getTime() - start.getTime();
  const days = Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, days);
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Build a PatientProfile from current UserData + health metrics.
 * Pure function — does not read localStorage, does not mutate.
 */
export function buildPatientProfile(
  userData: UserData,
  healthMetrics: HealthMetric[] = [],
  favoriteRecipeIds: string[] = [],
): PatientProfile {
  const base = emptyProfile();
  const hba1c = latestHbA1c(healthMetrics);
  const phaseDay = computePhaseDay(userData.startDate);

  return {
    ...base,
    name: userData.name || '',
    age: parseInt(userData.age || '0', 10) || 0,
    gender: userData.gender || 'other',
    diet: mapDietPreference(userData.vegetarianMode),
    phase: derivePhase(phaseDay),
    phaseDay,
    conditions: {
      diabetic: deriveDiabeticTier(hba1c),
      ...detectConditions(userData),
    },
    labs: {
      hba1c,
      fasting_glucose: latestMetric(healthMetrics, 'glucose'),
      fasting_insulin: latestMetric(healthMetrics, 'fasting_insulin'),
      creatinine: latestMetric(healthMetrics, 'creatinine'),
      tsh: latestMetric(healthMetrics, 'tsh'),
      triglycerides: latestMetric(healthMetrics, 'triglycerides'),
      hdl: latestMetric(healthMetrics, 'hdl'),
      ldl: latestMetric(healthMetrics, 'ldl'),
      b12: latestMetric(healthMetrics, 'vitamin_b12'),
      // Patch R9+ TS-C5 fix (2026-05-24): removed 8× `as any` casts. The
      // HealthMetricType union in types.ts (lines 272-279) ALREADY includes
      // all these markers since Phase 9.1 (2026-05-16). The casts were
      // legacy and were hiding any real type issues — now compile-time safe.
      vitamin_d: latestMetric(healthMetrics, 'vitamin_d'),
      ferritin: latestMetric(healthMetrics, 'ferritin'),
      serum_zinc: latestMetric(healthMetrics, 'serum_zinc'),
      antiTPO: latestMetric(healthMetrics, 'anti_tpo'),
      homocysteine: latestMetric(healthMetrics, 'homocysteine'),
      selenium: latestMetric(healthMetrics, 'selenium'),
      free_t3: latestMetric(healthMetrics, 'free_t3'),
      free_t4: latestMetric(healthMetrics, 'free_t4'),
      last_updated: new Date().toISOString(),
    },
    workoutMode: mapWorkoutMode(userData),
    favoriteRecipeIds,
    allergies: [], // future: parse from userData.allergies string into canonical IDs
    dislikes: [],
    updatedAt: new Date().toISOString(),
  };
}
