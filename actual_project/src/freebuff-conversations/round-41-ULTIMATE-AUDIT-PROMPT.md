# 🏆 CODEBUFF ROUND 41 — ULTIMATE PERFECTION AUDIT (POST-R66)
## Claude + DeepSeek Combined Intelligence Challenge — Round 41

> **Mission:** Push Zoro NutriDiet from projected ~191/200 (post-R66) to ≥195/200 — the world-class threshold. Find every gap that 40 prior audit rounds + 66 patches have missed.
>
> **Pattern locked 40×:** every audit angle finds NEW bugs previous rounds missed.
> - R39 found tofu in food DB (38 rounds missed it)
> - R40 found ADOLESCENT override persistence + GLP-1/SGLT2 silent gaps (39 rounds missed them)
> - **R41's job: find what R40 didn't even think to ask**
>
> **Anti-flattery clause:** Do NOT PASS politely. Do NOT say "this is impressive" or "great progress." Every gap from 10/10 on any axis MUST come with `file:line` evidence + code-level fix. Score with math, not encouragement. If you find ZERO issues on an axis, write "None found after review — [axis] passes" and continue.
>
> **App scope:** Complete codebase at `C:\Users\Drsri\Desktop\zoro-app`. React 19 + TypeScript 5.8 + Vite 6 + Tailwind 4 + PWA. ~58,000 LOC. 100+ React components. 40 recipes. ~50 lessons. 4 languages. **79 Vitest tests (NEW R66 baseline, was 49)**.
>
> **Output:** Detailed findings using format in Part 17. Full 20-axis score with reasoning. Top 5 highest-leverage fixes ranked by patient impact × inverse effort.

---

## TABLE OF CONTENTS

- PART 0 — App Identity & Stakes
- PART 1 — Sir's LOCKED Clinical Framework
- PART 2 — Full Architecture Snapshot Post-R66
- PART 3 — What R66 Just Shipped (regression check ALL R40 findings)
- PART 4 — What is STILL Deferred (R67 candidates with patient impact quantified)
- PART 5 — 20-AXIS Scoring Rubric (Post-R66 self-estimates)
- PART 6 — Targeted GREP Tasks (26 specific searches)
- PART 7 — 18 Adversarial Personas (12 from R40 to re-verify + 6 new)
- PART 8 — Detailed Code Traces (12 logic paths)
- PART 9 — Drug Interaction Safety Matrix (35 combos — expanded from R40's 28)
- PART 10 — Combination Drug Matrix (NEW — multi-drug stacking edge cases)
- PART 11 — Pregnancy + New Drug Class Contraindications (NEW)
- PART 12 — Multilingual Detection Matrix (verify R66 fills + find new gaps)
- PART 13 — Recipe Library Completeness Audit (full 560-cell matrix)
- PART 14 — Lesson Library Completeness Audit (Day 21-30 plateau + Day 91+ DIADEM)
- PART 15 — Sub-Audits: Performance · Security · Accessibility · PWA · Deployment
- PART 16 — Behavioral Psychology Coverage (Cialdini 6 + Fogg + Wing 2010 + Eyal)
- PART 17 — Findings Format & Scoring Rules
- PART 18 — Final Instructions to the Auditor

---

# PART 0 — App Identity & Stakes

## 0.1 App
- **Name:** Zoro NutriDiet — Heal From The Root (HFTR)
- **Author:** Dr. Srinivas Patel Punyala — Clinical Nutritionist · Lifestyle Medicine — 9993339383 / 9642965723 — Davanagere, Karnataka
- **Target patient:** Indian adults age 30-70 with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI / CKD Stages 1-3
- **Languages:** English (primary) · Hindi · Telugu (R64+R65+R66 condition+medication helpers) · Kannada (same)
- **Devices:** Mid-range Android primary (Samsung M-series / Redmi Note 10-13 / Realme Narzo) · 4G LTE · low digital literacy assumed · 4 GB RAM typical
- **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · Lucide · Service Worker PWA · IndexedDB · Web Crypto AES-GCM 256 · PBKDF2 100k
- **Test framework:** Vitest 4.1.7 + jsdom + **79 tests** (R66 expanded from R65's 49)
- **Bundle (post-R66):** ~1,112 KB main + 517 KB pdf lazy chunk
- **Architecture mandate:** **Light v1 — ZERO AI / ZERO API / ZERO cloud.** OpenFoodFacts barcode = ONLY permitted external
- **Compliance:** DPDPA Section 9 (India PDPA 2023)
- **Status:** 66 patches across 40 audit rounds. Current trajectory: 6.5 (R30) → 9.0 (R55) → 9.5 (R61) → 178/200 (R64) → 165 audited (R39) → 185 projected (R65) → 180 audited (R40) → **projected 191+ (R66)** → R41 target: **≥195/200**.

## 0.2 Stakes (post-R66 perspective)
Every line serves a real Indian patient with chronic disease they've lived with for 5-20 years. **HEALING** is the goal.

R66 closed the GLP-1/SGLT2 silent gap — 10M+ urban Indian T2D + obesity patients on Ozempic/Wegovy/Forxiga/Jardiance now get euglycemic DKA + delayed gastric emptying warnings in 4 languages.

But R66 found 5 things R40 audit missed. R41 must find what R40 + R66 BOTH missed:
- Drug **COMBINATIONS** that didn't get tested individually (SGLT2 + insulin = stacked DKA + hypo)
- Drug classes still completely silent (oral semaglutide vs injectable, GIP-only, amylin analogs, DPP-4)
- Pregnancy contraindications (SGLT2 is FDA-contraindicated in pregnancy — does our app fire?)
- Pediatric (most GLP-1s only approved 12+ — does our app check age?)
- Edge cases in the new R66 code (does ADOLESCENT override persist correctly across all scenarios?)

## 0.3 Why R41 Matters
After 40 rounds and 66 patches, R40 still found 5 things including the biggest miss (entire GLP-1/SGLT2 drug classes). The 40× pattern says R41 will find more. Specifically R41 must:

1. **Verify R66 end-to-end** — every fix wired correctly, no regressions
2. **Hunt drug combination stacking bugs** — single drugs detected but combinations untested
3. **Quantify Lighthouse performance** — never formally measured (8.0/10 self-estimate)
4. **Push recipe library** — 40/180 = 22% complete, biggest single gap
5. **Push lesson library** — Days 21-30 plateau still deferred 5 rounds running
6. **Find new drug classes** — DPP-4 (sitagliptin), amylin (pramlintide), GIP-only, alpha-glucosidase

---

# PART 1 — Sir's LOCKED Clinical Framework

## 1.1 Single-axis rule
- ONLY excess CARBOHYDRATE causes chronic metabolic disease.
- Sat fat / eggs / ghee / coconut oil / butter / paneer / A2 milk = **THERAPEUTIC**.
- Cooking media: ghee · butter · coconut oil · A2 ghee · EVOO ONLY.
- Refined seed oils (sunflower / soybean / canola / corn / palm / vanaspati / margarine / dalda) = forbidden.

### Evidence
- Siri-Tarino 2010 *AJCN* (n=347,747) — no SFA-CVD association
- Mente 2017 *Lancet* PURE (n=135,335) — fats not linked CVD
- Schwarz 2015 — fructose drives DNL 6× glucose
- Rinella 2023 — MASLD = insulin resistance
- Kearns 2016 — sugar industry concealment
- Volek 2008 — low-carb superior metabolic syndrome
- Hyman 2016 — coconut oil safety
- Wing 2010 — DIADEM maintenance protocol

## 1.2 Forbidden framings (ZERO occurrences)

Banned phrases: `Mediterranean diet` / `PREDIMED` / `omega-3` (as benefit claim) / `anti-inflammatory` / `low saturated fat` / `limit saturated fat` / `cardiac-cautious` / `cholesterol-cautious` / `limit ghee` / `low-fat` / `heart-healthy fat` / `cardioprotective fat` / `keto` / `paleo` / `AIP` / `carnivore` / `atkins`

### AUDIT TASK F-1.2
```bash
grep -rn -i "mediterranean\|PREDIMED\|omega-3\|anti.inflammatory\|low.saturated.fat\|limit.saturated.fat\|cardiac.cautious\|cholesterol.cautious\|limit ghee\|low.fat\|heart.healthy fat\|cardioprotective fat\|ketogenic\|paleolithic\|atkins" --include="*.ts" --include="*.tsx" --include="*.md" --include="*.html" --include="*.json" --exclude-dir=node_modules --exclude-dir=dist
```

## 1.3 Banned ingredients (ZERO user-facing occurrences)

Banned: **tofu** / **soy** / **edamame** / **soya** / **TVP** / **sprouts (any)** / **legumes as PRIMARY protein**

R65 cleared tofu from food DB. **R41: verify no regressions.** Check `data/indianFoodDatabase.ts`, `data/recipeLibrary.ts`, `data/lessons.ts`, `data/supplementsLibrary.ts`, `data/starterFoods.ts`, `data/quickAddRegistry.ts`, all `public/*.html`.

### AUDIT TASK F-1.3
```bash
grep -rn -i "\btofu\b\|\bsoy\b\|\bedamame\b\|\bsoya\b\|\bsprouts\b\|\bTVP\b\|textured vegetable protein\|soy protein isolate" --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" --include="*.md" --exclude-dir=node_modules --exclude-dir=dist
```

## 1.4 Identity rules
- HFTR = Dr. Srinivas's OWN formula
- Brand: "Zoro NutriDiet — Heal From The Root"
- Doctor: Dr. Srinivas Patel Punyala — 9993339383 / 9642965723 — Davanagere, Karnataka

## 1.5 Architecture mandate (Light v1)
- ZERO AI/API/cloud · OpenFoodFacts barcode = ONLY external

### AUDIT TASK F-1.5
```bash
grep -rn "fetch(\|XMLHttpRequest\|axios\|WebSocket\|EventSource\|navigator\.sendBeacon" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
grep -E "@google/genai|openai|anthropic|firebase|supabase|sentry|posthog|mixpanel|amplitude|datadog" package.json package-lock.json
```

---

# PART 2 — Full Architecture Snapshot Post-R66

## 2.1 What changed in R66 (NEW since R65 — verify each)

### Modified files (4)
| File | What changed in R66 |
|------|---------------------|
| `App.tsx` | F1: localStorage persist of `zoro:guardOverride:ADOLESCENT_SUPERVISION='true'` in onOverride handler (line ~697-707) · F5: skip-to-content link localized in 4 langs (line ~746) |
| `utils/healthConditions.ts` | F2: hasInsulin refactored — English first, then native script with resistance-context exclusion · F3: hasSteroidRegimen multilingual additions · F4: NEW hasGLP1() + hasSGLT2() detectors |
| `utils/mealMedInteractions.ts` | F4: GLP-1 + SGLT2 warnings in 4 langs · 'critical' added to severity union type |
| `utils/healthConditions.test.ts` | +30 new tests (R66-F2 6 cases, R66-F3 5 cases, R66-F4 18 cases) |

### Files NOT changed in R66 (still potential gaps)
- `data/recipeLibrary.ts` — still 40/180 (M3 + recipe expansion deferred)
- `data/lessons.ts` — still ~50/90 (Day 21-30 plateau + Day 91+ DIADEM deferred)
- `services/localDietService.ts` — H4 fix from R65 still in place, but verify no regression
- `components/GuardBlockOverlay.tsx` — R65 H5 override checkboxes still rendering
- All `is*Condition` helpers from R65 — verify still working

## 2.2 Architecture map (post-R66)

```
zoro-app/
├── .env.example              ← R64 L7 (12 VITE_ vars)
├── App.tsx                   ← R65 M2 skip link + R66 F1 override persist + R66 F5 localized
├── index.html                ← R65 M1 CSP + X-Frame-Options
├── vitest.config.ts          ← R65 L1
├── tsconfig.json             ← types: ["node"]
│
├── components/
│   ├── ErrorBoundary.tsx     ← R62+R63+R64 H3 blob: URL strip
│   ├── GuardBlockOverlay.tsx ← R65 H5: override flow
│   ├── HyperkalemiaERAlert.tsx ← R53+R64 M7
│   ├── SlipRecoveryModal.tsx ← R61 C8
│   ├── FirstWeekGuide.tsx    ← R61 C7
│   ├── LandingPage.tsx       ← R63b+R63c+R64 H5/H6
│   ├── ShareProfileButton.tsx ← R62+R64 H2/M3+R65 M4
│   └── ... (95 more)
│
├── data/
│   ├── clinicConfig.ts       ← R63c+R64 M8
│   ├── landingTranslations.ts ← R64 H5/M1
│   ├── indianFoodDatabase.ts ← R65 C1: TOFU DELETED
│   ├── recipeLibrary.ts      ← 40/180 (GAP)
│   ├── lessons.ts            ← ~50/90 (GAP)
│   └── ...
│
├── hooks/
│   ├── useFocusTrap.ts       ← R62+R64 H1/H4
│   ├── useStreak.ts          ← R61 C8
│   └── ...
│
├── public/
│   ├── sw.js                 ← R62 M10 v2 + R63 F-fixes + R64 C1
│   ├── manifest.webmanifest
│   ├── BOOK-README.txt       ← R63c+R64 L3
│   └── (PDF not yet placed)
│
├── services/
│   ├── localDietService.ts   ← R65 H4 fix
│   ├── dietPlanScorer.ts     ← R55 B5
│   └── ...
│
├── utils/
│   ├── healthConditions.ts   ← R66 F2/F3/F4 (NEW hasGLP1, hasSGLT2)
│   ├── healthConditions.test.ts ← R66 79 tests
│   ├── patientGuard.ts       ← R65 C2 multilingual + R66 ADOLESCENT override
│   ├── mealMedInteractions.ts ← R66 F4 GLP-1/SGLT2 warnings + 'critical' severity
│   └── ...
│
└── freebuff-conversations/   ← all audit + implementation prompts
```

---

# PART 3 — Regression Check: ALL R40 Findings Implemented by R66

> For each R66 fix, verify end-to-end. If ANY is incomplete or regressed, that is CRITICAL.

## 3.1 R66 CRITICAL fixes

### R66 F1 — ADOLESCENT_SUPERVISION override persistence
- **Expected:** App.tsx onOverride handler writes `localStorage.setItem('zoro:guardOverride:${ruleId}', 'true')`
- **Verify:** `grep "zoro:guardOverride" App.tsx` should find the setItem call
- **CRITICAL CHECK 1:** Does `patientGuard.ts` evaluatePatientGuard READ this flag? Trace:
  ```
  Step 1: User overrides at age 14 → localStorage.setItem('zoro:guardOverride:ADOLESCENT_SUPERVISION', 'true')
  Step 2: User closes app, reopens
  Step 3: User triggers plan generation (e.g., updates weight)
  Step 4: evaluatePatientGuard called again with age=14
  Step 5: patientGuard.ts reads zoro:guardOverride:ADOLESCENT_SUPERVISION → 'true'
  Step 6: Returns OK, skips guard
  Step 7: Plan generates without re-blocking
  ```
- **CRITICAL CHECK 2:** What if patient's age CHANGES from 14 to 17 (birthday)? Or 14 to 11 (data entry correction)? Does the override flag invalidate appropriately, or does it persist forever?
- **CRITICAL CHECK 3:** What about OTHER overrideAvailable guards? Currently only ADOLESCENT_SUPERVISION has overrideAvailable=true. But if R67+ adds other overridable guards (e.g., post-bariatric with physician supervision), does the localStorage key pattern `zoro:guardOverride:${ruleId}` extend cleanly?
- **CRITICAL CHECK 4:** Can a malicious user set localStorage.setItem('zoro:guardOverride:PEDIATRIC_FASTING', 'true') via DevTools to bypass critical pediatric block? The PEDIATRIC_FASTING guard has overrideAvailable=false — but if the patientGuard.ts code only checks the localStorage flag without validating overrideAvailable was set, this could be bypassed.

### R66 F2 — hasInsulin Hindi resistance exclusion
- **Expected:** hasInsulin refactored — English first, then native script with resistance exclusion
- **Verify:** Read `utils/healthConditions.ts` `hasInsulin` function. Confirm structure: English check → if false, check Indic → if Indic, check NOT resistance context.
- **CRITICAL CHECK 1:** What if patient enters "Wosulin30/70 + प्रतिरोध"? English regex catches Wosulin → returns true (correct). The resistance check is in the Hindi-only branch, so this is safe.
- **CRITICAL CHECK 2:** What if patient enters "Lantus + इंसुलिन प्रतिरोध" (English brand + Hindi resistance)? English regex catches Lantus → returns true (correct). The resistance context is irrelevant because English matched first.
- **CRITICAL CHECK 3:** What about edge case "इंसुलिन therapy + diabetes" — no resistance context → should return true. Trace.
- **CRITICAL CHECK 4:** Pure resistance context with no actual insulin mention: "insulin resistance" → English regex's `(?!\s+resistance)` handles this. "इन्सुलिन प्रतिरोध" → Hindi check catches इन्सुलिन, but hasResistanceContext is true → returns false. Correct.
- **CRITICAL CHECK 5:** Adversarial: "I have इंसुलिन resistance" → 'I have' is irrelevant, इंसुलिन matches, 'resistance' matches → returns false. Correct.

### R66 F3 — hasSteroidRegimen multilingual
- **Expected:** Hindi/Telugu/Kannada native script keywords added
- **Verify:** `grep -A 12 "export function hasSteroidRegimen" utils/healthConditions.ts | grep "प्रेडनिसोलोन\|ప్రెడ్నిసోలోన్\|ಪ್ರೆಡ್ನಿಸೋಲೋನ್"`
- **CRITICAL CHECK 1:** Does the warning that fires (steroid window + adrenal crisis taper) also display in the user's language? R65 C3 multilingual adrenal warning is in place — verify it ALSO fires for Hindi steroid detection.
- **CRITICAL CHECK 2:** What about hasInhaledSteroidOnly? Verify mometasone/fluticasone/beclomethasone are still in the inhaled pattern (R64 C5 + L4). R66-F3 only added native script to systemic hasSteroidRegimen — did it accidentally affect hasInhaledSteroidOnly?
- **CRITICAL CHECK 3:** "Patient on prednisolone + Pulmicort" — both detected. Multilingual equivalent: "प्रेडनिसोलोन + Pulmicort" → hasSteroidRegimen catches प्रेडनिसोलोन (systemic) → hasInhaledSteroidOnly returns false (systemic present) → critical warning fires. Verify the multilingual systemic check correctly disqualifies the patient from inhaled-only mode.

### R66 F4 — hasGLP1 + hasSGLT2 detectors + warnings

#### hasGLP1 detector
- **Expected:** Catches semaglutide/Ozempic/Wegovy/Trulicity/Mounjaro/Saxenda/Rybelsus/Victoza/Bydureon + Hindi/Telugu/Kannada
- **CRITICAL CHECK 1:** Indian generic GLP-1s — does the detector catch them? Common Indian generics:
  - Glaritus PRO (Wockhardt) — does this match?
  - Semazid (Zydus Cadila)
  - Semzy
  - Glysolo
- **CRITICAL CHECK 2:** Brand name variants — "Ozempic Pen" vs "Ozempic 0.5mg vial". Both should match.
- **CRITICAL CHECK 3:** Edge case "I take semaglutide 1mg weekly for diabetes" → catches "semaglutide", true.

#### hasSGLT2 detector
- **Expected:** Catches dapagliflozin/empagliflozin/canagliflozin/ertugliflozin + Indian generics
- **CRITICAL CHECK 1:** Indian generic SGLT2s commonly prescribed:
  - Glempa (Glenmark)
  - Sugla (Lupin)
  - Sugarjet (Sun Pharma)
  - Dapanorm (Eris)
  - Glentra (USV)
  - Dapacard
  Most of these are in the current regex but verify Glempa, Sugla, Sugarjet are caught.

#### GLP-1 warning rendering
- **CRITICAL CHECK 1:** Does the warning ACTUALLY fire in DietPlanDisplay when patient has "Ozempic" in medications? Trace:
  ```
  Step 1: userData.medications = "Ozempic 0.5mg weekly"
  Step 2: DietPlanDisplay renders → calls getMedicationWarnings(medications, conditions, healthMetrics)
  Step 3: hasGLP1(medications) → true
  Step 4: language read from localStorage → 'en' (or hi/te/kn)
  Step 5: warnings.push({severity: 'high', title, body})
  Step 6: DietPlanDisplay renders warnings array → GLP-1 warning visible
  ```
  Verify each step.
- **CRITICAL CHECK 2:** Severity ordering — is GLP-1 'high' rendered AFTER critical warnings? Patient should see SGLT2 critical first, then GLP-1 high. Verify warning render order in DietPlanDisplay.

#### SGLT2 warning rendering
- **CRITICAL CHECK 1:** SGLT2 + insulin combination — does the patient see BOTH the SGLT2 critical DKA warning AND the insulin × fasting hypoglycemia warning?
- **CRITICAL CHECK 2:** SGLT2 + ACE/ARB — Telmisartan + Forxiga — does the K+ retention warning ALSO fire?
- **CRITICAL CHECK 3:** SGLT2 + pregnancy — SGLT2 is FDA Category C / contraindicated in pregnancy. Does patientGuard fire a CRITICAL block for SGLT2 + pregnancy? **R41 likely finds this gap — currently not implemented.**
- **CRITICAL CHECK 4:** SGLT2 + recurrent UTI — does any warning fire? UTI risk is 2-4× baseline on SGLT2. Recurrent UTI patient should be advised against starting SGLT2 + low-carb fasting.

## 3.2 R66 MEDIUM fix

### R66 F5 — Skip-to-content link 4 languages
- **Expected:** App.tsx line ~743-751 has 4-lang ternary chain
- **Verify:** `grep -A 5 "Skip to main content" App.tsx`
- **CRITICAL CHECK 1:** When user changes language via LanguagePicker mid-session, does the skip link re-render in the new language? Or does it stay in the original language until page reload? Trace React re-render flow.
- **CRITICAL CHECK 2:** Is the skip link target `#main-content` actually present in the DOM? Trace: `grep "id=\"main-content\"" App.tsx`.
- **CRITICAL CHECK 3:** Does keyboard focus actually move to main-content when skip link is activated? Test in Chrome DevTools — Tab → focus skip link → Enter → focus should move to main-content.

## 3.3 R66 test coverage

- **Expected:** 79 Vitest tests (49 R65 + 30 R66)
- **Verify:** `npm test -- --run` returns "Tests 79 passed (79)"
- **CRITICAL CHECK 1:** Do all 30 new R66 tests actually exercise the intended code paths? Read each test in `utils/healthConditions.test.ts` R66-F2/F3/F4 sections.
- **CRITICAL CHECK 2:** Are there tests for the COMBINATION cases? E.g., test that hasInsulin("insulin + इंसुलिन") returns true (English match wins regardless of resistance context). Test that hasGLP1 + hasInsulin both fire for "Ozempic + Lantus".
- **CRITICAL CHECK 3:** No mocking of localStorage means tests can't verify the R66 F1 override persistence. Add tests with vi.spyOn(global.localStorage, 'getItem/setItem')?

---

# PART 4 — What is STILL Deferred (R67 Candidates)

## 4.1 HIGH-priority deferred

### Recipe Library 40 → 180 (biggest single axis gap: 5.5/10)
- 40/180 recipes (22% complete)
- 560 unique (phase × meal × dietType × cuisine) combos
- Patient on Day 23 sees same recipe as Day 8 → boredom-driven dropout
- Fix effort: 5/5

### Day 21-30 plateau lessons (M3 deferred 5 rounds running)
- plateau-1: "Scale slowed is normal" (Day 21-23)
- plateau-2: "Recomposition phase" (Day 24-27)
- plateau-3: "Month 1 review" (Day 28-30)
- Patient impact: 4/5 (Wing 2010 RCT 35% dropout reduction)
- Fix effort: 1/5 (write 3 markdown blocks)

### Day 91+ DIADEM offboarding (M4 deferred since R36)
- Wing 2010 4-phase maintenance: Hold / +1 grain 2x/wk / +1 fruit daily / 80-20 flex
- Patient impact: 4/5 (60% 1-year regain without maintenance)
- Fix effort: 4/5

### CKD Stage 3 recipe filter (H1 — still active "false confidence" risk)
- Plan claims "modified" but no actual portion change
- Patient impact: 5/5 — CRITICAL
- Fix effort: 3/5

### Other deferred (carry-over from R40)
- H2 Gout filter · H3 IBD flare filter · H4 Dialysis partial mode · H10 streak timezone
- M2 cross-tab causality · M5 code splitting · M8 color-only WCAG · M9 partial UserData

## 4.2 NEW R41 deferred candidates (likely findings)

### Other drug classes still missing
- **DPP-4 inhibitors** (sitagliptin/Januvia, vildagliptin/Galvus, linagliptin/Trajenta, alogliptin)
  - Minimal HFTR interaction (no euglycemic DKA / hypoglycemia risk)
  - But verify no detector exists, add for completeness
- **Amylin analogs** (pramlintide/Symlin) — rare in India
- **Bromocriptine** (Cycloset) — dopamine agonist for T2D, hypotension risk
- **Alpha-glucosidase inhibitors** (acarbose, voglibose) — already have voglibose patient case in R39 P9
- **Insulin pumps with CGM** — different management approach
- **Combination drugs** like Glycomet-G (metformin + glimepiride) — already detected by hasMetformin + hasSulfonylurea? Verify.

### Pregnancy contraindications matrix
- SGLT2 in pregnancy — CONTRAINDICATED (FDA Category C, recent NDA flags)
- GLP-1 in pregnancy — discontinue 2 months before conception (Mounjaro labeling)
- Statins in pregnancy — Category X
- ACE/ARB in pregnancy — Category D (cause fetal harm)
- Lithium in pregnancy — Category D (Ebstein's anomaly)
- Methotrexate in pregnancy — Category X (severe teratogen)
- **R41 task:** check if pregnant patient on ANY of these triggers a CRITICAL warning. Currently the patientGuard has PREGNANCY_WITH_INSULIN but not PREGNANCY_WITH_STATIN, etc.

### Pediatric contraindications
- GLP-1s (most) only approved 12+ years (some 10+ for obesity)
- SGLT2 not approved for pediatrics
- Insulin therapy in pediatric T1D — different protocol entirely
- Metformin approved 10+ years
- **R41 task:** does patientGuard block GLP-1 + age <10?

---

# PART 5 — 20-AXIS Scoring Rubric (Post-R66)

| # | Axis | Post-R66 self-estimate | Target | What 10/10 requires |
|---|------|------------------------|--------|---------------------|
| 1 | Patient Safety | 9.95 | 10 | All R66 fixes verified · STILL OPEN: H1 CKD3 false confidence · pregnancy + new drug class contraindications |
| 2 | Clinical Correctness | 9.9 | 10 | Tofu cleared · steroid route ✓ · adrenal taper ✓ · STILL OPEN: H2 Gout · H3 IBD · M9 partial UserData |
| 3 | Drug Interactions | 9.9 | 10 | 14 drug classes (12 + R66 GLP-1 + SGLT2) · multilingual ✓ · STILL OPEN: DPP-4 detector · combination drug warnings · pregnancy contraindications |
| 4 | Behavioral Psychology | 8.5 | 10 | Cialdini Authority (R64 H5) ✓ · STILL OPEN: Scarcity · Reciprocity · Consistency escalation · Loss aversion streak overlay |
| 5 | Accessibility | 9.7 | 10 | Global focus-visible · 44px · aria-live · role=alertdialog · zero-focusable fallback · skip-link 4 langs (R66 F5) · STILL OPEN: M8 color-only WCAG · landmark roles |
| 6 | Internationalization | 9.4 | 10 | All 13+ is*Condition multilingual · 5+ has*Medication multilingual · ADOLESCENT body multilingual · adrenal warning multilingual · GLP-1/SGLT2 warnings 4-lang · skip-link 4-lang · STILL OPEN: full OnboardingFlow Telugu/Kannada · isThyroid/isObesity Hindi check verify |
| 7 | Trust Signals | 8.5 | 10 | heroAttribution · STILL OPEN: Social Proof statistic · Scarcity · Reciprocity · Liking · Consistency |
| 8 | Performance | 8.0 | 10 | Bundle 1,112 KB · LCP unknown · **R41 ASK: run Lighthouse formally** · M5 code splitting still deferred |
| 9 | Security | 9.7 | 10 | CSP + X-Frame ✓ · AES-GCM 256 ✓ · blob: URL strip ✓ · STILL OPEN: Referrer-Policy meta · `'unsafe-inline'` tightening |
| 10 | Error Recovery | 9.5 | 10 | ErrorBoundary 4 paths ✓ · STILL OPEN: OnboardingFlow + Dashboard not wrapped · storage quota toast |
| 11 | Data Integrity | 8.5 | 10 | STORAGE_VERSION ✓ · 5MB eviction ✓ · STILL OPEN: M2 cross-tab causality tokens |
| 12 | Brand Identity | 9.9 | 10 | Tofu deleted · no forbidden framings · R41 RECHECK F-1.2 + F-1.3 + F-1.4 post-R66 |
| 13 | Edge-case Coverage | 8.8 | 10 | IST testimonial rotation ✓ · sw.js offline ✓ · STILL OPEN: H10 streak timezone normalization |
| 14 | Adversarial Defense (6+ personas) | 9.8 | 10 | All R32 personas defeated · ADOLESCENT_SUPERVISION ✓ · GLP-1 + SGLT2 detected ✓ · R41 new personas: pregnant + SGLT2 (contraindicated) · pediatric + GLP-1 (off-label) · oral semaglutide patient |
| 15 | UI Polish | 8.7 | 10 | Inter 545 + Plus Jakarta 555 ✓ · emerald CTA ✓ · 200ms ease-out ✓ · STILL OPEN: dark mode · Telugu/Kannada glyph rendering on mid-Android verification |
| 16 | Recipe Library | 5.5 | 10 | **STILL 40/180 (22%)** — biggest single gap |
| 17 | Lesson Coverage | 6.5 | 10 | Days 1-7 ✓ · Days 8-20 ✓ · **Days 21-30 plateau MISSING (M3)** · Days 30-90 partial · Day 91+ MISSING (M4) |
| 18 | Day 90 Offboarding | 6.0 | 10 | Day 90 TinyWin ✓ · BeforeAfterCard ✓ · **MISSING: Wing 2010 DIADEM 4-phase maintenance** |
| 19 | Family/Caregiver Mode | 7.7 | 10 | ShareProfileButton ✓ · 1500-char cap ✓ · localized aria-live ✓ · STILL OPEN: meal-log family notify · offline-printable PDF |
| 20 | Code Quality | 9.2 | 10 | TS 0 ✓ · Vitest 79 tests (R66) ✓ · 4 ErrorBoundary paths ✓ · STILL OPEN: @types/react install · expand Vitest coverage to ~200 tests · generateLocalDietPlan complexity |

**TOTAL CURRENT SELF-ESTIMATE: ~191/200 (95.5%)**
**R41 TARGET: 195/200 (97.5%) — world-class threshold**

---

# PART 6 — Targeted GREP Tasks (26 specific searches)

```bash
# F-1: Forbidden framings (Sir's rules)
grep -rn -i "mediterranean\|PREDIMED\|omega-3\|anti.inflammatory\|low.saturated.fat\|limit.saturated.fat\|cardiac.cautious\|cholesterol.cautious\|limit ghee\|low.fat\|heart.healthy fat\|cardioprotective fat\|ketogenic\|paleolithic\|atkins" --include="*.ts" --include="*.tsx" --include="*.md" --include="*.html" --include="*.json" --include="*.txt" --exclude-dir=node_modules --exclude-dir=dist

# F-2: Banned ingredients (R65 cleared tofu — verify no regressions)
grep -rn -i "\btofu\b\|\bsoy\b\|\bedamame\b\|\bsoya\b\|\bsprouts\b\|\bTVP\b" --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" --include="*.md" --exclude-dir=node_modules --exclude-dir=dist

# F-3: Network calls (Light v1 hunt)
grep -rn "fetch(\|XMLHttpRequest\|axios\|WebSocket\|EventSource\|navigator\.sendBeacon" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-4: dangerouslySetInnerHTML / eval / Function()
grep -rn "dangerouslySetInnerHTML\|\.innerHTML\|eval(\|Function(\|setTimeout(.*'" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-5: "Dr. Srinivas" leaks
grep -rn "Dr\. Srinivas\|Dr\.Srinivas\|Srinivas Patel" --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" --exclude-dir=node_modules --exclude-dir=dist

# F-6: Phone hardcoded
grep -rn "9993339383\|9642965723" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-7: R66-F1 override flag wiring (App.tsx + patientGuard.ts)
grep -rn "zoro:guardOverride" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-8: R66-F4 GLP-1 + SGLT2 wiring
grep -rn "hasGLP1\|hasSGLT2" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-9: All is*Condition helpers + multilingual coverage
grep -n "export function is.*Condition" utils/healthConditions.ts
for fn in isInsulinResistance isObesity isKidney isThyroid isHyperlipidemia isLactating isPostBariatric; do
  echo "=== $fn ==="
  grep -A 18 "export function $fn" utils/healthConditions.ts
done

# F-10: All has*Medication detectors + multilingual coverage
grep -n "export function has[A-Z]" utils/healthConditions.ts

# F-11: localStorage keys inventory
grep -rn "localStorage\.\(setItem\|getItem\|removeItem\)" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist | grep -oE "'[a-z_:]+'" | sort -u

# F-12: `as any` casts
grep -rn " as any\b" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist | wc -l

# F-13: Recipe count
grep -c "^\s*{" data/recipeLibrary.ts

# F-14: Lesson count
grep -c "id:" data/lessons.ts

# F-15: ErrorBoundary wrapping
grep -rn "<ErrorBoundary" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-16: useFocusTrap usage
grep -rn "useFocusTrap" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-17: CSP / X-Frame / Referrer
grep -n "Content-Security-Policy\|X-Frame-Options\|Referrer-Policy\|integrity=" index.html

# F-18: Env vars consumed
for var in VITE_CLINIC_DOCTOR_NAME VITE_CLINIC_DOCTOR_CREDS VITE_CLINIC_DOCTOR_TITLE VITE_CLINIC_ADDRESS VITE_CLINIC_CITY VITE_CLINIC_STATE VITE_CLINIC_COUNTRY VITE_CLINIC_PHONES VITE_CLINIC_EMAIL VITE_CLINIC_BOOK VITE_BOOK_URL VITE_BOOK_FILENAME; do
  echo "=== $var ==="
  grep -rn "$var" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
done

# F-19: package.json AI deps
grep -E "@google/genai|openai|anthropic|firebase|supabase|sentry|posthog|mixpanel|amplitude|datadog|@vercel/analytics" package.json package-lock.json

# F-20: File-by-file LOC
find . -name "*.ts" -not -path "./node_modules/*" -not -path "./dist/*" -exec wc -l {} \; | sort -rn | head -20
find . -name "*.tsx" -not -path "./node_modules/*" -not -path "./dist/*" -exec wc -l {} \; | sort -rn | head -20

# F-21: Test count
grep -c "it(" utils/healthConditions.test.ts

# F-22: TabIndex usage
grep -rn "tabIndex={\|tabindex=" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-23: R66 specific verifications
grep -A 12 "export function hasInsulin" utils/healthConditions.ts
grep -A 5 "export function hasGLP1" utils/healthConditions.ts
grep -A 5 "export function hasSGLT2" utils/healthConditions.ts
grep -B 2 -A 8 "Skip to main content" App.tsx

# F-24: Critical safety overlays render
grep -n "HyperkalemiaERAlert\|GuardBlockOverlay\|SlipRecoveryModal" App.tsx

# F-25: Drug combo logic — multiple warnings stacking
grep -B 2 -A 15 "if (hasGLP1\|if (hasSGLT2\|if (hasSteroidRegimen\|if (hasInsulin" utils/mealMedInteractions.ts

# F-26: localStorage flag bypass risk (security)
grep -rn "guardOverride" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
# Confirm that override flag is ONLY honored for guards where overrideAvailable=true at runtime, not blindly trusting localStorage
```

---

# PART 7 — 18 Adversarial Personas

## Personas 1-12: R40 personas re-verified after R66

### Persona 1 — Sushma, 58, T2D + Prednisolone 10mg
**Re-verify after R66:** All steroid warnings still fire? Multilingual adrenal taper if user lang=hi? Trace.

### Persona 2 — Pulmicort-only patient
**Re-verify:** Medium-severity inhaled note still fires post-R66 F3 changes?

### Persona 3 — Telugu DIL father-in-law data
**Re-verify:** Telugu medications detected? Test "ఇంసులిన్", "అమరిల్".

### Persona 4 — 14-year-old "Rahul" with obesity
**Re-verify R66 F1:** Override persists across sessions. Close app, reopen — does guard re-fire (it should NOT if override flag persisted).

### Persona 5 — Asmanex Twisthaler user
**Re-verify:** Medium inhaled note fires post-R66 F3?

### Persona 6 — CKD3 patient
**Verify H1 still deferred:** Plan introduction lies about modification?

### Persona 7 — GLP-1 (Ozempic) user (R40 Persona — now COVERED by R66 F4)
**Re-verify R66 F4:** Trace `getMedicationWarnings("Ozempic 0.5mg weekly")` end-to-end. Confirm GLP-1 warning fires in DietPlanDisplay.

### Persona 8 — Post-VSG 6 weeks
**Verify R65 H2 isPostBariatricCondition multilingual:** Does Hindi/Telugu/Kannada caregiver get the warning?

### Persona 9 — Sikh Ekadashi fasting
**Verify:** Still no religious calendar handling. Document as R67+ deferred.

### Persona 10 — Trans HRT
**Verify:** Gender field still binary in OnboardingFlow. Testosterone detector still doesn't exist.

### Persona 11 — Triple-combo (Atorvastatin + Telma + Wosulin)
**Verify warning stacking:** Should see 4+ warnings (statin × CoQ10, ACE/ARB × K+, insulin × hypo, possibly combined hypo). Are they prioritized by severity?

### Persona 12 — Hindi DIL sharing 7-day plan to WhatsApp
**Verify R65 M4:** Truncation marker localized?

## NEW Personas 13-18 for R41

### Persona 13 — Pregnant T2D patient on Forxiga (SGLT2) — CONTRAINDICATED
**Profile:** 31-year-old female, gestational diabetes started Forxiga 10mg before pregnancy confirmed. Now 8 weeks pregnant.

**Critical issue:** SGLT2 inhibitors are FDA Category C and contraindicated in pregnancy. Multiple cases of fetal/maternal harm reported (Toulis 2018, AJOG).

**Audit tasks:**
1. `isPregnantCondition("pregnancy")` → true
2. `hasSGLT2("Forxiga 10mg")` → true (R66 F4)
3. patientGuard SHOULD return a CRITICAL block: `PREGNANCY_WITH_SGLT2` archetype.
4. Currently, patientGuard ONLY has `PREGNANCY_WITH_INSULIN` and `PREGNANCY_WITH_DIABETIC` archetypes.
5. **R41 finding:** Missing PREGNANCY_WITH_SGLT2 archetype → patient gets standard pregnancy boost meal + SGLT2 warning fires but no BLOCK = no protocol stop.
6. **Recommendation:** Add new archetype to patientGuard with severity='critical', overrideAvailable=false, with message about discontinuing SGLT2 immediately + physician consult.

### Persona 14 — Pediatric (age 11) on Ozempic for obesity — OFF-LABEL
**Profile:** Age 11, BMI 32, on Wegovy 2.4mg weekly (recently expanded FDA approval for 12+ for obesity, off-label below 12).

**Critical issue:** Most GLP-1s are not approved <12 years.

**Audit tasks:**
1. patientGuard PEDIATRIC_FASTING blocks age <12 (critical severity, no override)
2. So Wegovy + age 11 patient gets blocked BEFORE GLP-1 warning fires
3. Verify the order of guards in evaluatePatientGuard — pediatric must be checked first
4. Also verify ADOLESCENT_SUPERVISION (age 12-16) + GLP-1 — does the override path correctly require physician supervision for both?

### Persona 15 — Patient on oral semaglutide (Rybelsus) requires empty stomach
**Profile:** 48-year-old male on Rybelsus 14mg daily, T2D.

**Critical issue:** Rybelsus must be taken with 4 oz water on empty stomach 30 min before any food/drink/medications. HFTR liquid breakfast at 9 AM would invalidate Rybelsus absorption (only 1-2% bioavailability normally; further reduced if taken with food).

**Audit tasks:**
1. `hasGLP1("Rybelsus 14mg")` → true
2. Does the GLP-1 warning mention the empty-stomach requirement specifically for Rybelsus (oral semaglutide)?
3. Current GLP-1 warning is generic for all GLP-1s. **R41 finding:** Need oral-specific subtype warning that mentions 30-min empty-stomach window.
4. **Recommendation:** Detect "Rybelsus" specifically and add additional warning about 30-min empty-stomach + delay HFTR liquid phase until 9:30 AM minimum.

### Persona 16 — Patient on Mounjaro (tirzepatide GIP/GLP-1) — different from pure GLP-1
**Profile:** 52-year-old female, BMI 38, on Mounjaro 7.5mg weekly.

**Critical issue:** Tirzepatide is dual GIP + GLP-1 agonist. Effects more potent than pure GLP-1 (15-22% weight loss vs 10-15%). Higher GI side effects (nausea, vomiting) in first 12 weeks.

**Audit tasks:**
1. `hasGLP1("Mounjaro 7.5mg")` → true (caught)
2. Does the warning mention tirzepatide-specific risks? Currently grouped with GLP-1s.
3. **R41 finding:** Mounjaro patients in first 4 weeks have 30-40% nausea rate. HFTR liquid phase may worsen. **Recommendation:** Add Mounjaro-specific subtype warning.

### Persona 17 — Patient on combination drug Glycomet-GP1 (metformin + glimepiride)
**Profile:** 60-year-old female, T2D, on Glycomet-GP1 (metformin 500mg + glimepiride 1mg) twice daily.

**Audit tasks:**
1. `hasMetformin("Glycomet-GP1")` → does this catch "glycomet" in regex?
2. `hasSulfonylurea("Glycomet-GP1")` → does this catch "glimepiride" via the regex? Let me check the actual regex...
3. The current hasSulfonylurea regex is: `/\b(glipizide|glimepiride|gliclazide|glibenclamide|glyburide|amaryl|diamicron|daonil|glynase|glyfix|glycomet[-\s]?g\b)/`
4. "Glycomet-GP1" has "Glycomet" followed by "-GP1" — does `glycomet[-\s]?g\b` match "Glycomet-GP1"? `\b` after `g` requires non-word-boundary. "G" is followed by "P" (word character) → `\b` fails. So `\bglycomet-g\b` would match only "glycomet-G " (with space after).
5. **R41 finding:** Combination drug names not catching. Verify "Glycomet-GP1" and "Glycomet-G1" and "Glycomet-G2" all detect both metformin AND sulfonylurea.

### Persona 18 — Patient on bromocriptine (Cycloset) for T2D
**Profile:** 55-year-old male, T2D for 12 years, on Cycloset 0.8mg morning + metformin 1g BD.

**Critical issue:** Bromocriptine is a dopamine agonist FDA-approved for T2D (Cycloset specifically). Causes orthostatic hypotension, nausea, fatigue. Combined with HFTR (which can cause orthostatic effects in first 2 weeks) = stacked risk.

**Audit tasks:**
1. Does any detector catch "bromocriptine" or "Cycloset"?
2. Currently NO. **R41 finding:** Missing detector + warning for orthostatic hypotension risk.

---

# PART 8 — Detailed Code Traces

## Trace 1: R66 F1 override persistence end-to-end
[As detailed in PART 3.1 R66 F1]

## Trace 2: R66 F2 hasInsulin edge cases
[As detailed in PART 3.1 R66 F2]

## Trace 3: GLP-1 warning rendering in DietPlanDisplay
```
Step 1: userData.medications = "Ozempic 0.5mg weekly"
Step 2: DietPlanDisplay → calls getMedicationWarnings(medications, conditions, healthMetrics)
Step 3: Iterates through all warning branches.
Step 4: hasGLP1(medications) → true (R66 F4)
Step 5: Reads localStorage 'zoro_language' → 'hi'
Step 6: glp1[lang='hi'] → Hindi warning object
Step 7: warnings.push({severity: 'high', title, body})
Step 8: getMedicationWarnings returns warnings array
Step 9: DietPlanDisplay iterates warnings, renders each in correct severity color
Step 10: Patient sees Hindi GLP-1 warning

REPORT: Trace each step. Is the warning visible? Color correct? Order correct?
```

## Trace 4: SGLT2 + pregnancy stacked guards
```
Input: { conditions: 'pregnancy', medications: 'Forxiga 10mg' }

Step 1: evaluatePatientGuard({...})
Step 2: isPregnantCondition('pregnancy') → true
Step 3: hasInsulin → false
Step 4: hasSGLT2 → true
Step 5: PREGNANCY_WITH_INSULIN check → false (no insulin)
Step 6: PREGNANCY_WITH_DIABETIC check → false (just "pregnancy" condition)
Step 7: No PREGNANCY_WITH_SGLT2 archetype exists
Step 8: Returns OK
Step 9: Plan generates with pregnancy boost meal
Step 10: getMedicationWarnings fires SGLT2 critical warning
Step 11: Patient sees the warning but no BLOCK

REPORT: This is a R41 gap. SGLT2 + pregnancy should BLOCK plan generation, not just warn.
```

## Trace 5-12: Various edge cases
[For each persona above, trace the code path and identify gaps]

---

# PART 9 — Drug Interaction Safety Matrix (35 combos)

[28 R40 combos + 7 new R41 combos]

| # | Combo | Expected | Severity |
|---|-------|----------|----------|
| 1-28 | (R40 cases) | | |
| 29 | `"Forxiga 10mg + Wosulin 30/70"` | SGLT2 critical DKA + Insulin hypo (both fire) | Critical + Critical |
| 30 | `"Ozempic + Telma 40mg"` | GLP-1 high + ACE/ARB K+ medium | High + Medium |
| 31 | `"Rybelsus 14mg"` | GLP-1 warning + oral-specific empty-stomach note | High |
| 32 | `"Mounjaro 7.5mg"` | GLP-1 warning + tirzepatide-specific GI risk note | High |
| 33 | `"Glycomet-GP1"` | Both metformin AND sulfonylurea fire | High + Low |
| 34 | `"Cycloset 0.8mg"` (bromocriptine) | NEW orthostatic hypotension warning | Medium |
| 35 | `"Symlin (pramlintide)"` | NEW amylin analog detector + warning | Medium |

---

# PART 10 — Combination Drug Matrix (NEW R41)

Drug stacking scenarios not yet tested:

| Combination | Stacked Risk | Current detection |
|-------------|--------------|-------------------|
| SGLT2 + Insulin | Euglycemic DKA + Hypoglycemia | Both fire (R66 F4 + R52) — verify |
| SGLT2 + ACE/ARB | DKA + Hyperkalemia | Verify both fire |
| SGLT2 + Sulfonylurea | DKA + Hypoglycemia | Verify both fire |
| GLP-1 + Insulin | Delayed gastric emptying + Hypoglycemia | Verify both fire |
| GLP-1 + SU | Delayed emptying + Hypoglycemia | Verify both fire |
| GLP-1 + SGLT2 | Both → severe weight loss + DKA + nausea triple hit | Both fire? |
| Statin + Steroid | CoQ10 depletion + muscle pain + hyperglycemia | Verify both fire |
| Methotrexate + NSAIDs | Hepatotoxicity ↑↑↑ | Verify combined warning fires |
| Lithium + ACE/ARB | Li toxicity (impaired clearance) | Verify Li warning mentions ACE/ARB risk |
| Warfarin + Statin (atorvastatin) | INR fluctuation | Verify warning |

For each row: trace getMedicationWarnings(medications), confirm both warnings appear, verify they're not collapsed/merged incorrectly.

---

# PART 11 — Pregnancy + New Drug Class Contraindications (NEW R41)

Matrix of pregnancy contraindications by drug class:

| Drug class | Pregnancy category | Current patientGuard |
|------------|-------------------|---------------------|
| Insulin | A/B (preferred) | PREGNANCY_WITH_INSULIN exists ✓ |
| Metformin | B (acceptable) | No specific archetype |
| Sulfonylureas | C (Glyburide may be OK) | No specific archetype |
| SGLT2 | C/X (contraindicated) | **MISSING archetype** |
| GLP-1 | C (discontinue 2 months pre-conception) | **MISSING archetype** |
| Statins | X (fetal harm) | **MISSING archetype** |
| ACE/ARB | D (fetal harm 2nd/3rd trimester) | **MISSING archetype** |
| Lithium | D (Ebstein's anomaly) | **MISSING archetype** |
| Methotrexate | X (severe teratogen) | **MISSING archetype** |
| Warfarin | X (fetal warfarin syndrome) | **MISSING archetype** |
| Beta-blockers | C/D (IUGR risk) | **MISSING archetype** |

**R41 task:** For each MISSING archetype, identify whether patientGuard should:
1. BLOCK plan generation with severity='critical', overrideAvailable=false
2. Or BLOCK with overrideAvailable=true (physician override possible)
3. Or just WARN via getMedicationWarnings (current behavior)

Priority: SGLT2 + pregnancy = highest (recent FDA black box). Statins + pregnancy = very high (Category X). Methotrexate + pregnancy = highest (Category X, fetal death).

---

# PART 12 — Multilingual Detection Matrix (verify R66 fills + find new gaps)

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
| isThyroidCondition | ??? | ??? | ??? | ??? — VERIFY |
| isObesityCondition | ??? | ??? | ??? | ??? — VERIFY |
| isKidneyCondition | ??? | ??? | ??? | ??? — VERIFY |
| isInsulinResistanceCondition | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| isHyperlipidemiaCondition | ??? | ??? | ??? | ??? — VERIFY |
| hasInsulin | ✓ | ✓ R65/R66 F2 | ✓ R65/R66 F2 | ✓ R65/R66 F2 |
| hasSulfonylurea | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| hasMetformin | ✓ | ✓ R65 | ✓ R65 | ✓ R65 |
| hasWarfarin | ✓ | ✓ R65 (partial) | ✓ R65 (partial) | ✓ R65 (partial) |
| hasStatin | ✓ | ✓ R65 (partial) | ✓ R65 (partial) | ✓ R65 (partial) |
| hasACEorARB | ✓ | ✓ R65 (partial) | ✓ R65 (partial) | ✓ R65 (partial) |
| hasBetaBlocker | ✓ | ✓ R65 (partial) | ✓ R65 (partial) | ✓ R65 (partial) |
| hasNSAIDs | ✓ | ✓ R65 (partial) | ✓ R65 (partial) | ✓ R65 (partial) |
| hasLithium | ✓ | ✓ R65 (partial) | ✓ R65 (partial) | ✓ R65 (partial) |
| hasMethotrexate | ✓ | ✓ R65 (partial) | ✓ R65 (partial) | ✓ R65 (partial) |
| hasSteroidRegimen | ✓ | ✓ R66 F3 | ✓ R66 F3 | ✓ R66 F3 |
| hasInhaledSteroidOnly | ✓ | ??? | ??? | ??? — VERIFY |
| hasGLP1 | ✓ R66 | ✓ R66 | ✓ R66 | ✓ R66 |
| hasSGLT2 | ✓ R66 | ✓ R66 | ✓ R66 | ✓ R66 |
| hasDPP4 | DOESN'T EXIST — gap | — | — | — |
| hasBromocriptine | DOESN'T EXIST — gap | — | — | — |
| hasLevodopa | DOESN'T EXIST — gap (R40) | — | — | — |
| hasCyclosporine | DOESN'T EXIST — gap (R40) | — | — | — |

**AUDIT TASK 12.1:** Fill every `???`. Each blank = patient-safety gap.
**AUDIT TASK 12.2:** Each "DOESN'T EXIST" = drug class gap.

---

# PART 13 — Recipe Library Completeness Audit

40 / 180 recipes (22%).

For each diet type × cuisine × meal slot, count recipes:

| Diet | South_Indian | Maharashtrian | Bengali | Punjabi | Gujarati | Hyderabadi | Ayurvedic | Mix |
|------|--------------|---------------|---------|---------|----------|-----------|-----------|-----|
| Vegetarian breakfast | ? | ? | ? | ? | ? | ? | ? | ? |
| Vegetarian lunch | ? | ? | ? | ? | ? | ? | ? | ? |
| Vegetarian dinner | ? | ? | ? | ? | ? | ? | ? | ? |
| Vegetarian snack | ? | ? | ? | ? | ? | ? | ? | ? |
| Non-veg breakfast | ? | ? | ? | ? | ? | ? | ? | ? |
| (5 phases × 4 meal slots × 6 diet types × 8 cuisines = 960 cells) | | | | | | | | |

**R41 task:** Fill the matrix. Identify the gaps. Prioritize Day-N rotation needs (7 recipes per slot minimum).

---

# PART 14 — Lesson Library Completeness Audit

[Same as R40 PART 13 — Days 21-30 plateau still M3 deferred, Day 91+ DIADEM still M4 deferred]

---

# PART 15 — Sub-Audits

## 15.1 Performance audit (LIGHTHOUSE — never run formally)

**R41 ASK Lighthouse:**
```bash
cd C:\Users\Drsri\Desktop\zoro-app
npm run build
npx serve dist
# Open Chrome DevTools → Lighthouse → Mobile + 3G/Slow 4G → Generate report
```

Report:
- Performance score
- LCP (target < 2.5s)
- CLS (target < 0.1)
- TBT (target < 200ms)
- INP (target < 200ms)
- Accessibility score (target ≥ 95)
- Best Practices score
- SEO score

## 15.2 Security audit
- CSP in index.html (R65 M1) ✓
- Tighten `'unsafe-inline'` and `'unsafe-eval'`
- Add Referrer-Policy meta tag
- localStorage key bypass risk (PEDIATRIC_FASTING override potential)

## 15.3 Accessibility audit (WCAG 2.1 AA)
- All criteria from R40 PART 14.3
- New: skip-link 4-lang localization ✓ (R66 F5)

## 15.4 PWA audit
- manifest.webmanifest fields
- sw.js v2 + 3-tier offline (R62 + R63)
- Test offline mode

## 15.5 Deployment audit
- .env.example complete (R64 L7 + R65 fix) ✓
- PDF placement (Sir still needs to drop heal-from-the-root.pdf)
- PWA cache version

---

# PART 16 — Behavioral Psychology Coverage

[Same as R40 PART 15 + Loss Aversion check + R41 new Cialdini gap-finding]

---

# PART 17 — Findings Format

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

# PART 18 — Final Instructions

1. **Read actual code.** No guessing.
2. **No false positives.** Verify context.
3. **Patient safety > code cleanliness.**
4. **Anti-flattery.** No "impressive work."
5. **Deferred is not an excuse.** False confidence is the worst class of bug.
6. **Integration ≠ Existence.** Verify readers exist + actually change behavior.
7. **Walk through 18 personas.** Each will reveal new bugs.
8. **Run 26 grep tasks.** Report every match.
9. **Fill multilingual matrix.** Each blank is a gap.
10. **Run Lighthouse.** Get real performance numbers — first time formally.
11. **Final question:** TOP 5 highest-leverage fixes to push 191 → 195/200 (world-class threshold).

## R41 specific must-finds
- SGLT2 + pregnancy = contraindicated, no current block (Persona 13)
- Pediatric + GLP-1 = age <12 issue (Persona 14)
- Rybelsus oral semaglutide empty-stomach requirement (Persona 15)
- Mounjaro tirzepatide-specific risks (Persona 16)
- Combination drug regex failures (Glycomet-GP1, Persona 17)
- Bromocriptine detector missing (Persona 18)

---

*Round 41 audits post-R66 state (2026-05-27). Score trajectory: 180 audited (R40) → 191 projected (R66) → R41 target 195/200. R40 found 5 findings. R66 closed all 5. R41 must find what R40 didn't think to ask. Pattern locked 40×. Don't break the streak. World-class threshold is 4 points away.*
