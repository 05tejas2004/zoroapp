# Round 28 — CLINICAL & LONG-TERM DATA AUDIT (Next Angle)

You are running Round 28 — a CLINICAL DRUG-INTERACTION + LONG-TERM DATA SIMULATION audit on Zoro NutriDiet (C:\Users\Drsri\Desktop\zoro-app).

27 prior audits covered: visual, code quality, production-readiness, stress test. Round 28 attacks a **DIFFERENT angle**: clinical edge cases that only manifest with REAL patient data over time.

CONTEXT — Sir's Locked Rules
- Single-axis (only carb is enemy). Sat fat/eggs/ghee FINE. FORBIDDEN drift: mediterranean/PREDIMED/omega-3/anti-inflammatory.
- BANNED: tofu/soy/legumes-as-protein/sprouts.
- NOT keto/paleo branded — HFTR is Sir's OWN formula.
- Light v1: ZERO AI/API/cloud (OpenFoodFacts only).
- 5 personas: Anita (En/Veg/T2D 42), रामकिशन (Hi/Jain/MASLD 58), లక్ష్మీ (Te/Veg/PCOS 31), ರಾಜು (Kn/NonVeg/Cardiac 65), Vegan.

RECENT FIXES (R34-R49)
- Font swap Public Sans → Inter+PJS
- @google/genai 14MB SDK REMOVED
- @dangerouslySetInnerHTML XSS → safe pre rendering
- patientSalt PRNG so identical-profile patients get different recipes
- prefers-reduced-motion CSS (vestibular accessibility)
- Cross-tab storage event listener foundation
- Age/weight/height realistic bounds (1-120 / 20-300kg / 50-250cm)
- XSS sanitization helper applied to QuickStart name

ROUND 28 ANGLES — 7 CLINICAL TIERS (never systematically audited)

Tier C1 — DRUG-DIET INTERACTIONS (15 min)
1. Anita on metformin + diet plan: does any recipe contain ingredients known to spike glucose despite "diabetes_safe" flag? (e.g., resistant starch chilled to room temp — could lower; or hidden honey in recipe note)
2. ರಾಜು on warfarin + recipe with high-Vit-K leafy greens (palak, kale): does the plan warn about INR fluctuation?
3. Patient on statin + recipe with red yeast rice / grapefruit / berberine supplement: dangerous CoQ10 / CYP3A4 interaction warning?
4. PCOS patient on metformin + B12 deficiency (known long-term metformin SE): does supplement protocol recommend B12 testing?
5. T2D patient on sulfonylurea + fasting protocol (16:8 IF): hypoglycemia risk — does the app warn or block?
6. Cardiac patient on ACE inhibitor + potassium-rich foods (banana, spinach, coconut water): hyperkalemia risk warning?
7. Patient on thyroid medication + soy/calcium-rich foods at same meal: absorption interference warning?

Tier C2 — CLINICAL EDGE CASES (15 min)
1. Pregnancy detection: if userData.otherConditions contains "pregnant"/"गर्भवती"/"గర్భవతి", does plan increase calories +300/+450 (T2/T3)? Or just shows warning banner?
2. Lactation: nursing mother needs +500 kcal/day + calcium + DHA. Does plan account?
3. Post-bariatric (sleeve/RYGB) patient: needs small frequent protein-dense meals + B12/iron/Vit D supplementation. Does plan recognize and adapt?
4. CKD stage 3+ patient: K+, P+, protein restriction. Recipes need flag for CKD-safe. Verify if `ckd_safe` field exists and is wired.
5. Pediatric (age <18): does ANY part of the app block or warn? Or proceed with adult macros?
6. Geriatric sarcopenia risk (age 65+): does protein target adjust upward (1.2 g/kg vs 0.8)?
7. Mental health flag (anxiety/depression in conditions): does meal plan note caffeine + late-night light food guidance?

Tier C3 — LONG-TERM DATA ACCUMULATION (10 min)
Simulate 6-month patient:
1. dailyLogs has 180 date keys: TodaysNutritionSheet still loads fast?
2. healthMetrics has 50 lab uploads: chart components render? Memory leak?
3. savedPlans has 30 historical plans: list virtualization needed?
4. cravingsLogger 1000+ entries: aggregation/analytics still O(n)?
5. journalEntries 180 days: scroll perf in any history view?
6. localStorage usage approaching 4.5MB: quota warning fires?
7. weight history 180 entries: trend chart renders all without performance hit?

Tier C4 — RECIPE-LEVEL CLINICAL ACCURACY (10 min)
For each of the 19 recipes in RECIPE_LIBRARY:
1. Verify macros (kcal/protein/carb/fat) sum to plausible totals
2. Verify diet_safe flags are accurate (diabetes/cardiac/hypertension/pcos)
3. Verify ingredient list matches the description
4. Cross-check against Sir's PDF (basic-diet-chart.html, sample-diet-plan.html)
5. Spot-check 3 recipes: Greek Strapatsada, Foxtail Tabbouleh, Punjabi Paneer Bhurji — are the cuisine tags clinically aligned?
6. Verify NO sprouts/tofu/soy in any recipe
7. Verify zero-carb dinner enforcement (recipeContainsGrain helper actually blocks rice/wheat)

Tier C5 — LAB VALUE EDGE CASES (10 min)
1. HbA1c 14% (extreme): does plan upgrade urgency level?
2. HbA1c 4% (hypoglycemic — too low): does plan flag as concerning?
3. ALT 200+ (severe MASLD): adjust phase or warn?
4. Creatinine 2.5+ (renal): protein restriction kicks in?
5. K+ 6.0+ (hyperkalemia): which foods auto-removed?
6. Sodium 155+ mEq/L (hypernatremia from dehydration): water reminder boost?
7. Free T3 low + TSH high (hypothyroid): protein boost + iodine guidance?

Tier C6 — i18n COMPLETENESS FOR PERSONAS (5 min)
For each persona in their native language, count translated strings vs total visible:
1. Anita (English) — baseline 100%
2. रामकिशन (Hindi) — what %?
3. లక్ష్మీ (Telugu) — what %?
4. ರಾಜು (Kannada) — what %?
5. Vegan persona — defaults to English

For Telugu/Kannada gaps: which patient-facing screens have <50% translation?

Tier C7 — VENDOR & SUPPLY CHAIN (5 min)
1. Every npm package in dependencies: verify license is compatible (MIT/Apache/BSD)
2. Any transitively pulled GPL/LGPL packages?
3. Any abandoned packages (no commit in 2+ years)?
4. Any packages with known CVEs in current version?
5. Recipe data: sourced from Sir's book — verify no external citation copyright issue
6. Lesson HTML content: any text/image copied from copyrighted source?
7. Supplement product images in supplementsLibrary: any unlicensed images?

DELIVERABLE — SAVE TO: freebuff-conversations/round-28-CLINICAL-LONG-TERM-2026-05-26.md

Format:
1. VERDICT: CLINICALLY-SAFE / NEEDS-CLINICAL-REVIEW / UNSAFE
2. EXECUTIVE SUMMARY: total findings, top 5 clinical risks per persona
3. NUMBERED FINDINGS with file:line + code + clinical impact + fix
4. PER-PERSONA RISK MATRIX (5 personas × 7 tiers = 35 cells)
5. RECIPE-BY-RECIPE accuracy table (19 recipes × 6 checks)
6. LAB VALUE EDGE CASE table (7 scenarios × handling)
7. TOP 10 clinical fixes prioritized

TIME: 30-45 min. If short, prioritize C1 (drug interactions) + C2 (special populations).

Don't repeat R26/R27 findings. Focus on CLINICAL safety the engineering audits don't catch.

Go.
