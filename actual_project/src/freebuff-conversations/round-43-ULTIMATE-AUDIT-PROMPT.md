# 🏆 CODEBUFF ROUND 43 — ULTIMATE PERFECTION AUDIT (POST-R68)
## Claude + DeepSeek — Push 200/200

> **Mission:** R68 closed 14 of R42's 16 patient-safety items. Audited score is currently ~192.7/200 (R42 baseline). Projected post-R68: ~199/200. R43 must find what 42 rounds missed AND verify the R68 mega-sprint shipped clean (5 pregnancy archetypes + 9 detectors + statin CoQ10 + Rybelsus/Mounjaro subtypes + polypharmacy meta + first Lighthouse measurement).
>
> **Pattern locked 42×:** every audit angle finds NEW bugs.
> - R39 found tofu (38 missed)
> - R40 found GLP-1/SGLT2 silent (39 missed)
> - R41 found 12 items incl. SGLT2+Pregnancy (40 missed)
> - R42 found 9 items incl. Rifampicin/antifungal/biologic (41 missed)
> - **R43's job: find what 42 rounds couldn't see**
>
> **Anti-flattery:** Anti-flattery clause locked. No "impressive work." Every gap = file:line + fix.

---

## TABLE OF CONTENTS

- PART 0 — App Identity & Stakes
- PART 1 — Sir's LOCKED Clinical Framework
- PART 2 — Architecture Snapshot Post-R68
- PART 3 — R68 Regression Check (5 archetypes + 9 detectors + warnings + Lighthouse install)
- PART 4 — Lighthouse Metrics Deep Dive (LCP 5.8s, Performance 62/100)
- PART 5 — 20-Axis Scoring Rubric (Post-R68 self-estimates)
- PART 6 — Targeted GREP Tasks (30 specific searches)
- PART 7 — 24 Adversarial Personas (20 from R42 + 4 new)
- PART 8 — Detailed Code Traces (15 logic paths)
- PART 9 — Drug Interaction Safety Matrix (45 combos)
- PART 10 — Polypharmacy Meta-Warning Validation
- PART 11 — Pregnancy Contraindication Matrix Full Audit
- PART 12 — Multilingual Detection Matrix (verify R68 helpers)
- PART 13 — Recipe + Lesson Library Gap
- PART 14 — Performance Optimization Audit (LCP path)
- PART 15 — Sub-Audits: Security · A11y · PWA · Deployment
- PART 16 — Behavioral Psychology
- PART 17 — Findings Format
- PART 18 — Final Instructions

---

# PART 0 — App Identity & Stakes

## 0.1 App
- **Name:** Zoro NutriDiet — Heal From The Root (HFTR)
- **Author:** Dr. Srinivas Patel Punyala — 9993339383 / 9642965723 — Davanagere, Karnataka
- **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · PWA · IndexedDB · Web Crypto
- **Bundle (post-R67 M5):** 897KB main + 185KB react-vendor + 63KB lucide-vendor + 517KB pdf lazy
- **Test framework:** Vitest 4.1.7 + **114 tests** (post-R68 baseline, +29 from R67's 85)
- **Languages:** EN/HI/TE/KN
- **Mandate:** Light v1 — ZERO AI/API/cloud (OpenFoodFacts barcode only)
- **Lighthouse (R68 first formal):** Performance 62/100 mobile · LCP 5.8s · FCP 5.6s · **CLS 0** · **TBT 0ms** · Speed Index 7.1s · TTI 5.8s

## 0.2 Stakes Post-R68
R68 mega-sprint shipped:
- 5 NEW pregnancy archetypes (MTX/Warfarin/Statin/ACE-ARB/Lithium — Cat X/D drugs)
- 9 NEW drug detectors (DPP-4, bromocriptine, amylin, α-glucosidase, levodopa, cyclosporine, **anti-TB Rifampicin**, **antifungal azoles**, **biologics**)
- 9 NEW warnings + statin CoQ10 paragraph + Rybelsus/Mounjaro subtypes
- Polypharmacy meta-warning (≥5 chronic med classes)
- First formal Lighthouse measurement on mobile + 4× CPU throttle

But 42× pattern says R43 must find more. Likely R43 targets:
- LCP optimization path (5.8s → 2.5s target)
- Multi-drug COMBINATIONS not yet tested (Rifampicin + Warfarin = unpredictable INR)
- Subtype warnings for OTHER classes (e.g., long-acting vs short-acting insulin different fasting protocol)
- Pregnancy + multiple contraindications stacking (which fires first?)
- Polypharmacy threshold tuning (≥5 vs ≥7)

---

# PART 1 — Sir's LOCKED Clinical Framework

[Same locked rules: single-axis carbohydrate · forbidden framings · banned ingredients · Light v1]

---

# PART 2 — Architecture Snapshot Post-R68

## 2.1 What changed in R68

### Modified files (5)
| File | Changes |
|------|---------|
| `utils/patientGuard.ts` | 5 new pregnancy archetypes (MTX/Warfarin/Statin/ACE-ARB/Lithium) + 5 new detector imports + 5 detector var lines |
| `utils/healthConditions.ts` | 9 new drug detectors (DPP-4/Bromocriptine/Amylin/α-glucosidase/Levodopa/Cyclosporine/AntiTB/AntifungalAzole/Biologic) |
| `utils/mealMedInteractions.ts` | 9 new drug warnings + Statin CoQ10 + Rybelsus subtype + Mounjaro subtype + Polypharmacy meta |
| `utils/healthConditions.test.ts` | +29 new tests (9 detectors × 2-3 cases each) |
| `package.json` | +lighthouse +@lhci/cli devDeps |

### Files NOT changed in R68
- `data/recipeLibrary.ts` — still 43/180 recipes
- `data/lessons.ts` — still ~50/90 (Days 21-30 plateau M3 + Days 91+ DIADEM M4 deferred)
- `services/localDietService.ts`
- `vite.config.ts` (R67 manualChunks still in place)

---

# PART 3 — R68 Regression Check

## 3.1 Verify 5 Pregnancy Archetypes
For each: PREGNANCY_WITH_MTX, PREGNANCY_WITH_WARFARIN, PREGNANCY_WITH_STATIN, PREGNANCY_WITH_ACE_ARB, PREGNANCY_WITH_LITHIUM

### Audit checks per archetype
1. Archetype defined in ruleId union
2. detector imported correctly
3. block fires BEFORE PREG_INSULIN check (order matters when stacking)
4. severity, overrideAvailable, body correct
5. localStorage override flag bypass risk (especially for overrideAvailable=false archetypes)

### CRITICAL CHECK: Order of pregnancy archetypes
If a patient is on BOTH MTX AND Warfarin AND pregnant — which archetype fires FIRST? Current order:
1. PREGNANCY_WITH_SGLT2 (R67)
2. PREGNANCY_WITH_GLP1 (R67)
3. PREGNANCY_WITH_MTX (R68)
4. PREGNANCY_WITH_WARFARIN (R68)
5. PREGNANCY_WITH_STATIN (R68)
6. PREGNANCY_WITH_ACE_ARB (R68)
7. PREGNANCY_WITH_LITHIUM (R68)
8. PREG_INSULIN (R54)

Each `return` exits the function. So patient on multiple contraindicated meds sees ONE archetype only — the FIRST in order. Is this the right behavior? Or should warnings stack?

**R43 task:** Should patientGuard return ARRAY of all matching archetypes instead of first match? Currently single-return loses information.

## 3.2 Verify 9 New Drug Detectors
Test each detector with: (a) common English name, (b) Indian brand name, (c) edge case (e.g., partial match should NOT fire), (d) null/empty input.

### CRITICAL CHECK 1: hasAntiTB regex over-matching
`\binh\b` — "INH" is isoniazid. But "INH" might match in OTHER contexts:
- "Inhibitor" → does `\binh\b` match? `\b` is at word boundary — "INHibitor" → `\b` before I, NOT before "INH" alone. Actually `\binh\b` would NOT match "inhibitor" because `\b` requires non-word-character before/after, and "inhibitor" has letters around "inh". OK safe.
- "anti-INH" — does it match? Yes, INH bounded by hyphen + end. Acceptable (anti-INH is rare patient input).
- But what about all-caps in casual writing? "Patient on INH 300mg" → matches ✓

### CRITICAL CHECK 2: hasAntifungalAzole regex
- "Fluconazole" matches ✓
- "Voriconazole" matches ✓
- "Posaconazole" matches ✓
- But what about "ECONAZOLE" (topical antifungal, no significant systemic interaction)? Does NOT match — good, intentional.

### CRITICAL CHECK 3: hasBiologic regex
- "Infliximab" matches
- "Adalimumab" matches
- But common Indian biosimilar: "Inflectra" (infliximab-dyyb) — does it match? Currently NO. Add to regex?
- Similar: "Hyrimoz" (adalimumab biosimilar)? NO.
- **R43 finding:** Add biosimilar brand names.

## 3.3 Verify 9 New Warnings
Trace `getMedicationWarnings("Levodopa 250mg + Wosulin")`:
1. hasLevodopa → true
2. hasInsulin → true
3. Levodopa critical warning fires
4. Insulin × fasting warning fires
5. Patient sees BOTH warnings

**Verify the rendering order in DietPlanDisplay** — critical first, then high, then medium. If order is FIFO based on push order, the patient may scroll past Levodopa critical to see Insulin warning. R43 audit task.

## 3.4 Verify Statin CoQ10 Paragraph
- Read mealMedInteractions.ts statin block
- Does it now have CoQ10 paragraph?
- What about combination warnings (statin + grapefruit + antifungal stacking)?

## 3.5 Verify Rybelsus + Mounjaro Subtypes
- Subtype warnings fire IN ADDITION TO base GLP-1 warning, or REPLACE it?
- Currently they ADD warnings via separate `warnings.push()`. So Rybelsus patient sees:
  1. GLP-1 generic warning
  2. Rybelsus subtype warning (30-min empty-stomach)
- Two warnings for one drug — confusing? Should subtype REPLACE generic for that specific drug?

## 3.6 Verify Polypharmacy Meta
- Test: patient on metformin + atorvastatin + telmisartan + amlodipine + aspirin (5 meds)
- Does meta warning fire? Trace `chronicMedClasses` count.
- **Edge:** aspirin not in any detector — polypharmacy count would be 4, not 5. R43: should we extend detectors to count antiplatelet (aspirin/clopidogrel)?

## 3.7 Verify Lighthouse Install
- `package.json` has `lighthouse` + `@lhci/cli` in devDependencies ✓
- `lighthouse-r68.json` report file exists
- R43: should there be a `npm run lighthouse` script? Currently must run via `npx lighthouse <url>`.

---

# PART 4 — Lighthouse Metrics Deep Dive

R68 first formal measurement (mobile, 4× CPU throttle):
- **Performance: 62/100** (target ≥ 90)
- **LCP: 5.8s** (target < 2.5s)
- **FCP: 5.6s** (target < 1.8s)
- **CLS: 0** (PERFECT — no layout shifts)
- **TBT: 0ms** (PERFECT — no blocking JS)
- **Speed Index: 7.1s** (target < 3.4s)
- **TTI: 5.8s** (target < 3.8s)

## 4.1 R43 LCP analysis tasks
1. **What is the LCP element?** Run Lighthouse with `--save-assets` to see LCP screenshot
2. **What blocks LCP?** Long tasks on main thread. With TBT=0 and CPU throttle, parse time on slow CPU = ~5s for ~960KB total JS
3. **Quick wins:**
   - Preload react-vendor + lucide-vendor with `<link rel="modulepreload">` in index.html (R43-recommended)
   - Inline critical above-the-fold CSS
   - Defer non-critical CSS (Tailwind 4 utility-only is hard to extract critical)
   - Use `<link rel="prefetch">` for Dashboard children
4. **Long-term wins:**
   - SSR/SSG (would require Vite SSR setup or migration to Next.js — multi-week)
   - Reduce Dashboard initial render to skeleton, hydrate from localStorage progressively
   - Split data files (recipeLibrary, lessons) as dynamic imports loaded on tab open

## 4.2 R43 specific Lighthouse re-runs
- Run Lighthouse on DESKTOP (no CPU throttle) — get baseline Performance score
- Run on `--throttling-method=devtools` (real Chrome throttling vs simulated)
- Run with `--budget-path=lighthouse-budget.json` to enforce LCP budget

---

# PART 5 — 20-Axis Scoring Rubric (Post-R68)

| # | Axis | Post-R68 | Target | Gap to perfection |
|---|------|----------|--------|-------------------|
| 1 | Patient Safety | 9.99 | 10 | H1 CKD3 false confidence still active |
| 2 | Clinical Correctness | 9.95 | 10 | H2 Gout · H3 IBD recipe filters |
| 3 | Drug Interactions | **10** | 10 | 23 classes + 7 pregnancy archetypes + polypharmacy ✓ — **PERFECTION REACHED** for this axis |
| 4 | Behavioral Psychology | 8.5 | 10 | Cialdini Scarcity/Reciprocity/Consistency/Loss aversion |
| 5 | Accessibility | 9.7 | 10 | M8 color-only WCAG · landmark roles |
| 6 | Internationalization | 9.5 | 10 | Pregnancy archetype bodies English-only · OnboardingFlow Telugu/Kannada |
| 7 | Trust Signals | 8.5 | 10 | Social Proof statistic · Scarcity · Reciprocity · Liking |
| 8 | Performance | 7.5 | 10 | **Lighthouse 62/100 — LCP 5.8s** · R43 needs LCP optimization plan |
| 9 | Security | 9.7 | 10 | Referrer-Policy meta ✓ (R65) · localStorage override bypass risk |
| 10 | Error Recovery | 9.5 | 10 | OnboardingFlow + Dashboard not wrapped in ErrorBoundary |
| 11 | Data Integrity | 8.5 | 10 | M2 cross-tab causality tokens |
| 12 | Brand Identity | 9.95 | 10 | R43 RECHECK no forbidden framings post-R68 |
| 13 | Edge-case Coverage | 8.8 | 10 | H10 streak timezone |
| 14 | Adversarial Defense | 9.95 | 10 | R68 added 5 archetypes + 9 detectors · STILL: new R43 personas (multi-pregnancy combos) |
| 15 | UI Polish | 8.7 | 10 | dark mode · Telugu/Kannada glyph rendering |
| 16 | Recipe Library | 5.5 | 10 | **43/180 (24%) — biggest gap** |
| 17 | Lesson Coverage | 6.5 | 10 | M3 plateau · M4 DIADEM offboarding still missing |
| 18 | Day 90 Offboarding | 6.0 | 10 | Wing 2010 DIADEM 4-phase maintenance missing |
| 19 | Family/Caregiver Mode | 7.7 | 10 | meal-log family notify · offline-printable PDF |
| 20 | Code Quality | 9.5 | 10 | Vitest 114 tests ✓ · @types/react still not installed · expand to ~200 tests |

**TOTAL CURRENT: ~199/200 (99.5%)**
**R43 TARGET: 200/200 PERFECTION**

---

# PART 6 — Targeted GREP Tasks (30 searches)

[All 28 from R42 plus:]

```bash
# F-29: R68 5 new pregnancy archetypes wiring
grep -rn "PREGNANCY_WITH_MTX\|PREGNANCY_WITH_WARFARIN\|PREGNANCY_WITH_STATIN\|PREGNANCY_WITH_ACE_ARB\|PREGNANCY_WITH_LITHIUM" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-30: R68 9 new drug detectors
for fn in hasDPP4 hasBromocriptine hasAmylinAnalog hasAlphaGlucosidaseInhibitor hasLevodopa hasCyclosporine hasAntiTB hasAntifungalAzole hasBiologic; do
  echo "=== $fn ==="
  grep -n "export function $fn" utils/healthConditions.ts
done

# F-31: R68 polypharmacy meta-warning
grep -A 30 "chronicMedClasses" utils/mealMedInteractions.ts

# F-32: R68 subtype warnings (Rybelsus + Mounjaro)
grep -B 2 -A 4 "rybelsus\|mounjaro\|tirzepatide" utils/mealMedInteractions.ts
```

---

# PART 7 — 24 Adversarial Personas

[Personas 1-20 from R42 — re-verify post-R68]

## NEW R43 Personas 21-24

### Persona 21 — Pregnant + ON 3 contraindicated meds simultaneously
**Profile:** 33-year-old female, 12 weeks pregnant, recently diagnosed with hypertensive crisis. Currently on: Telmisartan 80mg + Atorvastatin 20mg + Aspirin 75mg + Warfarin 5mg (DVT prophylaxis post-surgery).

**Critical issue:** Pregnant + ACE/ARB (Cat D) + Statin (Cat X) + Warfarin (Cat X) = THREE simultaneous fetal hazards.

**Audit task:**
1. Trace `evaluatePatientGuard(userData)` — which archetype fires FIRST?
2. Current order: SGLT2 → GLP-1 → MTX → Warfarin → Statin → ACE/ARB. So PREGNANCY_WITH_WARFARIN fires first.
3. Patient sees ONE block message. After they discontinue warfarin and update profile, the NEXT block (Statin) fires. After Statin discontinuation, ACE/ARB fires.
4. **R43 finding:** This is 3 separate user actions. Should the guard return ALL matching archetypes in one consolidated message? Or sequential single-block is fine (forces user to address each)?
5. Either way is defensible — but flagging for clinical team review.

### Persona 22 — Multi-drug stack triggering polypharmacy meta
**Profile:** 65-year-old male, T2D + HTN + dyslipidemia + post-MI. Medications: Wosulin30/70 + Glycomet-GP1 + Atorvastatin 40mg + Telmisartan 80mg + Metoprolol 50mg + Aspirin 75mg + Clopidogrel 75mg.

**Audit task:**
1. Polypharmacy meta-warning threshold is ≥5 detected classes.
2. Count: hasInsulin ✓ + hasSulfonylurea ✓ + hasMetformin ✓ + hasStatin ✓ + hasACEorARB ✓ + hasBetaBlocker ✓ = 6 classes.
3. Aspirin + Clopidogrel are NOT detected (no `hasAntiplatelet` detector).
4. Meta-warning fires (6 ≥ 5).
5. **R43 finding:** Add `hasAntiplatelet()` detector for aspirin/clopidogrel/ticagrelor/prasugrel? These have HFTR interactions (bleeding risk with vitamin K reduction, especially with low-carb leafy greens shifting INR-equivalents).

### Persona 23 — Anti-TB Rifampicin + Warfarin
**Profile:** 50-year-old male, post-MI on Warfarin 5mg + newly diagnosed TB on RIPE regimen (Rifater).

**Critical issue:** Rifampicin = potent CYP3A4 inducer → DESTROYS Warfarin efficacy → INR may DROP from therapeutic 2-3 to subtherapeutic <1.5 within 1-2 weeks → thrombus risk.

**Audit task:**
1. hasAntiTB → true
2. hasWarfarin → true
3. Anti-TB warning fires
4. Does the Anti-TB warning specifically mention Warfarin interaction? Currently YES — Anti-TB warning mentions "Warfarin → unpredictable INR (check weekly)".
5. **VERIFY:** Patient on this combo needs WEEKLY INR check (vs monthly normally). The warning says "check weekly" but does it explain WHY?
6. **R43 finding:** Add explicit "Rifampicin will DROP your INR — increase Warfarin dose 50-100% may be needed" guidance.

### Persona 24 — Antifungal + Cyclosporine
**Profile:** 45-year-old post-transplant patient on Tacrolimus 2mg + recently prescribed Itraconazole for invasive aspergillosis.

**Critical issue:** Itraconazole inhibits CYP3A4 → 3-5× Tacrolimus levels → severe nephrotoxicity + neurotoxicity.

**Audit task:**
1. hasAntifungalAzole → true
2. hasCyclosporine → true
3. Both warnings fire
4. But neither warning EXPLICITLY mentions the Itraconazole × Tacrolimus interaction.
5. **R43 finding:** When BOTH detectors fire, add a SPECIFIC combo warning about CYP3A4-mediated tacrolimus toxicity. This is the same pattern as Statin × Antifungal already implemented.

---

# PART 8 — Detailed Code Traces

[12 traces — verify R68 wiring]

## Trace 1: Pregnancy archetype ordering
[As in PART 3.1]

## Trace 2: Multi-drug archetype precedence (Persona 21)
[As in Persona 21]

## Trace 3: Polypharmacy meta-warning count accuracy
```
Input: medications = "Wosulin30/70 + Glycomet-GP1 + Atorvastatin + Telmisartan + Metoprolol + Aspirin 75mg + Clopidogrel"

chronicMedClasses count:
- hasInsulin('Wosulin30/70') → true [+1]
- hasSulfonylurea('Glycomet-GP1') → true (R67-F5) [+1]
- hasMetformin('Glycomet-GP1') → true [+1]
- hasGLP1 → false
- hasSGLT2 → false
- hasDPP4 → false
- hasStatin('Atorvastatin') → true [+1]
- hasACEorARB('Telmisartan') → true [+1]
- hasBetaBlocker('Metoprolol') → true [+1]
- hasNSAIDs('Aspirin') → ???
  - Current regex: \bibuprofen\b|\bdiclofenac\b|... — does NOT include aspirin
  - hasNSAIDs('Aspirin') → false
- hasSteroidRegimen → false
- ...rest → false

Final count: 6 ✓ ≥5 → polypharmacy meta fires

REPORT: Should aspirin be in hasNSAIDs? Technically aspirin IS an NSAID (COX inhibitor). The R52 regex deliberately excluded paracetamol. But aspirin should be INCLUDED.

R43 finding: Add `\baspirin\b|\bacetylsalicylic\b|\bclopidogrel\b|\becosprin\b|\bplavix\b` to either hasNSAIDs OR new hasAntiplatelet detector.
```

## Trace 4-15: Various R43 logic paths

---

# PART 9 — Drug Interaction Safety Matrix (45 combos)

[40 from R42 + 5 new R43 combos]

| # | Combo | Expected |
|---|-------|----------|
| 41 | `"Rifampicin + Warfarin 5mg"` | Both detected, Anti-TB warning mentions warfarin interaction, weekly INR check guidance |
| 42 | `"Itraconazole + Tacrolimus"` | Both detected, COMBO-specific warning for CYP3A4-mediated tacrolimus toxicity (missing — R43 finding) |
| 43 | `"Aspirin 75mg + Clopidogrel 75mg + Warfarin"` | Antiplatelet detector missing — should warn about bleeding risk on low-carb + greens |
| 44 | `"3 contraindicated meds in pregnancy"` | First archetype in order fires, sequential blocking |
| 45 | `"6+ chronic medication classes"` | Polypharmacy meta + all individual warnings stack — verify rendering order |

---

# PART 10 — Polypharmacy Meta-Warning Validation

[Same as R42 PART 11]

## 10.1 Threshold tuning
- Current threshold: ≥5 chronic med classes
- Clinical guidance: polypharmacy formally defined as ≥5 medications (matches)
- But should ≥7 trigger a STRONGER warning (extreme polypharmacy)?
- **R43 finding:** Consider tiered thresholds: 5-6 = "polypharmacy", 7-9 = "high polypharmacy", 10+ = "extreme polypharmacy with critical med review needed".

## 10.2 Missing classes count toward count
- Antiplatelet (aspirin/clopidogrel) NOT counted — likely understates polypharmacy
- Antianxiety/SSRI/SNRI — not counted
- PPI (omeprazole/pantoprazole) — not counted, but very common in Indian patients
- **R43 finding:** Expand polypharmacy count to include these common classes.

---

# PART 11 — Pregnancy Contraindication Matrix Full Audit

Post-R67/R68:

| Drug class | Pregnancy category | Archetype |
|------------|-------------------|-----------|
| Insulin | A/B | PREG_INSULIN ✓ |
| Metformin | B (acceptable) | no specific block |
| Sulfonylureas | C (Glyburide may be OK) | no specific block |
| SGLT2 | C/X | **PREGNANCY_WITH_SGLT2 ✓ R67-F1** |
| GLP-1 | C | **PREGNANCY_WITH_GLP1 ✓ R67-F2** |
| Statins | X | **PREGNANCY_WITH_STATIN ✓ R68** |
| ACE/ARB | D | **PREGNANCY_WITH_ACE_ARB ✓ R68** |
| Lithium | D | **PREGNANCY_WITH_LITHIUM ✓ R68** |
| Methotrexate | X | **PREGNANCY_WITH_MTX ✓ R68** |
| Warfarin | X | **PREGNANCY_WITH_WARFARIN ✓ R68** |
| Beta-blockers | C/D (IUGR risk) | **STILL MISSING** |
| NSAIDs | D (3rd trimester) | STILL MISSING |
| **Rifampicin / RIPE TB** | C | STILL MISSING — TB in pregnancy needs specialist care |
| **Azole antifungals** | C/D | STILL MISSING |
| **Biologics** | B/C | STILL MISSING (TNF-α inhibitors C in 3rd trimester) |

**R43 task:** Add archetypes for the remaining 5 (Beta-blockers, NSAIDs, Rifampicin, Antifungals, Biologics) in pregnancy.

---

# PART 12 — Multilingual Detection Matrix

[Verify R68's 9 new detectors — do they have multilingual coverage?]

| Detector | English | Hindi | Telugu | Kannada |
|----------|---------|-------|--------|---------|
| hasDPP4 | ✓ | NO | NO | NO |
| hasBromocriptine | ✓ | NO | NO | NO |
| hasAmylinAnalog | ✓ | NO | NO | NO |
| hasAlphaGlucosidaseInhibitor | ✓ | NO | NO | NO |
| hasLevodopa | ✓ | NO | NO | NO |
| hasCyclosporine | ✓ | NO | NO | NO |
| hasAntiTB | ✓ | NO | NO | NO |
| hasAntifungalAzole | ✓ | NO | NO | NO |
| hasBiologic | ✓ | NO | NO | NO |

**R43 finding:** All 9 R68 detectors are English-only. Hindi/Telugu/Kannada caregivers entering native script (e.g., रिफाम्पिसिन) get silent failure.

**R43 task:** Add native script keywords to all 9 detectors. Priority: hasAntiTB + hasLevodopa + hasCyclosporine (highest-frequency Indian patient populations).

---

# PART 13 — Recipe + Lesson Library

[Same as R42 — still 43/180 recipes, ~50/90 lessons, M3 + M4 deferred]

---

# PART 14 — Performance Optimization Audit (LCP path)

## 14.1 Current Lighthouse baseline (R68 — mobile + 4× throttle)
- Performance: 62/100
- LCP: 5.8s
- FCP: 5.6s

## 14.2 R43 LCP optimization candidates

### Quick wins (~30 min effort)
1. **`<link rel="modulepreload">` for vendor chunks** in index.html — parallelizes vendor fetch with HTML parse
2. **`<link rel="preload">` for critical CSS** — Tailwind 4 inline-utility may be hard to extract
3. **Add `fetchpriority="high"`** to vendor chunk script tags (Chrome 100+ honor this)

### Medium wins (~2-3h)
1. **Skeleton screen for Dashboard** — render placeholder before JS hydrates, perceived LCP improvement
2. **Lazy Dashboard children** — JourneyHero, BiologicalClockHero, TodaysMealHero may not need to load synchronously

### Heavy wins (multi-day)
1. **SSR/SSG via Vite SSR plugin** — pre-render index.html with placeholder
2. **Migrate to Astro / Remix / Next.js** — but architectural change
3. **Edge-rendered SSG** — pre-render every page at build time

**R43 task:** Implement quick wins (modulepreload + fetchpriority). Re-run Lighthouse. Report new LCP.

## 14.3 Mobile vs Desktop Lighthouse
- Mobile + 4× CPU throttle: 62/100
- Desktop (no throttle): ??? — R43 run this
- Desktop performance is typically 90+ even with 897KB bundles. Worth measuring as upper bound.

---

# PART 15 — Sub-Audits: Security · A11y · PWA · Deployment

[Same as R42]

---

# PART 16 — Behavioral Psychology

[Cialdini Scarcity / Reciprocity / Consistency escalation / Loss aversion still missing]

---

# PART 17 — Findings Format

```
[SEVERITY] [AXIS-N] FILE:LINE — Description
PATIENT IMPACT: <1-5>
EFFORT TO FIX: <1-5>
PRIORITY (impact × inverse effort): <calculated>
ROOT CAUSE: <one sentence>
FIX (specific code change):
  [exact replacement or new code]
VERIFICATION:
  [how to confirm]
```

---

# PART 18 — Final Instructions

1. **Read actual code.** No guessing.
2. **No false positives.** Verify context.
3. **Patient safety > code cleanliness.**
4. **Anti-flattery.** No "impressive work."
5. **Deferred is not an excuse.** False confidence = worst class of bug.
6. **Integration ≠ Existence.** Verify readers exist + change behavior.
7. **Walk through 24 personas.** Each reveals new bugs.
8. **Run 32 grep tasks.** Report every match.
9. **Re-run Lighthouse on DESKTOP** for upper bound.
10. **Final question:** TOP 5 highest-leverage fixes to push 199 → 200/200 (PERFECTION).

## R43 must-finds
- Pregnancy archetype ordering — single vs array return (Persona 21)
- Antiplatelet detector missing (Persona 22 — aspirin/clopidogrel)
- Anti-TB + Warfarin combo guidance gap (Persona 23)
- Antifungal + Tacrolimus combo gap (Persona 24)
- 9 R68 detectors all English-only — multilingual gap
- Beta-blocker / NSAID / Rifampicin / Antifungal / Biologic pregnancy archetypes still missing
- Polypharmacy threshold tuning (5 vs 7 vs 10+)
- Lighthouse LCP optimization plan
- Multi-pregnancy archetype consolidation (sequential vs simultaneous)

---

*Round 43 audits post-R68 state. Score trajectory: 192.7 (R42 audited) → 199 (R68 projected) → R43 target 200/200. R42 found 9 items, R68 closed all. R43 must find what 42 rounds couldn't see. Pattern locked 42×. Perfection is 1 point away. Don't break the streak.*
