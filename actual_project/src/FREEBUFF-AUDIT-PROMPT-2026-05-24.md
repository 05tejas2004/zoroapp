# Freebuff External Audit Prompt — Round 9 (Day 3 end-of-day cumulative)

**Copy everything below this line into Freebuff:**

---

## Context

You are auditing **Zoro NutriDiet** — a React/TypeScript/Vite chronic-disease coaching PWA built by Dr. Srinivas Patel Punyala based on his book "Heal From The Root" (90-day reversal protocol). The app is **Light v1**: NO API integrations, NO Gemini/AI calls, NO cloud — fully local.

**Sir's LOCKED single-axis rule (2026-05-24):**
> "The only enemy is excess CARBOHYDRATE. Excess carb → liver de novo lipogenesis → cholesterol → arterial/hepatic deposition (Schwarz 2015). Saturated fat, eggs (with yolk), ghee, coconut oil, butter, paneer, A2 milk, mutton, fish, chicken — **all FINE per book**. Mainstream framings (Mediterranean diet, omega-3 emphasis, anti-inflammatory framing, low-saturated-fat warnings, cholesterol-cautious) are FORBIDDEN drift."

**4 personas to walk through:**
- **Anita** — 45F, English, vegetarian, T2 Diabetes, 70kg
- **रामकिशन** — 58M, Hindi, Jain, MASLD/fatty liver, 65kg
- **లక్ష్मੀ** — 32F, Telugu, vegetarian, PCOS, 75kg
- **ರಾಜು** — 62M, Kannada, non-veg, post-MI cardiac, 80kg

## Three patches shipped today (Day 3) — audit them all together

### Patch Round 6 — `low_fat_friendly` flag removed (mid-day)
- `data/recipeLibrary.ts` — field deleted from `LibraryRecipe` interface + all 14 recipes
- `services/dietPlanScorer.ts` — `lowFatFriendly` variable + isMASLD+lowFatFriendly scoring branch removed
- `cardiac_friendly` JSDoc rewritten to single-axis rule (NOT Mediterranean/omega-3/anti-inflammatory)

### End-to-End Diet Generator Rewrite (Task #205, evening)
- `types.ts` — added `nightTonic?: Meal` to `DailyPlan` interface
- `services/localDietService.ts` — major rewrite of:
  - `buildBreakfast` — now BOTH probiotic milk + zero-carb solid food (per-persona: eggs/paneer/Jain-paneer)
  - `buildLunch` — PDF-aligned protein list (paneer/mushroom/cottage cheese/black beans/eggs), optional carb skipped for diabetic/MASLD, single-axis vocabulary
  - `buildDinner` — completely rewrote: raw veg salad + rotating Vit C fruits (kiwi/orange/guava/papaya/jamun/green apple/pineapple/mosambi), Jain dinner before sunset
  - NEW `buildNightTonic` — 9 PM citrus juice + 30 ml EVOO
  - `buildLiquids` — drift cleanup ("anti-inflammatory phytonutrient" removed), 3-5 PM green leafy soup
  - `buildDailyPlan` — calls all 6 builders, adds nightTonic to dailyTotals
  - `generateLocalDietPlan` introduction — full rewrite with 8-slot structure + single-axis rule + cleanse schedule
- `components/DietPlanDisplay.tsx` — `generatePlanAsHtml` renders 6 slots including nightTonic; `DailyPlanCard` now has 6 tabs (Morning · Liquids · Lunch · Between · Dinner · 9 PM)
- 2 standalone reference files (NOT app-connected):
  - `public/basic-diet-chart.html`
  - `public/sample-diet-plan.html`

### Patch Round 8 — 4 CRITICAL patient-safety fixes (late evening)
- **ML-C1 Jain meal-log defense**: `data/indianFoodDatabase.ts` added 7 root-veg entries (onion, garlic, ginger, potato, carrot, radish, beetroot — with `jain_forbidden` tag); `services/mealAnalyzer.ts` added `JAIN_FORBIDDEN_ROOT_VEG_IDS` set + Jain branch detects via id OR tag
- **ML-C2 missing animal flesh**: `data/indianFoodDatabase.ts` added mutton, lamb, beef, pork, prawn, crab (multi-lang aliases)
- **ML-C3 BarcodeScanner diet check**: `components/BarcodeScanner.tsx` new `dietType` prop + `checkBarcodeCompliance` ingredients_text keyword scan + violation warning UI + "Add to log" button BLOCKED on violation; `components/MealLoggerHub.tsx` wires `derivedDietType`
- **ML-C4 PCOS as insulin-resistance**: `services/mealAnalyzer.ts` new `isInsulinResistanceCondition()` helper — diabetes/PCOS/PCOD/MASLD/NAFLD/metabolic-syndrome all trigger low-GI safety check
- **EX-C3 strength reps**: `data/metDatabase.ts` pushups/squats/pullups now have `unit:'repetitions'` + `minutesPerRep` (was causing 14× calorie over-count)

## Your audit task

**Read FULL files (not just grep). Walk all 4 personas through each user flow. Find what internal verification missed.**

### A. Single-axis rule compliance (Sir's specific concern)
Scan ALL code/comments/UI strings for forbidden drift vocabulary:
- "Mediterranean" (except cuisine label in cuisines.ts which is OK)
- "omega-3" / "omega 3" / "EPA" / "DHA"
- "anti-inflammatory" / "antiinflammatory"
- "cholesterol-cautious" / "cardiac-cautious"
- "low-sat-fat" / "low saturated fat"
- "PREDIMED" / "AHA guidelines" / "WHO guidelines" (used as authority over book)
- "egg cholesterol" / "yolk cholesterol" (in restrictive context)

Flag every drift instance with file:line + exact quote.

### B. Diet generator end-to-end walkthrough
For each of 4 personas, generate a 7-day plan (mentally trace through `generateLocalDietPlan`) and verify:
1. Morning has BOTH probiotic milk AND zero-carb solid food (eggs/paneer/Jain-paneer per persona)
2. Lunch has PDF-aligned protein list (mushroom/paneer/cottage cheese for veg; egg added for eggetarian; fish/chicken for non-veg)
3. Lunch optional carb is SKIPPED for diabetic/MASLD personas
4. Dinner is raw veg + Vit C fruits (NOT cooked protein)
5. 9 PM nightTonic slot is present (citrus + 30 ml EVOO)
6. NO Mediterranean/omega-3/anti-inflammatory in reasoning text
7. Jain dinner timed before sunset (5:30 PM)
8. Daily totals include nightTonic
9. `generatePlanAsHtml` renders all 6 slots including nightTonic
10. DailyPlanCard tabs show all 6 with icons

### C. Patch R8 meal-log persona walks
For रामकिशन (Jain):
- Voice log "मैंने प्याज़ खाया" → expect 🚨 Jain violation warning
- Voice log "garlic chutney" → expect violation
- Barcode scan beef-jerky product → expect violation + "Add to log" button BLOCKED
- Barcode scan plain dairy product → expect OK

For లక్ష్मੀ (PCOS):
- Voice log "white rice + samosa" → expect 🚨 needs_improvement (PCOS now triggers low-GI check)
- Quality grade should NOT be "good" for high-GI meals

For Anita (T2D):
- Voice log "20 pushups" → expect ~13 kcal NOT 140 kcal
- Voice log "30 surya namaskar" → expect ~75 kcal (already fixed)
- Voice log "15 squats" → expect ~3 kcal
- Voice log "10 pullups" → expect ~3.3 kcal

For ರಾಜು (post-MI):
- Barcode scan pork sausage → expect violation if dietType is Hindu/non_veg config

### D. Type safety + breakage check
- Run `tsc --noEmit` mentally — should be 0 errors
- Verify `dietPlan.nightTonic` is optional (older saved plans without nightTonic must not crash)
- Verify `MealType` union includes 'nightTonic' in DailyPlanCard
- Verify BarcodeScanner `dietType` prop is optional with a sane default (no violation if undefined)
- Verify `checkDietViolations` for non_veg returns empty (no false positives)

### E. Defense in depth checks
- Confirm `JAIN_FORBIDDEN_ROOT_VEG_IDS` AND `tags?.includes('jain_forbidden')` both work (either path catches)
- Confirm BarcodeScanner regex word boundary `\bonion\b` doesn't match "scallion" etc
- Confirm PCOS keywords cover both "PCOS" and "PCOD" (Indian usage)
- Confirm `checkIsDiabeticSafe` doesn't break on `conditions` being undefined/null/empty
- Confirm Jain dinner sunset timing doesn't break for non-Jain personas

### F. Architectural smells (out of scope but worth flagging)
- Old `data/recipes.ts` still used by `buildBreakfast` (probiotic_milk recipe) — coexists with new recipeLibrary
- `dietPlanScorer` scored picks now only appended to reasoning as "Variety pick today:" — not used as actual recipe ingredients (DE-C2/C3 architectural issue — partially mitigated but not fully fixed)
- `low_fat_friendly` documentation comment intentionally preserved in dietPlanScorer.ts (explains why removed — should stay)

## Output format

```
## Verdict: PASS / PASS-WITH-NOTES / FAIL

## A. Drift artifacts found (X items)
| File:Line | Pattern | Quote | Severity |
|---|---|---|---|

## B. Diet generator persona walkthroughs
| Persona | Pass/Fail | Specific issue if fail |
|---|---|---|

## C. Patch R8 persona walkthroughs
[Same table format]

## D. Type safety issues
[List]

## E. Defense-in-depth findings
[List]

## F. Architectural notes (informational)
[List]

## Top 5 priority fixes (if any)
[Ranked list]

## Final 1-liner verdict for Sir
[One sentence — can Sir trust this to ship to a real patient like रामकिशन?]
```

Be thorough but specific. No surface check — read full files. This is the 7th external audit in our locked pattern; previous 6 caught critical bugs internal verification missed (Gemini wiring, vite.config injection, pescatarian voice gap, R14 zero-grain, Jain root-veg gap, Mediterranean drift). Find what we missed this round.
