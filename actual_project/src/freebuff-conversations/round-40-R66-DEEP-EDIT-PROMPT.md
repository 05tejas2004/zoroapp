# 🔬 CODEBUFF ROUND 40 — R66 DEEP EDIT: TOP 5 + ALL FINDINGS

> **Mission:** Implement all Round 40 audit findings. TS 0 required. Build must pass. NO shortcuts.
>
> R40 audited score: 180/200. Projected post-R66: 191+/200 (Top 5 alone = +11 points). Target: 195/200.
>
> **App:** Zoro NutriDiet — Heal From The Root by Dr. Srinivas Patel Punyala (9993339383, Davanagere).
> **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · PWA · Web Crypto AES-GCM 256.
> **Mandate:** Light v1 — ZERO AI / ZERO API / ZERO cloud (OpenFoodFacts barcode only).
>
> **Anti-drift:** NEVER add "Mediterranean", "omega-3 benefit", "anti-inflammatory", "low-fat", "limit ghee", "keto", "paleo". NEVER add tofu/soy/edamame/sprouts (R65 removed tofu — don't reintroduce). NEVER break TS types. NEVER add network calls.

---

## LOCKED RULES (never break)
- ONLY excess CARBOHYDRATE causes disease. Sat fat/eggs/ghee/coconut oil/butter/paneer/A2 milk = THERAPEUTIC.
- Emergency phone 9993339383 must remain in ALL safety overlays.
- All patient data local-only.
- HFTR is Dr. Srinivas's OWN formula — NEVER brand as keto/paleo/AIP/carnivore.

## tsconfig NOTE
`"types": ["node"]` — `@types/react` is NOT installed. ErrorBoundary uses `declare readonly props` + `declare setState` hacks. DO NOT add "react" to types array.

═══════════════════════════════════════════════════════════════════════════════
ALL R40 FINDINGS — Implement each exactly as specified
═══════════════════════════════════════════════════════════════════════════════

────────────────────────────────────────────────────────────────────────────
CRITICAL R66-F1 — Persist guard override to localStorage (App.tsx:694)
────────────────────────────────────────────────────────────────────────────

**Severity:** CRITICAL
**Effort:** 1/5
**Patient impact:** 5/5 — without persistence, parent who explicitly overrode the ADOLESCENT_SUPERVISION guard faces the same block on every plan-regeneration. Frustrating UX → patient abandons app.

**File:** `App.tsx` near line 694

**Problem:** R65 H5 added the GuardBlockOverlay override flow (checkboxes + button + onOverride prop). But the `handleGuardOverride` callback in App.tsx (if it exists) does NOT persist the override decision to localStorage. So on next plan-generation attempt, `evaluatePatientGuard()` re-fires the same guard and the parent has to override again.

**Audit task first:**
1. Read `App.tsx` around line 694 to find the current onOverride handler.
2. If a handler exists, verify it writes to localStorage.
3. If no handler exists, find where `<GuardBlockOverlay>` is rendered and add the `onOverride` prop wiring.

**Fix:**
Add (or modify) the override handler in App.tsx:

```typescript
const handleGuardOverride = () => {
  if (!guardResult?.ruleId) return;
  try {
    localStorage.setItem(`zoro:guardOverride:${guardResult.ruleId}`, 'true');
  } catch {
    // localStorage may fail (private browsing / disabled storage)
    // In that case, the override is session-only — acceptable graceful degradation
  }
  setShowGuardOverlay(false);
  // Retry plan generation
  setTimeout(() => {
    // Use setTimeout to let React batch state updates first
    if (typeof generatePlan === 'function') generatePlan();
  }, 0);
};
```

**Wire to JSX:**
```tsx
<GuardBlockOverlay
  guard={guardResult}
  language={language}
  onClose={() => setShowGuardOverlay(false)}
  onOverride={handleGuardOverride}
/>
```

**Also modify `utils/patientGuard.ts` `evaluatePatientGuard()`** to check the override flag for ADOLESCENT_SUPERVISION BEFORE returning the guard:

```typescript
// Inside evaluatePatientGuard, at the start of the ADOLESCENT_SUPERVISION block:
if (age !== undefined && age >= 12 && age < 17) {
  // R66-F1: Check if parent/physician has previously overridden this guard
  try {
    if (typeof localStorage !== 'undefined') {
      const overrideFlag = localStorage.getItem('zoro:guardOverride:ADOLESCENT_SUPERVISION');
      if (overrideFlag === 'true') {
        // Override granted in previous session — skip this guard
        // Fall through to next checks
      } else {
        return { /* the existing ADOLESCENT_SUPERVISION return object */ };
      }
    }
  } catch {
    // SSR / privacy-mode safe — return guard if localStorage inaccessible
    return { /* existing return */ };
  }
  // If we reach here, override is granted; skip this guard
} else {
  // age outside 12-16 range — skip this guard
}
```

Actually, restructure cleaner:

```typescript
if (age !== undefined && age >= 12 && age < 17) {
  // R66-F1: Check override flag
  let overrideGranted = false;
  try {
    if (typeof localStorage !== 'undefined') {
      overrideGranted = localStorage.getItem('zoro:guardOverride:ADOLESCENT_SUPERVISION') === 'true';
    }
  } catch { /* SSR safe */ }

  if (!overrideGranted) {
    return {
      /* existing ADOLESCENT_SUPERVISION guard return object with multilingual strings */
    };
  }
  // If overrideGranted, fall through to other checks
}
```

**Verification:**
1. Set up test scenario: user enters age=14, conditions="obesity".
2. First call: evaluatePatientGuard returns ADOLESCENT_SUPERVISION guard.
3. User checks 2 boxes, clicks "Continue with supervision".
4. handleGuardOverride fires → localStorage.setItem succeeds.
5. Second call to evaluatePatientGuard: reads localStorage flag → returns canGenerate=true.
6. Plan generates.
7. User closes app, reopens: no guard fires (localStorage persisted).

────────────────────────────────────────────────────────────────────────────
CRITICAL R66-F2 — Fix hasInsulin Hindi false-positive for "resistance"
────────────────────────────────────────────────────────────────────────────

**Severity:** CRITICAL
**Effort:** 1/5
**Patient impact:** 4/5 — Hindi caregiver entering "इंसुलिन resistance" (insulin resistance, a CONDITION not a medication) triggers hasInsulin() = true. This causes false hypoglycemia warnings, possibly meal-window modifications. Patient gets wrong protocol.

**File:** `utils/healthConditions.ts` `hasInsulin` function

**Problem:** R65 C4 added Hindi/Telugu/Kannada keyword detection to hasInsulin:
```typescript
raw.includes('इंसुलिन') || raw.includes('इन्सुलिन') ||
raw.includes('ఇంసులిన్') || raw.includes('ఇన్సులిన్') ||
raw.includes('ಇನ್ಸುಲಿನ್') || raw.includes('ಇನ್ಸುಲಿನ');
```

But the English regex has negative lookahead `(?!\s+resistance)` to exclude "insulin resistance" (which is a condition, not a medication). The Hindi check does NOT have an equivalent exclusion.

So if a patient enters "इंसुलिन resistance" or "इन्सुलिन प्रतिरोध" (Hindi for "insulin resistance"), hasInsulin returns true → false hypoglycemia warning fires.

**Fix:** Modify the Hindi check to exclude resistance contexts:

```typescript
export function hasInsulin(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;

  // English check with negative lookahead (existing)
  const englishMatch = /\binsulin\b(?!\s+resistance)|\blantus\w*|\bhumalog\w*|\bnovomix\w*|\bryzodeg\w*|\btresiba\w*|\bbasaglar\w*|\bwosulin\w*|\binsugen\w*|\bhuminsulin\w*|\bactrapid\w*|\binsulatard\w*|\bnovorapid\w*|\blevemir\w*|\bapidra\w*|\bmixtard\w*/i.test(lc);

  if (englishMatch) return true;

  // R66-F2: Multilingual check with resistance exclusion
  const hasIndicInsulin =
    raw.includes('इंसुलिन') || raw.includes('इन्सुलिन') ||
    raw.includes('ఇంసులిన్') || raw.includes('ఇన్సులిన్') ||
    raw.includes('ಇನ್ಸುಲಿನ್') || raw.includes('ಇನ್ಸುಲಿನ');

  if (!hasIndicInsulin) return false;

  // Exclude resistance context (Hindi: प्रतिरोध, Telugu: ప్రతిఘటన, Kannada: ಪ್ರತಿರೋಧ)
  const hasResistanceContext =
    raw.includes('प्रतिरोध') ||
    raw.includes('ప్రతిఘటన') || raw.includes('ప్రతిరోధ') ||
    raw.includes('ಪ್ರತಿರೋಧ') ||
    lc.includes('resistance');

  return !hasResistanceContext;
}
```

**Verification:**
1. `hasInsulin("इंसुलिन Lantus 20 units")` → true (Hindi insulin + brand)
2. `hasInsulin("इंसुलिन resistance")` → false (Hindi insulin + English resistance)
3. `hasInsulin("इंसुलिन प्रतिरोध")` → false (Hindi insulin + Hindi resistance)
4. `hasInsulin("ఇంసులిన్ ప్రతిఘటన")` → false (Telugu insulin + Telugu resistance)
5. `hasInsulin("ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ")` → false (Kannada insulin + Kannada resistance)
6. `hasInsulin("Wosulin 30/70 daily")` → true (existing English brand)

Add Vitest tests in `utils/healthConditions.test.ts`:
```typescript
describe('hasInsulin multilingual resistance exclusion', () => {
  it('detects Hindi insulin brand', () => {
    expect(hasInsulin('इंसुलिन Lantus 20')).toBe(true);
  });
  it('excludes Hindi insulin resistance', () => {
    expect(hasInsulin('इंसुलिन resistance')).toBe(false);
  });
  it('excludes Hindi script-only resistance', () => {
    expect(hasInsulin('इंसुलिन प्रतिरोध')).toBe(false);
  });
  it('excludes Telugu insulin resistance', () => {
    expect(hasInsulin('ఇంసులిన్ ప్రతిఘటన')).toBe(false);
  });
  it('excludes Kannada insulin resistance', () => {
    expect(hasInsulin('ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ')).toBe(false);
  });
});
```

────────────────────────────────────────────────────────────────────────────
HIGH R66-F3 — Add Hindi/Telugu/Kannada to 8 medication detectors
────────────────────────────────────────────────────────────────────────────

**Severity:** HIGH
**Effort:** 3/5
**Patient impact:** 4/5 — caregivers entering common Indian medications in native script (Wysolone written as "वायसोलोन", telmisartan as "तेलमा") get silent drug-interaction warning failures.

**File:** `utils/healthConditions.ts`

**Detectors to enhance (8 total):**
1. `hasWarfarin` — Hindi: वारफारिन, एसिट्रोम; Telugu: వార్ఫరిన్, అసిట్రోమ్; Kannada: ವಾರ್ಫರಿನ್, ಅಸಿಟ್ರೋಮ್
2. `hasStatin` — Hindi: एटोरवास्टेटिन, अटोरलिप, क्रेस्टर; Telugu: అటోర్వాస్టాటిన్, అటోర్లిప్; Kannada: ಅಟೋರ್ವಾಸ್ಟಾಟಿನ್, ಅಟೋರ್ಲಿಪ್
3. `hasACEorARB` — Hindi: टेल्मा, कार्डेस, रामिप्रिल, टेल्मिसार्टन; Telugu: టెల్మా, కార్డేస్, రామిప్రిల్; Kannada: ಟೆಲ್ಮಾ, ಕಾರ್ಡೇಸ್, ರಾಮಿಪ್ರಿಲ್
4. `hasBetaBlocker` — Hindi: मेटोप्रोलोल, टेनोरमिन, कॉनकोर, बीटाकार्ड; Telugu: మెటోప్రోలోల్, టెనోర్మిన్; Kannada: ಮೆಟೋಪ್ರೋಲೋಲ್, ಟೆನೋರ್ಮಿನ್
5. `hasNSAIDs` — Hindi: ब्रूफेन, वोवेरान, कॉम्बिफ्लाम, निमुलिड; Telugu: బ్రూఫెన్, వోవేరాన్; Kannada: ಬ್ರೂಫೆನ್, ವೋವೆರಾನ್
6. `hasLithium` — Hindi: लिथियम, लिटारेक्स; Telugu: లిథియం, లిటారెక్స్; Kannada: ಲಿಥಿಯಂ, ಲಿಟಾರೆಕ್ಸ್
7. `hasMethotrexate` — Hindi: मेथोट्रेक्सेट, फोलिट्रैक्स; Telugu: మెథోట్రెక్సేట్, ఫోలిట్రాక్స్; Kannada: ಮೆಥೋಟ್ರೆಕ್ಸೇಟ್, ಫೋಲಿಟ್ರಾಕ್ಸ್
8. `hasSteroidRegimen` — Hindi: प्रेडनिसोलोन, वायसोलोन, डेक्सोना, मेड्रोल, ओम्नाकोर्टिल; Telugu: ప్రెడ్నిసోలోన్, వైసోలోన్, డెక్సోనా, మెడ్రోల్; Kannada: ಪ್ರೆಡ್ನಿಸೋಲೋನ್, ವೈಸೋಲೋನ್, ಡೆಕ್ಸೋನಾ

**Pattern to apply to each detector:**
```typescript
export function hasWarfarin(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\bwarfarin\b|\bcoumadin\b|\bacitrom\b|\bnicoumalone\b/.test(lc) ||
         // Hindi
         raw.includes('वारफारिन') || raw.includes('एसिट्रोम') ||
         // Telugu
         raw.includes('వార్ఫరిన్') || raw.includes('అసిట్రోమ్') ||
         // Kannada
         raw.includes('ವಾರ್ಫರಿನ್') || raw.includes('ಅಸಿಟ್ರೋಮ್');
}
```

Repeat the pattern for all 8 detectors. After each modification, run the verification test:
```typescript
// Add to utils/healthConditions.test.ts
describe('hasWarfarin multilingual', () => {
  it('detects English warfarin', () => expect(hasWarfarin('Warfarin 5mg')).toBe(true));
  it('detects Hindi वारफारिन', () => expect(hasWarfarin('वारफारिन 5mg')).toBe(true));
  it('detects Telugu వార్ఫరిన్', () => expect(hasWarfarin('వార్ఫరిన్ 5mg')).toBe(true));
  it('detects Kannada ವಾರ್ಫರಿನ್', () => expect(hasWarfarin('ವಾರ್ಫರಿನ್ 5mg')).toBe(true));
  it('rejects unrelated medication', () => expect(hasWarfarin('paracetamol')).toBe(false));
});
```

Repeat for all 8 detectors. Total: ~40 new test cases.

**Verification:**
- `npx tsc --noEmit` → 0 errors
- `npm test` → previous 49 + ~40 new = ~89 tests pass

────────────────────────────────────────────────────────────────────────────
HIGH R66-F4 — Create GLP-1 + SGLT2 detectors with warnings
────────────────────────────────────────────────────────────────────────────

**Severity:** HIGH
**Effort:** 3/5
**Patient impact:** 5/5 — GLP-1 (Ozempic/Wegovy/Mounjaro) and SGLT2 (Dapagliflozin/Empagliflozin) are exploding in popularity in urban India for T2D + obesity. Both have major fasting-window interactions that HFTR currently does NOT detect.

**Files:** `utils/healthConditions.ts` (new detectors) + `utils/mealMedInteractions.ts` (new warnings)

**Fix Part 1:** Add `hasGLP1` detector to `utils/healthConditions.ts`:

```typescript
/**
 * R66-F4: GLP-1 receptor agonist detector.
 *
 * GLP-1s (semaglutide, liraglutide, dulaglutide, tirzepatide) cause:
 *  - Delayed gastric emptying (~30-40% slower)
 *  - Profound appetite suppression
 *  - Increased hypoglycemia risk when combined with insulin/sulfonylurea
 *  - Euglycemic DKA risk (especially during fasting)
 *
 * HFTR fasting window (9 AM - 1 PM liquid phase) on GLP-1:
 *  - Severe nausea/vomiting risk on empty stomach + liquid breakfast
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
         // Hindi
         raw.includes('ओजेम्पिक') || raw.includes('सेमाग्लूटाइड') || raw.includes('ट्रुलिसिटी') ||
         // Telugu
         raw.includes('ఓజెంపిక్') || raw.includes('సెమాగ్లూటైడ్') ||
         // Kannada
         raw.includes('ಓಜೆಂಪಿಕ್') || raw.includes('ಸೆಮಾಗ್ಲೂಟೈಡ್');
}
```

**Fix Part 2:** Add `hasSGLT2` detector:

```typescript
/**
 * R66-F4: SGLT2 inhibitor detector.
 *
 * SGLT2s (dapagliflozin, empagliflozin, canagliflozin, ertugliflozin) cause:
 *  - Glucose excretion in urine (~70-80 g/day)
 *  - 5-10% weight loss
 *  - Volume depletion / dehydration risk
 *  - Euglycemic DKA (especially during low-carb / fasting)
 *  - Genital fungal infections (3-4× baseline rate)
 *  - UTI risk (especially in women)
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
  return /\bdapagliflozin\b|\bforxiga\b|\bfarxiga\b|\bempagliflozin\b|\bjardiance\b|\bcanagliflozin\b|\binvokana\b|\bertugliflozin\b|\bsteglatro\b|\bsugaroff\b|\bdapanorm\b|\bempacard\b|\bempareg\b|\bsugla\b/i.test(lc) ||
         // Hindi
         raw.includes('फॉर्क्सिगा') || raw.includes('जार्डियांस') || raw.includes('डापाग्लिफ्लोजिन') ||
         // Telugu
         raw.includes('ఫోర్క్సిగా') || raw.includes('డాపాగ్లిఫ్లోజిన్') ||
         // Kannada
         raw.includes('ಫೋರ್ಕ್ಸಿಗಾ') || raw.includes('ಡಾಪಾಗ್ಲಿಫ್ಲೋಜಿನ್');
}
```

**Fix Part 3:** Add warnings to `utils/mealMedInteractions.ts` `getMedicationWarnings()`:

Locate the function. After existing warnings, add GLP-1 and SGLT2 branches:

```typescript
// R66-F4: GLP-1 receptor agonist warnings
if (hasGLP1(medications)) {
  const glp1Warning = getGLP1Warning(language); // localized
  warnings.push({
    severity: 'high',
    title: glp1Warning.title,
    body: glp1Warning.body,
  });
}

// R66-F4: SGLT2 inhibitor warnings
if (hasSGLT2(medications)) {
  const sglt2Warning = getSGLT2Warning(language); // localized
  warnings.push({
    severity: 'critical', // euglycemic DKA risk = CRITICAL
    title: sglt2Warning.title,
    body: sglt2Warning.body,
  });
}
```

**Fix Part 4:** Implement `getGLP1Warning(language)` and `getSGLT2Warning(language)` helper functions in `mealMedInteractions.ts`:

```typescript
function getGLP1Warning(language: 'en' | 'hi' | 'te' | 'kn' = 'en') {
  const warnings: Record<string, { title: string; body: string }> = {
    en: {
      title: 'GLP-1 medication × Fasting protocol — Monitor closely',
      body: 'You are on a GLP-1 agonist (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus). These slow gastric emptying by 30-40% and powerfully suppress appetite. Combined with the HFTR fasting window:\n\n• Drink liquids slowly during the 9 AM-1 PM phase to avoid nausea\n• If also on insulin or sulfonylurea, hypoglycemia risk is elevated — check blood glucose at 11 AM and 1 PM for the first 7 days\n• Watch for signs of euglycemic ketoacidosis (excessive thirst, abdominal pain, rapid breathing) — call clinic 9993339383 if symptoms appear\n• Avoid skipping doses without physician guidance',
    },
    hi: {
      title: 'GLP-1 दवा × Fasting protocol — सावधानी से निगरानी करें',
      body: 'आप GLP-1 agonist पर हैं (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus)। यह gastric emptying को 30-40% धीमा करते हैं और भूख को कम करते हैं। HFTR fasting window के साथ:\n\n• 9 AM-1 PM phase में liquids धीरे-धीरे पीयें ताकि nausea से बचा जा सके\n• यदि आप insulin या sulfonylurea पर भी हैं, hypoglycemia का खतरा बढ़ जाता है — पहले 7 दिनों के लिए 11 AM और 1 PM पर blood glucose check करें\n• Euglycemic ketoacidosis के लक्षण (अत्यधिक प्यास, पेट दर्द, तेज़ साँस) पर नज़र रखें — symptoms आने पर क्लिनिक 9993339383 को कॉल करें\n• डॉक्टर की सलाह के बिना doses skip न करें',
    },
    te: {
      title: 'GLP-1 ఔషధం × Fasting protocol — జాగ్రత్తగా పర్యవేక్షించండి',
      body: 'మీరు GLP-1 agonist పై ఉన్నారు (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus). ఇవి gastric emptying ను 30-40% నెమ్మదిస్తాయి మరియు ఆకలిని తగ్గిస్తాయి. HFTR fasting window తో:\n\n• 9 AM-1 PM phase లో liquids నెమ్మదిగా త్రాగండి, nausea రాకుండా ఉండటానికి\n• మీరు insulin లేదా sulfonylurea పై కూడా ఉంటే, hypoglycemia ప్రమాదం పెరుగుతుంది — మొదటి 7 రోజులలో 11 AM మరియు 1 PM వద్ద blood glucose చెక్ చేయండి\n• Euglycemic ketoacidosis లక్షణాలను (అధిక దాహం, పొట్ట నొప్పి, వేగవంతమైన శ్వాస) గమనించండి — లక్షణాలు ఉంటే క్లినిక్ 9993339383 కి కాల్ చేయండి\n• వైద్యుని సలహా లేకుండా doses దాటవద్దు',
    },
    kn: {
      title: 'GLP-1 ಔಷಧ × Fasting protocol — ಎಚ್ಚರಿಕೆಯಿಂದ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ',
      body: 'ನೀವು GLP-1 agonist ಮೇಲೆ ಇದ್ದೀರಿ (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus). ಇವು gastric emptying ಅನ್ನು 30-40% ನಿಧಾನಗೊಳಿಸುತ್ತವೆ ಮತ್ತು ಹಸಿವನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತವೆ. HFTR fasting window ಜೊತೆಗೆ:\n\n• 9 AM-1 PM phase ನಲ್ಲಿ liquids ನಿಧಾನವಾಗಿ ಕುಡಿಯಿರಿ, nausea ತಪ್ಪಿಸಲು\n• ನೀವು insulin ಅಥವಾ sulfonylurea ಮೇಲೆ ಸಹ ಇದ್ದರೆ, hypoglycemia ಅಪಾಯ ಹೆಚ್ಚಾಗುತ್ತದೆ — ಮೊದಲ 7 ದಿನಗಳಿಗೆ 11 AM ಮತ್ತು 1 PM ರಲ್ಲಿ blood glucose ಪರಿಶೀಲಿಸಿ\n• Euglycemic ketoacidosis ರೋಗಲಕ್ಷಣಗಳನ್ನು (ಅತಿಯಾದ ಬಾಯಾರಿಕೆ, ಹೊಟ್ಟೆ ನೋವು, ವೇಗದ ಉಸಿರಾಟ) ಗಮನಿಸಿ — ರೋಗಲಕ್ಷಣಗಳಿದ್ದರೆ ಕ್ಲಿನಿಕ್ 9993339383 ಗೆ ಕರೆ ಮಾಡಿ\n• ವೈದ್ಯರ ಸಲಹೆಯಿಲ್ಲದೆ doses ಬಿಡಬೇಡಿ',
    },
  };
  return warnings[language] ?? warnings.en;
}

function getSGLT2Warning(language: 'en' | 'hi' | 'te' | 'kn' = 'en') {
  const warnings: Record<string, { title: string; body: string }> = {
    en: {
      title: '⚠️ SGLT2 inhibitor × Low-carb — Euglycemic DKA risk',
      body: 'You are on an SGLT2 inhibitor (Forxiga / Jardiance / Invokana / Steglatro / Empareg). Combined with the low-carb HFTR protocol, you face an ELEVATED risk of euglycemic diabetic ketoacidosis (DKA at NORMAL blood sugar levels). Critical precautions:\n\n• Drink ≥3 liters water daily (SGLT2s cause increased urine output → dehydration)\n• Watch for symptoms: nausea, vomiting, abdominal pain, deep rapid breathing, fruity breath odor, extreme fatigue\n• If symptoms appear with normal blood sugar — call ambulance 108 immediately. This is euglycemic DKA, a medical emergency.\n• Check urine ketones daily for the first 14 days using ketone strips\n• If urine ketones >40 mg/dL (+2 or more), STOP fasting protocol, contact your physician\n• Maintain higher carb intake (≥30 g/day) than typical HFTR Phase 1 until physician guidance\n• Watch for genital fungal infections (3-4× baseline rate on SGLT2)\n• Clinic emergency: 9993339383',
    },
    hi: {
      title: '⚠️ SGLT2 inhibitor × Low-carb — Euglycemic DKA का जोखिम',
      body: 'आप SGLT2 inhibitor पर हैं (Forxiga / Jardiance / Invokana / Steglatro / Empareg)। HFTR low-carb protocol के साथ, आपको euglycemic diabetic ketoacidosis (सामान्य blood sugar पर भी DKA) का बढ़ा हुआ खतरा है। महत्वपूर्ण सावधानियाँ:\n\n• रोज़ ≥3 लीटर पानी पीयें (SGLT2s से urine बढ़ती है → dehydration)\n• लक्षणों पर नज़र रखें: nausea, उल्टी, पेट दर्द, गहरी तेज़ साँस, fruity breath, अत्यधिक थकान\n• यदि normal blood sugar के बावजूद लक्षण हों — तुरंत ambulance 108 बुलाएँ। यह euglycemic DKA है, चिकित्सीय आपातकाल।\n• पहले 14 दिनों के लिए रोज़ urine ketones check करें ketone strips से\n• Urine ketones >40 mg/dL (+2 या अधिक) हों तो fasting protocol बंद करें, अपने डॉक्टर से संपर्क करें\n• डॉक्टर की सलाह तक typical HFTR Phase 1 से ज़्यादा carb intake (≥30 g/day) बनाए रखें\n• Genital fungal infections पर नज़र रखें (SGLT2 पर 3-4× बेसलाइन दर)\n• Clinic emergency: 9993339383',
    },
    te: {
      title: '⚠️ SGLT2 inhibitor × Low-carb — Euglycemic DKA ప్రమాదం',
      body: 'మీరు SGLT2 inhibitor పై ఉన్నారు (Forxiga / Jardiance / Invokana / Steglatro / Empareg). HFTR low-carb protocol తో, మీకు euglycemic diabetic ketoacidosis (సాధారణ blood sugar వద్ద కూడా DKA) ప్రమాదం పెరిగింది. ముఖ్యమైన జాగ్రత్తలు:\n\n• ప్రతిరోజూ ≥3 లీటర్ల నీరు త్రాగండి (SGLT2 వల్ల మూత్రం పెరుగుతుంది → డీహైడ్రేషన్)\n• లక్షణాలను గమనించండి: nausea, వాంతులు, పొట్ట నొప్పి, లోతైన వేగవంతమైన శ్వాస, పండు వాసన శ్వాస, తీవ్రమైన అలసట\n• సాధారణ blood sugar ఉన్నప్పటికీ లక్షణాలు కనిపిస్తే — వెంటనే ambulance 108 కు కాల్ చేయండి. ఇది euglycemic DKA, వైద్య అత్యవసర పరిస్థితి.\n• మొదటి 14 రోజులకు రోజూ urine ketones చెక్ చేయండి ketone strips తో\n• Urine ketones >40 mg/dL (+2 లేదా అంతకంటే ఎక్కువ) ఉంటే fasting protocol ఆపండి, మీ వైద్యుని సంప్రదించండి\n• వైద్యుని మార్గదర్శకం వరకు typical HFTR Phase 1 కంటే ఎక్కువ carb intake (≥30 g/day) నిర్వహించండి\n• Genital fungal infections ను గమనించండి (SGLT2 పై 3-4× బేస్‌లైన్ రేటు)\n• Clinic emergency: 9993339383',
    },
    kn: {
      title: '⚠️ SGLT2 inhibitor × Low-carb — Euglycemic DKA ಅಪಾಯ',
      body: 'ನೀವು SGLT2 inhibitor ಮೇಲೆ ಇದ್ದೀರಿ (Forxiga / Jardiance / Invokana / Steglatro / Empareg). HFTR low-carb protocol ಜೊತೆಗೆ, ನಿಮಗೆ euglycemic diabetic ketoacidosis (ಸಾಮಾನ್ಯ blood sugar ನಲ್ಲಿಯೂ DKA) ಅಪಾಯ ಹೆಚ್ಚಿದೆ. ಮುಖ್ಯ ಎಚ್ಚರಿಕೆಗಳು:\n\n• ಪ್ರತಿದಿನ ≥3 ಲೀಟರ್ ನೀರು ಕುಡಿಯಿರಿ (SGLT2 ರಿಂದ ಮೂತ್ರ ಹೆಚ್ಚಾಗುತ್ತದೆ → ನಿರ್ಜಲೀಕರಣ)\n• ರೋಗಲಕ್ಷಣಗಳನ್ನು ಗಮನಿಸಿ: nausea, ವಾಂತಿ, ಹೊಟ್ಟೆ ನೋವು, ಆಳವಾದ ವೇಗದ ಉಸಿರಾಟ, ಹಣ್ಣಿನ ವಾಸನೆಯ ಉಸಿರು, ತೀವ್ರ ಆಯಾಸ\n• ಸಾಮಾನ್ಯ blood sugar ಇದ್ದರೂ ರೋಗಲಕ್ಷಣಗಳು ಕಂಡುಬಂದರೆ — ತಕ್ಷಣ ambulance 108 ಗೆ ಕರೆ ಮಾಡಿ. ಇದು euglycemic DKA, ವೈದ್ಯಕೀಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿ.\n• ಮೊದಲ 14 ದಿನಗಳಿಗೆ ಪ್ರತಿದಿನ urine ketones ಪರಿಶೀಲಿಸಿ ketone strips ನಿಂದ\n• Urine ketones >40 mg/dL (+2 ಅಥವಾ ಹೆಚ್ಚು) ಇದ್ದರೆ fasting protocol ನಿಲ್ಲಿಸಿ, ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ\n• ವೈದ್ಯರ ಮಾರ್ಗದರ್ಶನದವರೆಗೆ typical HFTR Phase 1 ಗಿಂತ ಹೆಚ್ಚಿನ carb intake (≥30 g/day) ನಿರ್ವಹಿಸಿ\n• Genital fungal infections ಗೆ ಗಮನ ಕೊಡಿ (SGLT2 ಮೇಲೆ 3-4× ಬೇಸ್‌ಲೈನ್ ದರ)\n• Clinic emergency: 9993339383',
    },
  };
  return warnings[language] ?? warnings.en;
}
```

**Verification:**
1. Add Vitest tests for hasGLP1 and hasSGLT2 in healthConditions.test.ts
2. Test getMedicationWarnings("Ozempic 0.5mg") returns the GLP-1 warning
3. Test getMedicationWarnings("Forxiga 10mg") returns the SGLT2 critical warning
4. Test getMedicationWarnings("Wosulin + Forxiga") returns BOTH insulin hypo warning AND SGLT2 DKA warning

────────────────────────────────────────────────────────────────────────────
MEDIUM R66-F5 — Localize skip-to-content link (App.tsx:728)
────────────────────────────────────────────────────────────────────────────

**Severity:** MEDIUM
**Effort:** 1/5
**Patient impact:** 2/5 — accessibility for non-English screen reader users

**File:** `App.tsx` near line 728

**Current code:**
```tsx
<a href="#main-content" className="sr-only focus:not-sr-only ...">
  Skip to main content
</a>
```

**Fix:** Read user's language and pick localized text:

```tsx
{(() => {
  const skipTexts: Record<string, string> = {
    en: 'Skip to main content',
    hi: 'मुख्य सामग्री पर जाएँ',
    te: 'ప్రధాన కంటెంట్‌కు వెళ్లండి',
    kn: 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ',
  };
  const skipText = skipTexts[language] ?? skipTexts.en;
  return (
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-emerald-600 focus:text-white focus:rounded-md focus:font-semibold">
      {skipText}
    </a>
  );
})()}
```

OR cleaner, lift `skipTexts` to a constant outside the component and use:
```tsx
<a href="#main-content" className="...">
  {SKIP_TEXTS[language] ?? SKIP_TEXTS.en}
</a>
```

**Verification:**
1. Tab into the page with language='hi' — skip link shows "मुख्य सामग्री पर जाएँ"
2. Same for te / kn
3. Press Enter on the skip link — focus moves to `#main-content`

════════════════════════════════════════════════════════════════════════════
VERIFICATION CHECKLIST (run after all fixes)
════════════════════════════════════════════════════════════════════════════

```bash
# TypeScript check
npx tsc --noEmit
# Expected: 0 errors

# Build
npm run build
# Expected: build passes < 10s

# Vitest
npm test -- --run
# Expected: ~89+ tests pass (49 existing + ~40 new from F2/F3/F4)

# Spot checks
grep -n "guardOverride:ADOLESCENT_SUPERVISION" App.tsx
grep -n "guardOverride:ADOLESCENT_SUPERVISION" utils/patientGuard.ts
# Both should match — flag set + flag read

grep -A 20 "export function hasInsulin" utils/healthConditions.ts | grep "resistance\|प्रतिरोध\|ప్రతిఘటన\|ಪ್ರತಿರೋಧ"
# Should match — exclusion logic present

grep -A 8 "export function hasWarfarin" utils/healthConditions.ts | grep "वारफारिन\|వార్ఫరిన్\|ವಾರ್ಫರಿನ್"
# Should match — multilingual coverage

grep -n "export function hasGLP1\|export function hasSGLT2" utils/healthConditions.ts
# Should show both new detector functions

grep -n "Skip to main content\|मुख्य सामग्री\|ప్రధాన కంటెంట్\|ಮುಖ್ಯ ವಿಷಯ" App.tsx
# Should show 4 language variants
```

════════════════════════════════════════════════════════════════════════════
FILES TO BE MODIFIED
════════════════════════════════════════════════════════════════════════════

1. `App.tsx` — F1 (handleGuardOverride + onOverride prop wiring) + F5 (localized skip link)
2. `utils/patientGuard.ts` — F1 (read override flag in ADOLESCENT_SUPERVISION branch)
3. `utils/healthConditions.ts` — F2 (insulin resistance exclusion) + F3 (multilingual 8 detectors) + F4 (hasGLP1 + hasSGLT2)
4. `utils/mealMedInteractions.ts` — F4 (GLP-1 + SGLT2 warnings + getGLP1Warning + getSGLT2Warning helpers)
5. `utils/healthConditions.test.ts` — Add ~45 new tests (F2 + F3 + F4 coverage)

════════════════════════════════════════════════════════════════════════════
EXECUTION ORDER
════════════════════════════════════════════════════════════════════════════

1. F2 first (1-line regex fix) — simplest
2. F1 second (App.tsx + patientGuard.ts coordination)
3. F5 (localized skip link)
4. F3 (8 medication detectors — repetitive but mechanical)
5. F4 (GLP-1 + SGLT2 — biggest piece, with warnings)
6. Run TS check + Vitest after each step

════════════════════════════════════════════════════════════════════════════
SUCCESS CRITERIA
════════════════════════════════════════════════════════════════════════════

- All 5 R40 findings closed
- TS 0 errors
- Build passes < 10s
- Vitest 89+ tests pass
- ADOLESCENT_SUPERVISION override persists across sessions
- "इंसुलिन resistance" no longer triggers false insulin warning
- All 8 medication detectors catch Hindi/Telugu/Kannada brand names
- GLP-1 (Ozempic etc.) and SGLT2 (Forxiga etc.) fire appropriate warnings
- Skip-to-content link localized in 4 languages
- Projected score: 180 → 191+/200 (+11 points)

END OF PROMPT — IMPLEMENT ALL R40 FINDINGS, RUN VERIFICATION, REPORT BACK
