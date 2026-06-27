// ─────────────────────────────────────────────────────────────────────────────
// healthConditions.ts — Shared utility for clinical condition detection.
//
// Extracted in Patch R18 (2026-05-25) per Round 11 audit finding 7.4 (DRY).
// Previously duplicated inline in mealAnalyzer.ts + localDietService.ts.
//
// Sir's locked clinical rule: PCOS / PCOD / MASLD / NAFLD / metabolic syndrome
// all share the same insulin-resistance pathway as T2D, so dietary rules and
// safety checks apply equivalently across all of them.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns true if any condition in the list maps to insulin-resistance
 * physiology. T2D, PCOS, PCOD, MASLD, NAFLD, metabolic syndrome all qualify.
 *
 * Accepts:
 *  - string[] (condition labels)
 *  - string (single condition or comma/space joined)
 *  - undefined / null (returns false safely)
 */
export function isInsulinResistanceCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('diabet') || lc.includes('t2d') || lc.includes('type 2') ||
           lc.includes('pcos') || lc.includes('pcod') ||
           lc.includes('insulin resistance') || lc.includes('metabolic syndrome') ||
           lc.includes('masld') || lc.includes('fatty liver') || lc.includes('nafld') ||
           // R65-H3: Hindi/Telugu/Kannada for insulin resistance
           raw.includes('इंसुलिन प्रतिरोध') || raw.includes('इन्सुलिन प्रतिरोध') ||
           raw.includes('ఇన్సులిన్ ప్రతిఘటన') ||
           raw.includes('ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ');
  });
}

/** Helper: returns true if patient has diabetes specifically (not just IR). */
export function isDiabeticCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('diabet') || lc.includes('t2d') || lc.includes('type 2') ||
           lc.includes('type2') || lc.includes('sugar') || lc.includes('blood sugar') ||
           raw.includes('मधुमेह') || raw.includes('शुगर') || raw.includes('डायबिटीज') ||
           raw.includes('మధుమేహం') || raw.includes('షుగర్') || raw.includes('డయాబెటిస్') ||
           raw.includes('ಮಧುಮೇಹ') || raw.includes('ಶುಗರ್') || raw.includes('ಡಯಾಬಿಟಿಸ್');
  });
}

/** Helper: returns true if patient has PCOS / PCOD specifically. */
export function isPCOSCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('pcos') || lc.includes('pcod') ||
           lc.includes('polycystic') || lc.includes('ovary') || lc.includes('ovarian') ||
           raw.includes('पीसीओएस') || raw.includes('पीसीओडी') ||
           raw.includes('పిసిఓఎస్') || raw.includes('అండాశయ') ||
           raw.includes('ಪಿಸಿಒಎಸ್') || raw.includes('ಅಂಡಾಶಯ');
  });
}

/** Helper: returns true if patient has MASLD / NAFLD / fatty liver. */
export function isMASLDCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('masld') || lc.includes('fatty liver') || lc.includes('nafld') ||
           lc.includes('nash') || lc.includes('liver') ||
           raw.includes('फैटी लिवर') || raw.includes('जिगर') || raw.includes('लिवर') ||
           raw.includes('కొవ్వు కాలేయం') || raw.includes('కాలేయం') || raw.includes('లివర్') ||
           raw.includes('ಕೊಬ್ಬಿನ ಯಕೃತ್ತು') || raw.includes('ಯಕೃತ್ತು') || raw.includes('ಲಿವರ್');
  });
}

/**
 * Patch R26 (2026-05-25) — Round 16 Fix 4-6: Safety-warning detection.
 * Detects special clinical states that need NON-BLOCKING warning banners
 * because our deterministic engine does not yet have full pregnancy /
 * lactation / post-bariatric / frail-elderly modules. Better to show a
 * disclosure than silently apply generic-adult protocol.
 */
export function isPregnantCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    // Patch R56 (2026-05-27) — Round 32 BP1-Gap1A fix:
    // Multilingual pregnancy detection. Hindi/Telugu/Kannada-speaking caregivers
    // (operating phone for elderly father, etc.) enter conditions in native script.
    // English-only regex would miss "गर्भवती" / "గర్భవతి" / "ಗರ್ಭಿಣಿ" → no pregnancy
    // warning → fetal harm. Use raw string (preserve script) for non-Latin checks.
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? ''); // Devanagari/Telugu/Kannada are case-less
    return lc.includes('pregnan') || lc.includes('gravid') ||
           lc.includes('gestational') || lc.includes('trimester') ||
           lc.includes('gdm') ||
           raw.includes('गर्भ') || raw.includes('गर्भवती') || raw.includes('गर्भावस्था') ||
           raw.includes('గర్భ') || raw.includes('గర్భవతి') || raw.includes('గర్భిణి') ||
           raw.includes('ಗರ್ಭ') || raw.includes('ಗರ್ಭಿಣಿ') || raw.includes('ಗರ್ಭಾವಸ್ಥೆ');
  });
}

export function isLactatingCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('lactat') || lc.includes('breastfeed') ||
           lc.includes('nursing') || lc.includes('postpartum') ||
           // Hindi
           raw.includes('स्तनपान') || raw.includes('दूध पिलाना') ||
           // Telugu
           raw.includes('తల్లి పాలు') || raw.includes('పాలిచ్చే') ||
           // Kannada
           raw.includes('ಹಾಲುಣಿಸುವ') || raw.includes('ಸ್ತನಪಾನ');
  });
}

export function isPostBariatricCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    // Patch R56 (2026-05-27) — Round 32 BP1-Gap1E fix:
    // Added gastric band / lap band / gastroplasty / intragastric balloon /
    // biliopancreatic diversion / BPD-DS / mini gastric bypass / SADI-S terms.
    // Original list missed common procedure names → patient gets standard plan
    // when they need post-bariatric portion + supplement adjustments.
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('bariatric') || lc.includes('sleeve') ||
           lc.includes('gastric bypass') || lc.includes('gastric-bypass') ||
           lc.includes('roux-en-y') || lc.includes('roux en y') ||
           lc.includes('weight-loss surgery') || lc.includes('weight loss surgery') ||
           lc.includes('gastric band') || lc.includes('lap band') ||
           lc.includes('lap-band') || lc.includes('gastroplasty') ||
           lc.includes('intragastric balloon') || lc.includes('biliopancreatic') ||
           lc.includes('bpd/ds') || lc.includes('bpd-ds') ||
           lc.includes('mini gastric bypass') || lc.includes('sadi-s') ||
           lc.includes('duodenal switch') || lc.includes('vsg') ||
           // Hindi
           raw.includes('बैरिएट्रिक') || raw.includes('बेरिएट्रिक') ||
           raw.includes('गैस्ट्रिक बायपास') || raw.includes('स्लीव') ||
           // Telugu
           raw.includes('బారియాట్రిక్') || raw.includes('గ్యాస్ట్రిక్ బైపాస్') ||
           // Kannada
           raw.includes('ಬ್ಯಾರಿಯಾಟ್ರಿಕ್') || raw.includes('ಗ್ಯಾಸ್ಟ್ರಿಕ್ ಬೈಪಾಸ್');
  });
}

/** Helper: returns true if patient has cardiac/heart condition. */
export function isCardiacCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('heart') || lc.includes('cardiac') || lc.includes('cad') ||
           lc.includes('post-mi') || lc.includes('post.mi') || lc.includes('coronary') ||
           lc.includes('angina') || lc.includes('heart attack') || lc.includes('bypass') ||
           raw.includes('दिल') || raw.includes('हृदय') || raw.includes('हार्ट') ||
           raw.includes('గుండె') || raw.includes('హృదయ') || raw.includes('గుండె సమస్య') ||
           raw.includes('ಹೃದಯ') || raw.includes('ಗುಂಡಿಗೆ') || raw.includes('ಹಾರ್ಟ್');
  });
}

/**
 * Patch R61 (2026-05-27) — Round 36 C3 dependency:
 * Detects hypertension / high BP from conditions. Needed for NSAIDs × HTN
 * warning targeting (NSAIDs raise BP 5-10 mmHg + blunt ACE-i/ARB/diuretic
 * efficacy 30-50%).
 */
export function isHypertensionCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('hypertension') || lc.includes('high bp') ||
           lc.includes('high blood pressure') || lc.includes('htn') ||
           // Hindi/Telugu/Kannada — multilingual caregiver entry
           raw.includes('उच्च रक्तचाप') || raw.includes('रक्तचाप') ||
           raw.includes('అధిక రక్తపోటు') || raw.includes('రక్తపోటు') ||
           raw.includes('ಅಧಿಕ ರಕ್ತದೊತ್ತಡ') || raw.includes('ರಕ್ತದೊತ್ತಡ');
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Patch R52 (2026-05-27) — Round 28 C1 Drug-Diet Interaction Detectors
// ─────────────────────────────────────────────────────────────────────────────
// App's protocol includes liquid-phase fasting windows (9 AM – 1 PM) and intermittent
// fasting. Patients on hypoglycemia-inducing meds (sulfonylureas, insulin) MUST be
// warned to avoid silent hypoglycemia. Other interactions: Metformin↔B12, Warfarin↔K,
// Statin↔CoQ10, ACE-i/spironolactone↔K+ (with rising serum K+).
//
// Detection is intentionally string-match based (no NLP / no AI) — patient enters
// med names in free-text. Generic + Indian brand names included.

/** Detects sulfonylureas (glipizide, glimepiride, gliclazide, glibenclamide) +
 *  Indian brands: Amaryl, Diamicron, Daonil, Glynase, Glyfix. Hypoglycemia risk
 *  when combined with fasting / liquid phases.
 *  R65-C4: Added Hindi/Telugu/Kannada native script detection for Amaryl. */
export function hasSulfonylurea(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  // R67-F5: Changed glycomet[-\s]?g\b → glycomet[-\s]?g\w* to catch combination drugs
  // like "Glycomet-GP1", "Glycomet-G2" which were missed by word boundary on \b.
  return /\b(glipizide|glimepiride|gliclazide|glibenclamide|glyburide|amaryl|diamicron|daonil|glynase|glyfix|glycomet[-\s]?g\w*)/.test(lc) ||
         // Hindi/Telugu/Kannada — Amaryl phonetic transliteration
         raw.includes('अमारिल') || raw.includes('अमरिल') ||
         raw.includes('అమరిల్') || raw.includes('అమరిళ్') ||
         raw.includes('ಅಮರಿಲ್') || raw.includes('ಅಮರಿಳ್');
}

/** Detects basal/bolus insulin (any insulin keyword). Hypoglycemia risk on fasting.
 *
 * Patch R53 (2026-05-27) — Round 29 C1-F1 + C1-F2 fixes:
 *  - Negative lookahead `(?!\s+resistance)` prevents "insulin resistance"
 *    (condition string) from triggering the detector. Patient with IR but
 *    NOT on insulin therapy was getting hypoglycemia warnings meant for
 *    actual insulin users.
 *  - Added Wosulin (Wockhardt) + Insugen (Biocon) — top-selling Indian
 *    insulin brands missed by the original detector.
 */
export function hasInsulin(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  // Patch R56 (2026-05-27) — Round 32 BP1-Gap1B fix:
  // Removed trailing \b from Indian insulin brands so concentrations stuck to
  // brand name (e.g. "Wosulin30/70", "Insugen50/50", "Mixtard30") still match.
  // The trailing \b required a non-word boundary which fails when '3' immediately
  // follows 'n' in "Wosulin30". Use \w* to consume any trailing concentration suffix.
  const englishMatch = /\binsulin\b(?!\s+resistance)|\blantus\w*|\bhumalog\w*|\bnovomix\w*|\bryzodeg\w*|\btresiba\w*|\bbasaglar\w*|\bwosulin\w*|\binsugen\w*|\bhuminsulin\w*|\bactrapid\w*|\binsulatard\w*|\bnovorapid\w*|\blevemir\w*|\bapidra\w*|\bmixtard\w*/.test(lc);
  if (englishMatch) return true;

  // R65-C4: Hindi/Telugu/Kannada insulin keywords
  const hasIndicInsulin =
    raw.includes('इंसुलिन') || raw.includes('इन्सुलिन') ||
    raw.includes('ఇంసులిన్') || raw.includes('ఇన్సులిన్') ||
    raw.includes('ಇನ್ಸುಲಿನ್') || raw.includes('ಇನ್ಸುಲಿನ');

  if (!hasIndicInsulin) return false;

  // R66-F2: Exclude resistance context — "इंसुलिन resistance" / "इंसुलिन प्रतिरोध" /
  // "ఇంసులిన్ ప్రతిఘటన" / "ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ" is the CONDITION, not the medication.
  // Without this exclusion, Hindi caregivers entering insulin resistance get false
  // hypoglycemia warnings meant for actual insulin users.
  const hasResistanceContext =
    raw.includes('प्रतिरोध') ||
    raw.includes('ప్రతిఘటన') || raw.includes('ప్రతిరోధ') ||
    raw.includes('ಪ್ರತಿರೋಧ') ||
    lc.includes('resistance');

  return !hasResistanceContext;
}

/** Detects metformin — long-term use depletes Vitamin B12.
 *  R65-C4: Added Hindi/Telugu/Kannada native script detection. */
export function hasMetformin(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bmetformin\b|\bglucophage\b|\bglycomet\b|\bobimet\b/.test(lc) ||
         // Hindi/Telugu/Kannada — metformin phonetic transliteration
         raw.includes('मेटफॉर्मिन') || raw.includes('मेटफ़ॉर्मिन') ||
         raw.includes('మెట్ఫార్మిన్') ||
         raw.includes('ಮೆಟ್ಫಾರ್ಮಿನ್');
}

/** Detects warfarin / coumadin — Vitamin K interaction (leafy greens).
 *  R65-C4: Added Hindi/Telugu/Kannada native script detection. */
export function hasWarfarin(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bwarfarin\b|\bcoumadin\b|\bacitrom\b|\bnicoumalone\b/.test(lc) ||
         raw.includes('वारफारिन') || raw.includes('వార్ఫరిన్') || raw.includes('ವಾರ್ಫರಿನ್');
}

/** Detects statins — CoQ10 depletion + muscle pain risk.
 *  R65-C4: Added Hindi/Telugu/Kannada native script detection. */
export function hasStatin(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\b(atorvastatin|rosuvastatin|simvastatin|pravastatin|lovastatin|fluvastatin|pitavastatin|lipitor|crestor|zocor|atorlip|rosulip|rozavel)\b/.test(lc) ||
         raw.includes('एटोरवास्टेटिन') || raw.includes('रोसुवास्टेटिन') ||
         raw.includes('అటోర్వాస్టాటిన్') || raw.includes('ರೋಸುವಾಸ್ಟಾಟಿನ್');
}

/** Detects ACE-inhibitors, ARBs, K-sparing diuretics. K+ retention risk.
 *  R65-C4: Added Hindi/Telugu/Kannada native script detection. */
export function hasPotassiumRetainingDrug(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  // ACE-i: -pril suffix; ARBs: -sartan suffix; K-sparers: spironolactone, eplerenone, amiloride
  return /\b\w+pril\b|\b\w+sartan\b|\bspironolactone\b|\beplerenone\b|\bamiloride\b|\baldactone\b/.test(lc) ||
         raw.includes('स्पिरोनोलैक्टोन') || raw.includes('స్పిరోనోలాక్టోన్') || raw.includes('ಸ್ಪೈರೋನೋಲಾಕ್ಟೋನ್');
}

// ─────────────────────────────────────────────────────────────────────────────
// Patch R61 (2026-05-27) — Round 36 C1-C4 fix: 5 new medication detectors
// ─────────────────────────────────────────────────────────────────────────────
// The HFTR protocol's low-carb / fasting structure interacts with 5 more drug
// classes that R52 (Round 28) missed. Each detector covers generic name +
// common Indian brand names. Patterns deliberately use word-boundaries to
// avoid false positives (e.g. "literally" should NOT match lithium).

/**
 * R61-C1 Lithium detector — acute toxicity risk on low-carb sodium-depleted diet.
 * Mechanism: low-carb ketosis → renal Na+ excretion → reduced renal Li+ clearance
 * 30-50% → Li+ rises from therapeutic 0.8 to toxic 1.5+ mEq/L in 3-7 days.
 * Indian brands: Litarex, Litizine, Lithicab, Lithosun.
 * Reference: Thomsen & Shirley 2006, Kidney International.
 *
 * Note: dropped audit's `\blit\b|\blith\b` from the regex — too broad
 * (would match "lit", "lith" as common letter sequences). Brand names cover
 * actual Indian Li+ products explicitly.
 * R65-C4: Added Hindi/Telugu/Kannada native script detection.
 */
export function hasLithium(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\blithium\b|\blitarex\b|\blitizine\b|\blithicab\b|\blithosun\b|\blithium[-.\s]?carb\w*/i.test(lc) ||
         raw.includes('लिथियम') || raw.includes('లిథియం') || raw.includes('ಲಿಥಿಯಮ್');
}

/**
 * R61-C2 Methotrexate detector — folate antagonist (DHFR inhibitor).
 * Common in Indian RA / psoriasis patients (~15M+). HFTR diet is naturally
 * folate-rich (palak, methi, moringa) — beneficial, but patient may avoid
 * greens thinking interaction. Critical: MTX × NSAIDs reduces MTX renal
 * clearance 30% → toxicity. Indian brands: Folitrax (Ipca), Neotrexate
 * (Cipla), Imutrex (Sun), Biotrexate (Biocon), Metrex.
 * R65-C4: Added Hindi/Telugu/Kannada native script detection.
 */
export function hasMethotrexate(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bmethotrexate\b|\bmtx\b|\bfolitrax\b|\bneotrexate\b|\bimutrex\b|\bbiotrexate\b|\bmetrex\b/i.test(lc) ||
         raw.includes('मेथोट्रेक्सेट') || raw.includes('మెథోట్రెక్సేట్') || raw.includes('ಮೆಥೊಟ್ರೆಕ್ಸೇಟ್');
}

/**
 * R61-C3 NSAIDs detector — raises BP 5-10 mmHg, blunts ACE-i/ARB/diuretic
 * efficacy 30-50%, worsens CKD. 30% of Indian hypertensives use NSAIDs.
 *
 * Note: deliberately EXCLUDES paracetamol/acetaminophen — those are NOT
 * NSAIDs (no prostaglandin/COX activity at therapeutic doses, safe for
 * HTN). Including them would mis-warn the safer alternative.
 * R65-C4: Added Hindi/Telugu/Kannada native script detection.
 */
export function hasNSAIDs(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bibuprofen\b|\bdiclofenac\b|\baceclofenac\b|\bnaproxen\b|\bketorolac\b|\bindomethacin\b|\bmefenamic\b|\bpiroxicam\b|\bnimesulide\b|\betoricoxib\b|\bcelecoxib\b|\bbrufen\b|\bvoveran\b|\bcombiflam\b|\bnimulid\b|\bnise\b|\barcoxia\b|\bzerodol\b/i.test(lc) ||
         raw.includes('डाइक्लोफेनाक') || raw.includes('ibuprofen') ||
         raw.includes('డైక్లోఫెనాక్') || raw.includes('ಐಬುಪ್ರೊಫೆನ್');
}

/**
 * R61-C4a Beta-blocker detector — masks adrenergic warning signs of
 * hypoglycemia (tremor β2-blocked, palpitations β1-blocked, sweating
 * partially blocked). T2D patient on beta-blocker + sulfonylurea/insulin
 * who skips meal can become severely hypoglycemic (<54 mg/dL) without
 * warning — first symptom may be neuroglycopenic (confusion, seizure).
 *
 * Note: dropped audit's `\block.?heart\b` — unclear brand, risk of false
 * positives on "lock heart" or similar literal text.
 * R65-C4: Added Hindi/Telugu/Kannada native script detection.
 */
export function hasBetaBlocker(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\batenolol\b|\bmetoprolol\b|\bpropranolol\b|\bbisoprolol\b|\bcarvedilol\b|\bnebivolol\b|\blabetalol\b|\bbetaxolol\b|\besmolol\b|\bsotalol\b|\btimolol\b|\btenormin\b|\bbetacard\b|\bbeta-card\b|\bmetolar\b|\bmetpure\b|\bconcor\b|\bcarvil\b/i.test(lc) ||
         raw.includes('एटेनोलोल') || raw.includes('मेटोप्रोलोल') ||
         raw.includes('అటెనోలోల్') || raw.includes('ಮೆಟೊಪ್ರೊಲೋಲ್');
}

/**
 * R61-C4b ACE inhibitor / ARB detector — raises serum K+ by reducing
 * aldosterone. Combined with high-K+ HFTR foods (coconut water, leafy
 * greens, nuts) creates hyperkalemia risk, especially in CKD or age >65.
 *
 * Targeted regex (explicit brand list) vs hasPotassiumRetainingDrug's
 * broader -pril/-sartan suffix match — useful for warning copy that
 * names the specific class.
 * R65-C4: Added Hindi/Telugu/Kannada native script detection.
 */
export function hasACEorARB(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bramipril\b|\btelmisartan\b|\blosartan\b|\benalapril\b|\blisinopril\b|\bolmesartan\b|\bvalsartan\b|\birbesartan\b|\bcandesartan\b|\bazilsartan\b|\bperindopril\b|\btrandolapril\b|\bfosinopril\b|\bcaptopril\b|\bquinapril\b|\bcardace\b|\btelma\b|\blosacar\b|\bolmezest\b|\bdiovan\b/i.test(lc) ||
         raw.includes('रामिप्रिल') || raw.includes('टेल्मिसार्टन') ||
         raw.includes('రామిప్రిల్') || raw.includes('టెల్మిసార్టన్') ||
         raw.includes('ರಾಮಿಪ್ರಿಲ್') || raw.includes('ಟೆಲ್ಮಿಸಾರ್ಟನ್');
}

/**
 * R62-C6 Steroid (glucocorticoid) detector — Round 36 CRITICAL.
 * R63-F1.1: Route-discriminating overhaul (HIGH priority audit finding).
 *
 * Steroid-induced hyperglycemia (SIH) is fundamentally different from regular
 * T2D. Glucocorticoids cause insulin resistance in a DIURNAL pattern:
 *  • Morning steroid dose (typically 8 AM) → blood glucose peaks 4-8 hours
 *    later (12 PM – 4 PM) due to ↑ gluconeogenesis + ↓ peripheral uptake +
 *    impaired insulin secretion.
 *  • The standard HFTR fasting window (9 AM – 1 PM liquid phase) leaves the
 *    steroid-driven peak unopposed → severe hyperglycemia.
 *
 * R63 F1.1: Distinguishes SYSTEMIC steroids (which cause SIH) from INHALED-ONLY
 * steroids (Pulmicort/Foracort/Budecort at therapeutic doses — minimal systemic
 * absorption, NOT a meaningful SIH risk at standard doses).
 *
 * hasSteroidRegimen() = true for ANY steroid (keeps the broad safety net).
 * hasInhaledSteroidOnly() = true if ONLY inhaled brands detected (no systemic).
 * Callers use both: if hasSteroidRegimen() && !hasInhaledSteroidOnly() → SYSTEMIC.
 *
 * R63 F1.5: cortisone-free negative lookahead → "cortisone-free" skincare
 * products (e.g., "cortisone-free cream") no longer trigger the detector.
 *
 * Indian brands:
 *   SYSTEMIC: Wysolone, Omnacortil (Pred), Dexona, Decdan (Dex), Medrol,
 *     Solu-Medrol (MePred), Defcort, Calcort (Deflazacort), Kenacort, Triglyn
 *   INHALED: Pulmicort, Foracort, Budecort (Budesonide inhalers)
 *
 * Used in mealMedInteractions to surface a warning recommending:
 *  • 7-8 AM small protein + carb breakfast (do NOT enter liquid phase fasted)
 *  • Shortened liquid phase 9 AM – 12 PM (3 hours instead of 4)
 *  • 12 PM "steroid counter" snack (nuts + yogurt)
 *  • Glucose check 4 hours post-dose
 */
export function hasSteroidRegimen(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  // R63 F1.5: cortisone negative lookahead — "cortisone-free" should NOT trigger
  return /\bprednisolone\b|\bprednisone\b|\bdexamethasone\b|\bmethylprednisolone\b|\bhydrocortisone\b|\bcortisone(?!.{0,10}free)\b|\bbetamethasone\b|\bbudesonide\b|\bdeflazacort\b|\btriamcinolone\b|\bwysolone\b|\bomnacortil\b|\bdexona\b|\bdecdan\b|\bmedrol\b|\bsolu.?medrol\b|\bdefcort\b|\bcalcort\b|\bkenacort\b|\btriglyn\b|\bpulmicort\b|\bforacort\b|\bbudecort\b/i.test(lc) ||
         // R66-F3: Hindi/Telugu/Kannada native script for common Indian steroid brands
         raw.includes('प्रेडनिसोलोन') || raw.includes('वायसोलोन') || raw.includes('डेक्सोना') ||
         raw.includes('मेड्रोल') || raw.includes('ओम्नाकोर्टिल') || raw.includes('डेक्सामेथासोन') ||
         raw.includes('ప్రెడ్నిసోలోన్') || raw.includes('వైసోలోన్') || raw.includes('డెక్సోనా') ||
         raw.includes('మెడ్రోల్') || raw.includes('ఓమ్నాకోర్టిల్') ||
         raw.includes('ಪ್ರೆಡ್ನಿಸೋಲೋನ್') || raw.includes('ವೈಸೋಲೋನ್') || raw.includes('ಡೆಕ್ಸೋನಾ') ||
         raw.includes('ಮೆಡ್ರೋಲ್') || raw.includes('ಓಮ್ನಾಕೋರ್ಟಿಲ್');
}

/**
 * R63 F1.1: Returns true if patient mentions ONLY inhaled steroid brands,
 * with NO systemic corticosteroid detected.
 *
 * Clinical rationale: Pulmicort / Foracort / Budecort at standard therapeutic
 * doses have <20% bioavailability and produce minimal plasma cortisol. The
 * diurnal hyperglycemia pattern that requires HFTR window modification is
 * driven by systemic steroids (oral prednisolone, IV dexamethasone, etc.).
 * Triggering the same "MODIFY YOUR FASTING WINDOW" warning for a patient on a
 * 400 mcg Budecort inhaler causes undue alarm and may lead to meal-timing
 * changes that are not clinically warranted.
 *
 * Use case:
 *   if (hasSteroidRegimen(meds) && !hasInhaledSteroidOnly(meds)) {
 *     // Show systemic steroid fasting-window modification warning
 *   } else if (hasSteroidRegimen(meds) && hasInhaledSteroidOnly(meds)) {
 *     // Show gentler "inhaled corticosteroid — monitor glucose if high-dose" note
 *   }
 *
 * NOTE: If patient mentions BOTH an inhaled AND an oral steroid, this returns
 * false (correctly — systemic is present and the full warning applies).
 */
export function hasInhaledSteroidOnly(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();

  // Inhaled-only brand names + generic budesonide (inhaler form context)
  const inhaledPattern = /\b(pulmicort|foracort|budecort|seroflo|asthalin|turbuhaler|rotahaler|autohaler|inhaler|rotacap|mometasone|nasonex|momeflo|asmanex|elocon|momate|fluticasone|beclomethasone|flixotide|seretide|flixonase|flovent|beclate|becotide)\b/i;

  // Systemic steroid names (oral/IV/IM — clearly not inhaled-only)
  const systemicPattern = /\bprednisolone\b|\bprednisone\b|\bdexamethasone\b|\bmethylprednisolone\b|\bhydrocortisone\b|\bcortisone\b|\bbetamethasone\b|\bdeflazacort\b|\btriamcinolone(?!\s+inhaler)\b|\bwysolone\b|\bomnacortil\b|\bdexona\b|\bdecdan\b|\bmedrol\b|\bsolu.?medrol\b|\bdefcort\b|\bcalcort\b|\bkenacort\b|\btriglyn\b/i;

  // True ONLY if inhaled markers present AND no systemic steroids
  return inhaledPattern.test(lc) && !systemicPattern.test(lc);
}

// ─────────────────────────────────────────────────────────────────────────────
// R66-F4 — GLP-1 + SGLT2 detectors (exploding popularity in urban India)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * R66-F4: GLP-1 receptor agonist detector.
 *
 * GLP-1s (semaglutide, liraglutide, dulaglutide, tirzepatide) cause:
 *  - Delayed gastric emptying (~30-40% slower)
 *  - Profound appetite suppression
 *  - Increased hypoglycemia risk when combined with insulin/sulfonylurea
 *  - Euglycemic DKA risk during fasting
 *
 * HFTR fasting window (9 AM - 1 PM liquid phase) on GLP-1:
 *  - Severe nausea on empty stomach + liquid breakfast
 *  - Hypoglycemia if also on insulin/SU
 *  - Bone density and lean mass concerns at very low caloric intake
 *
 * Indian brands: Rybelsus (oral semaglutide), Ozempic (injectable semaglutide),
 *   Wegovy (obesity-dose semaglutide), Trulicity (dulaglutide), Victoza (liraglutide),
 *   Saxenda (liraglutide obesity dose), Mounjaro (tirzepatide GIP/GLP-1).
 */
export function hasGLP1(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bsemaglutide\b|\bozempic\b|\bwegovy\b|\brybelsus\b|\bliraglutide\b|\bvictoza\b|\bsaxenda\b|\bdulaglutide\b|\btrulicity\b|\btirzepatide\b|\bmounjaro\b|\bzepbound\b|\bexenatide\b|\bbyetta\b|\bbydureon\b/i.test(lc) ||
         raw.includes('ओजेम्पिक') || raw.includes('सेमाग्लूटाइड') || raw.includes('ट्रुलिसिटी') ||
         raw.includes('ఓజెంపిక్') || raw.includes('సెమాగ్లూటైడ్') ||
         raw.includes('ಓಜೆಂಪಿಕ್') || raw.includes('ಸೆಮಾಗ್ಲೂಟೈಡ್');
}

/**
 * R66-F4: SGLT2 inhibitor detector.
 *
 * SGLT2s (dapagliflozin, empagliflozin, canagliflozin, ertugliflozin) cause:
 *  - Glucose excretion in urine (~70-80 g/day)
 *  - 5-10% weight loss
 *  - Volume depletion / dehydration risk
 *  - EUGLYCEMIC DKA risk (especially during low-carb / fasting) — CRITICAL
 *  - Genital fungal infections (3-4× baseline rate)
 *
 * HFTR fasting + SGLT2 = ↑↑↑ euglycemic DKA risk
 *  Patient may have normal blood sugar but develop ketoacidosis silently.
 *
 * Indian brands: Forxiga (dapagliflozin), Jardiance (empagliflozin),
 *   Invokana (canagliflozin), Steglatro (ertugliflozin), Sugaroff, Zynova,
 *   Dapanorm, Empacard, Empareg.
 */
export function hasSGLT2(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bdapagliflozin\b|\bforxiga\b|\bfarxiga\b|\bempagliflozin\b|\bjardiance\b|\bcanagliflozin\b|\binvokana\b|\bertugliflozin\b|\bsteglatro\b|\bsugaroff\b|\bdapanorm\b|\bempacard\b|\bempareg\b/i.test(lc) ||
         raw.includes('फॉर्क्सिगा') || raw.includes('जार्डियांस') || raw.includes('डापाग्लिफ्लोजिन') ||
         raw.includes('ఫోర్క్సిగా') || raw.includes('డాపాగ్లిఫ్లోజిన్') ||
         raw.includes('ಫೋರ್ಕ್ಸಿಗಾ') || raw.includes('ಡಾಪಾಗ್ಲಿಫ್ಲೋಜಿನ್');
}

// ─────────────────────────────────────────────────────────────────────────────
// R68 — 9 NEW drug detectors closing R42 gaps
// (DPP-4 / Bromocriptine / Amylin / α-glucosidase / Levodopa / Cyclosporine
//  + Anti-TB Rifampicin / Antifungals / Biologics)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * R68-F3a: DPP-4 inhibitor detector. Minimal direct HFTR interaction but
 * verify for completeness. Indian brands: Januvia (sitagliptin),
 * Galvus (vildagliptin), Trajenta (linagliptin), Nesina (alogliptin),
 * Janumet (sitagliptin+metformin combo), Galvus Met, Istavel, Zita.
 */
export function hasDPP4(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bsitagliptin\b|\bvildagliptin\b|\blinagliptin\b|\balogliptin\b|\bsaxagliptin\b|\bjanuvia\b|\bgalvus\b|\btrajenta\b|\bnesina\b|\bjanumet\b|\bzita\b|\bistavel\b/i.test(lc) ||
         raw.includes('सीटाग्लिप्टिन') || raw.includes('जानुविया') || raw.includes('गैल्वस') ||
         raw.includes('సీటాగ్లిప్టిన్') || raw.includes('జానువియా') || raw.includes('గాల్వస్') ||
         raw.includes('ಸೀಟಾಗ್ಲಿಪ್ಟಿನ್') || raw.includes('ಜನುವಿಯಾ');
}

/**
 * R68-F3b: Bromocriptine detector — dopamine agonist for T2D.
 * Orthostatic hypotension risk amplified by HFTR electrolyte shifts.
 * Indian brands: Sicriptin, Proctinal, Bromorgon, Parlodel, Cycloset.
 */
export function hasBromocriptine(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bbromocriptine\b|\bcycloset\b|\bsicriptin\b|\bproctinal\b|\bbromorgon\b|\bparlodel\b/i.test(lc) ||
         raw.includes('ब्रोमोक्रिप्टिन') || raw.includes('साइक्लोसेट') ||
         raw.includes('బ్రోమోక్రిప్టిన్') || raw.includes('ಸೈಕ್ಲೋಸೆಟ್') || raw.includes('ಬ್ರೋಮೋಕ್ರಿಪ್ಟಿನ್');
}

/**
 * R68-F3c: Amylin analog detector (pramlintide / Symlin).
 * Delayed gastric emptying + hypoglycemia risk. Rare in India.
 */
export function hasAmylinAnalog(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bpramlintide\b|\bsymlin\b/i.test(lc) ||
         raw.includes('प्रैम्लिनटाइड') ||
         raw.includes('ప్రామ్లిన్టైడ్') ||
         raw.includes('ಪ್ರಾಮ್ಲಿನ್ಟೈಡ್');
}

/**
 * R68-F3d: Alpha-glucosidase inhibitor detector.
 * Slows carb digestion. HFTR low-carb may reduce benefit + amplify GI side effects.
 * Indian brands: Glucobay (acarbose), Volix/Vocarb/Volibo/Voglira (voglibose).
 */
export function hasAlphaGlucosidaseInhibitor(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bacarbose\b|\bvoglibose\b|\bmiglitol\b|\bglucobay\b|\bvolix\b|\bvocarb\b|\bvolibo\b|\bvoglira\b/i.test(lc) ||
         raw.includes('एकार्बोज़') || raw.includes('वोग्लिबोज़') ||
         raw.includes('అకార్బోజ్') || raw.includes('ವೋಗ್ಲಿಬೋಜ್');
}

/**
 * R68-F3e: Levodopa detector (Parkinson's). CRITICAL: high-protein meals
 * BLOCK 60-80% of Levodopa absorption. HFTR is high-protein.
 * Indian brands: Syndopa, Tidomet, Madopar, Stalevo, Sinemet.
 */
export function hasLevodopa(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\blevodopa\b|\bsyndopa\b|\btidomet\b|\bmadopar\b|\bstalevo\b|\bcarbidopa\b|\bsinemet\b/i.test(lc) ||
         raw.includes('लेवोडोपा') || raw.includes('सिंडोपा') ||
         raw.includes('లెవోడోపా') || raw.includes('సిండోపా') ||
         raw.includes('ಲೆವೊಡೋಪಾ') || raw.includes('ಸಿಂಡೋಪಾ');
}

/**
 * R68-F3f: Cyclosporine / Tacrolimus detector (immunosuppressant).
 * CYP3A4 metabolism — gut microbiome shift may affect drug levels.
 * Indian brands: Sandimmun, Panimun, Imusporin, Pangraf, Prograf.
 */
export function hasCyclosporine(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bcyclosporine\b|\bciclosporin\b|\bsandimmun\b|\bpanimun\b|\bimusporin\b|\bpangraf\b|\btacrolimus\b|\bprograf\b/i.test(lc) ||
         raw.includes('साइक्लोस्पोरिन') || raw.includes('टैक्रोलिमस') ||
         raw.includes('సైక్లోస్పోరిన్') || raw.includes('టాక్రోలిమస్') ||
         raw.includes('ಸೈಕ್ಲೋಸ್ಪೋರಿನ್') || raw.includes('ಟ್ಯಾಕ್ರೋಲಿಮಸ್');
}

/**
 * R68-NEW-A (R42 Persona 16): Anti-TB drug detector.
 * Rifampicin is a POTENT CYP3A4/CYP2C9 inducer — destroys 50-80% of
 * sulfonylureas, statins, ACE-i/ARB, warfarin, steroids efficacy.
 * Common in 5M+ Indian TB patients/year, often co-prescribed with diabetes meds.
 * Indian brands: Rifater, Rcinex, Forecox, Akurit, Akurit-4.
 */
export function hasAntiTB(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\brifampicin\b|\brifampin\b|\brifabutin\b|\brifapentine\b|\bisoniazid\b|\binh\b|\bpyrazinamide\b|\bethambutol\b|\brifater\b|\brcinex\b|\bforecox\b|\bakurit\b/i.test(lc) ||
         raw.includes('रिफाम्पिसिन') || raw.includes('आइसोनियाज़िड') || raw.includes('पाइराज़िनामाइड') ||
         raw.includes('రిఫాంపిసిన్') || raw.includes('ఐసోనియాజిడ్') ||
         raw.includes('ರಿಫಾಂಪಿಸಿನ್') || raw.includes('ಐಸೋನಿಯಾಜಿಡ್');
}

/**
 * R68-NEW-B (R42 Persona 17): Antifungal detector (azole class).
 * Fluconazole / itraconazole / ketoconazole are CYP3A4 INHIBITORS — combined
 * with atorvastatin → 2-3× statin levels → rhabdomyolysis risk.
 * Common in T2D women (chronic vaginal candidiasis on long-term fluconazole).
 */
export function hasAntifungalAzole(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bfluconazole\b|\bitraconazole\b|\bketoconazole\b|\bvoriconazole\b|\bposaconazole\b|\bisavuconazole\b|\bforcan\b|\bzocon\b|\bsporanox\b|\bcanditral\b/i.test(lc) ||
         raw.includes('फ्लुकोनाज़ोल') || raw.includes('इट्राकोनाज़ोल') ||
         raw.includes('ఫ్లూకోనజోల్') || raw.includes('ఇట్రాకోనజోల్') ||
         raw.includes('ಫ್ಲುಕೋನಜೋಲ್') || raw.includes('ಇಟ್ರಾಕೋನಜೋಲ್');
}

/**
 * R68-NEW-C (R42 Persona 20): Biologic detector for IBD/RA/Psoriasis.
 * Immunosuppressants — Crohn's/RA patients on infliximab/adalimumab may have
 * unclear HFTR + low-carb interaction via gut microbiome × drug levels.
 * Brands: Remicade (infliximab), Humira (adalimumab), Enbrel (etanercept),
 * Simponi (golimumab), Stelara (ustekinumab), Xeljanz (tofacitinib).
 */
export function hasBiologic(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\binfliximab\b|\bhumira\b|\benbrel\b|\bsimponi\b|\bstelara\b|\btofacitinib\b|\bxeljanz\b|\badalimumab\b|\betanercept\b|\binflix\b|\bremicade\b|\bgolimumab\b|\bustekinumab\b|\bvedolizumab\b|\bentyvio\b|\bruxolitinib\b|\bbaricitinib\b|\bolumiant\b|\bupadacitinib\b|\brinvoq\b/i.test(lc) ||
         raw.includes('इन्फ्लिक्सिमैब') || raw.includes('हमिरा') || raw.includes('एनब्रेल') ||
         raw.includes('ఇన్ఫ్లిక్సిమాబ్') || raw.includes('హుమిరా') ||
         raw.includes('ಇನ್ಫ್ಲಿಕ್ಸಿಮಾಬ್') || raw.includes('ಹುಮಿರಾ');
}

// ─────────────────────────────────────────────────────────────────────────────
// R43 — Antiplatelet detector (aspirin/clopidogrel — 30M+ Indian cardiac patients)
// Aspirin + high-Vit-K greens = INR destabilization. Clopidogrel × CYP3A4 interactions.
// Indian brands: Ecosprin (aspirin), Clopivas (clopidogrel), Depend (metoprolol),
// Plavix (clopidogrel), Prasita (prasugrel), Brilinta (ticagrelor).
// ─────────────────────────────────────────────────────────────────────────────
export function hasAntiplatelet(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\baspirin\b|\bclopidogrel\b|\bprasugrel\b|\bticagrelor\b|\bdipyridamole\b|\becosprin\b|\bclopivas\b|\bplavix\b|\bprasita\b|\bbrilinta\b/i.test(lc) ||
         raw.includes('एस्पिरिन') || raw.includes('क्लोपिडोग्रेल') || raw.includes('एकोस्प्रिन') ||
         raw.includes('ఆస్పిరిన్') || raw.includes('క్లోపిడోగ్రెల్') ||
         raw.includes('ಆಸ್ಪಿರಿನ್') || raw.includes('ಕ್ಲೋಪಿಡೋಗ್ರೆಲ್');
}

/**
 * R43 — Antibiotic detector (pregnancy-unsafe classes: tetracyclines Cat D,
 * aminoglycosides Cat D, fluoroquinolones Cat C). Used for pregnancy archetype guard.
 * Does NOT flag penicillin/cephalosporins (Cat B — safe in pregnancy).
 * Indian brands: Doxy (doxycycline), Ciplin (ciprofloxacin), Genticyn (gentamicin).
 */
export function hasPregnancyUnsafeAntibiotic(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\b(doxycycline|minocycline|tetracycline|oxytetracycline)\b|\b(gentamicin|amikacin|tobramycin|streptomycin|kanamycin)\b|\b(ciprofloxacin|norfloxacin|ofloxacin|levofloxacin|moxifloxacin)\b|\bdoxy\b|\bciplin\b|\bgenticyn\b|\bciprobid\b|\bmacbid\b|\bnorflox\b|\blevoflox\b/i.test(lc) ||
         raw.includes('डॉक्सीसाइक्लिन') || raw.includes('टेट्रासाइक्लिन') || raw.includes('सिप्रोफ्लोक्सासिन') ||
         raw.includes('డాక్సీసైక్లిన్') || raw.includes('టెట్రాసైక్లిన్') || raw.includes('సిప్రోఫ్లోక్సాసిన్') ||
         raw.includes('ಡಾಕ್ಸಿಸೈಕ್ಲಿನ್') || raw.includes('ಟೆಟ್ರಾಸೈಕ್ಲಿನ್') || raw.includes('ಸಿಪ್ರೊಫ್ಲೋಕ್ಸಾಸಿನ್');
}

// ─────────────────────────────────────────────────────────────────────────────
// R65-H3 — Additional is*Condition helpers with multilingual support
// ─────────────────────────────────────────────────────────────────────────────

/** Helper: returns true if patient has thyroid condition (hypo/hyper/autoimmune). */
export function isThyroidCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('thyroid') || lc.includes('hypothyroid') || lc.includes('hyperthyroid') ||
           lc.includes('tsh') || lc.includes('hashimoto') || lc.includes('graves') ||
           raw.includes('थायराइड') || raw.includes('थाइराइड') ||
           raw.includes('థైరాయిడ్') || raw.includes('థైరాయిడ్') ||
           raw.includes('ಥೈರಾಯ್ಡ್');
  });
}

/** Helper: returns true if patient has obesity / overweight condition. */
export function isObesityCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('obes') || lc.includes('overweight') || lc.includes('bmi') ||
           lc.includes('weight gain') ||
           raw.includes('मोटापा') || raw.includes('अधिक वजन') ||
           raw.includes('ఊబకాయం') || raw.includes('ఎక్కువ బరువు') ||
           raw.includes('ಬೊಜ್ಜು') || raw.includes('ಹೆಚ್ಚಿನ ತೂಕ');
  });
}

/** Helper: returns true if patient has kidney/CKD condition. */
export function isKidneyCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('kidney') || lc.includes('renal') || lc.includes('ckd') ||
           lc.includes('nephro') || lc.includes('dialysis') || lc.includes('egfr') ||
           lc.includes('creatinine') || lc.includes('nephritis') ||
           raw.includes('गुर्दा') || raw.includes('किडनी') || raw.includes('मूत्रपिंड') ||
           raw.includes('మూత్రపిండ') || raw.includes('కిడ్నీ') ||
           raw.includes('ಮೂತ್ರಪಿಂಡ') || raw.includes('ಕಿಡ್ನಿ');
  });
}

/** Helper: returns true if patient has hyperlipidemia / high cholesterol / high triglycerides. */
export function isHyperlipidemiaCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('cholesterol') || lc.includes('hyperlipidemia') || lc.includes('hyperlip') ||
           lc.includes('dyslipidemia') || lc.includes('high cholesterol') || lc.includes('triglyceride') ||
           lc.includes('hypercholesterolemia') ||
           raw.includes('कोलेस्ट्रॉल') || raw.includes('ट्राइग्लिसराइड') ||
           raw.includes('కొలెస్ట్రాల్') ||
           raw.includes('ಕೊಲೆಸ್ಟ್ರಾಲ್');
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// R99-ε (2026-05-30) — "Supervised Hold" family detectors (multilingual en/hi/te/kn)
//
// Sir's LOCKED boundary: the hold is on SEVERITY / STAGE, not on the disease name.
// Reversible / early stages STAY in the program (fatty liver grade 1-2, CKD 3a,
// stable CAD / stent / bypass, cancer remission, plain insulin resistance) and are
// handled by the existing warnings. Failure / severe stages are diverted to a warm,
// mandatory in-person-consultation hold (see patientGuard.ts SUPERVISED_HOLD), which
// Dr. Srinivas clears on the device via the clinician PIN. These detectors are the
// declared-condition half of that decision; numeric-lab thresholds (eGFR, HOMA-IR,
// fasting insulin) live in patientGuard.ts. All keep medical/test names in English
// (FibroScan, CKD, ESRD, EF, HOMA-IR …) per Sir's translation rule; the native
// strings are an additive safety net (a wrong native string can only fail to match,
// never cause a false positive on common text). They fail SAFE (no input → false).
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Advanced / failure-stage LIVER disease → hold.
 * HOLD: fibrosis (any), METAVIR F2/F3/F4, cirrhosis, ascites, varices, hepatic
 *       encephalopathy, liver/hepatic failure, ESLD, portal hypertension,
 *       decompensated, AND fatty-liver GRADE 3 / severe steatosis.
 * STAYS: fatty liver grade 1-2, plain NAFLD / MASLD / NASH (no grade-3, no fibrosis).
 * NOTE (documented edge): "fibrosis (any)" is Sir's explicit rule, so the rare
 * pulmonary/cystic-fibrosis entry also holds — a SAFE over-hold (mandatory consult),
 * only the displayed reason leans liver. Acceptable per Rule 5.
 */
export function isLiverAdvancedCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    const advanced =
      /\bcirrhosis\b|\bcirrhotic\b|\bfibrosis\b|\bascites\b|\bvarices\b|\bvariceal\b|\bhepatic\s+encephalopathy\b|\bliver\s+failure\b|\bhepatic\s+failure\b|\bend[-\s]?stage\s+liver\b|\besld\b|\bportal\s+hypertension\b|\bf[234]\b|\bdecompensated\b/.test(lc);
    // Fatty liver / steatosis GRADE 3 (severe) only — grade 1/2 stays in-program.
    const lcHasGrade3 = /\bgrade\s*(3|iii|three)\b/.test(lc);
    const lcHasLiverContext = /\bfatty\s*liver\b|\bsteatosis\b|\bnafld\b|\bmasld\b|\bnash\b|\bliver\b/.test(lc);
    const severeSteatosis =
      /\bsevere\s+steatosis\b|\bsevere\s+fatty\s*liver\b/.test(lc) ||
      (lcHasGrade3 && lcHasLiverContext);
    const native =
      raw.includes('सिरोसिस') || raw.includes('यकृत विफलता') || raw.includes('लिवर फेलियर') || raw.includes('फाइब्रोसिस') ||
      raw.includes('సిర్రోసిస్') || raw.includes('కాలేయ వైఫల్యం') || raw.includes('ఫైబ్రోసిస్') ||
      raw.includes('ಸಿರೋಸಿಸ್') || raw.includes('ಯಕೃತ್ ವೈಫಲ್ಯ') || raw.includes('ಫೈಬ್ರೋಸಿಸ್');
    return advanced || severeSteatosis || native;
  });
}

/**
 * Advanced KIDNEY disease → hold.
 * HOLD: CKD 3b, CKD 4, CKD 5, ESRD, dialysis (haemo/hemo), end-stage renal.
 * STAYS: bare CKD stage 3 (= 3a) — handled by the existing CKD3 protein warning.
 * (eGFR < 45 is checked numerically in patientGuard.ts hasAdvancedKidneyLabs.)
 */
export function isKidneyAdvancedCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    const advanced =
      /\bckd\s*(stage\s*)?3\s*b\b/.test(lc) ||
      /\bstage\s*3\s*b\b/.test(lc) ||
      /\bckd\s*(stage\s*)?[45]\b/.test(lc) ||
      /\bstage\s*[45]\s*ckd\b/.test(lc) ||
      /\besrd\b|\bdialysis\b|\bhaemodialysis\b|\bhemodialysis\b|\bend[-\s]?stage\s+renal\b/.test(lc);
    const native =
      raw.includes('डायलिसिस') || raw.includes('डायालिसिस') ||
      raw.includes('డయాలసిస్') ||
      raw.includes('ಡಯಾಲಿಸಿಸ್');
    return advanced || native;
  });
}

/**
 * HEART FAILURE / advanced cardiac → hold.
 * HOLD: heart failure, HFrEF, HFpEF, CHF/congestive, cardiomyopathy, cardiogenic,
 *       reduced/low EF, EF ≤ 40 (numeric), NYHA III-IV, recent/acute MI,
 *       unstable angina, acute coronary syndrome / ACS.
 * STAYS: stent, angioplasty, CABG, bypass, blockage, stable CAD, stable angina,
 *        hypertension / HTN / high BP.
 */
export function isHeartFailureCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    const hf =
      /\bheart\s+failure\b|\bhfref\b|\bhfpef\b|\bchf\b|\bcongestive\b|\bcardiomyopathy\b|\bcardiogenic\b/.test(lc) ||
      /\b(reduced|low)\s+(ejection\s+fraction|ef)\b/.test(lc) ||
      // EF value 1-40 (with optional "of"/":"/"<"/"≤"/"%") → reduced EF. 45/60 do NOT match.
      /\b(ejection\s+fraction|ef)\s*(of\s*)?[:=]?\s*[<≤]?\s*([1-9]|[1-3]\d|40)\s*%?\b/.test(lc) ||
      /\bnyha\s*(class\s*)?(iii|iv|3|4)\b/.test(lc) ||
      /\b(recent|acute)\s+(mi|myocardial\s+infarction)\b/.test(lc) ||
      /\bunstable\s+angina\b/.test(lc) ||
      /\bacute\s+coronary\b|\bacs\b/.test(lc);
    const native =
      raw.includes('हृदय विफलता') || raw.includes('दिल की विफलता') || raw.includes('हृदय गति रुकना') ||
      raw.includes('గుండె వైఫల్యం') ||
      raw.includes('ಹೃದಯ ವೈಫಲ್ಯ');
    return hf || native;
  });
}

/**
 * ACTIVE cancer treatment → hold (raw-food / neutropenic risk + altered needs).
 * HOLD: chemo(therapy), radiotherapy / radiation therapy, "active cancer",
 *       "cancer treatment", undergoing chemo/radiation, oncology, malignancy,
 *       metastatic / metastasis.
 * STAYS: bare "cancer", "cancer survivor", "in remission" (Sir's explicit boundary).
 */
export function isActiveCancerCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    const active =
      /\bchemo(therapy)?\b/.test(lc) ||
      /\bradiotherapy\b|\bradiation\s+therapy\b/.test(lc) ||
      /\bactive\s+cancer\b|\bcancer\s+treatment\b/.test(lc) ||
      /\bunder(going)?\s+(chemo|chemotherapy|radiation|radiotherapy)\b/.test(lc) ||
      /\bon\s+chemo\b/.test(lc) ||
      /\boncolog/.test(lc) ||
      /\bmalignancy\b|\bmetastatic\b|\bmetastasis\b/.test(lc);
    const native =
      raw.includes('कीमोथेरेपी') || raw.includes('कीमो') || raw.includes('कैंसर का इलाज') ||
      raw.includes('కీమోథెరపీ') || raw.includes('కీమో') || raw.includes('క్యాన్సర్ చికిత్స') ||
      raw.includes('ಕೀಮೋಥೆರಪಿ') || raw.includes('ಕೀಮೋ') || raw.includes('ಕ್ಯಾನ್ಸರ್ ಚಿಕಿತ್ಸೆ');
    return active || native;
  });
}

/**
 * TRANSPLANT / immunosuppression → hold (graft drugs + raw-food infection risk).
 * Multilingual companion to the English-only detectsTransplant in patientGuard.ts.
 */
export function isTransplantCondition(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    const t =
      /\btransplant\b|\btransplantation\b/.test(lc) ||
      /\bimmunosuppress(ant|ants|ion|ed)?\b/.test(lc) ||
      /\btacrolimus\b|\bcyclosporine\b|\bciclosporin\b|\bmycophenolate\b|\bsirolimus\b|\bazathioprine\b/.test(lc);
    const native =
      raw.includes('प्रत्यारोपण') || raw.includes('प्रतिरोपण') || raw.includes('ट्रांसप्लांट') ||
      raw.includes('అవయవ మార్పిడి') ||
      raw.includes('ಅಂಗಾಂಗ ಕಸಿ');
    return t || native;
  });
}

/**
 * SEVERE insulin resistance (declared in text) → hold.
 * HOLD: "severe / marked / extreme / very high / profound insulin resistance".
 * STAYS: plain "insulin resistance" (handled by the normal IR/PCOS pathway).
 * (HOMA-IR ≥ 8 / fasting insulin ≥ 25 are checked numerically in patientGuard.ts.)
 */
export function isSevereInsulinResistanceText(
  conditions?: string[] | string | null,
): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    const severe =
      /\b(severe|marked|extreme|very\s+high|profound)\s+insulin\s+resistance\b/.test(lc) ||
      /\binsulin\s+resistance\b[ ,(-]{0,3}(severe|marked|extreme)\b/.test(lc);
    const native =
      raw.includes('गंभीर इंसुलिन प्रतिरोध') || raw.includes('अत्यधिक इंसुलिन प्रतिरोध') ||
      raw.includes('తీవ్రమైన ఇన్సులిన్ నిరోధకత') ||
      raw.includes('ತೀವ್ರ ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ');
    return severe || native;
  });
}
