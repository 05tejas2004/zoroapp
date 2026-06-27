# 🏆 CODEBUFF ROUND 39 — ULTIMATE PERFECTION AUDIT (POST-R64)
## Claude + DeepSeek Combined Intelligence Challenge

> **Mission:** Push Zoro NutriDiet from projected ~178/200 (post-R64) to ≥195/200 by finding every remaining gap that 38 prior audit rounds and 64 patches have missed.
>
> **Pattern locked 38×:** every audit angle finds NEW bugs that previous rounds missed. R38 found 25 issues. R64 closed all 25. **Round 39's job is to find what R38 didn't even think to look for.**
>
> **Anti-flattery clause (CRITICAL):** Do NOT PASS politely. Do NOT celebrate prior work. Do NOT say "this is impressive" or "great progress." Every gap from 10/10 on any axis MUST come with a concrete finding at `file:line` with a code-level fix. Score with math, not encouragement. If you find ZERO issues on an axis, write "None found after review — [axis] passes" and continue. Silence is not acceptable.
>
> **Scope:** Complete app codebase at `C:\Users\Drsri\Desktop\zoro-app`. React 19 + TypeScript 5.8 + Vite 6 + Tailwind 4 + PWA. ~58,000 LOC. 100+ React components. 40 recipes. 50 lessons. 4 languages (English / Hindi / Telugu / Kannada).
>
> **Output format:** Detailed findings in the specified template (Part 14), full 20-axis score with reasoning, top 5 highest-leverage fixes ranked by patient impact × inverse effort.

---

## TABLE OF CONTENTS

- PART 0 — App Identity & Stakes
- PART 1 — Sir's LOCKED Clinical Framework (forbidden framings, banned ingredients, identity, architecture mandate)
- PART 2 — Full Architecture Snapshot (files, components, services, utils, hooks, data)
- PART 3 — What R64 Just Shipped (regression check all 25 R38 findings)
- PART 4 — What is STILL Deferred (R65 candidates with patient impact)
- PART 5 — 20-AXIS Scoring Rubric (post-R64 self-estimates + what 10/10 requires per axis)
- PART 6 — Targeted GREP Tasks (12 specific searches)
- PART 7 — 12 Adversarial Personas (6 new + 6 from R38 to re-test)
- PART 8 — Detailed Code Traces (8 logic paths)
- PART 9 — Drug Interaction Safety Matrix (20+ combos)
- PART 10 — Lab→Plan Modification Validation Matrix
- PART 11 — Multilingual Condition Detection Matrix (4 langs × all is*Condition helpers)
- PART 12 — Performance / Security / Accessibility / PWA / Deployment Sub-Audits
- PART 13 — Behavioral Psychology Coverage (Cialdini 6 + Fogg + Wing + Eyal)
- PART 14 — Findings Format & Scoring Rules
- PART 15 — Final Instructions

---

# PART 0 — App Identity & Stakes

## 0.1 App
- **Name:** Zoro NutriDiet
- **Tagline:** Heal From The Root (HFTR)
- **Author:** Dr. Srinivas Patel Punyala — Clinical Nutritionist · Lifestyle Medicine — 9993339383 / 9642965723 — Davanagere, Karnataka, India
- **Target patient:** Indian adults age 30-70 with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI / CKD Stages 1-3
- **Languages:** English (primary) · Hindi (parity) · Telugu (partial — condition helpers from R64, full questionnaire still gap) · Kannada (same as Telugu)
- **Devices:** Mid-range Android primary (Samsung M-series / Redmi Note 10-13 / Realme Narzo) · 4G LTE connectivity · low digital literacy assumed · 4 GB RAM constraint typical · Chrome 100+ / Samsung Internet 19+
- **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · Lucide icons · Service Worker PWA · IndexedDB for key storage · Web Crypto AES-GCM 256 with PBKDF2 100k iterations for PHI encryption · No backend · No analytics · No telemetry
- **Bundle (post-R64):** 1,112 KB main + 517 KB pdf lazy chunk. Target: ~700 KB main via M5 code splitting (still deferred).
- **Architecture mandate:** **Light v1 — ZERO AI / ZERO API / ZERO cloud.** OpenFoodFacts barcode lookup = ONLY permitted external (open data, not AI inference).
- **Compliance:** DPDPA Section 9 (India Personal Data Protection Act 2023) — encrypted at rest, right-to-erasure implemented (R56 comprehensive erasure), location coarsened (R63 small-city re-identification fix).
- **Status:** 64 patches across 38 audit rounds. Score trajectory: 6.5 (R30) → 8.0 (R54) → 9.0 (R55) → 9.5 (R61) → 9.7 (R62) → 9.85 (R63) → 9.9 (R63b) → 156.3/200 audited by R38 → projected 178/200 after R64 → **R39 target: 195/200**.

## 0.2 Stakes
Every line of code must serve a real Indian patient (age 45-70, low digital literacy, family-managed, mid-range Android, Hindi/Telugu/Kannada/English) with a chronic disease they have lived with for 5-20 years. Their **HEALING** is the goal.

A single missed drug interaction = preventable hospitalization. A single silent compliance gap = patient gives up. A single 8th-tap-to-Day-1-value = 60% Day-14 dropout (Laranjo et al. 2020, *J Med Internet Res*, n=1,234). A single broken streak from clock-tampering = patient loses motivation = protocol abandonment.

This is **NOT** another Indian health app selling subscription tiers. It is Dr. Srinivas's **own clinical formula** delivered as code — counter to mainstream AHA/WHO carbohydrate-friendly guidelines, evidence-backed by:
- Siri-Tarino 2010 (n=347,747 meta) — saturated fat does NOT cause CVD
- Schwarz 2015 — fructose vs starch differential effect on liver
- Rinella 2023 — MASLD nomenclature update (replaces NAFLD), implicates carbs/insulin not fat
- Kearns 2016 (JAMA Intern Med) — sugar industry concealment of CVD evidence
- DiNicolantonio 2015 — fat science was wrong
- Hyman 2016 — coconut oil cardio-metabolic safety
- Volek 2008 — low-carb superior for metabolic syndrome
- Wing 2010 — DIADEM weight-loss maintenance protocol

## 0.3 Why Round 39 Matters
After 38 rounds and 64 patches, the easy bugs are gone. R39 must find the bugs that REQUIRE adversarial thinking:
- Patient archetypes that combine 3+ risk factors (steroid + insulin + ARB)
- Edge cases that occur only in offline mode mid-action
- Multilingual silent failures (Telugu condition not detected → archetype guard skipped)
- Integration ≠ Existence regressions (R64 fixed 25 items — verify each actually wired correctly)
- Code that LOOKS correct but produces wrong recommendation (false confidence is the worst category)

---

# PART 1 — Sir's LOCKED CLINICAL FRAMEWORK

> **NON-NEGOTIABLE rules. ANY violation = CRITICAL finding regardless of audit category.**
> These rules have produced patient-safety bugs in 36 of 38 prior audits when missed.

## 1.1 Single-axis rule (Sir's signature — never weaken)

### The rule
- ONLY excess **CARBOHYDRATE** causes chronic metabolic disease.
- Saturated fat / eggs (with yolk) / ghee / coconut oil / butter / paneer / A2 milk = **THERAPEUTIC** (the CORE of healing, NOT just "allowed").
- Cooking media: ghee · butter · coconut oil · A2 cow ghee · extra-virgin olive oil ONLY.
- Refined seed oils (sunflower / soybean / canola / corn / palm / vanaspati / margarine / dalda / Saffola gold / Fortune sunflower) = strictly forbidden in recipes, lessons, and supplements.

### Evidence backing
- Siri-Tarino et al. 2010, *AJCN* 91(3):535-46 — meta-analysis n=347,747, no significant association between saturated fat and CVD
- Mente et al. 2017, *Lancet* 390(10107):2050-2062 — PURE study n=135,335, dietary fats NOT associated with CVD
- Schwarz et al. 2015, *Gastroenterology* — fructose drives de novo lipogenesis 6× more than glucose
- Stanhope 2016 — sugar drives metabolic syndrome independent of weight gain
- Hyman 2016 — coconut oil safety despite saturated fat content
- Volek et al. 2008 — low-carb superior in metabolic syndrome
- Kearns et al. 2016, *JAMA Intern Med* — sugar industry concealment
- Rinella et al. 2023, *Hepatology* — MASLD nomenclature, insulin resistance is root cause
- DiNicolantonio 2015 — "The cardiometabolic consequences of replacing saturated fats with carbohydrates or omega-6 polyunsaturated fats"

### What this means for the codebase
- Recipe macros should be carb-restricted (typically 50-80g carbs/day for Phase 1)
- Fat targets should be 50%+ of calories
- Egg counts of 3-6/day are normal in HFTR
- 30g ghee/day is therapeutic, not "moderate"
- Coconut oil for cooking is THE recommended choice
- Any recipe that calls saturated fat "harmful" or "limit" violates Sir's rule

## 1.2 Forbidden framings (ZERO occurrences across the entire codebase)

These phrases must NOT appear in:
- Component copy (JSX text, alert bodies, lesson content)
- Recipe descriptions
- Lesson content
- Supplement descriptions
- Comments (where they could leak into copy via regex search/replace)
- Sample HTML files in `public/`
- README files
- Markdown lesson files
- JSON translation files

### Banned exact strings (regex equivalents)
- `Mediterranean diet` / `Mediterranean lifestyle` / `MED diet` / `PREDIMED`
- `omega-3` AS A BENEFIT CLAIM (use "essential fatty acids" or omit; benefit claims forbidden)
- `anti-inflammatory` (use "tissue-supportive" or "therapeutic")
- `low saturated fat` / `low-saturated-fat` / `limit saturated fat` / `watch saturated fat` / `reduce saturated fat`
- `cardiac-cautious` / `cardiac cautious` / `cholesterol-cautious` / `cholesterol cautious`
- `limit ghee` / `reduce ghee` / `moderate ghee`
- `low-fat` / `low fat` / `lowfat` (except in comments referencing forbidden framings)
- `heart-healthy fat` / `heart healthy fat` / `cardioprotective fat`
- `vegetable oil` (use "seed oil" pejoratively or omit)

### Banned identity framings
- `keto` / `ketogenic` (HFTR is NOT keto — different macro targets and refeed phases)
- `paleo` / `paleolithic`
- `AIP` / `autoimmune protocol`
- `carnivore`
- `atkins` / `Atkins`

### AUDIT TASK F-1.2 (run this exact regex)
```
grep -rn -i "mediterranean\|PREDIMED\|omega-3\|anti.inflammatory\|low.saturated.fat\|limit.saturated.fat\|reduce.saturated.fat\|cardiac.cautious\|cholesterol.cautious\|limit ghee\|reduce ghee\|low.fat\|heart.healthy fat\|cardioprotective fat\|ketogenic\|paleolithic\|atkins" \
  --include="*.ts" --include="*.tsx" --include="*.md" --include="*.html" --include="*.json" --include="*.txt" \
  --exclude-dir=node_modules --exclude-dir=dist
```

Report EVERY match with `file:line:matched_text`. Even matches in `@deprecated` comments are CRITICAL findings (drift risk).

## 1.3 Banned ingredients (ZERO user-facing occurrences)

### Banned ingredient list
- **tofu** / **soy** / **edamame** / **soya** / **TVP** / textured vegetable protein / soy protein isolate (reason: phytoestrogen → endocrine disruption, especially harmful in PCOS, thyroid, post-MI patients)
- **sprouts (any variety)** — moong sprouts, chana sprouts, methi sprouts, alfalfa sprouts, Brussels sprouts (reason: high carb load + bacterial contamination risk, especially in immunocompromised patients)
- **legumes as PRIMARY protein** — rajma/chole/lentils/peas/beans positioned as main protein source (reason: high carb load, lectins, anti-nutrients; small portions OK only as Ayurvedic Phase 1 digestive base)

### Where to search
- `data/indianFoodDatabase.ts` — the food DB
- `data/recipeLibrary.ts` — all 40 recipes
- `data/foodRules.ts` — dietary rule definitions
- `data/lessons.ts` — 50+ lesson definitions
- `data/supplementsLibrary.ts` — supplement recommendations
- `data/starterFoods.ts` — onboarding starter list
- `data/quickAddRegistry.ts` — meal logger autocomplete
- `data/recipes.ts` — legacy recipes file (if still present)
- `data/cuisines.ts` — cuisine descriptions
- `public/sample-diet-plan.html` — sample plan template
- `public/basic-diet-chart.html` — basic chart template
- Any other `public/*.html`
- Every component's hardcoded copy

### AUDIT TASK F-1.3
```
grep -rn -i "\btofu\b\|\bsoy\b\|\bedamame\b\|\bsoya\b\|\bsprouts\b\|\bTVP\b\|textured vegetable protein\|soy protein isolate" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=dist
```

If `moong` or `chana` or `lentil` appears IN RECIPE TITLE WITHOUT digestive-base context (e.g., "Moong Curry" as a main protein), flag it. Acceptable: "Yellow Moong Soup" (digestive base in Phase 1 Ayurvedic context). Not acceptable: "Moong Dal as Main Protein."

## 1.4 Identity rules

### Brand
- HFTR is Dr. Srinivas's OWN formula — NEVER brand as keto / paleo / AIP / carnivore / atkins.
- Brand string exact: "Zoro NutriDiet — Heal From The Root"
- Tagline acceptable: "Heal From The Root" (alone) OR "Heal From The Root protocol"
- NOT acceptable: "Heal from the root" (lowercase), "HFTR diet" (don't say "diet" — say "protocol"), "Heal Roots" (don't shorten)

### Doctor identity
- Dr. Srinivas Patel Punyala — Clinical Nutritionist · Lifestyle Medicine
- Phone: 9993339383 (primary) / 9642965723 (alt)
- City: Davanagere (acceptable for non-DPDPA-sensitive surfaces) / Karnataka (preferred for DPDPA — coarser)
- Email: srinivaspunyala35@gmail.com (NEVER user-facing)

### "Dr. Srinivas" name occurrences allowed
- Dev code comments referencing him by name (e.g., "Sir's rule")
- `data/clinicConfig.ts` doctorName field (configurable via env)
- `data/landingTranslations.ts` `heroAttribution` (added in R64 H5 — the recovered Cialdini Authority line)
- Code that READS from `CLINIC_CONFIG.doctorName` (it's centralized through env)

### "Dr. Srinivas" name occurrences NOT allowed
- Hardcoded strings in component JSX (must read from CLINIC_CONFIG)
- sw.js (PWA service worker can't access localStorage — R64 C1 removed the only hardcoded ref)
- Sample HTML files in public/ (would need build-time injection)
- Any safety overlay that's not configurable

### AUDIT TASK F-1.4
```
grep -rn "Dr\. Srinivas\|Dr\.Srinivas\|Srinivas Patel\|श्रीनिवास" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.txt" --include="*.json" \
  --exclude-dir=node_modules --exclude-dir=dist
```

For each match, classify:
- (a) Read from `CLINIC_CONFIG.*` → ✓ allowed
- (b) In `landingTranslations.ts` heroAttribution → ✓ allowed (R64 H5)
- (c) In `.env.example` → ✓ allowed (template file)
- (d) In dev code comments → ✓ allowed
- (e) Hardcoded in JSX/HTML — FLAG as data-minimization regression

## 1.5 Architecture mandate

### Light v1 invariants
- ZERO AI inference calls (no OpenAI, no Anthropic, no Gemini, no local LLM)
- ZERO authentication APIs (no Firebase Auth, no Auth0, no Supabase)
- ZERO analytics (no Google Analytics, no PostHog, no Mixpanel, no Plausible)
- ZERO telemetry (no Sentry, no Bugsnag, no LogRocket)
- ZERO cloud storage (no Firebase Storage, no AWS S3 directly from client)
- ZERO push notifications via cloud service (Web Push via SW with manual subscription is borderline — verify whether configured)
- OpenFoodFacts barcode lookup (https://world.openfoodfacts.org/api/v0/product/...) = ONLY permitted external call

### AUDIT TASK F-1.5 (Light v1 violation hunt)
```
grep -rn "fetch(\|XMLHttpRequest\|axios\|WebSocket\|EventSource\|navigator\.sendBeacon" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist
```

Every match must be:
- (a) OpenFoodFacts barcode endpoint → ✓ allowed
- (b) Inside a comment or string literal that's not actually executed → ✓ allowed
- (c) Anything else → CRITICAL finding

Also check `package.json` + `package-lock.json`:
```
grep -E "@google/genai|openai|anthropic|firebase|supabase|sentry|posthog|mixpanel|amplitude|datadog" package.json package-lock.json
```
Any match (even in transitive deps that get bundled) = CRITICAL.

---

# PART 2 — Full Architecture Snapshot (Post-R64)

## 2.1 Top-level structure

```
zoro-app/
├── .env.example              ← NEW in R64 L7 (12 VITE_ env vars + Light v1 mandate)
├── App.tsx                   ← Root state, routing, plan generation orchestration (~740 lines)
├── index.html                ← Vite entry HTML
├── index.css                 ← Global Tailwind 4 setup + global *:focus-visible (R60)
├── main.tsx                  ← React 19 entry
├── package.json              ← deps: react 19, vite 6, tailwind 4, lucide, no AI deps
├── tsconfig.json             ← types: ["node"] ONLY — @types/react NOT installed (R63 F5.2 deferred)
├── types.ts                  ← Canonical type system (UserData, DietPlan, Meal, HealthMetric, etc.)
├── vite.config.ts            ← Build config + worker:{format:'es'} (R32 fix)
│
├── components/               ← 100+ React components
├── data/                     ← Static data (recipes, lessons, food DB, translations, configs)
├── hooks/                    ← Custom React hooks (useStreak, useFocusTrap, useFastingWindow, etc.)
├── lib/                      ← Small libs
├── public/                   ← Static assets, sw.js, manifest.webmanifest, sample HTML
├── scripts/                  ← Build scripts
├── services/                 ← Diet plan generation, lab parser worker, meal analyzer
└── utils/                    ← Pure functions (healthConditions, patientGuard, climateAdvisory, etc.)
```

## 2.2 Key files (largest / most-modified / most-critical)

### `App.tsx` (~740 lines)
- Root state via `useReducer` or `useState` (verify which)
- Routing: tab system (planner / lab_intake / dashboard / meal_logger / supplements / lessons / settings / profile)
- Plan generation orchestration via `generateLocalDietPlan(userData, healthData, …)` from `services/localDietService.ts`
- **R64 M5 wired:** ErrorBoundary around 4 critical paths (Diet plan / Meal logger / Supplements / Lab report import)
- **R56 wired:** evaluatePatientGuard called pre-generation AND on ProfileModal close

### `types.ts`
- `UserData` interface (age, weight, height, gender, conditions, medications, dietType, etc.)
- `DietPlan` interface (introduction, dailyPlans, safetyDisclosures, etc.)
- `Meal` interface (name, calories, protein, carbs, fats, fiber, gi, scoreBreakdown, bookEvidence, …)
- `HealthMetric` interface (type, value, unit, date)
- `HealthMetricType` union (potassium, sodium, glucose, hba1c, egfr, alt, ast, tsh, anti_gad, anti_ia2, …)
- `GuardResult` interface (canGenerate, severity, title, body, reasons[], nextSteps[], overrideAvailable, ruleId)
- `R64 M2 verification:` Testimonial / TestimonialDietPath types removed

### `services/localDietService.ts` (~1,100 lines)
- `generateLocalDietPlan(userData, healthData?, weight, healthMetrics?: MetricInput)` — main entry
- `buildDailyPlan(modifiers)` — per-day plan assembly
- `buildBreakfast` / `buildLiquids` / `buildLunch` / `buildSnacks` / `buildDinner` / `buildNightTonic` / `buildBridge` / `buildPregnancyBoost`
- `deriveConditionModifiers(metrics)` (R61 C5) — folds analyzeMetrics output into ConditionModifiers flags
- `ConditionModifiers` interface — `proteinCapGPerKg / restrictCoconutWater / restrictFructose / restrictPurines / restrictIodine / restrictCruciferous / restrictSeedOils / zeroGrain / potassiumMgMax / reasons[]`
- **Audit task:** Verify each flag in ConditionModifiers actually CHANGES meals (Integration ≠ Existence). E.g., `proteinCapGPerKg: 0.8` for CKD3 — does egg count actually drop?

### `services/dietPlanScorer.ts`
- `scoreOne(recipe, profile)` — score a single recipe for fit
- GI penalty wired in R53 — diabetic/MASLD/PCOS + medium GI → -25, + high GI → -80
- `pickScoredRecipeFull()` (R55 B5) — returns full ScoredRecipe with breakdown
- **Audit task:** Are GI tags ACTUALLY READ by scorer? (R52 added GI tags but scorer didn't read them until R53 — 29× Integration ≠ Existence)

### `services/labParser.ts` + worker
- Lab report PDF OCR (using Tesseract.js)
- Web Worker with `worker:{format:'es'}` (R32 fix)
- Extracts: HbA1c, fasting glucose, postprandial glucose, eGFR, ALT, AST, TSH, T3/T4, lipid panel, K+, Na+, uric acid, vitamin D, B12, ferritin, anti-GAD, anti-IA2 (R58 LADA)

### `utils/healthConditions.ts` (~430 lines post-R64)
- 12+ condition helpers: `isDiabeticCondition / isPCOSCondition / isMASLDCondition / isCardiacCondition / isHypertensionCondition / isPregnantCondition / isLactatingCondition / isPostBariatricCondition / ...`
- 12+ medication detectors: `hasSulfonylurea / hasInsulin / hasMetformin / hasWarfarin / hasStatin / hasPotassiumRetainingDrug / hasLithium / hasMethotrexate / hasNSAIDs / hasBetaBlocker / hasACEorARB / hasSteroidRegimen / hasInhaledSteroidOnly`
- **R64 modifications:** isDiabeticCondition/isPCOSCondition/isMASLDCondition/isCardiacCondition gained Telugu/Kannada keywords. hasSteroidRegimen lost mometasone/fluticasone/beclomethasone (moved to hasInhaledSteroidOnly).

### `utils/mealMedInteractions.ts`
- `getMedicationWarnings(medications, conditions, healthMetrics)` — returns array of warning banners
- R52 (6 base interactions) + R61 (5 new C1-C4 detectors) + R62 (C6 steroid) + R64 M4 (adrenal crisis strengthened)
- **Audit task:** Verify M4 adrenal crisis text contains "NEVER stop steroid suddenly... 10% reduction every 1-2 weeks"

### `utils/patientGuard.ts`
- `evaluatePatientGuard(userData, healthData?)` — returns GuardResult
- 9+ archetypes: PREGNANCY_WITH_INSULIN, T1D, CKD4-5, CHEMO, TRANSPLANT, PEDIATRIC, EATING_DISORDER, SEVERELY_UNDERWEIGHT, LADA_T1D, **ADOLESCENT_SUPERVISION (NEW R64 C2)**
- Weight-for-age plausibility (R56 BP1-Gap1D)
- Auto-antibody markers (R58 — anti-GAD > 10 IU/mL, anti-IA2 > 5 U/mL)

### `utils/secureStorage.ts`
- Web Crypto AES-GCM 256 + PBKDF2 100k iterations + IndexedDB key persistence (R50)
- STORAGE_VERSION + runMigrations() registry (R61 M1)
- 5MB quota eviction with 90/180/365 day TTL (R51)
- PHI encryption migration at boot for 6 keys (R51 + R53)
- `clearMasterKey()` — DPDPA Section 9(2)(a) erasure (R56)

### `data/recipeLibrary.ts` (currently 40 recipes — target 180)
- Each recipe: id, name, cuisine, mealType, dietType, calories, protein, carbs, fats, fiber, gi, phaseId, ingredients, instructions, conditionFlags (ckd_safe, uric_acid_safe, hypertension_safe, pcos_friendly, pregnancy_safe, ibs_safe, ibd_safe, dialysis_safe), bookEvidence
- **Critical gap:** 140 more recipes needed to fill 5 phases × 4 meal slots × 4 dietTypes × 7 cuisines × all medical conditions

### `data/lessons.ts` (currently ~50 lessons — target 90)
- Days 1-7: FirstWeekGuide carries this (R61 C7)
- Days 8-20: covered with daily lessons
- **Days 21-30:** PLATEAU LESSONS MISSING (M3 deferred — 3 lessons needed: plateau-1 "Scale slowed is normal", plateau-2 "Recomposition phase", plateau-3 "Month 1 review")
- Days 30-60: recomposition coverage
- Days 60-90: maintenance prep
- Day 90: TinyWin celebration (R58)

### `data/landingTranslations.ts` (post-R64)
- 4 language objects: en / hi / kn / te
- ~120 keys per language object
- **R64 additions:** `heroAttribution` (H5) + `bookCtaPdfPending` (C4)
- **R64 deprecations:** 6 keys marked `@deprecated R63b` (founderTagline/Bio1/Bio2/Badge1-3)
- `LandingTranslations` interface defines required + optional fields

### `data/clinicConfig.ts`
- `ClinicConfig` interface (doctorName, doctorCredentials, doctorTitle, clinicAddress, clinicCity, clinicState, clinicCountry, phoneNumbers[], email, bookAttribution, logoUrl?, bookUrl, bookFilename)
- env-override via VITE_CLINIC_* / VITE_BOOK_*
- `getLocationString()` helper
- **R64 M8:** CDN cross-origin Content-Disposition warning added to bookUrl JSDoc

### `components/` (100+ files)
- Dashboard, OnboardingFlow, DietPlanDisplay, LabReportIntake, ChipMealLogger, MealLoggerHub, BarcodeScanner, SupplementAdvisor, FastingTracker, SleepTracker, WaterTracker, JourneyHero, BiologicalClockHero, TodaysMealHero, GettingStarted, ProfileModal, SettingsModal, Settings, Reminders, Header, BottomTabBar, Challenges, ReportPreview, LandingPage, GuardBlockOverlay, HyperkalemiaERAlert, SlipRecoveryModal, FirstWeekGuide, AriaLiveRegion, ErrorBoundary, BeforeAfterCard, CommitmentContract, TinyWinCelebration, EvidencePill, ShareProfileButton, WellbeingCheckIn, SleepReminderBanner, ...

### `hooks/`
- useStreak (R61 C8 dual streak — learning + perfect)
- useFocusTrap (R62 + R64 H1/H4 rAF guard + zero-focusable fallback)
- useFastingWindow
- useSymptomTracker
- useCravingsLogger
- useProtocolAchievements
- useConsents
- useAccountDeletion
- useReadLessons
- useSpeechRecognition

---

# PART 3 — What R64 Just Shipped (Regression Check Each)

> **Critical:** Verify EACH of the 25 R38 findings is correctly implemented in R64. If ANY was incomplete or regressed, flag as CRITICAL.

## 3.1 CRITICAL fixes (5 of 5)

### R64 C1 — sw.js offline HTML "Dr. Srinivas Patel Punyala" → "the clinic"
- **File:** `public/sw.js` line ~106
- **Expected:** No "Dr. Srinivas" anywhere in offline HTML response body
- **Verify:**
  1. `grep "Dr. Srinivas" public/sw.js` → should return 0 matches (or only in code comments)
  2. The offline page now says "If you need help, call the clinic." (or equivalent)
  3. The phone number `9993339383` is still present in the tel: link
- **Edge case:** If patient is offline AND opens app for the first time → sees the inline offline HTML → does it correctly render in 4 languages? (Currently hardcoded English — F7.1 deferred.)
- **CRITICAL CHECK:** Is the inline offline HTML still XSS-safe? Per-element `style=""` attrs are used (R63 F7.2). Verify no `<script>` tags slipped in.

### R64 C2 — ADOLESCENT_SUPERVISION guard (age 12-16)
- **File:** `utils/patientGuard.ts` line ~331
- **Expected:** New guard returns severity='warning', overrideAvailable=true, ruleId='ADOLESCENT_SUPERVISION' for age 12-16
- **Verify:**
  1. `evaluatePatientGuard({age: 14, weight: 50, conditions: 'obesity'})` → ADOLESCENT_SUPERVISION fires
  2. `evaluatePatientGuard({age: 11})` → PEDIATRIC_FASTING fires (severity='critical')
  3. `evaluatePatientGuard({age: 17})` → does NOT fire ADOLESCENT_SUPERVISION (boundary)
  4. `evaluatePatientGuard({age: undefined})` → does NOT throw, does NOT fire
- **CRITICAL CHECK 1:** Does `GuardBlockOverlay.tsx` render override checkboxes for severity='warning' + overrideAvailable=true? Trace the override path. The R54 specification said "warning-tier guards can be overridden with 2 explicit checkboxes" — does this actually exist?
- **CRITICAL CHECK 2:** Does the guard body translate to Hindi / Telugu / Kannada? Currently the body is English: `"The Heal From The Root protocol is designed for adults age 18 and above..."` — Hindi caregiver entering age 14 sees this in English. **This is a multilingual gap that R64 missed.**

### R64 C3 — Telugu/Kannada keywords added to 4 condition helpers
- **File:** `utils/healthConditions.ts` lines 35-149
- **Expected helpers updated:** isDiabeticCondition, isPCOSCondition, isMASLDCondition, isCardiacCondition
- **Verify each:**
  - `isDiabeticCondition("మధుమేహం")` → true (Telugu)
  - `isDiabeticCondition("ಮಧುಮೇಹ")` → true (Kannada)
  - `isPCOSCondition("అండాశయ")` → true (Telugu — ovary)
  - `isMASLDCondition("కాలేయం")` → true (Telugu — liver)
  - `isCardiacCondition("గుండె సమస్య")` → true (Telugu — heart problem)
- **CRITICAL CHECK:** What about OTHER is*Condition helpers that R64 did NOT update?
  - `isInsulinResistanceCondition` — does it have Hindi/Telugu/Kannada?
  - `isObesityCondition` — exists? Telugu coverage?
  - `isKidneyCondition` — exists? Telugu coverage?
  - `isThyroidCondition` — exists? Telugu coverage?
  - `isHyperlipidemiaCondition` — exists? Telugu coverage?
  - `isLactatingCondition` (line ~100) — confirmed English-only — gap
  - `isPostBariatricCondition` (line ~112) — confirmed English-only — gap

### R64 C4 — PDF 404 fallback amber note
- **File:** `components/LandingPage.tsx` line ~242-247 + `data/landingTranslations.ts` line ~239/356/473/590
- **Expected:** Amber `<p>` renders "Book PDF coming soon — check back shortly" when `CLINIC_CONFIG.bookUrl === '/heal-from-the-root.pdf'`
- **Verify:**
  1. With default config (no env override), the amber note shows
  2. If deployer sets `VITE_BOOK_URL=https://cdn.../book.pdf`, the amber note hides
  3. 4-language `bookCtaPdfPending` keys present (EN/HI/KN/TE)
- **CRITICAL CHECK:** What if the deployer sets `VITE_BOOK_URL=/different-path.pdf`? The amber note would hide because the check is `=== '/heal-from-the-root.pdf'` exact string. But the PDF still wouldn't exist if `/different-path.pdf` isn't placed. Should the check be more robust? Consider: a fetch HEAD probe at app load time to verify the PDF exists, then set state. (But Light v1 limits external calls — same-origin HEAD probes are OK.)

### R64 C5 — Mometasone removed from hasSteroidRegimen
- **File:** `utils/healthConditions.ts` line ~385 + line ~415
- **Expected:**
  - `hasSteroidRegimen("mometasone")` → false (removed)
  - `hasInhaledSteroidOnly("mometasone")` → true (added to inhaledPattern)
  - `hasInhaledSteroidOnly("Nasonex")` → true
  - `hasInhaledSteroidOnly("Elocon")` → true
  - `hasInhaledSteroidOnly("Asmanex")` → true
- **CRITICAL CHECK 1:** Asmanex Twisthaler is inhaled mometasone at 200-400 mcg/day for asthma. After R64:
  - `hasSteroidRegimen("Asmanex")` → false (since mometasone removed)
  - `hasInhaledSteroidOnly("Asmanex")` → true
  - Caller pattern in mealMedInteractions.ts: `if (hasSteroidRegimen && hasInhaledSteroidOnly)` → does the medium-severity inhaled note fire? **It does NOT (because hasSteroidRegimen is false). Asmanex users get ZERO warning.** This is an over-correction — they should get the gentle inhaled note.
  - **Recommendation:** Add mometasone, fluticasone, beclomethasone BACK to hasSteroidRegimen but ensure the systemic warning gating (hasSteroidRegimen && !hasInhaledSteroidOnly) correctly suppresses the critical warning.
- **CRITICAL CHECK 2:** What about patients on combinations? E.g., "Asmanex inhaler + prednisolone 5mg":
  - hasSteroidRegimen → true (prednisolone)
  - hasInhaledSteroidOnly → false (prednisolone in systemicPattern)
  - Result: critical warning fires. CORRECT.

## 3.2 HIGH fixes (5 of 5)

### R64 H1 — useFocusTrap zero-focusable fallback
- **File:** `hooks/useFocusTrap.ts` line ~110-120
- **Expected:** When `focusables.length === 0`, set `tabindex='-1'` on container and focus it
- **Verify:** Code reads:
  ```typescript
  if (focusables.length === 0) {
    const el = container as HTMLElement;
    if (typeof el.focus === 'function') {
      try {
        container.setAttribute('tabindex', '-1');
        el.focus();
      } catch { /* ignore */ }
      focusAttempted = true;
    }
    return;
  }
  ```
- **CRITICAL CHECK:** If the container ALREADY has a `tabindex` attribute set in JSX (e.g., `<div tabindex={0}>`), this hook OVERWRITES it to `-1`. On unmount, does the cleanup RESTORE the original tabindex? Trace the cleanup path. If not restored, modal re-open will have tabindex=-1 stuck.

### R64 H2 — ShareProfileButton 1500-char cap
- **File:** `components/ShareProfileButton.tsx` line ~169-175
- **Expected:** Text truncated at lastNewline within 1500 chars, "[Full plan in app]" marker appended
- **Verify:** Code reads:
  ```typescript
  const fullText = lines.join('\n');
  const MAX_SHARE_CHARS = 1500;
  if (fullText.length > MAX_SHARE_CHARS) {
    const truncated = fullText.slice(0, MAX_SHARE_CHARS);
    const lastNewline = truncated.lastIndexOf('\n');
    return (lastNewline > 0 ? truncated.slice(0, lastNewline) : truncated) +
      '\n...\n[Full plan in app]';
  }
  return fullText;
  ```
- **CRITICAL CHECK 1:** What if the entire plan has NO newlines (e.g., user enters meal names comma-separated, app assembles them without `\n`)? `lastNewline` would be -1, so the fallback `truncated.slice(0, truncated)` runs — but that's incorrect syntax. Actual code: `(lastNewline > 0 ? truncated.slice(0, lastNewline) : truncated)` — if lastNewline ≤ 0, returns full `truncated` string. So result is exactly 1500 chars + "\n...\n[Full plan in app]" = ~1525 chars. Still within wa.me URL budget (4096 chars / ~2.6 expansion factor for encoded Hindi = ~1575 chars budget). **Risk: For a 1500-char Hindi text with 9-byte UTF-8 chars per Devanagari, the encoded URL might exceed 4096.** Calculate worst case: 1500 chars × 3 bytes/char (avg Devanagari UTF-8) × 3 (URL encoding expansion) = 13,500 bytes. WhatsApp truncates ~4096. **Truncation marker "[Full plan in app]" should be translated.**
- **CRITICAL CHECK 2:** Is the truncation marker translated for HI/KN/TE? Currently hardcoded English. Hindi user sees "[Full plan in app]" in English → confusing for low-literacy users.

### R64 H3 — ErrorBoundary blob: URL strip
- **File:** `components/ErrorBoundary.tsx` line ~95
- **Expected:** Regex `(?:blob:)?https?:\/\/[^\s)]+` strips both `https://` and `blob:https://` URLs from error stacks
- **Verify:** Run regex on test stack: `"at DietPlanDisplay (blob:https://localhost/1234-abc/src/components/DietPlanDisplay.tsx:450:12)"` → output should NOT contain the URL
- **CRITICAL CHECK:** What about `data:` URLs in stack traces? Some bundlers emit `data:text/javascript;base64,...` for inline modules. Current regex doesn't strip these. If a stack contains `at <anonymous> (data:text/javascript;base64,LONG_BASE64_STRING)`, the base64 might contain PHI if React dev-mode dumps state into the stack. (Unlikely but possible.) Consider extending regex: `(?:blob:|data:)?[a-z]+:\/\/[^\s)]+` or similar.

### R64 H4 — useFocusTrap rAF stale-ref guards
- **File:** `hooks/useFocusTrap.ts` line ~138, ~143
- **Expected:** `if (!containerRef.current) return` at top of rAF callback and setTimeout callback
- **Verify:** Both guards present in code
- **CRITICAL CHECK:** React 19 strict-mode double-effect — when StrictMode is enabled, useEffect runs twice (mount, immediate cleanup, mount again). Does the hook handle the first cleanup correctly? Specifically: rAF is scheduled in first mount. Cleanup fires (cancelAnimationFrame). Mount runs again. rAF scheduled again. **If the first rAF wasn't actually cancelled in time (race condition), both callbacks fire.** Both have the null guard, so they won't throw. But focus might end up in the wrong place. Trace.

### R64 H5 — heroAttribution 1-line trust signal
- **File:** `components/LandingPage.tsx` line ~154-155 + `data/landingTranslations.ts`
- **Expected:** 1-line `<p>` renders "Dr. Srinivas Patel Punyala · Clinical Nutritionist · Davanagere, Karnataka" (or 3-lang variants)
- **Verify:**
  1. Renders in hero section (above CTA, below subtitle)
  2. 4-lang heroAttribution keys present
  3. 🩺 stethoscope emoji shown
- **CRITICAL CHECK 1:** Telugu / Kannada glyph rendering on mid-Android. The Inter font (used as body) has LIMITED Indic glyph coverage. Plus Jakarta Sans (used for display) has ZERO Indic coverage. Telugu/Kannada users may see TOFU BOXES (unknown character glyphs) for the heroAttribution. **Test on Redmi Note / Samsung Galaxy mid-range with Telugu language selected.** If tofu boxes appear, this is a CRITICAL i18n failure.
- **CRITICAL CHECK 2:** The 🩺 emoji is rendered inside a span. On Android < 12, some stethoscope emoji variants don't render (renders as fallback box). Verify cross-device.
- **CRITICAL CHECK 3:** The line says "Davanagere, Karnataka" — but per R63 F3.3 we coarsened location to just "Karnataka" for DPDPA. Is heroAttribution treated as a special case where Davanagere is allowed? (Justification: doctor's clinic location is publicly known, not a privacy concern for the doctor himself.) Verify Sir's intent.

## 3.3 MEDIUM fixes (8 of 8)

### R64 M1 — 6 deprecated interface fields
- **File:** `data/landingTranslations.ts`
- **Expected:** `founderTagline / founderBio1 / founderBio2 / founderBadge1 / founderBadge2 / founderBadge3` all marked `/** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */`
- **Verify:** `grep "@deprecated" data/landingTranslations.ts` → 6 matches
- **CRITICAL CHECK:** Are these fields still PRESENT in all 4 language objects? If en/hi/kn/te objects don't all have these 6 fields, TypeScript will error. Verify TS 0.

### R64 M2 — types.ts Testimonial cleanup
- **File:** `types.ts`
- **Expected:** No `Testimonial` interface, no `TestimonialDietPath` type
- **Verify:** `grep "Testimonial" types.ts` → 0 matches
- **CRITICAL CHECK:** Are there ANY OTHER files that still import these types? If so → TS compile would fail. Run `grep -rn "Testimonial" --include="*.ts" --include="*.tsx"` across the whole codebase. Confirm zero matches.

### R64 M3 — ShareProfileButton localized statusMessages
- **File:** `components/ShareProfileButton.tsx` line ~187-193
- **Expected:** statusMessages Record with EN/HI/KN/TE entries, msgs selected based on language prop
- **Verify:** All 4 languages have shared/copied/failed strings
- **CRITICAL CHECK 1:** Does ARIA live region actually announce the translated text? Trace: setStatus(msgs.shared) → status state changes → `<div aria-live="polite">{statusText}</div>` updates → screen reader announces. Verify the JSX uses the translated msgs.shared, not hardcoded "Shared!".
- **CRITICAL CHECK 2:** The Hindi "प्लान share हो गया!" mixes English and Hindi — is that intentional? It uses "share" in English instead of "साझा" (Hindi share). Acceptable Hinglish style for the target demographic (urban Indian patients) but verify Sir's preference.

### R64 M4 — Adrenal crisis warning strengthened
- **File:** `utils/mealMedInteractions.ts` line ~204
- **Expected:** Warning text contains "NEVER stop steroid suddenly" + "10% reduction every 1-2 weeks" + symptom list (severe weakness, low BP, vomiting, loss of consciousness)
- **Verify:** Read the taperWarning constant — should be the explicit version
- **CRITICAL CHECK:** **Multilingual gap.** This critical taper instruction is in English ONLY. Hindi/Telugu/Kannada-speaking patient or caregiver may not understand. For a SAFETY-CRITICAL warning (steroid sudden-stop can cause death), translation is mandatory. **R65 fix needed:** translate to 4 languages.

### R64 M5 — ErrorBoundary 4 critical paths
- **File:** `App.tsx` lines 531, 567, 625, 632
- **Expected:** ErrorBoundary wraps Diet plan, Meal logger, Supplements, Lab report import
- **Verify:** All 4 occurrences of `<ErrorBoundary contextLabel="...">` present
- **CRITICAL CHECK 1:** What about `BarcodeScanner` — is it wrapped? The R64 implementation marked this done. Verify in code.
- **CRITICAL CHECK 2:** What about `OnboardingFlow` — first-time user experience, complex state, NOT wrapped. If it throws, user gets a blank screen on first launch. Should be wrapped.
- **CRITICAL CHECK 3:** What about `Dashboard` — main landing screen for returning users. NOT wrapped. If any child (JourneyHero, BiologicalClockHero, water tracker, sleep tracker) throws, the whole Dashboard goes blank. Should be wrapped.

### R64 M6 — hasBedtimeDex /i flag
- **File:** `utils/mealMedInteractions.ts` line ~194
- **Expected:** `/\bdexamethasone\b|\bdexona\b|\bdecdan\b/i.test(medications)` — case-insensitive
- **Verify:** /i flag at end of regex
- **CRITICAL CHECK:** Does the warning text for bedtime dexamethasone fire correctly? Trace: patient enters "Dexona 4mg at night" → hasBedtimeDex=true → modified warning content (peak 4AM-8AM, check glucose 2AM+6AM). Verify the modified content actually appears in the warning body.

### R64 M7 — role="alertdialog" + aria-modal
- **Files:** `components/GuardBlockOverlay.tsx` line ~60 + `components/HyperkalemiaERAlert.tsx` line ~83
- **Expected:** Both have `role="alertdialog"` and `aria-modal="true"`
- **Verify:** Both attributes present on root modal div
- **CRITICAL CHECK 1:** Does the modal have `aria-labelledby` pointing to its title? WCAG requires this for alertdialog. Trace: `<h2 id="guard-block-title">` exists? `aria-labelledby="guard-block-title"` set on the root div?
- **CRITICAL CHECK 2:** Does `SlipRecoveryModal.tsx` also use role="alertdialog"? It's not in the safety-critical category (it's a compassionate Wing-2010 nudge), so role="dialog" is acceptable. Verify which role it uses.

### R64 M8 — CDN cross-origin Content-Disposition warning
- **File:** `data/clinicConfig.ts` line ~41-43
- **Expected:** JSDoc on bookUrl field mentions "Content-Disposition: attachment" header requirement
- **Verify:** Comment text present
- **CRITICAL CHECK:** What if a deployer ignores this warning and points to a CDN without the header? The PDF opens inline → defeats the "save to device" UX. Should the runtime ALSO have a heuristic to detect this and show a different button label? (Probably not — deploy-time concern.)

## 3.4 LOW fixes (7 of 7)

### R64 L1 — restoreFocusTo JSDoc
- File: `hooks/useFocusTrap.ts`
- Verify JSDoc comment explains "no current consumer, reserved for future programmatic overlays"

### R64 L2 — Conditional rel="noopener noreferrer"
- File: `components/LandingPage.tsx` line ~233
- Verify `{...(CLINIC_CONFIG.bookUrl.startsWith('http') ? { rel: 'noopener noreferrer' } : {})}` syntax
- CRITICAL CHECK: For same-origin /heal-from-the-root.pdf, rel attribute is OMITTED. Verify the spread doesn't produce `rel={}` or `rel=""` which could cause issues. Test the rendered HTML.

### R64 L3 — BOOK-README delete-after-verification
- File: `public/BOOK-README.txt`
- Verify last paragraph contains "delete... AFTER: 1) Placing PDF, 2) npm run build, 3) verifying button works, 4) Android Chrome save"

### R64 L4 — fluticasone + beclomethasone moved to inhaled-only
- File: `utils/healthConditions.ts` line ~415
- Verify inhaledPattern includes: fluticasone, beclomethasone, flixotide, seretide, flixonase, flovent, beclate, becotide
- Verify hasSteroidRegimen does NOT include these
- CRITICAL CHECK 2: Combined with C5 (mometasone), R64 moved 3 drugs from systemic to inhaled-only. **Asmanex (mometasone) and Flovent (fluticasone) inhaler users now get ZERO warning** because `hasSteroidRegimen` is false for them. The gentle medium-severity inhaled note depended on `hasSteroidRegimen` being true. This is a REGRESSION introduced by R64. The fix path is either:
  - (a) Restore these drugs to hasSteroidRegimen and rely on hasInhaledSteroidOnly to suppress the CRITICAL systemic warning (already exists)
  - (b) Add a NEW `hasAnyInhaledSteroid` function that fires the medium note independently

### R64 L5 — SupplementAdvisor ErrorBoundary
- File: `App.tsx` line 625
- Verify wrapped in `<ErrorBoundary contextLabel="Supplements">`

### R64 L6 — aria-hidden on bookCtaFreeBadge
- File: `components/LandingPage.tsx` line ~216
- Verify `aria-hidden="true"` on the visible span containing "100% Free"
- CRITICAL CHECK: Is the badge ALSO read out via aria-label on the parent anchor? `aria-label={`${t.bookCtaButton} (${t.bookCtaFreeBadge})`}` — yes, the parent <a> includes "(100% Free)" in its label. Now the visible span has aria-hidden=true. Screen reader announces ONLY the aria-label. Correct.

### R64 L7 — .env.example created
- File: `.env.example` (project root)
- Verify file exists with 12 VITE_ env vars + Light v1 mandate comment
- CRITICAL CHECK: Are all 12 vars actually consumed by code? `grep -rn "VITE_CLINIC_DOCTOR_TITLE" --include="*.ts" --include="*.tsx"` → does the code read this var? If not, dead documentation.

---

# PART 4 — What is STILL Deferred (R65 Candidates)

For EACH deferred item, walk through:
1. What does the app DO right now if a patient triggers this condition?
2. Is the current behavior wrong? How wrong?
3. Quantify patient impact (1-5 scale)
4. Estimate fix effort (1-5 scale)

## 4.1 HIGH-priority deferred (R65 sprint candidates)

### H1 — CKD Stage 3 recipe filter
- **State:** patientGuard does NOT block CKD3 (only CKD4-5 blocks). LabReportIntake detects eGFR 30-59 → CKD3.
- **Expected behavior:** Plan adapts — protein capped at 0.8 g/kg, paneer portions reduced, eggs reduced from 3 to 2, hydration target added, phosphorus-rich foods (nuts, dairy heavy) flagged.
- **Actual behavior (NEEDS VERIFICATION):** Plan introduction may say "🔬 Lab-driven plan adjustments" (R61 C5) — but does `buildBreakfast()` actually read `proteinCapGPerKg`? Does `buildLunch()` reduce paneer? Trace.
- **Patient impact:** 5/5 — false confidence ("your plan is adjusted for CKD3" when it isn't) leads to continued progression to CKD4
- **Fix effort:** 3/5 — needs recipe-level portion modifiers in buildDailyPlan branches

### H2 — Gout / hyperuricemia recipe filter
- **State:** No filter exists. Patient with serum uric acid > 7 mg/dL gets same plan.
- **Expected:** Organ meats EXCLUDED (liver, kidney, brain), high-purine seafood limited (anchovies, sardines), cherry juice or tart cherry extract added, hydration target raised to 3L+, alcohol contraindicated.
- **Actual:** None of this happens. R59 added some recipes with `uric_acid_safe: false` flag but the SCORER never reads this flag to filter.
- **Patient impact:** 4/5 — gout flare from organ meat dinner = severe pain, ER visit possible
- **Fix effort:** 2/5 — score penalty in `scoreOne()` based on uric_acid_safe + gout-friendly recipe additions

### H3 — IBD flare recipe filter
- **State:** No filter. Patient with active Crohn's / UC gets standard dinner with raw salad (typical HFTR dinner template).
- **Expected:** Raw salad SWAPPED for cooked low-residue alternative during active flare. Lactose, high-FODMAP foods avoided. Bone broth + cooked eggs + chicken soup template.
- **Actual:** Raw salad in dinner = bowel motility disaster in active UC/Crohn's flare.
- **Patient impact:** 4/5 — flare exacerbation = hospitalization possible
- **Fix effort:** 3/5 — needs IBD detector + dinner recipe swap logic + "Flare mode" toggle in UI

### H4 — Dialysis partial-mode UI
- **State:** patientGuard blocks plan generation for CKD4-5 with severity='critical' (overrideAvailable=false). Patient is shown GuardBlockOverlay with no way to proceed.
- **Expected:** Even if plan can't be generated, the patient should retain access to sleep tracking, water tracking, lessons, journal, lab report storage. These don't require the plan.
- **Actual:** Patient is fully locked out of the app. They can't even access Settings → Export → Erase to delete their data.
- **Patient impact:** 3/5 — UX dead-end. DPDPA Section 9 access guarantee compromised.
- **Fix effort:** 2/5 — wire GuardBlockOverlay with "Continue to limited features" button → routes to a stripped Dashboard

### H10 — Streak timezone edge cases
- **State:** useStreak uses `Date.now()` for day boundaries. No IST normalization. No clock-tamper detection.
- **Expected:** Day boundary at 2 AM IST (not midnight local — Indian patients eat dinner 9-11 PM, IST 2 AM cutoff prevents "I ate dinner so I lost my streak" false negatives). Clock-tamper detection (compare server-clock if available, or detect backward jumps in localStorage timestamps).
- **Actual:** A patient who travels to UAE (different timezone) or whose device clock is manually changed can break their streak unfairly.
- **Patient impact:** 2/5 — frustration, motivation loss
- **Fix effort:** 2/5 — IST offset constant + timestamp comparison logic in useStreak

## 4.2 MEDIUM-priority deferred

### M2 — Cross-tab causality tokens
- **State:** localStorage writes from multiple tabs use last-write-wins. R48 added cross-tab storage event listener but no conflict resolution.
- **Expected:** Each StorageEntry<T> includes tabId + updatedAt. On write, check existing entry's updatedAt — if newer than incoming, surface "another tab modified — refresh?" toast.
- **Actual:** Patient with app open in 2 tabs (one on phone browser, one on laptop) can lose meal logs.
- **Fix effort:** 4/5 — schema changes across multiple keys

### M3 — Day 21-30 plateau lessons (3 missing)
- **State:** Lessons cover Days 1-20 well. Days 21-30 have lessons but they don't address the inevitable plateau (scale stalls, motivation dips).
- **Expected:** plateau-1 "Scale slowed is normal" (Day 21-23), plateau-2 "Recomposition phase" (Day 24-27), plateau-3 "Month 1 review" (Day 28-30)
- **Actual:** Patient sees scale stop dropping at Day 21 — without context, interprets as failure → dropout. Wing 2010 RCT n=2,290 showed plateau-acknowledgement reduces Day-30 dropout 35%.
- **Fix effort:** 1/5 — just write 3 lesson markdown blocks and add to lessons.ts

### M4 — Day 90 offboarding / maintenance phase
- **State:** Day 90 BeforeAfterCard celebration exists (R58). After that, the app continues showing the same Day 1-90 protocol.
- **Expected:** Wing 2010 DIADEM maintenance protocol:
  - Week 13-16 (Day 90-112): "Hold" phase — same as Day 60-90
  - Week 17-20 (Day 113-140): add 1 grain serving 2×/week
  - Week 21-24 (Day 141-168): add 1 fruit serving daily
  - Week 25+ (Day 169+): 80-20 flex (80% strict, 20% flexible)
- **Actual:** No offboarding. Patient who completes 90 days is in limbo.
- **Patient impact:** 3/5 — without maintenance, weight regain rate is 60% at 1 year (Mann 2007 meta) → all gains lost
- **Fix effort:** 3/5 — Day 91-300 lesson sequence + UI mode switch

### M5 — Code splitting
- **State:** 1,112 KB main bundle. Build warning fires.
- **Expected:** ~700 KB via React.lazy on heavy components (OnboardingFlow, LabReportIntake, DietPlanDisplay, Dashboard, SupplementAdvisor, LessonsArchive, MealLoggerHub)
- **Actual:** First load on Redmi Note 10 = ~3.8s LCP (poor). Should be < 2.5s.
- **Fix effort:** 2/5 — wrap 6-7 components in React.lazy

### M8 — Color-only WCAG 1.4.1
- **State:** Meal compliance dots, glucose range chart, water progress all use color-only encoding.
- **Expected:** Add text labels + ARIA labels alongside color (e.g., "Within range" text + green dot).
- **Actual:** Colorblind users (8% males, 0.5% females) see no information.
- **Fix effort:** 2/5 — add text labels + icons to 3-4 components

### M9 — Partial UserData guard
- **State:** If `userData.weight` is undefined, `getWeightKg()` returns 70 (default). Plan calorie target then assumes 70 kg.
- **Expected:** Throw an error OR return a "Profile incomplete" plan asking patient to complete profile.
- **Actual:** Patient who skipped weight entry gets a 1750 kcal plan whether they're 45 kg or 120 kg → severe under/over-feeding.
- **Fix effort:** 2/5 — throw + ErrorBoundary catches + shows completion prompt

## 4.3 LOW-priority deferred

### F5.2 — @types/react install
- Run `npm install -D @types/react`. Remove `declare readonly props` + `declare setState` hacks from ErrorBoundary.tsx.
- Fix effort: 1/5

### F7.1 — sw.js offline HTML phone build-time injection
- Currently hardcoded. Set up build-time replacement (e.g., Vite plugin) to inject `VITE_CLINIC_PHONES[0]` into sw.js at build time.
- Fix effort: 3/5

### F6.5 — restoreFocusTo prop cleanup
- No current consumer. Either find a programmatic-overlay use case or remove the prop entirely.
- Fix effort: 1/5

### TE/KN — Telugu/Kannada full questionnaire
- OnboardingFlow questionnaire is Hindi-parity but not Telugu/Kannada parity. R64 only added condition keywords, not full questionnaire translation.
- Fix effort: 4/5 — ~80 string keys × 2 languages × cultural review

### Ramadan fasting adjustment
- Muslim patients during Ramadan eat between Iftar (sunset) and Suhoor (pre-dawn). HFTR 9 AM-1 PM fasting window is incompatible.
- Fix effort: 3/5 — alternate window plan + ramadanMode toggle

---

# PART 5 — 20-AXIS SCORING RUBRIC (Post-R64)

> Score each axis 0-10 with reasoning. Sub-10 scores MUST cite file:line evidence.

## Axis 1 — Patient Safety (Post-R64: 9.9 → Target 10.0)
What 10/10 requires:
- All 12 critical drug-diet pairs detected with Indian brands ✓ (R52+R61+R62+R64)
- Lab values actually modify the generated plan ✓ (R61 C5)
- All 9 archetypes blocked ✓ (R54)
- DKA + hyperkalemia + low-HbA1c + LADA + steroid route-discriminated ✓ (R53+R56+R58+R63)
- ADOLESCENT_SUPERVISION ✓ (R64)
- **STILL OPEN:** H1 CKD3 recipe filter false confidence (CRITICAL — falsely claims "modified")
- **NEW IN R39:** Asmanex inhaled mometasone now silent (R64 C5 over-correction)
- **NEW IN R39:** Adolescent guard body English-only (multilingual gap)

## Axis 2 — Clinical Correctness (Post-R64: 9.7 → Target 10.0)
- Single-axis rule preserved ✓
- Steroid diurnal timing ✓ (R62 + R63 + R64)
- Adrenal crisis warning strengthened ✓ (R64 M4)
- **STILL OPEN:** H2 Gout (organ meats not filtered) · H3 IBD raw salad in dinner · M9 partial UserData 70 kg default
- **NEW:** Adrenal taper warning English-only — non-English patients can't read critical safety info

## Axis 3 — Drug Interactions (Post-R64: 9.6 → Target 10.0)
- 12 drug classes ✓
- Mometasone false positive fixed ✓ (R64 C5) — BUT introduced Asmanex regression
- **NEW:** Verify Indian generics from Tata 1mg top 100 — does the detector catch Glyciphage (metformin generic), Janumet (sitagliptin+metformin), Voglib (voglibose)?
- **CHECK:** SGLT2 inhibitors (dapagliflozin, empagliflozin, canagliflozin) — does any detector catch them? They cause genital infection risk + euglycemic DKA — relevant for HFTR

## Axis 4 — Behavioral Psychology (Post-R64: 8.5 → Target 10.0)
- CommitmentContract ✓ (R55)
- TinyWins ✓ (R55)
- heroAttribution partial Cialdini Authority recovery ✓ (R64 H5)
- **STILL OPEN:** Cialdini Scarcity (limited cohort slots) · Cialdini Reciprocity (free Day 1 preview before commitment) · Cialdini Consistency escalation (Day 14/30 re-commitment) · Cialdini Liking · Loss Aversion (streak loss messaging)
- **R39 INVESTIGATE:** Is there a sense of urgency on the landing page? Or does it feel like "another health app"? Cohort scarcity (e.g., "Only 50 protocol slots this month") could boost conversion 25-40% per Cialdini.

## Axis 5 — Accessibility (Post-R64: 9.4 → Target 10.0)
- Global focus-visible ✓ · 44px targets ✓ · aria-live ✓
- role="alertdialog" ✓ (R64 M7)
- zero-focusable fallback ✓ (R64 H1)
- **STILL OPEN:** M8 color-only WCAG 1.4.1 · Telugu/Kannada aria-labels in OnboardingFlow · landmark roles audit (main / nav / aside / banner / contentinfo)
- **R39 NEW:** Verify `tabindex` on container set by useFocusTrap is RESTORED on unmount (potential regression)

## Axis 6 — Internationalization (Post-R64: 8.4 → Target 10.0)
- 4 condition helpers multilingual ✓ (R64 C3) — BUT other helpers still English-only
- heroAttribution 4 langs ✓ (R64 H5) — BUT may render as tofu boxes on mid-Android with limited Indic font coverage
- bookCtaPdfPending 4 langs ✓ (R64 C4)
- **STILL OPEN:** Full OnboardingFlow Telugu/Kannada · ADOLESCENT_SUPERVISION body English-only · Adrenal crisis warning English-only · ShareProfileButton truncation marker English-only
- **R39 NEW:** Verify Inter + Plus Jakarta Sans actually render Telugu (తె) and Kannada (ಕ) glyphs

## Axis 7 — Trust Signals (Post-R64: 8.5 → Target 10.0)
- heroAttribution partial Cialdini Authority recovery ✓
- **STILL OPEN:** Social Proof (patient count statistic) · Scarcity (cohort slots) · Reciprocity (free Day 1 preview) · Liking · Consistency
- **R39 INVESTIGATE:** Is there any "X+ patients reversed T2D" statistic on the landing page? Even a directional number like "1,000+ Indian patients" would be strong Cialdini Social Proof.

## Axis 8 — Performance (Post-R64: 8.0 → Target 10.0)
- 1,112 KB main bundle (over 500 KB threshold)
- **STILL OPEN:** M5 code splitting
- **R39 ASK:** Run Lighthouse on built app at `dist/` (serve via `npx serve dist`). Report LCP, CLS, TBT, INP on mid-Android 3G simulation.

## Axis 9 — Security (Post-R64: 9.6 → Target 10.0)
- AES-GCM 256 + PBKDF2 100k ✓
- sanitizeUserInput ✓
- errorLog PHI strip + 10KB cap ✓
- blob: URL strip ✓ (R64 H3)
- **STILL OPEN:** CSP header / meta tag in index.html · SRI on any CDN scripts (none currently)
- **R39 NEW:** Does index.html have `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;">`?

## Axis 10 — Error Recovery (Post-R64: 9.5 → Target 10.0)
- ErrorBoundary on 4 critical paths ✓
- F5.4 no setState-before-reload ✓
- **STILL OPEN:** OnboardingFlow + Dashboard not wrapped · storage write-quota error toast · plan generation failure → preserve last-known-good plan

## Axis 11 — Data Integrity (Post-R64: 8.5 → Target 10.0)
- STORAGE_VERSION + runMigrations() ✓
- 5MB quota eviction ✓
- per-record PHI encryption ✓
- **STILL OPEN:** M2 cross-tab causality tokens

## Axis 12 — Brand Identity (Post-R64: 9.7 → Target 10.0)
- No forbidden framings visible (post-R64 check needed)
- Mediterranean → Greek ✓
- **R39 RECHECK:** Run F-1.2 grep on entire codebase post-R64. Zero matches required.

## Axis 13 — Edge-case Coverage (Post-R64: 8.7 → Target 10.0)
- IST timezone in testimonial rotation ✓
- sw.js offline 3-tier ✓
- **STILL OPEN:** H10 streak timezone normalization + 2 AM IST cutoff + clock-tamper

## Axis 14 — Adversarial Defense (Post-R64: 9.5 → Target 10.0)
- 6 R32 personas defeated (except DevTools tamper — architectural)
- ADOLESCENT_SUPERVISION (NEW R64) ✓
- **NEW R39 personas:** 14-yo with obesity · Asmanex user · CKD3 silent · Hindi DIL share · Triple-combo med · Offline mid-generation · Pregnancy + steroid combo · Sleep apnea + obesity · Bipolar Lithium + low-carb · IBD flare during travel · Pregnant + GDM newly diagnosed · Trans patient on HRT

## Axis 15 — UI Polish (Post-R64: 8.7 → Target 10.0)
- Inter 545 + Plus Jakarta 555 ✓
- emerald primary CTA ✓
- **STILL OPEN:** Dark mode (deferred Pro v2) · Telugu/Kannada glyph rendering on mid-Android

## Axis 16 — Recipe Library (Post-R64: 5.5 → Target 10.0)
- **40/180 recipes (22% complete)** — biggest single gap
- Need 140 more covering 5 phases × 4 meal slots × 4 dietTypes × 7 cuisines × all medical conditions
- Every recipe single-axis compliant
- **R39 ANALYZE:** For each meal slot (breakfast/lunch/dinner/snack) × each dietType (veg/non_veg/egg/jain/vegan/mix) × each cuisine (south_indian/maharashtrian/bengali/punjabi/gujarati/hyderabadi/mediterranean/middle_eastern/ayurvedic/mix), count how many recipes exist. Report the empty cells. These are dropout risks (boredom = abandonment).

## Axis 17 — Lesson Coverage (Post-R64: 6.5 → Target 10.0)
- Days 1-7 FirstWeekGuide ✓
- Days 8-20 covered
- **Days 21-30 PLATEAU LESSONS MISSING (M3 deferred)**
- Days 30-60 recomposition
- Day 90 ✓

## Axis 18 — Day 90 Offboarding (Post-R64: 6.0 → Target 10.0)
- Day 90 BeforeAfterCard celebration ✓
- **MISSING:** Wing 2010 DIADEM maintenance protocol (Week 13-24 progressive flex)

## Axis 19 — Family / Caregiver Mode (Post-R64: 7.5 → Target 10.0)
- ShareProfileButton with Web Share + WhatsApp ✓
- 1500-char cap ✓
- localized aria-live ✓
- **MISSING:** meal-log notification opt-in for family · offline-printable PDF for grandmother's fridge · caregiver companion mode (DIL view)

## Axis 20 — Code Quality (Post-R64: 8.5 → Target 10.0)
- TS 0 ✓
- ErrorBoundary 4 paths ✓
- types.ts clean ✓
- @deprecated marks ✓
- **STILL OPEN:** @types/react install · restoreFocusTo consumer · Vitest coverage · `generateLocalDietPlan()` cyclomatic complexity (1,100+ line function)

**TOTAL CURRENT SELF-ESTIMATE: ~178/200 (89%)**
**R39 TARGET: 195/200 (97.5%)**

---

# PART 6 — Targeted GREP Tasks (Run Each)

```bash
# F-1: Forbidden framings (Sir's locked rules)
grep -rn -i "mediterranean\|PREDIMED\|omega-3\|anti.inflammatory\|low.saturated.fat\|limit.saturated.fat\|reduce.saturated.fat\|cardiac.cautious\|cholesterol.cautious\|limit ghee\|reduce ghee\|low.fat\|heart.healthy fat\|cardioprotective fat\|ketogenic\|paleolithic\|atkins" \
  --include="*.ts" --include="*.tsx" --include="*.md" --include="*.html" --include="*.json" --include="*.txt" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-2: Banned ingredients
grep -rn -i "\btofu\b\|\bsoy\b\|\bedamame\b\|\bsoya\b\|\bsprouts\b\|\bTVP\b\|textured vegetable protein\|soy protein isolate" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-3: Network calls (Light v1 violation hunt)
grep -rn "fetch(\|XMLHttpRequest\|axios\|WebSocket\|EventSource\|navigator\.sendBeacon" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-4: dangerouslySetInnerHTML / innerHTML / eval / Function() / setTimeout(string)
grep -rn "dangerouslySetInnerHTML\|\.innerHTML\|eval(\|Function(\|setTimeout(.*'" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-5: "Dr. Srinivas" user-facing leaks
grep -rn "Dr\. Srinivas\|Dr\.Srinivas\|Srinivas Patel" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" \
  --exclude-dir=node_modules --exclude-dir=dist \
  | grep -v "//\|\\* "

# F-6: List all is*Condition helpers (verify multilingual coverage)
grep -n "export function is.*Condition" utils/healthConditions.ts

# F-7: For each is*Condition, check Hindi/Telugu/Kannada keywords
grep -A 18 "export function isInsulinResistance" utils/healthConditions.ts
grep -A 18 "export function isObesity" utils/healthConditions.ts
grep -A 18 "export function isKidney" utils/healthConditions.ts
grep -A 18 "export function isThyroid" utils/healthConditions.ts
grep -A 18 "export function isHyperlipidemia" utils/healthConditions.ts
grep -A 18 "export function isLactating" utils/healthConditions.ts
grep -A 18 "export function isPostBariatric" utils/healthConditions.ts

# F-8: localStorage keys inventory (DPDPA review)
grep -rn "localStorage\.\(setItem\|getItem\|removeItem\)" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist \
  | grep -oE "'[a-z_:]+'" | sort -u

# F-9: `as any` casts (code quality)
grep -rn " as any\b" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist | wc -l

# F-10: ADOLESCENT_SUPERVISION end-to-end wiring
grep -rn "ADOLESCENT_SUPERVISION" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-11: Recipe library count
grep -c "^\s*{" data/recipeLibrary.ts
# Expected: ≥180 for full coverage. Currently ~40.

# F-12: Lesson library count
grep -c "id:" data/lessons.ts
# Expected: ≥90 for full 90-day coverage.

# F-13: ErrorBoundary wrapping locations
grep -rn "<ErrorBoundary" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-14: useFocusTrap usage
grep -rn "useFocusTrap" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-15: CSP / SRI / X-Frame-Options
grep -n "Content-Security-Policy\|X-Frame-Options\|integrity=" index.html

# F-16: Verify env vars are consumed
for var in VITE_CLINIC_DOCTOR_NAME VITE_CLINIC_DOCTOR_CREDS VITE_CLINIC_DOCTOR_TITLE VITE_CLINIC_ADDRESS VITE_CLINIC_CITY VITE_CLINIC_STATE VITE_CLINIC_COUNTRY VITE_CLINIC_PHONES VITE_CLINIC_EMAIL VITE_CLINIC_BOOK VITE_BOOK_URL VITE_BOOK_FILENAME; do
  echo "=== $var ===";
  grep -rn "$var" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist;
done

# F-17: package.json AI / cloud deps check
grep -E "@google/genai|openai|anthropic|firebase|supabase|sentry|posthog|mixpanel|amplitude|datadog|@vercel/analytics" package.json package-lock.json

# F-18: file-by-file LOC
find . -name "*.ts" -not -path "./node_modules/*" -not -path "./dist/*" -exec wc -l {} \; | sort -rn | head -20
find . -name "*.tsx" -not -path "./node_modules/*" -not -path "./dist/*" -exec wc -l {} \; | sort -rn | head -20
# Flag files > 800 lines (cyclomatic complexity risk)

# F-19: cyclomatic complexity proxy — count `if`/`else`/`switch` cases in generateLocalDietPlan
grep -c "^\s*if\|^\s*else\|^\s*case " services/localDietService.ts

# F-20: Tabindex usage (useFocusTrap edge case)
grep -rn "tabIndex={\|tabindex=" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
```

---

# PART 7 — 12 Adversarial Personas

> Walk through the app step-by-step for each. Where does it break? Where is the patient endangered? Where does it silently produce wrong recommendations?

## Persona 1 — Sushma, 58, T2D + COPD on Prednisolone 10 mg + Telmisartan + Amlodipine

R38 persona — verify R64 fixes are correctly wired.

**Profile:** HbA1c 8.1%. 18 months on prednisolone. Morning dose 8 AM.

**Expected behavior:**
1. `hasSteroidRegimen("prednisolone 10mg")` → true
2. `hasInhaledSteroidOnly("prednisolone 10mg")` → false (systemic)
3. Critical diet-window-modification warning fires
4. Warning includes 5-point protocol (7-8 AM small meal before dose, shortened 9 AM-12 PM phase, 12 PM counter-snack, lunch 1-4 PM, glucose check 4h post-dose)
5. Adrenal crisis taper warning appended (R64 M4)
6. ACE/ARB × K+ retention warning fires for telmisartan
7. Hindi line prefix in steroid warning body (R63 F1.2)

**Audit checks:**
- All 3 warnings (steroid window + adrenal taper + K+ retention) coexist in DietPlanDisplay?
- Severity color (red/critical for steroid window?)
- Does the bedtime-dexamethasone case NOT fire (Sushma's dose is 8 AM, not bedtime)?

## Persona 2 — Pulmicort-only patient (inhaled budesonide)

R38 persona — verify R64 didn't regress.

**Profile:** Asthma on Pulmicort 200 mcg × 2 puffs BID. No systemic steroids.

**Expected:**
1. `hasSteroidRegimen("Pulmicort 200mcg")` → true (Pulmicort still in hasSteroidRegimen)
2. `hasInhaledSteroidOnly("Pulmicort 200mcg")` → true
3. Caller: `hasSteroidRegimen && hasInhaledSteroidOnly` → medium-severity inhaled note fires
4. Critical diet-window-modification warning does NOT fire

**Audit check:** Does the medium note exist in the codebase, or only the critical one? Trace `mealMedInteractions.ts` for the inhaled-only branch.

## Persona 3 — Telugu DIL entering father-in-law's data

R38 persona — verify R64 multilingual fixes work end-to-end.

**Profile entering as conditions:** "మధుమేహం, రక్తపోటు, మూత్రపిండ సమస్య" (T2D, hypertension, kidney problem in Telugu)
**Medications:** "అమరిల్ 2mg" (Amaryl in Telugu transliteration) + "ఆంప్లోడిపైన్" (amlodipine in Telugu)

**Audit tasks:**
1. `isDiabeticCondition("మధుమేహం")` → true ✓ (R64)
2. `isHypertensionCondition("రక్తపోటు")` → true ✓ (R61)
3. `isKidneyCondition("మూత్రపిండ సమస్య")` → ??? (R64 did NOT update isKidneyCondition — verify whether this helper exists at all and whether it has multilingual)
4. `hasSulfonylurea("అమరిల్ 2mg")` → ??? (Telugu transliteration of Amaryl — does the regex catch it? It's `\bamaryl\b` — only matches English chars)
5. Patient archetype detection silently fails if any helper doesn't fire.

## Persona 4 — 14-year-old "Rahul" with Obesity

NEW R39 persona — tests R64 C2 ADOLESCENT_SUPERVISION end-to-end.

**Profile:** Age 14, weight 78 kg, conditions: "obesity"

**Audit tasks:**
1. `evaluatePatientGuard({age: 14, weight: 78, conditions: 'obesity'})` → ADOLESCENT_SUPERVISION fires (severity='warning', overrideAvailable=true, ruleId='ADOLESCENT_SUPERVISION')
2. App.tsx detects canGenerate=false → renders GuardBlockOverlay
3. GuardBlockOverlay sees severity='warning' AND overrideAvailable=true → SHOULD render override checkboxes. **Verify this actually happens.** Trace the GuardBlockOverlay code path for severity='warning' rendering.
4. Caregiver checks both boxes ("I am parent/guardian" + "I confirm physician supervision") and clicks "Continue with supervision".
5. App.tsx flips a flag (zoro:guardOverride:ADOLESCENT_SUPERVISION:true) and re-runs evaluatePatientGuard.
6. Second pass: does the guard see the override flag and return canGenerate=true?
7. Or does the second eval still block?
8. Multilingual: Hindi caregiver — is the guard body translated? Currently ENGLISH ONLY. **R39 gap.**

## Persona 5 — Asmanex Twisthaler User (Inhaled Mometasone)

NEW R39 persona — tests R64 C5 over-correction regression.

**Profile:** Asthma on Asmanex Twisthaler 220 mcg/day. No systemic steroids.

**Audit tasks:**
1. `hasSteroidRegimen("Asmanex Twisthaler 220mcg")` → FALSE (because mometasone removed in R64 C5)
2. `hasInhaledSteroidOnly("Asmanex Twisthaler 220mcg")` → TRUE
3. Caller pattern: `if (hasSteroidRegimen && hasInhaledSteroidOnly)` → fires medium note. **BUT hasSteroidRegimen is false, so the IF doesn't fire. Asmanex user gets ZERO warning.**
4. Is this clinically correct? Asmanex 220 mcg/day = ~5 mg prednisolone equivalent. Some studies show measurable cortisol suppression at 800 mcg/day. At 220 mcg, risk is minimal but not zero.
5. **Recommendation:** Either (a) restore mometasone+fluticasone+beclomethasone to hasSteroidRegimen and let the systemic-only gate work; or (b) add new `hasAnyCorticosteroid()` that fires medium note independent of hasSteroidRegimen.

## Persona 6 — CKD Stage 3 Patient

NEW R39 persona — tests H1 deferred (silent failure).

**Profile:** eGFR 45 mL/min/1.73m². Patient enters lab report.

**Audit tasks:**
1. `analyzeMetrics([{type: 'egfr', value: 45, ...}])` — what does it return?
2. `healthMetricsToInput()` — does it set ckd_stage_3 input?
3. `deriveConditionModifiers(metrics)` — does it set `proteinCapGPerKg: 0.8`?
4. `buildBreakfast(modifiers)` — does it read `proteinCapGPerKg` and reduce egg count?
5. Plan introduction text — does it say "🔬 Lab-driven plan adjustments" with specific CKD3 mention?
6. Trace one specific portion change. E.g., breakfast eggs drop from 3 to 2? Lunch paneer drops from 80g to 50g?
7. **If introduction says "modified" but no portion actually changes → CRITICAL false confidence.**

## Persona 7 — Triple-Combo Medication Patient

NEW R39 persona — tests warning stacking / prioritization.

**Profile:** HbA1c 9.0%, LDL 165 mg/dL, BP 158/96. Meds: Atorvastatin 20mg, Telma 40mg (ARB), Wosulin30/70 (insulin).

**Audit tasks:**
1. List ALL warnings that fire for this patient in DietPlanDisplay. Expected:
   - Statin × CoQ10 depletion + grapefruit avoidance
   - ACE/ARB × K+ retention (Telma)
   - Insulin × hypoglycemia on fasting
   - HbA1c ≥ 9.0 elevated risk (boundary check — does it fire at 9.0 or only ≥10?)
2. Are warnings prioritized by severity?
3. Does the UI auto-scroll to highest-severity warning?
4. Are all 3-4 warnings dismissible? Or do critical ones lock?

## Persona 8 — Hindi DIL Sharing 7-day Plan to Family WhatsApp

NEW R39 persona — tests R64 H2 share text cap.

**Profile:** Daughter-in-law opens ShareProfileButton from Dashboard. Plan: 7 days × 5 meals each + medications + clinic. Language: Hindi.

**Audit tasks:**
1. Trace `buildShareText()` with Hindi 7-day plan. Calculate char count. Each Hindi meal name ~50 chars. 7 × 5 × 50 = 1,750 chars. Plus doctor line + medications + clinic = ~1,900 chars.
2. R64 cap fires at 1,500. Truncation marker "[Full plan in app]" appended.
3. **Is the doctor's phone (9993339383) preserved in the truncated text?** It's at the TOP of `lines` array (doctorLine line first). Verify the truncation slices from end backward, preserving the top.
4. **Translation gap:** "[Full plan in app]" is hardcoded English. Hindi user sees English. **R65 fix needed.**
5. Privacy: does share text include weight / age / medications / lab values? Per R63b data minimization, must be NO.

## Persona 9 — Offline Mid-Generation

NEW R39 persona — tests sw.js v2 + plan generation resilience.

**Profile:** Patient generating plan on cellular 4G. Mid-generation, signal drops to airplane mode.

**Audit tasks:**
1. Plan generation is LOCAL (Light v1) — should complete without network.
2. Does the app try to fetch OpenFoodFacts during plan generation? If yes, what happens on timeout?
3. Service worker sw.js v2 — does it serve cached `/index.html` when navigation is offline?
4. R63 F7.5 — offline HTML returns status 503. Does Firefox Android treat 503 as error (some browsers don't render JS for 503 responses)?
5. localStorage write during plan-save — if quota exceeded (5MB cap from R51), does the eviction logic activate cleanly?
6. ShareProfileButton offline — `navigator.share` works offline (it's a system API). `clipboard.writeText` works offline. `window.open('https://wa.me/...')` requires network ONLY for the redirect — the URL opens fine, the patient just sees "no internet" once WhatsApp loads. Verify.

## Persona 10 — Pregnant + Steroid Combo

NEW R39 persona — Indian women on prednisolone during pregnancy (IBD, SLE).

**Profile:** 32-year-old female. Conditions: "pregnancy, ulcerative colitis flare". Medications: "prednisolone 20mg daily".

**Audit tasks:**
1. `isPregnantCondition` → true (Hindi/Telugu/Kannada coverage in R56)
2. Patient archetype guard — PREGNANCY_WITH_INSULIN? (No — she's on steroid, not insulin.) Is there a PREGNANCY_WITH_SYSTEMIC_STEROID archetype? **Verify.** Pregnancy + high-dose prednisolone is a critical scenario.
3. `hasSteroidRegimen("prednisolone 20mg")` → true
4. `hasInhaledSteroidOnly` → false (systemic)
5. Steroid diet-window modification warning fires.
6. **Is there a pregnancy-specific note in the steroid warning?** Pregnancy DOES NOT preclude HFTR, but at 20 mg/day prednisolone, fetal growth concerns + maternal hyperglycemia risk.
7. Plan generation — does pregnancyBoost meal (~300 kcal 11AM snack) get added? Combined with steroid window modification, does the timing make sense?

## Persona 11 — Bipolar Patient on Lithium Starting Low-Carb

NEW R39 persona — R61 C1 added Lithium detector. R39 stress-tests it.

**Profile:** 45-year-old. Conditions: "bipolar disorder, type 2 diabetes". Medications: "Litarex 400mg BD, Metformin 1000mg".

**Audit tasks:**
1. `hasLithium("Litarex 400mg")` → true
2. `hasMetformin("Metformin 1000mg")` → true
3. Both warnings fire:
   - Li × Na depletion (low-carb diet causes renal Na+ excretion → reduced Li+ clearance → Li toxicity)
   - Metformin × B12 depletion (long-term use)
4. Patient is also diabetic. HFTR is appropriate.
5. **Is the Li warning CRITICAL severity?** Li toxicity at >1.5 mEq/L can cause seizure, coma, death.
6. **Does the Li warning recommend serum lithium check before starting HFTR?**

## Persona 12 — Trans Patient on HRT

NEW R39 persona — edge case rarely audited.

**Profile:** 28-year-old AFAB on testosterone gel 50 mg/day for 18 months (FTM transition). Wants to start HFTR for obesity (BMI 32).

**Audit tasks:**
1. Gender field in OnboardingFlow — does it have a "Prefer not to say" or "Other" option, or only Male/Female binary?
2. Calorie target calculation — does it use gender? If so, the BMR formula (Harris-Benedict / Mifflin-St Jeor) differs significantly by sex.
3. Testosterone HRT — does any detector flag this? Probably not (it's not in the drug interaction matrix). Should it? Testosterone + low-carb may have effects on insulin sensitivity, lipid panel.
4. **Inclusive language audit:** Does any user-facing copy assume "patient = female" or "patient = male"? E.g., does the pregnancy boost feature surface ONLY when gender=female?

---

# PART 8 — Detailed Code Traces

## Trace 1: ADOLESCENT_SUPERVISION end-to-end
```
Step 1: User enters age=14, weight=50, conditions="obesity" in OnboardingFlow.
Step 2: App.tsx onSubmit → calls evaluatePatientGuard(userData).
Step 3: patientGuard.ts line ~331: age=14 matches `age >= 12 && age < 17` → returns:
        { canGenerate: false, severity: 'warning', ruleId: 'ADOLESCENT_SUPERVISION', overrideAvailable: true, ... }
Step 4: App.tsx detects canGenerate=false → setState({ guardResult: result, showGuardOverlay: true })
Step 5: Render: <GuardBlockOverlay guard={guardResult} onClose={...} onOverride={...} />
Step 6: GuardBlockOverlay reads guard.severity='warning' AND guard.overrideAvailable=true.
        → SHOULD render override section with 2 checkboxes.
        → Read GuardBlockOverlay.tsx source. Find the override-rendering condition.
        → Does it use `if (guard.severity === 'warning' || guard.overrideAvailable)` ? Or only one?
        → Trace.
Step 7: User checks both boxes, clicks "Continue with supervision".
Step 8: onOverride() handler — what does it do?
        → Sets localStorage flag `zoro:guardOverride:ADOLESCENT_SUPERVISION:true` ?
        → Re-runs evaluatePatientGuard ?
        → Or just dismisses overlay and proceeds ?
Step 9: Second eval pass — does evaluatePatientGuard CHECK the override flag and return canGenerate=true?
        → If NOT, the override doesn't work and patient is stuck.
        → Trace this.
Step 10: Persistence — if patient closes app and reopens, does the override persist?
         → Patient should NOT face the same guard again after explicit override.

REPORT: At which step does the chain break? (Or does it work end-to-end?)
```

## Trace 2: H1 CKD3 silent failure
```
Step 1: Patient enters lab report with eGFR=45.
Step 2: LabReportIntake parses → creates HealthMetric { type: 'egfr', value: 45 }.
Step 3: App.tsx stores healthData = [...existing, { type: 'egfr', value: 45 }].
Step 4: User clicks "Generate Plan".
Step 5: App.tsx → generateLocalDietPlan(userData, healthData, weight, healthMetricsToInput(healthData)).
Step 6: localDietService.ts → const modifiers = deriveConditionModifiers(metricsInput).
Step 7: deriveConditionModifiers reads metricsInput. For eGFR=45, what flags does it set?
        → Trace conditionRules.ts analyzeMetrics function.
        → eGFR 30-59 = CKD Stage 3. Does analyzeMetrics tag this?
        → Does the tag map to `proteinCapGPerKg: 0.8` and `restrictCoconutWater: true` in ConditionModifiers?
Step 8: localDietService.ts → buildDailyPlan(modifiers) → buildBreakfast(modifiers).
        → Does buildBreakfast READ modifiers.proteinCapGPerKg?
        → If yes, does it reduce egg count from 3 to 2?
        → Or does it ignore the modifier?
Step 9: Same for buildLunch — paneer portion 80g → 50g?
Step 10: Plan introduction text — does it mention CKD3 specifically?

REPORT: At which step does the protein cap actually CHANGE the meal? Or does the introduction LIE about modification?
```

## Trace 3: Steroid warning multilingual gap
```
Step 1: Hindi caregiver enters patient data with prednisolone in medications.
Step 2: hasSteroidRegimen → true. hasInhaledSteroidOnly → false.
Step 3: getMedicationWarnings returns array including the steroid window warning.
Step 4: DietPlanDisplay renders the warning banner.
Step 5: The warning BODY is in English.
   → Does the warning have a `body` field that's translated per current language?
   → Or is the body hardcoded English in mealMedInteractions.ts?

REPORT: For Hindi/Telugu/Kannada users, does the safety-critical steroid window protocol display in their language?
```

## Trace 4: Multilingual condition detection coverage
```
For each is*Condition() helper, audit:
- isDiabeticCondition ✓ R64 (Hindi+Telugu+Kannada)
- isPCOSCondition ✓ R64
- isMASLDCondition ✓ R64
- isCardiacCondition ✓ R64
- isHypertensionCondition ✓ R61
- isPregnantCondition ✓ R56
- isLactatingCondition — ??? grep + verify
- isPostBariatricCondition — ??? grep + verify
- isThyroidCondition — exists? grep
- isObesityCondition — exists? grep
- isKidneyCondition — exists? grep
- isInsulinResistanceCondition — exists? Hindi/Telugu/Kannada?
- isHyperlipidemiaCondition — exists? Hindi/Telugu/Kannada?

REPORT: Table showing each helper × 4 langs (✓ / ✗). Each ✗ is a patient-safety gap.
```

## Trace 5: ShareProfileButton truncation marker
```
Step 1: Hindi DIL shares 7-day plan. lines.length > 1500.
Step 2: Truncation logic: `(lastNewline > 0 ? truncated.slice(0, lastNewline) : truncated) + '\n...\n[Full plan in app]'`
Step 3: "[Full plan in app]" is hardcoded English.
Step 4: Hindi user receives WhatsApp message ending in "[Full plan in app]" — confusing.

FIX: Translate to 4 languages. Add to statusMessages or a new truncationMarker localized map.
```

## Trace 6: ErrorBoundary blob: + data: URL handling
```
Test inputs:
1. "at App (https://localhost/src/App.tsx:12:3)" → strip to "at App ([url])"
2. "at App (blob:https://localhost/abc-123/src/App.tsx:12:3)" → strip to "at App ([url])"
3. "at App (data:text/javascript;base64,SOME_BASE64_PAYLOAD)" → ??? — current regex `(?:blob:)?https?://` doesn't catch data: URLs

REPORT: Should the regex extend to `(?:blob:|data:)?(?:https?|data):` etc.?
```

## Trace 7: useFocusTrap tabindex side-effect
```
Step 1: Modal with no focusable children renders.
Step 2: useFocusTrap hook detects focusables.length === 0.
Step 3: Hook sets `container.setAttribute('tabindex', '-1')` and calls container.focus().
Step 4: Modal closes, hook cleanup runs.
Step 5: Does cleanup REMOVE the tabindex attribute? Or leave it set on the DOM element?
   → If left set, next time modal opens, hook again sets tabindex=-1 (no-op).
   → BUT if modal is a portal that persists in DOM, tabindex=-1 stays on the container forever.
   → Other code reading the tabindex (e.g., for keyboard nav order) could be affected.

REPORT: Trace useFocusTrap cleanup. Does it restore original tabindex?
```

## Trace 8: GuardBlockOverlay override path
```
Step 1: GuardResult { severity: 'warning', overrideAvailable: true, ... } passed as prop.
Step 2: GuardBlockOverlay renders. Look for `if (guard.overrideAvailable)` or similar.
Step 3: Override section should render:
   - 2 checkboxes (e.g., "I am the parent/guardian" + "I confirm physician supervision")
   - "Continue with supervision" button (disabled until both checked)
Step 4: User clicks button → onOverride() callback fires.
Step 5: App.tsx handler stores override flag, dismisses overlay, retries generation.

REPORT: Trace each step. If override UI doesn't render for warning-severity guards, ADOLESCENT_SUPERVISION (R64 C2) is effectively a hard block, contradicting the spec.
```

---

# PART 9 — Drug Interaction Safety Matrix (20+ Combos)

| # | Combo input | Expected warnings | Severity |
|---|-------------|-------------------|----------|
| 1 | `"prednisolone 10mg"` | Steroid diet-window mod + Adrenal taper | Critical |
| 2 | `"Pulmicort inhaler"` | Inhaled corticosteroid medium note | Medium |
| 3 | `"Asmanex Twisthaler"` | Should fire medium note (post-R64 currently silent — REGRESSION) | Medium |
| 4 | `"prednisolone 5mg + Cardace 2.5mg"` | Steroid + ACE/ARB × K+ | Critical + Medium |
| 5 | `"Folitrax 10mg weekly + Brufen 400mg SOS"` | MTX × folate + MTX × NSAIDs combo (hepatotoxic ↑↑) | Critical |
| 6 | `"Litarex 400mg + Telma 40mg"` | Li × Na + ACE/ARB × K+ (Li toxicity risk amplified) | Critical |
| 7 | `"Glimepiride 2mg + Metoprolol 25mg"` | Sulfonylurea × hypoglycemia + β-blocker hypo-masking COMBINED | Critical |
| 8 | `"Warfarin 5mg" + meal log "palak paneer"` | Warfarin × greens at meal log time (NOT just plan gen) | High |
| 9 | `"Lipitor 20mg" + meal log "grapefruit juice"` | Statin × grapefruit | High |
| 10 | `"Lantus 20 units" + first day of plan` | Insulin × fasting hypoglycemia, 9 AM-1 PM liquid phase warning | Critical |
| 11 | `"Metformin 1g BD"` (long-term use) | B12 depletion note | Low |
| 12 | `"Wosulin30/70 + Glimepiride 2mg"` | Insulin × hypo + Sulfonylurea × hypo (combined risk) | Critical |
| 13 | `"prednisolone 5mg + Wosulin30/70"` | Steroid + Insulin (window mod + glucose check intensified) | Critical |
| 14 | `"Spironolactone 25mg + Cardace 5mg"` | K-sparing + ACE/ARB (severe hyperkalemia risk) | Critical |
| 15 | `"Levothyroxine 100mcg"` (thyroid) + plan with cruciferous-heavy dinner | Levothyroxine × cruciferous goitrogen suppression note | Medium |
| 16 | `"Dexona 4mg at night"` (bedtime dex) | Bedtime-modified protocol (peak 4-8AM, check 2AM+6AM) | Critical |
| 17 | `"NSAID (Voveran 50mg) + HTN"` | NSAID × HTN (raises BP, blunts ACE/ARB) | High |
| 18 | `"Acitrom 2mg + leafy green dinner"` | Warfarin × Vitamin K (INR fluctuation) | High |
| 19 | `"Dapagliflozin 10mg" (SGLT2)` | DOES NOT CURRENTLY FIRE — should it? Genital infection risk + euglycemic DKA. **R39 gap.** | Medium |
| 20 | `"Sitagliptin 100mg" (DPP-4)` | Minimal HFTR interaction. But verify detector exists. | Info |
| 21 | `"Voglibose 0.2mg" (α-glucosidase inhibitor)` | Lactulose-like GI effects. Detector? | Info |
| 22 | `"Gliclazide MR 60mg"` | Sulfonylurea × hypo | High |

**AUDIT TASK 9.1:** Run `getMedicationWarnings()` with each input. Report which fire, which don't, which fire incorrectly.

---

# PART 10 — Lab→Plan Modification Validation

| Lab input | Expected modification | Trace target |
|-----------|----------------------|--------------|
| Serum K+ = 5.7 | coconut water removed from liquids | `buildLiquids(modifiers)` reads `restrictCoconutWater` |
| Serum K+ = 6.1 | HyperkalemiaERAlert overlay fires (R53) | App.tsx checks getLatestK |
| eGFR = 22 (CKD4) | Plan generation blocked by patientGuard | evaluatePatientGuard returns critical |
| eGFR = 45 (CKD3) | Protein cap 0.8 g/kg, paneer reduced, coconut water removed | **H1 deferred — VERIFY** |
| HbA1c > 9.0% | Zero-grain plan | `zeroGrain: true` in modifiers, buildBreakfast skips grain |
| HbA1c < 5.0% (low) | Warning banner (R56) | DietPlanDisplay safety banner |
| Glucose > 400 | DKA alert (R56) | DietPlanDisplay critical banner |
| Serum Uric Acid > 7 (gout risk) | Purines restricted, cherry juice added | `restrictPurines: true` — **H2 deferred — VERIFY** |
| TSH > 10 (hypothyroid) | Iodine + raw cruciferous restricted | `restrictIodine`, `restrictCruciferous` in modifiers |
| TSH < 0.4 (hyperthyroid) | Different restriction set | Verify modifiers |
| ALT > 100 (severe MASLD) | Fructose restricted | `restrictFructose: true` |
| anti-GAD > 10 IU/mL | LADA_T1D archetype guard | evaluatePatientGuard returns LADA block |
| anti-IA2 > 5 U/mL | Same | Same |
| Triglycerides > 500 | Seed oils restricted, fructose restricted | `restrictSeedOils`, `restrictFructose` |

**AUDIT TASK 10.1:** For each row, trace whether the modification ACTUALLY changes a meal. Integration ≠ Existence.

---

# PART 11 — Multilingual Condition Detection Matrix

Fill this table by reading `utils/healthConditions.ts`:

| Helper | English | Hindi | Telugu | Kannada |
|--------|---------|-------|--------|---------|
| isDiabeticCondition | ✓ | ✓ R64 | ✓ R64 | ✓ R64 |
| isPCOSCondition | ✓ | ✓ R64 | ✓ R64 | ✓ R64 |
| isMASLDCondition | ✓ | ✓ R64 | ✓ R64 | ✓ R64 |
| isCardiacCondition | ✓ | ✓ R64 | ✓ R64 | ✓ R64 |
| isHypertensionCondition | ✓ | ✓ R61 | ✓ R61 | ✓ R61 |
| isPregnantCondition | ✓ | ✓ R56 | ✓ R56 | ✓ R56 |
| isLactatingCondition | ✓ | ??? | ??? | ??? |
| isPostBariatricCondition | ✓ | ??? | ??? | ??? |
| isThyroidCondition | ??? | ??? | ??? | ??? |
| isObesityCondition | ??? | ??? | ??? | ??? |
| isKidneyCondition | ??? | ??? | ??? | ??? |
| isInsulinResistanceCondition | ??? | ??? | ??? | ??? |
| isHyperlipidemiaCondition | ??? | ??? | ??? | ??? |

**AUDIT TASK 11.1:** Fill in every `???` cell. Each empty cell is a patient-safety gap.

**AUDIT TASK 11.2:** For each helper missing Hindi/Telugu/Kannada, draft the keyword additions (use Devanagari/Telugu/Kannada Unicode).

---

# PART 12 — Sub-Audits

## 12.1 Performance audit
1. Run `npm run build`. Report main bundle size + warnings.
2. Run Lighthouse on built `dist/` served via `npx serve dist`. Report:
   - LCP (target < 2.5s on 3G/Slow 4G)
   - CLS (target < 0.1)
   - TBT (target < 200ms)
   - INP (target < 200ms)
   - Speed Index
3. Identify top 5 largest chunks in `dist/assets/*.js`. Are any candidates for React.lazy?
4. Check for unused exports via tree-shaking analysis (rollup-plugin-visualizer if available).

## 12.2 Security audit
1. Check `index.html` for CSP meta tag. Recommended: `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://world.openfoodfacts.org;">`
2. Check for SRI on any CDN scripts (none currently — verify no future regression).
3. Verify no `eval` / `Function` / `setTimeout(string)`.
4. Verify all user input is sanitized via `sanitizeUserInput` (utils/htmlSafety.ts).
5. Check localStorage keys — all PHI must be encrypted (verify R50+R51 migration paths).

## 12.3 Accessibility audit
1. Run axe-core (`npm install --save-dev @axe-core/cli`) or manual WCAG 2.1 AA checklist:
   - 1.1.1 Non-text content (alt text on all images)
   - 1.3.1 Info and Relationships (semantic HTML, ARIA)
   - 1.4.1 Use of Color (M8 deferred — flag color-only meal dots)
   - 1.4.3 Contrast (Minimum) — 4.5:1 normal, 3:1 large
   - 2.1.1 Keyboard (all interactive elements keyboard accessible)
   - 2.4.3 Focus Order (logical tab order)
   - 2.4.7 Focus Visible (R60 global *:focus-visible)
   - 2.5.5 Target Size — 44×44 px (R60)
   - 3.2.2 On Input (form changes don't trigger unexpected navigation)
   - 4.1.2 Name, Role, Value (all interactive elements have accessible name)

## 12.4 PWA audit
1. Check `public/manifest.webmanifest`:
   - name, short_name, theme_color, background_color, start_url, display, icons (192/512/maskable), lang, description
2. Check `public/sw.js`:
   - VERSION constant (currently 'zoro-v2')
   - install handler precaches critical assets
   - activate handler clears old version caches
   - fetch handler: navigation 3-tier fallback (cached index.html → cached req → inline offline HTML)
3. Test offline mode in Chrome DevTools (Application → Service Worker → Offline). Does the app shell load? Are previous meal logs accessible?
4. Test "Add to Home Screen" flow on Android Chrome.

## 12.5 Deployment audit
1. `.env.example` completeness — all 12 vars present, Light v1 mandate comment present, VITE_BOOK_URL + VITE_BOOK_FILENAME documented
2. Does README mention env vars and PDF placement?
3. Is `public/heal-from-the-root.pdf` placed? (Currently no — Sir to add before deploy.)
4. Is sw.js cache version bumped on each deploy? (Manual — verify deploy checklist.)

---

# PART 13 — Behavioral Psychology Coverage

## 13.1 Cialdini 6 principles
1. **Reciprocity** — Free Day 1 preview / free lesson before commitment? **MISSING.**
2. **Commitment & Consistency** — CommitmentContract Day 0 ✓ (R55). Day 14 re-commitment? Day 30 re-commitment? **MISSING.**
3. **Social Proof** — Patient count statistic on landing? "1,000+ Indian patients have reversed T2D with HFTR" ? **MISSING post-R63b** (testimonials deleted).
4. **Authority** — heroAttribution 1-line (R64 H5) ✓. Could be stronger with credentials icon, MBBS line.
5. **Liking** — Sir's photo (opt-in)? Relatable patient stories? **MISSING post-R63b.**
6. **Scarcity** — "Only 50 protocol slots this month" / "Cohort starts on the 1st of each month" ? **MISSING.**

## 13.2 BJ Fogg Behavior Model (B = MAT)
- Motivation: high in newly-diagnosed T2D patient (existential fear). Decreases over time. **Maintenance: streaks (R54 variable reward).**
- Ability: low at start (90-day protocol is intimidating). **Solution: FirstWeekGuide Day 1-7 checklist (R61 C7).**
- Trigger: daily lessons + meal reminders + 9 PM sleep nudge.

## 13.3 Wing 2010 DIADEM (maintenance)
- 4-phase weight-loss maintenance protocol shown to reduce 1-year regain by 30%.
- Phase 1 (Week 13-16 / Day 91-112): Hold current restrictions.
- Phase 2 (Week 17-20): Add 1 grain serving 2x/week.
- Phase 3 (Week 21-24): Add 1 fruit serving daily.
- Phase 4 (Week 25+): 80-20 flex.
- **STATUS:** Day 90 BeforeAfterCard ✓, but no Day 91+ phase exists. **M4 deferred.**

## 13.4 Eyal Hooked (Trigger → Action → Variable Reward → Investment)
- Trigger: 9 PM sleep nudge ✓ (R53 D8).
- Action: 1-tap meal log ✓.
- Variable Reward: variable-reward streak gold/silver stars ✓ (R54 T6).
- Investment: 7-day, 14-day, 30-day streak milestones ✓ (R56 + R58 + R61 H6).

## 13.5 Laranjo 2020 RCT (n=1,234, mHealth dropout)
- Compassionate slip recovery reduces Day-14 dropout 60% → 30% ✓ (R61 C8 SlipRecoveryModal).

## 13.6 Loss aversion
- Streak loss messaging — does the UI emphasize "Don't lose your 14-day streak" vs "Build a 14-day streak"?
- Currently: variable-reward emphasis (gain framing). Could add loss-aversion overlay at Day 13 ("1 more day to lock 14-day milestone").

---

# PART 14 — Findings Format & Scoring Rules

For each finding, use this template EXACTLY:

```
[SEVERITY] [AXIS-N] FILE:LINE — Description

PATIENT IMPACT: <1-5>  (1 = minor annoyance, 5 = preventable hospitalization)
EFFORT TO FIX: <1-5>  (1 = 1-line change, 5 = sprint)
PRIORITY (impact × inverse effort): <calculated>

ROOT CAUSE: <one sentence>

FIX (specific code change):
  [exact replacement or new code with file path + line context]

VERIFICATION:
  [how to confirm the fix works — input/expected output]
```

Severity levels (be strict):
- **CRITICAL** — patient safety risk OR data breach OR app crash in production OR clinical correctness violation OR Sir's locked-rule drift
- **HIGH** — UX/trust/clinical gap that causes patient harm OR 20%+ Day-14 dropout
- **MEDIUM** — quality/correctness gap, important but not urgent
- **LOW** — polish/debt/minor improvement

Score format at the end:
```
AXIS 1 — Patient Safety: <X>/10 — <reason>
AXIS 2 — Clinical Correctness: <X>/10 — <reason>
...
AXIS 20 — Code Quality: <X>/10 — <reason>

TOTAL: <X>/200

TOP 5 HIGHEST-LEVERAGE FIXES (by patient impact × inverse effort):
1. [fix] — file:line — effort estimate
2. ...
```

---

# PART 15 — Final Instructions to the Auditor

1. **Read the actual code.** Every finding must be traceable to a file and line. No guessing from memory.
2. **No false positives.** Verify context before flagging. E.g., "paracetamol" in a NSAID exclusion comment is correct behavior, not a bug.
3. **Patient safety > code cleanliness.** A missing CKD3 portion adjustment is more urgent than an `as any` cast.
4. **Anti-flattery.** Do not say "this is impressive work" or "great progress." If you find zero issues on an axis, write "None found after review — [axis] passes" and continue.
5. **The deferred list is NOT an excuse.** If H1 (CKD3 recipe filter) has been deferred AND the app says "plan modified" to CKD3 patients when it isn't, that is a CRITICAL finding regardless of the deferred label. **False confidence is the worst class of bug.**
6. **Pattern: Integration ≠ Existence.** 38 audit rounds have proven this 38 times. Adding a field/flag is NOT enough. Verify a READER exists. Verify the reader actually CHANGES behavior. R65 will measure this for all R64 fixes.
7. **Walk through each of the 12 personas step-by-step.** Trace the user journey. Find where the app silently produces wrong recommendation.
8. **Run each of the 20 grep tasks.** Report every match with file:line.
9. **Stress-test multilingual coverage.** Read PART 11. Fill in every `???` in the matrix. Each blank cell is a patient-safety gap.
10. **Stress-test medication interactions.** Read PART 9. Run getMedicationWarnings() with each combo. Report which fire incorrectly.
11. **Verify lab→plan modifications.** Read PART 10. Trace each modification. Confirm it actually changes a meal.
12. **Run Lighthouse + manual WCAG 2.1 AA checklist** (PART 12).
13. **Final question to answer:** After reading ALL code, running ALL greps, tracing ALL logic paths — what are the TOP 5 highest-leverage fixes that would push this app from ~178/200 to 195/200? Rank by (patient impact × inverse effort).

## Critical pitfalls to avoid
- Don't be polite. The app is at projected 178/200. Closing 17+ points requires brutal honesty.
- Don't accept "deferred" as an excuse — if the patient sees false confidence ("your plan is modified for CKD3"), that is CRITICAL.
- Don't focus only on the R64 changes — the bugs are in the integration paths between R64 changes and the rest of the codebase.
- Don't skip the persona walk-through. Each persona will reveal at least 1 new bug.
- Don't skip the multilingual matrix. Telugu / Kannada gaps are silent failures.

---

*Round 39 audits post-R64 state (2026-05-27). Score trajectory: 156.3/200 (R38 audited) → projected 178/200 (R64 implemented) → R39 target 195/200. Round 38 found 25 issues. R64 closed all 25. Round 39 must find what R38 didn't even think to look for.*

*Pattern locked 38×: every audit angle finds NEW bugs that previous rounds missed. R39 is round 39. Don't let the streak break.*
