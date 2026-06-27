// Patch R54 (2026-05-27) — Round 30 THE ONE THING + Catastrophic 1+2+3+4 fix:
// Patient Archetype Safety Guard. Pre-generation clinical gate that BLOCKS
// or MODIFIES plan generation when patient profile + conditions combination
// is contraindicated for the HFTR protocol.
//
// This is the difference between a wellness app and a clinical tool — without
// this guard, the app generates a 9 AM – 1 PM liquid-fast plan for a pregnant
// T1D teenager. With this guard, generation is blocked at source with a clear
// medical rationale and emergency contacts.
//
// Detection is keyword/regex-based on existing UserData fields (conditions,
// medications, age) — no new mandatory fields required. The guard fails SAFE:
// if it cannot determine, it returns canGenerate:true with a soft warning
// rather than blocking arbitrary patients.

import type { UserData, HealthMetric } from '../types';
import {
  isPregnantCondition,
  isLactatingCondition,
  hasInsulin,
  hasSGLT2,
  hasGLP1,
  hasStatin,
  hasACEorARB,
  hasLithium,
  hasMethotrexate,
  hasWarfarin,
  hasNSAIDs,
  hasBetaBlocker,
  hasBiologic,
  hasPregnancyUnsafeAntibiotic,
  // R82 (2026-05-28): two missing pregnancy archetypes — Anti-TB (Rifampicin
  // — 5M+ Indian TB patients/year, FDA Cat C, CYP3A4 inducer reduces folate
  // levels) + Antifungal Azole (fluconazole Cat D, itraconazole Cat C).
  hasAntiTB,
  hasAntifungalAzole,
  // R99-ε (2026-05-30): "Supervised Hold" family — multilingual severity/stage detectors.
  isLiverAdvancedCondition,
  isKidneyAdvancedCondition,
  isHeartFailureCondition,
  isActiveCancerCondition,
  isTransplantCondition,
  isSevereInsulinResistanceText,
} from './healthConditions';

export type GuardSeverity = 'info' | 'warning' | 'critical';

export interface GuardResult {
  /** false → render GuardBlockOverlay and DO NOT generate plan */
  canGenerate: boolean;
  severity: GuardSeverity;
  /** Patient-facing title (≤8 words) */
  title: string;
  /** Patient-facing body (1-3 sentences, plain language) */
  body: string;
  /** Specific clinical reasons (shown as bullet list) */
  reasons: string[];
  /** Action items the patient should take before continuing */
  nextSteps: string[];
  /** If true, patient can override with explicit doctor-consent checkbox */
  overrideAvailable: boolean;
  /** Detector that fired (for telemetry / debugging) */
  ruleId:
    | 'PREGNANCY_WITH_INSULIN'
    | 'PREG_DIABETIC'
    | 'T1D_FASTING'
    | 'LADA_T1D'         // Patch R58: autoantibody lab-detected LADA reclassified as T1D
    | 'CKD_PROTEIN'
    | 'EATING_DISORDER'
    | 'PEDIATRIC_FASTING'
    | 'ADOLESCENT_SUPERVISION'
    | 'CHEMO_RAW'
    | 'TRANSPLANT_RAW'
    // R67-F1/F2: Pregnancy + contraindicated medications (FDA Category C/D/X)
    | 'PREGNANCY_WITH_SGLT2'   // FDA Category C — multiple maternal/fetal harm cases (Toulis 2018)
    | 'PREGNANCY_WITH_GLP1'    // Discontinue 2 months pre-conception (Mounjaro/Wegovy labeling)
    // R68: Additional pregnancy + contraindicated medication archetypes (R42 findings F6-F10)
    | 'PREGNANCY_WITH_STATIN'   // FDA Category X — fetal harm, discontinue immediately
    | 'PREGNANCY_WITH_ACE_ARB'  // FDA Category D 2nd/3rd trimester — fetal renal damage
    | 'PREGNANCY_WITH_LITHIUM'  // FDA Category D — Ebstein's anomaly (cardiac defect)
    | 'PREGNANCY_WITH_MTX'      // FDA Category X — severe teratogen + abortifacient
    | 'PREGNANCY_WITH_WARFARIN' // FDA Category X — fetal warfarin syndrome
    // R43: 4 missing pregnancy + medication archetypes
    | 'PREGNANCY_WITH_BETA_BLOCKER' // FDA Category C/D — fetal bradycardia, IUGR
    | 'PREGNANCY_WITH_NSAID'   // FDA Category C 1st/2nd + D 3rd trimester — premature ductus closure
    | 'PREGNANCY_WITH_BIOLOGIC' // FDA Category B/C — risk-benefit with IBD/RA during pregnancy
    | 'PREGNANCY_WITH_ANTIBIOTIC' // Tetracyclines Cat D, aminoglycosides Cat D, FQs Cat C
    // R82 (2026-05-28): close 2 final pregnancy archetype gaps from deferred list
    | 'PREGNANCY_WITH_ANTI_TB'    // Rifampicin Cat C — CYP3A4 inducer, depletes folate, neonatal hemorrhage risk
    | 'PREGNANCY_WITH_ANTIFUNGAL' // Fluconazole Cat D (high-dose), itraconazole Cat C, ketoconazole Cat C
    // R99-δ (2026-05-29): "Caring Mode" — pregnancy / lactation safe hand-off.
    // Blocks auto-generation (daily diet AND 30-day reversal protocol) and shows a
    // soft note inviting in-person consultation, until Dr. Srinivas clears the
    // device in person via a clearance PIN. This is NOT a medication contraindication
    // — the PREGNANCY_WITH_* critical blocks above fire FIRST and are unchanged.
    | 'CARING_MODE'
    // R99-ε (2026-05-30): unified "Supervised Hold" — severe / failure-stage chronic
    // conditions (advanced liver / kidney / heart, active cancer treatment, transplant,
    // severe insulin resistance). Warm, mandatory in-person-consult hold cleared by the
    // clinician PIN. Folds in the old CKD_PROTEIN / CHEMO_RAW / TRANSPLANT_RAW blocks —
    // those ids remain in the union for back-compat only; no block emits them anymore.
    | 'SUPERVISED_HOLD'
    | 'OK';
}

const OK: GuardResult = {
  canGenerate: true,
  severity: 'info',
  title: 'Cleared for protocol',
  body: 'Your profile is compatible with the Heal From The Root protocol.',
  reasons: [],
  nextSteps: [],
  overrideAvailable: false,
  ruleId: 'OK',
};

import { readPatientLanguage, SAFETY_PREFIX, withMultilingualSafetyPrefix } from './multilingualSafety';
// R99-δ (2026-05-29): Caring Mode clearance state — pregnancy/lactation safe handoff.
import { isCaringModeCleared } from './caringMode';

// ─── Detectors (string match on conditions text — keep simple, fail safe) ───
function lowerConditions(userData: UserData): string {
  const conds = userData?.otherConditions ?? '';
  return String(conds).toLowerCase();
}

function detectsType1Diabetes(userData: UserData): boolean {
  const c = lowerConditions(userData);
  // Explicit T1D markers
  return /\btype\s*1\b|\bt1d\b|\btype-1\b|\biddm\b|\bjuvenile\s+diabetes\b|\bautoimmune\s+diabetes\b|\blada\b/.test(c);
}

function detectsCKDStage4Plus(userData: UserData): boolean {
  const c = lowerConditions(userData);
  // CKD stages 4 or 5, or end-stage renal disease, or dialysis
  return /\bckd\s*(stage\s*)?[45]\b|\bstage\s*[45]\s*ckd\b|\besrd\b|\bdialysis\b|\bend[-\s]?stage\s+renal\b/.test(c);
}

function detectsCKDStage3(userData: UserData): boolean {
  const c = lowerConditions(userData);
  return /\bckd\s*(stage\s*)?3\b|\bstage\s*3\s*ckd\b/.test(c);
}

function detectsEatingDisorderHistory(userData: UserData): boolean {
  const c = lowerConditions(userData);
  // English + Hindi terms. Voluntary disclosure — fails safe (no false positives).
  return /\banorexia\b|\bbulimia\b|\beating\s+disorder\b|\bbinge\s+eating\b|\bbed\b(?!\W*time)|\bednos\b|\barfid\b|\bखाने.*विकार\b|\bउल्टी.*करना\b/.test(c);
}

function detectsActiveChemo(userData: UserData): boolean {
  const c = lowerConditions(userData);
  return /\bchemo(therapy)?\b|\bradiotherapy\b|\bradiation\s+therapy\b|\bneutropenic\b|\bimmunocompromised\b/.test(c);
}

function detectsTransplant(userData: UserData): boolean {
  const c = lowerConditions(userData);
  return /\btransplant\b|\bimmunosuppress(ant|ion)\b|\btacrolimus\b|\bcyclosporine\b|\bmycophenolate\b/.test(c);
}

// Patch R58 (2026-05-27) — BP1-Gap1C LADA autoantibody reflex check.
// The BaselineTestRequisition screen includes Anti-GAD and Anti-IA-2 tests.
// If a patient enters positive autoantibody results in the Health Monitor (lab
// upload or manual entry), their LADA should reclassify as T1D — blocking the
// fasting protocol regardless of whether they typed "lada" in conditions text.
//
// Thresholds (per standard clinical reference intervals):
//   Anti-GAD65 >10 IU/mL   → positive (LADA / T1D autoimmune marker)
//   Anti-IA-2   >5 U/mL    → positive (LADA / IA-2 antibody confirmation)
//
// Fails safe: if healthData is absent (old localStorage) → returns false →
// condition-text detector still runs → no false negatives.
function hasAutoantibodyMarkers(healthData?: HealthMetric[]): boolean {
  if (!healthData || healthData.length === 0) return false;
  return healthData.some(m => {
    const val = parseFloat(m.value);
    if (Number.isNaN(val)) return false;
    if (m.type === 'anti_gad' && val > 10) return true;
    if (m.type === 'anti_ia2' && val > 5) return true;
    return false;
  });
}

// R99-ε (2026-05-30) — reading-based supervised-hold reflexes (numeric labs cross a
// threshold). Same shape + fail-safe contract as hasAutoantibodyMarkers above:
// absent/NaN values → false → declared-condition detectors still run (no false neg).

// eGFR < 45 mL/min → CKD 3b or worse → advanced kidney hold. (3a, eGFR 45-59, stays.)
function hasAdvancedKidneyLabs(healthData?: HealthMetric[]): boolean {
  if (!healthData || healthData.length === 0) return false;
  return healthData.some(m => {
    const val = parseFloat(m.value);
    if (Number.isNaN(val)) return false;
    if (m.type === 'egfr' && val < 45) return true;
    return false;
  });
}

// HOMA-IR ≥ 8 OR fasting insulin ≥ 25 µU/mL → severe insulin resistance hold.
// (Normal HOMA-IR ~1-2; normal fasting insulin ~2-20 µU/mL — these are clearly severe.)
function hasSevereInsulinResistanceLabs(healthData?: HealthMetric[]): boolean {
  if (!healthData || healthData.length === 0) return false;
  return healthData.some(m => {
    const val = parseFloat(m.value);
    if (Number.isNaN(val)) return false;
    if (m.type === 'homa_ir' && val >= 8) return true;
    if (m.type === 'fasting_insulin' && val >= 25) return true;
    return false;
  });
}

function ageNum(userData: UserData): number | undefined {
  if (userData?.age == null) return undefined;
  const n = typeof userData.age === 'number'
    ? userData.age
    : parseInt(String(userData.age), 10);
  return Number.isNaN(n) ? undefined : n;
}

// Patch R56 (2026-05-27) — Round 32 BP1-Gap1D fix:
// Weight-for-age plausibility. A 25kg adult (BMI ~8.5 at 170cm) is severely
// underweight → malnutrition or eating disorder territory. The protocol must
// not generate sub-1000 kcal/day plans for these patients.
function weightNum(userData: UserData): number | undefined {
  if (userData?.weight == null) return undefined;
  const n = typeof userData.weight === 'number'
    ? userData.weight
    : parseFloat(String(userData.weight));
  return Number.isNaN(n) ? undefined : n;
}

function getMinWeightForAge(age: number): number {
  // Conservative lower bounds. Below these → likely malnutrition / ED.
  if (age < 12) return 20;
  if (age < 18) return 30;
  if (age < 60) return 35;
  return 30; // elderly may legitimately be smaller
}

// ─── Main guard — runs ALL detectors, returns first blocking match ──────────

/**
 * Patient Archetype Safety Guard.
 *
 * Returns the FIRST (highest-severity) matching guard, or OK if cleared.
 * Detection order matters — most-severe first so a pregnant T1D teen gets
 * the pregnancy block (more specific) before the T1D block.
 *
 * @param userData       UserData from onboarding form
 * @param healthData     Optional HealthMetric[] from Health Monitor — used for
 *                       LADA autoantibody reflex check (Patch R58, BP1-Gap1C)
 */
export function evaluatePatientGuard(userData: UserData, healthData?: HealthMetric[]): GuardResult {
  if (!userData) return OK;

  // R97-H: Read patient language ONCE — avoids 20+ synchronous localStorage
  // reads (one per archetype check) when multiple guards fire sequentially.
  const lang = readPatientLanguage();

  const isPregnant = isPregnantCondition(userData.otherConditions);
  const isLactating = isLactatingCondition(userData.otherConditions);
  const onInsulin = hasInsulin(userData.medications);
  // R67-F1/F2: detect contraindicated meds in pregnancy
  const onSGLT2 = hasSGLT2(userData.medications);
  const onGLP1 = hasGLP1(userData.medications);
  // R68: 5 more pregnancy + contraindicated medication detections
  const onStatin = hasStatin(userData.medications);
  const onACEorARB = hasACEorARB(userData.medications);
  const onLithium = hasLithium(userData.medications);
  const onMTX = hasMethotrexate(userData.medications);
  const onWarfarin = hasWarfarin(userData.medications);
  // R43: 4 new pregnancy + medication detectors
  const onNSAIDs = hasNSAIDs(userData.medications);
  const onBetaBlocker = hasBetaBlocker(userData.medications);
  const onBiologic = hasBiologic(userData.medications);
  const onPregnancyUnsafeAbx = hasPregnancyUnsafeAntibiotic(userData.medications);
  // R82 (2026-05-28): close pregnancy archetype gaps for TB therapy + chronic antifungal
  const onAntiTB = hasAntiTB(userData.medications);
  const onAntifungal = hasAntifungalAzole(userData.medications);
  // Patch R58 — LADA reflex: OR text-based T1D detection with lab autoantibody check
  const isT1DByText = detectsType1Diabetes(userData);
  const isLADA = hasAutoantibodyMarkers(healthData);
  const isT1D = isT1DByText || isLADA;
  const isCKD45 = detectsCKDStage4Plus(userData);
  const isCKD3 = detectsCKDStage3(userData);
  const hasED = detectsEatingDisorderHistory(userData);
  const onChemo = detectsActiveChemo(userData);
  const postTransplant = detectsTransplant(userData);
  const age = ageNum(userData);

  // R99-ε (2026-05-30): "Supervised Hold" family. Sir's locked boundary — hold on
  // SEVERITY / STAGE, not disease name. Belt-and-suspenders: OR the new multilingual
  // detectors with the pre-existing English flags (isCKD45 / onChemo / postTransplant)
  // so detection never regresses, and add numeric-lab reflexes (eGFR / HOMA-IR /
  // fasting insulin). Reversible stages (fatty liver 1-2, CKD 3a, stable CAD, cancer
  // remission, plain IR) are NOT caught here — they fall through to the warnings below.
  const liverAdvanced = isLiverAdvancedCondition(userData.otherConditions);
  const kidneyAdvanced = isKidneyAdvancedCondition(userData.otherConditions) || isCKD45 || hasAdvancedKidneyLabs(healthData);
  const heartFailure = isHeartFailureCondition(userData.otherConditions);
  const activeCancer = isActiveCancerCondition(userData.otherConditions) || onChemo;
  const transplantHold = isTransplantCondition(userData.otherConditions) || postTransplant;
  const severeIR = isSevereInsulinResistanceText(userData.otherConditions) || hasSevereInsulinResistanceLabs(healthData);
  // Resolve a single category for the displayed reason + consult-prep line. Order =
  // treatment-related raw-food/infection risks first, then organ failure, then
  // metabolic. Any category → the SAME hold (mandatory consult), so order only picks
  // which tailored message shows; safety is identical across categories.
  const supervisedHoldCategory:
    | 'liver' | 'kidney' | 'heart' | 'cancer' | 'transplant' | 'insulin_resistance' | null =
    activeCancer ? 'cancer'
    : transplantHold ? 'transplant'
    : heartFailure ? 'heart'
    : liverAdvanced ? 'liver'
    : kidneyAdvanced ? 'kidney'
    : severeIR ? 'insulin_resistance'
    : null;

  // ─── CRITICAL BLOCKS (canGenerate: false) ─────────────────────────────────

  // ─── (a) Acute glycemic risks ─────────────────────────────────────────────
  // R97-A (2026-05-21): CRITICAL patient-safety fix. DKA risk from insulin in
  // pregnancy is the most dangerous condition and must fire FIRST regardless of
  // other medications patient may be on (e.g. anti-TB, antifungals).

  // C1 — Pregnancy + Insulin → fetal ketoacidosis risk
  if (isPregnant && onInsulin) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Plan blocked — pregnancy + insulin',
      body: 'The HFTR protocol includes an intermittent fasting window (9 AM – 1 PM liquid phase) that is unsafe during pregnancy for patients on insulin.',
      reasons: [
        'Fasting in pregnancy raises ketone bodies which cross the placenta.',
        'Ketosis in 1st trimester is associated with fetal neural-tube defects.',
        'Insulin doses may need urgent adjustment during pregnancy — only your endocrinologist can prescribe this.',
      ],
      nextSteps: [
        'Consult your OB-GYN and endocrinologist before any dietary changes.',
        'Continue your current physician-prescribed pregnancy nutrition plan.',
        'Re-enable this app after delivery and weaning (if not breastfeeding).',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_INSULIN',
    };
  }

  // R67-F1: Pregnancy + SGLT2 inhibitor — FDA Category C, multiple maternal/fetal harm cases
  // (Toulis 2018 AJOG). SGLT2 must be discontinued IMMEDIATELY in confirmed pregnancy.
  if (isPregnant && onSGLT2) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + SGLT2 — STOP medication',
      body: 'You are pregnant AND taking an SGLT2 inhibitor (Forxiga / Jardiance / Invokana / Steglatro / Empareg). SGLT2 inhibitors are NOT safe in pregnancy — multiple cases of fetal/maternal harm reported (Toulis 2018 AJOG). Discontinue this medication IMMEDIATELY and contact your obstetrician + diabetes physician within 24 hours.',
      reasons: [
        'SGLT2 inhibitors are FDA Pregnancy Category C — animal studies show fetal harm.',
        'Continued SGLT2 use during pregnancy can cause euglycemic DKA — life-threatening for mother AND fetus.',
        'Insulin therapy is the safest glucose-lowering option during pregnancy.',
      ],
      nextSteps: [
        'STOP the SGLT2 inhibitor TODAY.',
        'Call your obstetrician immediately for transition to insulin.',
        'Contact clinic: 9993339383 for emergency support.',
        'Do NOT start the HFTR fasting protocol while still on SGLT2.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_SGLT2',
    };
  }

  // R67-F2: Pregnancy + GLP-1 — discontinue 2 months pre-conception (Mounjaro/Wegovy labeling)
  if (isPregnant && onGLP1) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + GLP-1 — physician review required',
      body: 'You are pregnant AND taking a GLP-1 agonist (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus). GLP-1 medications should be discontinued at least 2 months before conception. Continued use in pregnancy has unclear fetal safety — animal studies show potential harm.',
      reasons: [
        'GLP-1 manufacturers (Mounjaro/Wegovy) recommend discontinuation 2 months pre-conception.',
        'GLP-1 may impair fetal growth (animal studies, limited human data).',
        'Maternal hypoglycemia and dehydration risk during pregnancy.',
      ],
      nextSteps: [
        'Contact your obstetrician + diabetes physician immediately.',
        'Discuss transition to insulin (safest option in pregnancy).',
        'Call clinic: 9993339383 for guidance.',
        'Do NOT start the HFTR fasting protocol while on GLP-1.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_GLP1',
    };
  }

  // C3 — Type 1 Diabetes OR LADA (autoantibody-detected) → DKA risk from any fasting
  // Patch R58: isLADA adds a second detection path via anti_gad/anti_ia2 lab markers.
  if (isT1D) {
    const isAutoantibodyDetected = isLADA && !isT1DByText;
    return {
      canGenerate: false,
      severity: 'critical',
      title: isAutoantibodyDetected
        ? 'Plan blocked — LADA detected via lab values'
        : 'Plan blocked — Type 1 diabetes detected',
      body: isAutoantibodyDetected
        ? 'Your lab results show positive diabetes autoantibodies (Anti-GAD65 > 10 IU/mL or Anti-IA-2 > 5 U/mL). This is consistent with LADA (Latent Autoimmune Diabetes in Adults), which behaves like Type 1 — the HFTR fasting window can trigger diabetic ketoacidosis (DKA).'
        : 'The HFTR protocol\'s liquid-phase fasting window is NOT safe for Type 1 diabetes. Type 1 has zero endogenous insulin and fasting >4 hours can trigger diabetic ketoacidosis (DKA).',
      reasons: [
        isAutoantibodyDetected
          ? 'LADA is autoimmune diabetes — c-peptide declines over months; endogenous insulin will be absent.'
          : 'Type 1 diabetes (autoimmune) is fundamentally different from Type 2 — insulin is mandatory, not optional.',
        'Even short fasting periods can cause DKA: ketone buildup, acidosis, vomiting, coma.',
        'HFTR was designed for Type 2 diabetes reversal where endogenous insulin still exists.',
        ...(isAutoantibodyDetected ? ['Confirm diagnosis with a C-peptide + anti-GAD panel ordered by your endocrinologist.'] : []),
      ],
      nextSteps: [
        isAutoantibodyDetected
          ? 'See your endocrinologist urgently — LADA requires insulin therapy, not diet alone.'
          : 'Continue insulin therapy as prescribed.',
        'Discuss any dietary changes with your endocrinologist.',
        'Consider CGM-guided low-carb approaches under physician supervision (not this app).',
      ],
      overrideAvailable: true,  // Allow if endocrinologist explicitly approves
      ruleId: isAutoantibodyDetected ? 'LADA_T1D' : 'T1D_FASTING',
    };
  }

  // ─── (b) Cat X teratogens ─────────────────────────────────────────────────

  // R68-F1: Pregnancy + Methotrexate — Category X, severe teratogen + abortifacient
  // (FDA black box). MUST discontinue immediately on pregnancy confirmation.
  if (isPregnant && onMTX) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + Methotrexate — STOP IMMEDIATELY',
      body: 'You are pregnant AND taking methotrexate (Folitrax / Neotrexate / Imutrex / Biotrexate / Metrex). Methotrexate is FDA Category X — it causes severe fetal malformations and is a known abortifacient. Discontinue this medication IMMEDIATELY and contact your obstetrician + rheumatologist within hours.',
      reasons: [
        'Methotrexate causes severe fetal birth defects (neural tube, cardiac, limb).',
        'Methotrexate can trigger spontaneous abortion.',
        'Folate supplementation does NOT prevent these effects.',
      ],
      nextSteps: [
        'STOP methotrexate TODAY.',
        'Contact your obstetrician + rheumatologist immediately for alternative therapy.',
        'Call clinic: 9993339383 for emergency support.',
        'Do NOT start HFTR until medication is changed and physician has cleared you.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_MTX',
    };
  }

  // R68-F2: Pregnancy + Warfarin — Category X, fetal warfarin syndrome.
  if (isPregnant && onWarfarin) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + Warfarin — STOP medication',
      body: 'You are pregnant AND taking warfarin (Acitrom / Coumadin / Nicoumalone). Warfarin is FDA Category X — it causes fetal warfarin syndrome (nasal bridge hypoplasia, growth retardation, CNS abnormalities) especially in 1st trimester.',
      reasons: [
        'Warfarin crosses the placenta and disrupts fetal protein synthesis.',
        '6-10% risk of fetal warfarin syndrome in 1st trimester exposure.',
        'Heparin / LMWH is the safe anticoagulant alternative in pregnancy.',
      ],
      nextSteps: [
        'STOP warfarin immediately and contact your cardiologist / obstetrician.',
        'Transition to LMWH (Clexane / Enoxaparin) — standard pregnancy anticoagulant.',
        'Call clinic: 9993339383 for emergency support.',
        'Do NOT start HFTR until medication is changed.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_WARFARIN',
    };
  }

  // R68-F3: Pregnancy + Statin — Category X, fetal harm (cholesterol needed for fetal development)
  if (isPregnant && onStatin) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + Statin — STOP medication',
      body: 'You are pregnant AND taking a statin (Atorvastatin / Rosuvastatin / Simvastatin / Lipitor / Crestor / Atorlip). Statins are FDA Category X — cholesterol is essential for fetal development, statin-induced cholesterol depletion has caused fetal abnormalities.',
      reasons: [
        'Cholesterol is critical for fetal cell membrane and hormone synthesis.',
        'Statin-induced cholesterol depletion has been linked to fetal CNS malformations.',
        'Statins should be discontinued before conception, NOT during pregnancy.',
      ],
      nextSteps: [
        'STOP the statin immediately.',
        'Contact your cardiologist + obstetrician to discuss lipid management during pregnancy.',
        'Diet + lifestyle become primary management — HFTR can support this UNDER physician supervision.',
        'Call clinic: 9993339383 for guidance.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_STATIN',
    };
  }

  // ─── (c) Cat D severe ─────────────────────────────────────────────────────

  // R68-F4: Pregnancy + ACE/ARB — Category D in 2nd/3rd trimester (fetal renal failure)
  if (isPregnant && onACEorARB) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + ACE-i/ARB — physician review URGENT',
      body: 'You are pregnant AND taking an ACE inhibitor or ARB (Ramipril / Telmisartan / Losartan / Cardace / Telma / Diovan). These medications are FDA Category D — they cause fetal renal failure, oligohydramnios, and intrauterine growth restriction especially in 2nd/3rd trimester.',
      reasons: [
        'ACE-i/ARB cross the placenta and damage fetal kidney development.',
        '2nd/3rd trimester exposure: oligohydramnios, fetal renal failure, neonatal hypotension.',
        '1st trimester exposure: increased cardiac/CNS malformation risk.',
      ],
      nextSteps: [
        'STOP the ACE-i/ARB and contact your cardiologist + obstetrician within 24 hours.',
        'Methyldopa, labetalol, nifedipine are pregnancy-safe BP alternatives.',
        'Call clinic: 9993339383 for guidance.',
        'Do NOT start HFTR until medication is changed.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_ACE_ARB',
    };
  }

  // R68-F5: Pregnancy + Lithium — Category D, Ebstein's anomaly (cardiac defect)
  if (isPregnant && onLithium) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + Lithium — psychiatric + obstetric review URGENT',
      body: 'You are pregnant AND taking lithium (Litarex / Litizine / Lithicab / Lithosun). Lithium is FDA Category D — 1st trimester exposure increases risk of Ebstein\'s anomaly (cardiac malformation) by 10-20×. Lithium should NEVER be discontinued abruptly (bipolar relapse risk).',
      reasons: [
        'Lithium crosses the placenta and may cause Ebstein\'s anomaly (cardiac defect).',
        'Abrupt discontinuation causes high-risk bipolar relapse — potentially worse outcome than continued use.',
        'Risk-benefit must be assessed jointly by psychiatrist + obstetrician + maternal-fetal medicine.',
      ],
      nextSteps: [
        'Do NOT stop lithium without psychiatrist guidance — abrupt cessation risks bipolar crisis.',
        'Contact your psychiatrist + obstetrician within 24 hours for joint risk-benefit review.',
        'Fetal echocardiogram at 18-20 weeks to screen for cardiac defects.',
        'Call clinic: 9993339383 for guidance.',
      ],
      overrideAvailable: true,
      ruleId: 'PREGNANCY_WITH_LITHIUM',
    };
  }

  // R43-A: Pregnancy + Beta-blocker — Category C/D, fetal bradycardia + IUGR
  if (isPregnant && onBetaBlocker) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + Beta-blocker — physician review REQUIRED',
      body: 'You are pregnant AND taking a beta-blocker (Atenolol / Metoprolol / Propranolol / Bisoprolol / Tenormin / Concor). Beta-blockers in pregnancy carry specific risks:\n\n• Atenolol: FDA Category D — associated with fetal growth restriction (IUGR) when used in 2nd/3rd trimester.\n• Metoprolol/Propranolol: Category C — fetal bradycardia, hypoglycemia at birth.\n• Labetalol: Category C — the SAFEST beta-blocker in pregnancy, widely used for pregnancy-induced hypertension.\n\nIf you are on ATENOLOL, your physician should consider switching to labetalol or nifedipine (preferred antihypertensives in pregnancy). Do NOT stop or change beta-blocker without cardiologist + obstetrician joint review.',
      reasons: [
        'Atenolol (Category D) is linked to intrauterine growth restriction (IUGR).',
        'Beta-blockers cross placenta and can cause fetal bradycardia.',
        'Neonatal beta-blocker withdrawal: hypotension, hypoglycemia respiratory depression at birth.',
        'Labetalol is the preferred beta-blocker in pregnancy — discuss switching.',
      ],
      nextSteps: [
        'Contact your cardiologist + obstetrician within 24 hours for medication review.',
        'Request fetal growth scan if on atenolol in 2nd/3rd trimester.',
        'Monitor fetal heart rate — report any perceived decrease in fetal movement.',
        'Call clinic: 9993339383 for guidance.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_BETA_BLOCKER',
    };
  }

  // R43-B: Pregnancy + NSAIDs — Category C (1st/2nd) + D (3rd trimester) premature ductus closure
  if (isPregnant && onNSAIDs) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + NSAIDs — STOP (especially 3rd trimester)',
      body: 'You are pregnant AND taking an NSAID (Ibuprofen / Diclofenac / Voveran / Combiflam / Nimesulide / Etoricoxib). NSAIDs carry trimester-specific risks that require immediate obstetrician review:\n\n• 1st trimester (Category C): Increased risk of miscarriage and fetal cardiac defects.\n• 2nd trimester: Use only with caution, lowest effective dose, shortest duration.\n• 3rd trimester (Category D): ABSOLUTELY CONTRAINDICATED after 30 weeks — premature ductus arteriosus closure risk.',
      reasons: [
        '1st trimester: increased risk of spontaneous abortion and cardiac malformation.',
        '2nd trimester: Category C — caution, lowest dose for shortest duration.',
        '3rd trimester: Category D — ABSOLUTELY contraindicated after 30 weeks.',
        'Paracetamol / Acetaminophen is the safe pain relief alternative in pregnancy.',
      ],
      nextSteps: [
        'STOP NSAIDs immediately — especially if you are in the 3rd trimester.',
        'Use paracetamol for fever/pain relief (safe throughout pregnancy).',
        'Consult your obstetrician for pregnancy-safe analgesia options.',
        'Call clinic: 9993339383 for guidance.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_NSAID',
    };
  }

  // ─── (d) Cat C/D drug-specific ────────────────────────────────────────────

  // R82-A (2026-05-28): Pregnancy + Anti-TB therapy.
  // India has 5M+ active TB patients per year — Rifampicin is a CYP3A4 INDUCER
  // that depletes maternal folate (raising neural tube defect risk) and
  // increases neonatal hemorrhagic disease risk (Vit K deficiency at birth).
  // Isoniazid is generally compatible but requires pyridoxine (Vit B6) co-supp.
  // Pregnancy MAY continue TB therapy with obstetric + pulmonology co-management
  // — this is a WARNING (not absolute block) with override available.
  if (isPregnant && onAntiTB) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + Anti-TB therapy — physician co-management required',
      body:
        'You are pregnant AND taking anti-TB medication (Rifampicin / Isoniazid / Pyrazinamide / Ethambutol — Rifater / Rcinex / Forecox / Akurit). TB therapy in pregnancy requires careful co-management between your obstetrician and pulmonologist. The HFTR liquid-fasting protocol is contraindicated because (a) TB therapy increases nutritional demands and (b) Rifampicin depletes folate and Vit K.',
      reasons: [
        'Rifampicin (CYP3A4 inducer) depletes maternal folate — neural tube defect risk.',
        'Rifampicin increases neonatal Vit K deficiency — hemorrhagic disease of newborn.',
        'Isoniazid requires pyridoxine (Vit B6 25-50 mg/day) co-supplementation in pregnancy.',
        'TB therapy raises maternal metabolic + caloric demand — fasting is unsafe.',
      ],
      nextSteps: [
        'Continue your physician-prescribed TB regimen — do NOT stop.',
        'Confirm obstetrician + pulmonologist are co-managing your care.',
        'Ask physician about Vit K supplementation in 3rd trimester (newborn protection).',
        'Ask physician about folate + pyridoxine (Vit B6) supplementation.',
        'Call clinic: 9993339383 for HFTR-pregnancy nutritional guidance.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_ANTI_TB',
    };
  }

  // R82-B (2026-05-28): Pregnancy + Antifungal Azole.
  // Fluconazole high-dose (>150 mg/day) is FDA Category D — first-trimester
  // exposure linked to skeletal, cardiac, craniofacial malformations
  // (Mølgaard-Nielsen 2013, NEJM). Single 150 mg dose for vaginal candidiasis
  // is Category C (most pregnancy guidelines accept it after 1st trimester).
  // Itraconazole + ketoconazole + voriconazole + posaconazole are Cat C/D
  // depending on indication. India: chronic vaginal candidiasis women on
  // long-term fluconazole are a significant population.
  if (isPregnant && onAntifungal) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + Antifungal — physician review needed',
      body:
        'You are pregnant AND taking an azole antifungal (Fluconazole / Itraconazole / Ketoconazole / Voriconazole — Forcan / Zocon / Sporanox / Canditral). High-dose Fluconazole (>150 mg/day) is FDA Category D in the 1st trimester due to documented skeletal, cardiac, and craniofacial malformations. Discuss with your obstetrician before continuing.',
      reasons: [
        'High-dose Fluconazole (>150 mg/day) — Cat D first trimester, congenital malformation risk (NEJM Mølgaard-Nielsen 2013).',
        'Itraconazole, ketoconazole, voriconazole — Cat C/D, animal teratogenicity.',
        'Single 150 mg Fluconazole for vaginal candidiasis — Cat C (relatively safer, but still avoid 1st trimester).',
        'Topical antifungals (clotrimazole / nystatin cream) are pregnancy-safe alternatives.',
      ],
      nextSteps: [
        'Contact your obstetrician before next dose.',
        'Ask about switching to topical clotrimazole or nystatin (pregnancy-safe).',
        'If systemic therapy is essential, physician may continue under risk-benefit assessment.',
        'Call clinic: 9993339383 for guidance.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_ANTIFUNGAL',
    };
  }

  // R43-D: Pregnancy + unsafe antibiotic (tetracyclines Cat D, aminoglycosides Cat D, fluoroquinolones Cat C)
  if (isPregnant && onPregnancyUnsafeAbx) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + unsafe antibiotic — switch needed',
      body: 'You are pregnant AND taking an antibiotic from a class unsafe in pregnancy:\n\n• Tetracyclines (Doxycycline / Minocycline) — Category D: fetal bone growth inhibition, permanent tooth discoloration. Contraindicated after 5th month.\n• Aminoglycosides (Gentamicin / Amikacin) — Category D: fetal ototoxicity (hearing loss).\n• Fluoroquinolones (Ciprofloxacin / Levofloxacin) — Category C: fetal cartilage damage risk.\n\nPenicillins and cephalosporins are Category B (safe in pregnancy) and can typically be substituted.',
      reasons: [
        'Tetracyclines (Cat D) — chelate calcium in developing fetal bones and teeth.',
        'Aminoglycosides (Cat D) — risk of irreversible fetal hearing loss.',
        'Fluoroquinolones (Cat C) — arthropathy risk in fetal weight-bearing joints.',
        'Safe alternatives exist (penicillins/cephalosporins Category B).',
      ],
      nextSteps: [
        'Contact your physician IMMEDIATELY to switch to a pregnancy-safe antibiotic.',
        'Penicillins (Amoxicillin / Ampicillin) and most cephalosporins are Category B — safe.',
        'Complete full antibiotic course with pregnancy-safe alternative.',
        'Call clinic: 9993339383 for guidance.',
      ],
      overrideAvailable: false,
      ruleId: 'PREGNANCY_WITH_ANTIBIOTIC',
    };
  }

  // R43-C: Pregnancy + Biologic — IBD/RA/Psoriasis patients who continue biologics
  if (isPregnant && onBiologic) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Pregnancy + Biologic — gastro/rheum review REQUIRED',
      body: 'You are pregnant AND on a biologic therapy (Infliximab / Humira / Enbrel / Stelara / Xeljanz). Biologic use in pregnancy is a high-risk-benefit decision:\n\n• Most TNF-α inhibitors (Infliximab, Adalimumab) are Category B — generally continued during pregnancy because active IBD/RA carries higher fetal risk than the medication.\n• JAK inhibitors (Xeljanz / Rinvoq) have limited human pregnancy data — discuss with physician.\n• Biologics cross the placenta mainly in 3rd trimester — late-pregnancy dosing may be adjusted.',
      reasons: [
        'TNF-α inhibitors are generally continued in pregnancy for IBD/RA — stopping risks disease flare which harms fetus MORE.',
        'Biologics cross placenta increasingly after 16-20 weeks gestation.',
        'JAK inhibitors have insufficient human pregnancy safety data — avoid if alternative exists.',
        'Neonatal immunosuppression possible if biologic given after 30 weeks.',
      ],
      nextSteps: [
        'Do NOT stop biologic without gastroenterologist/rheumatologist review — disease flare is high-risk for pregnancy.',
        'Discuss dosing schedule adjustment (some biologics can be timed after 30 weeks for neonatal protection).',
        'Plan neonatal vaccination schedule (avoid live vaccines in first 6 months if in-utero exposure).',
        'Call clinic: 9993339383 for guidance.',
      ],
      overrideAvailable: true,
      ruleId: 'PREGNANCY_WITH_BIOLOGIC',
    };
  }

  // ─── (e) Other archetypes ─────────────────────────────────────────────────

  // ─── R99-ε (2026-05-30): SUPERVISED HOLD — severe / failure-stage conditions ──
  // Replaces the old CKD_PROTEIN block (which had overrideAvailable:true — a patient
  // could self-clear a dialysis block) AND folds in the CHEMO_RAW + TRANSPLANT_RAW
  // blocks removed below. Sir's locked boundary: hold on SEVERITY/STAGE, not disease
  // name. A warm, mandatory in-person-consultation hold; cleared ONLY by Dr. Srinivas
  // on the device via the clinician PIN (same zoro_caring_mode_cleared mechanism as
  // CARING_MODE). KEEPS food logging / lessons / report / profile / contact open (the
  // App.tsx caringModeHold gate hides only the plan-derived surfaces).
  //
  // PLACEMENT (Operating Rules 3 + 5): fires AFTER every PREGNANCY_WITH_* / T1D
  // critical block (acute medication / DKA risk must win) but BEFORE PREG_DIABETIC /
  // pediatric / adolescent / ED / CARING_MODE. Even if a PIN clear skips this block,
  // those downstream HARD blocks still fire — so no auto-plan ever leaks to a
  // pregnant-diabetic / child. This is exactly where CKD_PROTEIN used to sit, so the
  // advanced-organ-before-PREG_DIABETIC ordering is unchanged.
  if (supervisedHoldCategory && !isCaringModeCleared()) {
    const holdCore: Record<string, {
      title: string; body: string; reasonA: string; reasonB: string;
      stepConsult: string; stepLearn: string; stepUnlock: string;
    }> = {
      en: {
        title: 'A caring pause — let’s do this together',
        body: 'Your health profile shows a condition that deserves Dr. Srinivas’s personal, in-person review before any automatic plan. For now the app will gently hold back the auto-generated diet — this is care, not a restriction. A direct consultation with Dr. Srinivas is needed; after he reviews you in person and gives his okay, he will unlock your full personalised program right here on this device.',
        reasonA: 'An in-person review lets Dr. Srinivas tailor your nutrition safely around your condition.',
        reasonB: 'Your safety comes first — this deserves a personal touch, not an automatic plan.',
        stepConsult: 'Book a direct, in-person consultation with Dr. Srinivas.',
        stepLearn: 'Keep learning — all lessons stay open, and you may log your meals to show him.',
        stepUnlock: 'After he reviews you in person, he will unlock your program on this device.',
      },
      hi: {
        title: 'एक स्नेह-भरा विराम — यह हम साथ मिलकर करेंगे',
        body: 'आपकी health profile में एक ऐसी स्थिति दिख रही है जिसके लिए किसी automatic plan से पहले Dr. Srinivas की व्यक्तिगत, आमने-सामने जाँच ज़रूरी है। इसलिए अभी app अपने-आप कोई diet नहीं बनाएगा — यह कोई पाबंदी नहीं, बल्कि आपकी देखभाल है। Dr. Srinivas से सीधे consultation ज़रूरी है; आपको आमने-सामने देखकर और अनुमति देने के बाद वे आपका पूरा personalised program इसी device पर unlock कर देंगे।',
        reasonA: 'आमने-सामने जाँच से Dr. Srinivas आपकी स्थिति के अनुसार पोषण को सुरक्षित रूप से तय कर पाते हैं।',
        reasonB: 'आपकी सुरक्षा सबसे पहले — इसके लिए व्यक्तिगत देखभाल चाहिए, automatic plan नहीं।',
        stepConsult: 'Dr. Srinivas के साथ सीधे, आमने-सामने consultation बुक करें।',
        stepLearn: 'सीखते रहें — सभी lessons खुले हैं, और आप अपने meals log करके उन्हें दिखा सकते हैं।',
        stepUnlock: 'आपको आमने-सामने देखने के बाद वे इस device पर आपका program unlock कर देंगे।',
      },
      te: {
        title: 'ఒక ఆప్యాయమైన విరామం — దీన్ని కలిసి చేద్దాం',
        body: 'మీ health profile లో, ఏ automatic plan కంటే ముందు Dr. Srinivas గారి వ్యక్తిగత, ముఖాముఖి పరిశీలన అవసరమైన ఒక పరిస్థితి కనిపిస్తోంది. అందుకే ఇప్పుడు app దానంతట అదే ఏ diet ను తయారు చేయదు — ఇది ఆంక్ష కాదు, మీపై శ్రద్ధ. Dr. Srinivas గారితో నేరుగా consultation అవసరం; మిమ్మల్ని ముఖాముఖి పరిశీలించి అనుమతి ఇచ్చిన తరువాత వారు మీ పూర్తి personalised program ను ఈ device లోనే unlock చేస్తారు.',
        reasonA: 'ముఖాముఖి పరిశీలన వలన Dr. Srinivas మీ పరిస్థితికి తగినట్టుగా పోషణను సురక్షితంగా సర్దుబాటు చేయగలరు.',
        reasonB: 'మీ భద్రతే ముందు — దీనికి వ్యక్తిగత శ్రద్ధ కావాలి, automatic plan కాదు.',
        stepConsult: 'Dr. Srinivas గారితో నేరుగా, ముఖాముఖి consultation బుక్ చేసుకోండి.',
        stepLearn: 'నేర్చుకుంటూ ఉండండి — అన్ని lessons తెరిచే ఉంటాయి, మీ meals ను log చేసి వారికి చూపించవచ్చు.',
        stepUnlock: 'మిమ్మల్ని ముఖాముఖి పరిశీలించిన తరువాత వారు ఈ device లో మీ program ను unlock చేస్తారు.',
      },
      kn: {
        title: 'ಒಂದು ಪ್ರೀತಿಯ ವಿರಾಮ — ಇದನ್ನು ಜೊತೆಯಾಗಿ ಮಾಡೋಣ',
        body: 'ನಿಮ್ಮ health profile ನಲ್ಲಿ, ಯಾವುದೇ automatic plan ಗಿಂತ ಮೊದಲು Dr. Srinivas ಅವರ ವೈಯಕ್ತಿಕ, ಮುಖಾಮುಖಿ ಪರಿಶೀಲನೆ ಅಗತ್ಯವಿರುವ ಒಂದು ಸ್ಥಿತಿ ಕಾಣಿಸುತ್ತಿದೆ. ಆದ್ದರಿಂದ ಈಗ app ತಾನಾಗಿಯೇ ಯಾವುದೇ diet ಅನ್ನು ತಯಾರಿಸುವುದಿಲ್ಲ — ಇದು ನಿರ್ಬಂಧವಲ್ಲ, ನಿಮ್ಮ ಬಗ್ಗೆ ಕಾಳಜಿ. Dr. Srinivas ಅವರೊಂದಿಗೆ ನೇರ consultation ಅಗತ್ಯ; ನಿಮ್ಮನ್ನು ಮುಖಾಮುಖಿ ಪರಿಶೀಲಿಸಿ ಅನುಮತಿ ನೀಡಿದ ನಂತರ ಅವರು ನಿಮ್ಮ ಸಂಪೂರ್ಣ personalised program ಅನ್ನು ಈ device ನಲ್ಲಿಯೇ unlock ಮಾಡುತ್ತಾರೆ.',
        reasonA: 'ಮುಖಾಮುಖಿ ಪರಿಶೀಲನೆಯಿಂದ Dr. Srinivas ನಿಮ್ಮ ಸ್ಥಿತಿಗೆ ತಕ್ಕಂತೆ ಪೋಷಣೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಹೊಂದಿಸಬಲ್ಲರು.',
        reasonB: 'ನಿಮ್ಮ ಸುರಕ್ಷತೆಯೇ ಮೊದಲು — ಇದಕ್ಕೆ ವೈಯಕ್ತಿಕ ಕಾಳಜಿ ಬೇಕು, automatic plan ಅಲ್ಲ.',
        stepConsult: 'Dr. Srinivas ಅವರೊಂದಿಗೆ ನೇರ, ಮುಖಾಮುಖಿ consultation ಬುಕ್ ಮಾಡಿ.',
        stepLearn: 'ಕಲಿಯುತ್ತಿರಿ — ಎಲ್ಲಾ lessons ತೆರೆದಿರುತ್ತವೆ, ನಿಮ್ಮ meals ಅನ್ನು log ಮಾಡಿ ಅವರಿಗೆ ತೋರಿಸಬಹುದು.',
        stepUnlock: 'ನಿಮ್ಮನ್ನು ಮುಖಾಮುಖಿ ಪರಿಶೀಲಿಸಿದ ನಂತರ ಅವರು ಈ device ನಲ್ಲಿ ನಿಮ್ಮ program ಅನ್ನು unlock ಮಾಡುತ್ತಾರೆ.',
      },
    };
    const holdCategory: Record<string, Record<string, { reason: string; prep: string }>> = {
      liver: {
        en: { reason: 'Your profile mentions an advanced liver condition (fibrosis, cirrhosis, or severe / grade-3 fatty liver).', prep: 'Bring your FibroScan / fibrosis score (FIB-4 or APRI) and latest LFT reports to your consultation.' },
        hi: { reason: 'आपकी profile में एक advanced liver स्थिति दिख रही है (fibrosis, cirrhosis, या गंभीर / grade-3 fatty liver)।', prep: 'अपनी consultation में FibroScan / fibrosis score (FIB-4 या APRI) और latest LFT reports साथ लाएँ।' },
        te: { reason: 'మీ profile లో ఒక advanced liver పరిస్థితి కనిపిస్తోంది (fibrosis, cirrhosis, లేదా తీవ్రమైన / grade-3 fatty liver).', prep: 'మీ consultation కు FibroScan / fibrosis score (FIB-4 లేదా APRI) మరియు latest LFT reports తీసుకురండి.' },
        kn: { reason: 'ನಿಮ್ಮ profile ನಲ್ಲಿ ಒಂದು advanced liver ಸ್ಥಿತಿ ಕಾಣಿಸುತ್ತಿದೆ (fibrosis, cirrhosis, ಅಥವಾ ತೀವ್ರ / grade-3 fatty liver).', prep: 'ನಿಮ್ಮ consultation ಗೆ FibroScan / fibrosis score (FIB-4 ಅಥವಾ APRI) ಮತ್ತು latest LFT reports ತನ್ನಿ.' },
      },
      kidney: {
        en: { reason: 'Your profile or labs show advanced kidney disease (CKD 3b or beyond, or eGFR under 45).', prep: 'Bring your latest eGFR, creatinine and kidney reports to your consultation.' },
        hi: { reason: 'आपकी profile या labs में advanced kidney disease दिख रही है (CKD 3b या उससे आगे, या eGFR 45 से कम)।', prep: 'अपनी consultation में latest eGFR, creatinine और kidney reports साथ लाएँ।' },
        te: { reason: 'మీ profile లేదా labs లో advanced kidney disease కనిపిస్తోంది (CKD 3b లేదా అంతకంటే ఎక్కువ, లేదా eGFR 45 కంటే తక్కువ).', prep: 'మీ consultation కు latest eGFR, creatinine మరియు kidney reports తీసుకురండి.' },
        kn: { reason: 'ನಿಮ್ಮ profile ಅಥವಾ labs ನಲ್ಲಿ advanced kidney disease ಕಾಣಿಸುತ್ತಿದೆ (CKD 3b ಅಥವಾ ಹೆಚ್ಚು, ಅಥವಾ eGFR 45 ಕ್ಕಿಂತ ಕಡಿಮೆ).', prep: 'ನಿಮ್ಮ consultation ಗೆ latest eGFR, creatinine ಮತ್ತು kidney reports ತನ್ನಿ.' },
      },
      heart: {
        en: { reason: 'Your profile mentions heart failure or an advanced cardiac condition.', prep: 'Bring your latest 2D-echo (EF) and cardiac reports to your consultation.' },
        hi: { reason: 'आपकी profile में heart failure या एक advanced cardiac स्थिति दिख रही है।', prep: 'अपनी consultation में latest 2D-echo (EF) और cardiac reports साथ लाएँ।' },
        te: { reason: 'మీ profile లో heart failure లేదా ఒక advanced cardiac పరిస్థితి కనిపిస్తోంది.', prep: 'మీ consultation కు latest 2D-echo (EF) మరియు cardiac reports తీసుకురండి.' },
        kn: { reason: 'ನಿಮ್ಮ profile ನಲ್ಲಿ heart failure ಅಥವಾ ಒಂದು advanced cardiac ಸ್ಥಿತಿ ಕಾಣಿಸುತ್ತಿದೆ.', prep: 'ನಿಮ್ಮ consultation ಗೆ latest 2D-echo (EF) ಮತ್ತು cardiac reports ತನ್ನಿ.' },
      },
      cancer: {
        en: { reason: 'Your profile mentions active cancer treatment (chemotherapy or radiotherapy).', prep: 'Bring your oncology treatment summary and latest reports to your consultation.' },
        hi: { reason: 'आपकी profile में active cancer treatment दिख रहा है (chemotherapy या radiotherapy)।', prep: 'अपनी consultation में oncology treatment summary और latest reports साथ लाएँ।' },
        te: { reason: 'మీ profile లో active cancer treatment కనిపిస్తోంది (chemotherapy లేదా radiotherapy).', prep: 'మీ consultation కు oncology treatment summary మరియు latest reports తీసుకురండి.' },
        kn: { reason: 'ನಿಮ್ಮ profile ನಲ್ಲಿ active cancer treatment ಕಾಣಿಸುತ್ತಿದೆ (chemotherapy ಅಥವಾ radiotherapy).', prep: 'ನಿಮ್ಮ consultation ಗೆ oncology treatment summary ಮತ್ತು latest reports ತನ್ನಿ.' },
      },
      transplant: {
        en: { reason: 'Your profile mentions a transplant or immunosuppression.', prep: 'Bring your transplant team’s notes and current medication list to your consultation.' },
        hi: { reason: 'आपकी profile में transplant या immunosuppression दिख रहा है।', prep: 'अपनी consultation में transplant team के notes और current medication list साथ लाएँ।' },
        te: { reason: 'మీ profile లో transplant లేదా immunosuppression కనిపిస్తోంది.', prep: 'మీ consultation కు transplant team notes మరియు ప్రస్తుత medication list తీసుకురండి.' },
        kn: { reason: 'ನಿಮ್ಮ profile ನಲ್ಲಿ transplant ಅಥವಾ immunosuppression ಕಾಣಿಸುತ್ತಿದೆ.', prep: 'ನಿಮ್ಮ consultation ಗೆ transplant team notes ಮತ್ತು ಪ್ರಸ್ತುತ medication list ತನ್ನಿ.' },
      },
      insulin_resistance: {
        en: { reason: 'Your profile or labs show severe insulin resistance.', prep: 'Bring your fasting insulin and HOMA-IR reports to your consultation.' },
        hi: { reason: 'आपकी profile या labs में severe insulin resistance दिख रही है।', prep: 'अपनी consultation में fasting insulin और HOMA-IR reports साथ लाएँ।' },
        te: { reason: 'మీ profile లేదా labs లో severe insulin resistance కనిపిస్తోంది.', prep: 'మీ consultation కు fasting insulin మరియు HOMA-IR reports తీసుకురండి.' },
        kn: { reason: 'ನಿಮ್ಮ profile ಅಥವಾ labs ನಲ್ಲಿ severe insulin resistance ಕಾಣಿಸುತ್ತಿದೆ.', prep: 'ನಿಮ್ಮ consultation ಗೆ fasting insulin ಮತ್ತು HOMA-IR reports ತನ್ನಿ.' },
      },
    };

    const core = holdCore[lang] ?? holdCore.en;
    const catByLang = holdCategory[supervisedHoldCategory] ?? holdCategory.liver;
    const cat = catByLang[lang] ?? catByLang.en;
    return {
      canGenerate: false,
      severity: 'info', // warm note, never red — rendered by the CARING_MODE / SUPERVISED_HOLD branch
      title: core.title,
      body: core.body,
      reasons: [cat.reason, core.reasonA, core.reasonB],
      nextSteps: [cat.prep, core.stepConsult, core.stepLearn, core.stepUnlock],
      overrideAvailable: false, // cleared ONLY via clinician PIN, never the generic override
      ruleId: 'SUPERVISED_HOLD',
    };
  }

  // C4 — Pregnant + Diabetic (without insulin — still risky)
  if (isPregnant && /\bdiabetic\b|\bdiabetes\b|\bगर्भकालीन.*मधुमेह\b|\bgdm\b/i.test(lowerConditions(userData))) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Plan blocked — gestational/pre-existing diabetes',
      body: 'Pregnancy combined with diabetes requires obstetric + endocrine co-management. The HFTR protocol\'s carbohydrate restriction is not validated for pregnancy.',
      reasons: [
        'GDM/pre-existing diabetes in pregnancy needs glycemic targets specific to fetal development.',
        'Carb restriction can lower fetal growth velocity.',
        'Ketosis from low-carb diets crosses placenta — fetal neurological risk.',
      ],
      nextSteps: [
        'Continue your obstetrician\'s nutrition plan.',
        'Use a glucometer 4-6× daily as your OB recommends.',
        'Resume this app after delivery.',
      ],
      overrideAvailable: false,
      ruleId: 'PREG_DIABETIC',
    };
  }

  // Patch R56 (2026-05-27) — Round 32 BP1-Gap1D fix: severe underweight block
  const weight = weightNum(userData);
  if (age !== undefined && weight !== undefined && weight < getMinWeightForAge(age)) {
    return {
      canGenerate: false,
      severity: 'warning',
      title: 'Plan paused — weight appears very low',
      body: `Your recorded weight (${weight} kg) is below the typical minimum for your age (${age}). This may indicate malnutrition, recent illness, or a measurement error. The HFTR protocol's calorie targets are not safe at this weight without medical supervision.`,
      reasons: [
        'Calorie targets calculated from low weight would be sub-1000 kcal/day.',
        'Below-minimum weight + further restriction can worsen malnutrition.',
        'May indicate an undiagnosed eating disorder, malabsorption, or chronic illness.',
      ],
      nextSteps: [
        'Re-check your weight on a calibrated scale.',
        'If correct, consult your physician before starting any dietary protocol.',
        'Re-enter your weight in your profile when ready.',
      ],
      overrideAvailable: true,
      ruleId: 'PEDIATRIC_FASTING',
    };
  }

  // Pediatric fasting block — under 12 should NOT fast
  if (age !== undefined && age < 12) {
    return {
      canGenerate: false,
      severity: 'critical',
      title: 'Plan blocked — too young for this protocol',
      body: 'Children under 12 should not follow intermittent fasting protocols. Growth and developmental needs require continuous nutrition.',
      reasons: [
        'Pediatric growth (especially puberty onset) requires steady caloric intake.',
        'IF is associated with growth delay in pre-pubertal children.',
        'No clinical evidence supports HFTR in children.',
      ],
      nextSteps: [
        'Consult a pediatrician for age-appropriate nutrition guidance.',
        'Focus on whole foods, family meals, and movement rather than dietary restriction.',
      ],
      overrideAvailable: false,
      ruleId: 'PEDIATRIC_FASTING',
    };
  }

  // Adolescent advisory — age 12-16: supervised-only warning (not a full block)
  if (age !== undefined && age >= 12 && age < 17) {
    // lang already read at top of evaluatePatientGuard (R97-H) — reuse it here
    // instead of a redundant localStorage.getItem call.

    // Check override flag
    try {
      const overrideFlag = typeof localStorage !== 'undefined' ?
        localStorage.getItem('zoro:guardOverride:ADOLESCENT_SUPERVISION') : null;
      if (overrideFlag === 'true') {
        // Override has been granted; skip this guard, continue to next checks
        return OK;
      }
    } catch { /* SSR safe — fall through to return guard */ }

    const adolescentStrings: Record<string, {
      title: string;
      body: string;
      reasons: string[];
      nextSteps: string[];
    }> = {
      en: {
        title: 'Parental / Physician Supervision Required (Age 12-16)',
        body: 'The Heal From The Root protocol is designed for adults age 18 and above. Adolescents have higher nutritional demands for growth. This protocol should only be followed with a physician or registered dietitian actively supervising.',
        reasons: [
          'Age ' + age + ' is in the adolescent range (12-16).',
          'Caloric restriction and fasting during adolescence can impair growth, bone density, and hormonal development.',
          'Indian Academy of Pediatrics guidelines recommend against intermittent fasting for under-18.',
        ],
        nextSteps: [
          'Please consult a pediatrician or adolescent nutrition specialist before proceeding.',
          'A modified plan may be possible under supervised medical guidance.',
          'Call clinic: 9993339383 for guidance.',
        ],
      },
      hi: {
        title: 'अभिभावक / चिकित्सक की निगरानी आवश्यक (आयु 12-16)',
        body: 'Heal From The Root प्रोटोकॉल 18 वर्ष और उससे अधिक उम्र के वयस्कों के लिए बनाया गया है। किशोरों को विकास के लिए अधिक पोषण की आवश्यकता होती है। इस प्रोटोकॉल का पालन केवल चिकित्सक या पंजीकृत आहार विशेषज्ञ की सक्रिय निगरानी में किया जाना चाहिए।',
        reasons: [
          'आयु ' + age + ' किशोरावस्था की सीमा में है (12-16)।',
          'किशोरावस्था में कैलोरी प्रतिबंध और उपवास से वृद्धि, हड्डियों का घनत्व और हार्मोनल विकास प्रभावित हो सकता है।',
          'Indian Academy of Pediatrics के दिशानिर्देश 18 वर्ष से कम उम्र वालों के लिए intermittent fasting की सिफारिश नहीं करते।',
        ],
        nextSteps: [
          'आगे बढ़ने से पहले कृपया बाल चिकित्सक या किशोर पोषण विशेषज्ञ से परामर्श करें।',
          'चिकित्सकीय निगरानी में संशोधित योजना संभव हो सकती है।',
          'मार्गदर्शन के लिए क्लिनिक को कॉल करें: 9993339383।',
        ],
      },
      te: {
        title: 'తల్లిదండ్రుల / వైద్యుని పర్యవేక్షణ అవసరం (వయస్సు 12-16)',
        body: 'Heal From The Root ప్రోటోకాల్ 18 సంవత్సరాలు మరియు అంతకంటే ఎక్కువ వయస్సు ఉన్న పెద్దల కోసం రూపొందించబడింది. యువకులకు పెరుగుదల కోసం ఎక్కువ పోషకాహారం అవసరం. ఈ ప్రోటోకాల్‌ను వైద్యుడు లేదా రిజిస్టర్డ్ డైటీషియన్ చురుకుగా పర్యవేక్షించడం ద్వారా మాత్రమే అనుసరించాలి.',
        reasons: [
          'వయస్సు ' + age + ' కౌమార పరిధిలో ఉంది (12-16).',
          'కౌమార దశలో కేలరీల పరిమితి మరియు ఉపవాసం పెరుగుదల, ఎముకల సాంద్రత మరియు హార్మోనల్ అభివృద్ధిని దెబ్బతీయవచ్చు.',
          'Indian Academy of Pediatrics మార్గదర్శకాలు 18 ఏళ్ల లోపు పిల్లలకు intermittent fasting సిఫార్సు చేయవు.',
        ],
        nextSteps: [
          'కొనసాగే ముందు దయచేసి శిశువైద్యుడిని లేదా కౌమార పోషకాహార నిపుణుడిని సంప్రదించండి.',
          'వైద్య పర్యవేక్షణలో సవరించబడిన ప్రణాళిక సాధ్యమవుతుంది.',
          'మార్గదర్శకత్వం కోసం క్లినిక్‌కు కాల్ చేయండి: 9993339383.',
        ],
      },
      kn: {
        title: 'ಪೋಷಕರ / ವೈದ್ಯರ ಮೇಲ್ವಿಚಾರಣೆ ಅಗತ್ಯ (ವಯಸ್ಸು 12-16)',
        body: 'Heal From The Root ಪ್ರೋಟೋಕಾಲ್ 18 ವರ್ಷ ಮತ್ತು ಅದಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ವಯಸ್ಸಿನ ವಯಸ್ಕರಿಗಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ. ಹದಿಹರೆಯದವರಿಗೆ ಬೆಳವಣಿಗೆಗೆ ಹೆಚ್ಚಿನ ಪೋಷಣೆಯ ಅಗತ್ಯವಿದೆ. ಈ ಪ್ರೋಟೋಕಾಲ್ ಅನ್ನು ವೈದ್ಯರು ಅಥವಾ ನೋಂದಾಯಿತ ಆಹಾರ ತಜ್ಞರು ಸಕ್ರಿಯವಾಗಿ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡುತ್ತಿರುವಾಗ ಮಾತ್ರ ಅನುಸರಿಸಬೇಕು.',
        reasons: [
          'ವಯಸ್ಸು ' + age + ' ಹದಿಹರೆಯದ ವ್ಯಾಪ್ತಿಯಲ್ಲಿದೆ (12-16).',
          'ಹದಿಹರೆಯದಲ್ಲಿ ಕ್ಯಾಲೋರಿ ಮಿತಿ ಮತ್ತು ಉಪವಾಸವು ಬೆಳವಣಿಗೆ, ಮೂಳೆ ಸಾಂದ್ರತೆ ಮತ್ತು ಹಾರ್ಮೋನಲ್ ಅಭಿವೃದ್ಧಿಯನ್ನು ಹಾನಿಗೊಳಿಸಬಹುದು.',
          'Indian Academy of Pediatrics ಮಾರ್ಗಸೂಚಿಗಳು 18 ವರ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ ವಯಸ್ಸಿನವರಿಗೆ intermittent fasting ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ.',
        ],
        nextSteps: [
          'ಮುಂದುವರಿಯುವ ಮೊದಲು ದಯವಿಟ್ಟು ಮಕ್ಕಳ ತಜ್ಞ ಅಥವಾ ಹದಿಹರೆಯದ ಪೋಷಣೆ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
          'ವೈದ್ಯಕೀಯ ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ ಮಾರ್ಪಡಿಸಿದ ಯೋಜನೆ ಸಾಧ್ಯವಾಗಬಹುದು.',
          'ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ಕ್ಲಿನಿಕ್‌ಗೆ ಕರೆ ಮಾಡಿ: 9993339383.',
        ],
      },
    };
    const s = adolescentStrings[lang] ?? adolescentStrings.en;
    return {
      canGenerate: false,
      severity: 'warning',
      title: s.title,
      body: s.body,
      reasons: s.reasons,
      nextSteps: s.nextSteps,
      overrideAvailable: true,
      ruleId: 'ADOLESCENT_SUPERVISION',
    };
  }

  // R99-ε (2026-05-30): the former CHEMO_RAW (active chemotherapy) and TRANSPLANT_RAW
  // (immunosuppression) critical blocks were FOLDED INTO the unified SUPERVISED_HOLD
  // block above (activeCancer / transplantHold categories). They now present as the
  // warm, PIN-clearable in-person-consultation hold instead of a hard raw-food block,
  // matching Sir's locked supervised-hold model. Detection is unchanged + extended:
  // activeCancer = isActiveCancerCondition(...) || onChemo (detectsActiveChemo);
  // transplantHold = isTransplantCondition(...) || postTransplant (detectsTransplant).

  // C4 — Eating Disorder History (override available — disclosure based)
  if (hasED) {
    return {
      canGenerate: false,
      severity: 'warning',
      title: 'Care needed — eating disorder history',
      body: 'You disclosed an eating disorder history. Restrictive diet protocols can trigger relapse for ~70% of patients in recovery. Please consult your mental healthcare provider before continuing.',
      reasons: [
        'HFTR involves food rules, fasting windows, and weight tracking — all common ED triggers.',
        'Even patients in long-term recovery (5+ years) have elevated relapse risk on restrictive protocols.',
        'A \"Flexible Adherence\" mode is available — turn off fasting + macro tracking, focus on whole-food upgrades only.',
      ],
      nextSteps: [
        'Consult your therapist/psychiatrist before starting the protocol.',
        'If approved, ask about modified plan (no fasting, no calorie tracking).',
        'Use the app for sleep, movement, journal — skip diet plan generation.',
      ],
      overrideAvailable: true,
      ruleId: 'EATING_DISORDER',
    };
  }

  // ─── R99-δ (2026-05-29): CARING MODE — pregnancy / lactation safe hand-off ──
  // Sir's directive: pregnant & breastfeeding patients are the highest medico-legal
  // exposure + most vulnerable population. We DETECT them but do NOT auto-generate a
  // plan. Instead show a soft, warm note inviting an in-person consult; keep lessons
  // read-only; let Dr. Srinivas unlock the supervised program IN PERSON via a
  // clearance PIN (utils/caringMode.ts). Once cleared, this block is skipped and the
  // original supervised-modification blocks below run unchanged (today's behavior).
  //
  // PLACEMENT (Operating Rules 3 + 5): this sits AFTER every PREGNANCY_WITH_* /
  // PREG_DIABETIC / T1D / CKD4-5 / chemo / transplant / ED critical block (those are
  // more urgent and MUST win) but BEFORE the CKD3 + lactation + pregnancy ALLOW-blocks
  // below — so an uncleared pregnant/lactating patient (including pregnancy + CKD3) is
  // diverted to the safe hand-off instead of receiving an auto-generated plan.
  if ((isPregnant || isLactating) && !isCaringModeCleared()) {
    const caringModeStrings: Record<string, {
      title: string;
      body: string;
      reasons: string[];
      nextSteps: string[];
    }> = {
      en: {
        title: 'A caring note — just for you',
        body: 'Pregnancy and breastfeeding are precious, delicate times, and your nutrition deserves Dr. Srinivas’s personal, in-person guidance — not an automatic plan. So for now the app will gently hold back the auto-generated diet. This is care, not a restriction. Please meet Dr. Srinivas directly; after he reviews you in person, he will unlock your personalised program right here on this device.',
        reasons: [
          'Every mother is unique, and your needs change week by week during this time.',
          'A direct, in-person review lets Dr. Srinivas tailor your nutrition safely around you and your baby.',
          'Your wellbeing and your baby’s come first — this deserves a personal touch, not an automatic plan.',
        ],
        nextSteps: [
          'Book a direct, in-person consultation with Dr. Srinivas.',
          'Keep learning — all lessons and education stay open for you.',
          'You may log your meals here to show Dr. Srinivas at your visit.',
          'After he reviews you in person, he will unlock your program on this device.',
        ],
      },
      hi: {
        title: 'आपके लिए एक स्नेह-भरा संदेश',
        body: 'गर्भावस्था और स्तनपान का समय बहुत खास और नाज़ुक होता है। इस समय आपके पोषण के लिए Dr. Srinivas का व्यक्तिगत, आमने-सामने मार्गदर्शन ज़रूरी है — कोई automatic plan नहीं। इसलिए अभी app अपने-आप कोई diet नहीं बनाएगा। यह कोई पाबंदी नहीं, बल्कि आपकी देखभाल है। कृपया Dr. Srinivas से सीधे मिलें; आपको आमने-सामने देखने के बाद वे आपका personalised program इसी device पर unlock कर देंगे।',
        reasons: [
          'हर माँ अलग होती है, और इस समय आपकी ज़रूरतें हर हफ़्ते बदलती रहती हैं।',
          'आमने-सामने जाँच से Dr. Srinivas आपके और आपके बच्चे के अनुसार पोषण को सुरक्षित रूप से तय कर पाते हैं।',
          'आपकी और आपके बच्चे की भलाई सबसे पहले — इसके लिए व्यक्तिगत देखभाल चाहिए, automatic plan नहीं।',
        ],
        nextSteps: [
          'Dr. Srinivas के साथ सीधे, आमने-सामने consultation बुक करें।',
          'सीखते रहें — सभी lessons और education आपके लिए खुले हैं।',
          'आप यहाँ अपने meals log कर सकती हैं और visit पर Dr. Srinivas को दिखा सकती हैं।',
          'आपको आमने-सामने देखने के बाद वे इस device पर आपका program unlock कर देंगे।',
        ],
      },
      te: {
        title: 'మీ కోసం ఒక ఆప్యాయమైన సందేశం',
        body: 'గర్భధారణ మరియు తల్లిపాలు ఇచ్చే సమయం చాలా విలువైనది, సున్నితమైనది. ఈ సమయంలో మీ పోషణ కోసం Dr. Srinivas గారి వ్యక్తిగత, ముఖాముఖి మార్గదర్శనం అవసరం — automatic plan కాదు. అందుకే ఇప్పుడు app దానంతట అదే ఏ diet ను తయారు చేయదు. ఇది ఒక ఆంక్ష కాదు, మీపై శ్రద్ధ. దయచేసి Dr. Srinivas గారిని నేరుగా కలవండి; మిమ్మల్ని ముఖాముఖి పరిశీలించిన తరువాత వారు మీ personalised program ను ఈ device లోనే unlock చేస్తారు.',
        reasons: [
          'ప్రతి తల్లి ప్రత్యేకం; ఈ సమయంలో మీ అవసరాలు ప్రతి వారం మారుతుంటాయి.',
          'ముఖాముఖి పరిశీలన వలన Dr. Srinivas మీకు, మీ బిడ్డకు తగినట్టుగా పోషణను సురక్షితంగా సర్దుబాటు చేయగలరు.',
          'మీ మరియు మీ బిడ్డ క్షేమమే ముందు — దీనికి వ్యక్తిగత శ్రద్ధ కావాలి, automatic plan కాదు.',
        ],
        nextSteps: [
          'Dr. Srinivas గారితో నేరుగా, ముఖాముఖి consultation బుక్ చేసుకోండి.',
          'నేర్చుకుంటూ ఉండండి — అన్ని lessons మరియు education మీ కోసం తెరిచే ఉంటాయి.',
          'మీరు ఇక్కడ మీ meals ను log చేసి, visit లో Dr. Srinivas గారికి చూపించవచ్చు.',
          'మిమ్మల్ని ముఖాముఖి పరిశీలించిన తరువాత వారు ఈ device లో మీ program ను unlock చేస్తారు.',
        ],
      },
      kn: {
        title: 'ನಿಮಗಾಗಿ ಒಂದು ಪ್ರೀತಿಯ ಸಂದೇಶ',
        body: 'ಗರ್ಭಧಾರಣೆ ಮತ್ತು ಎದೆಹಾಲುಣಿಸುವ ಸಮಯ ಬಹಳ ಅಮೂಲ್ಯ ಮತ್ತು ಸೂಕ್ಷ್ಮವಾದದ್ದು. ಈ ಸಮಯದಲ್ಲಿ ನಿಮ್ಮ ಪೋಷಣೆಗೆ Dr. Srinivas ಅವರ ವೈಯಕ್ತಿಕ, ಮುಖಾಮುಖಿ ಮಾರ್ಗದರ್ಶನ ಅಗತ್ಯ — automatic plan ಅಲ್ಲ. ಆದ್ದರಿಂದ ಈಗ app ತಾನಾಗಿಯೇ ಯಾವುದೇ diet ಅನ್ನು ತಯಾರಿಸುವುದಿಲ್ಲ. ಇದು ನಿರ್ಬಂಧವಲ್ಲ, ನಿಮ್ಮ ಬಗ್ಗೆ ಕಾಳಜಿ. ದಯವಿಟ್ಟು Dr. Srinivas ಅವರನ್ನು ನೇರವಾಗಿ ಭೇಟಿಯಾಗಿ; ನಿಮ್ಮನ್ನು ಮುಖಾಮುಖಿ ಪರಿಶೀಲಿಸಿದ ನಂತರ ಅವರು ನಿಮ್ಮ personalised program ಅನ್ನು ಈ device ನಲ್ಲಿಯೇ unlock ಮಾಡುತ್ತಾರೆ.',
        reasons: [
          'ಪ್ರತಿ ತಾಯಿಯೂ ವಿಶಿಷ್ಟ; ಈ ಸಮಯದಲ್ಲಿ ನಿಮ್ಮ ಅಗತ್ಯಗಳು ಪ್ರತಿ ವಾರ ಬದಲಾಗುತ್ತವೆ.',
          'ಮುಖಾಮುಖಿ ಪರಿಶೀಲನೆಯಿಂದ Dr. Srinivas ನಿಮಗೆ ಮತ್ತು ನಿಮ್ಮ ಮಗುವಿಗೆ ತಕ್ಕಂತೆ ಪೋಷಣೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಹೊಂದಿಸಬಲ್ಲರು.',
          'ನಿಮ್ಮ ಮತ್ತು ನಿಮ್ಮ ಮಗುವಿನ ಯೋಗಕ್ಷೇಮವೇ ಮೊದಲು — ಇದಕ್ಕೆ ವೈಯಕ್ತಿಕ ಕಾಳಜಿ ಬೇಕು, automatic plan ಅಲ್ಲ.',
        ],
        nextSteps: [
          'Dr. Srinivas ಅವರೊಂದಿಗೆ ನೇರವಾಗಿ, ಮುಖಾಮುಖಿ consultation ಬುಕ್ ಮಾಡಿ.',
          'ಕಲಿಯುತ್ತಿರಿ — ಎಲ್ಲಾ lessons ಮತ್ತು education ನಿಮಗಾಗಿ ತೆರೆದಿರುತ್ತವೆ.',
          'ನೀವು ಇಲ್ಲಿ ನಿಮ್ಮ meals ಅನ್ನು log ಮಾಡಿ, visit ನಲ್ಲಿ Dr. Srinivas ಅವರಿಗೆ ತೋರಿಸಬಹುದು.',
          'ನಿಮ್ಮನ್ನು ಮುಖಾಮುಖಿ ಪರಿಶೀಲಿಸಿದ ನಂತರ ಅವರು ಈ device ನಲ್ಲಿ ನಿಮ್ಮ program ಅನ್ನು unlock ಮಾಡುತ್ತಾರೆ.',
        ],
      },
    };
    const s = caringModeStrings[lang] ?? caringModeStrings.en;
    return {
      canGenerate: false,
      severity: 'info', // soft, NOT an alarm — rendered as a warm note, never red
      title: s.title,
      body: s.body,
      reasons: s.reasons,
      nextSteps: s.nextSteps,
      overrideAvailable: false, // cleared only via clinician PIN, not the generic override
      ruleId: 'CARING_MODE',
    };
  }

  // ─── WARNINGS (still allow generation, but show advisory) ─────────────────

  // CKD Stage 3 — protein cap to 0.8 g/kg (still allow generation)
  if (isCKD3) {
    return {
      canGenerate: true,
      severity: 'warning',
      title: 'CKD Stage 3 — protein modified',
      body: 'Plan generated with protein capped at 0.8 g/kg/day (vs standard 1.0+ g/kg). Track potassium and creatinine monthly.',
      reasons: [
        'CKD Stage 3 still allows moderate protein.',
        'Coconut water reduced — track serum K+ and creatinine.',
      ],
      nextSteps: [
        'Schedule lab work (K+, Na+, creatinine, eGFR) every 30 days.',
        'Coordinate with your nephrologist.',
      ],
      overrideAvailable: false,
      ruleId: 'OK',
    };
  }

  // Lactation only — modify but allow
  if (isLactating) {
    return {
      canGenerate: true,
      severity: 'info',
      title: 'Lactation — plan boosted +300 kcal',
      body: 'Plan includes an 11 AM nutrient-dense boost meal. Add ~200 kcal across other meals (WHO recommends +500 kcal during exclusive breastfeeding).',
      reasons: [],
      nextSteps: [
        'Monitor milk supply during liquid phase — if supply drops, contact lactation consultant.',
        'Stay hydrated (3-3.5 L/day).',
      ],
      overrideAvailable: false,
      ruleId: 'OK',
    };
  }

  // Pregnancy alone (no diabetes, no insulin) — still high caution
  if (isPregnant) {
    return {
      canGenerate: true,
      severity: 'warning',
      title: 'Pregnancy — IF window disabled',
      body: 'Plan generated with no intermittent fasting. Pregnancy requires steady glucose for fetal development.',
      reasons: [
        'Fasting in pregnancy raises ketones — potentially harmful for fetal CNS development.',
        '11 AM nutrient boost added (folate, iron, DHA, calcium).',
      ],
      nextSteps: [
        'Confirm plan with your OB-GYN before starting.',
        'Track fetal movement daily.',
        'Avoid raw juices in 1st trimester.',
      ],
      overrideAvailable: false,
      ruleId: 'OK',
    };
  }

  return OK;
}
