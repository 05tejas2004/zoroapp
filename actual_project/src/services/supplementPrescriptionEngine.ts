// ─────────────────────────────────────────────────────────────────────────────
// supplementPrescriptionEngine.ts — DETERMINISTIC supplement prescription
//
// Same patient profile → same prescription. Always. Zero AI involvement.
// Auditable, offline, fast.
//
// Rules sourced from:
//   • TestRun/02_core_rules/SUPPLEMENTS_MANDATORY_TIER1.md (canonical)
//   • memory/reference_supplements_sir_curated.md (locked picks)
//
// Validated test case (Sir 2026-05-16):
//   Patient: Female · Vit D 20 · TSH abnormal · PCOD/PCOS · Hair fall
//   Expected: 9 supplements (5 Tier 1 + 4 Tier 2) · ₹6,600/month
// ─────────────────────────────────────────────────────────────────────────────

import type { PatientProfile } from '../types/patientProfile';
import type { Supplement } from '../data/supplementsLibrary';
import {
  TIER1_SUPPLEMENTS,
  TIER2_SUPPLEMENTS,
  FOOD_FIRST_NUTRIENTS,
  getSupplementById,
} from '../data/supplementsLibrary';

export interface SupplementPick {
  supplement: Supplement;
  reason: string;
  trigger: string;
  alternatives?: Supplement[];   // patient can swap for these
  /** Optional dose override — engine may set per-patient dose (e.g., Triglize varies by TG level). */
  doseOverride?: string;
  timingOverride?: string;
}

export interface Prescription {
  generatedAt: string;
  patientSummary: string;        // one-line "Female · 38y · PCOS + Hair fall · Vit D 20"

  tier1Picks: SupplementPick[];
  tier2Picks: SupplementPick[];

  foodFirstReminders: typeof FOOD_FIRST_NUTRIENTS;
  followUpLabs: string[];

  /** Patient-safety notes (e.g., supplements withheld due to renal status). Rendered prominently. */
  safetyNotes: string[];

  totalMonthlyCostINR: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Zinc override rule (Sir-approved 2026-05-16)
// ─────────────────────────────────────────────────────────────────────────────

function shouldOverrideToZincPicolinate(profile: PatientProfile): boolean {
  const m = profile.supplementMarkers;
  const labs = profile.labs;
  const c = profile.conditions;

  // Condition-based overrides
  if (m?.hair_fall) return true;
  if (m?.acne) return true;
  if (m?.wound_healing_issues) return true;
  if (m?.fertility_issue) return true;
  if (m?.cancer_support) return true;
  if (m?.pregnant) return true;
  if (m?.lactating) return true;
  if (c.pcod) return true;

  // Lab-based overrides
  if (labs.serum_zinc !== undefined && labs.serum_zinc < 70) return true;

  // HbA1c >9% with skin issues
  if (labs.hba1c !== undefined && labs.hba1c > 9 && (m?.acne || m?.wound_healing_issues)) {
    return true;
  }

  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// Renal-safety guard (R113 — PERFECTION-AUDIT P0.1, Rule 5)
// Impaired kidneys cannot excrete magnesium / potassium / trace minerals →
// supplementing them risks hypermagnesemia + hyperkalemia. Gate the two
// UNIVERSAL picks (Mg glycinate + ConcenTrace mineral drops) behind this.
// Threshold reuses the app's OWN kidney-stress rule (conditionRules.ts:
// creatinine > 1.2) + KDIGO eGFR < 60 (CKD G3+) — no new clinical threshold invented.
// ─────────────────────────────────────────────────────────────────────────────
function hasRenalConcern(profile: PatientProfile): boolean {
  const c = profile.conditions;
  const labs = profile.labs;
  if (c.ckd) return true;
  if (labs.egfr !== undefined && labs.egfr < 60) return true;
  if (labs.creatinine !== undefined && labs.creatinine > 1.2) return true;
  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// Build prescription
// ─────────────────────────────────────────────────────────────────────────────

export function buildPrescription(profile: PatientProfile, now: Date = new Date()): Prescription {
  const tier1Picks: SupplementPick[] = [];
  const tier2Picks: SupplementPick[] = [];
  const safetyNotes: string[] = [];
  const renalConcern = hasRenalConcern(profile);

  // ─── TIER 1 ───

  // 1. Vitamin D — RULE-BASED
  const vitD = profile.labs.vitamin_d;
  if (vitD === undefined || vitD < 30) {
    // High-dose loading needed
    const carbamide10K = getSupplementById('carbamide_d3_10k_chewable')!;
    const bonDK60K = getSupplementById('bondk_d3_60k_weekly')!;
    const k2Standalone = getSupplementById('wellbeing_k2_mk7_100mcg')!;

    tier1Picks.push({
      supplement: carbamide10K,
      reason: vitD !== undefined
        ? `Vit D ${vitD} ng/mL — severe deficiency (<30). High-dose loading 10,000 IU daily × 8 weeks → retest.`
        : 'Vit D not tested. Defaulting to high-dose loading (most Indians deficient). Recommend test ASAP.',
      trigger: 'vitamin_d_deficient',
      alternatives: [bonDK60K],
    });

    tier1Picks.push({
      supplement: k2Standalone,
      reason: 'D3 and K2 work together — K2 directs calcium to bones and away from arteries. High-dose D3 products are plain D3, so K2 needs to be taken separately.',
      trigger: 'k2_pair_required',
    });
  } else if (vitD >= 30 && vitD <= 50) {
    const dake5K = getSupplementById('decode_age_dake_5k')!;
    tier1Picks.push({
      supplement: dake5K,
      reason: `Vit D ${vitD} ng/mL — maintenance range (30-50). 5K + K2 combo daily.`,
      trigger: 'vitamin_d_maintenance',
    });
  }
  // If vitD > 50 → no D3 supplement (toxicity range)

  // 2. Magnesium Glycinate — UNIVERSAL (withheld if renal concern — R113 P0.1)
  if (!renalConcern) {
    tier1Picks.push({
      supplement: getSupplementById('healthyhey_mg_glycinate')!,
      reason: 'Universal: ~50% of Indians sub-optimal Mg. Supports sleep, cortisol, insulin sensitivity.',
      trigger: 'universal_tier1',
    });
  }

  // 3. Zinc — GENDER-RULE + CONDITION-OVERRIDE
  const useZincPicolinate = shouldOverrideToZincPicolinate(profile) || profile.gender === 'male';
  const zincPick = useZincPicolinate
    ? getSupplementById('carbamide_zinconova_p')!
    : getSupplementById('carbamide_zinconova_c')!;
  const overrideTriggers: string[] = [];
  if (profile.supplementMarkers?.hair_fall) overrideTriggers.push('hair fall');
  if (profile.supplementMarkers?.acne) overrideTriggers.push('acne');
  if (profile.conditions.pcod) overrideTriggers.push('PCOS');
  if (profile.supplementMarkers?.pregnant) overrideTriggers.push('pregnancy');
  if (profile.supplementMarkers?.lactating) overrideTriggers.push('lactation');
  if (profile.supplementMarkers?.wound_healing_issues) overrideTriggers.push('wound healing');
  if (profile.supplementMarkers?.fertility_issue) overrideTriggers.push('fertility');
  if (profile.supplementMarkers?.cancer_support) overrideTriggers.push('cancer support');

  let zincReason: string;
  if (profile.gender === 'male') {
    zincReason = 'Male default: Picolinate (best absorption, supports testosterone, fertility, prostate).';
  } else if (overrideTriggers.length > 0) {
    zincReason = `Female with override condition(s): ${overrideTriggers.join(', ')} → upgrade to Picolinate.`;
  } else {
    zincReason = 'Female default: Citrate (gentler, balances iron-zinc).';
  }

  tier1Picks.push({
    supplement: zincPick,
    reason: zincReason,
    trigger: 'zinc_gender_rule',
    alternatives: useZincPicolinate
      ? [getSupplementById('carbamide_zinconova_c')!]
      : [getSupplementById('carbamide_zinconova_p')!],
  });

  // 4. B12 — UNIVERSAL
  tier1Picks.push({
    supplement: getSupplementById('inlife_b12_nurospan')!,
    reason: 'Universal: Vegetarian + age 60+ + Metformin users routinely deficient. Methylcobalamin active form. Combo includes ALA (diabetic neuropathy support).',
    trigger: 'universal_tier1',
  });

  // 5. Mineral Drops — UNIVERSAL (withheld if renal concern — R113 P0.1)
  if (!renalConcern) {
    tier1Picks.push({
      supplement: getSupplementById('wellbeing_concentrace_drops')!,
      reason: 'Universal: RO water strips 70+ trace minerals daily. Replenishment essential per book Ch.11.',
      trigger: 'universal_tier1',
    });
  } else {
    safetyNotes.push(
      'Kidney function appears reduced (CKD / eGFR < 60 / creatinine > 1.2). Magnesium and trace-mineral drops have NOT been auto-prescribed — weak kidneys can build up magnesium and potassium to dangerous levels. Please consult your nephrologist or doctor before taking ANY magnesium or mineral supplement.'
    );
  }

  // ─── TIER 2 ───

  const ageOver40 = profile.age >= 40;
  const isDiabetic =
    profile.conditions.diabetic !== 'none' ||
    (profile.labs.hba1c !== undefined && profile.labs.hba1c >= 6.5);
  const isHypothyroid = profile.conditions.thyroid_hypo ||
    (profile.labs.tsh !== undefined && profile.labs.tsh > 4.5);
  const hasHashimoto = profile.supplementMarkers?.hashimoto ||
    (profile.labs.antiTPO !== undefined && profile.labs.antiTPO > 35);

  // CoQ10 + Selenium combo — for age 40+ OR heart OR thyroid
  if (ageOver40 || profile.supplementMarkers?.heart_disease || isHypothyroid) {
    const triggers: string[] = [];
    if (ageOver40) triggers.push(`age ${profile.age}`);
    if (profile.supplementMarkers?.heart_disease) triggers.push('heart disease');
    if (isHypothyroid) triggers.push('hypothyroid');

    tier2Picks.push({
      supplement: getSupplementById('carbamide_coq10_selenium')!,
      reason: `2-in-1 combo (CoQ10 mitochondrial + basic Selenium thyroid). Triggers: ${triggers.join(', ')}.`,
      trigger: 'coq10_indication',
    });
  }

  // Extra Selenium 200mcg for Hashimoto's
  if (hasHashimoto) {
    tier2Picks.push({
      supplement: getSupplementById('selenium_200mcg_standalone')!,
      reason: 'Hashimoto\'s confirmed (Anti-TPO >35). Need 200 mcg Selenium for antibody reduction (CoQ10 combo only has 40 mcg — insufficient).',
      trigger: 'hashimoto_confirmed',
    });
  }

  // Iron — DUAL APPROACH
  const ferritin = profile.labs.ferritin;
  if (ferritin !== undefined) {
    if (ferritin < 30) {
      tier2Picks.push({
        supplement: getSupplementById('carbamide_chelated_iron_combo')!,
        reason: `Ferritin ${ferritin} ng/mL — severe deficiency. Modern Iron Bisglycinate + co-factors (Vit C, B12, Folate, Zinc, Beetroot).`,
        trigger: 'ferritin_severe',
      });
    } else if (ferritin >= 50 && ferritin <= 60) {
      tier2Picks.push({
        supplement: getSupplementById('dabur_lohasava_ayurvedic')!,
        reason: `Ferritin ${ferritin} ng/mL — borderline. Ayurvedic Lohasava morning + evening (gentler approach).`,
        trigger: 'ferritin_borderline',
      });
    }
  }

  // Berberine — MANDATORY for diabetics (Sir directive)
  if (isDiabetic) {
    // If diabetic PCOS, use combo product
    if (profile.conditions.pcod) {
      tier2Picks.push({
        supplement: getSupplementById('emcure_arth_pcos_berberine')!,
        reason: `Diabetic PCOS — Arth combo covers BOTH Berberine (diabetes) and Inositol (PCOS) in one product.`,
        trigger: 'diabetic_pcos',
      });
    } else {
      tier2Picks.push({
        supplement: getSupplementById('wellbeing_slow_berberine_combo')!,
        reason: `Diabetic (HbA1c ${profile.labs.hba1c ?? 'untested'}). Berberine recommended per protocol. Premium 4-in-1 combo (Berberine + Karela + Cinnamon + Gymnema).`,
        trigger: 'diabetic_mandatory',
        alternatives: [
          getSupplementById('zeroharm_berberine_800')!,
          getSupplementById('healthyhey_chromium_picolinate')!,
        ],
      });
    }
  }

  // PCOS/PCOD — Myo-Inositol (non-diabetic case)
  if (profile.conditions.pcod && !isDiabetic) {
    tier2Picks.push({
      supplement: getSupplementById('carbamide_pcos_balance')!,
      reason: 'PCOS/PCOD — Myo + D-Chiro 40:1 (gold-standard clinical ratio). Improves insulin sensitivity, ovulation, androgen balance.',
      trigger: 'pcos_non_diabetic',
    });
  }

  // Collagen — joint, hair, skin
  const needsCollagen =
    profile.supplementMarkers?.joint_pain ||
    profile.supplementMarkers?.hair_fall ||
    profile.supplementMarkers?.skin_aging ||
    profile.age >= 40;
  if (needsCollagen) {
    const triggers: string[] = [];
    if (profile.supplementMarkers?.joint_pain) triggers.push('joint pain');
    if (profile.supplementMarkers?.hair_fall) triggers.push('hair fall');
    if (profile.supplementMarkers?.skin_aging) triggers.push('skin aging');
    if (profile.age >= 40 && triggers.length === 0) triggers.push(`age ${profile.age}`);

    tier2Picks.push({
      supplement: getSupplementById('carbamide_collagen_peptides_advanced')!,
      reason: `Triggers: ${triggers.join(', ')}. Hydrolyzed peptides 20g + Hyaluronic Acid + Vit C + Type 1&3.`,
      trigger: 'collagen_indication',
      alternatives: [getSupplementById('carbamide_marine_collagen_tablet')!],
    });
  }

  // Ashwagandha — stress/thyroid/hair/sleep
  const needsAshwagandha =
    profile.supplementMarkers?.stress ||
    profile.supplementMarkers?.insomnia ||
    isHypothyroid ||
    profile.supplementMarkers?.hair_fall;
  if (needsAshwagandha) {
    const triggers: string[] = [];
    if (profile.supplementMarkers?.stress) triggers.push('stress');
    if (profile.supplementMarkers?.insomnia) triggers.push('insomnia');
    if (isHypothyroid) triggers.push('hypothyroid');
    if (profile.supplementMarkers?.hair_fall) triggers.push('hair fall');

    const pick = hasHashimoto
      ? getSupplementById('miduty_triple_thyroid_care')!
      : getSupplementById('carbamide_ksm66_ashwagandha')!;

    tier2Picks.push({
      supplement: pick,
      reason: `Triggers: ${triggers.join(', ')}. KSM-66 form (most clinical evidence). ${hasHashimoto ? 'Hashimoto\'s — using thyroid-specific combo with Zn+Se.' : 'Standard KSM-66.'}`,
      trigger: 'ashwagandha_indication',
    });
  }

  // GERD / Acidity / Indigestion / Gas / Bloating → Dipya Digestive Syrup
  if (profile.conditions.gerd_acidity) {
    tier2Picks.push({
      supplement: getSupplementById('dipya_digestive_syrup')!,
      reason: 'GERD / hyperacidity / indigestion / gas / bloating reported. Ayurvedic alternative to PPIs (which deplete B12, magnesium long-term).',
      trigger: 'gerd_acidity_indication',
    });
  }

  // Triglycerides — Sir's dose-rule (Triglize tablets)
  const tg = profile.labs.triglycerides;
  if (tg !== undefined && tg >= 150) {  // 150+ = borderline high (NCEP ATP III)
    const triglize = getSupplementById('apex_triglize_tablets')!;
    if (tg < 300) {
      // Moderate elevation: 2 tablets/day (1 morning + 1 evening)
      tier2Picks.push({
        supplement: triglize,
        reason: `Triglycerides ${tg} mg/dL — elevated (150-300 range). Recommended dose: 1 tablet morning + 1 tablet evening (2/day).`,
        trigger: 'triglycerides_moderate',
        doseOverride: '1 tablet morning + 1 tablet evening (2 tablets/day)',
        timingOverride: 'Morning with breakfast + Evening with dinner',
      });
    } else {
      // Severe elevation: 3 tablets/day
      tier2Picks.push({
        supplement: triglize,
        reason: `Triglycerides ${tg} mg/dL — severely elevated (≥300). Recommended dose: 1 tablet × 3 times/day.`,
        trigger: 'triglycerides_severe',
        doseOverride: '1 tablet × 3 times daily (3 tablets/day total)',
        timingOverride: 'Morning with breakfast + Afternoon with lunch + Evening with dinner',
      });
    }
  }

  // B-Complex — only if labs show
  if (profile.labs.homocysteine !== undefined && profile.labs.homocysteine > 10) {
    tier2Picks.push({
      supplement: getSupplementById('wellbeing_methylated_bcomplex')!,
      reason: `Homocysteine ${profile.labs.homocysteine} μmol/L — elevated (>10). Need active Methyl-folate + P5P.`,
      trigger: 'homocysteine_elevated',
    });
  }

  // ─── Calculate total cost ───
  const totalMonthlyCostINR =
    tier1Picks.reduce((sum, p) => sum + (p.supplement.priceINR ?? 0), 0) +
    tier2Picks.reduce((sum, p) => sum + (p.supplement.priceINR ?? 0), 0);

  // ─── Patient summary ───
  const summaryParts: string[] = [
    `${profile.gender === 'male' ? 'Male' : profile.gender === 'female' ? 'Female' : 'Patient'}`,
    `${profile.age}y`,
  ];
  if (profile.conditions.pcod) summaryParts.push('PCOS');
  if (isDiabetic) summaryParts.push(`Diabetic ${profile.conditions.diabetic !== 'none' ? `(${profile.conditions.diabetic})` : ''}`);
  if (isHypothyroid) summaryParts.push('Hypothyroid');
  if (hasHashimoto) summaryParts.push('Hashimoto\'s');
  if (profile.conditions.fatty_liver) summaryParts.push('Fatty Liver');
  if (profile.conditions.gerd_acidity) summaryParts.push('GERD/Acidity');
  if (profile.supplementMarkers?.hair_fall) summaryParts.push('Hair fall');
  if (vitD !== undefined && vitD < 30) summaryParts.push(`Vit D ${vitD}`);
  if (ferritin !== undefined && ferritin < 50) summaryParts.push(`Ferritin ${ferritin}`);
  if (tg !== undefined && tg >= 150) summaryParts.push(`TG ${tg}`);

  const patientSummary = summaryParts.join(' · ');

  // ─── Recommended follow-up labs ───
  const followUpLabs: string[] = [];
  if (profile.conditions.pcod) {
    followUpLabs.push('Fasting Insulin + HOMA-IR (PCOS workup)');
    followUpLabs.push('Anti-Müllerian Hormone (AMH)');
  }
  if (isHypothyroid && !hasHashimoto) {
    followUpLabs.push('Anti-TPO antibody (confirm Hashimoto\'s)');
    followUpLabs.push('Free T3, Free T4 (complete thyroid panel)');
  }
  if (profile.supplementMarkers?.hair_fall && ferritin === undefined) {
    followUpLabs.push('Ferritin (hair fall workup — drives Iron pick)');
  }
  if (vitD === undefined) {
    followUpLabs.push('Serum 25-OH-D (Vit D status — drives D3 dose)');
  } else if (vitD < 30) {
    followUpLabs.push('Recheck Vit D after 8 weeks high-dose loading');
  }
  if (profile.labs.b12 === undefined) {
    followUpLabs.push('Serum B12 + Methylmalonic Acid + Homocysteine');
  }
  if (profile.labs.hba1c === undefined && profile.age >= 35) {
    followUpLabs.push('HbA1c (diabetic screening)');
  }
  if (profile.labs.serum_zinc === undefined) {
    followUpLabs.push('Serum Zinc');
  }
  if (profile.labs.triglycerides === undefined && profile.age >= 30) {
    followUpLabs.push('Fasting Lipid Profile (Triglycerides + LDL/HDL — drives Triglize dose)');
  }
  if (tg !== undefined && tg >= 150) {
    followUpLabs.push('Recheck Lipid Profile after 8 weeks Triglize therapy');
  }

  return {
    generatedAt: now.toISOString(),
    patientSummary,
    tier1Picks,
    tier2Picks,
    foodFirstReminders: FOOD_FIRST_NUTRIENTS,
    followUpLabs,
    safetyNotes,
    totalMonthlyCostINR,
  };
}
