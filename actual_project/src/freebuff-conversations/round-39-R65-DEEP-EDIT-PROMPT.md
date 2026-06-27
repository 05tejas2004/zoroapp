# 🔬 CODEBUFF ROUND 39 — R65 DEEP EDIT: ALL R39 FINDINGS

> **Mission:** Implement every Round 39 audit finding in one pass. TS 0 required. Build must pass. NO shortcuts.
>
> Audit score: 165/200 (R39 audited) → projected 185/200 after R65 → 195/200 target.
> R39 surfaced 6+ NEW findings R64 missed plus partial fixes that need completion.
>
> **App:** Zoro NutriDiet — Heal From The Root by Dr. Srinivas Patel Punyala (9993339383, Davanagere).
> **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · PWA · Web Crypto AES-GCM 256.
> **Mandate:** Light v1 — ZERO AI / ZERO API / ZERO cloud (OpenFoodFacts barcode only).
>
> **Anti-drift:** NEVER add "Mediterranean", "omega-3 benefit", "anti-inflammatory", "low-fat", "limit ghee", "keto", "paleo". NEVER add tofu/soy/edamame/sprouts. NEVER break TS types. NEVER add network calls.

---

## LOCKED RULES (never break)
- ONLY excess CARBOHYDRATE causes disease. Sat fat/eggs/ghee/coconut oil/butter/paneer/A2 milk = THERAPEUTIC.
- Emergency phone 9993339383 must remain in ALL safety overlays.
- All patient data local-only (no network, no analytics).
- HFTR is Dr. Srinivas's OWN formula — NEVER brand as keto/paleo/AIP/carnivore.

## tsconfig NOTE
`"types": ["node"]` — `@types/react` is NOT installed. ErrorBoundary uses `declare readonly props` + `declare setState` hacks. DO NOT add "react" to types array.

═══════════════════════════════════════════════════════════════════════════════
ALL R39 FINDINGS — Implement each exactly as specified
═══════════════════════════════════════════════════════════════════════════════

────────────────────────────────────────────────────────────────────────────
CRITICAL R65-C1 — Remove TOFU from indianFoodDatabase.ts (Light v1 violation)
────────────────────────────────────────────────────────────────────────────

**File:** `data/indianFoodDatabase.ts` lines 185-192

**Problem:** R39 audit caught a Light v1 / Sir's locked-rule violation that has been in the codebase since inception. Tofu is a banned ingredient (phytoestrogen). It is in the food database with aliases "tofu" and "soya paneer". If the meal logger autocomplete or scoring engine references this DB by id, patients can log tofu meals → contradicts foodRules → broken trust.

**Current entry (lines 185-192):**
```typescript
{
  id: 'tofu', aliases: ['tofu', 'soya paneer'],
  name: { en: 'Tofu', hi: 'Tofu' },
  category: 'protein',
  servingSize: { en: '100g', hi: '100g' },
  calories: 144, protein: 17, carbs: 3, fats: 9,
  bookAligned: true, diabeticFriendly: true,
},
```

**Fix Part 1:** DELETE the entire tofu entry (8 lines) from indianFoodDatabase.ts. Including the trailing comma after the closing brace.

**Fix Part 2:** Run `grep -rn "'tofu'\|\"tofu\"\|soya paneer" --include="*.ts" --include="*.tsx"` to find any other reference (recipes, scoring, autocomplete). Report what you find. Delete or replace each occurrence:
- In recipeLibrary.ts → if any recipe uses tofu, REMOVE the entire recipe
- In autocomplete registries → remove the id reference
- In scoring engines → ensure no fallback to id='tofu' exists

**Fix Part 3:** Verify after removal: `grep -rn "tofu\|soya paneer" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist` should return 0 matches in active code (matches in comments documenting the removal are acceptable).

────────────────────────────────────────────────────────────────────────────
CRITICAL R65-C2 — ADOLESCENT_SUPERVISION body multilingual (Hindi/Telugu/Kannada)
────────────────────────────────────────────────────────────────────────────

**File:** `utils/patientGuard.ts` line ~331

**Problem:** R64 C2 added the adolescent guard but the body, reasons, and nextSteps are English-only. A Hindi/Telugu/Kannada caregiver entering their 14-year-old's data sees critical safety information in English they cannot read.

**Current code (line ~331-349):**
```typescript
if (age !== undefined && age >= 12 && age < 17) {
  return {
    canGenerate: false,
    severity: 'warning',
    title: 'Parental / Physician Supervision Required (Age 12-16)',
    body: 'The Heal From The Root protocol is designed for adults age 18 and above...',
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
    overrideAvailable: true,
    ruleId: 'ADOLESCENT_SUPERVISION',
  };
}
```

**Fix:** Add language parameter support. The function signature should accept a language hint (or read from localStorage `zoro_language`). Then localize title/body/reasons/nextSteps.

Strategy: read language from `localStorage.getItem('zoro_language')` at the top of `evaluatePatientGuard()` if not already done. Build a localized strings object keyed by language code.

Replace the adolescent block:

```typescript
if (age !== undefined && age >= 12 && age < 17) {
  // Read user's selected language for localized guard body
  let lang = 'en';
  try {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('zoro_language') : null;
    if (stored && ['en', 'hi', 'te', 'kn'].includes(stored)) lang = stored;
  } catch { /* SSR safe */ }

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
```

────────────────────────────────────────────────────────────────────────────
CRITICAL R65-C3 — Adrenal crisis warning multilingual translation
────────────────────────────────────────────────────────────────────────────

**File:** `utils/mealMedInteractions.ts` line ~204

**Problem:** The adrenal crisis taper warning (added in R64 M4) is English-only. Safety-critical instruction "NEVER stop steroid suddenly... 10% reduction every 1-2 weeks" must be readable by Hindi/Telugu/Kannada-speaking patients/caregivers.

**Fix:** Modify `getMedicationWarnings()` to accept a `language` parameter (or read from localStorage). Build a localized adrenalTaperWarning string:

```typescript
function getAdrenalTaperWarning(language: 'en' | 'hi' | 'te' | 'kn' = 'en'): string {
  const warnings: Record<string, string> = {
    en: ' IMPORTANT: Never stop or reduce steroid doses suddenly without your doctor\'s guidance — abrupt withdrawal can trigger adrenal crisis (severe weakness, vomiting, collapse). Always taper as prescribed.\n\n⚠️ Adrenal crisis: NEVER stop steroid suddenly. Your physician must taper the dose gradually (typically 10% reduction every 1-2 weeks). Sudden discontinuation can cause adrenal crisis (severe weakness, low blood pressure, vomiting, loss of consciousness).',
    hi: ' महत्वपूर्ण: डॉक्टर की सलाह के बिना steroid की खुराक अचानक बंद न करें — अचानक बंद करने से adrenal crisis हो सकता है (गंभीर कमज़ोरी, उल्टी, बेहोशी)। हमेशा निर्धारित अनुसार धीरे-धीरे कम करें।\n\n⚠️ Adrenal crisis: Steroid कभी भी अचानक बंद नहीं करें। आपके डॉक्टर को धीरे-धीरे कम करना होगा (आमतौर पर 1-2 हफ्ते में 10% कमी)। अचानक बंद करने से adrenal crisis हो सकता है (गंभीर कमज़ोरी, low BP, उल्टी, बेहोशी)।',
    te: ' ముఖ్యమైనది: డాక్టర్ సలహా లేకుండా steroid మోతాదు అకస్మాత్తుగా ఆపవద్దు — హఠాత్తుగా ఆపడం వలన adrenal crisis (తీవ్రమైన బలహీనత, వాంతులు, స్పృహ తప్పడం) జరగవచ్చు. ఎల్లప్పుడూ సూచించిన విధంగా తగ్గించండి.\n\n⚠️ Adrenal crisis: Steroid ఎప్పుడూ హఠాత్తుగా ఆపవద్దు. మీ వైద్యుడు మోతాదును క్రమంగా తగ్గించాలి (సాధారణంగా 1-2 వారాలకు 10% తగ్గింపు). హఠాత్తుగా ఆపడం వలన adrenal crisis (తీవ్రమైన బలహీనత, తక్కువ BP, వాంతులు, స్పృహ తప్పడం) జరగవచ్చు.',
    kn: ' ಮುಖ್ಯ: ವೈದ್ಯರ ಸಲಹೆಯಿಲ್ಲದೆ steroid ಪ್ರಮಾಣವನ್ನು ಏಕಾಏಕಿ ನಿಲ್ಲಿಸಬೇಡಿ — ಏಕಾಏಕಿ ನಿಲ್ಲಿಸುವುದರಿಂದ adrenal crisis (ತೀವ್ರ ದೌರ್ಬಲ್ಯ, ವಾಂತಿ, ಪ್ರಜ್ಞಾಹೀನತೆ) ಉಂಟಾಗಬಹುದು. ಯಾವಾಗಲೂ ಸೂಚಿಸಿದಂತೆ ಕ್ರಮೇಣ ಕಡಿಮೆ ಮಾಡಿ.\n\n⚠️ Adrenal crisis: Steroid ಎಂದಿಗೂ ಏಕಾಏಕಿ ನಿಲ್ಲಿಸಬೇಡಿ. ನಿಮ್ಮ ವೈದ್ಯರು ಕ್ರಮೇಣ ಪ್ರಮಾಣವನ್ನು ಕಡಿಮೆ ಮಾಡಬೇಕು (ಸಾಮಾನ್ಯವಾಗಿ 1-2 ವಾರಗಳಿಗೆ 10% ಕಡಿತ). ಏಕಾಏಕಿ ನಿಲ್ಲಿಸುವುದರಿಂದ adrenal crisis (ತೀವ್ರ ದೌರ್ಬಲ್ಯ, ಕಡಿಮೆ BP, ವಾಂತಿ, ಪ್ರಜ್ಞಾಹೀನತೆ) ಉಂಟಾಗಬಹುದು.',
  };
  return warnings[language] ?? warnings.en;
}
```

Then replace the hardcoded `taperWarning` constant with `getAdrenalTaperWarning(lang)` where `lang` is read from `localStorage.getItem('zoro_language')` or passed as parameter.

────────────────────────────────────────────────────────────────────────────
CRITICAL R65-C4 — Hindi/Telugu/Kannada medication name detectors
────────────────────────────────────────────────────────────────────────────

**File:** `utils/healthConditions.ts` — `hasInsulin`, `hasSulfonylurea`, `hasMetformin`

**Problem:** Hindi/Telugu/Kannada caregivers type medication names in native script: "इंसुलिन" (insulin in Hindi), "ఇంసులిన్" (insulin in Telugu), "ಇನ್ಸುಲಿನ್" (insulin in Kannada). Current English-only regex misses these → drug interaction warnings silently fail.

**Fix Part 1:** Modify `hasInsulin` (~line 204):
```typescript
export function hasInsulin(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\binsulin\b(?!\s+resistance)|\blantus\w*|\bhumalog\w*|\bnovomix\w*|\bryzodeg\w*|\btresiba\w*|\bbasaglar\w*|\bwosulin\w*|\binsugen\w*|\bhuminsulin\w*|\bactrapid\w*|\binsulatard\w*|\bnovorapid\w*|\blevemir\w*|\bapidra\w*|\bmixtard\w*/i.test(lc) ||
         // Hindi/Telugu/Kannada insulin keywords
         raw.includes('इंसुलिन') || raw.includes('इन्सुलिन') ||
         raw.includes('ఇంసులిన్') || raw.includes('ఇన్సులిన్') ||
         raw.includes('ಇನ್ಸುಲಿನ್') || raw.includes('ಇನ್ಸುಲಿನ');
}
```

**Fix Part 2:** Modify `hasSulfonylurea` (~line 188):
```typescript
export function hasSulfonylurea(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\b(glipizide|glimepiride|gliclazide|glibenclamide|glyburide|amaryl|diamicron|daonil|glynase|glyfix|glycomet[-\s]?g\b)/.test(lc) ||
         // Hindi/Telugu/Kannada — Amaryl phonetic transliteration
         raw.includes('अमारिल') || raw.includes('अमरिल') ||
         raw.includes('అమరిల్') || raw.includes('అమరిళ్') ||
         raw.includes('ಅಮರಿಲ್') || raw.includes('ಅಮರಿಳ್');
}
```

**Fix Part 3:** Modify `hasMetformin` (~line 216):
```typescript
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
```

**Fix Part 4:** Repeat for `hasWarfarin`, `hasStatin`, `hasACEorARB`, `hasBetaBlocker`, `hasNSAIDs`, `hasLithium`, `hasMethotrexate`, `hasPotassiumRetainingDrug`, `hasSteroidRegimen`. For each, add native script transliterations for the top 3 Indian brand names.

────────────────────────────────────────────────────────────────────────────
HIGH R65-H1 — isLactatingCondition multilingual
────────────────────────────────────────────────────────────────────────────

**File:** `utils/healthConditions.ts` line ~100-110

**Current:**
```typescript
export function isLactatingCondition(conditions?: string[] | string | null): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    return lc.includes('lactat') || lc.includes('breastfeed') ||
           lc.includes('nursing') || lc.includes('postpartum');
  });
}
```

**Fix:**
```typescript
export function isLactatingCondition(conditions?: string[] | string | null): boolean {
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
```

────────────────────────────────────────────────────────────────────────────
HIGH R65-H2 — isPostBariatricCondition multilingual
────────────────────────────────────────────────────────────────────────────

**File:** `utils/healthConditions.ts` line ~112-135

**Fix:** Add raw script checks after existing English check chain (inside the .some callback):

```typescript
return lc.includes('bariatric') || lc.includes('sleeve') ||
       lc.includes('gastric bypass') || /* ...existing 17 checks... */ ||
       lc.includes('vsg') ||
       // Hindi
       raw.includes('बैरिएट्रिक') || raw.includes('बेरिएट्रिक') ||
       raw.includes('गैस्ट्रिक बायपास') || raw.includes('स्लीव') ||
       // Telugu
       raw.includes('బారియాట్రిక్') || raw.includes('గ్యాస్ట్రిక్ బైపాస్') ||
       // Kannada
       raw.includes('ಬ್ಯಾರಿಯಾಟ್ರಿಕ್') || raw.includes('ಗ್ಯಾಸ್ಟ್ರಿಕ್ ಬೈಪಾಸ್');
```

────────────────────────────────────────────────────────────────────────────
HIGH R65-H3 — Other is*Condition helpers: add multilingual
────────────────────────────────────────────────────────────────────────────

**Audit task:** Search `utils/healthConditions.ts` for ALL `export function is*Condition`. For each that doesn't yet have Hindi/Telugu/Kannada, add native script keywords:

| Helper | Add to .some callback |
|--------|----------------------|
| isThyroidCondition (if exists) | 'थायराइड', 'थाइराइड', 'థైరాయిడ్', 'ಥೈರಾಯ್ಡ್', plus 'hypothyroid' / 'hyperthyroid' / 'TSH abnormal' English |
| isObesityCondition (if exists) | 'मोटापा', 'अधिक वजन', 'ఊబకాయం', 'ఎక్కువ బరువు', 'ಬೊಜ್ಜು', 'ಹೆಚ್ಚಿನ ತೂಕ' |
| isKidneyCondition (if exists, or create) | 'गुर्दा', 'किडनी', 'मूत्रपिंड', 'मूत्र पिंड', 'మూత్రపిండ', 'కిడ్నీ', 'ಮೂತ್ರಪಿಂಡ', 'ಕಿಡ್ನಿ' |
| isInsulinResistanceCondition (if exists) | 'इंसुलिन प्रतिरोध', 'ఇన్సులిన్ ప్రతిఘటన', 'ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ' |
| isHyperlipidemiaCondition (if exists) | 'कोलेस्ट्रॉल', 'ट्राइग्लिसराइड', 'కొలెస్ట్రాల్', 'ಕೊಲೆಸ್ಟ್ರಾಲ್' |

If a helper doesn't yet exist for one of these conditions, CREATE it with the English + multilingual keywords.

────────────────────────────────────────────────────────────────────────────
HIGH R65-H4 — Hardcoded phone numbers replaced with CLINIC_CONFIG
────────────────────────────────────────────────────────────────────────────

**Audit task:** Run this grep:
```bash
grep -rn "9993339383\|9642965723" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
```

For EACH match that is NOT in:
- `data/clinicConfig.ts` (DEFAULT_PHONES — the source of truth)
- `.env.example` (template)
- Code comments documenting the number

Replace the hardcoded string with `CLINIC_CONFIG.phoneNumbers[0]` (primary) or `CLINIC_CONFIG.phoneNumbers[1]` (alt) or a `getPhonesDisplayString()` helper. Add the necessary import: `import { CLINIC_CONFIG } from '../data/clinicConfig';`.

**Exceptions to NOT replace (functional necessity):**
- `public/sw.js` — service worker cannot access module imports at runtime; hardcoded number stays (F7.1 deferred to build-time injection)
- `public/sample-diet-plan.html` and `public/basic-diet-chart.html` — static templates outside the React bundle

────────────────────────────────────────────────────────────────────────────
HIGH R65-H5 — GuardBlockOverlay override checkboxes for warning severity
────────────────────────────────────────────────────────────────────────────

**File:** `components/GuardBlockOverlay.tsx`

**Audit task:** Read the component. Find the override-section rendering condition.

**Expected:** When `guard.severity === 'warning'` AND `guard.overrideAvailable === true`, render 2 checkboxes + "Continue with supervision" button that's disabled until both checked.

**Verify:**
1. The condition for rendering the override section
2. Both checkboxes have proper aria-label
3. The "Continue" button calls an `onOverride()` prop
4. The button is `disabled` until both checkboxes are checked (via state)

**If the override section does NOT exist for warning + overrideAvailable, IMPLEMENT IT:**

```tsx
{guard.severity === 'warning' && guard.overrideAvailable && (
  <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
    <h3 className="text-sm font-semibold text-amber-900 mb-2">
      {language === 'hi' ? 'पुष्टि (दोनों चेक करें)' :
       language === 'te' ? 'ధృవీకరణ (రెండూ చెక్ చేయండి)' :
       language === 'kn' ? 'ದೃಢೀಕರಣ (ಎರಡನ್ನೂ ಪರಿಶೀಲಿಸಿ)' :
       'Confirmation (check both)'}
    </h3>
    <label className="flex items-start gap-2 mb-2">
      <input
        type="checkbox"
        checked={checkbox1}
        onChange={(e) => setCheckbox1(e.target.checked)}
        aria-label="I am the parent or legal guardian"
        className="mt-1"
      />
      <span className="text-sm text-slate-700">
        {language === 'hi' ? 'मैं माता-पिता / अभिभावक हूँ।' :
         language === 'te' ? 'నేను తల్లిదండ్రులు / సంరక్షకుడిని.' :
         language === 'kn' ? 'ನಾನು ತಾಯಿತಂದೆ / ಪೋಷಕ.' :
         'I am the parent or legal guardian.'}
      </span>
    </label>
    <label className="flex items-start gap-2 mb-3">
      <input
        type="checkbox"
        checked={checkbox2}
        onChange={(e) => setCheckbox2(e.target.checked)}
        aria-label="I confirm physician supervision is in place"
        className="mt-1"
      />
      <span className="text-sm text-slate-700">
        {language === 'hi' ? 'मैं पुष्टि करता/करती हूँ कि चिकित्सक की निगरानी है।' :
         language === 'te' ? 'వైద్యుని పర్యవేక్షణ ఉందని నేను ధృవీకరిస్తున్నాను.' :
         language === 'kn' ? 'ವೈದ್ಯರ ಮೇಲ್ವಿಚಾರಣೆ ಇದೆ ಎಂದು ನಾನು ದೃಢೀಕರಿಸುತ್ತೇನೆ.' :
         'I confirm physician supervision is in place.'}
      </span>
    </label>
    <button
      type="button"
      onClick={onOverride}
      disabled={!checkbox1 || !checkbox2}
      className="w-full px-4 py-2 bg-amber-600 text-white rounded-md font-semibold disabled:bg-slate-300 disabled:cursor-not-allowed min-h-[44px]"
      aria-label="Continue with physician supervision"
    >
      {language === 'hi' ? 'चिकित्सकीय निगरानी में आगे बढ़ें' :
       language === 'te' ? 'వైద్య పర్యవేక్షణతో కొనసాగండి' :
       language === 'kn' ? 'ವೈದ್ಯಕೀಯ ಮೇಲ್ವಿಚಾರಣೆಯೊಂದಿಗೆ ಮುಂದುವರಿಯಿರಿ' :
       'Continue with supervision'}
    </button>
  </div>
)}
```

Add `useState` for `checkbox1` and `checkbox2`. Add `onOverride: () => void` prop to GuardBlockOverlayProps interface.

**In App.tsx**, wire the `onOverride` callback:
```typescript
const handleGuardOverride = () => {
  if (guardResult?.ruleId) {
    localStorage.setItem(`zoro:guardOverride:${guardResult.ruleId}`, 'true');
  }
  setShowGuardOverlay(false);
  // Retry plan generation
  generatePlan();
};

<GuardBlockOverlay
  guard={guardResult}
  language={language}
  onClose={() => setShowGuardOverlay(false)}
  onOverride={handleGuardOverride}
/>
```

In `evaluatePatientGuard()`, before returning ADOLESCENT_SUPERVISION, check the override flag:
```typescript
try {
  const overrideFlag = typeof localStorage !== 'undefined' ?
    localStorage.getItem('zoro:guardOverride:ADOLESCENT_SUPERVISION') : null;
  if (overrideFlag === 'true') {
    // Override has been granted; skip this guard
    // Continue to next checks
  } else {
    return { /* the guard result */ };
  }
} catch { /* SSR safe — fall through to return guard */ }
```

────────────────────────────────────────────────────────────────────────────
HIGH R65-H6 — PDF 404 fragile check robustness
────────────────────────────────────────────────────────────────────────────

**File:** `components/LandingPage.tsx`

**Problem:** `CLINIC_CONFIG.bookUrl === '/heal-from-the-root.pdf'` exact match is fragile. If deployer sets `VITE_BOOK_URL=/different-path.pdf`, the amber note hides but PDF may still not exist.

**Fix:** Change the check to detect ANY same-origin path (starts with `/` but not `//`):
```tsx
{!CLINIC_CONFIG.bookUrl.startsWith('http') && CLINIC_CONFIG.bookUrl.endsWith('.pdf') && (
  <p className="mt-1 text-[10px] text-amber-600 font-medium">
    {t.bookCtaPdfPending ?? 'Book PDF coming soon — check back shortly.'}
  </p>
)}
```

Better: do a HEAD probe on mount to verify the PDF exists:
```typescript
const [pdfExists, setPdfExists] = useState<boolean | null>(null);

useEffect(() => {
  // Only probe same-origin URLs (skip CDN URLs)
  if (CLINIC_CONFIG.bookUrl.startsWith('http')) {
    setPdfExists(true); // assume CDN URLs work
    return;
  }
  fetch(CLINIC_CONFIG.bookUrl, { method: 'HEAD' })
    .then(res => setPdfExists(res.ok))
    .catch(() => setPdfExists(false));
}, []);

{pdfExists === false && (
  <p className="mt-1 text-[10px] text-amber-600 font-medium">
    {t.bookCtaPdfPending ?? 'Book PDF coming soon — check back shortly.'}
  </p>
)}
```

NOTE: Same-origin HEAD fetch is allowed under Light v1 (it's not AI/API/cloud — it's same-origin file existence check).

────────────────────────────────────────────────────────────────────────────
MEDIUM R65-M1 — Add CSP meta tag to index.html
────────────────────────────────────────────────────────────────────────────

**File:** `index.html`

**Fix:** Add a CSP meta tag in the `<head>` section:

```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://world.openfoodfacts.org; worker-src 'self' blob:; manifest-src 'self';">
```

Notes:
- `'unsafe-inline'` for style-src is required by Tailwind 4 inline styles
- `connect-src 'self' https://world.openfoodfacts.org` allows ONLY the OpenFoodFacts barcode endpoint
- `worker-src 'self' blob:` allows the labParser web worker
- `img-src 'self' data: blob:` allows base64 + blob images (used by some image upload paths)

Also add X-Frame-Options + Referrer-Policy:
```html
<meta http-equiv="X-Frame-Options" content="DENY">
<meta name="referrer" content="strict-origin-when-cross-origin">
```

────────────────────────────────────────────────────────────────────────────
MEDIUM R65-M2 — Skip-to-content link
────────────────────────────────────────────────────────────────────────────

**File:** `App.tsx` (or wherever the app root layout is rendered)

**Fix:** Add a sr-only skip link at the top of the app render output:
```tsx
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-emerald-600 focus:text-white focus:rounded-md focus:font-semibold"
>
  Skip to main content
</a>
```

Then ensure the main app content has `id="main-content"`:
```tsx
<main id="main-content" tabIndex={-1}>
  {/* Existing app content */}
</main>
```

This is WCAG 2.4.1 Bypass Blocks compliance.

────────────────────────────────────────────────────────────────────────────
MEDIUM R65-M3 — Aria-label audit on icon-only buttons
────────────────────────────────────────────────────────────────────────────

**Audit task:** Search the codebase for icon-only `<button>` elements (have lucide icon child but no text):
```bash
grep -rn "<button" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist -A 3 | grep -B 1 -A 2 "lucide\|<[A-Z][a-zA-Z]*Icon\|className.*icon"
```

For each button found, verify:
- It has `aria-label="..."` describing the action
- If no aria-label, add one

Common offenders to check: Header (avatar button, bell button), BottomTabBar (tab buttons), Dashboard (close X buttons), ChipMealLogger (add chip buttons).

────────────────────────────────────────────────────────────────────────────
MEDIUM R65-M4 — ShareProfileButton truncation marker localization
────────────────────────────────────────────────────────────────────────────

**File:** `components/ShareProfileButton.tsx`

**Problem:** R64 H2 added 1500-char cap with truncation marker "[Full plan in app]" — hardcoded English.

**Fix:** Add localized truncation markers in the existing `statusMessages` constant or add a new constant:
```typescript
const truncationMarkers: Record<string, string> = {
  en: '\n...\n[Full plan in app]',
  hi: '\n...\n[पूरा प्लान app में]',
  kn: '\n...\n[ಪೂರ್ಣ ಯೋಜನೆ ಆಪ್‌ನಲ್ಲಿ]',
  te: '\n...\n[పూర్తి ప్రణాళిక యాప్‌లో]',
};
const marker = truncationMarkers[language ?? 'en'] ?? truncationMarkers.en;

// Inside buildShareText:
if (fullText.length > MAX_SHARE_CHARS) {
  const truncated = fullText.slice(0, MAX_SHARE_CHARS);
  const lastNewline = truncated.lastIndexOf('\n');
  return (lastNewline > 0 ? truncated.slice(0, lastNewline) : truncated) + marker;
}
```

────────────────────────────────────────────────────────────────────────────
MEDIUM R65-M5 — Restore "medium-severity inhaled" steroid note for Asmanex
────────────────────────────────────────────────────────────────────────────

**File:** `utils/mealMedInteractions.ts`

**Problem:** R64 C5 removed mometasone from `hasSteroidRegimen()`. Asmanex Twisthaler (inhaled mometasone for asthma) users now get ZERO steroid warning because the caller pattern `if (hasSteroidRegimen && hasInhaledSteroidOnly)` is false.

**Fix:** Restructure the warning logic to fire the medium-severity inhaled note when `hasInhaledSteroidOnly` is true REGARDLESS of `hasSteroidRegimen`:

In `getMedicationWarnings()`, find the steroid-warning block. Change the gating from:
```typescript
if (hasSteroidRegimen(medications) && !hasInhaledSteroidOnly(medications)) {
  // CRITICAL warning
}
// Currently: no medium note for inhaled-only when hasSteroidRegimen is false
```

To:
```typescript
const isSystemicSteroid = hasSteroidRegimen(medications) && !hasInhaledSteroidOnly(medications);
const isInhaledSteroid = hasInhaledSteroidOnly(medications);

if (isSystemicSteroid) {
  // CRITICAL warning — diet window modification, adrenal crisis taper, etc.
}
if (isInhaledSteroid) {
  // MEDIUM note — gentle reminder: "You are on an inhaled corticosteroid. At standard doses, this has minimal systemic effect on blood glucose. If you are on a high-dose inhaler (>800 mcg/day budesonide equivalent), monitor glucose post-dose."
  warnings.push({
    severity: 'medium',
    title: 'Inhaled corticosteroid noted',
    body: 'You are on an inhaled corticosteroid (Pulmicort / Foracort / Budecort / Asmanex / Flixotide / etc.). At standard therapeutic doses, this has minimal systemic effect on blood glucose. If you are on a high-dose inhaler (>800 mcg/day budesonide equivalent), monitor glucose post-dose and consult your physician.',
  });
}
```

────────────────────────────────────────────────────────────────────────────
LOW R65-L1 — Vitest test scaffolding
────────────────────────────────────────────────────────────────────────────

**File:** New `vitest.config.ts` + sample test files

**Fix:** Add Vitest config:
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['./tests/**/*.test.ts', './tests/**/*.test.tsx'],
  },
});
```

Add to package.json scripts:
```json
"test": "vitest",
"test:run": "vitest run",
"test:ui": "vitest --ui"
```

Add sample test for the multilingual condition helpers in `tests/healthConditions.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import {
  isDiabeticCondition,
  isPCOSCondition,
  isMASLDCondition,
  isCardiacCondition,
  isLactatingCondition,
  isPostBariatricCondition,
} from '../utils/healthConditions';

describe('isDiabeticCondition multilingual', () => {
  it('detects English', () => {
    expect(isDiabeticCondition('Type 2 diabetes')).toBe(true);
  });
  it('detects Hindi', () => {
    expect(isDiabeticCondition('मधुमेह')).toBe(true);
  });
  it('detects Telugu', () => {
    expect(isDiabeticCondition('మధుమేహం')).toBe(true);
  });
  it('detects Kannada', () => {
    expect(isDiabeticCondition('ಮಧುಮೇಹ')).toBe(true);
  });
  it('rejects unrelated', () => {
    expect(isDiabeticCondition('headache')).toBe(false);
  });
});

// ... similar tests for other helpers
```

────────────────────────────────────────────────────────────────────────────
LOW R65-L2 — Lighthouse audit (just run + report)
────────────────────────────────────────────────────────────────────────────

After all other fixes, run:
```bash
npm run build
npx serve dist  # or npx http-server dist
# Open Chrome DevTools → Lighthouse → Mobile + 3G/Slow 4G → Run
```

Report:
- LCP (target < 2.5s)
- CLS (target < 0.1)
- TBT (target < 200ms)
- INP (target < 200ms)
- Performance score
- Accessibility score (target ≥ 95)
- Best Practices score
- SEO score

════════════════════════════════════════════════════════════════════════════
VERIFICATION CHECKLIST (run after all fixes)
════════════════════════════════════════════════════════════════════════════

```bash
# TS check
npx tsc --noEmit
# Expected: 0 errors

# Build
npm run build
# Expected: build passes

# Tofu cleanup verification
grep -rn "tofu\|soya paneer" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
# Expected: 0 matches in active code (only in comments documenting removal)

# Multilingual condition coverage
grep -A 18 "export function isLactating" utils/healthConditions.ts
grep -A 18 "export function isPostBariatric" utils/healthConditions.ts
# Both should now include स्तनपान, తల్లి, ಹಾಲು + comparable script keywords

# Multilingual medication coverage
grep -A 8 "export function hasInsulin" utils/healthConditions.ts
# Should include इंसुलिन, ఇంసులిన్, ಇನ್ಸುಲಿನ್

# Phone hardcoding
grep -rn "9993339383\|9642965723" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist | wc -l
# Expected: 0 in components/ — only in clinicConfig.ts, sw.js, .env.example

# CSP header in index.html
grep -n "Content-Security-Policy" index.html
# Expected: 1 match in <head>

# Skip-to-content link
grep -rn "Skip to main content\|skip-to-content" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
# Expected: 1 match in App.tsx (or root layout)

# ADOLESCENT_SUPERVISION multilingual
grep -A 60 "ADOLESCENT_SUPERVISION'" utils/patientGuard.ts
# Should include hi/te/kn body strings
```

════════════════════════════════════════════════════════════════════════════
FILES TO BE MODIFIED (final list)
════════════════════════════════════════════════════════════════════════════

1.  data/indianFoodDatabase.ts          — C1 (delete tofu)
2.  utils/patientGuard.ts               — C2 (multilingual ADOLESCENT body + H5 override flag)
3.  utils/mealMedInteractions.ts        — C3 (adrenal multilingual) + M5 (inhaled note)
4.  utils/healthConditions.ts           — C4 (Hindi/Telugu/Kannada med detectors) + H1/H2/H3 (is*Condition multilingual)
5.  components/GuardBlockOverlay.tsx    — H5 (override checkboxes + button + state)
6.  App.tsx                             — H5 (override handler) + M2 (skip-to-content + main id)
7.  components/LandingPage.tsx          — H6 (HEAD probe for PDF existence)
8.  index.html                          — M1 (CSP + X-Frame-Options + Referrer-Policy)
9.  components/ShareProfileButton.tsx   — M4 (truncation marker localization)
10. vitest.config.ts (NEW)              — L1
11. tests/healthConditions.test.ts (NEW) — L1
12. tests/setup.ts (NEW)                — L1
13. package.json                        — L1 (test scripts)

PLUS any files matched by R65-H4 hardcoded phone scan (potentially several components).

════════════════════════════════════════════════════════════════════════════
EXECUTION ORDER
════════════════════════════════════════════════════════════════════════════

1. C1 (tofu delete) — simplest, do first
2. C2 (ADOLESCENT multilingual) — straightforward translation
3. C3 (adrenal crisis multilingual)
4. C4 (medication detectors multilingual)
5. H1, H2, H3 (is*Condition multilingual)
6. H4 (phone hardcoding sweep)
7. H5 (GuardBlockOverlay override path — needs careful state wiring)
8. H6 (PDF HEAD probe)
9. M1 (CSP header in index.html)
10. M2 (skip-to-content link)
11. M3 (aria-label audit on icon buttons)
12. M4 (truncation marker localization)
13. M5 (inhaled steroid medium note)
14. L1 (Vitest scaffolding)
15. L2 (Lighthouse audit)

After each step: verify TS 0 + relevant grep.
After ALL steps: full TS check + npm run build + verification grep list.

════════════════════════════════════════════════════════════════════════════
SUCCESS CRITERIA
════════════════════════════════════════════════════════════════════════════

- All R39 findings closed
- TS 0 errors
- Build passes < 12s
- Multilingual coverage: all is*Condition helpers + ADOLESCENT body + adrenal warning + share truncation marker all in 4 languages
- Phone numbers centralized through CLINIC_CONFIG (except sw.js)
- CSP + X-Frame-Options + Skip-to-content shipped
- GuardBlockOverlay override path works end-to-end for ADOLESCENT_SUPERVISION
- Score: projected 178 → 195/200 (+17)

END OF PROMPT — IMPLEMENT ALL R39 FINDINGS, RUN VERIFICATION, REPORT BACK
