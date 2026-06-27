# 🏆 CODEBUFF ROUND 40 — ULTIMATE PERFECTION AUDIT (POST-R65)
## Claude + DeepSeek Combined Intelligence Challenge — Round 40

> **Mission:** Push Zoro NutriDiet from projected ~185/200 (post-R65) to ≥195/200. Find every gap that 39 prior audit rounds + 65 patches have missed.
>
> **Pattern locked 39×:** every audit round finds NEW bugs previous rounds missed. R39 found the TOFU entry in food DB after 38 rounds of audits missed it. **R40's job is to find what R39 didn't even think to look for.**
>
> **Anti-flattery clause:** Do NOT PASS politely. Do NOT say "this is impressive" or "great progress." Every gap from 10/10 on any axis MUST come with `file:line` evidence + code-level fix. Score with math, not encouragement. If you find ZERO issues on an axis, write "None found after review — [axis] passes" and continue.
>
> **App scope:** Complete codebase at `C:\Users\Drsri\Desktop\zoro-app`. React 19 + TypeScript 5.8 + Vite 6 + Tailwind 4 + PWA. ~58,000 LOC. 100+ React components. 40 recipes. ~50 lessons. 4 languages. 49 Vitest tests (NEW R65 baseline).
>
> **Output format:** Detailed findings using the format in Part 16, full 20-axis score with reasoning, top 5 highest-leverage fixes ranked by patient impact × inverse effort.

---

## TABLE OF CONTENTS

- PART 0 — App Identity & Stakes
- PART 1 — Sir's LOCKED Clinical Framework (forbidden framings, banned ingredients, identity, architecture mandate)
- PART 2 — Full Architecture Snapshot Post-R65
- PART 3 — What R65 Just Shipped (regression check ALL R39 findings)
- PART 4 — What is STILL Deferred (R66 candidates with patient impact quantified)
- PART 5 — 20-AXIS Scoring Rubric (Post-R65 self-estimates + what 10/10 requires per axis)
- PART 6 — Targeted GREP Tasks (24 specific searches — expanded from R39's 20)
- PART 7 — 15 Adversarial Personas (9 new + 6 from R39 to re-verify after R65)
- PART 8 — Detailed Code Traces (10 logic paths)
- PART 9 — Drug Interaction Safety Matrix (28 combos — expanded from R39's 22)
- PART 10 — Lab→Plan Modification Validation Matrix (Integration ≠ Existence)
- PART 11 — Multilingual Condition Detection Matrix (verify R65 fills + find new gaps)
- PART 12 — Recipe Library Completeness Audit (140 missing recipes)
- PART 13 — Lesson Library Completeness Audit (40 missing lessons + Day 21-30 plateau)
- PART 14 — Sub-Audits: Performance · Security · Accessibility · PWA · Deployment
- PART 15 — Behavioral Psychology Coverage (Cialdini 6 + Fogg + Wing 2010 DIADEM)
- PART 16 — Findings Format & Scoring Rules
- PART 17 — Final Instructions to the Auditor

---

# PART 0 — App Identity & Stakes

## 0.1 App
- **Name:** Zoro NutriDiet — Heal From The Root (HFTR)
- **Author:** Dr. Srinivas Patel Punyala — Clinical Nutritionist · Lifestyle Medicine — 9993339383 / 9642965723 — Davanagere, Karnataka, India
- **Target patient:** Indian adults age 30-70 with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI / CKD Stages 1-3
- **Languages:** English (primary) · Hindi · Telugu (R64+R65 condition+medication helpers) · Kannada (R64+R65 parity)
- **Devices:** Mid-range Android primary (Samsung M-series / Redmi Note 10-13 / Realme Narzo) · 4G LTE · low digital literacy assumed · 4 GB RAM typical
- **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · Lucide · Service Worker PWA · IndexedDB · Web Crypto AES-GCM 256 · PBKDF2 100k
- **Test framework (NEW R65):** Vitest 4.1.7 + jsdom + 49 tests
- **Bundle (post-R65):** ~1,112 KB main + 517 KB pdf lazy chunk
- **Architecture mandate:** **Light v1 — ZERO AI / ZERO API / ZERO cloud.** OpenFoodFacts barcode = ONLY permitted external.
- **Compliance:** DPDPA Section 9 (India PDPA 2023)
- **Status:** 65 patches across 39 audit rounds. Current trajectory: 6.5 (R30) → 9.0 (R55) → 9.5 (R61) → 178/200 (R64) → 165/200 audited (R39) → projected 185+/200 (R65) → **R40 target: 195/200**.

## 0.2 Stakes
Every line of code serves a real Indian patient (age 45-70, low digital literacy, family-managed, mid-range Android, Hindi/Telugu/Kannada/English) with chronic disease they've lived with for 5-20 years. Their **HEALING** is the goal.

A single missed drug interaction = preventable hospitalization. A single multilingual silent failure = patient archetype misclassified = wrong protocol = harm. A single broken test means a regression slips through. A single recipe boredom-driven Day-23 dropout = patient gives up at the plateau they were about to break through.

This is Dr. Srinivas's **own clinical formula** delivered as code, counter to mainstream AHA/WHO carbohydrate-friendly guidelines, evidence-backed by Siri-Tarino 2010, Schwarz 2015, Rinella 2023, Kearns 2016, Volek 2008, DiNicolantonio 2015, Hyman 2016, Wing 2010 DIADEM.

## 0.3 Why Round 40 Matters
After 39 rounds and 65 patches, R39 still found a Light v1 violation (tofu in food DB) that had been there since inception. The 39× pattern says R40 will find more. Specifically R40 must:
1. **Verify R65** — every fix correctly wired, no regressions
2. **Hunt for what R39 didn't think to ask** — adversarial-persona thinking
3. **Quantify remaining gaps** — Recipe library (5.5/10), Lesson coverage (6.5/10), Day 90 offboarding (6.0/10) — each has specific patient impact
4. **Run Lighthouse** — performance is 8.0/10 by self-estimate but never formally measured

---

# PART 1 — Sir's LOCKED CLINICAL FRAMEWORK

> **NON-NEGOTIABLE. ANY violation = CRITICAL finding regardless of audit category.**

## 1.1 Single-axis rule
- ONLY excess CARBOHYDRATE causes chronic metabolic disease.
- Saturated fat / eggs (with yolk) / ghee / coconut oil / butter / paneer / A2 milk = **THERAPEUTIC** (CORE of healing).
- Cooking media: ghee · butter · coconut oil · A2 cow ghee · extra-virgin olive oil ONLY.
- Refined seed oils (sunflower / soybean / canola / corn / palm / vanaspati / margarine / dalda / Saffola gold / Fortune sunflower) = forbidden.

### Evidence
- Siri-Tarino 2010 *AJCN* (n=347,747 meta) — no SFA-CVD association
- Mente 2017 *Lancet* PURE (n=135,335) — dietary fats NOT linked to CVD
- Schwarz 2015 *Gastroenterology* — fructose drives DNL 6× more than glucose
- Rinella 2023 *Hepatology* — MASLD = insulin resistance, not fat
- Kearns 2016 *JAMA IM* — sugar industry concealment
- DiNicolantonio 2015 — replacing SFA with carbs/PUFAs increases CVD
- Volek 2008 — low-carb superior in metabolic syndrome
- Hyman 2016 — coconut oil safety
- Wing 2010 — DIADEM maintenance protocol

## 1.2 Forbidden framings (ZERO occurrences across codebase)

### Banned exact phrases (regex equivalents)
- `Mediterranean diet` / `Mediterranean lifestyle` / `MED diet` / `PREDIMED`
- `omega-3` AS A BENEFIT CLAIM
- `anti-inflammatory`
- `low saturated fat` / `low-saturated-fat` / `limit saturated fat` / `watch saturated fat`
- `cardiac-cautious` / `cholesterol-cautious`
- `limit ghee` / `reduce ghee` / `moderate ghee`
- `low-fat` / `low fat` / `lowfat`
- `heart-healthy fat` / `cardioprotective fat`
- `vegetable oil` (pejorative use only — verify)

### Banned identity framings
- `keto` / `ketogenic` (HFTR ≠ keto)
- `paleo` / `paleolithic`
- `AIP` / `autoimmune protocol`
- `carnivore`
- `atkins`

### AUDIT TASK F-1.2
```
grep -rn -i "mediterranean\|PREDIMED\|omega-3\|anti.inflammatory\|low.saturated.fat\|limit.saturated.fat\|reduce.saturated.fat\|cardiac.cautious\|cholesterol.cautious\|limit ghee\|reduce ghee\|low.fat\|heart.healthy fat\|cardioprotective fat\|ketogenic\|paleolithic\|atkins" \
  --include="*.ts" --include="*.tsx" --include="*.md" --include="*.html" --include="*.json" --include="*.txt" \
  --exclude-dir=node_modules --exclude-dir=dist
```

## 1.3 Banned ingredients (ZERO user-facing occurrences)

### List
- **tofu** / **soy** / **edamame** / **soya** / **TVP** / textured vegetable protein / soy protein isolate (phytoestrogen)
- **sprouts (any variety)** — moong sprouts, chana sprouts, methi sprouts, alfalfa sprouts, Brussels sprouts
- **legumes as PRIMARY protein** — rajma, chole, lentils, peas, beans positioned as main protein

### AUDIT TASK F-1.3
```
grep -rn -i "\btofu\b\|\bsoy\b\|\bedamame\b\|\bsoya\b\|\bsprouts\b\|\bTVP\b\|textured vegetable protein\|soy protein isolate" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=dist
```

**Note R65 cleared tofu from indianFoodDatabase.ts. Verify no new violations crept in.** Check `data/recipeLibrary.ts`, `data/lessons.ts`, `data/supplementsLibrary.ts`, `data/starterFoods.ts`, `data/quickAddRegistry.ts`, all `public/*.html`, every component's hardcoded copy.

## 1.4 Identity rules

### Brand
- HFTR = Dr. Srinivas's OWN formula. NEVER brand as keto/paleo/AIP/carnivore/atkins.
- Brand string: "Zoro NutriDiet — Heal From The Root"

### Doctor identity
- Dr. Srinivas Patel Punyala — Clinical Nutritionist · Lifestyle Medicine
- Phone: 9993339383 (primary) / 9642965723 (alt)
- City: Davanagere (acceptable in non-DPDPA-sensitive surfaces) / Karnataka (preferred for DPDPA)
- Email: srinivaspunyala35@gmail.com (NEVER user-facing)

### "Dr. Srinivas" name occurrences allowed
- Dev code comments
- `data/clinicConfig.ts` doctorName field (env-configurable)
- `data/landingTranslations.ts` heroAttribution (R64 H5)
- `.env.example` (template)

### Hardcoded phone occurrences allowed
- `data/clinicConfig.ts` DEFAULT_PHONES
- `public/sw.js` (service worker can't access modules — F7.1 deferred)
- `public/sample-diet-plan.html` and `public/basic-diet-chart.html` (static templates)
- `.env.example` (template)

### AUDIT TASK F-1.4
```
grep -rn "Dr\. Srinivas\|Dr\.Srinivas\|Srinivas Patel\|9993339383\|9642965723" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.txt" --include="*.json" \
  --exclude-dir=node_modules --exclude-dir=dist
```

For each match outside the allowed list → R66 finding (R65-H4 should have already centralized through CLINIC_CONFIG).

## 1.5 Architecture mandate (Light v1)

### Invariants
- ZERO AI inference calls (no OpenAI, no Anthropic, no Gemini, no local LLM)
- ZERO authentication APIs (no Firebase Auth, Auth0, Supabase)
- ZERO analytics (no GA, PostHog, Mixpanel, Plausible)
- ZERO telemetry (no Sentry, Bugsnag, LogRocket)
- ZERO cloud storage
- OpenFoodFacts barcode lookup = ONLY external

### AUDIT TASK F-1.5
```
grep -rn "fetch(\|XMLHttpRequest\|axios\|WebSocket\|EventSource\|navigator\.sendBeacon" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist
```

Plus check `package.json` + `package-lock.json`:
```
grep -E "@google/genai|openai|anthropic|firebase|supabase|sentry|posthog|mixpanel|amplitude|datadog" package.json package-lock.json
```

---

# PART 2 — Full Architecture Snapshot Post-R65

## 2.1 What changed in R65 (verify each)

### Modified files (15)
| File | What changed in R65 |
|------|---------------------|
| `data/indianFoodDatabase.ts` | C1: Tofu entry DELETED (line 185 now has removal comment) |
| `utils/patientGuard.ts` | C2: adolescentStrings dict (en/hi/te/kn) for ADOLESCENT_SUPERVISION |
| `utils/mealMedInteractions.ts` | C3: adrenal crisis warning multilingual; M5 inhaled note structure verified |
| `utils/healthConditions.ts` | C4: Hindi/Telugu/Kannada in hasInsulin/hasSulfonylurea/hasMetformin; H1: isLactating multilingual; H2: isPostBariatric multilingual; H3: other is*Condition multilingual |
| `components/GuardBlockOverlay.tsx` | H5: onOverride prop + render condition (line 137-170) |
| `services/localDietService.ts` | H4: CLINIC_CONFIG import was broken (concatenated to // comment) — fixed |
| `components/LandingPage.tsx` | H6: PDF HEAD probe verified (already present) |
| `index.html` | M1: CSP + X-Frame-Options (lines 19-20) |
| `App.tsx` | M2: skip-to-content link (line 731) |
| `components/ShareProfileButton.tsx` | M4: truncation marker localization verified |
| `package.json` | L1: test + test:watch scripts |

### NEW files (2)
| File | Purpose |
|------|---------|
| `vitest.config.ts` | Vitest 4.1.7 config + jsdom + setupFiles |
| `utils/healthConditions.test.ts` | 49 tests for all condition + medication detectors with multilingual support |

## 2.2 Architecture map (post-R65)

```
zoro-app/
├── .env.example              ← R64 L7 (12 VITE_ vars)
├── App.tsx                   ← R65 M2: skip-to-content
├── index.html                ← R65 M1: CSP + X-Frame-Options
├── vitest.config.ts          ← R65 L1 NEW
├── tsconfig.json             ← types: ["node"] (no @types/react)
│
├── components/               ← 100+ React components
│   ├── ErrorBoundary.tsx     ← R62 + R63 + R64 H3
│   ├── GuardBlockOverlay.tsx ← R65 H5: override flow
│   ├── HyperkalemiaERAlert.tsx ← R53 + R64 M7
│   ├── SlipRecoveryModal.tsx ← R61 C8
│   ├── FirstWeekGuide.tsx    ← R61 C7
│   ├── LandingPage.tsx       ← R63b + R63c + R64 H5/H6
│   ├── ShareProfileButton.tsx ← R62 + R64 H2/M3 + R65 M4
│   └── ... (95 more)
│
├── data/
│   ├── clinicConfig.ts       ← R63c + R64 M8
│   ├── landingTranslations.ts ← R64 H5/M1
│   ├── indianFoodDatabase.ts ← R65 C1: TOFU DELETED
│   ├── recipeLibrary.ts      ← 40/180 recipes (140 still missing)
│   ├── lessons.ts            ← ~50/90 lessons (40 still missing)
│   └── ...
│
├── hooks/
│   ├── useFocusTrap.ts       ← R62 + R64 H1/H4
│   ├── useStreak.ts          ← R61 C8 (dual streak)
│   └── ...
│
├── public/
│   ├── sw.js                 ← v2 (R62 M10) + R63 F7.2/F7.4/F7.5 + R64 C1
│   ├── BOOK-README.txt       ← R63c + R64 L3
│   ├── manifest.webmanifest
│   └── ...
│
├── services/
│   ├── localDietService.ts   ← R65 H4 fix
│   ├── dietPlanScorer.ts     ← R55 B5
│   └── ...
│
├── utils/
│   ├── healthConditions.ts   ← R65 C4 + H1/H2/H3 multilingual
│   ├── patientGuard.ts       ← R65 C2 (multilingual)
│   ├── mealMedInteractions.ts ← R65 C3 (adrenal multilingual)
│   ├── healthConditions.test.ts ← R65 L1 NEW (49 tests)
│   └── ...
│
└── tests/
    └── (none beyond healthConditions.test.ts — coverage gap)
```

---

# PART 3 — Regression Check: ALL R39 Findings Implemented by R65

> For each R65 fix, walk through the verification. If ANY is incomplete or regressed, that is CRITICAL.

## 3.1 CRITICAL fixes (verify each)

### R65 C1 — Tofu entry deleted from indianFoodDatabase.ts
- **Expected:** Line 185 area has comment about removal, no `id: 'tofu'` entry remains
- **Verify:** `grep -n "tofu\|soya paneer" data/indianFoodDatabase.ts` — should show only the R65 removal comment
- **CRITICAL CHECK:** Are there OTHER references to id='tofu' in the codebase that now reference a non-existent food? Run: `grep -rn "'tofu'\|\"tofu\"" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules` — if any code reads `getFoodById('tofu')`, that now returns undefined → potential crash path
- **R40 NEW CHECK:** Are there OTHER banned ingredients still in the food DB or elsewhere? Run F-1.3 grep on entire codebase. Likely candidates to verify:
  - Any "soy" / "soya" / "edamame" entries in food DB
  - Any "sprouts" entries (moong sprouts, chana sprouts, etc.)
  - Any recipe with "tofu" / "soy" / "sprouts" in ingredients list

### R65 C2 — ADOLESCENT_SUPERVISION multilingual body
- **Expected:** `adolescentStrings: Record<string, {title, body, reasons[], nextSteps[]}>` with en/hi/te/kn keys
- **Verify:** Read `utils/patientGuard.ts` line 331+. Confirm:
  - 4 language objects present (en, hi, te, kn)
  - Each has `title`, `body`, `reasons`, `nextSteps`
  - Language is read from `localStorage.getItem('zoro_language')` with fallback
  - `try/catch` wraps localStorage access (SSR-safe)
- **CRITICAL CHECK 1:** Is the title field localized too? Or only body/reasons/nextSteps? Verify
- **CRITICAL CHECK 2:** Does GuardBlockOverlay render the localized strings? Trace: patientGuard returns {title: 'अभिभावक...'} → App.tsx passes guard to GuardBlockOverlay → component reads guard.title → renders. Verify no string transformation that drops Devanagari/Telugu/Kannada glyphs.
- **CRITICAL CHECK 3:** Telugu/Kannada Unicode rendering — does the Inter font + Plus Jakarta Sans have these glyphs? Test on actual mid-Android device.

### R65 C3 — Adrenal crisis taper warning multilingual
- **Expected:** `getAdrenalTaperWarning(language)` function or inline localized string in mealMedInteractions.ts
- **Verify:** Read `utils/mealMedInteractions.ts` line ~204. Find the adrenalTaperWarning. Confirm 4-language object present.
- **CRITICAL CHECK 1:** Is the language parameter actually PASSED from the caller (DietPlanDisplay or wherever)? Or does the function silently default to English?
- **CRITICAL CHECK 2:** Trace the data flow: user changes language to Hindi via LanguagePicker → localStorage `zoro_language` = 'hi' → DietPlanDisplay re-renders → mealMedInteractions.ts reads language → adrenalTaperWarning in Hindi appears in steroid warning body. Confirm each step.

### R65 C4 — Hindi/Telugu/Kannada medication detectors
- **Expected:** hasInsulin / hasSulfonylurea / hasMetformin extended with native script names
- **Verify:** `grep -A 8 "export function hasInsulin" utils/healthConditions.ts` — should show `raw.includes('इंसुलिन')` etc.
- **CRITICAL CHECK 1:** What about the OTHER medication detectors? hasWarfarin (वारफारिन / వార్ఫరిన్), hasStatin (एटोरवास्टेटिन / అటోర్వాస్టాటిన్), hasACEorARB (टेल्मा / టెల్మా), hasBetaBlocker (मेटोप्रोलोल / మెటోప్రోలోల్), hasNSAIDs (ब्रूफेन / బ్రూఫెన్), hasLithium (लिथियम / లిథియం), hasMethotrexate (मेथोट्रेक्सेट / మెథోట్రెక్సేట్), hasPotassiumRetainingDrug, hasSteroidRegimen (प्रेडनिसोलोन / ప్రెడ్నిసోలోన్)? Verify which ones still have English-only regex.
- **CRITICAL CHECK 2:** Edge case — patient enters "इंसुलिन resistance" (Hindi insulin + English resistance). Does hasInsulin fire incorrectly because the negative lookahead `(?!\s+resistance)` is on the English regex but not the Hindi raw check? Trace.

## 3.2 HIGH fixes

### R65 H1 — isLactatingCondition multilingual
- **Expected:** Hindi (स्तनपान), Telugu (తల్లి పాలు), Kannada (ಹಾಲುಣಿಸುವ) keywords
- **CRITICAL CHECK:** What are ALL Hindi/Telugu/Kannada synonyms for "breastfeeding"? Some common ones:
  - Hindi: स्तनपान, दूध पिलाना, स्तनपान कराना, बच्चे को दूध पिलाना
  - Telugu: తల్లి పాలు, పాలిచ్చే తల్లి, స్తనపానం
  - Kannada: ಹಾಲುಣಿಸುವ, ಸ್ತನಪಾನ, ತಾಯಿಯ ಹಾಲು
- Are all these covered? Or only 2-3?

### R65 H2 — isPostBariatricCondition multilingual
- Same audit as H1 — verify common synonyms in 4 languages

### R65 H3 — Other is*Condition multilingual
- **CRITICAL CHECK:** R39 audit noted `isLactating`, `isPostBariatric` missed. R65 fixed those. But what about:
  - isThyroidCondition (R40 may need to CREATE this if not exists)
  - isObesityCondition (R40 may need to CREATE)
  - isKidneyCondition (R40 may need to CREATE)
  - isHyperlipidemiaCondition (R40 may need to CREATE)
- For each that doesn't exist, was it intentional (handled inline elsewhere)? Or a gap?

### R65 H4 — localDietService.ts CLINIC_CONFIG import fix
- **Expected:** Import statement is no longer concatenated with // comment
- **Verify:** Read `services/localDietService.ts` import section. Confirm:
  - `import { CLINIC_CONFIG } from '../data/clinicConfig';` on its own line
  - No regression — CLINIC_CONFIG is actually USED somewhere in the file (Integration ≠ Existence)
- **CRITICAL CHECK:** What is CLINIC_CONFIG used for inside localDietService.ts? If imported but unused, that's dead code. If used in plan generation logic, what specifically?

### R65 H5 — GuardBlockOverlay override path
- **Expected:** onOverride prop + render condition for warning + overrideAvailable
- **Verify:** Read `components/GuardBlockOverlay.tsx`. Trace:
  - `interface GuardBlockOverlayProps` includes `onOverride?: () => void`
  - JSX has conditional render: `{guard.overrideAvailable && onOverride && (... checkboxes + button ...)}`
  - State: `const [checkbox1, setCheckbox1] = useState(false); const [checkbox2, setCheckbox2] = useState(false);`
  - Button: `disabled={!checkbox1 || !checkbox2}` and `onClick={onOverride}`
- **CRITICAL CHECK 1:** Are checkbox LABELS localized? Or only English?
- **CRITICAL CHECK 2:** Does App.tsx wire `onOverride={handleGuardOverride}` for ADOLESCENT_SUPERVISION? Trace.
- **CRITICAL CHECK 3:** Does `handleGuardOverride` actually persist the override flag in localStorage AND retry plan generation? Or just dismiss the overlay?
- **CRITICAL CHECK 4:** Does evaluatePatientGuard CHECK the override flag on subsequent calls? Or does the same guard fire again on next plan generation?

### R65 H6 — LandingPage.tsx PDF HEAD probe
- **Expected:** useEffect with `fetch(CLINIC_CONFIG.bookUrl, {method: 'HEAD'})` and setPdfExists state
- **Verify:** Read LandingPage.tsx. Confirm:
  - useEffect on mount
  - HEAD fetch with .then/.catch
  - State `pdfExists: boolean | null`
  - Amber note conditionally renders on `pdfExists === false`
- **CRITICAL CHECK 1:** Is the fetch wrapped in try/catch to handle network errors gracefully?
- **CRITICAL CHECK 2:** Does the fetch fire on EVERY page render or only mount? useEffect with empty dep array `[]` should fire only on mount.
- **CRITICAL CHECK 3:** What if `CLINIC_CONFIG.bookUrl` is a cross-origin URL (CDN)? HEAD requests to cross-origin URLs may be blocked by CORS. Verify the code handles this.
- **CRITICAL CHECK 4:** Light v1 mandate — is a HEAD fetch to OWN origin considered acceptable? (Answer: yes, same-origin is fine.) But cross-origin HEAD to CDN — is that acceptable under Light v1? The CDN URL is for downloading the book PDF, not for AI/analytics, so YES it's acceptable. Verify.

## 3.3 MEDIUM/LOW fixes

### R65 M1 — CSP + X-Frame-Options in index.html
- **Expected:** Lines 19-20 contain CSP meta + X-Frame-Options meta
- **Verify:** `grep -n "Content-Security-Policy\|X-Frame-Options" index.html`
- **CRITICAL CHECK 1:** The CSP value uses `'unsafe-inline'` for script-src. This is a security weakness. Why? Because:
  - Tailwind 4 may inject inline styles (script via JS)
  - React 19 may use inline event handlers in some patterns
- **VERIFY:** Is `'unsafe-inline'` in script-src really necessary? If only Tailwind needs it, move to style-src only.
- **CRITICAL CHECK 2:** `'unsafe-eval'` in script-src — what uses eval? Vite dev mode uses eval. Production should NOT need eval. Verify production build doesn't break without 'unsafe-eval'.
- **CRITICAL CHECK 3:** CSP `connect-src` only allows `'self'` + `https://*.openfoodfacts.org`. Is this sufficient? What about Google Fonts CSS load? Verify.
- **CRITICAL CHECK 4:** No `Referrer-Policy` meta tag. Add: `<meta name="referrer" content="strict-origin-when-cross-origin">`.

### R65 M2 — Skip-to-content link
- **Expected:** App.tsx line ~724-731 has the link
- **Verify:** Read App.tsx. Confirm:
  - `<a href="#main-content" className="sr-only focus:not-sr-only ...">Skip to main content</a>` exists
  - The `<main id="main-content" tabIndex={-1}>` exists somewhere in the app render tree
- **CRITICAL CHECK 1:** Is "Skip to main content" translated to Hindi/Telugu/Kannada? Or English-only? For a multilingual app, this is a localization gap.
- **CRITICAL CHECK 2:** Does the skip link work correctly? Tab into the page (or use keyboard at landing) — does focus go to the skip link first? Press Enter — does focus move to #main-content?

### R65 L1 — Vitest scaffolding (NEW)
- **Expected:** `vitest.config.ts` + `utils/healthConditions.test.ts` + test scripts
- **Verify:**
  - `npm run test` → 49/49 pass
  - `test:watch` script in package.json
  - `setupFiles: ['./tests/setup.ts']` in vitest.config — does setup.ts exist?
- **CRITICAL CHECK 1:** Test coverage — 49 tests cover only condition + medication detectors. What's NOT covered?
  - patientGuard (9 archetypes, 0 tests)
  - mealMedInteractions (10+ warnings, 0 tests)
  - dietPlanScorer (scoreOne, GI penalty, 0 tests)
  - secureStorage (encryption migration, 0 tests)
  - climateAdvisory (50 city zone map, 0 tests)
  - useStreak (dual streak logic, 0 tests)
  - useFocusTrap (R64 edge cases, 0 tests)
  - ErrorBoundary (PHI sanitization, 0 tests)
- **R40 task:** Identify the 5 highest-priority untested modules.

---

# PART 4 — What is STILL Deferred (R66 Candidates)

> For EACH deferred item, walk through:
> 1. What does the app DO right now if a patient triggers this?
> 2. Is current behavior wrong? How wrong?
> 3. Quantify patient impact (1-5) and fix effort (1-5)

## 4.1 HIGH-priority deferred

### Recipe Library 40 → 180 (biggest single axis gap: 5.5/10)
- **State:** 40 recipes total. 5 phases × 4 meal slots × 4 dietTypes × 7 cuisines = potential 560 unique combos. Currently average 1 recipe per 14 combos.
- **Behavior:** Patient on Day 1 gets breakfast = "Masala Egg Bhurji". Day 8 again "Masala Egg Bhurji". Day 15 again. Variety = 0.
- **Patient impact:** 5/5 — boredom-driven Day-23 dropout is well-documented (Wing 2010, n=2,290)
- **Fix effort:** 5/5 — needs 140 new recipes, each single-axis compliant, with condition flags

### Day 21-30 plateau lessons (M3 deferred since R36)
- **State:** Days 21-30 lessons exist but don't address the inevitable plateau
- **Expected:** plateau-1 "Scale slowed is normal" (Day 21-23), plateau-2 "Recomposition phase" (Day 24-27), plateau-3 "Month 1 review" (Day 28-30)
- **Patient impact:** 4/5 — without plateau acknowledgement, 35% Day-30 dropout (Wing 2010 RCT)
- **Fix effort:** 1/5 — write 3 lesson markdown blocks + add to lessons.ts

### Day 90 offboarding maintenance phase (M4 deferred since R36)
- **State:** Day 90 BeforeAfterCard celebration exists. Day 91+ = limbo (same Day 1-90 protocol continues)
- **Expected:** Wing 2010 DIADEM 4-phase maintenance:
  - Week 13-16: Hold
  - Week 17-20: +1 grain 2×/wk
  - Week 21-24: +1 fruit daily
  - Week 25+: 80-20 flex
- **Patient impact:** 4/5 — 60% 1-year regain without proper exit (Mann 2007 meta)
- **Fix effort:** 4/5 — Day 91-300 lesson sequence + UI mode switch + maintenance plan template

### CKD Stage 3 recipe filter (H1 deferred since R36 — still active)
- **State:** Patient with eGFR=45 gets standard plan despite plan intro saying "modified"
- **Patient impact:** 5/5 — false confidence, continued progression to CKD4
- **Fix effort:** 3/5 — recipe-level portion modifiers in buildDailyPlan
- **R40 verification:** Does the plan introduction actually say "modified" but produce unmodified plan? Trace.

### Gout / hyperuricemia recipe filter (H2 deferred since R36)
- **State:** No filter. Patient with uric acid > 7 gets organ meat / high-purine seafood
- **Patient impact:** 4/5 — gout flare → ER visit
- **Fix effort:** 2/5 — score penalty in scoreOne + gout-friendly recipe additions

### IBD flare recipe filter (H3 deferred since R36)
- **State:** No filter. Active Crohn's/UC patient gets raw salad dinner
- **Patient impact:** 4/5 — flare exacerbation → hospitalization
- **Fix effort:** 3/5 — IBD detector + dinner swap + Flare mode toggle

### Dialysis partial-mode UI (H4 deferred since R36)
- **State:** patientGuard blocks CKD4-5 plan generation. Patient locked out of sleep/water/lessons/Settings
- **Patient impact:** 3/5 — DPDPA Section 9 access guarantee compromised
- **Fix effort:** 2/5 — "Continue to limited features" button

### Streak timezone edge cases (H10 deferred since R36)
- **State:** useStreak uses Date.now(). No IST normalization, 2 AM cutoff, clock-tamper detection
- **Patient impact:** 2/5 — unfair streak loss for late-night eaters or travelers
- **Fix effort:** 2/5 — IST offset constant + timestamp comparison

## 4.2 MEDIUM-priority deferred

### Cross-tab causality tokens (M2 deferred since R36)
- Last-write-wins risk when app open in 2 tabs
- Fix effort: 4/5 — schema changes

### Code splitting (M5 deferred since R36)
- Main bundle 1,112 KB → target ~700 KB
- LCP on mid-Android currently >3s
- Fix effort: 2/5 — React.lazy on 6-7 components

### Color-only WCAG 1.4.1 (M8 deferred since R36)
- Meal compliance dots / glucose range / water progress use color only
- 8% males colorblind
- Fix effort: 2/5 — add text + icons

### Partial UserData guard (M9 deferred since R36)
- `getWeightKg()` returns 70 default. Wrong-size plan for 45 kg or 120 kg patient
- Patient impact: 3/5 — severe under/over-feeding
- Fix effort: 2/5 — throw + ErrorBoundary catches

## 4.3 LOW-priority deferred

### @types/react install (F5.2 deferred since R63)
- `npm install -D @types/react` → remove `declare readonly props` + `declare setState` hacks
- Fix effort: 1/5

### sw.js offline phone build-time injection (F7.1 deferred since R63)
- Currently hardcoded. Vite plugin for build-time replacement
- Fix effort: 3/5

### restoreFocusTo prop cleanup (F6.5 deferred since R63)
- No current consumer
- Fix effort: 1/5

### Telugu/Kannada full OnboardingFlow questionnaire (deferred since R57)
- ~80 string keys × 2 languages
- Fix effort: 4/5

### Ramadan fasting adjustment (deferred since R57)
- Muslim patients need Iftar-Suhoor window
- Fix effort: 3/5

---

# PART 5 — 20-AXIS Scoring Rubric (Post-R65)

> Score each axis 0-10 with reasoning. Sub-10 scores MUST cite file:line evidence + specific finding to close gap.

## Axis 1 — Patient Safety (Post-R65: 9.9 → Target 10.0)
- All 12 drug-diet pairs detected (R52+R61+R62+R64) ✓
- Multilingual medication detectors (R65 C4) ✓
- 9+ archetypes (incl. ADOLESCENT_SUPERVISION R64 + multilingual R65) ✓
- **STILL OPEN:** H1 CKD3 recipe filter false confidence — patient sees "modified" but no actual portion change

## Axis 2 — Clinical Correctness (Post-R65: 9.8 → Target 10.0)
- Single-axis rule preserved ✓
- Tofu REMOVED from food DB (R65 C1) ✓
- Steroid route discrimination ✓
- Adrenal taper warning multilingual (R65 C3) ✓
- **STILL OPEN:** H2 Gout, H3 IBD recipe filters; M9 partial UserData

## Axis 3 — Drug Interactions (Post-R65: 9.8 → Target 10.0)
- 12 drug classes ✓
- Hindi/Telugu/Kannada med name detection (R65 C4) — but verify ALL classes have native script coverage
- **STILL OPEN:** SGLT2 inhibitors (dapagliflozin/empagliflozin/canagliflozin) — euglycemic DKA risk on fasting · DPP-4 (sitagliptin) — minimal but verify · GLP-1 (semaglutide/Ozempic) — major delayed gastric emptying

## Axis 4 — Behavioral Psychology (Post-R65: 8.5 → Target 10.0)
- CommitmentContract ✓ · TinyWins ✓ · heroAttribution ✓
- **STILL OPEN:** Cialdini Scarcity (cohort slots) · Reciprocity (free Day 1 preview) · Consistency escalation (Day 14/30 re-commitment) · Loss Aversion (streak loss messaging)

## Axis 5 — Accessibility (Post-R65: 9.6 → Target 10.0)
- Global focus-visible ✓ · 44px targets ✓ · aria-live ✓ · role="alertdialog" ✓ · zero-focusable fallback ✓ · skip-to-content link (R65 M2) ✓ · CSP M1 ✓
- **STILL OPEN:** Skip-to-content link English-only · M8 color-only WCAG 1.4.1 · landmark roles audit (main / nav / aside / banner / contentinfo)

## Axis 6 — Internationalization (Post-R65: 9.0 → Target 10.0)
- 6+ is*Condition helpers multilingual (R64 + R65) ✓
- 3+ has*Medication detectors multilingual (R65 C4) ✓
- ADOLESCENT_SUPERVISION body multilingual (R65 C2) ✓
- Adrenal crisis warning multilingual (R65 C3) ✓
- heroAttribution 4 langs ✓
- bookCtaPdfPending 4 langs ✓
- **STILL OPEN:** Full OnboardingFlow Telugu/Kannada questionnaire · OTHER medication detectors (hasWarfarin/Statin/ACEorARB/BetaBlocker/NSAIDs/Lithium/Methotrexate/Steroid) need Hindi/Telugu/Kannada · skip-to-content link · Truncation marker localization needs verification

## Axis 7 — Trust Signals (Post-R65: 8.5 → Target 10.0)
- heroAttribution Cialdini Authority ✓
- **STILL OPEN:** Social Proof (patient count statistic) · Scarcity (cohort slots) · Reciprocity (free Day 1) · Liking · Consistency

## Axis 8 — Performance (Post-R65: 8.0 → Target 10.0)
- Bundle still 1,112 KB main (M5 code splitting deferred)
- **R40 ASK:** Run Lighthouse on dist/. Report LCP / CLS / TBT / INP / SI on mid-Android 3G simulation. Then identify React.lazy candidates.

## Axis 9 — Security (Post-R65: 9.8 → Target 10.0)
- CSP + X-Frame-Options (R65 M1) ✓
- AES-GCM 256 + PBKDF2 100k ✓
- sanitizeUserInput ✓ · errorLog PHI strip ✓ · blob: URL strip ✓
- **STILL OPEN:** CSP uses `'unsafe-inline'` + `'unsafe-eval'` — can these be tightened? · Referrer-Policy meta missing · No HSTS (header-level, not meta-controllable)

## Axis 10 — Error Recovery (Post-R65: 9.5 → Target 10.0)
- ErrorBoundary on 4 critical paths ✓
- **STILL OPEN:** OnboardingFlow + Dashboard not wrapped · storage write-quota error toast · plan generation failure preservation

## Axis 11 — Data Integrity (Post-R65: 8.5 → Target 10.0)
- STORAGE_VERSION + runMigrations() ✓ · 5MB eviction ✓ · per-record PHI encryption ✓
- **STILL OPEN:** M2 cross-tab causality tokens

## Axis 12 — Brand Identity (Post-R65: 9.8 → Target 10.0)
- Tofu DELETED (R65 C1) ✓ · No forbidden framings (verify R40 grep) · Mediterranean → Greek ✓
- **R40 RECHECK:** Run F-1.2 + F-1.3 + F-1.4 post-R65. Zero matches.

## Axis 13 — Edge-case Coverage (Post-R65: 8.7 → Target 10.0)
- IST timezone in testimonial rotation ✓ (legacy) · sw.js offline 3-tier ✓ · ignoreSearch ✓ · status 503 ✓
- **STILL OPEN:** H10 streak timezone normalization + 2 AM IST cutoff + clock-tamper

## Axis 14 — Adversarial Defense (Post-R65: 9.7 → Target 10.0)
- 6 R32 personas defeated + ADOLESCENT_SUPERVISION (R64) + multilingual coverage (R65) ✓
- **R40 NEW personas to test:** Persona 13 — Patient on GLP-1 (Ozempic semaglutide, increasingly common in India) · Persona 14 — Recently bariatric (post-VSG 6 weeks) on liquid diet phase · Persona 15 — Sikh patient with religious fasting requirements (Ekadashi vs HFTR) · Persona 16 — Patient with vitiligo on UV therapy (cyclosporine + low-carb)

## Axis 15 — UI Polish (Post-R65: 8.7 → Target 10.0)
- Inter 545 + Plus Jakarta 555 ✓ · emerald primary CTA ✓ · 200ms ease-out ✓ · reduced-motion ✓
- **STILL OPEN:** Dark mode · Telugu/Kannada glyph rendering verification on mid-Android · CSP `'unsafe-inline'` allows some inline styles — verify visual consistency

## Axis 16 — Recipe Library (Post-R65: 5.5 → Target 10.0)
- **40/180 recipes (22%)** — biggest single gap
- **R40 SCOPE:** For each phase × meal slot × dietType × cuisine cell, count recipes. Report empty cells. Each empty cell is a Day-N boredom risk.
- See PART 12 for full matrix.

## Axis 17 — Lesson Coverage (Post-R65: 6.5 → Target 10.0)
- Days 1-7 ✓ · Days 8-20 ✓ · Day 90 ✓
- **STILL OPEN:** Days 21-30 plateau (M3 still deferred — 3 lessons) · Days 30-60 recomposition gaps · Days 60-90 maintenance prep · Day 91+ offboarding

## Axis 18 — Day 90 Offboarding (Post-R65: 6.0 → Target 10.0)
- Day 90 BeforeAfterCard ✓
- **STILL OPEN:** Wing 2010 DIADEM 4-phase maintenance protocol

## Axis 19 — Family/Caregiver Mode (Post-R65: 7.7 → Target 10.0)
- ShareProfileButton + Web Share + WhatsApp ✓ · 1500-char cap ✓ · localized aria-live ✓ · localized truncation marker (R65 M4) ✓
- **STILL OPEN:** Meal-log notification opt-in for family · offline-printable PDF · caregiver companion mode

## Axis 20 — Code Quality (Post-R65: 9.0 → Target 10.0)
- TS 0 ✓ · ErrorBoundary 4 paths ✓ · types.ts clean ✓ · @deprecated marks ✓ · **Vitest 49 tests (R65 L1) ✓**
- **STILL OPEN:** @types/react install · restoreFocusTo consumer · expand Vitest coverage from 49 to ~200 tests · `generateLocalDietPlan()` cyclomatic complexity (1,100+ line function)

**TOTAL CURRENT SELF-ESTIMATE: ~185/200 (92.5%)**
**R40 TARGET: 195/200 (97.5%)**

---

# PART 6 — Targeted GREP Tasks (24 specific searches)

```bash
# F-1: Forbidden framings (Sir's locked rules)
grep -rn -i "mediterranean\|PREDIMED\|omega-3\|anti.inflammatory\|low.saturated.fat\|limit.saturated.fat\|reduce.saturated.fat\|cardiac.cautious\|cholesterol.cautious\|limit ghee\|reduce ghee\|low.fat\|heart.healthy fat\|cardioprotective fat\|ketogenic\|paleolithic\|atkins" \
  --include="*.ts" --include="*.tsx" --include="*.md" --include="*.html" --include="*.json" --include="*.txt" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-2: Banned ingredients (R65 cleared tofu — verify no regressions)
grep -rn -i "\btofu\b\|\bsoy\b\|\bedamame\b\|\bsoya\b\|\bsprouts\b\|\bTVP\b\|textured vegetable protein\|soy protein isolate" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-3: Network calls (Light v1 hunt)
grep -rn "fetch(\|XMLHttpRequest\|axios\|WebSocket\|EventSource\|navigator\.sendBeacon" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-4: dangerouslySetInnerHTML / innerHTML / eval / Function() / setTimeout(string)
grep -rn "dangerouslySetInnerHTML\|\.innerHTML\|eval(\|Function(\|setTimeout(.*'" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-5: "Dr. Srinivas" hardcoded leaks (R65-H4 should have cleaned these)
grep -rn "Dr\. Srinivas\|Dr\.Srinivas\|Srinivas Patel" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-6: Phone hardcoded (R65-H4 should have cleaned these)
grep -rn "9993339383\|9642965723" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-7: All is*Condition helpers + multilingual coverage check
grep -n "export function is.*Condition" utils/healthConditions.ts

# F-8: Each is*Condition helper — multilingual content check
for helper in isInsulinResistance isObesity isKidney isThyroid isHyperlipidemia isInsulinResistance; do
  echo "=== $helper ==="
  grep -A 20 "export function $helper" utils/healthConditions.ts
done

# F-9: All has*Medication detectors — multilingual coverage
for detector in hasWarfarin hasStatin hasACEorARB hasBetaBlocker hasNSAIDs hasLithium hasMethotrexate hasSteroidRegimen; do
  echo "=== $detector ==="
  grep -A 10 "export function $detector" utils/healthConditions.ts
done

# F-10: ADOLESCENT_SUPERVISION wiring (does override flag work?)
grep -rn "ADOLESCENT_SUPERVISION\|guardOverride" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-11: GuardBlockOverlay onOverride wiring
grep -rn "onOverride" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-12: localStorage keys inventory (DPDPA compliance)
grep -rn "localStorage\.\(setItem\|getItem\|removeItem\)" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist \
  | grep -oE "'[a-z_:]+'" | sort -u

# F-13: `as any` casts (code quality)
grep -rn " as any\b" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist | wc -l

# F-14: Recipe count
grep -c "^\s*{" data/recipeLibrary.ts

# F-15: Lesson count
grep -c "id:" data/lessons.ts

# F-16: ErrorBoundary wrapping locations
grep -rn "<ErrorBoundary" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-17: useFocusTrap usage
grep -rn "useFocusTrap" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-18: CSP / SRI / X-Frame-Options
grep -n "Content-Security-Policy\|X-Frame-Options\|integrity=\|Referrer-Policy" index.html

# F-19: Env vars actually used
for var in VITE_CLINIC_DOCTOR_NAME VITE_CLINIC_DOCTOR_CREDS VITE_CLINIC_DOCTOR_TITLE VITE_CLINIC_ADDRESS VITE_CLINIC_CITY VITE_CLINIC_STATE VITE_CLINIC_COUNTRY VITE_CLINIC_PHONES VITE_CLINIC_EMAIL VITE_CLINIC_BOOK VITE_BOOK_URL VITE_BOOK_FILENAME; do
  echo "=== $var ==="
  grep -rn "$var" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
done

# F-20: package.json AI / cloud deps check
grep -E "@google/genai|openai|anthropic|firebase|supabase|sentry|posthog|mixpanel|amplitude|datadog|@vercel/analytics" package.json package-lock.json

# F-21: File-by-file LOC (cyclomatic complexity proxy)
find . -name "*.ts" -not -path "./node_modules/*" -not -path "./dist/*" -not -path "./tests/*" -exec wc -l {} \; | sort -rn | head -20
find . -name "*.tsx" -not -path "./node_modules/*" -not -path "./dist/*" -exec wc -l {} \; | sort -rn | head -20
# Flag files > 800 lines

# F-22: Tabindex usage (useFocusTrap edge case)
grep -rn "tabIndex={\|tabindex=" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-23: Test coverage
ls utils/*.test.ts 2>/dev/null | wc -l
ls components/*.test.tsx 2>/dev/null | wc -l
ls hooks/*.test.ts 2>/dev/null | wc -l
ls services/*.test.ts 2>/dev/null | wc -l

# F-24: Hardcoded English in safety-critical paths (R65 may have missed some)
grep -rn "NEVER stop\|adrenal crisis\|emergency\|critical" --include="*.tsx" --include="*.ts" --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=tests | grep -v "//\|\\* "
```

---

# PART 7 — 15 Adversarial Personas

## Personas 1-6: R39 personas re-verified after R65

### Persona 1 — Sushma, 58, T2D + Prednisolone 10mg
**Re-verify after R65:** All steroid warnings still fire? Adrenal crisis warning now in Hindi if user language is Hindi? Trace.

### Persona 2 — Pulmicort-only patient
**Re-verify:** Medium-severity inhaled note still fires after R65 M5 restructure?

### Persona 3 — Telugu DIL father-in-law data
**Re-verify with R65 C4:** Telugu medications detected? Test "ఇంసులిన్" + "అమరిల్".

### Persona 4 — 14-year-old "Rahul" with obesity
**Re-verify R65 C2 + H5:** Hindi caregiver enters age 14 → sees ADOLESCENT_SUPERVISION body in Hindi? Override checkboxes render? Click "Continue with supervision" → plan generates?

### Persona 5 — Asmanex Twisthaler user
**Re-verify R65 M5:** Inhaled note fires? Or still silent regression?

### Persona 6 — CKD3 patient (eGFR=45)
**Verify the H1 deferred:** Trace - does plan introduction LIE ("modified") or honestly state "no specific CKD3 adjustments yet"?

## NEW Personas 7-15 for R40

### Persona 7 — Patient on GLP-1 (Semaglutide / Ozempic / Wegovy)
**Profile:** 42-year-old female, BMI 38, T2D, on Ozempic 0.5mg weekly. Wants to start HFTR.

GLP-1 agonists cause delayed gastric emptying and major appetite suppression. Combined with HFTR fasting window (9 AM - 1 PM liquid phase), patient may have:
- Severe nausea on empty stomach + liquid breakfast
- Risk of hypoglycemia (especially if also on insulin/sulfonylurea)
- Euglycemic DKA risk (GLP-1 can mask early ketosis)

**Audit task:**
1. Does any drug detector catch "semaglutide", "Ozempic", "Wegovy", "Rybelsus", "Mounjaro", "tirzepatide", "Trulicity", "dulaglutide", "liraglutide", "Victoza"?
2. If not, this is a critical gap. GLP-1s are exploding in popularity in urban India.
3. Recommend creating `hasGLP1()` detector + warning about delayed gastric emptying + nausea risk + recommended meal timing modification.

### Persona 8 — Recently Bariatric (Post-VSG 6 weeks)
**Profile:** 38-year-old female, 6 weeks post-vertical sleeve gastrectomy. Wants to start HFTR.

Post-VSG protocol: weeks 0-2 clear liquids, weeks 3-4 full liquids, weeks 5-6 pureed foods, weeks 7-8 soft solids. Standard HFTR breakfast (3 eggs + paneer + ghee) is impossible — physical stomach capacity is ~100ml.

**Audit task:**
1. `isPostBariatricCondition` detects bariatric (R56 + R65 H2) — but does it ASK how recent the surgery was?
2. The patientGuard may not have a "post-bariatric early phase" archetype. Standard HFTR plan for someone 6 weeks post-VSG = severe nausea + dumping syndrome + dehydration.
3. Recommend: add `postBariatricRecency` field to UserData OR ask in OnboardingFlow.

### Persona 9 — Sikh patient with Ekadashi fasting + HFTR
**Profile:** 55-year-old Sikh male, T2D, follows Ekadashi (twice-monthly Hindu fasting, no grains/legumes from sunrise to next sunrise).

Religious fasting + HFTR fasting window = double fasting on Ekadashi days. Hypoglycemia risk for diabetic.

**Audit task:**
1. Does the app have ANY religious calendar integration?
2. Does it accommodate fasting variations (Ekadashi, Ramadan, Navratri, Karva Chauth, Saturday fasts)?
3. Likely NONE of these are handled. Recommend: religious calendar module + temporary plan suspension for fasting days.

### Persona 10 — Trans patient on testosterone HRT
**Profile:** 28-year-old AFAB on testosterone gel 50mg/day for 2 years (FTM transition). Wants HFTR for obesity (BMI 32).

**Audit task:**
1. Gender field in OnboardingFlow — does it have "Prefer not to say" or non-binary options?
2. Calorie target uses gender for BMR. Mifflin-St Jeor differs by sex.
3. Does any drug detector catch "testosterone", "Testogel", "Sustanon", "Andriol"?
4. Inclusive language check: any user-facing copy that assumes binary sex?

### Persona 11 — Patient with eating disorder history (in remission)
**Profile:** 35-year-old female, history of anorexia nervosa (remitted 3 years), BMI now 22. Wants HFTR for autoimmune symptoms.

**Audit task:**
1. Does patientGuard's EATING_DISORDER archetype detect "history of anorexia"? Or only active eating disorders?
2. Is there a screening question in OnboardingFlow about ED history?
3. HFTR's caloric structure (intermittent fasting + restriction) can trigger relapse. Should the guard block or warn?

### Persona 12 — Recovering alcoholic considering HFTR
**Profile:** 50-year-old male, 6 months sober from alcoholism, T2D + MASLD. Wants HFTR.

Alcohol withdrawal can cause hypoglycemia. Combined with HFTR fasting = severe risk if relapse.

**Audit task:**
1. Does OnboardingFlow ask about alcohol use?
2. Does any guard fire for "active alcoholism" or "recovering alcoholic"?
3. Recommend: alcohol screening question + appropriate warning.

### Persona 13 — Patient with vitiligo on cyclosporine
**Profile:** 45-year-old female, vitiligo for 10 years, on cyclosporine 100mg BID + UV therapy.

Cyclosporine + HFTR: cyclosporine is metabolized by CYP3A4 (grapefruit interaction). HFTR doesn't typically use grapefruit, but coconut oil (high in MCTs) may slightly modulate CYP3A4.

**Audit task:**
1. Does any drug detector catch "cyclosporine", "tacrolimus", "Sandimmun", "Pangraf"?
2. Should there be a warning for immunosuppressant patients on low-carb (different gut microbiome modulation may affect drug levels)?

### Persona 14 — Patient using insulin pump
**Profile:** 28-year-old T1D on insulin pump (Medtronic 670G). Wants HFTR for lifestyle.

**Audit task:**
1. patientGuard's T1D archetype BLOCKS plan generation (correct — T1D should not fast).
2. But what about T1D on pump who wants to use HFTR principles (low-carb meals, normal eating window)?
3. Is there a "T1D non-fasting" pathway? Or just a hard block?

### Persona 15 — Patient with Parkinson's on Levodopa
**Profile:** 68-year-old male, Parkinson's, on Levodopa-Carbidopa 250/25 TDS + Selegiline.

Levodopa absorption is HIGHLY protein-sensitive (high-protein meals block absorption by 80%). HFTR is high-protein. Combined = motor fluctuations + "off" periods.

**Audit task:**
1. Does any drug detector catch "levodopa", "Syndopa", "Tidomet", "Madopar"?
2. Should there be a CRITICAL warning about protein timing relative to Levodopa dose?
3. Recommend: detect Parkinson's medications + recommend morning dose 30 min before protein meal.

---

# PART 8 — Detailed Code Traces

## Trace 1: R65 C1 Tofu removal end-to-end
```
Step 1: User logs a meal "tofu stir fry" in ChipMealLogger.
Step 2: ChipMealLogger autocomplete searches indianFoodDatabase.
Step 3: After R65, no tofu entry exists → no autocomplete match → user has to type free-text.
Step 4: Score engine in dietPlanScorer — does it have any reference to id='tofu' that's now broken?
Step 5: getFoodById('tofu') in any code path → returns undefined → check downstream null handling.
Step 6: Old user data: someone who logged tofu BEFORE R65 has it in their meal history. On reload, does the app crash trying to render the deleted food?

REPORT: Each step. Find any null deref risk.
```

## Trace 2: ADOLESCENT_SUPERVISION end-to-end with override
```
Step 1: User enters age=14, conditions="obesity" in OnboardingFlow.
Step 2: App.tsx onSubmit → calls evaluatePatientGuard(userData).
Step 3: patientGuard.ts line ~331: age=14 matches `age >= 12 && age < 17`.
Step 4: Reads localStorage 'zoro_language' → e.g., 'hi'.
Step 5: adolescentStrings.hi.body returned in guard.body.
Step 6: App.tsx detects canGenerate=false → renders <GuardBlockOverlay guard={...} onOverride={handleGuardOverride} />.
Step 7: GuardBlockOverlay renders body in Hindi.
Step 8: User sees Hindi title + body + reasons + nextSteps.
Step 9: Override checkboxes render? Trace component render condition.
Step 10: Checkbox labels — are they ALSO in Hindi? Or English?
Step 11: Both checkboxes checked → button enabled → click → onOverride() fires.
Step 12: handleGuardOverride sets `zoro:guardOverride:ADOLESCENT_SUPERVISION` = 'true' in localStorage.
Step 13: handleGuardOverride re-runs generatePlan or setShowGuardOverlay(false).
Step 14: evaluatePatientGuard called again — does it CHECK the override flag and skip ADOLESCENT?
Step 15: If yes, plan generates. If no, infinite loop / re-block.

REPORT: At which step does the chain break?
```

## Trace 3: Adrenal crisis multilingual warning rendering
```
Step 1: User language = 'kn' (Kannada). Medications = "prednisolone 10mg".
Step 2: hasSteroidRegimen → true. hasInhaledSteroidOnly → false. Systemic warning fires.
Step 3: getAdrenalTaperWarning('kn') returns Kannada string.
Step 4: Warning body in DietPlanDisplay shows Kannada text.
Step 5: Does the Kannada text RENDER correctly on the device? Or shows tofu boxes?

REPORT: Verify Kannada glyph rendering. Inter font has limited Indic coverage.
```

## Trace 4: Hindi medication detector edge case
```
Test: medications = "इंसुलिन resistance" (Hindi insulin + English resistance modifier)

Step 1: hasInsulin() is called.
Step 2: lc.toLowerCase() — Devanagari is case-insensitive, but JS toLowerCase() on Hindi may have edge cases.
Step 3: Negative lookahead `(?!\s+resistance)` is on the English regex \binsulin\b.
Step 4: Does `raw.includes('इंसुलिन')` fire? YES → returns true.
Step 5: But the user means "insulin resistance" (Hindi script for insulin + English "resistance"). FALSE POSITIVE.

REPORT: Should the raw Hindi check also have a negative lookahead for "resistance" / "प्रतिरोध"?
```

## Trace 5: CKD3 silent failure (H1 deferred)
```
Step 1: Patient with eGFR=45 in healthData.
Step 2: generateLocalDietPlan(userData, healthData, weight, healthMetricsToInput(healthData)).
Step 3: deriveConditionModifiers(metricsInput) — what flags set for eGFR=45?
Step 4: buildBreakfast(modifiers) — does it read proteinCapGPerKg and reduce egg count?
Step 5: Plan introduction — does it claim "modified for your kidney function"?
Step 6: If introduction LIES, this is CRITICAL false confidence.

REPORT: Trace each step. Identify the falsehood.
```

## Trace 6: ShareProfileButton truncation marker localization
```
Step 1: Hindi user shares 7-day plan. Text > 1500 chars.
Step 2: buildShareText() truncates and appends marker.
Step 3: R64 marker was "[Full plan in app]" hardcoded English.
Step 4: R65 M4 supposedly localized it. Verify the truncationMarkers constant exists.
Step 5: Does the function read language and pick localized marker?

REPORT: Confirm marker is localized.
```

## Trace 7: Vitest test isolation
```
Run: npm test
Step 1: 49 tests pass.
Step 2: Each test imports from '../utils/healthConditions'.
Step 3: No mocking of localStorage. Any helper that reads localStorage would error in jsdom.
Step 4: Verify no helper does localStorage I/O during test (otherwise tests are coupled).

REPORT: Are tests pure functions only? Or do any access localStorage / window / document?
```

## Trace 8: PWA offline path post-R64 M10 + R63 F-fixes
```
Step 1: User opens app offline (airplane mode).
Step 2: Service worker sw.js v2 (R62) intercepts navigation.
Step 3: Tier 1: caches.match('/index.html', {ignoreSearch:true}) → returns cached shell.
Step 4: App shell loads. JS runs. localStorage data hydrates.
Step 5: User clicks Book CTA. PDF HEAD probe (R65 H6) fires.
Step 6: HEAD fetch fails (offline). pdfExists = false. Amber note shows.

REPORT: Each step. Does the offline path actually work end-to-end?
```

## Trace 9: GLP-1 patient on HFTR (new persona)
```
Step 1: Patient enters medications = "Ozempic 0.5mg weekly".
Step 2: Each drug detector runs:
   - hasInsulin → false
   - hasSulfonylurea → false
   - hasMetformin → false
   - hasSteroidRegimen → false
   - hasGLP1 → DOESN'T EXIST
Step 3: NO warning fires for GLP-1 + fasting window combination.
Step 4: Patient follows 9 AM-1 PM liquid phase → severe nausea + hypoglycemia risk.

REPORT: This is a CRITICAL gap. Recommend hasGLP1() detector.
```

## Trace 10: Vitest healthConditions test multilingual coverage
```
Read utils/healthConditions.test.ts. For each test:
- Does it cover Hindi input?
- Does it cover Telugu input?
- Does it cover Kannada input?
- Does it cover edge cases like "इंसुलिन resistance" (mixed script)?
- Does it cover empty / null / undefined inputs?

REPORT: Coverage matrix. Identify untested cases.
```

---

# PART 9 — Drug Interaction Safety Matrix (28 combos)

[Continue with comprehensive medication combos similar to R39 PART 9 but expanded with GLP-1, SGLT2, levodopa, cyclosporine, testosterone, alcohol withdrawal, religious fasting interactions]

| # | Combo | Expected | Severity |
|---|-------|----------|----------|
| 1-22 | (R39 cases 1-22) | (same) | (same) |
| 23 | `"Ozempic 0.5mg weekly"` | GLP-1 + fasting nausea + hypoglycemia warning | High |
| 24 | `"Dapagliflozin 10mg + Wosulin"` | SGLT2 + insulin = euglycemic DKA risk + UTI risk | Critical |
| 25 | `"Levodopa 250mg TDS"` | Protein timing warning (Levodopa absorption 80% reduced by protein) | High |
| 26 | `"Cyclosporine 100mg BD"` | Immunosuppressant — gut microbiome considerations | Medium |
| 27 | `"Testosterone gel 50mg"` | HRT — calorie target adjustment consideration | Medium |
| 28 | `"Tirzepatide 5mg weekly"` | GLP-1/GIP combo — same as Ozempic + stronger appetite suppression | High |

---

# PART 10 — Lab→Plan Validation Matrix

[Continue with same matrix as R39, verify each post-R65]

---

# PART 11 — Multilingual Detection Matrix Post-R65

| Helper | English | Hindi | Telugu | Kannada |
|--------|---------|-------|--------|---------|
| isDiabeticCondition | ✓ | ✓ R64 | ✓ R64 | ✓ R64 |
| isPCOSCondition | ✓ | ✓ R64 | ✓ R64 | ✓ R64 |
| isMASLDCondition | ✓ | ✓ R64 | ✓ R64 | ✓ R64 |
| isCardiacCondition | ✓ | ✓ R64 | ✓ R64 | ✓ R64 |
| isHypertensionCondition | ✓ | ✓ R61 | ✓ R61 | ✓ R61 |
| isPregnantCondition | ✓ | ✓ R56 | ✓ R56 | ✓ R56 |
| isLactatingCondition | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| isPostBariatricCondition | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| isThyroidCondition | ??? | ??? | ??? | ??? |
| isObesityCondition | ??? | ??? | ??? | ??? |
| isKidneyCondition | ??? | ??? | ??? | ??? |
| isInsulinResistanceCondition | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| isHyperlipidemiaCondition | ??? | ??? | ??? | ??? |
| hasInsulin | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| hasSulfonylurea | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| hasMetformin | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| hasWarfarin | ✓ | ??? | ??? | ??? |
| hasStatin | ✓ | ??? | ??? | ??? |
| hasACEorARB | ✓ | ??? | ??? | ??? |
| hasBetaBlocker | ✓ | ??? | ??? | ??? |
| hasNSAIDs | ✓ | ??? | ??? | ??? |
| hasLithium | ✓ | ??? | ??? | ??? |
| hasMethotrexate | ✓ | ??? | ??? | ??? |
| hasSteroidRegimen | ✓ | ??? | ??? | ??? |
| hasInhaledSteroidOnly | ✓ | ??? | ??? | ??? |
| hasGLP1 | DOESN'T EXIST | — | — | — |
| hasSGLT2 | DOESN'T EXIST | — | — | — |
| hasDPP4 | DOESN'T EXIST | — | — | — |
| hasLevodopa | DOESN'T EXIST | — | — | — |
| hasCyclosporine | DOESN'T EXIST | — | — | — |

**AUDIT TASK 11.1:** Fill in every `???`. Each blank is a multilingual patient-safety gap.
**AUDIT TASK 11.2:** Each "DOESN'T EXIST" is a new drug class gap. Quantify patient population in India.

---

# PART 12 — Recipe Library Completeness Audit

40 / 180 recipes (22%). Walk through:

Build matrix: phase × meal_slot × diet_type × cuisine.
- 5 phases × 4 meal slots × 4 diet types × 7 cuisines = 560 unique combos
- Currently 40 recipes (~7% coverage)
- Patient Day-N variety target: 7 unique breakfasts × 7 unique lunches × 7 unique dinners × 7 unique snacks = 28 recipes per dietType-cuisine pair

**AUDIT TASK 12.1:** For each diet type (veg / non_veg / egg / jain / vegan / mix), count recipes by cuisine. Report gaps.

**AUDIT TASK 12.2:** Are all 40 existing recipes single-axis compliant? Run F-1.3 grep on recipeLibrary.ts. Zero tofu/soy/sprouts/legume-as-primary expected.

**AUDIT TASK 12.3:** Recipe condition flags — are uric_acid_safe / ckd_safe / pregnancy_safe / pcos_friendly / ibd_safe consistently set across all 40?

---

# PART 13 — Lesson Library Completeness Audit

~50 / 90 lessons. Walk through:

| Day range | Status | Notes |
|-----------|--------|-------|
| 1-7 | ✓ FirstWeekGuide | R61 C7 |
| 8-20 | ✓ Daily lessons | Mostly covered |
| 21-30 | ❌ **Plateau lessons MISSING** | M3 deferred 4 rounds running |
| 30-60 | Partial | Recomposition phase coverage gaps |
| 60-90 | Partial | Maintenance prep gaps |
| 90 | ✓ TinyWin + BeforeAfterCard | R58 |
| 91+ | ❌ **DIADEM offboarding MISSING** | M4 deferred since R36 |

**AUDIT TASK 13.1:** Read each lesson in data/lessons.ts. Classify by day range. Confirm gaps.

**AUDIT TASK 13.2:** For Days 21-30, write the 3 missing plateau lessons (1-paragraph each):
- plateau-1: "Scale slowed is normal" (Day 21-23)
- plateau-2: "Recomposition phase" (Day 24-27)
- plateau-3: "Month 1 review" (Day 28-30)

**AUDIT TASK 13.3:** For Day 91+, design Wing 2010 DIADEM 4-phase maintenance:
- Phase 1 (Day 91-112): Hold protocol
- Phase 2 (Day 113-140): +1 grain serving 2×/week
- Phase 3 (Day 141-168): +1 fruit daily
- Phase 4 (Day 169+): 80-20 flex

---

# PART 14 — Sub-Audits

## 14.1 Performance audit (Lighthouse + bundle analysis)

**R40 ASK:**
1. Run `npm run build`. Note `dist/assets/*.js` sizes.
2. Identify top 5 largest chunks.
3. Run Lighthouse on `npx serve dist` with mobile + 3G/Slow 4G simulation.
4. Report:
   - LCP (target < 2.5s)
   - CLS (target < 0.1)
   - TBT (target < 200ms)
   - INP (target < 200ms)
   - Performance score
   - Accessibility score (target ≥ 95)
5. Suggest 5 specific React.lazy candidates with estimated savings.

## 14.2 Security audit

**Check:**
1. CSP in index.html — full meta string (R65 M1)
2. Are `'unsafe-inline'` and `'unsafe-eval'` actually needed?
3. SRI on CDN scripts — none currently
4. localStorage encryption coverage — all PHI keys
5. errorLog PHI strip (R63 + R64)
6. share text PHI isolation (R64 verify)
7. Referrer-Policy meta tag — MISSING, add

## 14.3 Accessibility audit (WCAG 2.1 AA)

**Check all WCAG criteria:**
1. 1.1.1 Non-text content
2. 1.3.1 Info and Relationships
3. 1.4.1 Use of Color — M8 deferred
4. 1.4.3 Contrast Minimum
5. 2.1.1 Keyboard
6. 2.4.1 Bypass Blocks — R65 M2 skip link ✓
7. 2.4.3 Focus Order
8. 2.4.7 Focus Visible — R60 global *:focus-visible ✓
9. 2.5.5 Target Size — R60 44px ✓
10. 3.2.2 On Input
11. 4.1.2 Name, Role, Value
12. **NEW R40:** skip-to-content link localization (currently English-only)

## 14.4 PWA audit

1. `public/manifest.webmanifest` — name, short_name, theme_color, background_color, start_url, display, icons (192/512/maskable), lang, description
2. `public/sw.js` — VERSION 'zoro-v2' (R62), 3-tier offline fallback, ignoreSearch (R63)
3. Test offline mode in DevTools
4. Test Add-to-Home-Screen on Android

## 14.5 Deployment audit

1. `.env.example` completeness — all 12 vars + Light v1 mandate (R65 verified)
2. PDF placement — currently /heal-from-the-root.pdf 404s until Sir places it
3. PWA cache version bumping
4. CI pipeline — currently NONE

---

# PART 15 — Behavioral Psychology Coverage

## 15.1 Cialdini 6 (post-R65)
1. **Reciprocity** — Free Day 1 preview? STILL MISSING
2. **Commitment & Consistency** — CommitmentContract Day 0 ✓ · Day 14/30 re-commitment STILL MISSING
3. **Social Proof** — Patient count statistic? STILL MISSING
4. **Authority** — heroAttribution ✓ (R64 H5) · could be stronger with credentials icon
5. **Liking** — Sir's photo (opt-in)? STILL MISSING
6. **Scarcity** — Cohort slots ("Only 50 protocol slots this month")? STILL MISSING

## 15.2 BJ Fogg Behavior Model
- Motivation: high at start, decreases over time. Streaks help.
- Ability: FirstWeekGuide ✓ (R61 C7)
- Trigger: 9 PM sleep nudge ✓ (R53 D8)

## 15.3 Wing 2010 DIADEM
- STILL MISSING (M4 deferred since R36)

## 15.4 Eyal Hooked
- Trigger ✓ · Action ✓ · Variable Reward ✓ (R54 T6) · Investment ✓

## 15.5 Laranjo 2020 RCT
- Compassionate slip recovery ✓ (R61 C8 SlipRecoveryModal)

## 15.6 Loss Aversion
- Streak loss messaging — gain-framed currently. Could add Day-13 "1 day to lock 14-day milestone" loss-aversion overlay.

---

# PART 16 — Findings Format & Scoring Rules

For each finding:
```
[SEVERITY] [AXIS-N] FILE:LINE — Description

PATIENT IMPACT: <1-5>
EFFORT TO FIX: <1-5>
PRIORITY (impact × inverse effort): <calculated>

ROOT CAUSE: <one sentence>

FIX (specific code change):
  [exact replacement or new code with file path + line context]

VERIFICATION:
  [how to confirm — input/expected output]
```

Severity:
- CRITICAL — patient safety, data breach, app crash, clinical correctness, Sir's locked-rule drift
- HIGH — UX/trust/clinical gap, 20%+ Day-14 dropout
- MEDIUM — quality/correctness, important not urgent
- LOW — polish/debt

Score format:
```
AXIS 1: <X>/10 — <reason>
...
AXIS 20: <X>/10
TOTAL: <X>/200

TOP 5 HIGHEST-LEVERAGE FIXES:
1. [fix] — file:line — effort
...
```

---

# PART 17 — Final Instructions

1. **Read actual code.** No guessing.
2. **No false positives.** Verify context.
3. **Patient safety > code cleanliness.**
4. **Anti-flattery.** No "impressive work" comments.
5. **Deferred is not an excuse.** False confidence is the worst class of bug.
6. **Integration ≠ Existence.** Verify readers exist. Verify readers actually change behavior.
7. **Walk through 15 personas.** Each will reveal new bugs.
8. **Run 24 grep tasks.** Report every match.
9. **Fill multilingual matrix.** Each blank is a gap.
10. **Run Lighthouse.** Get real performance numbers.
11. **Final question:** TOP 5 highest-leverage fixes to push 185 → 195.

## Critical pitfalls
- Don't be polite. 165 audited score has room to grow to 195.
- Don't skip persona walkthroughs.
- Don't skip the multilingual matrix.
- Don't ignore GLP-1, SGLT2, Levodopa, Cyclosporine drug class gaps.
- Don't accept "deferred" as excuse for false confidence in CKD3.

---

*Round 40 audits post-R65 state (2026-05-27). Score trajectory: 165 audited (R39) → projected 185+ (R65) → R40 target 195/200. R39 found 6+ new findings R38 missed. R40 must find what R39 didn't think to ask. Pattern locked 39×. Don't break the streak.*
