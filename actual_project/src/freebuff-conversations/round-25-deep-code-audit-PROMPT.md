# Round 25 — DEEP CODE QUALITY & FUNCTIONAL AUDIT

You are running Round 25 of a locked external audit pattern on the Zoro NutriDiet codebase (`C:\Users\Drsri\Desktop\zoro-app`). 

**This is DIFFERENT from Round 24** (which was visual/clinical/typography). Round 25 focuses on **CODE QUALITY + FUNCTIONAL WORKING** — find what's broken, what's dead, what doesn't actually work.

## CONTEXT — Sir's Locked Rules (Same as Round 24)

1. **Single-axis rule**: Only excess CARBOHYDRATE is the enemy. Sat fat/eggs/ghee = FINE. FORBIDDEN: Mediterranean/PREDIMED/omega-3/anti-inflammatory drift framings.
2. **Legumes-as-primary BANNED**, **Tofu/soy BANNED**.
3. **NOT keto/paleo branded** — HFTR is Sir's OWN formula.
4. **Diet app NOT restaurant** — patient cooks at home.
5. **Light v1**: ZERO AI/API/cloud (OpenFoodFacts barcode DB only exception).
6. **4 personas + vegan**: Anita (Eng/Veg/T2D), रामकिशन (Hindi/Jain/Fatty Liver), లక్ష్మీ (Telugu/Veg/PCOS), ರಾಜು (Kannada/Non-veg/Post-MI).

## RECENT PATCH HISTORY (R44 latest)

- R34-R39: Visual overhaul + font swap (Public Sans → Inter + PJS) + typography sweep + Dashboard hex hygiene
- R40-R42: MEMORY checkpoint + session wrap
- R43: TodaysMealHero gold-standard polish (GettingStarted X removed, 4 Pillars compact, DailyLessonCard darker, JourneyHero matches)
- **R44**: Round 24 grand audit fixes (M-1 verified, M-2 138× text-[11px]→[12px] bulk sweep, M-3 mediterranean acceptable, M-5 omega-3 comment cleaned, supplementsLibrary Omega-3 products PENDING Sir's clinical decision)

## ROUND 24 RESULT (for context)

Verdict: PASS-WITH-NOTES, 0 CRITICAL, 7 MEDIUM (5 fixed in R44, 2 deferred), 2 LOW.

## AUDIT SCOPE — 8 TIERS (FUNCTIONAL FOCUS)

### Tier 1 — DEAD CODE & UNREACHABLE
1. **Dead components**: components imported but never rendered. Search all `import X from '...'` statements where `X` is a React component, then verify each is actually used in JSX.
2. **Dead helpers**: exported functions never called anywhere. Use cross-file grep — flag if export count > usage count.
3. **Dead variables**: declared but never read. `const x = ...` where `x` is never referenced after.
4. **Unreachable returns**: code after `return`, `throw`, or unconditional `break`/`continue`.
5. **`{false && ...}` blocks**: any leftover (R41 removed 292 lines, may be more).
6. **Dead imports**: `import X from 'lucide-react'` where X is in import list but no JSX usage. Spot-check 10 files (Dashboard, DietPlanDisplay, FeaturesHub, ProfileModal, LabReportIntake, SupplementAdvisor, BiologicalClockHero, TodaysMealHero, TodaysAction, JourneyHero).

### Tier 2 — BROKEN FUNCTIONS (LOGIC BUGS)
1. **useState/useEffect bugs**:
   - useState initializer reads localStorage with try/catch — verify catch handles error correctly, not silently swallowing.
   - useEffect missing deps that cause stale closures (especially in Dashboard, DietPlanDisplay, SavedPlans).
   - useEffect cleanup functions: verify timers (setTimeout, setInterval) are cleared.
   - State updates after unmount: verify async operations check isMounted or use AbortController.
2. **Race conditions**:
   - Multiple useState calls in same handler — verify they don't race.
   - Persist+load: e.g., dietPlanStorage saving while loading. Verify atomicity.
3. **Off-by-one errors**:
   - Date math: day 90 of journey — verify Date arithmetic doesn't drift.
   - Pagination: index >= length checks.
   - Array slicing: `slice(0, n)` vs `slice(0, n+1)` confusion.
4. **Stale state in event handlers**: any handler that references state directly instead of via setter callback.
5. **Number coercion**: parseInt without radix, parseFloat losing precision, NaN propagation through calculations.

### Tier 3 — STALE / OUTDATED CODE
1. **Old feature references**: code mentioning features removed in past patches:
   - `MorningBriefing` (removed R125 / Light v1)
   - `geminiService` (removed FIX-A2)
   - `GoogleGenAI` (removed FIX-A2)
   - `low_fat_friendly` (removed R197 Patch Round 6)
   - `tofu` references in active code (should only be in foodRules.ts BANNED list)
   - `sprouts` (removed R28)
   - `'Mediterranean style'` patient-facing text (removed R17)
   - `'halal'` / `'kosher'` filtering (clarified R26 — not needed since patient sources at home)
2. **Outdated TypeScript comments**: e.g., `// TODO: Sir to decide ...` for items already decided.
3. **Dead localStorage keys**: keys written but never read, or read but never written.
4. **Orphan files**: TS/TSX files in components/ that aren't imported anywhere.

### Tier 4 — FUNCTIONAL VERIFICATION (CRITICAL FEATURES)
Verify these flows actually work end-to-end by tracing the code paths:

1. **Diet Plan Generation**:
   - User enters profile → clicks Generate → diet plan appears
   - Verify: `generateLocalDietPlan` produces valid 7-day plan
   - Verify: dietPlanScorer scoring weights apply correctly
   - Verify: medical conditions filter applies (diabetes_safe, hypertension_safe, pcos_friendly, cardiac_friendly)
   - Verify: dietType filter applies (vegan path excludes meat/fish/eggs)
   - Verify: persistence works (save plan → reload → plan still there)

2. **Meal Logging (3 paths)**:
   - **VoiceMealLogger**: speak Hindi → parser extracts foods → mealAnalyzer calculates calories → log saved
   - **BarcodeScanner**: scan barcode → OpenFoodFacts API call → product found → log saved
   - **ChipMealLogger**: select chips → quick log → counts added correctly

3. **Lab Report OCR**:
   - Upload image → Tesseract.js parses → lab values extracted → validation runs → values saved to UserData

4. **90-Day Journey Progress**:
   - userData.startDate is set → JourneyHero shows correct Day X of 90
   - Phase calculation: Day 1-30 Clean, 31-60 Rebuild, 61-90 Maintain
   - Progress bars compute correct percentages

5. **Biological Clock Active Window**:
   - currentHour matches active.start <= hour < active.end
   - Crosses midnight correctly (e.g., gallbladder 23:00-01:00)
   - Next segment lookup wraps array boundary

6. **Sleep / Water / Fasting Trackers**:
   - Tap to add → state updates → persists to localStorage → reload shows correct count
   - Goal calculation (8 glasses water, 16h fast) doesn't break

7. **Reminders**:
   - Add reminder → shows in list → time picker works → notifications fire (or queued)

8. **Saved Plans**:
   - Generate plan → click Save → plan appears in SavedPlans
   - Open saved plan → reads from localStorage → DailyPlanCard renders all meals correctly
   - Delete plan → confirms → removes from list

9. **Profile Settings**:
   - Change name/diet/conditions → Save Changes → updates UserData
   - Language switcher: switch en→hi → body[data-lang] changes → Hindi labels appear
   - Theme toggle: light → dark → CSS variables update

10. **Doctor Report / Print**:
    - Generate doctor PDF → HTML produces correctly → all sections render → print preview works

### Tier 5 — DATA INTEGRITY
1. **localStorage corruption**:
   - JSON.parse without try/catch (will throw on corrupt data).
   - Migration paths: if old user has v1 schema, new v2 reader must handle gracefully.
   - Key naming: verify all keys use `zoro:` prefix (no naked keys colliding with browser).
2. **Default values**:
   - useState initializer that reads localStorage but returns wrong default on failure.
   - userData fields with optional `?` — verify all consumers check existence before accessing.
3. **Type guards**:
   - `typeof x === 'string'` checks before string ops.
   - Array.isArray() before .map() / .filter().
   - null/undefined checks on userData fields.

### Tier 6 — PERFORMANCE
1. **Unnecessary re-renders**:
   - useMemo missing on expensive computations (dietPlanScorer, mealParser).
   - Inline object/array literals in JSX (`<X data={{...}} />`) causing child re-renders.
   - Missing React.memo on pure components rendered in loops.
2. **Bundle size**:
   - Verify main bundle < 1MB minified (currently 909KB — borderline).
   - Find imports that should be lazy-loaded (heavy libraries like pdf-lib, Tesseract).
   - Find duplicate imports across chunks.
3. **Async issues**:
   - Awaits inside loops (should be Promise.all).
   - Synchronous heavy work blocking UI thread (lab parsing, plan generation).

### Tier 7 — UI/UX CORRECTNESS
1. **Loading states**: every async action should show a loader. Spot-check Generate Plan, OCR upload, BarcodeScanner.
2. **Error states**: every async action should handle failure gracefully.
3. **Empty states**: Saved Plans empty, Reminders empty, Meal Log empty — verify friendly copy + CTAs.
4. **Touch target enforcement**: 44×44px minimum. Spot-check sliders, pickers, chip selectors.
5. **Accessibility**: aria-label on icon-only buttons, role="alert" on warnings, aria-live on dynamic regions.

### Tier 8 — ARCHITECTURAL HEALTH
1. **Service layer purity**: services/*.ts should NOT import React. They should be pure functions.
2. **Component coupling**: components should not import each other in cycles. (FastingTracker → Dashboard → FastingTracker would be a cycle.)
3. **State management**: AppContext usage — verify reducers (if any) are pure, no side effects.
4. **Hooks rules**: no conditional hooks, no hooks in loops, hooks always called in same order.
5. **TypeScript strictness**: spot-check 5 .ts files for `any` usage. Each `any` should have a comment justifying it.

## DELIVERABLES

Save report to: `freebuff-conversations/round-25-deep-code-audit-2026-05-26.md`

Required format:
1. **Verdict**: PASS / PASS-WITH-NOTES / FAIL
2. **Per-tier table** (1-8): ✅/⚠️/❌ + 1-line summary
3. **Numbered findings** with severity (CRITICAL / HIGH / MEDIUM / LOW):
   - File:line
   - Issue description (what's broken / dead / outdated)
   - Why it matters (what user-facing impact, what dev impact)
   - Suggested fix (specific code change OR "remove" OR "refactor")
4. **TOP 10 actions** for immediate fix (prioritized by impact)
5. **Confidence score** for each major flow in Tier 4 (0-100% sure it works)

## TIME BUDGET
- Estimated audit time: 12-18 minutes
- Quota: ~15-20m acceptable

## KEY FOCUS

**This audit is meant to catch what 24 previous audits missed**:
- Functional bugs (Tier 2)
- Dead code lingering (Tier 1, 3)
- Features that "look right" but don't work (Tier 4)
- Performance footguns (Tier 6)

**NO need to verify**:
- Visual styling (Round 22+24 covered)
- Single-axis clinical rules (Round 24 verified clean)
- Font swap regressions (Round 23 + 24 covered)

Go.
