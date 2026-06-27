// ─────────────────────────────────────────────────────────────────────────────
// Medical Metric → Condition Identification + Targeted Interventions
// Maps lab values to root-cause conditions per Dr. Srinivas's protocol.
// Used by reversalProtocolService to generate personalized 30-day plans.
//
// Patch R61 (2026-05-27) — Round 36 C5 fix:
// Previously analyzeMetrics() output was DEAD CODE — only reversalProtocolService
// consumed it. localDietService.generateLocalDietPlan() ignored lab values
// entirely. R61 wires a converter (healthMetricsToInput) + ConditionModifiers
// derivation so abnormal labs actually change the generated meal plan.
// ─────────────────────────────────────────────────────────────────────────────

import type { HealthMetric } from '../types';

export type ConditionId =
  | 'diabetes'
  | 'prediabetes'
  | 'insulin_resistance'
  | 'fatty_liver'
  | 'high_cholesterol'
  | 'hypertension'
  | 'thyroid_dysfunction'
  | 'vitamin_d_deficiency'
  | 'kidney_stress'
  | 'inflammation'
  | 'obesity'
  | 'general_wellness';

export interface MetricInput {
  hba1c?: number;              // %
  fastingGlucose?: number;     // mg/dL
  totalCholesterol?: number;   // mg/dL
  ldl?: number;                // mg/dL
  hdl?: number;                // mg/dL
  triglycerides?: number;      // mg/dL
  alt?: number;                // U/L (liver)
  ast?: number;                // U/L (liver)
  vitaminD?: number;           // ng/mL
  tsh?: number;                // mIU/L
  t3?: number;                 // ng/dL
  t4?: number;                 // µg/dL
  systolicBP?: number;         // mmHg
  diastolicBP?: number;        // mmHg
  creatinine?: number;         // mg/dL
  urea?: number;               // mg/dL
  hsCRP?: number;              // mg/L (inflammation marker)
  weightKg?: number;
  heightCm?: number;
}

export interface IdentifiedCondition {
  id: ConditionId;
  severity: 'mild' | 'moderate' | 'severe';
  triggerMetric: { name: string; value: number; unit: string; reference: string };
  rootCause: { en: string; hi: string };
  primaryInterventions: { en: string; hi: string }[];
  pinnedLessonDays: number[];          // lesson days from data/lessons.ts to auto-pin
  recommendedJuices: string[];         // recipe IDs from data/recipes.ts
  expectedLabChange: { en: string; hi: string };
}

// ─── Metric Analyzers ────────────────────────────────────────────────────────

export function analyzeMetrics(m: MetricInput): IdentifiedCondition[] {
  const conditions: IdentifiedCondition[] = [];

  // ── Diabetes / Prediabetes / Insulin Resistance ──
  if (m.hba1c !== undefined) {
    if (m.hba1c >= 6.5) {
      conditions.push({
        id: 'diabetes',
        severity: m.hba1c >= 8 ? 'severe' : m.hba1c >= 7 ? 'moderate' : 'mild',
        triggerMetric: { name: 'HbA1c', value: m.hba1c, unit: '%', reference: '<5.7%' },
        rootCause: {
          en: 'Chronically elevated blood glucose driven by insulin resistance and excess carbohydrate intake. The pancreas is overworked; cells no longer respond to insulin.',
          hi: 'लंबे समय से blood glucose बढ़ा हुआ — insulin resistance और अधिक carbohydrate intake का परिणाम। Pancreas thak gaya hai; cells insulin पर react नहीं कर रहे।',
        },
        primaryInterventions: [
          { en: 'ZERO grains. Switch to Zero-Carb Morning (no Probiotic Milk).', hi: 'अनाज पूरी तरह बंद। Zero-Carb Morning चुनें (Probiotic Milk नहीं)।' },
          { en: 'Time-restricted eating: 14–16 hour fasting window daily.', hi: 'समय-सीमित भोजन: रोज़ 14–16 घंटे का उपवास।' },
          { en: '30-min walk after each major meal (drops post-prandial glucose).', hi: 'हर मुख्य भोजन के बाद 30 मिनट चलना (post-prandial glucose गिराता है)।' },
          { en: 'Strict 70% vegetables + protein + ghee lunch. No fruit. No millets initially.', hi: 'सख़्त 70% सब्ज़ी + protein + घी lunch। कोई फल नहीं। शुरू में बाजरा भी नहीं।' },
        ],
        pinnedLessonDays: [1, 3, 6, 12, 18],
        recommendedJuices: ['general_tonic', 'cleansing_energy', 'potassium_juice'],
        expectedLabChange: {
          en: 'HbA1c typically drops 0.5–1.0% in 3 months on strict protocol. Fasting glucose normalizes within 30–60 days.',
          hi: 'सख़्त protocol पर 3 महीने में HbA1c आमतौर पर 0.5–1.0% गिरता है। 30–60 दिन में fasting glucose सामान्य हो जाता है।',
        },
      });
    } else if (m.hba1c >= 5.7) {
      conditions.push({
        id: 'prediabetes',
        severity: 'moderate',
        triggerMetric: { name: 'HbA1c', value: m.hba1c, unit: '%', reference: '<5.7%' },
        rootCause: {
          en: 'Pre-diabetic range. Insulin resistance is developing. This is the reversal window — easier to fix now than after full diabetes diagnosis.',
          hi: 'Pre-diabetic range। Insulin resistance बन रहा है। यह reversal window है — अभी ठीक करना diabetes के बाद से आसान है।',
        },
        primaryInterventions: [
          { en: 'Eliminate sugar, refined carbs, fruit juices.', hi: 'चीनी, refined carbs, फल का रस बंद।' },
          { en: 'Start 14-hour fasting window.', hi: '14 घंटे का उपवास शुरू करें।' },
          { en: 'Walk 45 min daily after lunch.', hi: 'रोज़ lunch के बाद 45 मिनट चलें।' },
        ],
        pinnedLessonDays: [1, 6, 12],
        recommendedJuices: ['general_tonic', 'cleansing_energy'],
        expectedLabChange: {
          en: 'HbA1c can return to <5.7% within 60–90 days on protocol.',
          hi: '60–90 दिन में HbA1c <5.7% तक वापस आ सकता है।',
        },
      });
    }
  }

  // ── Insulin Resistance pattern (low HDL + high triglycerides) ──
  if (m.hdl !== undefined && m.triglycerides !== undefined) {
    const ratio = m.triglycerides / m.hdl;
    if (ratio > 3.5) {
      conditions.push({
        id: 'insulin_resistance',
        severity: ratio > 6 ? 'severe' : ratio > 4.5 ? 'moderate' : 'mild',
        triggerMetric: { name: 'TG:HDL ratio', value: Math.round(ratio * 10) / 10, unit: '', reference: '<2.0' },
        rootCause: {
          en: 'TG:HDL ratio is the strongest non-invasive marker of insulin resistance. High ratio = liver flooding with de novo lipogenesis (carb → fat).',
          hi: 'TG:HDL ratio insulin resistance का सबसे मज़बूत non-invasive संकेत है। ऊँचा ratio = liver में de novo lipogenesis (carb से वसा बन रही)।',
        },
        primaryInterventions: [
          { en: 'Cut all refined carbs and sugar — the actual driver, not dietary fat.', hi: 'सब refined carbs और चीनी बंद — असली कारण यही, आहार की वसा नहीं।' },
          { en: 'Add ghee/butter back (raises HDL).', hi: 'घी/मक्खन वापस डालें (HDL बढ़ाता है)।' },
          { en: 'Resistance training 3x/week — muscle is the primary insulin sink.', hi: 'हफ़्ते में 3 बार resistance training — मांसपेशी insulin का primary sink है।' },
        ],
        pinnedLessonDays: [4, 12, 18],
        recommendedJuices: ['cleansing_energy', 'potassium_juice'],
        expectedLabChange: {
          en: 'Triglycerides typically drop 30–50% in 60 days. HDL rises 5–15 mg/dL.',
          hi: '60 दिन में Triglycerides 30–50% गिरते हैं। HDL 5–15 mg/dL बढ़ता है।',
        },
      });
    }
  }

  // ── Fatty Liver (high ALT/AST) ──
  if ((m.alt !== undefined && m.alt > 40) || (m.ast !== undefined && m.ast > 40)) {
    const max = Math.max(m.alt || 0, m.ast || 0);
    conditions.push({
      id: 'fatty_liver',
      severity: max > 80 ? 'severe' : max > 55 ? 'moderate' : 'mild',
      triggerMetric: { name: m.alt && m.alt > m.ast! ? 'ALT' : 'AST', value: max, unit: 'U/L', reference: '<40' },
      rootCause: {
        en: 'Liver enzyme elevation indicates MASLD (Metabolic-dysfunction Associated Steatotic Liver Disease — the 2023 renaming of NAFLD). Driver: excess carbohydrates → de novo lipogenesis → triglyceride accumulation in liver cells.',
        hi: 'Liver enzyme बढ़ना MASLD दर्शाता है (NAFLD का 2023 नया नाम)। कारण: अधिक carbohydrates → liver में de novo lipogenesis → triglyceride जमा।',
      },
      primaryInterventions: [
        { en: 'ZERO fructose: no fruit juice, no honey, no agave, no high-fructose corn syrup.', hi: 'Fructose शून्य: कोई फल का रस, शहद, agave, HFCS नहीं।' },
        { en: 'Strict low-carb. Millets only if non-diabetic.', hi: 'सख़्त low-carb। बाजरा सिर्फ़ non-diabetic को।' },
        { en: 'Ash Gourd Juice every morning (alkaline + liver-activating).', hi: 'रोज़ सुबह राख कद्दू का रस (alkaline + liver सक्रिय)।' },
        { en: 'Coffee (black, no sugar) — proven to reduce liver enzymes.', hi: 'काली कॉफ़ी (बिना चीनी) — liver enzymes कम करती है।' },
      ],
      pinnedLessonDays: [4, 12, 24],
      recommendedJuices: ['cleansing_energy', 'general_tonic', 'allergy_cleanser'],
      expectedLabChange: {
        en: 'ALT/AST can normalize within 60–90 days. Tendler 2007 (Dig Dis Sci) showed low-carb reverses NAFLD on imaging.',
        hi: '60–90 दिन में ALT/AST सामान्य हो सकते हैं। Tendler 2007 (Dig Dis Sci) ने दिखाया low-carb diet imaging पर NAFLD reverse करती है।',
      },
    });
  }

  // ── High Cholesterol (only flagged if Pattern B suspected) ──
  // Per book: total cholesterol alone is not the issue. We flag only when
  // triglycerides are high AND HDL is low — that's Pattern B / small dense LDL territory.
  if (m.triglycerides !== undefined && m.triglycerides > 150 && m.hdl !== undefined && m.hdl < 40) {
    conditions.push({
      id: 'high_cholesterol',
      severity: 'moderate',
      triggerMetric: { name: 'Triglycerides', value: m.triglycerides, unit: 'mg/dL', reference: '<150' },
      rootCause: {
        en: 'High triglycerides + low HDL = Pattern B LDL (small, dense, harmful) — the actual cardiovascular threat. Caused by carbs, NOT dietary saturated fat.',
        hi: 'अधिक Triglycerides + कम HDL = Pattern B LDL (छोटा, घना, हानिकारक) — असली cardiovascular खतरा। कारण: carbs, आहार की संतृप्त वसा नहीं।',
      },
      primaryInterventions: [
        { en: 'Cut carbs (not fat). Saturated fat from ghee/butter is fine — it RAISES HDL.', hi: 'Carbs काटें (वसा नहीं)। घी/मक्खन ठीक है — HDL बढ़ाता है।' },
        { en: 'Fatty fish 2–3x/week, or 1 tsp flaxseed/chia daily (whole-food healthy fats).', hi: 'हफ़्ते में 2–3 बार मछली, या रोज़ 1 चम्मच अलसी/chia (whole-food healthy fats)।' },
        { en: 'Daily 30-min brisk walking.', hi: 'रोज़ 30 मिनट तेज़ चलना।' },
      ],
      pinnedLessonDays: [3, 12, 18],
      recommendedJuices: ['cleansing_energy', 'blood_builder', 'potassium_juice'],
      expectedLabChange: {
        en: 'Triglycerides typically drop 30–50% in 60–90 days on low-carb. HDL rises 5–15 mg/dL.',
        hi: 'Low-carb पर 60–90 दिन में Triglycerides 30–50% गिरते हैं। HDL 5–15 mg/dL बढ़ता है।',
      },
    });
  }

  // ── Hypertension ──
  if ((m.systolicBP !== undefined && m.systolicBP >= 140) || (m.diastolicBP !== undefined && m.diastolicBP >= 90)) {
    conditions.push({
      id: 'hypertension',
      severity: m.systolicBP! >= 160 || m.diastolicBP! >= 100 ? 'severe' : 'moderate',
      triggerMetric: { name: 'Blood Pressure', value: m.systolicBP || 0, unit: `${m.systolicBP}/${m.diastolicBP} mmHg`, reference: '<140/90' },
      rootCause: {
        en: 'Elevated BP is rarely "primary" — usually driven by insulin resistance, magnesium deficiency, chronic stress, and sleep deprivation.',
        hi: 'बढ़ा हुआ BP अकेला primary कारण नहीं — आमतौर पर insulin resistance, magnesium की कमी, पुराना तनाव, नींद की कमी से होता है।',
      },
      primaryInterventions: [
        { en: 'Magnesium-rich foods + supplement (300–400 mg/day).', hi: 'Magnesium वाला भोजन + supplement (300–400 mg/दिन)।' },
        { en: 'Potassium Juice daily (celery, spinach, cucumber).', hi: 'रोज़ Potassium रस (celery, पालक, खीरा)।' },
        { en: 'Strict 8:30 PM bedtime. Sleep deprivation directly raises BP.', hi: 'सख़्त 8:30 PM सोना। नींद की कमी सीधे BP बढ़ाती है।' },
        { en: '20 min daily breathwork or meditation.', hi: 'रोज़ 20 मिनट pranayama या meditation।' },
      ],
      pinnedLessonDays: [3, 18, 24],
      recommendedJuices: ['potassium_juice', 'general_tonic', 'water_cleanser'],
      expectedLabChange: {
        en: 'BP can drop 10–20 mmHg systolic within 30–60 days on protocol with proper sleep and stress management.',
        hi: 'सही नींद और तनाव प्रबंधन के साथ protocol पर 30–60 दिन में BP 10–20 mmHg systolic गिर सकता है।',
      },
    });
  }

  // ── Thyroid Dysfunction ──
  if (m.tsh !== undefined && (m.tsh > 4.5 || m.tsh < 0.4)) {
    conditions.push({
      id: 'thyroid_dysfunction',
      severity: m.tsh > 10 || m.tsh < 0.1 ? 'severe' : 'moderate',
      triggerMetric: { name: 'TSH', value: m.tsh, unit: 'mIU/L', reference: '0.4–4.5' },
      rootCause: {
        en: m.tsh > 4.5
          ? 'Hypothyroid pattern. Often driven by insulin resistance (impairs T4→T3 conversion), iodine deficiency, selenium deficiency, or chronic stress.'
          : 'Hyperthyroid pattern. Often autoimmune (Graves) or stress-driven.',
        hi: m.tsh > 4.5
          ? 'Hypothyroid pattern। अक्सर insulin resistance (T4→T3 बदलने में रुकावट), iodine की कमी, selenium की कमी, या तनाव से।'
          : 'Hyperthyroid pattern। अक्सर autoimmune (Graves) या तनाव से।',
      },
      primaryInterventions: [
        { en: 'Selenium: 2 Brazil nuts daily.', hi: 'Selenium: रोज़ 2 Brazil nuts।' },
        { en: 'Iodine via sea salt (rock salt OK) or seaweed.', hi: 'Iodine: समुद्री नमक या seaweed से।' },
        { en: 'Fix insulin resistance — directly improves thyroid conversion.', hi: 'Insulin resistance ठीक करें — सीधे thyroid conversion सुधारती है।' },
        { en: 'Avoid raw cruciferous vegetables in large amounts (goitrogens).', hi: 'बड़ी मात्रा में कच्ची cruciferous सब्ज़ी से बचें (goitrogens)।' },
      ],
      pinnedLessonDays: [3, 12, 18],
      recommendedJuices: ['general_tonic', 'cleansing_energy'],
      expectedLabChange: {
        en: 'TSH can normalize within 3–6 months when underlying drivers (insulin resistance, deficiencies) are addressed.',
        hi: 'जब underlying कारण (insulin resistance, deficiencies) ठीक हों तो TSH 3–6 महीने में सामान्य हो सकता है।',
      },
    });
  }

  // ── Vitamin D Deficiency ──
  if (m.vitaminD !== undefined && m.vitaminD < 30) {
    conditions.push({
      id: 'vitamin_d_deficiency',
      severity: m.vitaminD < 12 ? 'severe' : m.vitaminD < 20 ? 'moderate' : 'mild',
      triggerMetric: { name: 'Vitamin D (25-OH)', value: m.vitaminD, unit: 'ng/mL', reference: '>30 (optimal 50–70)' },
      rootCause: {
        en: 'Vitamin D is a steroid hormone affecting 2,000+ genes. Deficiency is endemic in India (~80% population). Driver: inadequate direct sun exposure + no oral supplementation.',
        hi: 'Vitamin D एक steroid hormone है जो 2,000+ genes पर असर डालती है। भारत में ~80% लोगों में कमी। कारण: सीधी धूप कम + supplement नहीं।',
      },
      primaryInterventions: [
        { en: '20–30 min DIRECT morning sunlight on arms/legs daily (before 10 AM).', hi: 'रोज़ 20–30 मिनट सीधी सुबह की धूप बाँहों/पैरों पर (10 बजे से पहले)।' },
        { en: 'Vitamin D3 + K2 supplement (60,000 IU weekly for 8 weeks, then 2,000 IU daily).', hi: 'Vitamin D3 + K2 supplement (हफ़्ते में 60,000 IU, 8 हफ़्ते — फिर रोज़ 2,000 IU)।' },
        { en: 'Magnesium co-factor (300 mg/day) — D3 cannot activate without it.', hi: 'Magnesium ज़रूरी (300 mg/दिन) — इसके बिना D3 active नहीं होता।' },
      ],
      pinnedLessonDays: [6, 18, 24],
      recommendedJuices: ['general_tonic', 'calcium_magnesium'],
      expectedLabChange: {
        en: 'Vitamin D rises to >30 ng/mL within 8–12 weeks of supplementation + sun exposure.',
        hi: 'Supplement + धूप के साथ 8–12 हफ़्ते में Vitamin D >30 ng/mL तक पहुँच जाती है।',
      },
    });
  }

  // ── Kidney Stress ──
  if ((m.creatinine !== undefined && m.creatinine > 1.2) || (m.urea !== undefined && m.urea > 40)) {
    conditions.push({
      id: 'kidney_stress',
      severity: (m.creatinine || 0) >= 2 ? 'severe' : 'moderate', // R97-D: 2.0 mg/dL is CKD G3b→G4 boundary per KDIGO 2024; include in severe
      triggerMetric: { name: 'Creatinine', value: m.creatinine || 0, unit: 'mg/dL', reference: '<1.2' },
      rootCause: {
        en: 'Kidney filtration showing strain. Drivers: hypertension, diabetes, excessive animal protein, dehydration, NSAID overuse.',
        hi: 'Kidney filtration पर दबाव। कारण: BP, diabetes, अधिक animal protein, dehydration, NSAID का अधिक उपयोग।',
      },
      primaryInterventions: [
        { en: 'Increase water intake to 3–4 L/day (with mineral drops).', hi: 'पानी 3–4 L/दिन (mineral drops के साथ)।' },
        { en: 'Limit total protein to ~0.8 g per kg body weight per day (about one palm-sized portion per meal) — excess protein strains weak kidneys.', hi: 'कुल protein रोज़ ~0.8 g प्रति kg वज़न तक सीमित रखें (हर meal में लगभग एक हथेली-भर) — ज़्यादा protein कमज़ोर kidney पर दबाव डालता है।' },
        { en: 'Avoid NSAIDs unless absolutely necessary.', hi: 'जब तक ज़रूरी न हो, NSAID ना लें।' },
        { en: 'Daily Kidney Flush juice (cucumber + lemon + celery).', hi: 'रोज़ Kidney Flush रस (खीरा + नींबू + celery)।' },
      ],
      pinnedLessonDays: [6, 18],
      recommendedJuices: ['kidney_flush', 'water_cleanser', 'cucumber_aloe'],
      expectedLabChange: {
        en: 'Creatinine improvement varies by stage. Early kidney stress reverses within 90 days with strict protocol.',
        hi: 'Creatinine सुधार stage पर निर्भर। शुरुआती kidney stress सख़्त protocol से 90 दिन में reverse होता है।',
      },
    });
  }

  // ── Inflammation (high hs-CRP) ──
  if (m.hsCRP !== undefined && m.hsCRP > 3) {
    conditions.push({
      id: 'inflammation',
      severity: m.hsCRP > 10 ? 'severe' : 'moderate',
      triggerMetric: { name: 'hs-CRP', value: m.hsCRP, unit: 'mg/L', reference: '<1.0 (optimal)' },
      rootCause: {
        en: 'Systemic inflammation marker elevated. Drivers: refined seed oils, sugar, gut dysbiosis, chronic stress, poor sleep.',
        hi: 'शरीर में सूजन का सूचक बढ़ा हुआ। कारण: refined seed oils, चीनी, gut dysbiosis, तनाव, खराब नींद।',
      },
      primaryInterventions: [
        { en: 'Eliminate ALL refined seed oils (sunflower, soybean, canola).', hi: 'सब refined seed oil बंद (सूरजमुखी, सोयाबीन, canola)।' },
        { en: 'Daily turmeric + black pepper (curcumin + piperine).', hi: 'रोज़ हल्दी + काली मिर्च (curcumin + piperine)।' },
        { en: 'Probiotic Milk to restore gut.', hi: 'Gut बहाली के लिए Probiotic Milk।' },
        { en: 'Fatty fish 2x/week, or chia/flax (whole-food healthy fats).', hi: 'हफ़्ते में 2 बार मछली, या chia/अलसी (whole-food healthy fats)।' },
      ],
      pinnedLessonDays: [4, 6, 12],
      recommendedJuices: ['arthritis_relief', 'allergy_cleanser', 'general_tonic'],
      expectedLabChange: {
        en: 'hs-CRP can drop 50–70% within 60–90 days when refined seed oils, sugar, and refined carbs are eliminated (single-axis book rule).',
        hi: 'जब refined seed oil, चीनी, और refined carbs बंद किए जाएँ (book का single-axis rule) — 60–90 दिन में hs-CRP 50–70% गिरता है।',
      },
    });
  }

  // ── Obesity (BMI > 30) ──
  if (m.weightKg !== undefined && m.heightCm !== undefined) {
    const bmi = m.weightKg / Math.pow(m.heightCm / 100, 2);
    if (bmi >= 30) {
      conditions.push({
        id: 'obesity',
        severity: bmi > 40 ? 'severe' : bmi > 35 ? 'moderate' : 'mild',
        triggerMetric: { name: 'BMI', value: Math.round(bmi * 10) / 10, unit: '', reference: '<25' },
        rootCause: {
          en: 'Obesity is a symptom of insulin resistance, not a cause. Fix the metabolism, the weight follows.',
          hi: 'मोटापा insulin resistance का लक्षण है, कारण नहीं। Metabolism ठीक करें, वज़न खुद कम होगा।',
        },
        primaryInterventions: [
          { en: 'Strict protocol — no exceptions for 30 days.', hi: 'सख़्त protocol — 30 दिन कोई exception नहीं।' },
          { en: '14–16 hour fasting window.', hi: '14–16 घंटे का उपवास।' },
          { en: 'Walk 10,000+ steps daily.', hi: 'रोज़ 10,000+ कदम चलें।' },
          { en: 'Resistance training 3x/week.', hi: 'हफ़्ते में 3 बार resistance training।' },
        ],
        pinnedLessonDays: [1, 12, 18, 24],
        recommendedJuices: ['lauki_mint', 'celery_cucumber', 'cabbage_apple'],
        expectedLabChange: {
          en: 'Sustainable weight loss of 0.5–1 kg/week on protocol. Faster initial drop due to water/glycogen loss.',
          hi: 'Protocol पर हफ़्ते में 0.5–1 kg वज़न कम। शुरुआत में पानी/glycogen से तेज़ गिरावट।',
        },
      });
    }
  }

  // ── Default: General Wellness if no conditions identified ──
  if (conditions.length === 0) {
    conditions.push({
      id: 'general_wellness',
      severity: 'mild',
      triggerMetric: { name: 'All metrics within range', value: 0, unit: '', reference: 'Optimal' },
      rootCause: {
        en: 'Your reported metrics are within normal range. This is a prevention + optimization protocol.',
        hi: 'आपके reports normal range में हैं। यह prevention + optimization का protocol है।',
      },
      primaryInterventions: [
        { en: 'Maintain Heal From The Root daily structure.', hi: 'Heal From The Root की दैनिक संरचना बनाए रखें।' },
        { en: 'Optimize sleep window (8:30–11:30 PM).', hi: 'Sleep window (8:30–11:30 PM) optimize करें।' },
        { en: 'Build muscle through resistance training.', hi: 'Resistance training से मांसपेशी बनाएं।' },
      ],
      pinnedLessonDays: [1, 3, 6, 12, 18, 24],
      recommendedJuices: ['general_tonic', 'cleansing_energy'],
      expectedLabChange: {
        en: 'Already in good range — focus on longevity and peak performance markers.',
        hi: 'पहले से अच्छी range में — दीर्घायु और peak performance पर ध्यान।',
      },
    });
  }

  return conditions;
}

// ─────────────────────────────────────────────────────────────────────────────
// Patch R61 (2026-05-27) — Round 36 C5 fix: Lab → MetricInput converter.
//
// healthData is the app's persisted timeline of lab/vitals entries
// (HealthMetric[] in types.ts). To run analyzeMetrics() we need the latest
// reading of each metric folded into MetricInput shape. This helper picks the
// most recent value of each relevant metric and parses string → number safely.
//
// Strict latest-only: averaging trends would mask acute changes (e.g. a recent
// spike in creatinine matters more than the 6-month mean). Patient enters new
// values regularly; we trust the most recent reading.
// ─────────────────────────────────────────────────────────────────────────────

function latestNumeric(
  healthData: HealthMetric[],
  type: HealthMetric['type'],
): number | undefined {
  let best: { ms: number; v: number } | null = null;
  for (const m of healthData) {
    if (m.type !== type) continue;
    const v = parseFloat(m.value);
    if (Number.isNaN(v)) continue;
    const ms = new Date(m.date).getTime();
    if (Number.isNaN(ms)) continue;
    if (!best || ms > best.ms) best = { ms, v };
  }
  return best?.v;
}

/**
 * Converts the app's HealthMetric[] history into MetricInput shape that
 * analyzeMetrics() consumes. Only includes labs that drive plan modifiers;
 * fields not in healthData are left undefined (analyzeMetrics handles gaps).
 *
 * Also accepts optional weightKg / heightCm from UserData since those are
 * stored in UserData, not in the HealthMetric timeline.
 */
export function healthMetricsToInput(
  healthData?: HealthMetric[] | null,
  weightKg?: number,
  heightCm?: number,
): MetricInput {
  const out: MetricInput = {};
  if (!healthData || !Array.isArray(healthData) || healthData.length === 0) {
    if (weightKg !== undefined) out.weightKg = weightKg;
    if (heightCm !== undefined) out.heightCm = heightCm;
    return out;
  }

  const map: Array<[keyof MetricInput, HealthMetric['type']]> = [
    ['hba1c', 'hba1c'],
    ['fastingGlucose', 'glucose'],
    ['totalCholesterol', 'cholesterol'],
    ['ldl', 'ldl'],
    ['hdl', 'hdl'],
    ['triglycerides', 'triglycerides'],
    ['creatinine', 'creatinine'],
    ['tsh', 'tsh'],
    ['t3', 'free_t3'],
    ['t4', 'free_t4'],
    ['vitaminD', 'vitamin_d'],
    // Note: ALT/AST and hs-CRP and urea + systolicBP/diastolicBP not in
    // HealthMetricType yet — patient enters them via LabReportIntake OCR
    // which writes to a separate store. Future R62 sprint can extend
    // HealthMetricType to include these, then this map grows naturally.
  ];

  for (const [outKey, srcType] of map) {
    const v = latestNumeric(healthData, srcType);
    if (v !== undefined) (out[outKey] as number) = v;
  }

  // Uric acid uses different field naming in source ('uricAcid') — handle separately.
  // MetricInput doesn't have uricAcid yet but conditionRules' kidney_stress / gout
  // logic could be extended. Skipping until MetricInput grows.

  if (weightKg !== undefined) out.weightKg = weightKg;
  if (heightCm !== undefined) out.heightCm = heightCm;

  return out;
}
