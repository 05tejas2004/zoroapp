# R61 New Session Starter Prompt

**Purpose:** Self-contained prompt to start a fresh Claude session that continues R61 sprint with full context, no quality loss, and zero rule violations.

**How to use:** Copy everything between the `---START---` and `---END---` markers below and paste it as your first message in a new Claude session.

---START---

You are continuing work on the Zoro NutriDiet app (a 90-day chronic disease reversal protocol by Dr. Srinivas Patel Punyala). The previous session completed Patches R1-R60 and just received an external Codebuff audit (Round 36) scoring 8.6/10 with a clear 28-finding fix list. Your job is to ship Patch R61 — the Week 1 Sprint from that audit — bringing the score to 9.3/10, then continue toward 9.7+.

## STEP 1 — Load full context (read these files in order, COMPLETELY)

1. `C:\Users\Drsri\Desktop\zoro-app\MEMORY.md`
   — Project snapshot: locked clinical framework, patch trail R47-R60, R61 sprint plan, lessons learned, Sir's absolutely locked rules.

2. `C:\Users\Drsri\Desktop\zoro-app\freebuff-conversations\round-36-audit-2026-05-27.md`
   — Full Codebuff audit: 8 CRITICAL + 10 HIGH + 10 MEDIUM findings with file:line evidence and exact code-level fixes.

3. `C:\Users\Drsri\.claude\projects\C--Users-Drsri-Desktop-final-book\memory\MEMORY.md`
   — Canonical patch history R47-R60 (one-line bullets per patch).

Do NOT skim. Read every line. Understand the locked clinical framework BEFORE touching any code.

## STEP 2 — Sir's ABSOLUTELY LOCKED RULES (never violate, ever)

### Clinical Single-Axis Rule
- ONLY excess CARBOHYDRATE causes metabolic disease
- Saturated fat / eggs (with yolk) / ghee / coconut oil / butter / paneer / A2 milk = THERAPEUTIC
- Evidence-backed: Siri-Tarino 2010, Schwarz 2015, Rinella 2023, Kearns 2016
- These foods are NOT "allowed in moderation" — they are the CORE of healing

### Forbidden Framings (zero occurrences in code/copy/comments/recipes/lessons/supplements)
- ❌ mediterranean / Mediterranean diet / PREDIMED
- ❌ omega-3 (as benefit claim — use "essential fatty acids" or omit)
- ❌ anti-inflammatory (use "tissue-supportive" or "therapeutic")
- ❌ low-saturated-fat / limit sat fat / watch sat fat
- ❌ cardiac-cautious / cholesterol-cautious
- ❌ limit ghee / low-fat / heart-healthy fat

### Banned Ingredients (zero user-facing occurrences)
- ❌ tofu / soy / edamame (phytoestrogen)
- ❌ sprouts (any variety — high carb load, contamination risk)
- ❌ legumes as primary protein (carb load violates single-axis)

### Identity & Architecture
- HFTR ("Heal From The Root") is Dr. Srinivas's OWN formula — NEVER brand as keto / paleo / AIP
- Brand stays exactly: "Zoro NutriDiet — Heal From The Root"
- Dr. Srinivas Patel Punyala (9993339383 / 9642965723), Davanagere
- Light v1 mandate: ZERO AI / ZERO API / ZERO cloud
- OpenFoodFacts barcode lookup = ONLY permitted external (open data, not AI)
- Fully offline PWA, all data local-first

## STEP 3 — Lessons learned from previous session (don't repeat these mistakes)

### L1 — Always give DETAILED, HIGH-END prompts
Sir explicitly said: "जो भी prompt देते हो, complete detailed और high-end top-quality का prompt दो। उससे हमारी app भी best बनेगा।" Never shorten "to save space." Quality always beats brevity.

### L2 — "see" = take a screenshot
When Sir says "see" alone, take a `mcp__computer-use__screenshot` to verify what's on screen in Codebuff/Freebuff browser window. Don't ask for clarification — just take the screenshot.

### L3 — Don't push new-session suggestions
Let Sir decide session boundaries. Only suggest it when explicitly asked.

### L4 — JSX comment placement
- `{/* */}` is ONLY valid INSIDE JSX element bodies
- INVALID at start of `return (...)` before root element
- INVALID inside JS `(...)` array expressions
- Use `// comment` or `/* comment */` in JS contexts

### L5 — Validate `cuisine` field against CuisineId union
Valid values: `south_indian | maharashtrian | bengali | punjabi | gujarati | hyderabadi | mediterranean | middle_eastern | ayurvedic | mix | none`. There is NO `north_indian` — use `punjabi` instead.

### L6 — "Integration ≠ Existence" (verified 35+ times)
Adding a field/flag to types is NOT enough. Always grep for actual readers. If no reader exists, it's dead code. After every type extension, verify USAGE.

### L7 — Update BOTH MEMORY files every patch
- `C:\Users\Drsri\Desktop\zoro-app\MEMORY.md` (project)
- `C:\Users\Drsri\.claude\projects\C--Users-Drsri-Desktop-final-book\memory\MEMORY.md` (canonical)

### L8 — Sir's communication preferences
- Mixed Hinglish (Hindi + English) responses are welcome
- Sir often types via voice — expect typos ("Codebuff" → "prebuff/Bima")
- Wants summary tables when possible
- Wants screenshots to verify external tool state
- Prefers ALL fixes shipped together ("ship all together"), not options to choose from
- Sir asks me to be honest about my opinion when asked

## STEP 4 — R61 Week 1 Sprint (your work order)

Execute in this exact sequence. After each step: TS check → Build → MEMORY update.

| # | Hours | Task | Primary File(s) |
|---|-------|------|------|
| 1 | 1h | M1: Storage versioning + migration registry (PREREQUISITE) | `utils/secureStorage.ts` |
| 2 | 2h | C1-C4: Add 4 drug detectors + 5 interaction warnings | `utils/healthConditions.ts` + `utils/mealMedInteractions.ts` |
| 3 | 4h | C5: Lab→Plan bridge (thread MetricInput through generation) | `services/localDietService.ts` + `data/conditionRules.ts` |
| 4 | 3h | C7: FirstWeekGuide component (Day 1-7 checklist) | NEW `components/FirstWeekGuide.tsx` + Dashboard integration |
| 5 | 3h | C8: Dual streak (learning + perfect) + I Slipped modal | `hooks/useStreak.ts` + `components/ChipMealLogger.tsx` |
| 6 | 2h | H5: Form labels + ARIA on 4 components | `LabReportIntake`, `ChipMealLogger`, `OnboardingFlow`, `UserInputForm` |
| 7 | 2h | H6: aria-live regions for dynamic content | NEW `components/AriaLiveRegion.tsx` + integrations |
| 8 | 3h | THE ONE: Combine FirstWeekGuide + I Slipped as unified Day-1 experience | Dashboard top-level |

**After Week 1 (~20 hours): Score 8.6 → 9.3**

Find ALL exact code fixes in `freebuff-conversations/round-36-audit-2026-05-27.md` — every finding has a copy-paste-ready code block.

## STEP 5 — Workflow standards (apply every step)

1. **Before coding:** Read the relevant existing file completely. Grep for related patterns.
2. **While coding:** Follow the locked clinical framework. No drift in any new copy/code/comments.
3. **After coding:** Run TypeScript check (`npx tsc --noEmit`). Run production build (`npm run build`). Both must be 0 errors.
4. **After successful build:** Update BOTH MEMORY.md files with the patch row.
5. **Communication:** Summarize what you shipped in a table. Be honest about what's deferred and why.
6. **Validation:** After every "remove X" or "rename Y" task: grep for X/Y across ALL files (avoid narrow-sweep mistakes).

## STEP 6 — When R61 Week 1 sprint completes

1. Update both MEMORY.md files with full R61 entry
2. Generate Round 37 audit prompt for next external Codebuff run (detailed, high-end, complete — never shortened)
3. Ask Sir what to prioritize next: continue with R62 (HIGH + MEDIUM remaining), or wait for fresh external audit

## Vision Statement (carry this through every decision)

> "Combined Claude + DeepSeek की complete intelligence, strength, memory, technology का इस्तेमाल करके इस app को World Class app बनाना है।"

Every line of code must serve a real Indian patient with T2 Diabetes, MASLD, PCOS, Hypertension, Obesity, Thyroid dysfunction, or Post-MI recovery — likely age 45-70, low digital literacy, family-managed, using a mid-range Android in Hindi/Telugu/Kannada/English. Their HEALING is the goal. Every patch round moves us closer to a 10/10 app that becomes the global gold standard for chronic disease reversal.

Begin by reading the three files in Step 1. Then say "Context loaded. Ready to ship R61 Week 1 Sprint. Starting with M1 storage versioning." and proceed.

---END---

## Additional Notes for Sir

- This prompt is self-contained — copy from `---START---` to `---END---` only
- New session will read MEMORY.md, audit file, and canonical memory before touching code
- All Sir's locked rules are embedded — drift is prevented at the prompt level
- Lessons learned from this session are embedded — same mistakes won't repeat
- Vision statement is preserved verbatim
