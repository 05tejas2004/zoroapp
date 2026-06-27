# Deep Audit Report — Zoro NutriDiet (Light v1)
**Date:** 2026-05-24 (Day 3 evening)
**Trigger:** Sir's directive: "पूरा आपके bugs errors check करो. अभी तक जो development हुआ है वह एक बार deep dive करो."
**Method:** 5 parallel general-purpose agents reading FULL files (not just grep) — diet engine, meal logging, exercise tracking, drift hunt, TS safety.
**Baseline:** `tsc --noEmit` exit 0. All findings below pass TS but represent real bugs/drift behind clean compile.

---

## Headline Numbers

| Severity | Count | Theme |
|----------|-------|-------|
| **CRITICAL** (patient safety) | **15** | Wrong food allowed, calorie miscount, persona-unsafe |
| **HIGH (drift)** | **11** | Mediterranean/omega-3/anti-inflammatory framing — Sir's explicit forbidden vocabulary |
| **HIGH (functional/architectural)** | **27** | Real bugs, type-system bypasses, dead scoring paths |
| **MEDIUM** | **44** | UX gaps, architectural smell, language-parity gaps |
| **LOW** | **37** | Polish, dead comments, micro-issues |
| **TOTAL** | **134** | |

---

## Tier 1 — CRITICAL (Patient Safety) — Fix First

### Diet Engine

| ID | File:Line | Issue | Persona Hit |
|----|-----------|-------|-------------|
| **DE-C2** | `localDietService.ts:178, 222-249` | `buildLunch` and `buildDinner` IGNORE the scored picks — return hardcoded text. Scoring is COSMETIC for main meals (only `buildSnacks` actually uses scorer output). The entire 245-line scorer is dead code in the main meal flow. | ALL 4 personas eat hardcoded text, not scored recipes |
| **DE-C3** | `localDietService.ts:154-175` | `buildBreakfast` hardcodes `probiotic_milk`/`zero_carb_morning` — never uses `breakfastPick` from line 392 | ALL personas |
| **DE-C4** | `localDietService.ts:188, 191` | Lunch builder UNCONDITIONALLY adds `onion` and `ghee` even for Jain patient. Only "skip optional roti" check considers Jain | **रामकिशन (Jain)** — gets onion daily |
| **DE-C5** | `localDietService.ts:184` | Lunch salad string literal hardcodes `'मूली, प्याज़'` (radish + onion) in Hindi text | **रामकिशन (Jain)** |
| **DE-C1** | `recipeLibrary.ts:1282` | R14 protein = `buttermilk_chaas` only (~3g protein) — fails high-protein rule. Already in tomorrow's task #200 | **रामकिशन (Jain MASLD) — protein-deficient dinner** |
| **DE-C6** | `recipeLibrary.ts:1330` vs `:1244` | R13 marked cardiac_friendly:false because of paneer+ghee, but R14 marked TRUE despite same ghee. Inconsistent | ರಾಜು |

### Meal Logging

| ID | File:Line | Issue | Persona Hit |
|----|-----------|-------|-------------|
| **ML-C1** | `mealAnalyzer.ts:67`, `ChipMealLogger.tsx:98-108` | **Jain root-veg defense at meal-log surface is BROKEN.** `DIET_HIDE_MAP.jain` only hides eggs/chicken/fish (same as vegetarian) — no onion/garlic/ginger hide. `checkDietViolations` for Jain only checks flesh+eggs. `INDIAN_FOOD_DB` has zero entries for onion/garlic/ginger/potato. Voice "मैंने प्याज़ खाया" → silently dropped, no warning, no flag | **रामकिशन: EXPOSED on all 3 tabs** |
| **ML-C2** | `mealAnalyzer.ts:67` | `ANIMAL_FLESH_IDS` references 9 IDs but only 2 exist in DB (chicken, fish). Missing: mutton, prawn, shrimp, crab, lamb, beef, pork. Violation sets aspirational, not functional | All non-veg personas (ರಾಜು, pescatarian) — false sense of compliance |
| **ML-C3** | `BarcodeScanner.tsx:64-89, 109-131` | **ZERO diet-compliance check.** Jain patient can scan beef-jerky barcode → logged without warning. No `dietType` prop passed from MealLoggerHub. Bypasses entire checkDietViolations system | रामकिशन/Anita/లక్ష్మੀ |
| **ML-C4** | `mealAnalyzer.ts:177-184` | `checkIsDiabeticSafe` doesn't consider PCOS as insulin-resistance. PCOS patient eating high-GI meal gets NO diabetic warning | **లక్ష్మੀ (PCOS) treated as healthy** |

### Exercise Tracking

| ID | File:Line | Issue | Persona Hit |
|----|-----------|-------|-------------|
| **EX-C2** | `ExerciseLogger.tsx:121` | Silent default to **70kg** if weight missing/NaN — no warning. ರಾಜು (80kg) skipped → ~12% under-count | All — cardiac ರಾಜು most at-risk |
| **EX-C3** | `metDatabase.ts:296-309` | Pushups/squats/pullups have NO `unit:'repetitions'` setting (only surya_namaskar does). "20 pushups" → 140 kcal instead of ~10 kcal | Anita logs strength → silently 14× over-counted |
| **EX-C4** | `exerciseParser.ts:187-192` | Implicit rep detection fires for ANY segment starting with number, regardless of MET entry's unit | All |
| **EX-H2** | `metDatabase.ts` | **Telugu/Kannada keywords MISSING ENTIRELY.** Only English + Hindi. లక్ష్మੀ "నడక" → no match → MET=4.0 default fallback for ALL native-language inputs | **లక్ష్మੀ + ರಾಜು** |

### Type Safety

| ID | File:Line | Issue | Persona Hit |
|----|-----------|-------|-------------|
| **TS-C1** | 35 components | Module-level `isHindiUser` const evaluated once at import — language switch doesn't propagate | **रामकिशन/లక్ష్मਮੀ/ರಾಜು** see broken UI after switch |
| **TS-C5** | `patientProfileBootstrap.ts:144-151` | 8× `latestMetric(..., 'vitamin_d' as any)` casts bypass HealthMetric type. Supplement engine silently misses thyroid markers (anti_tpo, selenium, T3/T4) | All — clinical impact on supplement recommendations |
| **TS-C2** | `ProtocolCalendar.tsx:476-478` | `getDayData() { return null as any }` stub makes DayDetailModal props typed `never` — every field read unsafe | Future-breakage |

---

## Tier 2 — DRIFT (Sir's Explicit Concern) — 11 HIGH

These are Mediterranean / omega-3 / anti-inflammatory / cholesterol-cautious / low-sat-fat framings that violate Sir's locked single-axis rule. Tomorrow's task #200 covers a subset; this expands the scope.

| ID | File:Line | Quote | Action |
|----|-----------|-------|--------|
| **D1** | `dietPlanScorer.ts:36` | "Book-aligned cardiac protection (Mediterranean + omega-3 + anti-inflammatory + low refined carb)" | Rewrite to single-axis |
| **D3-D6** | `recipeLibrary.ts:149-155` | cardiac_friendly JSDoc lists Mediterranean + omega-3 + anti-inflammatory + EVOO | Rewrite per single-axis |
| **D8** | `recipeLibrary.ts:230-232` | R1: "Egg yolk cholesterol context still warrants cardiac-cautious framing" | **DELETE** — eggs are FINE |
| **D9** | `recipeLibrary.ts:317` | R2: "Mediterranean-pattern plant-based + anti-inflammatory spices" | Rewrite to "low refined-carb millet + paneer" |
| **D13** | `recipeLibrary.ts:495` | "Fish omega-3 = cardiac-friendly. Low-fat." | Rewrite to "zero-grain fish curry" |
| **D15** | `recipeLibrary.ts:577` | R5: "eggs = saturated fat heavy. Not low-fat. Cardiac-cautious framing." | Drop sat-fat framing; reconsider flag |
| **D17** | `recipeLibrary.ts:742-743` | R7: "Paneer saturated fat = not cardiac-ideal" | **DELETE** — paneer sat-fat is FINE per book |
| **D20** | `recipeLibrary.ts:820-821` | R8: "Heavy egg + oil = not MASLD-low-fat" | **DELETE** |
| **D23** | `recipeLibrary.ts:1080` | R11: "Chicken + coconut fat = not MASLD low-fat" | **DELETE** |
| **D25** | `recipeLibrary.ts:1242-1245` | R14: "Paneer + ghee saturated fat — not ideal post-MI cardiac" | **DELETE** |
| **D28** | `MacroDistributionSelector.tsx:12,16,17` | UI options: "Mediterranean", "DASH (low-fat dairy)", "Low-Fat" | Remove these options or rewrite |
| **D27** | `UserInputForm.tsx:594` | "Mediterranean — भूमध्य ✓ PREDIMED-validated" | Drop PREDIMED checkmark |

Plus **28 MEDIUM/LOW drift instances** in lessons, liquidsLibrary, cuisines.ts, conditionRules.ts (omega-3 + anti-inflammatory as benefit text). Full list in Appendix.

**Pattern fingerprint (mine):** whenever I flagged `cardiac_friendly: false`, I justified it by **saturated-fat content**. That's exactly the mainstream-cardiology default Sir's rule rejects. Real cardiac_friendly:false reasons under single-axis would be: contains onion/garlic (Jain), excess carb portion, or excess spice — never saturated fat per se.

**Open question for Sir:** does `cardiac_friendly` flag itself need to be renamed (e.g., `singleAxisCompliant`) or merged into `bookAligned`? The name keeps inviting mainstream framing back.

---

## Tier 3 — HIGH (Architectural & Functional) — 27 items (samples)

| ID | File:Line | Issue |
|----|-----------|-------|
| **ARCH-1** | `localDietService.ts` | Two parallel recipe systems coexist — `data/recipes.ts` (old) for buildBreakfast/Lunch/Dinner; `data/recipeLibrary.ts` (new) for scoring. Architectural fragmentation |
| **ARCH-2** | All scoring | recentlyUsedIds / favoriteIds / blocklist always empty — no localStorage wiring. Variety penalty (-80) + favorite (+100) are dead |
| **ARCH-3** | 14 recipes | `macros` field declared on interface, 0/14 populate it. Calorie/macro displays use fallback constants |
| **HC-1** | `ChipMealLogger.tsx:442` | Chip flow stringifies items then re-parses (round-trip). Future-fragile |
| **HC-2** | `ChipMealLogger.tsx:444-452` | `analyzeMeal` called with `conditions: []` hardcoded — chip path never gets diabetic/cardiac/PCOS warnings (only voice path does) |
| **HC-3** | `BarcodeScanner.tsx:118-121` | Per-100g macros treated as per-serving — calories systematically 2-5× over-counted |
| **HC-4** | `BarcodeScanner.tsx:69` | Network fetch to OpenFoodFacts violates Light v1 principle #2 (NO API) and #3 (NO cloud) — fails offline |
| **HC-5** | `ChipMealLogger.tsx:372-400` | MAX_CHIPS_PER_MEAL=12 cap protects first-selection, but `handleIncrement` lets each chip go to 9 → 108 servings possible |
| **EX-H1** | `exerciseParser.ts:178-241` | `computeCalories` called TWICE per activity (wasted CPU + dead local var) |
| **EX-H3** | `exerciseParser.ts:56` | Separator missing `aur` (romanized Hindi), `మరియు` (Telugu), `ಮತ್ತು` (Kannada) |
| **EX-H4** | `exerciseParser.ts:67-68` | HOUR/MINUTE_PATTERN missing Telugu/Kannada (నిమిషాలు, ಗಂಟೆ) |
| **TS-C5** | `patientProfileBootstrap.ts:144-151` | (covered above) |
| **TS-C6** | `UserInputForm.tsx:265` | Generic form handler casts every input to `any` |
| **TS-C7** | 6 components | `<select onChange={e => setX(e.target.value as any)}>` — typo silently corrupts persisted state |
| **TS-C8** | `DietPlanDisplay.tsx:16,19` | Grocery extraction casts hide that snacks/liquids aren't `Meal` shape — silently no-ops |
| **TS-C18** | `utils/recipeSwap.ts:166,180,184` | Non-null assertions on `patient.dislikedIngredients!` inside closures |
| **TS-C19** | `DietPlanDisplay.tsx:411, SavedPlans.tsx:118` | `mealTypes.find(...)!.name` — crashes if activeMeal drifts |
| **TS-C15** | `recipeLibrary.ts:97-98` | `religiousFilters` field marked @deprecated but still required on all 14 recipes. Dead data. |

Plus **9 more HIGH** items in meal logging (Jain DB entries, fix isFleshNonFish phantom IDs, etc.).

---

## Tier 4 — MEDIUM (44) + LOW (37) — Themes

**MEDIUM themes:**
- Two parallel recipe systems (data/recipes.ts + data/recipeLibrary.ts) need consolidation
- Telugu/Kannada language parity gaps across 15+ files
- Speech recognition hardcoded `en-US` (Hindi/TE/KN mic broken)
- ARIA labels English-only for non-English users
- Default chip emojis lack differentiation (ragi/jowar/bajra all 🌾)
- Duplicated `mapDietType` helpers across components
- 30+ instances of "anti-inflammatory" as benefit text (botanical for turmeric/ginger — Sir to decide if even botanical use is drift)

**LOW themes:**
- 12× duplicate boilerplate comment "All sample recipes pass Sir's core rules"
- Dead `if (t === 'eggetarian')` line (actually reachable — keep)
- `low_fat_friendly` removal comments narration (consolidate to CHANGELOG)
- Stale TODOs / @deprecated markers / `console.warn` calls

---

## Cross-Cutting Confirmations (✅ Verified Working)

- `low_fat_friendly` fully removed from interface + scorer + 14 recipes ✅
- Patch R3 ChipMealLogger named types (no `as` casts) ✅
- AnalyzeOptions includes pescatarian ✅
- ScoringContext.slot includes 'snack' ✅
- No `define` block in vite.config.ts ✅
- No Light v1 import of geminiService.ts (lazy `getAiClient()` works) ✅
- exerciseParser MINUTE_PATTERN bare `m` removed ✅
- Forward + reverse orphan-merge in exerciseParser ✅
- Weight 30-250kg sanity guard in ExerciseLogger ✅

---

## Top-10 Patient-Safety Priorities (Suggested Order)

1. **DE-C2/C3** — Wire scored picks into buildLunch/buildBreakfast/buildDinner (else entire scorer is dead code for main meals)
2. **ML-C1** — Jain root-veg defense at meal-log (रामकिशन unprotected on voice/chip paths)
3. **ML-C3** — BarcodeScanner zero diet-check (Jain can log beef product)
4. **ML-C2** — Missing food DB entries (mutton/prawn/lamb/etc.) — undermines all violation sets
5. **DE-C4/C5** — buildLunch hardcoded onion/Hindi salad string for Jain
6. **ML-C4** — PCOS not in checkIsDiabeticSafe (లక్ష్मਮੀ misses warnings)
7. **EX-C3** — Pushups/squats/pullups wrong calorie (10-14× over-count)
8. **TS-C5** — Lab type `as any` casts (supplement engine silently misses 8 markers)
9. **TS-C1** — 35 components stale `isHindiUser` (language switch breaks UI)
10. **DE-C1** — R14 protein gap (already in tomorrow's task #200)

## Drift Cleanup (Sir's Explicit Concern)

11 HIGH drift items in code/comments + 28 MEDIUM/LOW in lessons/cuisines/conditionRules — comprehensive single-pass rewrite needed using ONLY single-axis vocabulary.

---

## Methodology Note

This audit used 5 parallel general-purpose agents reading FULL files (not grep-only). Each agent walked 4 personas through code paths. All findings include file:line + exact quote. No surface check — this is the deep dive Sir directed.

**Pattern locked 7×**: external/deep audit catches what internal verification misses (Gemini wiring R1, vite.config R2, Sprint 1 brainstorm R3, pescatarian voice R4, PASS validation R5, zero-grain+cardiac+ginger R6, single-axis drift + 134 bugs R7-this-audit).

---

## Appendix: Full Findings List

(All 134 items with file:line and quotes are preserved in the parallel agent outputs. Available on request to Sir for any specific category.)
