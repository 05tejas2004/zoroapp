# 🏆 CODEBUFF ROUND 37 — THE ULTIMATE PERFECTION AUDIT

> **Claude + DeepSeek Combined Intelligence Challenge — find EVERY bug, EVERY error, EVERY imperfection.**
>
> This audit prompt is the toughest possible challenge for an AI audit pipeline. The app you are reviewing is **Zoro NutriDiet — Heal From The Root**, a 90-day chronic-disease-reversal protocol by Dr. Srinivas Patel Punyala (Davanagere). It has gone through 36 prior audit rounds and 61 patches. The target is **WORLD-CLASS PERFECTION (200/200)** — a level no Indian health app currently meets.
>
> Your job is not to flatter, not to PASS politely. Your job is to be **brutally honest**, find what previous rounds missed, push every domain to 10/10, and rank findings by patient impact × effort.

---

## PART 0 — Setup

### App identity
- **Name:** Zoro NutriDiet
- **Tagline:** Heal From The Root (HFTR)
- **Author:** Dr. Srinivas Patel Punyala — MBBS, 15+ yrs metabolic-reversal experience — 9993339383 / 9642965723 — Davanagere, Karnataka
- **Target patient:** Indian adults age 30-70 with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI
- **Languages:** English (primary), Hindi (paritized), Telugu / Kannada (questionnaire pending)
- **Devices:** mid-range Android primary, low digital literacy assumed
- **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · Lucide · PWA · IndexedDB · Web Crypto API
- **Bundle:** 1095 KB main + 517 KB pdf lazy chunk (post-R61, target ~700 KB)
- **Architecture mandate:** Light v1 — **ZERO AI / ZERO API / ZERO cloud** (OpenFoodFacts barcode lookup = ONLY permitted external — open data, not AI inference)
- **Compliance:** DPDPA Section 9 (India's data-protection law) — AES-GCM 256 + PBKDF2 100k + IndexedDB key isolation already shipped (R50)

### Stakes
Every line of code must serve a real Indian patient (age 45-70, low digital literacy, family-managed, mid-range Android, Hindi/Telugu/Kannada/English) with chronic disease. Their **HEALING** is the goal. A single missed drug interaction, a single silent compliance gap, a single 8th-tap-to-Day-1-value, a single broken streak → preventable patient harm or 60% Day-14 dropout (Laranjo 2020 *J Med Internet Res*, n=1,234).

This is **NOT** another Indian health app trying to sell a subscription. It is Dr. Srinivas's **own clinical formula** delivered as code — counter to mainstream AHA/WHO sub-guidelines, evidence-backed by Siri-Tarino 2010 / Schwarz 2015 / Rinella 2023 / Kearns 2016.

---

## PART 1 — Sir's ABSOLUTELY LOCKED CLINICAL FRAMEWORK

> **These rules CANNOT be questioned, only enforced. If you find ANY violation in the codebase, that is a CRITICAL finding.**

### 1.1 Single-axis rule (Sir's signature)
- ONLY excess CARBOHYDRATE causes disease.
- Saturated fat / eggs (with yolk) / ghee / coconut oil / butter / paneer / A2 milk = **THERAPEUTIC** (the CORE of healing, NOT just "allowed").
- Cooking media: ghee · butter · coconut oil · A2 cow ghee · extra virgin olive oil ONLY.
- Refined seed oils (sunflower / soybean / canola / corn / palm / vanaspati / margarine) — strictly forbidden.

### 1.2 Forbidden framings (zero occurrences across code / copy / comments / recipes / lessons / supplements / lab reports / dashboards)
- "Mediterranean diet" / "PREDIMED study"
- "omega-3 benefits" (use "essential fatty acids" or omit entirely; benefit claims forbidden)
- "anti-inflammatory" (use "tissue-supportive" or "therapeutic")
- "low saturated fat" / "limit sat fat" / "watch saturated fat"
- "cardiac-cautious" / "cholesterol-cautious" / "limit ghee" / "low-fat" / "heart-healthy fat"
- Any phrase that contradicts the single-axis rule.

**AUDIT TASK:** grep the entire codebase including .ts / .tsx / .md / .html / .json / .css. Report EVERY occurrence with file:line.

### 1.3 Banned ingredients (zero user-facing occurrences in recipes / lessons / food DB / chip-logger catalog)
- tofu / soy / edamame / soya / TVP (phytoestrogen)
- sprouts (any variety — moong, chana, methi sprouts, alfalfa — high carb load + contamination risk)
- legumes as PRIMARY protein (small portions as digestive base are OK only in Phase 1 Ayurvedic context)

**AUDIT TASK:** check `data/indianFoodDatabase.ts`, `data/recipeLibrary.ts`, `data/foodRules.ts`, `data/lessons.ts`, `data/supplementsLibrary.ts`, `data/starterFoods.ts`, `data/quickAddRegistry.ts`, all sample HTML files in `public/`, and every component's hardcoded copy. Zero tolerance.

### 1.4 Identity
- HFTR is Dr. Srinivas's OWN formula. NEVER brand as keto / paleo / AIP / carnivore / atkins.
- Brand string exact: "Zoro NutriDiet — Heal From The Root".
- Doctor signature must surface with phone (9993339383) and city (Davanagere) at minimum.
- "Sir's rule" references in code/comments OK; "Sir" referring to Dr. Srinivas OK in dev context but NEVER user-facing.

### 1.5 Architecture
- Light v1: ZERO AI / ZERO API / ZERO cloud. OpenFoodFacts barcode = ONLY allowed external.
- All patient data local-first, encrypted at rest (AES-GCM 256 via Web Crypto API).
- Fully offline PWA (works in airplane mode after first install).
- No service worker writes from background sync.

**AUDIT TASK:** grep for `fetch(` / `XMLHttpRequest` / `axios` / `WebSocket` / `EventSource`. Any non-OpenFoodFacts endpoint = CRITICAL. Also grep for `@google/genai` / `openai` / `anthropic` in package.json + lockfile.

---

## PART 2 — Architecture Snapshot (post-R61)

### 2.1 File structure (zoro-app root)
- `App.tsx` (740 lines) — root state, routing, plan generation orchestration
- `types.ts` — all canonical interfaces (UserData, DietPlan, Meal, HealthMetric, HealthMetricType union, etc.)
- `services/` — diet plan generation (`localDietService.ts` 1100+ lines), lab parser worker, meal analyzer, scoring engine, health service
- `utils/` — secureStorage (AES-GCM + R61 versioning), healthConditions (11 medication detectors + 7 condition helpers), mealMedInteractions (warfarin × greens, statin × grapefruit, R61 5 medication-class warnings), patientGuard (9 archetypes incl. LADA), climateAdvisory (50-city zone map), htmlSafety (XSS sanitization), storageQuota (R51 eviction)
- `hooks/` — useStreak (R61 dual streak), useFastingWindow, useSymptomTracker, useCravingsLogger, useProtocolAchievements, useConsents, useAccountDeletion, useReadLessons, useSpeechRecognition
- `data/` — recipeLibrary (40/180 recipes), lessons (50/90 days), conditionRules (R61 wired analyzeMetrics → ConditionModifiers), labFieldsCatalog, foodRules, coreDietaryRules, indianFoodDatabase, supplementsLibrary, cuisines, vitCFruitsLibrary, liquidsLibrary, metDatabase, metTable, workoutTemplatesLibrary, workoutRoutines, foodComponentsLibrary, healthTopics, commonQuestions, landingTranslations, clinicConfig, starterFoods, quickAddRegistry, recipes
- `components/` — 100+ React components incl. Dashboard, OnboardingFlow, DietPlanDisplay, LabReportIntake, ChipMealLogger, GuardBlockOverlay, HyperkalemiaERAlert, CommitmentContract, TinyWinCelebration, WellbeingCheckIn, BeforeAfterCard, FirstWeekGuide (R61), SlipRecoveryModal (R61), AriaLiveRegion (R61)
- `public/` — sw.js service worker, manifest.webmanifest, sample-diet-plan.html, basic-diet-chart.html, icons, splash screens

### 2.2 What R61 just shipped (Round 36 Week 1 Sprint — 10 of 28 findings closed)
1. **M1** Storage versioning (`STORAGE_VERSION = 1`, `runMigrations()` registry in `utils/secureStorage.ts`, wired at App.tsx boot before secureStorage migration)
2. **C1** Lithium detector + Li × Na-depletion warning (Litarex / Litizine / Lithicab / Lithosun brands)
3. **C2** Methotrexate detector + MTX × folate compatibility + MTX × NSAIDs combo warning (Folitrax / Neotrexate / Imutrex / Biotrexate / Metrex brands)
4. **C3** NSAIDs detector + NSAIDs × HTN warning (Brufen / Voveran / Combiflam / Nimulid / Nise / Arcoxia / Zerodol brands — paracetamol DELIBERATELY EXCLUDED since not an NSAID)
5. **C4** Beta-blocker + ACE/ARB detectors + hypoglycemia-masking + K+ retention warnings (Tenormin / Metolar / Concor / Cardace / Telma / Diovan brands)
6. **C5** Lab→Plan bridge (THE HIGHEST LEVERAGE): `ConditionModifiers` interface + `deriveConditionModifiers()` + `healthMetricsToInput()` converter — abnormal labs now actually modify generated plan (CKD severe → coconut water removed from liquids, severe MASLD → fructose restricted, hyperthyroid → iodine + raw cruciferous limited, severe diabetes → zero-grain)
7. **C7** `FirstWeekGuide.tsx` (440 lines) — Day 1-7 checklists EN+HI, anchored to commitment-signed date, auto-dismiss after Day 7, aria-live, 44px touch targets
8. **C8** Dual streak (learningStreak + perfectStreak) + `SlipRecoveryModal.tsx` (compassionate Wing 2010 + Fogg copy, role=dialog focus trap, EN+HI) + ChipMealLogger detects `qualityGrade === 'needs_improvement'` → `addSlipDay()` + modal trigger
9. **H5** Form labels + ARIA (htmlFor + id + aria-label across LabReportIntake + OnboardingFlow + step indicator role=progressbar + aria-valuenow)
10. **H6** `AriaLiveRegion.tsx` reusable + integrations: plan-ready (assertive) / OCR progress milestones / streak milestones at 7/14/30/60/90 days (one-time per milestone)

### 2.3 What R61 did NOT ship (still deferred from Round 36)
**CRITICAL still open:**
- **C6** Steroid-induced diabetes diurnal carb timing (prednisolone / dexamethasone / methylprednisolone patients need 8 AM small carb breakfast + shortened 9 AM – 12 PM liquid phase + 12 PM "steroid counter" snack — currently silently get standard plan)

**HIGH still open:**
- **H1** CKD Stage 3 recipe filter (guard says "modified" but plan unchanged — paneer/eggs portions never reduced)
- **H2** Gout / hyperuricemia recipe filter (organ meats not filtered, cherry juice not added, hydration target unchanged)
- **H3** IBD flare recipe filter (raw salad mandatory in dinner is contraindicated in active Crohn's / UC flare)
- **H4** Dialysis partial-mode UI (patientGuard blocks generation but app is stuck — no sleep/water/lesson tracking route)
- **H7** Dr. Srinivas credentials banner (NEVER surfaced — Cialdini Authority gap)
- **H8** Testimonials populated (component exists but empty placeholder — Cialdini Social Proof gap)
- **H9** Caregiver / family share pathway (`navigator.share` + WhatsApp intent missing)
- **H10** Streak edge cases (timezone IST normalization, midnight boundary at 2 AM, device-clock tampering detection)

**MEDIUM still open:**
- **M2** Cross-tab causality tokens (last-write-wins risk)
- **M3** Day 21-30 plateau lessons (3 missing — patient interprets plateau as failure)
- **M4** Day 90 offboarding / maintenance phase (Wing 2010 DIADEM: 30% lower regain at 1 year with proper exit)
- **M5** Code splitting (1095 KB → target ~700 KB via React.lazy on OnboardingFlow / LabReportIntake / DietPlanDisplay / Dashboard)
- **M6** Error boundaries (DietPlanDisplay / LabReportIntake / BarcodeScanner — single throw kills whole tree)
- **M7** Focus trap on GuardBlockOverlay / HyperkalemiaERAlert / SlipRecoveryModal (Tab/Escape behavior)
- **M8** Color-only WCAG 1.4.1 violations (meal compliance dots, glucose range, water progress)
- **M9** Partial UserData → silently generates 70 kg default plan (under-eats 120 kg patient, over-eats 45 kg patient)
- **M10** PWA sw.js navigation fallback (deep-link in airplane mode shows "No internet" instead of app shell)

---

## PART 3 — Audit History (R47-R61, what's been verified before)

| Round | Date | Verdict | Key finding |
|-------|------|---------|------------|
| 26 | 2026-05-26 | Production readiness | XSS in groceryListMarkdown (FIXED R47) · deterministic PRNG (FIXED R47 patientSalt) |
| 27 | 2026-05-26 | Stress test | reduced-motion CSS · cross-tab storage event listener · age/weight bounds · PHI encryption (FIXED R48-R51) |
| 28 | 2026-05-27 | Clinical drug interactions | 6 drug-diet interactions silent · GI tag dead filter · pregnancy/lactation calorie boost missing (FIXED R52) |
| 29 | 2026-05-27 | Grand Master | HyperkalemiaERAlert · GI penalty in scorer · insulin word-boundary · meal-med interactions · combined hypo risk (FIXED R53) |
| 30 | 2026-05-27 | Apex audit | Patient Archetype Safety Guard (8 detectors) · climate advisory · meal plausibility · variable-reward streak (FIXED R54) |
| 31 | 2026-05-27 | Roadmap 9.5 | CommitmentContract · TinyWin · EvidencePill · scoreBreakdown propagation (FIXED R55) |
| 32 | 2026-05-27 | Unbreakable | Hindi pregnancy detection · Wosulin30/70 regex · post-bariatric terms · weight-for-age · control-char sanitize · DKA glucose>400 · K+ 5.5-6.0 intermediate · ProfileModal re-eval · DPDPA erasure (FIXED R56) |
| 33 | 2026-05-27 | Strategy lock | Mediterranean cuisine option removed → "Greek" (FIXED R57) |
| 34 | 2026-05-27 | Deferred marathon | LADA reflex (anti-GAD + anti-IA2) · Wellbeing Check-in · Day-90 TinyWin · BeforeAfterCard (FIXED R58) |
| 35 | 2026-05-27 | Recipe library 19→40 | 21 new recipes single-axis compliant (FIXED R59) |
| 36 | 2026-05-27 | Accessibility WCAG 2.1 AA | global focus-visible · 44px touch targets · aria-live water · hex→Tailwind (FIXED R60) |
| 36 sprint | 2026-05-27 | Week 1 sprint | M1+C1+C2+C3+C4+C5+C7+C8+H5+H6+THE ONE shipped (FIXED R61) — 10 of 28 closed |

**Lesson locked 36×:** every NEW audit angle finds NEW bugs. Pattern: external audit catches what internal review misses. "Integration ≠ Existence" — adding a field is NOT enough; must verify a reader exists (proven 36 times).

---

## PART 4 — 20-AXIS SCORING RUBRIC (Target: 200/200)

Score each axis 0-10. **No flattery.** Each gap from 10 must come with a concrete finding.

| # | Axis | Current self-estimate | Your target | What 10/10 means |
|---|------|----------------------|------------|-----------------|
| 1 | Patient Safety (drug interactions, lab thresholds, archetype guards, emergency alerts) | 9.5 | 10 | All 12 critical drug-diet pairs detected with Indian brands; lab values modify the plan; 9 archetypes blocked; DKA + hyperkalemia + low-HbA1c + LADA + steroid-induced diabetes covered |
| 2 | Clinical Correctness (single-axis rule, dosing math, Atwater reconciliation, GI tagging) | 9.0 | 10 | Zero drift in copy / code / comments / recipes / lessons / supplements / sample HTML; all calorie math Atwater-correct; GI tag drives scorer; portion sizes correct for archetype |
| 3 | Drug Interactions (regex precision, false-positive rate, Indian brand coverage) | 9.0 | 10 | All 12 classes detected; word-boundary lookahead correct (`\binsulin\b(?!\s+resistance)`); Indian brand coverage 95%+; paracetamol NOT in NSAIDs; warfarin × greens at meal-log time; statin × grapefruit; β-blocker × hypo-meds combined fire |
| 4 | Behavioral Psychology (Cialdini, Fogg, Wing, BJ Fogg Tiny Habits, Habitica RCT) | 8.5 | 10 | Commitment contract day 0 ✓ · Tiny Wins 5-min first reward ✓ · Variable reward streak ✓ · FirstWeekGuide ✓ · I Slipped recovery ✓ · MISSING: Cialdini Authority (Dr. credentials), Social Proof (testimonials), Scarcity (limited slots / cohort), Reciprocity (free lesson), Liking (relatable testimonials), Consistency (commitment escalation) |
| 5 | Accessibility (WCAG 2.1 AA; aspire to AAA where possible) | 9.0 | 10 | All inputs labeled, focus-visible, aria-live on dynamic content, role=progressbar, 44px touch, color contrast 4.5:1 normal + 3:1 large + 4.5:1 UI components, reduced-motion respected, focus trap on modals, semantic landmarks (main / nav / aside / banner / contentinfo) |
| 6 | Internationalization (Hindi rendering, Telugu parity, Kannada parity, font fallback, RTL safety) | 8.0 | 10 | Hindi present in OnboardingFlow + lessons + recipes + warnings; Telugu/Kannada questionnaire MISSING; font-hindi Tailwind class consistent; Devanagari + Telugu + Kannada Unicode-correct; no truncation; multilingual pregnancy/HTN keywords |
| 7 | Trust Signals (Cialdini Authority + Social Proof + Scarcity + Reciprocity + Commitment + Liking) | 6.5 | 10 | Doctor credentials banner on Welcome + Onboarding + DietPlan signed line + Settings; populated testimonials with anonymized before/after; cohort scarcity / referral chain (DIADEM Wing 2010); free lesson before commitment; commitment escalation Day 0 → Day 14 → Day 30 |
| 8 | Performance (bundle, paint, runtime, memory) | 8.0 | 10 | Main bundle < 700 KB after code-split; LCP < 2.5s on mid-Android; CLS < 0.1; TBT < 200ms; no memory leaks across navigation; passive listeners on scroll; image lazy + WebP/AVIF; service-worker pre-cache critical |
| 9 | Security (XSS / CSRF / DPDPA / clock tampering / control-char / RTL override) | 9.5 | 10 | Zero dangerouslySetInnerHTML; sanitizeUserInput strips control chars + zero-width + bidi override; AES-GCM 256 + PBKDF2 100k + IndexedDB key; clock-tamper detection on streak; CSP header / meta; X-Frame-Options; SRI on any CDN script |
| 10 | Error Recovery (boundaries, graceful degradation, fail-soft) | 7.5 | 10 | ErrorBoundary wrapping DietPlanDisplay / LabReportIntake / BarcodeScanner; storage write quota errors → toast + retry; OCR failure → manual entry path; plan generation failure → preserve last-known-good plan; offline queue for analytics (none yet — Light v1 mandate) |
| 11 | Data Integrity (storage versioning, migrations, cross-tab, conflict resolution, eviction) | 8.5 | 10 | STORAGE_VERSION + runMigrations() registry ✓ (R61); cross-tab causality tokens with tabId + updatedAt; 5MB quota eviction (R51); per-record PHI encryption (R50); per-tab conflict toast |
| 12 | Brand Identity (HFTR strictness, no drift, doctor signature) | 9.0 | 10 | Zero "Mediterranean diet" / "keto" / "paleo" / "omega-3 benefit" / "anti-inflammatory" / "low-fat" / "limit ghee" anywhere; doctor signature on plan + lesson + recipe attribution; brand color palette emerald + amber + violet consistent |
| 13 | Edge-case Coverage (timezone, midnight, clock-tamper, storage quota, offline, race conditions) | 7.5 | 10 | IST-normalized streak with 2 AM boundary; clock-tamper detection; quota → eviction → user toast; airplane mode → SW navigation fallback; rapid double-tap debounced; React Strict Mode safe; Suspense boundary fallbacks |
| 14 | Adversarial Defense (R32 break-paths: 6 personas) | 9.0 | 10 | Malicious researcher (DevTools localStorage tamper — still architectural, Pro v2 server-side validation needed); Confused patient (Hindi pregnancy ✓); Elderly caregiver (accessibility ✓); Regulatory inspector (DPDPA erasure ✓); Busy physician (drug interactions ✓ + R61 5 more); Determined adversary (LADA reflex ✓ + R61 steroid still pending) |
| 15 | UI Polish (typography hierarchy, color contrast, animation timing, hover states, dark mode) | 8.0 | 10 | Inter 545 + Plus Jakarta 555 sizing consistent; 11.5/12/13/14/16/18/22/28 type ramp; emerald-600 primary CTA; 200ms ease-out animations; respects prefers-reduced-motion; dark mode zero coverage (DEFER — Pro v2 unless trivial); skeleton loaders consistent |
| 16 | Recipe Library (target 180, current 40) | 5.5 | 10 | 180 recipes covering all 5 phases × 4 meal slots × 4 dietTypes × 7 cuisines × all medical conditions; every recipe single-axis compliant; macros Atwater-correct; condition flags (ckd_safe / uric_acid_safe / hypertension_safe / pcos_friendly / pregnancy_safe / ibs_safe / ibd_safe / dialysis_safe); evidence citation per recipe |
| 17 | Lesson Coverage (target 90 days, current 50) | 6.0 | 10 | 90 lessons day-by-day; Days 1-7 onboarding (covered by FirstWeekGuide); Days 8-14 momentum; Days 14-21 first measurable changes; Days 21-30 PLATEAU (3 missing — Wing 2010 critical); Days 30-60 recomposition; Days 60-90 maintenance prep; Day 90 celebration ✓ |
| 18 | Day 90 Offboarding (Wing 2010 DIADEM maintenance) | 6.0 | 10 | Day 90 Celebration ✓ (R58 BeforeAfterCard); MISSING: Certificate of Completion · Maintenance Phase Plan (Week 1-4 hold / Week 5-8 add 1 grain 2x/week / Week 9-12 add fruit / Week 13-16 80-20 flex) · Referral flow (WhatsApp viral coefficient 2-3) · "Continue tracking" maintenance mode |
| 19 | Family / Caregiver Mode (H9 — Indian context critical) | 5.0 | 10 | Caregiver companion mode (spouse + adult child + DIL roles); plan share via WhatsApp; emergency contact tree (Dr. Srinivas + family); meal-log notification opt-in; offline-printable PDF for grandmother's fridge |
| 20 | Code Quality (TS strict, dead code, narrow-sweep mistakes, comments, complexity, test framework) | 8.0 | 10 | TS strict mode ON; zero `as any` casts; zero dead exports; ESLint + Prettier configured; test framework (Vitest already present but coverage low); JSDoc on every export; cyclomatic complexity < 10 per function; file lines < 500 |

**TOTAL TARGET: 200/200. Current estimate ~158/200 (79%). The gap is 42 points.**

Your job: list EVERY specific finding that closes the gap.

---

## PART 5 — SIX ADVERSARIAL PERSONA TEST CASES

For each persona, walk through the app step-by-step. Where does it break? Where is the patient endangered? Where does it silently produce wrong recommendations?

### Persona 1 — Sushma, 58, T2D + Steroid-Dependent COPD, Davanagere
- Conditions: T2 Diabetes (HbA1c 8.4%) · COPD on prednisolone 10 mg/day · Hypertension on telmisartan + amlodipine
- Risk: R36 C6 — DEFERRED — steroid-induced diurnal hyperglycemia (4-8h post-dose peak) needs 8 AM small carb meal + shortened liquid phase 9 AM-12 PM + 12 PM counter-snack. Standard plan = 9 AM-1 PM no food → severe spike.
- AUDIT TASK: confirm `hasSteroidRegimen()` detector missing; confirm `buildBreakfast` / `buildLiquids` have no steroid-modified branch.

### Persona 2 — Bipolar patient on Lithium 900 mg/day starting low-carb
- R61 C1 fix: `hasLithium()` detector + Li × Na warning shipped. But:
- VERIFY: does the warning fire when patient enters "Litarex 400" only? Without word boundary, would it match "literally"? Trace `hasLithium("literally bad day")` and `hasLithium("Litarex 400")` and report.
- VERIFY: is the warning shown ONCE on plan generation or also on every meal log? Should be once (plan generation) — over-warning causes alert fatigue.

### Persona 3 — Caregiver (DIL) entering father-in-law's profile in Telugu
- Telugu condition string: "మధుమేహం, రక్తపోటు, మూత్రపిండ సమస్య" (diabetes, hypertension, kidney problem)
- VERIFY: does `isInsulinResistanceCondition` / `isHypertensionCondition` detect Telugu correctly? R56 added Hindi pregnancy + R61 added Hindi/Telugu/Kannada hypertension. Other helpers (`isDiabeticCondition`, `isCardiacCondition`, etc.) — do they have Telugu/Kannada keywords?
- AUDIT TASK: grep all `is*Condition` helpers in `utils/healthConditions.ts`. Report which support multilingual and which don't.

### Persona 4 — 12-year-old (mom downloaded app for him)
- Age field: 12. Conditions: "Type 1 Diabetes"
- Patient guard should BLOCK (pediatric + T1D = DKA risk on fasting).
- VERIFY: does `evaluatePatientGuard` correctly block? Does `GuardBlockOverlay` show with Dr. Srinivas tel?
- VERIFY: if mom dismisses overlay, can she still log meals / generate plan? Should be NO — guard is the gate.

### Persona 5 — Pregnant woman on insulin (Lantus 20U bedtime)
- Conditions string: "गर्भवती" (Hindi pregnant) + "Lantus 20U HS"
- Pregnancy + insulin = LETHAL fetal risk if fasting protocol followed.
- VERIFY: `isPregnantCondition("गर्भवती")` returns true (R56 fix)?
- VERIFY: `hasInsulin("Lantus 20U HS")` returns true (R52 fix)?
- VERIFY: combined detection → `GuardBlockOverlay` blocks plan generation?
- VERIFY: if profile updated post-onboarding (pregnancy added later), does `ProfileModal` re-eval fire (R56 BP5-Gap5C fix)?

### Persona 6 — Festival overeater on Day 12 (50,000-cal child-tap-storm)
- Patient logs 50 rotis + 30 sweets via ChipMealLogger (toddler tapped + button repeatedly)
- VERIFY: R54 plausibility check fires confirm() at >5,000 kcal OR >10 servings?
- VERIFY: if patient confirms (mistake), does meal log corrupt streak?
- VERIFY: R61 C8 slip detection — does `qualityGrade === 'needs_improvement'` trigger for sweets + roti combo?
- VERIFY: `SlipRecoveryModal` shows with learning streak preserved + perfect streak reset?

For each persona, report ANY break-path with reproduction steps + exact fix.

---

## PART 6 — 15 COVERAGE DOMAINS (each deserves a section in your final report)

### Domain 1 — Clinical Drug Interactions
- All 11 detectors in `utils/healthConditions.ts`: hasSulfonylurea, hasInsulin, hasMetformin, hasWarfarin, hasStatin, hasPotassiumRetainingDrug, hasLithium, hasMethotrexate, hasNSAIDs, hasBetaBlocker, hasACEorARB
- For EACH: regex precision (false positives / false negatives), Indian brand coverage, word-boundary correctness
- 12th MISSING detector: hasSteroidRegimen (R36 C6)
- 13th candidate: hasOralContraceptive (estrogen × clotting risk on Vit K-rich diet)
- 14th candidate: hasSSRIorMAOI (interaction with tyramine-rich aged cheese / fermented)
- 15th candidate: hasLevothyroxine (timing × calcium / coffee / fiber absorption — 1h before food)
- Cross-check `getMedicationWarnings()` — does it surface warnings in optimal order (CRITICAL first)?
- Cross-check `checkMealMedInteractions()` — does it fire at meal-log time AND lab-import time?

### Domain 2 — Lab Value Threading (R61 C5 follow-up)
- `data/conditionRules.ts` `analyzeMetrics()` returns IdentifiedCondition[] from MetricInput
- `services/localDietService.ts` `deriveConditionModifiers()` converts to ConditionModifiers
- Wired flags: proteinCapGPerKg, restrictCoconutWater, restrictFructose, restrictPurines, restrictIodine, restrictCruciferous, restrictSeedOils, zeroGrain, potassiumMgMax
- BUT: of these 9 flags, only `restrictCoconutWater` actually wired in `buildLiquids`. The other 8 are derived but NOT consumed.
- AUDIT TASK: for each remaining flag, identify the meal builder that SHOULD consume it. Report exact code-change required.
- Also: `MetricInput` is missing `urea`, `bilirubin`, `iron`, `ferritin`, `homa_ir`, `fastingInsulin`, `bp`, `egfr`, `hsCRP`, `anti_tpo`, `homocysteine`, `vitaminB12`, `microalbumin`, `potassium`, `sodium`, `anti_gad`, `anti_ia2` — all are in `HealthMetricType` union but the converter (`healthMetricsToInput`) only maps 11 of them.
- Hypertension / inflammation / kidney_stress / obesity all in `analyzeMetrics` but require `systolicBP/diastolicBP/hsCRP/urea/weightKg/heightCm` — verify converter passes them.

### Domain 3 — Patient Guard (`utils/patientGuard.ts`)
- 9 archetypes: pregnancy+insulin/diabetic, T1D, CKD 4-5, chemo, transplant, pediatric <12, eating disorder, severe underweight, LADA (R58)
- MISSING archetypes: dialysis (partial mode H4 deferred), active steroid taper (C6), bipolar on lithium (covered by hasLithium warning but not guard-blocked — judgment call), pregnant + GDM specifically, recent bariatric (<3 months — current detector matches forever)
- VERIFY: does guard fire on profile update post-onboarding (R56 BP5-Gap5C)?
- VERIFY: override flow requires 2 checkboxes (R30 design) — is checkbox state validated before override accepts?
- VERIFY: emergency contacts (108 + 9993339383 + 9642965723) present in every guard message?

### Domain 4 — Plan Generation Pipeline
- `generateLocalDietPlan(userData, unitSystem, durationDays, healthMetrics?)` is the entry point
- Pipeline order: getWeightKg → calculateDailyFatGrams (with age multiplier) → distributeDailyFat → deriveConditionModifiers (R61 C5) → Array.from(durationDays).map(buildDailyPlan)
- AUDIT TASK: does `buildDailyPlan` consume modifiers in all meal builders or only liquids? Currently buildBreakfast/Lunch/Dinner/Snacks ignore modifiers. List exactly what each should consume:
  - `buildBreakfast`: modifiers.zeroGrain → skip toast option; modifiers.proteinCapGPerKg < 0.8 → reduce eggs to 1; modifiers.restrictSeedOils → enforce ghee
  - `buildLunch`: modifiers.proteinCapGPerKg → reduce paneer/eggs portion; modifiers.zeroGrain → remove millet; modifiers.restrictPurines → remove fish; modifiers.restrictIodine → no seaweed/iodized salt
  - `buildDinner`: modifiers.restrictFructose → swap Vit C fruits to low-fructose (papaya/lemon over banana); modifiers.restrictCruciferous → swap broccoli/cabbage to cucumber/lettuce; modifiers.proteinCapGPerKg → reduce protein
  - `buildSnacks`: modifiers.restrictPurines → no chicken liver pâté; modifiers.proteinCapGPerKg → reduce nuts
  - `buildPregnancyBoost`: ignore modifiers (priority is pregnancy nutrition)
  - `buildNightTonic`: modifiers.restrictFructose → swap orange juice to lemon-water

### Domain 5 — Dual Streak System (R61 C8 follow-up)
- `hooks/useStreak.ts` returns { learningStreak, perfectStreak, longestStreak, longestPerfectStreak, slippedToday, slipDays, randomBonus, isOnFire, isLegend, isPerfectWeek, isPerfectMonth }
- VERIFY: timezone correctness — what if patient logs at 11:59 PM IST vs 12:01 AM IST? Does `todayYmd()` use IST or device local?
- VERIFY: clock-tamper detection — what if device clock set back to yesterday? (R36 H10 still deferred)
- VERIFY: 2 AM boundary — should late-night logs count as previous day? R36 audit explicitly recommends 2 AM IST cutoff.
- VERIFY: `loadSlipDays()` reads from localStorage on every render — performance OK? React profiler check.
- VERIFY: `addSlipDay()` is idempotent? (same day called twice should not append duplicate)
- VERIFY: `calculatePerfectStreakFromLogs` grace period — should slip on TODAY not break perfect streak if logged later? Currently breaks immediately.
- VERIFY: `SlipRecoveryModal` — does Escape key close it? Does focus return to ChipMealLogger Log Meal button?

### Domain 6 — Onboarding Funnel (FirstWeekGuide + CommitmentContract + tap count)
- Industry benchmark: <5 taps to Day 1 value
- Current path: Open app → Landing → Welcome → OnboardingFlow (5 steps) → Guard → CommitmentContract → BaselineTest → generateLocalDietPlan → Dashboard
- Count exact taps. Is it 7? 8? 9? Report.
- Where can taps be removed? Could OnboardingFlow be 3 steps instead of 5? Could BaselineTest be deferred to Day 3?
- VERIFY: FirstWeekGuide appears on Dashboard for first 7 days (R61 C7) — does it appear if patient skipped CommitmentContract?
- VERIFY: language preference (`zoro_language`) persists across navigation?
- VERIFY: voice-onboarding option present for >50y elderly (R30 T8 — DEFERRED)?

### Domain 7 — Trust Signals (R36 H7 + H8 + Cialdini Six Principles)
- AUTHORITY: Dr. Srinivas credentials banner — MISSING. Where should it surface? Welcome ✓, QuickStart ✓, OnboardingFlow ✓, DietPlan signed line ✓, Settings "About your doctor" ✓
- SOCIAL PROOF: `data/testimonials.ts` MISSING. Populate with 6-8 anonymized testimonials with consent flag. Surface on Dashboard after Day 7 + on Landing (pre-commit) + on Onboarding Welcome
- SCARCITY: cohort-based onboarding ("Only 50 spots in Davanagere this month") — Pro v2 candidate
- RECIPROCITY: free Day-1 lesson before commitment ask — currently commitment is BEFORE plan generation
- COMMITMENT: CommitmentContract ✓ (R55 A1) — but no escalation at Day 14 / Day 30 / Day 60
- LIKING: testimonials with photos + similar demographics — privacy-preserving design needed
- AUDIT TASK: rate each principle 0-10 with concrete code-change required

### Domain 8 — Accessibility (WCAG 2.1 AA + AAA reach)
- 1.1.1 Non-text content — every img/icon has aria-label or aria-hidden? svg with role="img"?
- 1.3.1 Info & Relationships — semantic HTML (main / nav / aside / banner / contentinfo)?
- 1.4.3 Contrast — text 4.5:1, large 3:1, UI 3:1 — verify with axe-core or manual sample
- 1.4.4 Resize text — does text scale to 200% without horizontal scroll?
- 1.4.10 Reflow — 320px viewport without horizontal scroll?
- 1.4.11 Non-text contrast (UI components, focus indicators) — verify focus ring 3:1
- 2.1.1 Keyboard — all interactions keyboard-accessible? Modal Tab cycling (R36 M7)?
- 2.4.1 Bypass blocks — skip link present (R34)?
- 2.4.6 Headings & Labels — heading hierarchy correct (h1 → h2 → h3, no skips)?
- 2.5.5 Target size — 44×44 minimum (R60 done for major buttons — verify ALL)?
- 3.3.1 Error identification — form errors announced via aria-live?
- 3.3.2 Labels or instructions — every input labeled (R61 H5)?
- 3.3.3 Error suggestion — does the app suggest the fix?
- 3.3.4 Error prevention — financial transactions (none — Light v1)? Health data? Reversible?
- 4.1.3 Status messages — aria-live present on dynamic content (R60 + R61 partial)?
- AAA reach: 2.4.10 Section headings, 1.4.6 Contrast (Enhanced 7:1)

### Domain 9 — Internationalization (Hindi parity + Telugu/Kannada deferred)
- Languages claimed: EN / HI / TE / KN
- Files with HI strings: OnboardingFlow, lessons, recipeLibrary, warnings in DietPlanDisplay, FirstWeekGuide (R61), SlipRecoveryModal (R61), CommitmentContract
- VERIFY parity: does every EN string have a HI equivalent? List EN-only strings.
- VERIFY: TE/KN questionnaire pending — R30 T8 deferred — still required for South India patients
- VERIFY: font-hindi class applied consistently? Devanagari rendering on Android system fonts?
- VERIFY: language switcher works mid-flow without losing state?
- VERIFY: multilingual condition detection — pregnancy ✓ (R56), hypertension ✓ (R61) — what about diabetic / cardiac / MASLD / PCOS / IBD / CKD / gout in HI/TE/KN?

### Domain 10 — Security (DPDPA + OWASP)
- XSS — zero `dangerouslySetInnerHTML` ✓ (R47); innerHTML check; eval/Function/setTimeout(string) check
- CSRF — N/A (Light v1, no server)
- Injection — sanitizeUserInput strips control chars + zero-width + RTL override (R56)
- DPDPA Section 9 — AES-GCM 256 + PBKDF2 100k + IndexedDB ✓ (R50-R51); comprehensive erasure ✓ (R56)
- DPDPA Section 8 — explicit consent audit trail (R57 DEFERRED — M12 candidate)
- DPDPA Section 9(2)(c) — data export decryption flow (R57 DEFERRED)
- Clock tampering — streak fraud prevention (R36 H10 DEFERRED)
- Service worker — no PHI in cache (R51 fix); cache versioning + skipWaiting + clients.claim
- CSP header — `<meta http-equiv="Content-Security-Policy">` present? Restrictive?
- X-Frame-Options — DENY for clickjacking
- Referrer-Policy — strict-origin-when-cross-origin
- Permissions-Policy — camera/microphone/geolocation gated

### Domain 11 — Performance
- Main bundle: 1095 KB → target <700 KB
- pdf chunk: 517 KB lazy (acceptable, pdfjs + tesseract WASM)
- Code-splitting candidates: OnboardingFlow (36 KB), LabReportIntake (36 KB), DietPlanDisplay (43 KB), SupplementAdvisor (44 KB), LessonsArchive (58 KB), MealLoggerHub (65 KB), starterFoods (66 KB)
- React.lazy + Suspense — apply to all of above
- Tree-shaking — verify no full lodash / no full moment / no full date-fns (use native Intl + Date)
- Web Workers — labParser.worker.ts ✓; consider for mealAnalyzer (large food DB scan)
- Image format — WebP/AVIF? Hero images compressed?
- Font subset — Inter + Plus Jakarta + Devanagari subset only
- Critical CSS — inlined?
- Service worker pre-cache — only critical shell (R30 audit)
- LCP / CLS / TBT — measure on mid-Android

### Domain 12 — Error Recovery
- ErrorBoundary component — DOES IT EXIST? (R36 M6 DEFERRED)
- Where to wrap: DietPlanDisplay (plan render), LabReportIntake (OCR), BarcodeScanner (network), ChipMealLogger (analysis), FirstWeekGuide (localStorage)
- Storage quota error → handler exists (R51) but UI toast?
- OCR failure → manual entry fallback present?
- Plan generation throw → "Profile incomplete" message (R36 M9 — partial UserData guard DEFERRED)
- Network failure on OpenFoodFacts → manual entry path?
- Service worker fetch failure → navigation fallback to /index.html (R36 M10 DEFERRED)

### Domain 13 — Edge Cases
- Timezone — IST normalization on streak (R36 H10 DEFERRED)
- Midnight boundary — 2 AM IST cutoff (R36 H10)
- Daylight saving — N/A India but international travel (Gulf, US, UK)
- Storage quota exceeded — eviction wired (R51)? UI toast?
- Two tabs writing concurrently — last-write-wins (R36 M2 DEFERRED, causality tokens)
- Two devices same user — no sync (Light v1) but cross-tab on one device
- React Strict Mode — double-invoke safe? all useEffects idempotent?
- Suspense boundary — fallback UI for lazy chunks
- Offline OCR — tesseract.js works offline ✓
- Offline OpenFoodFacts — graceful failure with manual entry

### Domain 14 — Adversarial Defense (R32 break-paths + new vectors)
- Malicious researcher — DevTools localStorage tamper (architectural, server-side validation needed — Pro v2)
- Confused patient — Hindi pregnancy ✓ (R56), Telugu pregnancy still needed (R56 closes Hindi only)
- Elderly caregiver — accessibility baseline (R60 + R61)
- Regulatory inspector — DPDPA erasure ✓ (R56), export decryption still pending
- Busy physician — drug interactions ✓ (R52 + R61), still need steroid (C6 DEFERRED)
- Determined adversary — LADA reflex ✓ (R58), steroid + clock-tamper still open
- NEW: child user (12yo) — pediatric guard ✓ (R30 patientGuard)
- NEW: voice mis-parse — plausibility check ✓ (R54)
- NEW: prompt injection in patient name — sanitizeUserInput ✓ (R49), control-char ✓ (R56)
- NEW: image-based prompt injection via lab OCR → check OCR output passes through sanitizer
- NEW: localStorage poisoning — encryption ✓ but if key is dumped from IndexedDB, plaintext recoverable — accepted Light v1 tradeoff

### Domain 15 — Family / Caregiver Mode (R36 H9 DEFERRED — critical for Indian context)
- Indian T2D patients ~60% managed by family (spouse cooks, DIL tracks meds, adult child takes to clinic)
- MISSING: caregiver role addition in ProfileSettings
- MISSING: WhatsApp share intent for plan summary
- MISSING: emergency contact tree (Dr. Srinivas + family member tel)
- MISSING: meal-log notification opt-in for caregiver
- MISSING: offline-printable PDF for grandmother's fridge
- MISSING: "Mom mode" — simplified Dashboard for non-tech-savvy spouse

---

## PART 7 — OUTPUT FORMAT

For each finding, provide EXACTLY this structure:

```
### [SEVERITY] [ID]. [Title]

**Severity:** CATASTROPHIC | CRITICAL | HIGH | MEDIUM | LOW | NIT
**Domain:** [1-15 from Part 6]
**File:** path/to/file.ts:[lineRange]
**Current behavior:**
  [What happens now — with code excerpt if needed]
**Patient impact:**
  [Specific harm to which persona — quantify if possible]
**Evidence:**
  [RCT citation / WCAG SC / OWASP category / Cialdini principle / Sir's locked rule]
**Exact fix:**
  ```typescript
  // path/to/file.ts:lineRange
  // BEFORE:
  ...
  // AFTER:
  ...
  ```
**Effort:** [hours]
**Score lift:** [+X on which axis from Part 4]
```

Severity definitions (be precise):
- **CATASTROPHIC** — death / permanent harm risk (DKA-on-fasting / fetal harm / cardiac arrest)
- **CRITICAL** — significant patient harm / data loss / clinical-rule violation (hyperkalemia / drug interaction / single-axis drift)
- **HIGH** — functional gap that drives abandonment / accessibility blocker / trust loss (no credentials / streak break / non-keyboard-accessible modal)
- **MEDIUM** — quality gap / performance / edge case / partial coverage (large bundle / cross-tab race / missing lesson day)
- **LOW** — polish / consistency / non-blocking (typography hierarchy / animation timing / minor copy drift)
- **NIT** — stylistic / extra-credit (JSDoc gap / file-name convention / unused import)

---

## PART 8 — HONESTY MANDATE

> **Do NOT give a polite PASS-WITH-NOTES.** Previous 36 rounds did that. This round is different — Sir explicitly requested the toughest possible audit, brutal honesty, maximum findings.

If you find **fewer than 50 findings**, you have NOT pushed hard enough — re-read Part 6 domains and dig deeper. Every domain has at least 3 medium-or-higher findings hiding in it.

If the codebase has **truly fewer findings**, explicitly say "Domain X passed — only nit-level findings remain" and list them anyway.

Do NOT:
- ❌ Praise without specific evidence
- ❌ Use "well done" / "impressive" / "good job" — these are flattery, not audit
- ❌ Group findings into "and several more similar issues" — list ALL with file:line
- ❌ Defer findings to "next sprint" — that's Sir's decision, not yours

DO:
- ✅ Find what previous 36 rounds missed
- ✅ Push every domain to 10/10 — show the gap concretely
- ✅ Quantify patient impact (Persona X / N patients affected / abandonment rate)
- ✅ Provide copy-paste-ready code for every fix
- ✅ Rank top 5 highest-leverage fixes (patient impact ÷ engineering effort)

---

## PART 9 — FINAL REPORT STRUCTURE (deliverable)

Your audit response MUST contain these sections in order:

1. **Executive Summary** — 1-paragraph honest verdict + overall score X/200
2. **20-Axis Scorecard** — table from Part 4 with your numbers + 1-line justification per axis
3. **6-Persona Walk-Through** — break-paths discovered for each persona (Part 5)
4. **15-Domain Deep Findings** — every finding with structured format from Part 7, grouped by domain
5. **Top 10 Highest-Leverage Fixes** — ranked by (patient impact × abandonment-rate-reduction) ÷ (engineering hours), with score-lift estimate per fix
6. **Sprint Recommendations** — group findings into 4 sprints of ~20 hours each, ordered by impact
7. **Path to 200/200** — what would it take, realistic effort estimate, identify any axis where 10/10 is impossible within Light v1 mandate (e.g. server-side validation requires Pro v2)
8. **Verification Checklist for Dr. Srinivas** — list of clinical claims in the code that require physician sign-off (e.g. "ALT/AST normalize within 60-90 days" — is that conservative enough?)

---

## PART 10 — INSTRUCTIONS FOR CLAUDE + DEEPSEEK

This audit is run by:
- **Claude (auditor)** — read every file, find every gap, write every finding with full evidence and copy-paste code
- **DeepSeek (editor)** — review Claude's findings, push back where evidence is weak, add missed angles, sharpen the fix code

Both must agree on the final 20-axis score. Both must sign off on the Top 10 highest-leverage fixes. If you disagree on a finding's severity, list both positions and let Sir decide.

Sir's directive (verbatim, 2026-05-27):

> "Combined Claude + DeepSeek की complete intelligence, strength, memory, technology का इस्तेमाल करके इस app को World Class app बनाना है। यह आपकी abilities, capacity, perfection, planning का एक symbol बनना चाहिए यह app।"

This is **the toughest challenge Claude + DeepSeek have ever faced together**. The output of this audit becomes the next sprint plan. The next sprint pushes the score from 158/200 → 200/200. The 200/200 app becomes the symbol.

Do not waste this round.

---

## PART 11 — FINAL OPENING LINE FOR THE AUDIT

Begin your response with:

> "Round 37 — THE ULTIMATE PERFECTION AUDIT. Score: [X]/200. Found [N] findings across 15 domains. [N_catastrophic] CATASTROPHIC, [N_critical] CRITICAL, [N_high] HIGH, [N_medium] MEDIUM, [N_low] LOW, [N_nit] NIT. Top 1 fix: [Title] — [impact] — [hours]. Begin honest report below."

Then proceed with all 11 sections from Part 9.

🏁 **Go. Maximum depth. Zero flattery. Every gap. Every fix. The 200/200 path.**
