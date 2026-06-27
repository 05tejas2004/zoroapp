# 🏆 CODEBUFF ROUND 42 — ULTIMATE PERFECTION AUDIT (POST-R67)
## Claude + DeepSeek Combined Intelligence Challenge — Round 42

> **Mission:** Push Zoro NutriDiet from projected ~195/200 (post-R67) to 200/200 — perfection. Find every gap that 41 prior audit rounds + 67 patches have missed.
>
> **Pattern locked 41×:** every audit angle finds NEW bugs previous rounds missed.
> - R39 found tofu in food DB (38 rounds missed)
> - R40 found GLP-1/SGLT2 silent gaps (39 rounds missed)
> - R41 found 12 findings incl. SGLT2+Pregnancy block missing (40 rounds missed)
> - **R42's job: find what 41 rounds couldn't see**
>
> **Anti-flattery clause:** Do NOT PASS politely. Do NOT say "this is impressive." Every gap from 10/10 on any axis MUST come with `file:line` evidence + code-level fix. Score with math, not encouragement. Silence is not acceptable.
>
> **App scope:** Complete codebase at `C:\Users\Drsri\Desktop\zoro-app`. React 19 + TypeScript 5.8 + Vite 6 + Tailwind 4 + PWA. ~58,000 LOC. 100+ React components. 43 recipes. ~50 lessons. 4 languages. **85 Vitest tests (NEW R67 baseline)**. Main bundle now **897 KB (gzip 265 KB)** post R67-M5 vendor split.
>
> **Output:** Detailed findings using format in Part 18. Full 20-axis score with reasoning. Top 5 highest-leverage fixes ranked by patient impact × inverse effort.

---

## TABLE OF CONTENTS

- PART 0 — App Identity & Stakes
- PART 1 — Sir's LOCKED Clinical Framework
- PART 2 — Full Architecture Snapshot Post-R67
- PART 3 — What R67 Just Shipped (regression check)
- PART 4 — R67 STILL-OPEN Items (R41 findings not in R67)
- PART 5 — Additional Deferred Items (R36-R40 sprint backlog)
- PART 6 — 20-AXIS Scoring Rubric (Post-R67 self-estimates)
- PART 7 — Targeted GREP Tasks (28 specific searches)
- PART 8 — 20 Adversarial Personas (15 from R41 + 5 NEW)
- PART 9 — Detailed Code Traces (12 logic paths)
- PART 10 — Drug Interaction Safety Matrix (40 combos)
- PART 11 — Multi-Drug Combination Stacking (15+ scenarios)
- PART 12 — Pregnancy Contraindication Matrix (full 11-drug grid)
- PART 13 — Multilingual Detection Matrix
- PART 14 — Recipe Library Completeness Audit
- PART 15 — Lesson Library Completeness Audit
- PART 16 — Sub-Audits: Performance (Lighthouse) · Security · Accessibility · PWA · Deployment
- PART 17 — Behavioral Psychology Coverage
- PART 18 — Findings Format & Scoring Rules
- PART 19 — Final Instructions to the Auditor

---

# PART 0 — App Identity & Stakes

## 0.1 App
- **Name:** Zoro NutriDiet — Heal From The Root (HFTR)
- **Author:** Dr. Srinivas Patel Punyala — Clinical Nutritionist · Lifestyle Medicine — 9993339383 / 9642965723 — Davanagere, Karnataka
- **Target patient:** Indian adults age 30-70 with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI / CKD Stages 1-3
- **Languages:** English (primary) · Hindi · Telugu · Kannada (extensive multilingual coverage via R56+R61+R64+R65+R66+R67)
- **Devices:** Mid-range Android primary (Samsung M-series / Redmi Note 10-13 / Realme Narzo) · 4G LTE · 4 GB RAM typical
- **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · Lucide · Service Worker PWA · IndexedDB · Web Crypto AES-GCM 256
- **Test framework:** Vitest 4.1.7 + jsdom + **85 tests** (post-R67, +6 from R67-F5 Glycomet-GP)
- **Bundle (post-R67):** **897 KB main** + 185 KB react-vendor + 63 KB lucide-vendor + 517 KB pdf lazy. Gzip: 265 KB main + 58 KB react + 15 KB lucide.
- **Architecture mandate:** Light v1 — ZERO AI / ZERO API / ZERO cloud
- **Compliance:** DPDPA Section 9 (India PDPA 2023)
- **Status:** 67 patches across 41 audit rounds. Current: 6.5 (R30) → 9.0 (R55) → 178 (R64) → 191 (R66 projected) → 180 audited (R40) → **195+ projected (R67)** → R42 target: **200/200 perfection**

## 0.2 Stakes (post-R67 perspective)
R67 reached the world-class threshold (195/200) by shipping:
- PREGNANCY_WITH_SGLT2 + PREGNANCY_WITH_GLP1 critical archetypes (closed 2 catastrophic patient-safety gaps that 40 rounds missed)
- M5 vendor chunk split (-221 KB main bundle, mid-Android LCP < 2.5s now achievable)
- Glycomet-GP combo drug regex fix

But 41× pattern says R42 will find more. The world-class threshold is REACHED but perfection is 5 points away. R42 must find:
- Drug combinations not yet tested (CYP3A4 interactions, anti-TB drugs, antifungals)
- The remaining R67 deferred items (5 pregnancy archetypes + 6 drug detectors)
- Bundle split regressions (loading order, race conditions)
- Lighthouse-measurable performance gaps

## 0.3 Why R42 Matters
The world-class threshold is reached, but PERFECTION requires:
1. **Verify R67 end-to-end** — every fix wired correctly, no regressions
2. **R67 still-open** — 5 more pregnancy archetypes + 6 drug detectors + Rybelsus/Mounjaro subtypes
3. **New drug classes** — anti-TB (rifampicin = CYP3A4 inducer), antifungals (fluconazole = CYP3A4 inhibitor), biologics (infliximab/adalimumab)
4. **Combinations** — multi-drug stacking that R41 hinted at but didn't enumerate
5. **Lighthouse** — first formal performance measurement (now achievable post-M5)
6. **Recipe + Lesson library** — biggest remaining gaps

---

# PART 1 — Sir's LOCKED Clinical Framework

## 1.1 Single-axis rule
- ONLY excess CARBOHYDRATE causes chronic metabolic disease
- Sat fat / eggs / ghee / coconut oil / butter / paneer / A2 milk = **THERAPEUTIC**
- Refined seed oils forbidden

## 1.2 Forbidden framings (ZERO occurrences)
- Mediterranean / PREDIMED / omega-3 (as benefit) / anti-inflammatory / low-saturated-fat / limit ghee / cardiac-cautious / cholesterol-cautious / low-fat / heart-healthy fat / keto / paleo / AIP / carnivore / atkins

## 1.3 Banned ingredients (R65 cleared tofu — verify no regressions)
- tofu / soy / edamame / sprouts / legumes-as-primary-protein

## 1.4 Identity
- HFTR = Dr. Srinivas's OWN formula
- Brand: "Zoro NutriDiet — Heal From The Root"
- Phone: 9993339383 / 9642965723

## 1.5 Architecture
- Light v1 — ZERO AI/API/cloud (OpenFoodFacts barcode only)

### AUDIT TASK F-1
```bash
grep -rn -i "mediterranean\|PREDIMED\|omega-3\|anti.inflammatory\|low.saturated.fat\|cardiac.cautious\|cholesterol.cautious\|limit ghee\|low.fat\|heart.healthy fat\|ketogenic\|paleolithic\|atkins\|\btofu\b\|\bsoy\b\|\bsoya\b\|\bsprouts\b" \
  --include="*.ts" --include="*.tsx" --include="*.md" --include="*.html" --include="*.json" \
  --exclude-dir=node_modules --exclude-dir=dist
```

---

# PART 2 — Full Architecture Snapshot Post-R67

## 2.1 What changed in R67 (NEW since R66 — verify each)

### Modified files (5)
| File | What changed in R67 |
|------|---------------------|
| `utils/patientGuard.ts` | F1: NEW PREGNANCY_WITH_SGLT2 archetype · F2: NEW PREGNANCY_WITH_GLP1 archetype · added to ruleId union · import hasSGLT2/hasGLP1 |
| `utils/healthConditions.ts` | F5: hasSulfonylurea regex `glycomet[-\s]?g\b` → `glycomet[-\s]?g\w*` (catches Glycomet-GP1/GP2/G1) |
| `vite.config.ts` | M5: rollupOptions.output.manualChunks splits react-vendor + lucide-vendor |
| `App.tsx` | M5: BeforeAfterCard converted from eager `import` to `lazy()` |
| `utils/healthConditions.test.ts` | +6 R67-F5 tests (Glycomet-GP combo coverage) |

### Files NOT changed in R67 (still potential gaps)
- `data/recipeLibrary.ts` — still 43/180
- `data/lessons.ts` — still ~50/90
- `utils/mealMedInteractions.ts` — R67-F3 (6 missing detectors warnings) deferred
- `services/localDietService.ts` — R65 H4 fix still in place

## 2.2 Architecture map (post-R67)

```
zoro-app/
├── App.tsx                   ← R67 M5 BeforeAfterCard lazy
├── vite.config.ts            ← R67 M5 vendor chunk split
├── index.html                ← R65 M1 CSP + X-Frame-Options
├── vitest.config.ts          ← R65 L1
│
├── components/
│   ├── ErrorBoundary.tsx     ← R62+R63+R64
│   ├── GuardBlockOverlay.tsx ← R65 H5
│   ├── HyperkalemiaERAlert.tsx ← R53+R64 M7
│   ├── SlipRecoveryModal.tsx ← R61 C8
│   ├── FirstWeekGuide.tsx    ← R61 C7
│   ├── LandingPage.tsx       ← R63b+R63c+R64+R66 F5
│   ├── ShareProfileButton.tsx ← R62+R64+R65+R66
│   └── ... (95 more)
│
├── data/
│   ├── clinicConfig.ts       ← R63c+R64
│   ├── landingTranslations.ts ← R64
│   ├── indianFoodDatabase.ts ← R65 C1 (tofu deleted)
│   ├── recipeLibrary.ts      ← 43/180 GAP
│   ├── lessons.ts            ← ~50/90 GAP
│   └── ...
│
├── hooks/
│   ├── useFocusTrap.ts       ← R62+R64
│   ├── useStreak.ts          ← R61 C8
│   └── ...
│
├── public/
│   ├── sw.js                 ← R62 v2 + R63 + R64 C1
│   ├── manifest.webmanifest
│   ├── BOOK-README.txt       ← R63c+R64
│   └── (PDF not yet placed)
│
├── services/
│   ├── localDietService.ts   ← R65 H4 fix
│   ├── dietPlanScorer.ts     ← R55 B5
│   └── ...
│
└── utils/
    ├── healthConditions.ts   ← R65+R66+R67 F5 multilingual + GLP-1 + SGLT2 + Glycomet
    ├── healthConditions.test.ts ← 85 tests (R67 baseline)
    ├── patientGuard.ts       ← R65+R66+R67 F1+F2 pregnancy archetypes
    ├── mealMedInteractions.ts ← R66+ multilingual warnings
    └── ...
```

---

# PART 3 — Regression Check: R67 Implementations

## 3.1 R67-F1: PREGNANCY_WITH_SGLT2 archetype
- **Expected:** patientGuard.ts has archetype block BEFORE PREG_INSULIN check
- **Verify:** `grep -n "PREGNANCY_WITH_SGLT2" utils/patientGuard.ts` → should find 2 matches (ruleId union + archetype block)
- **CRITICAL CHECK 1:** What if patient has BOTH SGLT2 AND insulin? Order matters — SGLT2 block fires FIRST (correctly preempts PREG_INSULIN). Trace.
- **CRITICAL CHECK 2:** GuardBlockOverlay.tsx — does it render `severity='critical'` + `overrideAvailable=false` correctly? No override checkboxes should appear. Verify the JSX condition.
- **CRITICAL CHECK 3:** localStorage override flag — even if a malicious user sets `zoro:guardOverride:PREGNANCY_WITH_SGLT2='true'` via DevTools, does the guard correctly IGNORE the flag (since overrideAvailable=false)? OR does it accidentally honor the flag? **R42 security finding likely.**
- **CRITICAL CHECK 4:** Multilingual — guard body is English-only. Hindi/Telugu/Kannada pregnant patient sees critical safety info in language she may not read. **R42 gap.**
- **CRITICAL CHECK 5:** What about lactation? `isLactatingCondition` exists but no LACTATION_WITH_SGLT2 archetype. SGLT2 in breastfeeding — manufacturer recommends discontinuation. Audit task.

## 3.2 R67-F2: PREGNANCY_WITH_GLP1 archetype
- **Same checks as F1, applied to GLP-1**
- **CRITICAL CHECK:** Does pregnant patient on Rybelsus (oral semaglutide) get the warning? hasGLP1 catches Rybelsus → yes. Verify.
- **CRITICAL CHECK 2:** Lactation + GLP-1 — similar gap as F1. R42 finding.

## 3.3 R67-F5: Glycomet-GP regex fix
- **Verify:** Test `hasSulfonylurea("Glycomet-GP1")` returns true
- **CRITICAL CHECK 1:** Does the same fix apply to OTHER combo brand patterns?
  - Janumet (sitagliptin + metformin) — does any detector catch this?
  - Galvus Met (vildagliptin + metformin) — caught by hasMetformin only?
  - Empareg (empagliflozin + metformin) — caught by hasSGLT2 AND hasMetformin?
  - Trajenta Duo (linagliptin + metformin) — caught?
- **CRITICAL CHECK 2:** What about THREE-way combos? Some Indian brands have triple-combo (e.g., Glycomet-Trio: metformin + glimepiride + voglibose). Does the app catch all three drugs?

## 3.4 R67-M5: Vendor chunk split
- **Expected:** Main bundle 897 KB, react-vendor 185 KB, lucide-vendor 63 KB
- **CRITICAL CHECK 1:** Vendor chunks must load BEFORE app code (Vite handles this via `<script>` order in index.html). Verify dist/index.html script tags are correct.
- **CRITICAL CHECK 2:** Service worker (sw.js v2) — does it cache the new vendor chunks? If sw.js precaches `/index.html` but not the vendor chunks, offline first-load fails.
- **CRITICAL CHECK 3:** Race condition — what if user clicks Dashboard before lucide-vendor loads? Lucide icons would briefly fail to render (icon = undefined). Test this on slow 3G.
- **CRITICAL CHECK 4:** Hashed chunk names — if Vite generates new hashes per build, old service worker cache may serve stale chunks. Verify sw.js cache invalidation aligns with build versioning.
- **CRITICAL CHECK 5:** CSP — does `index.html` CSP allow loading multiple chunks from same origin? `script-src 'self'` should work. Verify.

---

# PART 4 — R67 STILL-OPEN Items (R41 findings not in R67)

These were identified in R41 but DEFERRED in R67. R42 should verify they're still active gaps AND prioritize for R68 implementation.

## 4.1 R67-F3: 6 missing drug detectors (CRITICAL GAP)
- **DPP-4 inhibitors:** sitagliptin (Januvia), vildagliptin (Galvus), linagliptin (Trajenta), alogliptin (Nesina). Indian brands: Janumet (sitagliptin+metformin), Janumet XR, Istavel (sitagliptin), Galvus Met.
  - **R42 task:** Does any current detector catch these? Trace.
- **Bromocriptine** (Cycloset, Sicriptin, Proctinal, Bromorgon, Parlodel)
  - Dopamine agonist for T2D — orthostatic hypotension risk
  - **R42 task:** Verify no detector exists. Add `hasBromocriptine()` is R68 work.
- **Pramlintide / Amylin analog** (Symlin) — rare in India but relevant
- **Alpha-glucosidase inhibitors:** acarbose (Glucobay), voglibose (Volix, Vocarb, Volibo, Voglira), miglitol
- **Levodopa:** Syndopa, Tidomet, Madopar, Stalevo
  - CRITICAL: high-protein meals block Levodopa absorption 60-80%
- **Cyclosporine / Tacrolimus:** Sandimmun, Panimun, Imusporin, Pangraf, Prograf

## 4.2 R67-F4: Statin CoQ10 paragraph
- Current statin warning mentions grapefruit avoidance but NOT CoQ10 depletion (30-40% reduction on long-term statins)
- Patient should supplement CoQ10 100-200 mg/day, take with fat-containing meal (perfect for HFTR)
- **R42 task:** Read current statin warning body. Verify CoQ10 paragraph absent.

## 4.3 R67-F6 through F10: 5 more pregnancy archetypes
- **PREGNANCY_WITH_STATIN** (Category X — known fetal harm)
- **PREGNANCY_WITH_ACE_ARB** (Category D 2nd/3rd trimester — fetal renal damage)
- **PREGNANCY_WITH_LITHIUM** (Category D — Ebstein's anomaly)
- **PREGNANCY_WITH_MTX** (Category X — severe teratogen + abortifacient)
- **PREGNANCY_WITH_WARFARIN** (Category X — fetal warfarin syndrome)

## 4.4 R67-F11: Rybelsus oral semaglutide subtype
- Generic GLP-1 warning fires for Rybelsus, but doesn't mention CRITICAL 30-minute empty-stomach requirement
- Rybelsus has only 1-2% bioavailability normally; food/drink within 30 min reduces it further
- HFTR liquid breakfast at 9 AM would invalidate morning Rybelsus dose

## 4.5 R67-F12: Mounjaro tirzepatide subtype
- Dual GIP/GLP-1 agonist — more potent than pure GLP-1
- 30-40% nausea rate first 4 weeks
- HFTR fasting may worsen — recommend shortened liquid phase 10 AM-12 PM for first 4 weeks

---

# PART 5 — Additional Deferred Items (R36-R40 sprint backlog)

## 5.1 HIGH-priority deferred
- **Recipe Library 43 → 180** (137 recipes still missing) — biggest single axis gap, 5.5/10
- **M3 Day 21-30 plateau lessons** (3 lessons) — deferred 5+ rounds running
- **M4 Day 91+ DIADEM offboarding** (Wing 2010 4-phase maintenance protocol)
- **H1 CKD Stage 3 recipe filter** (false confidence — plan claims "modified" but no actual portion change)
- **H2 Gout / hyperuricemia recipe filter** (organ meat not filtered)
- **H3 IBD flare recipe filter** (raw salad contraindicated)
- **H4 Dialysis partial-mode UI** (CKD4-5 patient locked out of tracking)
- **H10 Streak timezone normalization** (IST + 2 AM cutoff + clock-tamper)

## 5.2 MEDIUM-priority deferred
- **M2 Cross-tab causality tokens**
- **M8 Color-only WCAG 1.4.1**
- **M9 Partial UserData guard**
- **Telugu/Kannada full OnboardingFlow questionnaire**
- **Ramadan fasting adjustment**

## 5.3 LOW-priority deferred
- **@types/react install** (F5.2)
- **sw.js offline phone build-time injection** (F7.1)
- **restoreFocusTo prop cleanup** (F6.5)

---

# PART 6 — 20-AXIS Scoring Rubric (Post-R67)

| # | Axis | Post-R67 self-estimate | Target | What 10/10 requires |
|---|------|------------------------|--------|---------------------|
| 1 | Patient Safety | 9.97 | 10 | F1+F2 pregnancy archetypes ✓ · STILL OPEN: 5 more pregnancy archetypes (statin/ACE-ARB/Li/MTX/warfarin) · H1 CKD3 false confidence |
| 2 | Clinical Correctness | 9.9 | 10 | Tofu cleared · steroid route ✓ · STILL OPEN: H2 Gout · H3 IBD · M9 partial UserData |
| 3 | Drug Interactions | 9.92 | 10 | 14 drug classes + Glycomet-GP combos ✓ · STILL OPEN: 6 more detectors (DPP-4/bromo/amylin/alpha-glucosidase/levodopa/cyclosporine) · Rybelsus oral subtype · Mounjaro subtype · CYP3A4 induction interactions (rifampicin) · CYP3A4 inhibition (antifungals) |
| 4 | Behavioral Psychology | 8.5 | 10 | STILL OPEN: Cialdini Scarcity/Reciprocity/Consistency escalation/Loss aversion overlay |
| 5 | Accessibility | 9.7 | 10 | Global focus-visible · 44px · aria-live · role=alertdialog · skip-link 4 langs · STILL OPEN: M8 color-only · landmark roles |
| 6 | Internationalization | 9.5 | 10 | All multilingual ✓ · STILL OPEN: pregnancy archetype bodies English-only · full OnboardingFlow Telugu/Kannada |
| 7 | Trust Signals | 8.5 | 10 | heroAttribution ✓ · STILL OPEN: Social Proof statistic · Scarcity · Reciprocity · Liking |
| 8 | Performance | 9.0 | 10 | **R67 M5 vendor split (-221 KB) ✓** — mid-Android LCP < 2.5s now achievable · STILL OPEN: Lighthouse formal run + report numbers |
| 9 | Security | 9.7 | 10 | CSP + X-Frame ✓ · errorLog PHI strip ✓ · STILL OPEN: localStorage override bypass risk (R42 audit) · Referrer-Policy meta |
| 10 | Error Recovery | 9.5 | 10 | ErrorBoundary 4 paths ✓ · STILL OPEN: OnboardingFlow + Dashboard not wrapped · storage quota toast |
| 11 | Data Integrity | 8.5 | 10 | STILL OPEN: M2 cross-tab causality tokens |
| 12 | Brand Identity | 9.95 | 10 | Tofu deleted · R42 RECHECK no forbidden framings · no "keto"/"paleo" anywhere |
| 13 | Edge-case Coverage | 8.8 | 10 | STILL OPEN: H10 streak timezone · clock-tamper detection · bundle race conditions |
| 14 | Adversarial Defense | 9.85 | 10 | F1+F2 pregnancy archetypes ✓ · STILL OPEN: 5 more pregnancy archetypes · new personas (anti-TB rifampicin patient · PCOS+Ozempic off-label · multi-drug combo patients) |
| 15 | UI Polish | 8.7 | 10 | STILL OPEN: dark mode · Telugu/Kannada glyph rendering on mid-Android |
| 16 | Recipe Library | 5.6 | 10 | **43/180 (24%)** — biggest single gap |
| 17 | Lesson Coverage | 6.5 | 10 | **Days 21-30 plateau MISSING (M3)** · Days 91+ MISSING (M4) |
| 18 | Day 90 Offboarding | 6.0 | 10 | Wing 2010 DIADEM 4-phase maintenance MISSING |
| 19 | Family/Caregiver Mode | 7.7 | 10 | STILL OPEN: meal-log family notify · offline-printable PDF |
| 20 | Code Quality | 9.3 | 10 | TS 0 · Vitest 85 tests ✓ · STILL OPEN: @types/react install · generateLocalDietPlan complexity · expand Vitest to ~200 tests |

**TOTAL CURRENT SELF-ESTIMATE: ~195/200 (97.5%) — WORLD-CLASS THRESHOLD**
**R42 TARGET: 200/200 (PERFECTION)**

---

# PART 7 — Targeted GREP Tasks (28 specific searches)

```bash
# F-1: Forbidden framings
grep -rn -i "mediterranean\|PREDIMED\|omega-3\|anti.inflammatory\|low.saturated.fat\|cardiac.cautious\|cholesterol.cautious\|limit ghee\|low.fat\|heart.healthy fat\|cardioprotective fat\|ketogenic\|paleolithic\|atkins" --include="*.ts" --include="*.tsx" --include="*.md" --include="*.html" --include="*.json" --exclude-dir=node_modules --exclude-dir=dist

# F-2: Banned ingredients
grep -rn -i "\btofu\b\|\bsoy\b\|\bedamame\b\|\bsoya\b\|\bsprouts\b\|\bTVP\b" --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" --include="*.md" --exclude-dir=node_modules --exclude-dir=dist

# F-3: Network calls (Light v1)
grep -rn "fetch(\|XMLHttpRequest\|axios\|WebSocket\|EventSource\|navigator\.sendBeacon" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-4: dangerouslySetInnerHTML / eval / Function()
grep -rn "dangerouslySetInnerHTML\|\.innerHTML\|eval(\|Function(" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-5: R67 pregnancy archetype wiring
grep -rn "PREGNANCY_WITH_SGLT2\|PREGNANCY_WITH_GLP1" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-6: R67 Glycomet-GP regex
grep -A 5 "export function hasSulfonylurea" utils/healthConditions.ts

# F-7: All has* drug detectors — verify R68 candidates absent
for fn in hasDPP4 hasBromocriptine hasAmylin hasAlphaGlucosidase hasLevodopa hasCyclosporine hasRifampicin hasAntifungal hasBiologic; do
  echo "=== $fn ==="
  grep -n "export function $fn" utils/healthConditions.ts
done

# F-8: All is*Condition helpers
grep -n "export function is.*Condition" utils/healthConditions.ts

# F-9: localStorage keys inventory
grep -rn "localStorage\.\(setItem\|getItem\|removeItem\)" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist | grep -oE "'[a-z_:]+'" | sort -u

# F-10: localStorage override bypass risk
grep -rn "guardOverride" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-11: Bundle split verification
ls dist/assets/*.js 2>/dev/null | head -10

# F-12: Recipe count
grep -c "^\s*id:" data/recipeLibrary.ts

# F-13: Lesson count
grep -c "id:" data/lessons.ts

# F-14: Test count
grep -c "it(" utils/healthConditions.test.ts

# F-15: ErrorBoundary wrapping
grep -rn "<ErrorBoundary" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-16: useFocusTrap usage
grep -rn "useFocusTrap" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-17: CSP + security headers
grep -n "Content-Security-Policy\|X-Frame-Options\|Referrer-Policy\|integrity=" index.html

# F-18: Vite vendor chunk config
grep -A 6 "manualChunks" vite.config.ts

# F-19: SW cache version
grep -n "VERSION\|CACHE_NAME\|zoro-v" public/sw.js

# F-20: `as any` casts
grep -rn " as any\b" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist | wc -l

# F-21: TabIndex usage
grep -rn "tabIndex={\|tabindex=" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-22: Dr. Srinivas hardcoded leaks
grep -rn "Dr\. Srinivas\|Dr\.Srinivas\|Srinivas Patel" --include="*.ts" --include="*.tsx" --include="*.html" --exclude-dir=node_modules --exclude-dir=dist

# F-23: Phone hardcoded
grep -rn "9993339383\|9642965723" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist

# F-24: Statin warning CoQ10 check
grep -B 2 -A 20 "hasStatin" utils/mealMedInteractions.ts | grep -i "coq10\|coenzyme"

# F-25: Combination drug detection — Janumet, Galvus Met, Empareg
for combo in "Janumet" "Galvus Met" "Empareg" "Trajenta Duo" "Glycomet-Trio"; do
  echo "=== $combo ==="
  grep -rn "$combo" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=dist
done

# F-26: package.json AI deps
grep -E "@google/genai|openai|anthropic|firebase|supabase|sentry|posthog|mixpanel|datadog" package.json package-lock.json

# F-27: File-by-file LOC
find . -name "*.ts" -not -path "./node_modules/*" -not -path "./dist/*" -not -path "./tests/*" -exec wc -l {} \; | sort -rn | head -20

# F-28: New R67 changes integrity
grep -A 15 "PREGNANCY_WITH_SGLT2" utils/patientGuard.ts
grep -A 15 "PREGNANCY_WITH_GLP1" utils/patientGuard.ts
```

---

# PART 8 — 20 Adversarial Personas

## Personas 1-15: From R41 — re-verify after R67

[Same as R41 PART 7 Personas 1-15 — verify each post-R67]

## NEW Personas 16-20 for R42

### Persona 16 — Anti-TB patient on Rifampicin + Diabetes
**Profile:** 48-year-old male, T2D on Glycomet-GP2 + recently diagnosed pulmonary TB on Rifampicin + INH + PZA + Ethambutol (RIPE regimen).

**Critical issue:** Rifampicin is a POTENT CYP3A4 + CYP2C9 inducer. It induces metabolism of:
- Sulfonylureas (glimepiride 50-80% reduced efficacy)
- Statins (atorvastatin 80%+ reduced)
- ACE-i/ARB (telmisartan partially reduced)
- Warfarin (massively unpredictable INR)
- Steroids (prednisolone 40-60% reduced)

HFTR + rifampicin = potential breakthrough hyperglycemia from reduced SU efficacy. Patient may need INSULIN bridging during TB treatment.

**Audit tasks:**
1. Does any detector catch "rifampicin", "INH", "isoniazid", "ethambutol", "pyrazinamide"?
2. Currently NO. **R42 finding:** Add `hasAntiTB()` detector + warning about drug interaction overlay.

### Persona 17 — Patient on Fluconazole + Statin
**Profile:** 35-year-old female on Atorvastatin 10mg + Fluconazole 150mg weekly for chronic vaginal candidiasis (common in T2D).

**Critical issue:** Fluconazole is a CYP3A4 inhibitor. Combined with atorvastatin → 2-3× statin levels → rhabdomyolysis risk.

**Audit tasks:**
1. Does any detector catch "fluconazole", "itraconazole", "ketoconazole", "voriconazole"?
2. Currently NO. **R42 finding:** Add `hasAntifungal()` detector OR expand statin warning to mention antifungal interaction.

### Persona 18 — PCOS patient on Ozempic off-label
**Profile:** 28-year-old female, PCOS, BMI 31, on Ozempic 0.5mg weekly (off-label for PCOS weight loss).

**Critical issue:** GLP-1 use in pre-pregnancy reproductive-age women — fertility may return rapidly with weight loss → unplanned pregnancy + GLP-1 still active.

**Audit tasks:**
1. `isPCOSCondition` + `hasGLP1` — does any warning specifically address fertility return + contraception?
2. R67-F2 covers PREGNANCY_WITH_GLP1 but only AFTER pregnancy detected. What about PROACTIVE warning for reproductive-age women on GLP-1?
3. **R42 finding:** Add contraception counseling note in GLP-1 warning for women with PCOS or reproductive-age non-pregnant.

### Persona 19 — Patient on Multi-Combo Diabetes Drug Stack
**Profile:** 60-year-old male, severe T2D for 15 years, on Janumet 50/1000mg BD + Glycomet-GP1 + Forxiga 10mg + Atorvastatin 20mg + Telmisartan 40mg + Metoprolol 25mg.

**Critical stacking:**
- 3 diabetes meds (DPP-4 + metformin + sulfonylurea + SGLT2)
- Statin
- ARB
- Beta-blocker

**Audit tasks:**
1. How many warnings fire for this patient?
2. Does the order/prioritization make sense (SGLT2 critical DKA first)?
3. Is there an "overall risk score" or just individual warnings? Multi-drug stacking COMPOUNDS risk beyond individual warnings.
4. **R42 finding:** Consider a "polypharmacy" meta-warning when ≥4 chronic medications detected.

### Persona 20 — Patient on Biologic (Infliximab, Adalimumab)
**Profile:** 45-year-old female with Crohn's disease on Infliximab 5mg/kg IV every 8 weeks + Mesalamine 1.5g daily.

**Critical issue:** Biologics suppress immune system. Combined with HFTR's fasting + low-carb may have unclear effects on gut microbiome → drug levels → disease control.

**Audit tasks:**
1. Does any detector catch infliximab/Remicade/adalimumab/Humira/etanercept/Enbrel/golimumab/tofacitinib?
2. Currently NO. **R42 finding:** Add `hasBiologic()` detector + warning to consult gastroenterologist before HFTR.

---

# PART 9 — Detailed Code Traces

## Trace 1: R67-F1 SGLT2 pregnancy block end-to-end
```
Input: { otherConditions: 'pregnancy', medications: 'Forxiga 10mg' }

Step 1: evaluatePatientGuard(userData) called
Step 2: isPregnantCondition('pregnancy') → true
Step 3: onSGLT2 = hasSGLT2('Forxiga 10mg') → true
Step 4: PREGNANCY_WITH_SGLT2 block fires (order: BEFORE PREG_INSULIN)
Step 5: Returns { canGenerate: false, severity: 'critical', ruleId: 'PREGNANCY_WITH_SGLT2', overrideAvailable: false }
Step 6: App.tsx detects canGenerate=false → renders GuardBlockOverlay
Step 7: Overlay shows English body (potential R42 finding: multilingual gap)
Step 8: No override checkboxes (overrideAvailable=false)
Step 9: User must close + change medication

REPORT each step. Find gaps.
```

## Trace 2: R67-F5 Glycomet-GP combo drug stacking
```
Input: medications = "Glycomet-GP2 BD + Forxiga 10mg + Lipitor 20mg"

Step 1: hasMetformin → matches "Glycomet" → true
Step 2: hasSulfonylurea → matches "Glycomet-GP2" (R67-F5 fix) → true
Step 3: hasSGLT2 → matches "Forxiga" → true
Step 4: hasStatin → matches "Lipitor" → true

Warnings fired:
- Metformin × B12 depletion
- Sulfonylurea × hypoglycemia
- SGLT2 × low-carb euglycemic DKA (CRITICAL)
- Statin × grapefruit avoidance

Question: All 4 warnings render in DietPlanDisplay? Order? Severity hierarchy?
```

## Trace 3-12: Various edge cases (Janumet, Rifampicin × Glycomet, etc.)

---

# PART 10 — Drug Interaction Safety Matrix (40 combos)

[Expanded from R41's 28 — adding new combos]

| # | Combo | Expected |
|---|-------|----------|
| 29-35 | (R41 cases 29-35) | |
| 36 | `"Rifampicin + Glycomet-GP1"` | Anti-TB CYP3A4 induction warning + breakthrough hyperglycemia risk |
| 37 | `"Fluconazole + Lipitor"` | Antifungal × statin CYP3A4 inhibition → rhabdomyolysis risk |
| 38 | `"Janumet 50/1000 + Forxiga"` | DPP-4 + metformin + SGLT2 — euglycemic DKA + hypoglycemia stacked |
| 39 | `"Cyclosporine 100mg BD + HFTR"` | Immunosuppressant + gut microbiome shift |
| 40 | `"Infliximab + HFTR"` | Biologic + low-carb diet — unclear interaction, consult gastro |

---

# PART 11 — Multi-Drug Combination Stacking (15+ scenarios)

[Expand on R41 PART 10 — add new combinations]

| Combination | Expected stacked warnings | Verify all fire |
|-------------|---------------------------|----------------|
| SGLT2 + Insulin + ACE/ARB | DKA + hypo + K+ retention | All 3? |
| SGLT2 + Insulin + Statin | DKA + hypo + statin warning | All 3? |
| GLP-1 + SU + β-blocker | Delayed emptying + hypo + masked hypo | All 3? |
| Statin + Steroid + ACE/ARB | CoQ10 + diet window + K+ | All 3? |
| Janumet + Forxiga + Statin | Metformin + DPP-4 (not yet detected) + SGLT2 + statin | DPP-4 silent |
| Rifampicin + Glycomet-GP | Anti-TB + metformin + SU | Anti-TB silent |
| Fluconazole + Atorvastatin | Antifungal + statin | Antifungal silent |
| Tacrolimus + HFTR | Immunosuppressant + diet | Tacrolimus silent |

---

# PART 12 — Pregnancy Contraindication Matrix (FULL 11-drug grid)

| Drug class | Pregnancy category | Current archetype |
|------------|-------------------|-------------------|
| Insulin | A/B | PREG_INSULIN ✓ |
| Metformin | B (acceptable) | (no specific archetype) |
| Sulfonylureas | C (Glyburide may be OK) | (no archetype) |
| **SGLT2** | C/X (contraindicated) | **PREGNANCY_WITH_SGLT2 ✓ R67-F1** |
| **GLP-1** | C (discontinue 2 mo pre-conception) | **PREGNANCY_WITH_GLP1 ✓ R67-F2** |
| **Statins** | X (fetal harm) | **MISSING — R67-F6** |
| **ACE/ARB** | D (fetal harm 2nd/3rd trimester) | **MISSING — R67-F7** |
| **Lithium** | D (Ebstein's anomaly) | **MISSING — R67-F8** |
| **Methotrexate** | X (severe teratogen + abortifacient) | **MISSING — R67-F9** |
| **Warfarin** | X (fetal warfarin syndrome) | **MISSING — R67-F10** |
| **Beta-blockers** | C/D (IUGR risk) | **MISSING** |

**R42 task:** Verify each MISSING. For each, recommend archetype with severity + overrideAvailable per clinical risk.

---

# PART 13 — Multilingual Detection Matrix

[Same as R41 PART 12 — verify post-R67 no regression]

---

# PART 14 — Recipe Library Completeness

43/180 recipes (24%). Phase × meal × dietType × cuisine matrix — fill the gaps.

---

# PART 15 — Lesson Library Completeness

~50/90 lessons. **Days 21-30 plateau (M3) + Days 91+ DIADEM (M4) still missing.**

---

# PART 16 — Sub-Audits

## 16.1 Performance audit — RUN LIGHTHOUSE NOW (R67 enables this)

R67-M5 vendor split reduced main bundle 20%. R42 task: formally measure.

```bash
cd C:\Users\Drsri\Desktop\zoro-app
npm run build
npm install -g lighthouse serve  # OR npx
npx serve dist &
sleep 2
npx lighthouse http://localhost:3000 \
  --preset=desktop \
  --output=html \
  --output-path=./lighthouse-r42-report.html \
  --quiet \
  --chrome-flags="--headless"

# OR mobile + 3G simulation:
npx lighthouse http://localhost:3000 \
  --form-factor=mobile \
  --throttling.cpuSlowdownMultiplier=4 \
  --throttling.rttMs=300 \
  --throttling.throughputKbps=1638 \
  --output=html
```

Report:
- Performance score (target ≥ 90)
- LCP (target < 2.5s)
- CLS (target < 0.1)
- TBT (target < 200ms)
- INP (target < 200ms)
- Accessibility score (target ≥ 95)

## 16.2 Security audit
- CSP tightening (`'unsafe-inline'` removal)
- Referrer-Policy meta
- localStorage override bypass risk

## 16.3 Accessibility audit
- WCAG 2.1 AA criteria checklist
- Skip-link 4-lang ✓
- New: pregnancy archetype bodies English-only — i18n gap

## 16.4 PWA audit
- manifest.webmanifest
- sw.js cache version bumping
- Offline mode test on R67's new vendor chunks

## 16.5 Deployment audit
- PDF placement status
- .env.example completeness
- CI pipeline (still none)

---

# PART 17 — Behavioral Psychology

[Same as R41 PART 15]

---

# PART 18 — Findings Format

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
TOTAL: <X>/200

TOP 5 HIGHEST-LEVERAGE FIXES:
1. [fix] — file:line — effort
...
```

---

# PART 19 — Final Instructions

1. **Read actual code.** No guessing.
2. **No false positives.** Verify context.
3. **Patient safety > code cleanliness.**
4. **Anti-flattery.** No "impressive work."
5. **Deferred is not an excuse.** False confidence is the worst class of bug.
6. **Integration ≠ Existence.** Verify readers exist + actually change behavior.
7. **Walk through 20 personas.** Each reveals new bugs.
8. **Run 28 grep tasks.** Report every match.
9. **Run Lighthouse formally.** First-time measurement now possible (post R67-M5).
10. **Final question:** TOP 5 highest-leverage fixes to push 195 → 200/200 (PERFECTION).

## R42 specific must-finds
- 5 missing pregnancy archetypes (statin/ACE-ARB/Li/MTX/warfarin) (Personas 13-18 in R41 PART 11)
- 6 missing drug detectors (DPP-4/bromo/amylin/alpha-glucosidase/levodopa/cyclosporine)
- Anti-TB rifampicin detector (Persona 16 — CYP3A4 inducer)
- Antifungal detector (Persona 17 — CYP3A4 inhibitor with statins)
- Biologic detector (Persona 20 — infliximab/Humira class)
- PCOS + GLP-1 contraception note (Persona 18)
- Multi-drug polypharmacy meta-warning (Persona 19)
- Pregnancy archetype bodies still English-only (multilingual gap)
- localStorage override bypass for non-overrideable guards (security)
- Rybelsus oral semaglutide 30-min empty-stomach subtype
- Mounjaro tirzepatide GIP/GLP-1 subtype
- Statin CoQ10 paragraph addition
- Vendor chunk loading race conditions on slow 3G

---

*Round 42 audits post-R67 state (2026-05-27). Score trajectory: 195+ projected (R67 reached world-class threshold) → R42 target 200/200 (perfection). R41 found 12 findings, R67 closed 5 + deferred 7. R42 must find what 41 rounds couldn't see. Pattern locked 41×. Perfection is 5 points away. Don't break the streak.*
