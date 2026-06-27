# Zoro NutriDiet — Full App Perfection Audit
**Date:** 2026-06-03 · **Method:** 6 parallel code-auditor agents read ALL current files · **Scope:** first-run → dashboard → lessons → nutrition → health-tracking → me/account
**Verification label (Rule 1/2/10):** CODE-LEVEL audit only. NO runtime/browser screenshot pass yet. All 4-language-rendering + legibility findings must be confirmed with a live 4-lang screenshot pass before any fix is declared "verified."

**Totals:** ~165 findings · **41 HIGH · ~60 MED · ~64 LOW**

---

## 🔴 THE 9 CROSS-CUTTING THEMES (fix at theme level, not 165 individual)

### THEME 1 — `isHindiUser` 2-language pattern = Telugu + Kannada silently get ENGLISH (BIGGEST issue)
The single dominant defect. ~28 files use `const isHindiUser = localStorage.getItem('zoro_language')==='hi'` and render `{isHindiUser ? hindi : english}` — **no te/kn branch at all.** Telugu + Kannada patients see English. Invisible in a Hindi-only screenshot. Also breaks on in-session language switch (module-load constant).

**Affected (HIGH):**
- Dashboard bottom sheets: `TodaysNutritionSheet` · `WaterTracker` · `SleepTracker` · `FastingTracker`
- Health cluster: `HealthMonitor` · `SymptomTracker` (+`useSymptomTracker` SYMPTOM_DEFS {en,hi}) · `CravingsLogger` (+`useCravingsLogger`) · `LabReportIntake` · `ReportsAndRecords` · `SupplementAdvisor` · `BodyMeasurementsTracker` · `PrescriptionGenerator`
- Me/Account: `FeaturesHub` (entry point to whole app!) · `Subscription` · `PrivacyScreen` (DPDPA legal) · `NotificationsPanel` · `ExportBackup` · `Journal` · `Reminders` · `FamilyMode` · `Challenges` · `CleanseEducation` · `ReversalProtocol`
- Nutrition: `HandPortionGuide` · `GroceryList` · `FavoritesScreen` · `RecipeDetailModal`
- Hub nav: `App.tsx` Track/Me hub labels + `SubTabNav`
- Data layers {en,hi}-only: `recipeLibrary.ts` · `recipes.ts` · `starterFoods.ts` · `foodComponentsLibrary.ts` · `vitCFruitsLibrary.ts` · `liquidsLibrary.ts` · `workoutRoutines.ts` · `workoutTemplatesLibrary.ts`

**Reference pattern (already 4-lang, copy these):** `ProfileModal.tsx` · `ProtocolCalendar.tsx` · `ProV2Placeholder.tsx`

**Root cause:** `data/onboardingTranslations.ts:31` `LangString` makes `kn` OPTIONAL → TS compiles with Kannada missing → false "TS green" confidence. FIX FIRST: make type `Record<AppLang,string>` (all 4 required) so compiler enforces Rule 12.

### THEME 2 — CLINICAL SAFETY gaps (Rule 5) — MOST SERIOUS, false-confidence class
- **[HIGH SAFETY]** `services/supplementPrescriptionEngine.ts:120-125,167-172` — Magnesium + ConcenTrace mineral drops prescribed to EVERY patient with NO renal/eGFR check. CKD patient → hypermagnesemia/hyperkalemia risk. App tells patient supplements are "lab-driven" but kidney labs don't gate them. Add renal guard.
- **[HIGH SAFETY]** `services/reversalProtocolService.ts:62,95,108,141,150,181` — high-potassium therapeutic juices (`potassium_juice`, `kidney_flush` = celery/spinach/cucumber) recommended to CKD patients; `ConditionModifiers` (potassiumMgMax) never threaded in. Daily-diet engine protects correctly; reversal juices bypass it.
- **[HIGH SAFETY]** `data/conditionRules.ts:284` — kidney_stress says "Limit animal protein to 100g per meal max" — far exceeds 0.8 g/kg/day; contradicts engine cap → mixed messaging on CKD's #1 lever.
- **[HIGH SAFETY]** `SupplementAdvisor.tsx:353-358` — "Continue prescribed medication" safety footer is en/hi only → te/kn patients never see the medication-continuity line.
- **[MED SAFETY]** `FamilyMode` + `CleanseEducation` — who-may-eat-what + cleanse contraindication warnings en/hi only → te/kn families read safety rules in English.

### THEME 3 — Rule 4 clinical violations (live, patient-facing) — most need Sir's adjudication
- **[HIGH]** `data/bodyFactoryData.ts:192,249,431` — "Omega-3 / Omega-3 (DHA)" listed as beneficial nutrient on Heart/Brain/Skin organ cards. EVERY onboarding patient sees it, all 4 langs. (Hormonal organ at :400 already fixed to "Good Fats" — apply same.)
- **[HIGH]** Lessons `Day 3 [en]` olive-oil "Mediterranean dietary research"; `Day 46 [en,kn]` "Mediterranean-style diet" (te/hi already dropped). Clear removals.
- **[NEEDS SIR]** Lessons `Day 7` "ketogenic" = literal name of Tendler 2007 study (factual, not myth); `Day 13` "ketogenic" = inside myth-being-rebutted. Keep study fidelity or rename?
- **[MED]** `Day 38 [hi]` "fermented soy" as K2 source (en/te/kn say "natto"); `conditionRules.ts:182,311` omega-3 fish framing; `Reminders.ts:26` Omega-3 supplement option; `MacroDistributionSelector.ts:18` "Keto/Very Low-Carb" label; `commonQuestions.ts:94` "inflammatory omega-6" (negative framing — likely OK).

### THEME 4 — False confidence / fabricated data (Rule 5/10)
- **[HIGH]** `Challenges.tsx:32,53-60` — "Community Average" bar = `Math.min(progress+5+Math.random()*15,100)`. Fabricated social proof; Light v1 has no backend. Remove.
- **[HIGH]** `dashboard/GettingStarted.tsx:84-91` — "personalized phased plan" promise; `hasProtocol` flips true merely if a timestamp exists, not if a tailored plan was built. Soften to "structured/phased."
- **[MED]** `Subscription.tsx` — hardcoded 25 referral points / "₹250 available" / alert-only credit / "Save 20%" on non-buyable plan.
- **[MED]** `dashboard/TodaysMealHero.tsx:129-137` + `Dashboard.tsx:585-657` — hardcoded per-slot macros + hardcoded macro targets (120/70/110g) presented as patient's nutrition/goals.
- **[MED]** `GettingStarted.tsx:75,99` — two checklist steps ("add labs" + "build plan") both route to `medical_receipts`; no real plan builder.

### THEME 5 — Onboarding step-indicator chaos
`App.tsx`/`landingTranslations.ts`/`MedicalConditionsStep`/`BaselineTestRequisition`: consecutive screens show "Step 1 of 2" → "1 of 20" → "STEP 3 OF 3" → "STEP 1". "of 2" is factually wrong (real flow ~27 screens). Unify or remove "of N".

### THEME 6 — Translation-quality nits (where 4-lang exists, content is otherwise strong)
- `services/reflectionInsights.ts:128-313` — **Kannada entirely missing** from all ~18 onboarding-reveal insights → kn user sees onboarding climax in English.
- `onboardingTranslations.ts:1057` — Kannada `stepCounter='ಪಾಠ'` (=lesson) should be ಹೆಜ್ಜೆ/ಹಂತ (=step).
- `Dashboard.tsx:247` — Hindi "तापें" (coined) → "टैप करें".
- `onboardingTranslations.ts:624` — HOOK introSubtitle.hi is English copy-paste leak.
- `onboardingTranslations.ts:498` — Telugu Q13 stronger claim than en/hi/kn (drift — Sir review).
- `cuisines.ts` / `recipes.ts` — heavy romanized-English inside Hindi ("Hydration/Detox/herb-rich") — not Eenadu-grade.
- `labFieldsCatalog.ts:259,376` — internal "Sir Triglize dose rule" shorthand leaks into patient `hindiLabel`.
- `WaterTracker.tsx:204` — stray hardcoded "· खनिज drops" shown to ALL langs.

### THEME 7 — Visual / legibility (confirm in live 4-lang pass)
- Pervasive `text-[11px]`/`[12px]` below locked ≥15.5px body / ≥20px heading standard: `BodyFactoryEducation` organ text, `OnboardingFlow` subtitles, `BaselineTestRequisition` lab lines (core content!), `MedicalConditionsStep` hints (11px clinical disambiguation).
- Overflow/truncate risk for long Telugu/Kannada: `BodyFactoryEducation.tsx:195` organ names (`truncate`), Dashboard macro labels (`w-[42px]`), BiologicalClockHero dial names, SubTabNav pills once localized.

### THEME 8 — Dead / stale code
- `LandingQuiz.tsx` (orphaned, was 4-lang translated — wasted) · `CommitmentContract`+`TinyWinCelebration` (imported, never rendered; TinyWin is en-only) · `DashboardTile.tsx` (likely dead — live tiles built inline) · `ReportAnalyzer.tsx` (Pro-v2 placeholder, dead `onAnalyzeReport` surface) · `PRO_V2_TABS=new Set([])` empty dead machinery · stale "AI extraction" comments in `HealthMonitor.tsx:57`, `App.tsx:153` "AI workout" achievement · `LessonModal` stale "pilot day 4 only" comments.

### THEME 9 — Lessons system (the content heart) — MOSTLY EXCELLENT
- ✅ Structurally PERFECT: 50/50 days × 4 langs (all 5 fields), 3 sidecars 50/50, 200/200 HTML, 200/200 audio, zero stubs/TODO.
- ✅ Medication safety model-grade (zero "stop medication", continuity clause present).
- ⚠️ `LessonsArchive.tsx:30,33` — te/hi lesson cards show ENGLISH themeTag chip (kn wired correctly; mirror for te/hi — 2-line fix).
- ⚠️ Hindi back-half divergence: Days 26-49 practicalActions have 4 bullets vs en/te/kn 3; Day 4 hi missing 1 action; Day 41 hi number drift (6,500 vs 6,538; invented HbA1c timing); Day 22 hi asymmetric citation enrichment. **Hindi carries the most consistency debt; Telugu + Kannada most faithful.**

---

## 🎯 PRIORITY-RANKED ACTION LIST

**P0 — Safety (do first, clinical risk):**
1. Supplement engine renal guard (Mg + mineral drops) — `supplementPrescriptionEngine.ts`
2. Reversal-protocol juice potassium filter for CKD — `reversalProtocolService.ts`
3. CKD protein text fix — `conditionRules.ts:284`
4. Localize "Continue prescribed medication" footer 4-lang — `SupplementAdvisor.tsx:353`
5. Localize FamilyMode + CleanseEducation safety warnings 4-lang

**P1 — Rule 4 (clinical correctness, some need Sir's call):**
6. Remove Omega-3 chips from bodyFactoryData (or → food-source framing)
7. Lessons Day 3 (en) + Day 46 (en,kn) Mediterranean removal
8. Sir adjudicates: Day 7 + Day 13 "ketogenic" (study name vs rename); omega-3 in conditionRules; "Keto" label in MacroDistributionSelector

**P2 — Rule 12 (the big one — te/kn parity):**
9. Make `LangString` type require kn (catch gaps at compile) — `onboardingTranslations.ts:31`
10. Add Kannada to reflectionInsights.ts (onboarding reveal)
11. Convert the ~28 `isHindiUser` files to 4-lang `Record<Lang,T>` (batch by cluster — bottom sheets → health cluster → me/account → data layers)
12. Wire te/hi themeTag in LessonsArchive

**P3 — False confidence:**
13. Remove Challenges "Community Average" fabrication
14. Soften "personalized" claims (GettingStarted) where no engine; fix per-slot hardcoded macros
15. Label/remove Subscription referral economy stubs

**P4 — Polish:**
16. Onboarding step-indicator unification
17. Hindi lessons back-half template sync (Days 26-49) + Day 41 numbers + Day 4 action
18. Translation nits (तापें, stepCounter ಪಾಠ→ಹೆಜ್ಜೆ, romanized-English in cuisines/recipes)
19. Font-size/legibility pass (≥15.5px body) + te/kn overflow check — REQUIRES live screenshots
20. Dead-code cleanup (LandingQuiz, CommitmentContract, DashboardTile, ReportAnalyzer, empty PRO_V2_TABS)

---

## ✅ WHAT IS GENUINELY GOOD (not padding)
- Lessons: structurally flawless 4-lang, medication safety model-grade.
- Clinical guard system: HyperkalemiaERAlert (non-dismissible, staleness-gated), GuardBlockOverlay (CKD4-5/T1D/pregnancy blocks), drug-interaction engine, Caring Mode PIN — real and well-built.
- Returning-user gating (Rule 6) correctly implemented — each gate independently flagged.
- ProfileModal, ProtocolCalendar, ProV2Placeholder fully 4-lang (reference patterns).
- ExportBackup data completeness verified incl. googleHealthRecord_v3 (plain JSON, not encrypted — backup safe).
- FeaturesHub 33 tile→route integrity: no dead links.
- Rule 4 user-facing framing mostly clean (EVOO mask working in cuisines; fats therapeutic; single-axis carb).
- Honorific 2nd-person (आप/మీరు/ನೀವు) consistent; no intimate-form leaks.

---

## PER-CLUSTER FINDING COUNTS
| Cluster | HIGH | MED | LOW | Total |
|---|---|---|---|---|
| Onboarding/first-run | 4 | 12 | 15 | 31 |
| Dashboard/home | 8 | 17 | 13 | 38 |
| Lessons (50×4) | ~3 | ~6 | ~7 | ~16 |
| Nutrition | 6 | 5 | 8 | 19 |
| Health-tracking | 12 | 8 | 6 | 26 |
| Me/Account | 12 | 4 | 9 | 25 |
| **TOTAL** | **~45** | **~52** | **~58** | **~155** |

(Counts approximate where clusters overlap. Detailed per-finding file:line lists are in the 6 agent reports — request any cluster for the full list.)
