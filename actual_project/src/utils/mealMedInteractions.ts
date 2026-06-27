// Patch R53 (2026-05-27) — Round 29 E7-F3 fix:
// Meal-medication interaction cross-check for the chip + voice meal loggers.
// Previously, if patient was on warfarin and manually logged a high-Vit-K meal
// (palak, methi, broccoli), the logger silently accepted it — risking INR
// destabilization. This utility surfaces a clinical warning at log time.
//
// Patch R61 (2026-05-27) — Round 36 C1-C4 fix:
// Added getMedicationWarnings() for medication-class warnings that fire at
// plan-display time (not meal-log time). Surfaces Lithium × Na+, MTX × folate,
// NSAIDs × HTN, Beta-blocker × hypoglycemia, ACE/ARB × K+ interactions.

import {
  hasWarfarin,
  hasStatin,
  hasLithium,
  hasMethotrexate,
  hasNSAIDs,
  hasBetaBlocker,
  hasACEorARB,
  hasSteroidRegimen,
  hasInhaledSteroidOnly,
  hasInsulin,
  hasSulfonylurea,
  hasGLP1,
  hasSGLT2,
  // R68: 9 new R42 detectors
  hasDPP4,
  hasBromocriptine,
  hasAmylinAnalog,
  hasAlphaGlucosidaseInhibitor,
  hasLevodopa,
  hasCyclosporine,
  hasAntiTB,
  hasAntifungalAzole,
  hasBiologic,
  hasAntiplatelet,
  hasPregnancyUnsafeAntibiotic,
  hasMetformin,
  isHypertensionCondition,
} from './healthConditions';

// High-Vitamin-K foods (>50 µg per typical serving) that meaningfully shift INR.
const HIGH_VIT_K_KEYWORDS = [
  // English
  'spinach', 'kale', 'collard', 'collards', 'turnip greens', 'mustard greens',
  'beet greens', 'swiss chard', 'broccoli', 'brussels sprouts', 'cabbage',
  'parsley', 'cilantro', 'coriander leaves', 'lettuce', 'romaine', 'arugula',
  'rocket', 'watercress', 'endive', 'green tea', 'matcha',
  // Indian
  'palak', 'methi', 'methi leaves', 'fenugreek leaves', 'sarson', 'sarson saag',
  'mustard leaves', 'bathua', 'amaranth leaves', 'chaulai', 'pudina', 'mint leaves',
  'curry leaves', 'kale chips', 'patta gobhi', 'gobhi', 'cauliflower greens',
  // Telugu / Kannada
  'palakura', 'menthi koora', 'palak ku', 'soppu', 'palya',
];

// Grapefruit / pomelo interact with statins via CYP3A4.
const STATIN_INTERACTING_KEYWORDS = [
  'grapefruit', 'pomelo', 'chakotra', 'mosambi big', 'chakothra',
];

export interface MealMedWarning {
  severity: 'critical' | 'high' | 'medium';
  title: string;
  body: string;
}

/**
 * Returns warnings (possibly multiple) when a logged meal text contains
 * ingredients that interact with patient's medications.
 */
export function checkMealMedInteractions(
  mealText: string,
  medications: string,
): MealMedWarning[] {
  const warnings: MealMedWarning[] = [];
  if (!mealText) return warnings;
  const lcMeal = mealText.toLowerCase();

  // Warfarin + high-Vit-K
  if (hasWarfarin(medications)) {
    const matched = HIGH_VIT_K_KEYWORDS.filter(kw => lcMeal.includes(kw));
    if (matched.length > 0) {
      warnings.push({
        severity: 'high',
        title: 'Warfarin × Vitamin K interaction',
        body: `This meal contains ${matched.slice(0, 3).join(', ')} — high in Vitamin K. Vit K directly opposes warfarin's anti-clotting action. Keep your daily green intake CONSISTENT (don't binge then skip). Inform your physician you're on a green-heavy diet; INR should be checked weekly for the first 4 weeks of this protocol.`,
      });
    }
  }

  // Statin + grapefruit/pomelo
  if (hasStatin(medications)) {
    const matched = STATIN_INTERACTING_KEYWORDS.filter(kw => lcMeal.includes(kw));
    if (matched.length > 0) {
      warnings.push({
        severity: 'high',
        title: 'Statin × Grapefruit interaction',
        body: `This meal contains ${matched.slice(0, 2).join(', ')} — these inhibit CYP3A4 and can raise statin blood levels 2-3×, increasing risk of muscle damage (rhabdomyolysis). Avoid grapefruit, pomelo, and chakotra entirely while on a statin.`,
      });
    }
  }

  return warnings;
}

// ─────────────────────────────────────────────────────────────────────────────
// Patch R61 (2026-05-27) — Round 36 C1-C4 medication-class warnings.
//
// Unlike checkMealMedInteractions() which fires per-meal-log, these warnings
// fire ONCE at plan-display time based on medications + conditions alone.
// They surface clinical interactions that can endanger the patient when they
// follow the standard HFTR fasting / low-carb / high-greens / high-K+ pattern.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns medication-class warnings based on patient's medications + conditions.
 * Called from DietPlanDisplay safety disclosure block.
 *
 * @param medications - free-text med list from UserData.medications
 * @param conditions  - free-text condition list (used to scope NSAIDs warning)
 */
export function getMedicationWarnings(
  medications?: string | null,
  conditions?: string | string[] | null,
): MealMedWarning[] {
  const warnings: MealMedWarning[] = [];
  if (!medications) return warnings;

  // C1 — Lithium × Sodium-depleted low-carb diet
  if (hasLithium(medications)) {
    warnings.push({
      severity: 'high',
      title: 'Lithium × Low-Carb Sodium Depletion — toxicity risk',
      body: 'CRITICAL: The HFTR protocol depletes body sodium through ketosis-driven natriuresis. Lithium blood levels can rise 30–50% when sodium drops — risking acute toxicity (tremor, confusion, seizures, coma) within 3–7 days. BEFORE starting: check serum lithium and serum sodium. If lithium has been stable >6 months, discuss with your psychiatrist whether to reduce the dose 25% preventively. Drink 3L+ water daily with mineral drops containing 300–500 mg sodium. Re-check serum lithium at Day 7 and Day 21.',
    });
  }

  // C2 — Methotrexate × folate (compatible) + NSAID warning
  if (hasMethotrexate(medications)) {
    warnings.push({
      severity: 'high',
      title: 'Methotrexate × Folate — Compatible with caution',
      body: 'Methotrexate depletes active folate. GOOD NEWS: your protocol is naturally folate-rich (palak, methi, moringa, broccoli) — this supports your body’s folate needs. CONTINUE your prescribed daily 5 mg folic acid supplement. IMPORTANT: avoid NSAIDs (ibuprofen, diclofenac, aceclofenac, naproxen) while on MTX — they reduce MTX renal clearance ~30% and raise toxicity risk. Use paracetamol/acetaminophen for pain instead.',
    });

    // MTX + NSAIDs is a dangerous combination — separate banner
    if (hasNSAIDs(medications)) {
      warnings.push({
        severity: 'high',
        title: 'Methotrexate × NSAIDs — toxicity risk',
        body: 'You are taking BOTH methotrexate AND an NSAID. This combination reduces MTX renal clearance ~30%, raising blood MTX levels and toxicity risk (bone marrow suppression, liver damage, mouth ulcers, severe nausea). Discuss with your physician: switch to paracetamol or topical pain relief, or pause MTX during NSAID courses.',
      });
    }
  }

  // C3 — NSAIDs × Hypertension (raises BP 5-10 mmHg, blunts BP meds)
  // Fires when: NSAIDs + (HTN OR on ACE/ARB which is HTN-treating drug)
  if (hasNSAIDs(medications)) {
    const onAceArb = hasACEorARB(medications);
    if (isHypertensionCondition(conditions) || onAceArb) {
      warnings.push({
        severity: 'high',
        title: 'NSAIDs × Hypertension — BP will rise 5–10 mmHg',
        body: 'You are taking NSAID painkillers (ibuprofen, diclofenac, aceclofenac, etc.) which raise blood pressure 5–10 mmHg and blunt the effect of your BP medications by 30–50%. If you have hypertension + CKD, this combination accelerates kidney decline. Safer alternatives: paracetamol, topical diclofenac gel, physiotherapy. If NSAIDs are unavoidable, monitor BP daily and tell your doctor about the NSAID use.',
      });
    }
  }

  // C4a — Beta-blocker × Hypoglycemia masking (when on insulin/sulfonylurea)
  if (hasBetaBlocker(medications)) {
    const onHypoglycemicDrug = hasInsulin(medications) || hasSulfonylurea(medications);
    if (onHypoglycemicDrug) {
      warnings.push({
        severity: 'high',
        title: 'Beta-blocker × Hypoglycemia — warning signs masked',
        body: 'CRITICAL: Your beta-blocker (atenolol/metoprolol/bisoprolol etc.) MASKS the warning signs of low blood sugar — you may not feel the usual tremor, racing heart, or anxiety when glucose drops. Check blood glucose BEFORE driving or operating machinery. Keep a glucose source (3–4 glucose tablets OR 200 ml orange juice) accessible at all times. Consider a continuous glucose monitor if available. If you feel confusion, dizziness, or weakness — CHECK GLUCOSE immediately, even if you don’t "feel" hypoglycemic.',
      });
    }
  }

  // C4b — ACE/ARB × Potassium (HFTR high-K+ foods + reduced aldosterone)
  if (hasACEorARB(medications)) {
    warnings.push({
      severity: 'medium',
      title: 'ACE inhibitor / ARB × Potassium — monitor K+',
      body: 'Your BP medication (ACE inhibitor or ARB) reduces aldosterone, which can raise serum potassium. The HFTR protocol’s coconut water (high K+), leafy greens, and nuts add more potassium. If you have CKD or are over 65, ask your doctor to CHECK serum potassium 1–2 weeks after starting this protocol. If K+ > 5.2 mEq/L, reduce coconut water to <200 ml/day. K+ > 6.0 is a medical emergency — go to ER.',
    });
  }

  // R62-C6 + R63-F1.1/F1.2/F1.3/F1.4 — Steroid-induced diurnal hyperglycemia
  // R63 F1.1: route discrimination — INHALED-ONLY steroids do not need full
  // window-modification warning. Show targeted note instead of full CRITICAL alert.
  if (hasSteroidRegimen(medications)) {
    if (hasInhaledSteroidOnly(medications)) {
      // R63 F1.1: Inhaled corticosteroid note — minimal systemic absorption,
      // not a significant SIH risk at standard doses. Keep it low-severity.
      warnings.push({
        severity: 'medium',
        title: 'Inhaled corticosteroid (Pulmicort / Foracort / Budecort) — low SIH risk',
        body: 'Your inhaled corticosteroid (Pulmicort / Foracort / Budecort) has minimal systemic absorption at standard doses and is unlikely to cause significant steroid-induced hyperglycemia. You can follow the standard HFTR fasting window. However, if you are on HIGH-DOSE inhaled steroids (>800 mcg/day budesonide equivalent) or your blood sugar is running high, discuss with your doctor whether the dose warrants the same precautions as oral steroids.',
      });
    } else {
      // Systemic steroid (oral / IV / IM) — FULL protocol modification required
      // R63 F1.3: bedtime steroid case — dexamethasone is often given before
      // chemotherapy in the evening (8-10 PM), causing a glucose peak at
      // 4 AM – 6 AM the next morning. The morning timing above doesn't apply.
      // R64 M6: Ensure case-insensitive flag /i is present
      const hasBedtimeDex = /\bdexamethasone\b|\bdexona\b|\bdecdan\b/i.test(medications);

      // R63 F1.2: Hindi translation for steroid warning body
      // (patient pops or elderly patient may primarily read Hindi)
      // We add a brief Hindi key line at the start:
      const hindiLine = 'हिंदी: स्टेरॉयड लेते समय सुबह 7–8 बजे छोटा प्रोटीन नाश्ता ज़रूर करें। 9–12 बजे तक तरल अवस्था रखें।\n\n';

      // R65-C3: Multilingual adrenal crisis taper warning
      function getAdrenalTaperWarning(language: string): string {
        const warnings: Record<string, string> = {
          en: ' IMPORTANT: Never stop or reduce steroid doses suddenly without your doctor\'s guidance — abrupt withdrawal can trigger adrenal crisis (severe weakness, vomiting, collapse). Always taper as prescribed.\n\n⚠️ Adrenal crisis: NEVER stop steroid suddenly. Your physician must taper the dose gradually (typically 10% reduction every 1-2 weeks). Sudden discontinuation can cause adrenal crisis (severe weakness, low blood pressure, vomiting, loss of consciousness).',
          hi: ' महत्वपूर्ण: डॉक्टर की सलाह के बिना steroid की खुराक अचानक बंद न करें — अचानक बंद करने से adrenal crisis हो सकता है (गंभीर कमज़ोरी, उल्टी, बेहोशी)। हमेशा निर्धारित अनुसार धीरे-धीरे कम करें।\n\n⚠️ Adrenal crisis: Steroid कभी भी अचानक बंद नहीं करें। आपके डॉक्टर को धीरे-धीरे कम करना होगा (आमतौर पर 1-2 हफ्ते में 10% कमी)। अचानक बंद करने से adrenal crisis हो सकता है (गंभीर कमज़ोरी, low BP, उल्टी, बेहोशी)।',
          te: ' ముఖ్యమైనది: డాక్టర్ సలహా లేకుండా steroid మోతాదు అకస్మాత్తుగా ఆపవద్దు — హఠాత్తుగా ఆపడం వలన adrenal crisis (తీవ్రమైన బలహీనత, వాంతులు, స్పృహ తప్పడం) జరగవచ్చు. ఎల్లప్పుడూ సూచించిన విధంగా తగ్గించండి.\n\n⚠️ Adrenal crisis: Steroid ఎప్పుడూ హఠాత్తుగా ఆపవద్దు. మీ వైద్యుడు మోతాదును క్రమంగా తగ్గించాలి (సాధారణంగా 1-2 వారాలకు 10% తగ్గింపు). హఠాత్తుగా ఆపడం వలన adrenal crisis (తీవ్రమైన బలహీనత, తక్కువ BP, వాంతులు, స్పృహ తప్పడం) జరగవచ్చు.',
          kn: ' ಮುಖ್ಯ: ವೈದ್ಯರ ಸಲಹೆಯಿಲ್ಲದೆ steroid ಪ್ರಮಾಣವನ್ನು ಏಕಾಏಕಿ ನಿಲ್ಲಿಸಬೇಡಿ — ಏಕಾಏಕಿ ನಿಲ್ಲಿಸುವುದರಿಂದ adrenal crisis (ತೀವ್ರ ದೌರ್ಬಲ್ಯ, ವಾಂತಿ, ಪ್ರಜ್ಞಾಹೀನತೆ) ಉಂಟಾಗಬಹುದು. ಯಾವಾಗಲೂ ಸೂಚಿಸಿದಂತೆ ಕ್ರಮೇಣ ಕಡಿಮೆ ಮಾಡಿ.\n\n⚠️ Adrenal crisis: Steroid ಎಂದಿಗೂ ಏಕಾಏಕಿ ನಿಲ್ಲಿಸಬೇಡಿ. ನಿಮ್ಮ ವೈದ್ಯರು ಕ್ರಮೇಣ ಪ್ರಮಾಣವನ್ನು ಕಡಿಮೆ ಮಾಡಬೇಕು (ಸಾಮಾನ್ಯವಾಗಿ 1-2 ವಾರಗಳಿಗೆ 10% ಕಡಿತ). ಏಕಾಏಕಿ ನಿಲ್ಲಿಸುವುದರಿಂದ adrenal crisis (ತೀವ್ರ ದೌರ್ಬಲ್ಯ, ಕಡಿಮೆ BP, ವಾಂತಿ, ಪ್ರಜ್ಞಾಹೀನತೆ) ಉಂಟಾಗಬಹುದು.',
        };
        return warnings[language] ?? warnings.en;
      }
      // Read user language for localization
      let lang = 'en';
      try {
        const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('zoro_language') : null;
        if (stored && ['en', 'hi', 'te', 'kn'].includes(stored)) lang = stored;
      } catch { /* SSR safe */ }
      const taperWarning = getAdrenalTaperWarning(lang);

      let body: string;
      if (hasBedtimeDex) {
        // R63 F1.3: bedtime dexamethasone (chemo pre-medication) pattern
        body = `${hindiLine}CRITICAL: You may be on dexamethasone given in the evening (common before chemotherapy). Evening dexamethasone causes blood glucose to peak in the early morning hours (4 AM – 8 AM), NOT in the afternoon like a morning steroid dose. MODIFY your plan: (1) Do NOT eat a late-night meal — stop eating by 9 PM. (2) On days of evening dexamethasone, expect elevated morning glucose. (3) Check blood glucose at 2 AM and 6 AM — if >200 mg/dL, call your doctor. (4) Follow the standard 9 AM – 1 PM liquid phase the next day unless glucose is high. (5) Maintain adequate hydration.${taperWarning}`;
      } else {
        body = `${hindiLine}CRITICAL: You are on a steroid (prednisolone / dexamethasone / methylprednisolone / deflazacort / Wysolone / Omnacortil / Medrol). Steroids cause blood glucose to peak 4–8 hours after the morning dose (so a typical 8 AM dose → glucose peak 12 PM – 4 PM). The standard HFTR 9 AM – 1 PM liquid-only phase leaves this peak unopposed and can cause severe hyperglycemia. MODIFY your day: (1) eat a small protein + carb breakfast at 7–8 AM (2 eggs + 1 slice millet toast + probiotic milk) BEFORE your steroid dose, (2) shortened liquid phase 9 AM – 12 PM only, (3) at 12 PM eat a "steroid counter" snack (1 handful nuts + 1 cup yogurt), (4) standard lunch 1–4 PM, (5) check blood glucose 4 hours after each steroid dose. If glucose > 250 mg/dL or you feel unwell, call your doctor and reduce the protocol intensity that day. DO NOT follow the standard 9 AM – 1 PM fast on steroid days.${taperWarning}`;
      }

      warnings.push({
        severity: 'high',
        title: 'Steroid medication × Fasting protocol — DIET WINDOW MUST BE MODIFIED',
        body,
      });
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // R66-F4: GLP-1 receptor agonist warning (Ozempic/Wegovy/Trulicity/Mounjaro)
  // ─────────────────────────────────────────────────────────────────────────
  if (hasGLP1(medications)) {
    const lang: 'en' | 'hi' | 'te' | 'kn' = (() => {
      try {
        const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('zoro_language') : null;
        if (stored === 'hi' || stored === 'te' || stored === 'kn') return stored;
      } catch { /* SSR safe */ }
      return 'en';
    })();
    const glp1: Record<'en' | 'hi' | 'te' | 'kn', { title: string; body: string }> = {
      en: {
        title: 'GLP-1 medication × Fasting protocol — Monitor closely',
        body: 'You are on a GLP-1 agonist (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus). These slow gastric emptying by 30-40% and powerfully suppress appetite. Combined with the HFTR fasting window:\n\n• Drink liquids slowly during the 9 AM-1 PM phase to avoid nausea\n• If also on insulin or sulfonylurea, hypoglycemia risk is elevated — check blood glucose at 11 AM and 1 PM for the first 7 days\n• Watch for euglycemic ketoacidosis (excessive thirst, abdominal pain, rapid breathing) — call clinic 9993339383 if symptoms appear\n• Avoid skipping doses without physician guidance',
      },
      hi: {
        title: 'GLP-1 दवा × Fasting protocol — सावधानी से निगरानी करें',
        body: 'आप GLP-1 agonist पर हैं (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus)। यह gastric emptying को 30-40% धीमा करते हैं और भूख कम करते हैं। HFTR fasting window के साथ:\n\n• 9 AM-1 PM phase में liquids धीरे-धीरे पीयें ताकि nausea से बचें\n• यदि आप insulin या sulfonylurea पर भी हैं, hypoglycemia का खतरा बढ़ जाता है — पहले 7 दिनों के लिए 11 AM और 1 PM पर blood glucose check करें\n• Euglycemic ketoacidosis के लक्षण (अत्यधिक प्यास, पेट दर्द, तेज़ साँस) पर नज़र रखें — symptoms आने पर क्लिनिक 9993339383 को कॉल करें\n• डॉक्टर की सलाह के बिना doses skip न करें',
      },
      te: {
        title: 'GLP-1 ఔషధం × Fasting protocol — జాగ్రత్తగా పర్యవేక్షించండి',
        body: 'మీరు GLP-1 agonist పై ఉన్నారు (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus). ఇవి gastric emptying ను 30-40% నెమ్మదిస్తాయి. HFTR fasting window తో:\n\n• 9 AM-1 PM phase లో liquids నెమ్మదిగా త్రాగండి\n• insulin లేదా sulfonylurea పై ఉంటే hypoglycemia ప్రమాదం — మొదటి 7 రోజుల్లో 11 AM, 1 PM వద్ద blood glucose చెక్\n• Euglycemic ketoacidosis లక్షణాలు (అధిక దాహం, పొట్ట నొప్పి, వేగవంతమైన శ్వాస) → క్లినిక్ 9993339383\n• డాక్టర్ సలహా లేకుండా doses దాటవద్దు',
      },
      kn: {
        title: 'GLP-1 ಔಷಧ × Fasting protocol — ಎಚ್ಚರಿಕೆಯಿಂದ ಮೇಲ್ವಿಚಾರಣೆ',
        body: 'ನೀವು GLP-1 agonist ಮೇಲೆ (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus). ಇವು gastric emptying ಅನ್ನು 30-40% ನಿಧಾನಗೊಳಿಸುತ್ತವೆ. HFTR fasting window ಜೊತೆಗೆ:\n\n• 9 AM-1 PM phase ನಲ್ಲಿ liquids ನಿಧಾನವಾಗಿ ಕುಡಿಯಿರಿ\n• insulin ಅಥವಾ sulfonylurea ಮೇಲೆ ಇದ್ದರೆ hypoglycemia ಅಪಾಯ — ಮೊದಲ 7 ದಿನಗಳಿಗೆ 11 AM, 1 PM blood glucose ಪರಿಶೀಲಿಸಿ\n• Euglycemic ketoacidosis ಲಕ್ಷಣಗಳು (ಅತಿಯಾದ ಬಾಯಾರಿಕೆ, ಹೊಟ್ಟೆ ನೋವು, ವೇಗದ ಉಸಿರಾಟ) → ಕ್ಲಿನಿಕ್ 9993339383\n• ವೈದ್ಯರ ಸಲಹೆಯಿಲ್ಲದೆ doses ಬಿಡಬೇಡಿ',
      },
    };
    const glp1Strings = glp1[lang];
    warnings.push({
      severity: 'high',
      title: glp1Strings.title,
      body: glp1Strings.body,
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // R66-F4: SGLT2 inhibitor warning — CRITICAL euglycemic DKA risk on low-carb
  // ─────────────────────────────────────────────────────────────────────────
  if (hasSGLT2(medications)) {
    const lang: 'en' | 'hi' | 'te' | 'kn' = (() => {
      try {
        const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('zoro_language') : null;
        if (stored === 'hi' || stored === 'te' || stored === 'kn') return stored;
      } catch { /* SSR safe */ }
      return 'en';
    })();
    const sglt2: Record<'en' | 'hi' | 'te' | 'kn', { title: string; body: string }> = {
      en: {
        title: '⚠️ SGLT2 inhibitor × Low-carb — Euglycemic DKA risk',
        body: 'You are on an SGLT2 inhibitor (Forxiga / Jardiance / Invokana / Steglatro / Empareg). Combined with the low-carb HFTR protocol, you face an ELEVATED risk of euglycemic diabetic ketoacidosis (DKA at NORMAL blood sugar levels):\n\n• Drink ≥3 liters water daily (SGLT2s increase urine output → dehydration)\n• Watch symptoms: nausea, vomiting, abdominal pain, deep rapid breathing, fruity breath, extreme fatigue\n• If symptoms appear with normal blood sugar — call ambulance 108 immediately. This is euglycemic DKA, a medical emergency.\n• Check urine ketones daily for the first 14 days using ketone strips\n• If urine ketones >40 mg/dL (+2 or more), STOP fasting protocol, contact physician\n• Maintain higher carb intake (≥30 g/day) than typical HFTR Phase 1 until physician guidance\n• Watch for genital fungal infections (3-4× baseline rate on SGLT2)\n• Clinic emergency: 9993339383',
      },
      hi: {
        title: '⚠️ SGLT2 inhibitor × Low-carb — Euglycemic DKA का जोखिम',
        body: 'आप SGLT2 inhibitor पर हैं (Forxiga / Jardiance / Invokana / Steglatro / Empareg)। HFTR low-carb protocol के साथ euglycemic diabetic ketoacidosis (सामान्य blood sugar पर भी DKA) का बढ़ा हुआ खतरा है:\n\n• रोज़ ≥3 लीटर पानी पीयें (SGLT2s से urine बढ़ती है → dehydration)\n• लक्षणों पर नज़र: nausea, उल्टी, पेट दर्द, गहरी तेज़ साँस, fruity breath, अत्यधिक थकान\n• यदि normal blood sugar के बावजूद लक्षण हों — तुरंत ambulance 108 बुलाएँ\n• पहले 14 दिनों के लिए रोज़ urine ketones check करें\n• Urine ketones >40 mg/dL तो fasting protocol बंद करें, डॉक्टर से संपर्क\n• डॉक्टर की सलाह तक typical HFTR Phase 1 से ज़्यादा carb (≥30 g/day)\n• Genital fungal infections पर नज़र (SGLT2 पर 3-4× rate)\n• Clinic emergency: 9993339383',
      },
      te: {
        title: '⚠️ SGLT2 inhibitor × Low-carb — Euglycemic DKA ప్రమాదం',
        body: 'మీరు SGLT2 inhibitor పై ఉన్నారు (Forxiga / Jardiance / Invokana / Steglatro / Empareg). HFTR low-carb protocol తో euglycemic DKA (సాధారణ blood sugar వద్ద కూడా DKA) ప్రమాదం:\n\n• ప్రతిరోజూ ≥3 లీటర్ల నీరు త్రాగండి\n• లక్షణాలు: nausea, వాంతులు, పొట్ట నొప్పి, లోతైన శ్వాస, పండు వాసన శ్వాస, తీవ్రమైన అలసట\n• సాధారణ blood sugar వద్ద లక్షణాలు → వెంటనే ambulance 108\n• మొదటి 14 రోజులకు రోజూ urine ketones చెక్\n• Urine ketones >40 mg/dL → fasting protocol ఆపండి, వైద్యుని సంప్రదించండి\n• వైద్యుని వరకు ≥30 g/day carb intake\n• Genital fungal infections (SGLT2 పై 3-4× rate)\n• Clinic emergency: 9993339383',
      },
      kn: {
        title: '⚠️ SGLT2 inhibitor × Low-carb — Euglycemic DKA ಅಪಾಯ',
        body: 'ನೀವು SGLT2 inhibitor ಮೇಲೆ (Forxiga / Jardiance / Invokana / Steglatro / Empareg). HFTR low-carb protocol ಜೊತೆಗೆ euglycemic DKA (ಸಾಮಾನ್ಯ blood sugar ನಲ್ಲಿಯೂ DKA) ಅಪಾಯ:\n\n• ಪ್ರತಿದಿನ ≥3 ಲೀಟರ್ ನೀರು ಕುಡಿಯಿರಿ\n• ಲಕ್ಷಣಗಳು: nausea, ವಾಂತಿ, ಹೊಟ್ಟೆ ನೋವು, ಆಳವಾದ ಉಸಿರಾಟ, ಹಣ್ಣಿನ ವಾಸನೆ, ತೀವ್ರ ಆಯಾಸ\n• ಸಾಮಾನ್ಯ blood sugar ನಲ್ಲಿ ಲಕ್ಷಣಗಳು → ತಕ್ಷಣ ambulance 108\n• ಮೊದಲ 14 ದಿನಗಳಿಗೆ ಪ್ರತಿದಿನ urine ketones ಪರಿಶೀಲಿಸಿ\n• Urine ketones >40 mg/dL → fasting protocol ನಿಲ್ಲಿಸಿ, ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ\n• ವೈದ್ಯರ ವರೆಗೆ ≥30 g/day carb intake\n• Genital fungal infections (SGLT2 ಮೇಲೆ 3-4× rate)\n• Clinic emergency: 9993339383',
      },
    };
    const sglt2Strings = sglt2[lang];
    warnings.push({
      severity: 'critical',
      title: sglt2Strings.title,
      body: sglt2Strings.body,
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // R68 — 9 NEW drug class warnings (R42 Persona 16/17/20 + R67 F3 deferred)
  // ─────────────────────────────────────────────────────────────────────────

  // DPP-4 inhibitor (Januvia / Galvus / Trajenta / Janumet)
  if (hasDPP4(medications)) {
    warnings.push({
      severity: 'medium',
      title: 'DPP-4 inhibitor noted (Januvia / Galvus / Trajenta / Janumet)',
      body: 'You are on a DPP-4 inhibitor. Minimal direct HFTR interaction. Continue as prescribed. If also on sulfonylurea (e.g., Janumet contains sitagliptin only — but check Janumet XR combos), monitor blood glucose during the 9 AM-1 PM liquid phase.',
    });
  }

  // Bromocriptine (Cycloset / Sicriptin) — orthostatic hypotension stacked with HFTR shifts
  if (hasBromocriptine(medications)) {
    warnings.push({
      severity: 'high',
      title: 'Bromocriptine × HFTR — orthostatic hypotension risk',
      body: 'You are on bromocriptine (Cycloset / Sicriptin / Proctinal). This causes dizziness on standing, amplified by HFTR\'s first-2-week electrolyte shifts. Precautions: (1) Take bromocriptine with morning protein meal, NOT empty stomach. (2) Rise slowly from sitting/lying. (3) Add 1 tsp pink salt daily for first 2 weeks. (4) Monitor BP — call clinic 9993339383 if systolic < 90 mmHg.',
    });
  }

  // Amylin analog (Pramlintide / Symlin)
  if (hasAmylinAnalog(medications)) {
    warnings.push({
      severity: 'high',
      title: 'Pramlintide × Fasting — delayed gastric emptying',
      body: 'You are on pramlintide (Symlin). Slows gastric emptying + increases hypoglycemia risk with insulin/SU. During HFTR liquid phase 9 AM-1 PM: (1) Reduce pramlintide dose by 50% per physician consult. (2) Check blood glucose hourly. (3) Have rescue carbs (10g glucose tabs) available.',
    });
  }

  // Alpha-glucosidase inhibitor (acarbose / voglibose)
  if (hasAlphaGlucosidaseInhibitor(medications)) {
    warnings.push({
      severity: 'medium',
      title: 'Voglibose / Acarbose × HFTR low-carb — reduced effect',
      body: 'You are on an α-glucosidase inhibitor (Voglibose / Acarbose / Glucobay / Volix). These slow carbohydrate digestion. HFTR is already low-carb so reduced benefit expected. Discuss dose reduction with physician. Expect more flatulence/GI side effects in first 2 weeks.',
    });
  }

  // Levodopa (Parkinson's) — high-protein meal BLOCKS absorption 60-80%
  if (hasLevodopa(medications)) {
    warnings.push({
      severity: 'critical',
      title: '⚠️ Levodopa × HFTR high-protein — TIMING CRITICAL',
      body: 'You are on Levodopa (Syndopa / Tidomet / Madopar / Stalevo). HIGH-PROTEIN meals BLOCK 60-80% of Levodopa absorption. HFTR is high-protein. CRITICAL TIMING: (1) Take morning Levodopa 30 MIN BEFORE first protein meal. (2) Wait 60 MIN after protein meal before next Levodopa dose. (3) During HFTR liquid phase 9 AM-1 PM, Levodopa absorbs WELL. (4) If "off" periods (sudden return of symptoms), separate Levodopa from protein by larger window. (5) Consult neurologist BEFORE starting HFTR.',
    });
  }

  // Cyclosporine / Tacrolimus — immunosuppressant
  if (hasCyclosporine(medications)) {
    warnings.push({
      severity: 'high',
      title: 'Cyclosporine / Tacrolimus × HFTR — drug level monitoring',
      body: 'You are on cyclosporine or tacrolimus. HFTR\'s gut microbiome shift may affect drug absorption via CYP3A4. Precautions: (1) AVOID grapefruit / pomelo / chakotra (already restricted in HFTR). (2) Coconut oil safe at HFTR doses. (3) Request serum drug level check 2 weeks after starting HFTR. (4) Report new symptoms (tremor, hypertension, kidney function changes) to your transplant/rheumatology physician.',
    });
  }

  // Anti-TB (Rifampicin = CYP3A4 inducer) — R42 Persona 16
  if (hasAntiTB(medications)) {
    warnings.push({
      severity: 'critical',
      title: '⚠️ Rifampicin × HFTR diabetes meds — efficacy reduced 50-80%',
      body: 'You are on anti-TB therapy (Rifampicin / INH / Pyrazinamide / Ethambutol / Rifater / Akurit). RIFAMPICIN is a potent CYP3A4 inducer — it DESTROYS the efficacy of: (1) Sulfonylureas 50-80% reduced → breakthrough hyperglycemia. (2) Statins 80%+ reduced — request lipid recheck. (3) Warfarin → unpredictable INR (check weekly). (4) Steroids 40-60% reduced. (5) ACE-i / ARB partially reduced. CLINICAL ACTIONS: Your diabetes physician may need to BRIDGE you to INSULIN during the 6-9 month TB treatment course. Do NOT start HFTR without endocrinologist + TB physician joint review.',
    });
  }

  // Antifungal (azole class — CYP3A4 INHIBITOR) — R42 Persona 17
  if (hasAntifungalAzole(medications)) {
    const statinAlsoPresent = hasStatin(medications);
    warnings.push({
      severity: statinAlsoPresent ? 'critical' : 'high',
      title: statinAlsoPresent
        ? '⚠️ Antifungal × Statin — RHABDOMYOLYSIS RISK'
        : 'Antifungal noted — CYP3A4 inhibitor',
      body: statinAlsoPresent
        ? 'You are on an azole antifungal (Fluconazole / Itraconazole / Forcan / Zocon) AND a statin. Antifungals inhibit CYP3A4 → 2-3× statin levels → RHABDOMYOLYSIS RISK (muscle breakdown, kidney failure). URGENT: (1) Watch for muscle pain, dark urine, weakness — STOP statin + call clinic 9993339383 immediately if these appear. (2) Request CPK + creatinine blood test. (3) Discuss with cardiologist — statin dose may need 50% reduction OR switch to pravastatin (not CYP3A4 metabolized). DO NOT continue this combination without physician oversight.'
        : 'You are on an azole antifungal (Fluconazole / Itraconazole). These inhibit CYP3A4 — interactions with many drugs (statins, calcium channel blockers, cyclosporine, warfarin). Report to your physician if you start any new medication during antifungal therapy.',
    });
  }

  // Biologic (TNF-α inhibitors, JAK inhibitors) — R42 Persona 20
  if (hasBiologic(medications)) {
    warnings.push({
      severity: 'high',
      title: 'Biologic therapy × HFTR — gastro/rheum review recommended',
      body: 'You are on a biologic (Infliximab / Humira / Enbrel / Simponi / Stelara / Xeljanz). HFTR\'s low-carb diet shifts gut microbiome which may affect biologic drug levels and disease control (Crohn\'s/UC/RA). PRECAUTIONS: (1) Discuss with your gastroenterologist or rheumatologist BEFORE starting HFTR. (2) Track disease activity weekly during first 4 weeks. (3) Maintain biologic dose schedule — do NOT skip infusions. (4) Watch for IBD flare signs (increased stool frequency, blood, abdominal pain) — call physician immediately. (5) Report to clinic 9993339383 if HFTR appears to worsen disease activity.',
    });
  }

  // R43 — Antiplatelet warning (aspirin/clopidogrel — 30M+ Indian cardiac patients)
  if (hasAntiplatelet(medications)) {
    warnings.push({
      severity: 'high',
      title: 'Antiplatelet × HFTR — bleeding risk with high-Vit-K greens',
      body: 'You are on an antiplatelet medication (Aspirin / Ecosprin / Clopidogrel / Clopivas / Plavix / Prasugrel / Ticagrelor / Brilinta). The HFTR diet is rich in Vitamin-K greens (palak, methi, broccoli, kale) which can destabilize the antiplatelet effect:\n\n1. CONSISTENCY IS KEY: Eat roughly the same amount of greens daily — don\'t binge greens on some days and skip on others.\n2. INR/PT monitoring: If on clopidogrel + aspirin (DAPT), request INR check 2 weeks after starting HFTR.\n3. Watch for bleeding: unusual bruising, black/tarry stools, blood in urine, prolonged bleeding from cuts.\n4. If on clopidogrel: CYP3A4 interaction with grapefruit — AVOID grapefruit/pomelo/chakotra (HFTR already restricts these).\n5. Do NOT stop antiplatelet without cardiologist guidance — even temporary cessation carries stent thrombosis risk.',
    });
  }

  // R43 — Pregnancy-unsafe antibiotic warning (tetracyclines Cat D, aminoglycosides Cat D, fluoroquinolones Cat C)
  if (hasPregnancyUnsafeAntibiotic(medications)) {
    warnings.push({
      severity: 'high',
      title: 'Pregnancy-unsafe antibiotic noted — tetracycline/fluoroquinolone',
      body: 'You are taking an antibiotic from a class that is NOT safe in pregnancy (tetracyclines Cat D — fetal bone/tooth damage, aminoglycosides Cat D — fetal ototoxicity, fluoroquinolones Cat C — fetal cartilage damage). If you are or may become pregnant, contact your physician immediately for a pregnancy-safe alternative (penicillins / cephalosporins are Category B — safe).',
    });
  }

  // R68 — Statin CoQ10 paragraph (R42 F8 / R67-F4)
  if (hasStatin(medications)) {
    warnings.push({
      severity: 'medium',
      title: 'Statin × HFTR — CoQ10 supplementation + grapefruit avoidance',
      body: 'You are on a statin (Atorvastatin / Rosuvastatin / Lipitor / Crestor / Atorlip). Three HFTR considerations:\n\n1. GRAPEFRUIT AVOIDANCE: Statins are CYP3A4 metabolized. Grapefruit / pomelo / chakotra → 3-4× statin levels → muscle pain (myopathy) + rhabdomyolysis risk. HFTR already restricts these — continue strict avoidance.\n\n2. CoQ10 DEPLETION: Long-term statin use (3+ months) depletes Coenzyme Q10 by 30-40%, contributing to muscle pain, fatigue, and exercise intolerance. Supplement CoQ10 100-200 mg/day (ubiquinone or preferably ubiquinol form for better absorption in patients >40 years). Take with fat-containing meal (HFTR meals are fat-rich — perfect).\n\n3. HFTR + STATIN SYNERGY: HFTR\'s carb reduction often improves lipid panel within 4-6 weeks. Request lipid recheck at Week 6 — many patients can reduce/discontinue statin under physician supervision once HFTR is established. Do NOT stop statin without physician guidance.',
    });
  }

  // R68 — Rybelsus oral semaglutide subtype (within GLP-1 detection)
  if (hasGLP1(medications) && /\brybelsus\b/i.test(medications ?? '')) {
    warnings.push({
      severity: 'high',
      title: 'Rybelsus (oral semaglutide) — 30-min empty-stomach REQUIRED',
      body: 'You are on Rybelsus (ORAL semaglutide). UNLIKE injectable GLP-1s, Rybelsus has only 1-2% bioavailability and REQUIRES 30-minute empty-stomach window: (1) Take Rybelsus immediately on waking with 4 oz (120 ml) water ONLY. (2) Wait MINIMUM 30 MINUTES before any food, drink, or other medication. (3) HFTR liquid breakfast at 9 AM must be DELAYED until 9:30 AM if morning Rybelsus dose. (4) Even water above 4 oz reduces absorption. (5) Coffee/tea must wait 30 min after Rybelsus.',
    });
  }

  // R68 — Mounjaro tirzepatide subtype (within GLP-1 detection)
  if (hasGLP1(medications) && /\b(mounjaro|tirzepatide|zepbound)\b/i.test(medications ?? '')) {
    warnings.push({
      severity: 'high',
      title: 'Mounjaro (tirzepatide GIP/GLP-1) — GI side effects amplified',
      body: 'You are on Mounjaro / Zepbound (tirzepatide — dual GIP + GLP-1 agonist). More potent than pure GLP-1 with 30-40% nausea rate in first 4 weeks. HFTR fasting may amplify GI side effects. RECOMMENDATIONS: (1) Start HFTR with SHORTENED liquid phase 10 AM-12 PM (NOT standard 9 AM-1 PM) for first 4 weeks. (2) Expand to standard window as tolerated. (3) Tirzepatide hypoglycemia risk if also on insulin/SU — check glucose at 11 AM and 1 PM first week. (4) Report severe nausea / vomiting to physician — dose escalation may be too fast.',
    });
  }

  // R68 — Polypharmacy meta-warning (R42 Persona 19)
  // Triggers when ≥5 detected chronic-medication classes — compound risk beyond individual warnings.
  const chronicMedClasses = [
    hasInsulin(medications),
    hasSulfonylurea(medications),
    hasMetformin(medications),
    hasGLP1(medications),
    hasSGLT2(medications),
    hasDPP4(medications),
    hasStatin(medications),
    hasACEorARB(medications),
    hasBetaBlocker(medications),
    hasNSAIDs(medications),
    hasSteroidRegimen(medications),
    hasWarfarin(medications),
    hasLithium(medications),
    hasMethotrexate(medications),
    hasBromocriptine(medications),
    hasAlphaGlucosidaseInhibitor(medications),
    hasLevodopa(medications),
    hasCyclosporine(medications),
    hasAntiTB(medications),
    hasAntifungalAzole(medications),
    hasBiologic(medications),
  ].filter(Boolean).length;

  if (chronicMedClasses >= 5) {
    warnings.push({
      severity: 'high',
      title: `Polypharmacy detected (${chronicMedClasses}+ chronic medication classes)`,
      body: `You are on ${chronicMedClasses}+ chronic medication classes. Multi-drug stacking carries COMPOUND risk beyond individual warnings: (1) Drug-drug interactions multiply non-linearly. (2) Hypoglycemia risk amplifies with each blood-glucose-affecting drug. (3) Kidney function strain from multiple medications. (4) Cognitive load on patient + caregiver tracking schedules. RECOMMENDATIONS: (a) Annual medication review with your primary physician — many medications may be reducible as HFTR progresses. (b) Use a pill organizer + medication reminder app. (c) Watch for compound adverse effects — report ANY new symptom to physician. (d) Call clinic 9993339383 for medication-list review consultation.`,
    });
  }

  return warnings;
}
