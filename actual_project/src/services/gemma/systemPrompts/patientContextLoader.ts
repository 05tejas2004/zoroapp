import type { UserData, HealthMetric, HealthMetricType } from '../../../types';
import type { PatientBiomarker, PatientContext } from './promptComposer';

// ─────────────────────────────────────────────────────────────────────────────
// patientContextLoader — pure mapping from zoro-app's encrypted-storage
// shapes (UserData + HealthMetric[]) to the PatientContext the prompt
// composer consumes.
//
// Pure function: no React, no localStorage, no fetch. Callers (chat UI)
// pass in the live data from AppContext. This keeps the chat layer free
// of context coupling and the function trivially testable.
// ─────────────────────────────────────────────────────────────────────────────

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

function weeksAgoFrom(dateISO: string | undefined): number | undefined {
  if (!dateISO) return undefined;
  const t = Date.parse(dateISO);
  if (Number.isNaN(t)) return undefined;
  const w = Math.round((Date.now() - t) / MS_PER_WEEK);
  return w < 0 ? 0 : w;
}

function pickLatest(
  metrics: HealthMetric[] | undefined,
  type: HealthMetricType,
): HealthMetric | undefined {
  if (!metrics) return undefined;
  let latest: HealthMetric | undefined;
  for (const m of metrics) {
    if (m.type !== type) continue;
    if (!latest || m.date > latest.date) latest = m;
  }
  return latest;
}

function toBiomarker(
  metrics: HealthMetric[] | undefined,
  type: HealthMetricType,
  unit?: string,
): PatientBiomarker | undefined {
  const m = pickLatest(metrics, type);
  if (!m || !m.value) return undefined;
  const numeric = Number(m.value);
  return {
    value: Number.isNaN(numeric) ? m.value : numeric,
    unit,
    weeksAgo: weeksAgoFrom(m.date),
  };
}

/**
 * Convert UserData's goal enum into a human-readable phrase that Gemma can
 * reason about. Returns the legacy value verbatim when the enum is one of
 * the older fitness goals.
 */
function goalLabel(goal: UserData['goal'] | undefined): string | undefined {
  switch (goal) {
    case 'reverse_diabetes':   return 'reverse Type 2 diabetes (HFTR protocol)';
    case 'reverse_fatty_liver': return 'reverse non-alcoholic fatty liver (HFTR protocol)';
    case 'improve_heart':       return 'improve cardiometabolic health (HFTR protocol)';
    case 'improve_pcos':        return 'improve PCOS (HFTR protocol)';
    case 'improve_thyroid':     return 'support thyroid (HFTR protocol)';
    case 'reduce_inflammation': return 'reduce chronic inflammation (HFTR protocol)';
    case 'healthy_weight':      return 'healthy weight on HFTR protocol';
    case 'general_healing':     return 'general healing (HFTR protocol)';
    case 'lose_weight':         return 'weight loss';
    case 'maintain_weight':     return 'maintain weight';
    case 'gain_muscle':         return 'gain muscle';
    default:                    return goal ? String(goal) : undefined;
  }
}

/**
 * Compute Day N of the patient's 90-day protocol from startDate.
 * Returns undefined if startDate is missing or invalid.
 */
function dietPhaseFromStartDate(startDate: string | undefined):
  | { day: number; totalDays: number; phaseName: string }
  | undefined {
  if (!startDate) return undefined;
  const t = Date.parse(startDate);
  if (Number.isNaN(t)) return undefined;
  const day = Math.max(1, Math.floor((Date.now() - t) / (24 * 60 * 60 * 1000)) + 1);
  const totalDays = 90;
  let phaseName: string;
  if (day <= 7)       phaseName = 'Week 1 — refined carb elimination + ghee loading';
  else if (day <= 30) phaseName = 'Weeks 2-4 — metabolic switch, fat-fuel adaptation';
  else if (day <= 60) phaseName = 'Weeks 5-8 — therapeutic stabilisation, lab re-check window';
  else if (day <= 90) phaseName = 'Weeks 9-13 — reversal confirmation + maintenance setup';
  else                phaseName = 'Maintenance — post-protocol therapeutic eating';
  return { day, totalDays, phaseName };
}

/**
 * Split UserData.medications free-text into a clean list. Handles
 * comma-separated, semicolon-separated, and newline-separated formats.
 */
function splitMedications(meds: string | undefined): string[] | undefined {
  if (!meds) return undefined;
  const trimmed = meds.trim();
  if (!trimmed) return undefined;
  return trimmed
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Build a PatientContext for the prompt composer from the encrypted-storage
 * structures already maintained by AppContext. Returns an EMPTY PatientContext
 * object (no fields) if userData is missing — the composer treats that as
 * "no patient context block" and skips the section.
 */
export function buildPatientContext(
  userData: UserData | undefined | null,
  healthData: HealthMetric[] | undefined,
): PatientContext {
  if (!userData) return {};

  const ageNum = Number(userData.age);
  const ctx: PatientContext = {
    name: userData.name?.trim() || undefined,
    age: Number.isFinite(ageNum) && ageNum > 0 ? ageNum : undefined,
    gender: userData.gender,
    goal: goalLabel(userData.goal),
    biomarkers: {
      hba1c:        toBiomarker(healthData, 'hba1c', '%'),
      fbs:          toBiomarker(healthData, 'glucose', 'mg/dL'),
      alt:          toBiomarker(healthData, 'alt', 'U/L'),
      ast:          toBiomarker(healthData, 'ast', 'U/L'),
      egfr:         toBiomarker(healthData, 'egfr', 'mL/min'),
      creatinine:   toBiomarker(healthData, 'creatinine', 'mg/dL'),
      tsh:          toBiomarker(healthData, 'tsh', 'mIU/L'),
      ldl:          toBiomarker(healthData, 'ldl', 'mg/dL'),
      hdl:          toBiomarker(healthData, 'hdl', 'mg/dL'),
      triglycerides: toBiomarker(healthData, 'triglycerides', 'mg/dL'),
    },
    medications: splitMedications(userData.medications),
    dietPhase: dietPhaseFromStartDate(userData.startDate),
    dietType: userData.dietType,
    allergies: userData.allergies?.trim() || undefined,
    otherConditions: userData.otherConditions?.trim() || undefined,
  };

  // Strip biomarker keys whose values are undefined so the block stays clean.
  if (ctx.biomarkers) {
    const cleaned: Record<string, PatientBiomarker> = {};
    for (const [k, v] of Object.entries(ctx.biomarkers)) {
      if (v) cleaned[k] = v;
    }
    ctx.biomarkers = cleaned as PatientContext['biomarkers'];
  }

  return ctx;
}
