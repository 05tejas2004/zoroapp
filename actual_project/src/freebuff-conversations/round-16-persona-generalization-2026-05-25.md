# Round 16 — TIER I PERSONA GENERALIZATION AUDIT
**Date**: 2026-05-25  
**Conducted by**: Codebuff (DeepSeek V4 Flash)  
**Scope**: 12 untested personas (P5–P16) × 4 app pathways (scoring engine, recipe filter, meal builder, macro calculator)  
**Codebase snapshot**: `C:\Users\Drsri\Desktop\zoro-app` (deterministic local engine + Gemini AI fallback)

---

## Architecture Overview (pre-audit context)

The app has **two co-existing engines**:

1. **Deterministic Local Engine** (`localDietService.ts` + `recipeFilter.ts` + `dietPlanScorer.ts` + `recipeLibrary.ts`) — Pure TypeScript, no AI calls. This is the primary driver for diet plan generation.
2. **AI Gemini Engine** (`geminiService.ts`) — Falls back to Gemini when local engine is insufficient. Accepts `language` as a freeform string and generates content in that language.

### Scoring Engine (dietPlanScorer.ts) Recognized Conditions:
- `isDiabetic` → +50 boost for `diabetes_safe` recipes
- `isPCOS` → +40 boost for `pcos_friendly`, +30 fallback to `diabetes_safe`
- `isCardiac` → +30 boost for `cardiac_friendly`
- `isMASLD` → No separate boost (book-aligned → +50, same axis as low-carb)
- `religion` → Only `'jain'` checked for root-veg exclusion

### Recipe Filter (recipeFilter.ts) Recognized Conditions:
- `diabetic` (tiered: severe/moderate/mild) → filters `diabetes_safe` + glycemic index + grain exclusion
- `ckd` → filters `!ckd_safe`
- `thyroid_hypo` → filters `goitrogenHigh`
- `gout` → filters `!uric_acid_safe`
- `ibs` → filters `!ibs_safe`
- `pcod` → no separate tag filter (filtered via diet preference + phase only)
- `fatty_liver` → no separate tag filter (reliant on phase rules)
- **`hypertension`** → **DEAD CODE: field exists in MedicalConditions but `passesMedicalConditions` does NOT check it**
- `gerd_acidity` → no tag filter

### Meal Builder (localDietService.ts) Recognized Conditions:
- `reverse_diabetes` goal / regex on `otherConditions` for diabetes, MASLD, PCOS, cardiac
- Uses shared helpers: `isInsulinResistanceCondition`, `isCardiacCondition`, `isMASLDCondition`, `isPCOSCondition`
- Jain religion via `dietType === 'jain'` → root-veg exclusion in `buildBreakfast`/`buildLunch`/`buildDinner`

### Macro Calculator (coreDietaryRules.ts):
- **No age adjustment** — `calculateDailyFatGrams(weightKg, activity)` is purely weight × multiplier
- **No gender adjustment** — same formula for male/female
- **No BMI cap** — 100+ kg gets 100+ g fat/day linearly
- **No teen / elderly / pregnancy multipliers**

### Language Support:
- `UserData.language` type: 15 languages (english, spanish, french, german, chinese, hindi, canadian_english, canadian_french, tamil, malay, telugu, bengali, marathi, kannada, malayalam)
- **Actually localized**: Only `en`, `hi`, `te`, `kn` (4) — via `multiPatientStorage.ts`'s `SupportedLanguage`
- Recipe names have `en` + `hi` fields only. Telugu/Kannada UI text exists in landingTranslations but recipe lib is bilingual (en/hi).
- Gemini AI can generate in any language, but local deterministic engine is en/hi only.

---

## PERSONA-BY-PERSONA ANALYSIS

---

### P5 — Triple-Condition Jain Woman (T2D + PCOS + Hypothyroid)
**Profile**: Female, 38 yrs, 55 kg, Jain, vegetarian, T2D + PCOS + Hypothyroid. Language: Hindi.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | NONE — all three conditions are handled |
| **Graceful degradation** | Hypothyroid has no scoring boost but gets recipe-level goitrogen filter → safe-but-suboptimal |
| **True generalization** | YES — scoring engine handles T2D (+50) + PCOS (+40/30) correctly. Filter chains: diabetic_safe × pcod × thyroid_hypo × Jain restrictions. Meal builder handles Jain (no onion/garlic/ginger/carrot). This is the BEST generalization scenario across all 12 personas. |
| **Missing capability** | Hypothyroid scoring boost (not critical — safety is achieved via filter) |

**Verdict**: ✅ **TRULY GENERALIZES** — this is the sweet spot where architecture was designed for multi-condition patients. All three conditions have explicit handling.

---

### P6 — Elderly Hypertension-Only Male
**Profile**: Male, 72 yrs, 68 kg, Hindu, pure vegetarian, Hypertension only. Language: English.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | 🔴 **CRITICAL — `hypertension` filter is DEAD CODE** (severity: HIGH). `passesMedicalConditions()` in `recipeFilter.ts:133` checks diabetic, ckd, thyroid_hypo, gout, ibs — but **NOT `c.hypertension`**. The field exists in `MedicalConditions` but has no filter rule. A pure hypertension patient gets ZERO dietary protection from filter engine. |
| **Graceful degradation** | NO — the hypertension filter literally does nothing. The protocol's intrinsically low-sodium nature (no processed food, no salt-heavy recipes) provides incidental protection, but there's no explicit sodium-conscious recipe selection. |
| **True generalization** | NO — hypertension is the single most common condition in India and the app has NO algorithmic protection for it. |
| **Missing capability** | `hypertension_safe` tag on recipes + filter rule in `passesMedicalConditions()`. Elderly portion adjustments (age > 65: smaller portions, easier-to-digest). |

**Verdict**: ❌ **PERSONA-NARROW for hypertension** — the `hypertension` condition flag is defined but completely unreferenced in the filter engine. This is a patient-safety regression.

---

### P7 — Pregnant Gestational Diabetes
**Profile**: Female, 28 yrs, 62 kg, pregnant (2nd trimester), gestational diabetes. Language: English.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | 🔴 **CRITICAL — gestational diabetes treated identically to T2D** (severity: HIGH). Gestational diabetes requires: folate/iron prioritization, carb distribution across smaller meals, no aggressive fasting, no ketogenic approach. The app gives the same zero-carb + 14hr fasting protocol as a 50-year-old T2D patient. |
| **Graceful degradation** | NO — the pregnancy warning exists as TEXT in `coreDietaryRules.ts` (line 285-287) but ZERO algorithmic implementation. The `supplementMarkers.pregnant` field exists but only drives supplement picolinate override — not dietary planning. |
| **True generalization** | NO — pregnancy is completely unhandled in meal building. BuildBreakfast/Lunch/Dinner have no pregnancy-aware branches. |
| **Missing capability** | Pregnancy dietary module (increased folate/iron, no aggressive fasting, no raw juices, caffeine/mercury warnings, carb timing for GDM). `coreDietaryRules.ts` has text warnings but no code path. |

**Verdict**: ❌ **PERSONA-NARROW** — pregnancy is the biggest gap in the architecture. The text warnings exist but are not enforced algorithmically.

---

### P8 — Teen PCOS (Early Onset, 14 yrs)
**Profile**: Female, 14 yrs, 48 kg, Hindu, vegetarian, PCOS (early onset). Language: Hindi.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | 🟡 **MODERATE — adult-sized portions for a 14-year-old** (severity: MEDIUM). `calculateDailyFatGrams(48, 'general')` = 48g fat/day. Same formula as a 50-year-old at 48kg. No teen-specific macro adjustment. |
| **Graceful degradation** | PARTIAL — PCOS scoring works (+40/30). Vegetarian meal builder works. But fat/calorie targets are adult-scaled. |
| **True generalization** | PARTIAL — PCOS condition routing works. But age 14 gets same protocol as age 50. |
| **Missing capability** | Pediatric/adolescent macro targets (different energy needs for growth + development). `coreDietaryRules.ts` has a pediatric text warning ("No fasting, no cleanses, no caloric restriction") but no algorithmic implementation. No age-gating of meal components. |

**Verdict**: ⚠️ **GENERALIZES WITH GAPS** — PCOS routing works but age-specific macro targeting is absent.

---

### P9 — Vegan CKD Stage 3 + Hypertension
**Profile**: Male, 58 yrs, 80 kg, Hindu, vegan (no dairy), CKD Stage 3 + Hypertension. Language: English.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | 🔴 **CRITICAL — MULTIPLE FAILURES** (severity: HIGH):
1. **Hypertension filter is dead code** (same as P6)
2. **Tofu used in vegan meal builder but BANNED by foodRules.ts** — `localDietService.ts:252-268` uses tofu for vegan protein, but `foodRules.ts` explicitly bans all soy products ("phytoestrogen — especially restricted for females"). Internal architectural contradiction.
3. **No potassium/phosphorus restriction for CKD** — `ckd_safe` filter exists but only flags pre-marked recipes. No macro-level potassium/phosphorus limitation.
4. **No sodium restriction for hypertension** — dead code filter. |
| **Graceful degradation** | PARTIAL — `ckd_safe` recipe filter works. Vegan meal path exists (coconut milk probiotic, tofu protein). `recipeContainsGrain` for dinner works. But critical nutrient-level restrictions missing. |
| **True generalization** | NO — CKD + hypertension + vegan is a triple-intersection the app was not designed for. |
| **Missing capability** | Sodium/potassium/phosphorus macro constraints, hypertension filter fix, tofu-ban vs tofu-use contradiction resolution, vegan-CKD recipe library. |

**Verdict**: ❌ **PERSONA-NARROW** — multiple safety gaps and an internal contradiction (tofu banned but used).

---

### P10 — Muslim Halal Non-Veg T2D
**Profile**: Male, 45 yrs, 75 kg, Muslim, non-veg (halal), T2D. Language: Hindi.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | NONE — critical finding: T2D scoring works, `religiousFilters` includes 'muslim', no pork/beef in DB inherently. Halal is noted as preference text but no non-halal recipe would surface anyway since all meat recipes are chicken/fish/eggs. |
| **Graceful degradation** | YES — halal certification is a preference note, not hard filtering. No pork/beef in DB means dietary safety is maintained by data design, not code. |
| **True generalization** | YES — T2D scoring works, religious filter includes 'muslim', non-veg meal builder feeds correctly. |
| **Missing capability** | Ramadan meal timing adjustment (mentioned in `coreDietaryRules.ts:124` but no code path). Explicit halal tag (all recipes are implicitly halal-compatible but not marked). |

**Verdict**: ✅ **TRULY GENERALIZES** — by virtue of DB design (no pork/beef exists), the app is implicitly halal-compatible for non-veg Muslim users. T2D scoring works. Minor: Ramadan timing missing.

---

### P11 — Tamil Speaker (Untested Language)
**Profile**: Female, 42 yrs, 65 kg, Hindu, vegetarian, T2D. Language: Tamil.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE — `UserData.language` accepts 'tamil' in union type. App won't crash. |
| **Silent wrong recs** | NONE — language doesn't affect clinical logic |
| **Graceful degradation** | YES — `SupportedLanguage` in `multiPatientStorage.ts` is `'en' | 'hi' | 'te' | 'kn'`. Tamil falls outside. Recipe names are en/hi only. UI text has partial translations for en/hi/te/kn but NOT Tamil. The Gemini AI could generate Tamil content if online, but local deterministic engine defaults to English/Hindi. User sees mixed en/hi UI. |
| **True generalization** | NO — only 4 of 15 declared languages have actual translations. |
| **Missing capability** | Tamil UI translations. The type allows 15 languages but only 4 have content. This is a UX issue, not a clinical safety issue. |

**Verdict**: ⚠️ **GENERALIZES WITH GAPS** — clinically safe (T2D routing works), but language UX degrades to English/Hindi. No hard crash.

---

### P12 — IBS-Only (Non-IR Condition)
**Profile**: Female, 35 yrs, 58 kg, Hindu, vegetarian, IBS-D. Language: English.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | NONE — IBS filter works correctly in `passesMedicalConditions()`. |
| **Graceful degradation** | YES — no IBS scoring boost, but `ibs_safe` recipe filter works. Generic low-carb protocol is incidentally IBS-friendly (reduced FODMAPs from grains, no processed food). |
| **True generalization** | YES — IBS routing in filter engine works correctly. Scoring engine falls to base score (no condition boosts) which is safe. |
| **Missing capability** | IBS-specific scoring boost (not safety-critical). Fiber-cautious vs high-fiber differentiation for IBS-C vs IBS-D (all get same filter). |

**Verdict**: ✅ **TRULY GENERALIZES** — IBS filter is fully functional. The generic protocol is safely compatible.

---

### P13 — Overweight Anxiety/Depression Only (95kg)
**Profile**: Female, 30 yrs, 95 kg, Hindu, eggetarian, Anxiety + Depression. Language: English.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | NONE — no condition flags fire (anxiety/depression not in condition model). Patient gets generic protocol. 95kg → 95g fat/day calc (linear formula, reasonable). No mood-disorder dietary considerations but no harmful recommendations either. |
| **Graceful degradation** | YES — treated as generic healthy-weight-person-without-conditions. Protocol's emphasis on whole foods, omega-3 (nuts/seeds/fish), gut health (probiotic milk) is incidentally supportive for mood disorders. Fat/macro scaling at 95kg is linear and safe. |
| **True generalization** | PARTIAL — macro calculator works at 95kg (above tested 80kg max). No crashes. Low risk of harm. |
| **Missing capability** | Mental health / mood-disorder dietary considerations (magnesium, omega-3 DHA, B vitamins, gut-brain axis). No condition model for psychiatric conditions. |

**Verdict**: ⚠️ **GENERALIZES WITH GAPS** — clinically safe, macro scaling holds, but no mood-disorder support.

---

### P14 — Lactating Mother Postpartum
**Profile**: Female, 31 yrs, 70 kg, Hindu, vegetarian, lactating (6 months postpartum), Iron deficiency. Language: Hindi.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | 🟡 **MODERATE — lactation needs completely unaddressed** (severity: MEDIUM). No increased calorie/protein/macro targets for lactation. No iron-rich recipe prioritization despite iron deficiency flag. No galactagogue food support. Supplement engine has `lactating` marker (for zinc picolinate override) but dietary engine has ZERO lactation-aware logic. |
| **Graceful degradation** | NO — the app gives generic adult-female advice with no lactation adjustment. The `supplementMarkers.lactating` field exists but only drives supplement decisions, not dietary planning. `coreDietaryRules.ts` has text warnings about pregnancy/lactation but no code implementation. |
| **True generalization** | NO — lactation is architecturally absent from the dietary planning engine. |
| **Missing capability** | Lactation macro targets (+500 kcal/day, increased protein/iron/folate/calcium), galactagogue food library, iron-rich recipe prioritization. |

**Verdict**: ❌ **PERSONA-NARROW** — lactation is completely absent from the deterministic dietary engine. Supplement engine knows about lactation but meal builder does not.

---

### P15 — Very Elderly Frail (85 yrs, 52kg, Sarcopenia + Dementia + Hypertension)
**Profile**: Male, 85 yrs, 52 kg (underweight from age), Hindu, vegetarian, Sarcopenia + Mild dementia + Hypertension. Language: Hindi.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | 🔴 **CRITICAL — MULTIPLE FAILURES** (severity: HIGH):
1. **Hypertension filter is dead code** (same as P6, P9)
2. **No sarcopenia protein boost** — 52kg × 1.0 = 52g fat/day, protein ~50-60g from meals. Sarcopenia in elderly requires 1.2-1.5g protein/kg = ~62-78g. The app's protein is below therapeutic threshold.
3. **Zero-carb protocol may worsen underweight** — strict low-carb + fasting window is inappropriate for underweight frail elderly (BMI likely ~18).
4. **No chewing/swallowing consideration** — raw salad dinner is hard for elderly with dental issues/dysphagia. |
| **Graceful degradation** | NO — the same protocol applied to a frail 85-year-old that's applied to a healthy 45-year-old. Age/weight/condition are not factored in meaningfully. |
| **True generalization** | NO — elderly with sarcopenia + dementia is the furthest from the tested range. |
| **Missing capability** | Geriatric nutritional module (sarcopenia protein targets, dysphagia-friendly recipes, dementia-accessible UI, supervised-cleanse-only enforcement). `coreDietaryRules.ts` has text: "Adults 65+: Gentler protocols, smaller portions, easy-to-digest foods. Supervised cleanses only." — but NO code implementation. |

**Verdict**: ❌ **PERSONA-NARROW** — the four tested personas (middle-aged adults) are the app's target demographic. Frail elderly require fundamentally different dietary approach. Age > 65 adjustments, sarcopenia support, hypertension filter are all missing.

---

### P16 — Bariatric Post-Surgery (110kg, Post-Sleeve Gastrectomy)
**Profile**: Female, 45 yrs, 110 kg (post-sleeve gastrectomy 6 months ago), Hindu, non-veg, Post-bariatric + T2D in remission. Language: English.

| Category | Finding |
|----------|---------|
| **Hard crashes** | NONE |
| **Silent wrong recs** | 🔴 **CRITICAL — normal portions for post-sleeve patient** (severity: HIGH). Post-sleeve stomach capacity is ~100-150ml per meal. The app's breakfast alone includes: 200ml probiotic milk + solid food plate + greens. This is 2-3× the safe volume. Risk of dumping syndrome, vomiting, esophageal distension. |
| **Graceful degradation** | NO — normal portions are potentially harmful. 110kg × 1.0 = 110g fat/day is too much for any protocol but especially for post-bariatric. |
| **True generalization** | NO — bariatric physiology is fundamentally different from non-surgical. The app has zero awareness of surgical alterations to stomach anatomy. |
| **Missing capability** | Post-bariatric dietary module (tiny portions: 50-100ml/meal, protein-first ordering, liquid separation, dumping syndrome avoidance, no sugary/liquid calories through night tonic). **This is not just a missing feature — normal portions could cause patient harm.** |

**Verdict**: ❌ **PERSONA-NARROW** — post-bariatric is the most dangerous mismatch. The app's portion sizes (200ml milk + solid plate) could cause physical harm to a post-sleeve patient.

---

## AGGREGATE FINDINGS

### Hard Crashes (by persona)
| Persona | Crash? | Details |
|---------|--------|---------|
| P5 (Triple Jain) | NONE | — |
| P6 (Elderly HTN) | NONE | — |
| P7 (Pregnant GDM) | NONE | — |
| P8 (Teen PCOS) | NONE | — |
| P9 (Vegan CKD) | NONE | — |
| P10 (Muslim T2D) | NONE | — |
| P11 (Tamil) | NONE | App accepts Tamil, falls back to en/hi |
| P12 (IBS-only) | NONE | — |
| P13 (Anxiety 95kg) | NONE | — |
| P14 (Lactating) | NONE | — |
| P15 (Elderly frail) | NONE | — |
| P16 (Post-bariatric) | NONE | — |

**Hard crashes: 0/12**. TypeScript type safety + React rendering prevents crashes. Language type accepts Tamil without error.

### Silent Wrong Recommendations (Patient-Safety Critical)
| Persona | Severity | Issue |
|---------|----------|-------|
| **P6 (HTN)** | 🔴 HIGH | `hypertension` filter is dead code. No sodium-conscious recipe selection. |
| **P7 (Pregnant GDM)** | 🔴 HIGH | Gestational diabetes treated as T2D. No pregnancy-specific dietary adaptation. |
| **P9 (Vegan CKD)** | 🔴 HIGH | Hypertension filter dead. Tofu used but banned. No K/P restriction for CKD. |
| **P15 (Frail elderly)** | 🔴 HIGH | Hypertension dead. No sarcopenia protein. Protocol inappropriate for underweight elderly. |
| **P16 (Post-bariatric)** | 🔴 HIGH | Normal portions could cause physical harm to post-sleeve patient. |
| P8 (Teen PCOS) | 🟡 MEDIUM | Adult portions for 14-year-old. No teen macro adjustment. |
| P14 (Lactating) | 🟡 MEDIUM | No lactation macro adjustment. Generic adult protocol applied. |

### Graceful Degradation (Acceptable for v1)
| Persona | Degrades? | How |
|---------|-----------|-----|
| P5 (Triple Jain) | YES | Hypothyroid: safe via goitrogen filter, no scoring boost |
| P6 (HTN) | NO | Hypertension filter doesn't exist |
| P7 (Pregnant GDM) | NO | No algorithmic pregnancy awareness |
| P8 (Teen PCOS) | PARTIAL | PCOS routing works, macros adult-sized |
| P9 (Vegan CKD) | PARTIAL | CKD filter works, hypertension dead, tofu contradiction |
| P10 (Muslim T2D) | YES | Halal is preference text, no violation possible |
| P11 (Tamil) | YES | Falls back to en/hi UI, clinical logic unaffected |
| P12 (IBS) | YES | No scoring boost but filter works + protocol is compatible |
| P13 (Anxiety) | YES | Generic healthy-person protocol is safe |
| P14 (Lactating) | NO | No lactation awareness in diet engine |
| P15 (Frail elderly) | NO | Multiple concurrent gaps |
| P16 (Post-bariatric) | NO | Portion sizes could cause physical harm |

### True Generalization (Architecture Proves Sound)
| Persona | Generalizes? | What works |
|---------|--------------|------------|
| **P5 (Triple Jain)** | ✅ YES | Multi-condition + Jain hard filter chains correctly |
| **P10 (Muslim T2D)** | ✅ YES | T2D scorer + religiousFilter + non-veg builder |
| **P12 (IBS-only)** | ✅ YES | IBS filter works, protocol compatible |
| P11 (Tamil) | ❌ NO | Only 4/15 languages localized |
| P6 (HTN) | ❌ NO | Hypertension filter absent |
| P7 (Pregnant GDM) | ❌ NO | Pregnancy completely absent from diet engine |
| P9 (Vegan CKD) | ❌ NO | Multiple gaps + internal contradiction |
| P14 (Lactating) | ❌ NO | Lactation absent from diet engine |
| P15 (Frail elderly) | ❌ NO | Geriatric support absent |
| P16 (Post-bariatric) | ❌ NO | Post-surgical physiology unhandled |
| P8 (Teen PCOS) | ⚠️ PARTIAL | PCOS works, age adjustment missing |
| P13 (Anxiety) | ⚠️ PARTIAL | Safe, but no mental health support |

---

## ARCHITECTURE VERDICT

# ⚠️ GENERALIZES WITH GAPS

The architecture is **solid for metabolic conditions (T2D, PCOS, MASLD, cardiac)** but has **critical blind spots**:

**Strong areas** (4/4 original personas + 3/12 new):
- Multi-condition chaining (P5 proves the architecture)
- Metabolic condition scoring (+50 diabetic, +40 PCOS, +30 cardiac, +50 bookAligned)
- Religious filtering via dietary tags (Jain root-veg exclusion works)
- Diet preference routing (veg/eggetarian/non-veg/vegan all work)
- Recipe-level safety tags (diabetes_safe, ckd_safe, ibs_safe, uric_acid_safe)

**Critical blind spots** (patient-safety impact):
1. `hypertension` filter is **dead code** — field exists, no rule checks it
2. Pregnancy/lactation — text warnings exist, zero algorithmic implementation
3. Age-based adjustments — completely absent (teen/elderly get adult macros)
4. Post-bariatric — portion sizes could cause harm
5. Vegan-tofu contradiction — `foodRules.ts` bans tofu, `localDietService.ts` uses it

---

## TOP 5 ARCHITECTURAL FIXES NEEDED (by patient-safety impact)

### 🔴 FIX 1: Hypertension Filter — Dead Code (P6, P9, P15)
**Impact**: HIGH. Hypertension is India's #1 comorbidity. The field exists in `MedicalConditions` but `passesMedicalConditions()` in `recipeFilter.ts` doesn't check it.
**Fix**: Add `hypertension_safe` tag to recipe library + add `if (c.hypertension && !r.hypertension_safe) return false` in filter.
**Files**: `recipeFilter.ts:133-155`, `recipeLibrary.ts` (add tag to all recipes)

### 🔴 FIX 2: Pregnancy/Lactation Dietary Module (P7, P14)
**Impact**: HIGH. Gestational diabetes treated as T2D. No folate/iron prioritization. No fasting restrictions.
**Fix**: Add pregnancy-aware branches in meal builders. No aggressive fasting. Increased iron/folate. Different carb distribution for GDM.
**Files**: `localDietService.ts` (buildBreakfast/Lunch/Dinner), `PatientProfile` (pregnancy condition flag)

### 🔴 FIX 3: Age-Aware Macro Calculator (P8, P15)
**Impact**: MEDIUM-HIGH. Teens get adult macros. Frail elderly get underweight macros with no sarcopenia protein targets.
**Fix**: Add age-gated multipliers in `calculateDailyFatGrams`. Teen: lower multiplier. Elderly 65+: protein boost. Underweight: calorie surplus logic.
**Files**: `coreDietaryRules.ts` (calculateDailyFatGrams)

### 🟡 FIX 4: Vegan-Tofu Contradiction Resolution (P9)
**Impact**: MEDIUM. `foodRules.ts` bans all soy products. `localDietService.ts` uses tofu for vegan protein. Architectural inconsistency.
**Fix**: Either (a) add tofu to allowed list with clinical reasoning, or (b) replace tofu with allowed vegan protein (mushroom + black beans + microgreens).
**Files**: `foodRules.ts` vs `localDietService.ts:252-268`

### 🟡 FIX 5: CKD Potassium/Phosphorus Macro Awareness (P9)
**Impact**: MEDIUM. `ckd_safe` tag exists at recipe level but no macro-level potassium/phosphorus constraints. CKD stage 3 patients need nutrient-level limitations.
**Fix**: Add potassium/phosphorus fields to recipes or add warning layer for CKD patients.
**Files**: `recipeLibrary.ts` (nutrient fields), `recipeFilter.ts` (CKD warning)

---

## ROADMAP ADDITIONS (Capabilities to Add)

### High Priority (patient-safety)
1. **Pregnancy/Lactation Module** — gestational diabetes differentiation, folate/iron prioritization, fasting restrictions, caffeine/mercury warnings
2. **Hypertension Module** — sodium-conscious recipe selection, potassium-rich (not supplement) guidance
3. **Geriatric Module** — sarcopenia protein targets, dysphagia-friendly alternatives, supervised-cleanse enforcement, chewing/dental considerations

### Medium Priority
4. **Pediatric/Adolescent Module** — age-specific macro targets, no-fasting enforcement, growth-phase calorie adjustments
5. **Post-Bariatric Module** — tiny portion protocol, protein-first sequencing, dumping syndrome avoidance, liquid separation
6. **CKD Advanced Module** — potassium/phosphorus macro constraints, stage-aware protein limits
7. **Mental Health Module** — mood-supportive nutrients, gut-brain axis, stress-responsive meal timing

### Low Priority (UX / Completeness)
8. **Language Expansion** — actual translations for 11 unimplemented languages (currently 4/15)
9. **Vegan-CKD Recipe Library** — intersection of vegan + ckd_safe recipes
10. **IBS Subtyping** — IBS-C vs IBS-D differentiation (high-fiber vs low-fiber)
11. **Ramadan Meal Timing** — shift meal schedule for fasting month

---

## SUMMARY TABLE

| # | Persona | Crashes | Silent Wrong | Degradation | Generalization | Verdict |
|---|---------|---------|--------------|-------------|----------------|---------|
| P5 | Triple Jain (T2D+PCOS+Hypo) | ✅ NONE | ✅ NONE | ✅ Hypo safe | ✅ YES | **GENERALIZES** |
| P6 | Elderly HTN | ✅ NONE | 🔴 DEAD CODE | ❌ NO | ❌ NO | **PERSONA-NARROW** |
| P7 | Pregnant GDM | ✅ NONE | 🔴 GDM=T2D | ❌ NO | ❌ NO | **PERSONA-NARROW** |
| P8 | Teen PCOS | ✅ NONE | 🟡 Adult portions | ⚠️ Partial | ⚠️ Partial | **GAPS** |
| P9 | Vegan CKD+HTN | ✅ NONE | 🔴 Tofu+K+HTN | ⚠️ Partial | ❌ NO | **PERSONA-NARROW** |
| P10 | Muslim T2D | ✅ NONE | ✅ NONE | ✅ Halal note | ✅ YES | **GENERALIZES** |
| P11 | Tamil | ✅ NONE | ✅ NONE | ✅ Falls to en/hi | ❌ NO | **GAPS (UX)** |
| P12 | IBS-only | ✅ NONE | ✅ NONE | ✅ Incidental fit | ✅ YES | **GENERALIZES** |
| P13 | Anxiety 95kg | ✅ NONE | ✅ NONE | ✅ Generic safe | ⚠️ Partial | **GAPS** |
| P14 | Lactating | ✅ NONE | 🟡 No lactation | ❌ NO | ❌ NO | **PERSONA-NARROW** |
| P15 | Frail elderly | ✅ NONE | 🔴 Multi-failure | ❌ NO | ❌ NO | **PERSONA-NARROW** |
| P16 | Post-bariatric | ✅ NONE | 🔴 Portion hazard | ❌ NO | ❌ NO | **PERSONA-NARROW** |

---

## KEY NUMBERS

| Metric | Count |
|--------|-------|
| Total personas stress-tested | 12 |
| **Hard crashes** | **0/12** |
| **Silent wrong recommendations (CRITICAL)** | **5/12** (P6, P7, P9, P15, P16) |
| Silent wrong recommendations (MODERATE) | 2/12 (P8, P14) |
| **Graceful degradation (acceptable)** | **6/12** |
| **True generalization** | **3/12** |
| Dead code paths found | 1 (`hypertension` filter in `recipeFilter.ts`) |
| Internal contradictions found | 1 (tofu banned vs tofu used) |

---

*End of audit. Sir's observation confirmed: the app works well for the 4 tested personas but has structural blind spots for patients with hypertension, pregnancy/lactation status, age extremes, post-surgical anatomy, and non-metabolic conditions. The hypertension dead code is the highest-severity finding — it is trivially fixable but silently unsafe.*
