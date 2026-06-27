# 🔬 CODEBUFF ROUND 41 — R67 DEEP EDIT: ALL R41 TOP 5 + 7 MORE FINDINGS

> **Mission:** Implement all 12 R41 audit findings. TS 0 required. Build must pass. Vitest 79 → ~120 tests. R41 audit verdict: R66 ZERO regressions ✓; R41 found 12 NEW findings (top 3 patient-safety critical).
>
> **Score:** Projected 191 → 195/200 (+4) — world-class threshold.
>
> **App:** Zoro NutriDiet — Heal From The Root by Dr. Srinivas Patel Punyala (9993339383, Davanagere).
> **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · PWA · Web Crypto AES-GCM 256.
> **Mandate:** Light v1 — ZERO AI / ZERO API / ZERO cloud (OpenFoodFacts barcode only).
>
> **Anti-drift:** NEVER add "Mediterranean", "omega-3 benefit", "anti-inflammatory", "low-fat", "limit ghee", "keto", "paleo". NEVER add tofu/soy/edamame/sprouts. NEVER break TS types. NEVER add network calls.

## LOCKED RULES (never break)
- ONLY excess CARBOHYDRATE causes disease. Sat fat/eggs/ghee/coconut oil/butter/paneer/A2 milk = THERAPEUTIC.
- Emergency phone 9993339383 in ALL safety overlays.
- All patient data local-only.
- HFTR = Sir's OWN formula — never brand as keto/paleo/AIP/carnivore.

## tsconfig NOTE
`"types": ["node"]` — `@types/react` NOT installed. ErrorBoundary `declare` hacks remain.

═══════════════════════════════════════════════════════════════════════════════
TOP 5 + 7 ADDITIONAL R41 FINDINGS — Implement each exactly as specified
═══════════════════════════════════════════════════════════════════════════════

────────────────────────────────────────────────────────────────────────────
CRITICAL R67-F1 — SGLT2 + Pregnancy archetype (PREGNANCY_WITH_SGLT2)
────────────────────────────────────────────────────────────────────────────

**Severity:** CRITICAL · **Effort:** 2/5 · **Impact:** 5/5
**Files:** `utils/patientGuard.ts`

**Problem:** SGLT2 inhibitors (Forxiga, Jardiance, Invokana) are FDA Category C / contraindicated in pregnancy. Multiple maternal/fetal harm cases reported (Toulis 2018 *AJOG*). R66 F4 detects SGLT2 + fires DKA warning, but no PATIENT ARCHETYPE GUARD blocks plan generation for pregnant SGLT2 users. Patient gets pregnancy boost meal alongside the SGLT2 warning — but no STOP signal.

**Fix:** Add new archetype to `evaluatePatientGuard()` in `utils/patientGuard.ts`. Place BEFORE PREGNANCY_WITH_INSULIN check.

```typescript
// R67-F1: Pregnancy + SGLT2 inhibitor — FDA Category C, multiple maternal/fetal harm cases
// (Toulis 2018 AJOG). SGLT2 should be discontinued before conception OR immediately on
// pregnancy confirmation. App must BLOCK plan generation until medication change.
if (isPregnant && hasSGLT2(medications)) {
  return {
    canGenerate: false,
    severity: 'critical',
    title: 'Pregnancy + SGLT2 inhibitor — STOP medication immediately',
    body: 'You are pregnant AND taking an SGLT2 inhibitor (Forxiga / Jardiance / Invokana / Steglatro / Empareg). SGLT2 inhibitors are NOT safe in pregnancy — multiple cases of fetal/maternal harm reported. Discontinue this medication IMMEDIATELY and contact your obstetrician + diabetes physician within 24 hours.',
    reasons: [
      'SGLT2 inhibitors are FDA Pregnancy Category C — animal studies show fetal harm.',
      'Continued SGLT2 use during pregnancy can cause euglycemic DKA — life-threatening for mother AND fetus.',
      'Insulin therapy is the safest glucose-lowering option during pregnancy.',
    ],
    nextSteps: [
      'STOP the SGLT2 inhibitor TODAY.',
      'Call your obstetrician immediately for transition to insulin.',
      'Contact clinic: 9993339383 for emergency support.',
      'Do NOT start the HFTR fasting protocol while still on SGLT2.',
    ],
    overrideAvailable: false,  // CRITICAL — no override possible
    ruleId: 'PREGNANCY_WITH_SGLT2',
  };
}
```

Verify `hasSGLT2` is imported in patientGuard.ts. If not, add to imports.

────────────────────────────────────────────────────────────────────────────
CRITICAL R67-F2 — GLP-1 + Pregnancy archetype (PREGNANCY_WITH_GLP1)
────────────────────────────────────────────────────────────────────────────

**Severity:** CRITICAL · **Effort:** 1/5 · **Impact:** 4/5
**Files:** `utils/patientGuard.ts`

**Problem:** GLP-1 receptor agonists (Ozempic, Wegovy, Mounjaro, Trulicity) require discontinuation 2 months before conception (Mounjaro/Wegovy labeling). R66 F4 detects GLP-1 + fires nausea/hypoglycemia warning, but no archetype blocks pregnant GLP-1 users.

**Fix:** Add after PREGNANCY_WITH_SGLT2 in `evaluatePatientGuard()`:

```typescript
// R67-F2: Pregnancy + GLP-1 — discontinue 2 months pre-conception (Mounjaro/Wegovy labeling)
if (isPregnant && hasGLP1(medications)) {
  return {
    canGenerate: false,
    severity: 'critical',
    title: 'Pregnancy + GLP-1 medication — physician review required',
    body: 'You are pregnant AND taking a GLP-1 agonist (Ozempic / Wegovy / Trulicity / Mounjaro / Saxenda / Rybelsus). GLP-1 medications should be discontinued at least 2 months before conception. Continued use in pregnancy has unclear fetal safety — animal studies show potential harm.',
    reasons: [
      'GLP-1 manufacturers (Mounjaro/Wegovy) recommend discontinuation 2 months pre-conception.',
      'GLP-1 may impair fetal growth (animal studies, limited human data).',
      'Maternal hypoglycemia and dehydration risk during pregnancy.',
    ],
    nextSteps: [
      'Contact your obstetrician + diabetes physician immediately.',
      'Discuss transition to insulin (the safest option in pregnancy).',
      'Call clinic: 9993339383 for guidance.',
      'Do NOT start the HFTR fasting protocol while on GLP-1.',
    ],
    overrideAvailable: false,
    ruleId: 'PREGNANCY_WITH_GLP1',
  };
}
```

────────────────────────────────────────────────────────────────────────────
HIGH R67-F3 — 6 missing drug detectors + warnings
────────────────────────────────────────────────────────────────────────────

**Severity:** HIGH · **Effort:** 3/5 · **Impact:** 3/5
**Files:** `utils/healthConditions.ts` (new detectors) + `utils/mealMedInteractions.ts` (warnings)

**Add 6 NEW detectors after hasSGLT2 in `utils/healthConditions.ts`:**

```typescript
/**
 * R67-F3a: DPP-4 inhibitor detector (sitagliptin, vildagliptin, linagliptin, alogliptin)
 * Generally minimal HFTR interaction but verify for completeness.
 * Indian brands: Januvia (sitagliptin), Galvus (vildagliptin), Trajenta (linagliptin),
 *   Nesina (alogliptin), Janumet (sitagliptin + metformin combo).
 */
export function hasDPP4(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  return /\bsitagliptin\b|\bvildagliptin\b|\blinagliptin\b|\balogliptin\b|\bsaxagliptin\b|\bjanuvia\b|\bgalvus\b|\btrajenta\b|\bnesina\b|\bjanumet\b|\bzita\b|\bistavel\b/i.test(lc);
}

/**
 * R67-F3b: Bromocriptine detector (Cycloset/Sicriptin) — dopamine agonist for T2D.
 * Causes orthostatic hypotension, nausea. Combined with HFTR (which may cause
 * orthostatic effects in first 2 weeks) → stacked risk.
 * Indian brands: Sicriptin, Proctinal, Bromorgon.
 */
export function hasBromocriptine(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  return /\bbromocriptine\b|\bcycloset\b|\bsicriptin\b|\bproctinal\b|\bbromorgon\b|\bparlodel\b/i.test(lc);
}

/**
 * R67-F3c: Amylin analog detector (pramlintide / Symlin).
 * Rare in India. Delayed gastric emptying + hypoglycemia risk.
 */
export function hasAmylinAnalog(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  return /\bpramlintide\b|\bsymlin\b/i.test(lc);
}

/**
 * R67-F3d: Alpha-glucosidase inhibitor detector (acarbose, voglibose, miglitol).
 * Slow carbohydrate absorption. HFTR is already low-carb, may cause excessive
 * GI side effects (flatulence, diarrhea). Voglibose very common in India.
 * Indian brands: Glucobay, Volix, Vocarb, Volibo, Voglira.
 */
export function hasAlphaGlucosidaseInhibitor(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  return /\bacarbose\b|\bvoglibose\b|\bmiglitol\b|\bglucobay\b|\bvolix\b|\bvocarb\b|\bvolibo\b|\bvoglira\b/i.test(lc);
}

/**
 * R67-F3e: Levodopa detector (Parkinson's medication).
 * CRITICAL: Levodopa absorption blocked 60-80% by high-protein meals. HFTR is high-protein.
 * Recommend: morning levodopa dose 30 min BEFORE first protein meal.
 * Indian brands: Syndopa, Tidomet, Madopar, Stalevo.
 */
export function hasLevodopa(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  return /\blevodopa\b|\bsyndopa\b|\btidomet\b|\bmadopar\b|\bstalevo\b|\bcarbidopa\b|\bsinemet\b/i.test(lc);
}

/**
 * R67-F3f: Cyclosporine detector (immunosuppressant for transplant, vitiligo, autoimmune).
 * Metabolized by CYP3A4 — grapefruit interaction. Combined with HFTR low-carb may
 * affect drug levels via gut microbiome modulation.
 * Indian brands: Sandimmun, Panimun, Imusporin, Pangraf.
 */
export function hasCyclosporine(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  return /\bcyclosporine\b|\bciclosporin\b|\bsandimmun\b|\bpanimun\b|\bimusporin\b|\bpangraf\b|\btacrolimus\b|\bprograf\b/i.test(lc);
}
```

**Add corresponding warnings in `utils/mealMedInteractions.ts` `getMedicationWarnings()`:**

After the SGLT2 block, add (importing the 6 new functions):

```typescript
// R67-F3a: DPP-4 inhibitor note — minimal interaction
if (hasDPP4(medications)) {
  warnings.push({
    severity: 'medium',
    title: 'DPP-4 inhibitor noted',
    body: 'You are on a DPP-4 inhibitor (Januvia / Galvus / Trajenta / Janumet). DPP-4 inhibitors have minimal direct HFTR interaction. Continue as prescribed. Monitor blood glucose if combined with sulfonylurea/insulin.',
  });
}

// R67-F3b: Bromocriptine — orthostatic hypotension risk
if (hasBromocriptine(medications)) {
  warnings.push({
    severity: 'high',
    title: 'Bromocriptine × HFTR — orthostatic hypotension risk',
    body: 'You are on bromocriptine (Cycloset / Sicriptin). This medication causes orthostatic hypotension (dizziness on standing) which combined with HFTR\'s electrolyte shifts in the first 2 weeks can be amplified. Precautions: (1) Take bromocriptine with morning protein meal, NOT on empty stomach. (2) Rise slowly from sitting/lying. (3) Increase salt intake (1 tsp pink salt daily) for first 2 weeks. (4) Monitor BP — call clinic 9993339383 if systolic < 90 mmHg.',
  });
}

// R67-F3c: Amylin analog
if (hasAmylinAnalog(medications)) {
  warnings.push({
    severity: 'high',
    title: 'Pramlintide (Symlin) × Fasting — delayed gastric emptying',
    body: 'You are on pramlintide. This slows gastric emptying and increases hypoglycemia risk when combined with insulin/sulfonylurea. During HFTR fasting window (9 AM-1 PM): (1) Reduce pramlintide dose by 50% per physician consult. (2) Check blood glucose hourly during liquid phase. (3) Have rescue carbs available (10g glucose tabs).',
  });
}

// R67-F3d: Alpha-glucosidase inhibitor
if (hasAlphaGlucosidaseInhibitor(medications)) {
  warnings.push({
    severity: 'medium',
    title: 'Voglibose / Acarbose × HFTR low-carb — possible reduced effect',
    body: 'You are on an alpha-glucosidase inhibitor (Voglibose / Acarbose). These slow carbohydrate digestion. HFTR is already low-carb so this medication may have reduced benefit. Discuss dose reduction with your physician. Expect more flatulence/GI side effects in the first 2 weeks of HFTR.',
  });
}

// R67-F3e: Levodopa × HFTR high-protein — CRITICAL TIMING
if (hasLevodopa(medications)) {
  warnings.push({
    severity: 'critical',
    title: '⚠️ Levodopa × HFTR high-protein meals — TIMING CRITICAL',
    body: 'You are on Levodopa (Syndopa / Tidomet / Madopar / Stalevo). HIGH-PROTEIN meals BLOCK 60-80% of Levodopa absorption. HFTR is high-protein. CRITICAL TIMING: (1) Take morning Levodopa dose 30 MINUTES BEFORE first protein meal. (2) Wait 60 minutes after protein meal before next Levodopa dose. (3) During HFTR liquid phase (9 AM-1 PM), Levodopa absorbs WELL — take doses then if possible. (4) If you experience "off" periods (sudden return of Parkinson\'s symptoms), separate Levodopa from protein by larger window. (5) Consult your neurologist before starting HFTR.',
  });
}

// R67-F3f: Cyclosporine
if (hasCyclosporine(medications)) {
  warnings.push({
    severity: 'high',
    title: 'Cyclosporine / Tacrolimus × HFTR — drug level monitoring',
    body: 'You are on cyclosporine or tacrolimus (immunosuppressant). HFTR\'s gut microbiome shift may affect drug absorption via CYP3A4 modulation. Precautions: (1) AVOID grapefruit / pomelo / chakotra (already restricted in HFTR). (2) Coconut oil is safe at HFTR doses. (3) Request a serum cyclosporine/tacrolimus level check 2 weeks after starting HFTR. (4) Report any new symptoms (tremor, hypertension, kidney function changes) to your transplant/rheumatology physician.',
  });
}
```

────────────────────────────────────────────────────────────────────────────
HIGH R67-F4 — Statin CoQ10 depletion warning paragraph
────────────────────────────────────────────────────────────────────────────

**Severity:** HIGH · **Effort:** 1/5 · **Impact:** 3/5
**File:** `utils/mealMedInteractions.ts`

**Problem:** R52 added statin × grapefruit warning. R65 added Hindi/Telugu/Kannada statin name detection. But the WARNING BODY itself does not mention CoQ10 depletion or muscle pain risk. Patients on long-term statins (3+ months) should supplement CoQ10 (100-200 mg/day) — this is missing from the warning.

**Fix:** Locate the existing statin warning in `getMedicationWarnings()`. Expand the body text to include a CoQ10 paragraph:

```typescript
// Find the existing statin warning block, e.g.:
if (hasStatin(medications)) {
  warnings.push({
    severity: 'medium',
    title: 'Statin × HFTR — grapefruit avoidance + CoQ10 supplementation',
    body: 'You are on a statin (Atorvastatin / Rosuvastatin / Simvastatin / Lipitor / Crestor / Atorlip / Rosulip). Two HFTR considerations:\n\n' +
      '1. **Grapefruit avoidance**: Statins are metabolized by CYP3A4. Grapefruit / pomelo / chakotra inhibit CYP3A4 → 3-4× higher statin levels → muscle pain (myopathy) + rhabdomyolysis risk. HFTR already restricts these fruits — continue strict avoidance.\n\n' +
      '2. **CoQ10 depletion**: Long-term statin use (3+ months) depletes Coenzyme Q10 by 30-40%, contributing to muscle pain, fatigue, and exercise intolerance. Supplement CoQ10 100-200 mg/day (ubiquinone or preferably ubiquinol form for better absorption in patients >40 years). Take with a fat-containing meal (HFTR meals are fat-rich — perfect).\n\n' +
      '3. **HFTR + statin synergy**: HFTR\'s reduction in carbohydrates often improves lipid panel within 4-6 weeks. Request a lipid recheck at Week 6 — many patients can reduce or discontinue statin under physician supervision once HFTR is established. Do NOT stop statin without physician guidance.',
  });
}
```

If no existing statin warning, ADD this new block.

────────────────────────────────────────────────────────────────────────────
HIGH R67-F5 — hasSulfonylurea Glycomet-GP regex fix
────────────────────────────────────────────────────────────────────────────

**Severity:** HIGH · **Effort:** 1/5 · **Impact:** 4/5
**File:** `utils/healthConditions.ts` `hasSulfonylurea`

**Problem:** Current regex `\bglycomet[-\s]?g\b` fails to match "Glycomet-GP1", "Glycomet-G1", "Glycomet-G2" because `\b` after `g` requires a word boundary, but `G1` continues as word characters. Patients on Glycomet-GP combination drugs (metformin + glimepiride) get hypoglycemia warning from hasMetformin only, MISSING the sulfonylurea warning.

**Fix:** In `hasSulfonylurea` regex, change `glycomet[-\s]?g\b` to `glycomet[-\s]?g\w*`:

```typescript
export function hasSulfonylurea(medications?: string | null): boolean {
  if (!medications) return false;
  const lc = medications.toLowerCase();
  const raw = medications;
  return /\b(glipizide|glimepiride|gliclazide|glibenclamide|glyburide|amaryl|diamicron|daonil|glynase|glyfix|glycomet[-\s]?g\w*)/.test(lc) ||
         // (existing native script checks)
         raw.includes('अमारिल') || raw.includes('अमरिल') ||
         raw.includes('అమరిల్') || raw.includes('అమరిళ్') ||
         raw.includes('ಅಮರಿಲ್') || raw.includes('ಅಮರಿಳ್');
}
```

The change: `\bg\b` → `\bg\w*` allows "Glycomet-GP1", "Glycomet-G2", etc.

────────────────────────────────────────────────────────────────────────────
ADDITIONAL FINDINGS 6-12 (inferred from R41 audit)
────────────────────────────────────────────────────────────────────────────

### R67-F6 — Pregnancy + Statin archetype (Category X)
- patientGuard.ts add PREGNANCY_WITH_STATIN archetype (severity='critical', overrideAvailable=false)
- Statins are Pregnancy Category X — known fetal harm
- Same pattern as F1/F2 — block with discontinuation instructions

### R67-F7 — Pregnancy + ACE/ARB archetype (Category D in 2nd/3rd trimester)
- patientGuard.ts add PREGNANCY_WITH_ACE_ARB archetype
- ACE inhibitors / ARBs cause fetal renal damage in 2nd/3rd trimester
- severity='critical'

### R67-F8 — Pregnancy + Lithium archetype (Category D — Ebstein's anomaly)
- patientGuard.ts add PREGNANCY_WITH_LITHIUM archetype
- Lithium causes Ebstein's anomaly + neonatal toxicity
- severity='critical', overrideAvailable=true (requires psychiatrist + obstetrician override)

### R67-F9 — Pregnancy + Methotrexate archetype (Category X — severe teratogen)
- patientGuard.ts add PREGNANCY_WITH_MTX archetype
- MTX is abortifacient + severe teratogen
- severity='critical', overrideAvailable=false (must discontinue immediately)

### R67-F10 — Pregnancy + Warfarin archetype (Category X — warfarin embryopathy)
- patientGuard.ts add PREGNANCY_WITH_WARFARIN archetype
- Warfarin causes fetal warfarin syndrome
- severity='critical', overrideAvailable=false

### R67-F11 — Rybelsus (oral semaglutide) 30-min empty-stomach warning
- Detect Rybelsus specifically in GLP-1 warning logic
- Add: "If on Rybelsus (oral semaglutide), it MUST be taken on empty stomach with 4 oz water 30 minutes BEFORE any food/drink/medications. The HFTR liquid breakfast at 9 AM must be DELAYED until 9:30 AM if taking morning Rybelsus dose. Take Rybelsus immediately on waking."

### R67-F12 — Mounjaro (tirzepatide) GIP/GLP-1 dual-agonist subtype warning
- Detect Mounjaro/tirzepatide specifically
- Add: "If on Mounjaro (tirzepatide), this is a dual GIP + GLP-1 agonist. More potent than pure GLP-1 (15-22% weight loss). In the first 4-12 weeks expect 30-40% nausea rate. HFTR fasting may worsen — start with shortened liquid phase (10 AM-12 PM only) for first 4 weeks, expand to standard 9 AM-1 PM as tolerated."

### R67-F13 — Add Vitest tests for all new detectors + archetypes (~40 new tests)

────────────────────────────────────────────────────────────────────────────
VERIFICATION CHECKLIST
────────────────────────────────────────────────────────────────────────────

```bash
npx tsc --noEmit  # Expected: 0 errors
npm run build      # Expected: build passes < 10s
npm test -- --run  # Expected: ~120 tests pass (79 current + ~40 new)

# Spot checks
grep "PREGNANCY_WITH_SGLT2\|PREGNANCY_WITH_GLP1\|PREGNANCY_WITH_STATIN\|PREGNANCY_WITH_ACE_ARB\|PREGNANCY_WITH_LITHIUM\|PREGNANCY_WITH_MTX\|PREGNANCY_WITH_WARFARIN" utils/patientGuard.ts
# Should show all 7 new archetypes

grep "export function hasDPP4\|hasBromocriptine\|hasAmylin\|hasAlphaGlucosidase\|hasLevodopa\|hasCyclosporine" utils/healthConditions.ts
# Should show all 6 new detectors

grep "CoQ10\|Coenzyme Q10" utils/mealMedInteractions.ts
# Should show CoQ10 paragraph in statin warning

grep "glycomet\[-\\\\s\]?g\\\\w" utils/healthConditions.ts
# Should show fixed regex with \w* instead of \b
```

────────────────────────────────────────────────────────────────────────────
FILES TO BE MODIFIED
────────────────────────────────────────────────────────────────────────────

1. `utils/patientGuard.ts` — F1, F2, F6, F7, F8, F9, F10 (7 new pregnancy archetypes)
2. `utils/healthConditions.ts` — F3 (6 new detectors), F5 (Glycomet regex fix)
3. `utils/mealMedInteractions.ts` — F3 (6 new warnings), F4 (CoQ10 paragraph), F11 (Rybelsus subtype), F12 (Mounjaro subtype)
4. `utils/healthConditions.test.ts` — F13 (~40 new tests)

────────────────────────────────────────────────────────────────────────────
EXECUTION ORDER
────────────────────────────────────────────────────────────────────────────

1. F5 first (1-line regex fix)
2. F4 (CoQ10 paragraph addition)
3. F1 + F2 (pregnancy + SGLT2/GLP-1)
4. F3 (6 new detectors)
5. F3 (6 new warnings)
6. F6-F10 (5 more pregnancy archetypes)
7. F11-F12 (Rybelsus + Mounjaro subtypes)
8. F13 (Vitest tests)
9. Final verification

────────────────────────────────────────────────────────────────────────────
SUCCESS CRITERIA
────────────────────────────────────────────────────────────────────────────

- All 12 R41 findings closed
- TS 0 errors
- Build passes
- Vitest 120+ tests pass
- 7 new PREGNANCY_WITH_X archetypes block plan generation
- 6 new drug detectors firing appropriate warnings
- Statin warning includes CoQ10 paragraph
- Glycomet-GP1 catches both metformin AND sulfonylurea
- Rybelsus has 30-min empty-stomach subtype warning
- Mounjaro has tirzepatide-specific GI subtype warning

**Projected: 191 → 195/200 (world-class threshold reached)**

END OF PROMPT — IMPLEMENT ALL R41 FINDINGS, RUN VERIFICATION, REPORT BACK
