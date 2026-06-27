// ─────────────────────────────────────────────────────────────────────────────
// labFieldsCatalog.ts — Sir's clinical lab fields catalog (2026-05-16)
//
// 20+ common lab fields with:
//   • Display label (English + Hindi)
//   • Unit
//   • Reference ranges (Sir's clinical interpretation, NOT lab vendor "normal")
//   • Pattern matching for OCR auto-extraction
//   • Auto-grading rules (e.g., HbA1c >9 → severe diabetic)
//
// Drives:
//   • components/LabReportIntake.tsx — structured entry form
//   • services/labReportOCR.ts — OCR pattern matching
//   • services/supplementPrescriptionEngine.ts — already reads these values
// ─────────────────────────────────────────────────────────────────────────────

import type { HealthMetricType } from '../types';

// Sir's directive (2026-05-23): Added 'implausible' grade for values that fall
// outside physiologic bounds (e.g., Fasting Glucose 22 = impossible — patient
// would be in hypoglycemic coma). OCR + manual entry both validate against
// these bounds; out-of-range values get a red warning, NOT a green "Optimal".
export type LabGrade = 'optimal' | 'borderline' | 'high' | 'low' | 'severe_high' | 'severe_low' | 'implausible';

export interface LabFieldMeta {
  /** HealthMetric type key (must match types.ts HealthMetricType). */
  type: HealthMetricType;
  /** Display label in English. */
  label: string;
  /** Hindi/Hinglish subtitle. */
  hindiLabel?: string;
  /** Group for UI organization. */
  group: 'metabolic' | 'thyroid' | 'lipid' | 'vitamins_minerals' | 'kidney' | 'liver' | 'blood' | 'pcos' | 'other';
  /** Unit displayed in input field. */
  unit: string;
  /** Sample valid range (for placeholder). */
  placeholder: string;
  /** Sir's clinical interpretation grades. */
  grade: (value: number) => LabGrade;
  /** Short description of what the value means clinically. */
  meaning: string;
  /** Regex patterns to match in OCR text. Order matters — most specific first. */
  ocrPatterns: RegExp[];
  /**
   * Physiologic bounds — values OUTSIDE this range are clinically impossible
   * for a living patient. Typically means OCR misread (e.g., picked up a date
   * digit instead of the actual value) or user typo. UI shows red "⚠️ Verify"
   * warning instead of grading. Set conservatively wide to allow extremes
   * (e.g., FG 40-600 includes severe hypoglycemia and DKA).
   */
  physMin?: number;
  physMax?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: numeric grade boundaries
// ─────────────────────────────────────────────────────────────────────────────

const grade = (
  thresholds: { severeLow?: number; low?: number; borderline?: number; high?: number; severeHigh?: number },
) => (v: number): LabGrade => {
  if (thresholds.severeLow !== undefined && v < thresholds.severeLow) return 'severe_low';
  if (thresholds.low !== undefined && v < thresholds.low) return 'low';
  if (thresholds.severeHigh !== undefined && v >= thresholds.severeHigh) return 'severe_high';
  if (thresholds.high !== undefined && v >= thresholds.high) return 'high';
  if (thresholds.borderline !== undefined && v >= thresholds.borderline) return 'borderline';
  return 'optimal';
};

/**
 * Public helper: grade a value with physiologic plausibility check.
 * Always use this instead of calling `field.grade(value)` directly — this
 * one returns 'implausible' for out-of-bounds values (likely OCR misread).
 */
export function gradeWithPlausibility(field: LabFieldMeta, value: number): LabGrade {
  if (Number.isNaN(value)) return 'implausible';
  if (field.physMin !== undefined && value < field.physMin) return 'implausible';
  if (field.physMax !== undefined && value > field.physMax) return 'implausible';
  return field.grade(value);
}

// ─────────────────────────────────────────────────────────────────────────────
// LAB FIELDS CATALOG — Sir's clinical interpretation
// ─────────────────────────────────────────────────────────────────────────────

export const LAB_FIELDS: LabFieldMeta[] = [
  // ─── METABOLIC ─────────────────────────────────────────────────────
  {
    type: 'hba1c',
    label: 'HbA1c',
    hindiLabel: '3-month sugar average',
    group: 'metabolic',
    unit: '%',
    placeholder: 'e.g., 7.5',
    grade: grade({ high: 6.5, severeHigh: 9 }),
    meaning: '<6.5 = no diabetes · 6.5-7 mild · 7-9 moderate · >9 severe diabetic',
    ocrPatterns: [
      /HbA1c\s*[:\-]?\s*([\d.]+)\s*%?/i,
      /Glycated\s+Hemoglobin\s*[:\-]?\s*([\d.]+)/i,
      /Hb\s*A1C\s*[:\-]?\s*([\d.]+)/i,
    ],
    // HbA1c < 3.5% is impossible (even severe anemia); > 20% = lab error or death
    physMin: 3.5, physMax: 20,
  },
  {
    type: 'glucose',
    label: 'Fasting Glucose',
    hindiLabel: 'खाली पेट sugar',
    group: 'metabolic',
    unit: 'mg/dL',
    placeholder: 'e.g., 110',
    grade: grade({ severeLow: 50, low: 70, borderline: 100, high: 126, severeHigh: 200 }),
    meaning: '<70 hypoglycemia · 70-100 optimal · 100-125 borderline · 126+ diabetic · 200+ severe',
    ocrPatterns: [
      /Fasting\s+(?:Blood\s+)?(?:Glucose|Sugar)\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /FBS\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /Glucose\s*(?:fasting)?\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    // FG < 40 = severe hypoglycemic coma · > 600 = severe DKA (typical range 70-250)
    physMin: 40, physMax: 600,
  },
  {
    type: 'fasting_insulin',
    label: 'Fasting Insulin',
    hindiLabel: 'खाली पेट insulin',
    group: 'metabolic',
    unit: 'μIU/mL',
    placeholder: 'e.g., 12',
    grade: grade({ borderline: 10, high: 15, severeHigh: 25 }),
    meaning: '<10 optimal · 10-15 borderline · 15+ insulin resistance',
    ocrPatterns: [
      /Fasting\s+Insulin\s*[:\-]?\s*([\d.]+)/i,
      /Insulin\s*(?:fasting)?\s*[:\-]?\s*([\d.]+)\s*(?:μIU|uIU|mIU)/i,
    ],
    physMin: 0.5, physMax: 300,
  },
  {
    type: 'homa_ir',
    label: 'HOMA-IR',
    hindiLabel: 'Insulin resistance index',
    group: 'pcos',
    unit: '',
    placeholder: 'e.g., 2.5',
    grade: grade({ borderline: 1.5, high: 2.5, severeHigh: 4 }),
    meaning: '<1.5 optimal · 1.5-2.5 borderline · 2.5+ insulin resistance · 4+ severe',
    ocrPatterns: [
      /HOMA[\s\-]?IR\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0.1, physMax: 25,
  },

  // ─── THYROID ───────────────────────────────────────────────────────
  {
    type: 'tsh',
    label: 'TSH',
    hindiLabel: 'थायरॉइड hormone',
    group: 'thyroid',
    unit: 'μIU/mL',
    placeholder: 'e.g., 3.5',
    grade: grade({ low: 0.4, borderline: 2.5, high: 4.5, severeHigh: 10 }),
    meaning: '0.4-2.5 optimal · 2.5-4.5 borderline · >4.5 hypothyroid · >10 severe',
    ocrPatterns: [
      /TSH\s*[:\-]?\s*([\d.]+)/i,
      /Thyroid\s+Stimulating\s+Hormone\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0.01, physMax: 200,
  },
  {
    type: 'free_t3',
    label: 'Free T3',
    group: 'thyroid',
    unit: 'pg/mL',
    placeholder: 'e.g., 3.0',
    grade: grade({ low: 2.0, borderline: 2.3, high: 4.4 }),
    meaning: '2.3-4.2 optimal · low T3 = poor conversion (selenium-zinc helps)',
    ocrPatterns: [
      /Free\s+T3\s*[:\-]?\s*([\d.]+)/i,
      /FT3\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0.5, physMax: 30,
  },
  {
    type: 'free_t4',
    label: 'Free T4',
    group: 'thyroid',
    unit: 'ng/dL',
    placeholder: 'e.g., 1.2',
    grade: grade({ low: 0.7, borderline: 0.9, high: 1.8 }),
    meaning: '0.9-1.7 optimal',
    ocrPatterns: [
      /Free\s+T4\s*[:\-]?\s*([\d.]+)/i,
      /FT4\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0.1, physMax: 10,
  },
  {
    type: 'anti_tpo',
    label: 'Anti-TPO',
    hindiLabel: 'Hashimoto antibody test',
    group: 'thyroid',
    unit: 'IU/mL',
    placeholder: 'e.g., 25',
    grade: grade({ borderline: 25, high: 35, severeHigh: 100 }),
    meaning: '<35 negative · 35+ Hashimoto\'s · 100+ severe autoimmune',
    ocrPatterns: [
      /Anti[\s\-]?TPO\s*[:\-]?\s*([\d.]+)/i,
      /Thyroid\s+Peroxidase\s+Antibody\s*[:\-]?\s*([\d.]+)/i,
      /TPO\s+Ab\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0, physMax: 2000,
  },

  // ─── LIPID PROFILE ─────────────────────────────────────────────────
  {
    type: 'cholesterol',
    label: 'Total Cholesterol',
    group: 'lipid',
    unit: 'mg/dL',
    placeholder: 'e.g., 180',
    grade: grade({ borderline: 200, high: 240 }),
    meaning: '<200 optimal · 200-240 borderline · >240 high (book disputes mainstream)',
    ocrPatterns: [
      /Total\s+Cholesterol\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /Cholesterol\s*(?:Total)?\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 50, physMax: 800,
  },
  {
    type: 'ldl',
    label: 'LDL Cholesterol',
    group: 'lipid',
    unit: 'mg/dL',
    placeholder: 'e.g., 100',
    grade: grade({ borderline: 100, high: 130, severeHigh: 190 }),
    meaning: '<100 optimal · 100-130 borderline · 130+ high · 190+ severe',
    ocrPatterns: [
      /LDL\s*(?:Cholesterol)?\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /Low\s+Density\s+Lipoprotein\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 20, physMax: 500,
  },
  {
    type: 'hdl',
    label: 'HDL Cholesterol',
    group: 'lipid',
    unit: 'mg/dL',
    placeholder: 'e.g., 50',
    grade: grade({ severeLow: 30, low: 40 }),
    meaning: '>40 optimal · <40 low (cardiac risk)',
    ocrPatterns: [
      /HDL\s*(?:Cholesterol)?\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /High\s+Density\s+Lipoprotein\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 10, physMax: 150,
  },
  {
    type: 'triglycerides',
    label: 'Triglycerides',
    hindiLabel: 'Sir Triglize dose rule',
    group: 'lipid',
    unit: 'mg/dL',
    placeholder: 'e.g., 180',
    grade: grade({ borderline: 150, high: 200, severeHigh: 300 }),
    meaning: '<150 optimal · 150-300 elevated → Triglize 2/day · ≥300 → Triglize 3/day',
    ocrPatterns: [
      /Triglycerides\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /TG\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 20, physMax: 3000,
  },

  // ─── VITAMINS / MINERALS ──────────────────────────────────────────
  {
    type: 'vitamin_d',
    label: 'Vitamin D (25-OH-D)',
    hindiLabel: 'D3 dose इसी से तय होती है',
    group: 'vitamins_minerals',
    unit: 'ng/mL',
    placeholder: 'e.g., 25',
    grade: grade({ severeLow: 20, low: 30, high: 80 }),
    meaning: '<30 severe deficient → 10K/60K · 30-50 maintenance 5K · >50 optimal',
    ocrPatterns: [
      /(?:Vitamin\s*D|25[\s\-]?OH[\s\-]?D|25\s*Hydroxy\s*Vitamin\s*D)\s*[:\-]?\s*([\d.]+)/i,
      /Vit\.?\s*D\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 5, physMax: 200,
  },
  {
    type: 'vitamin_b12',
    label: 'Vitamin B12',
    group: 'vitamins_minerals',
    unit: 'pg/mL',
    placeholder: 'e.g., 400',
    grade: grade({ severeLow: 200, low: 300, high: 900 }),
    meaning: '<300 deficient (high-dose B12) · 300-900 optimal · >900 supplementing',
    ocrPatterns: [
      /Vitamin\s*B[\s\-]?12\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /Cobalamin\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /B12\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 50, physMax: 3000,
  },
  {
    type: 'serum_zinc',
    label: 'Serum Zinc',
    group: 'vitamins_minerals',
    unit: 'μg/dL',
    placeholder: 'e.g., 85',
    grade: grade({ severeLow: 60, low: 70 }),
    meaning: '<70 deficient → Zinc Picolinate override',
    ocrPatterns: [
      /(?:Serum\s+)?Zinc\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 20, physMax: 250,
  },
  {
    type: 'selenium',
    label: 'Selenium',
    group: 'vitamins_minerals',
    unit: 'μg/L',
    placeholder: 'e.g., 110',
    grade: grade({ severeLow: 80, low: 100 }),
    meaning: '<100 deficient · esp. for Hashimoto\'s patients',
    ocrPatterns: [
      /Selenium\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 20, physMax: 500,
  },
  {
    type: 'homocysteine',
    label: 'Homocysteine',
    hindiLabel: 'Methylation marker',
    group: 'vitamins_minerals',
    unit: 'μmol/L',
    placeholder: 'e.g., 8',
    grade: grade({ borderline: 10, high: 15, severeHigh: 30 }),
    meaning: '<10 optimal · >10 → Methyl-folate needed',
    ocrPatterns: [
      /Homocysteine\s*[:\-]?\s*([\d.]+)/i,
      /Hcy\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 1, physMax: 200,
  },
  {
    type: 'magnesium',
    label: 'Magnesium (RBC)',
    group: 'vitamins_minerals',
    unit: 'mg/dL',
    placeholder: 'e.g., 5.5',
    grade: grade({ severeLow: 4, low: 4.5 }),
    meaning: 'RBC Mg more accurate than serum · <4.5 deficient',
    ocrPatterns: [
      /(?:RBC\s+)?Magnesium\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 1, physMax: 10,
  },

  // ─── BLOOD ─────────────────────────────────────────────────────────
  {
    type: 'hemoglobin',
    label: 'Hemoglobin',
    hindiLabel: 'खून',
    group: 'blood',
    unit: 'g/dL',
    placeholder: 'e.g., 13.5',
    grade: grade({ severeLow: 9, low: 12 }),
    meaning: 'Female <12, Male <13 = anemia',
    ocrPatterns: [
      /(?:Hemoglobin|Hb|HGB)\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 3, physMax: 22,
  },
  {
    type: 'ferritin',
    label: 'Ferritin',
    hindiLabel: 'Iron stores · Iron dose इसी से तय होती है',
    group: 'blood',
    unit: 'ng/mL',
    placeholder: 'e.g., 45',
    grade: grade({ severeLow: 30, low: 50, high: 200 }),
    meaning: '<30 severe → Modern Iron · 50-60 borderline → Lohasava · >70 optimal',
    ocrPatterns: [
      /Ferritin\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 1, physMax: 5000,
  },
  {
    type: 'iron',
    label: 'Serum Iron',
    group: 'blood',
    unit: 'μg/dL',
    placeholder: 'e.g., 90',
    grade: grade({ severeLow: 40, low: 60 }),
    meaning: '60-170 optimal',
    ocrPatterns: [
      /(?:Serum\s+)?Iron\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 5, physMax: 500,
  },

  // ─── KIDNEY ────────────────────────────────────────────────────────
  {
    type: 'creatinine',
    label: 'Serum Creatinine',
    group: 'kidney',
    unit: 'mg/dL',
    placeholder: 'e.g., 0.9',
    grade: grade({ borderline: 1.2, high: 1.5, severeHigh: 2 }),
    meaning: '<1.2 optimal · 1.2-1.5 borderline · >1.5 CKD',
    ocrPatterns: [
      /Creatinine\s*(?:Serum)?\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0.1, physMax: 20,
  },
  {
    type: 'egfr',
    label: 'eGFR',
    hindiLabel: 'Kidney filtration rate',
    group: 'kidney',
    unit: 'mL/min',
    placeholder: 'e.g., 95',
    grade: grade({ severeLow: 30, low: 60, borderline: 90 }),
    meaning: '>90 normal · 60-90 mild CKD · 30-60 moderate · <30 severe',
    ocrPatterns: [
      /eGFR\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
      /Estimated\s+GFR\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
    ],
    physMin: 5, physMax: 180,
  },
  {
    type: 'microalbumin',
    label: 'Microalbumin',
    hindiLabel: 'Kidney early damage',
    group: 'kidney',
    unit: 'mg/g',
    placeholder: 'e.g., 25',
    grade: grade({ borderline: 30, high: 300, severeHigh: 1000 }),
    meaning: '<30 normal · 30-300 microalbuminuria · >300 macroalbuminuria',
    ocrPatterns: [
      /Microalbumin(?:uria)?\s*[:\-]?\s*([\d.]+)/i,
      /Albumin\s*\/\s*Creatinine\s+ratio\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0, physMax: 10000,
  },

  // Patch R52 (2026-05-27) — Round 28 C5 fix: Critical electrolytes
  // and thyroid panel added. Previously absent → no validation possible.
  // Potassium >6.0 = hyperkalemia (cardiac arrhythmia risk in cardiac
  // + ACE inhibitor patients per R28 C1-2 finding).
  {
    type: 'potassium',
    label: 'Serum Potassium (K+)',
    hindiLabel: 'पोटैशियम स्तर',
    group: 'kidney',
    unit: 'mEq/L',
    placeholder: 'e.g., 4.2',
    grade: grade({ severeLow: 3.0, low: 3.5, borderline: 5.0, high: 5.5, severeHigh: 6.0 }),
    meaning: '3.5-5.0 normal · <3.5 hypokalemia · >5.5 hyperkalemia · >6.0 EMERGENCY',
    ocrPatterns: [
      /Potassium\s*(?:Serum)?\s*[:\-]?\s*([\d.]+)/i,
      /K\+\s*[:\-]?\s*([\d.]+)/i,
      /Sr\.?\s+K\s*[:\-]?\s*([\d.]+)/i,
    ],
    // Patch R53 (2026-05-27) — Round 29 C6-F5 fix:
    // physMin raised from 1.0 → 2.5. Serum K+ < 2.0 is incompatible with life
    // (cardiac arrest threshold ~2.0). A reading of "1.0" almost always means
    // OCR decimal-point error — flagging as implausible prevents bad data entry.
    physMin: 2.5, physMax: 10.0,
  },
  {
    type: 'sodium',
    label: 'Serum Sodium (Na+)',
    hindiLabel: 'सोडियम स्तर',
    group: 'kidney',
    unit: 'mEq/L',
    placeholder: 'e.g., 140',
    grade: grade({ severeLow: 125, low: 135, borderline: 145, high: 150, severeHigh: 160 }),
    meaning: '135-145 normal · <135 hyponatremia · >145 hypernatremia',
    ocrPatterns: [
      /Sodium\s*(?:Serum)?\s*[:\-]?\s*([\d.]+)/i,
      /Na\+\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 100, physMax: 200,
  },

  // Note: TSH/Free T3/Free T4/Anti-TPO already exist above in catalog
  // (lines ~155-205) — R28 finding C5 "Hypothyroid labs not in catalog"
  // was a false positive on Codebuff's part. Verified present.

  // ─── PCOS ──────────────────────────────────────────────────────────
  {
    type: 'amh',
    label: 'AMH (Anti-Müllerian)',
    hindiLabel: 'Ovarian reserve · PCOS marker',
    group: 'pcos',
    unit: 'ng/mL',
    placeholder: 'e.g., 4.5',
    grade: grade({ severeLow: 1, low: 1.5, high: 5, severeHigh: 10 }),
    meaning: '1.5-5 normal · >5 PCOS · >10 severe PCOS · <1.5 low reserve',
    ocrPatterns: [
      /(?:AMH|Anti[\s\-]?Müllerian|Mullerian)\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0.01, physMax: 50,
  },

  // ─── LIVER / OTHER ─────────────────────────────────────────────────
  {
    type: 'bilirubin',
    label: 'Bilirubin (Total)',
    group: 'liver',
    unit: 'mg/dL',
    placeholder: 'e.g., 0.8',
    grade: grade({ borderline: 1.2, high: 2 }),
    meaning: '<1.2 normal · >2 jaundice',
    ocrPatterns: [
      /Bilirubin\s*(?:Total)?\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0.05, physMax: 30,
  },
  {
    type: 'uricAcid',
    label: 'Uric Acid',
    hindiLabel: 'Gout marker',
    group: 'other',
    unit: 'mg/dL',
    placeholder: 'e.g., 5.5',
    grade: grade({ borderline: 6, high: 7, severeHigh: 9 }),
    meaning: 'Female <6, Male <7 = optimal · >7 gout risk',
    ocrPatterns: [
      /Uric\s+Acid\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0.5, physMax: 25,
  },

  // Patch R58 (2026-05-27) — BP1-Gap1C LADA autoantibody panel.
  // Patients who complete BaselineTestRequisition and get anti-GAD / anti-IA-2
  // tested can enter results here. If positive, patientGuard.ts LADA reflex
  // fires and blocks fasting protocol (DKA risk identical to T1D).
  {
    type: 'anti_gad',
    label: 'Anti-GAD65 (Autoantibody)',
    hindiLabel: 'LADA / Type 1 परीक्षण · >10 = autoimmune diabetes',
    group: 'other',
    unit: 'IU/mL',
    placeholder: 'e.g., 5',
    grade: grade({ borderline: 5, high: 10, severeHigh: 50 }),
    meaning: '<5 negative · 5-10 borderline · >10 LADA/T1D — protocol BLOCKED',
    ocrPatterns: [
      /Anti[\s\-]?GAD(?:65)?\s*[:\-]?\s*([\d.]+)/i,
      /GAD\s*(?:65\s*)?(?:Antibody|Ab)\s*[:\-]?\s*([\d.]+)/i,
      /Glutamic\s+Acid\s+Decarboxylase\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0, physMax: 5000,
  },
  {
    type: 'anti_ia2',
    label: 'Anti-IA-2 (Autoantibody)',
    hindiLabel: 'LADA confirmation · >5 = autoimmune diabetes',
    group: 'other',
    unit: 'U/mL',
    placeholder: 'e.g., 2',
    grade: grade({ borderline: 2, high: 5, severeHigh: 20 }),
    meaning: '<2 negative · 2-5 borderline · >5 LADA/T1D — protocol BLOCKED',
    ocrPatterns: [
      /Anti[\s\-]?IA[\s\-]?2\s*[:\-]?\s*([\d.]+)/i,
      /Islet\s+(?:Cell\s+)?Antigen\s*2?\s*[:\-]?\s*([\d.]+)/i,
      /IA[\s\-]?2\s+Antibod(?:y|ies)\s*[:\-]?\s*([\d.]+)/i,
    ],
    physMin: 0, physMax: 2000,
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────

export function getLabFieldMeta(type: HealthMetricType): LabFieldMeta | undefined {
  return LAB_FIELDS.find(f => f.type === type);
}

export function getLabFieldsByGroup(group: LabFieldMeta['group']): LabFieldMeta[] {
  return LAB_FIELDS.filter(f => f.group === group);
}

export function gradeColorClass(grade: LabGrade): string {
  switch (grade) {
    case 'optimal':       return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    case 'borderline':    return 'text-amber-700 bg-amber-50 border-amber-200';
    case 'low':           return 'text-sky-700 bg-sky-50 border-sky-200';
    case 'severe_low':    return 'text-blue-700 bg-blue-100 border-blue-300';
    case 'high':          return 'text-orange-700 bg-orange-50 border-orange-200';
    case 'severe_high':   return 'text-rose-700 bg-rose-50 border-rose-200';
    // Sir's directive (2026-05-23): Implausible = OCR error / typo — red, strong
    case 'implausible':   return 'text-red-700 bg-red-50 border-red-300 ring-1 ring-red-200';
  }
}

export function gradeLabel(grade: LabGrade): string {
  switch (grade) {
    case 'optimal':       return '✓ Optimal';
    case 'borderline':    return '⚠ Borderline';
    case 'low':           return '↓ Low';
    case 'severe_low':    return '⚠ Severely Low';
    case 'high':          return '↑ High';
    case 'severe_high':   return '⚠ Severely High';
    // Sir's directive (2026-05-23): Implausible — patient sees this when value
    // looks like an OCR error or typo. Forces them to verify before saving.
    case 'implausible':   return '⚠️ Verify — looks unusual';
  }
}

export const LAB_GROUPS: { id: LabFieldMeta['group']; label: string; emoji: string }[] = [
  { id: 'metabolic',         label: 'Metabolic',          emoji: '🍬' },
  { id: 'thyroid',           label: 'Thyroid',             emoji: '🦋' },
  { id: 'lipid',             label: 'Lipid Profile',       emoji: '❤️' },
  { id: 'vitamins_minerals', label: 'Vitamins & Minerals', emoji: '💊' },
  { id: 'blood',             label: 'Blood / Iron',        emoji: '🩸' },
  { id: 'kidney',            label: 'Kidney',              emoji: '🫘' },
  { id: 'liver',             label: 'Liver',               emoji: '🫧' },
  { id: 'pcos',              label: 'PCOS Workup',         emoji: '♀️' },
  { id: 'other',             label: 'Other',               emoji: '🧪' },
];
