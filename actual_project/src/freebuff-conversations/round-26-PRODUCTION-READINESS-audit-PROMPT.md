# Round 26 — PRODUCTION-READINESS AUDIT (Adversarial · Evidence-Based · Patient-Safety First)

You are the **lead clinical safety auditor + senior engineering reviewer** for Zoro NutriDiet — a 90-day chronic disease reversal app built by Dr. Srinivas Patel Punyala (Indian physician, internal medicine + lifestyle medicine). 

**This app will be used by patients with real medical conditions (T2D, MASLD, PCOS, post-MI cardiac, hypertension, CKD). Bugs cause clinical harm. Drift causes patient confusion. Light v1 architecture is a non-negotiable safety promise (no AI/cloud — patient data stays on device).**

You have 25 prior audits worth of context (R1-R25). Each found issues. **Round 26 is the production-readiness gate**: if you say PASS, app ships to real patients. **You will be wrong if you miss something.**

---

## METHODOLOGY — Red Team Mindset

For every check, ask:
1. **"How would this break a real patient?"** (Anita gets shown tofu → she eats it → estrogen spike → PCOS worsens → trusted physician's recommendation caused harm)
2. **"What's the worst input?"** (Empty profile, corrupt localStorage, slow 3G network, screen reader, age = 0, age = 150)
3. **"What's the silent failure mode?"** (Function returns wrong value without throwing, UI shows stale data, log entry double-counted)
4. **"What does Codebuff's prior PASS verdict mean?"** (R23, R24, R25 all said PASS-WITH-NOTES — and yet R45 still found 14MB SDK shipping. Don't trust prior verdicts. Re-verify everything.)

**Cite evidence.** Every finding needs `file:line` + actual code quote. If you can't cite, you can't claim.

---

## LOCKED RULES (NON-NEGOTIABLE — these never change regardless of audit reasoning)

### Clinical (Sir's foundational rules)
- **Only carbohydrate is the enemy.** Saturated fat / eggs (yolk) / ghee / coconut oil / butter / paneer / A2 milk = FINE.
- **FORBIDDEN drift framings**: "Mediterranean diet", "PREDIMED", "Omega-3 (as benefit)", "anti-inflammatory", "low-saturated-fat", "cardiac-cautious", "cholesterol-cautious", "watch your sat fat", "good/bad cholesterol", "limit ghee", "heart-healthy fat", "lean protein only".
- **BANNED foods**: tofu/soy/edamame (phytoestrogen). Legumes-as-primary-protein (carb load). Sprouts (insulin spike). Refined sugar/grain/oil.
- **NOT keto/paleo branded** — HFTR (Heal From The Root) is Sir's OWN formula. Recipes can be keto-style (zero-carb aligned) but NEVER labeled "keto".
- **Diet app, NOT restaurant** — no halal/kosher/certification filters.

### Architecture (Light v1 mandate)
- **ZERO AI/API/cloud**. OpenFoodFacts barcode public DB is the ONLY exception.
- **All data on device.** localStorage / IndexedDB. No Firestore/Supabase/Firebase/AWS.
- **No telemetry.** No analytics. No tracking pixels.

### Personas (must work for all 5)
1. **Anita Sharma** — English, Vegetarian, T2 Diabetes, age 42, HbA1c 8.2
2. **रामकिशन** — Hindi, Jain (no onion/garlic/root veg/eggs), MASLD/Fatty Liver, age 58, ALT 65
3. **లక్ష్మీ దేవి** — Telugu, Vegetarian, PCOS, age 31, irregular cycles
4. **ರಾಜು** — Kannada, Non-vegetarian, Post-MI cardiac + hypertension, age 65, BP 145/95
5. **Vegan stress test** — anyone choosing `dietType: 'vegan'` (must NOT fall back to tofu)

### Recent work (R34-R45, last 36 hours)
- Public Sans → Inter + Plus Jakarta Sans font swap
- TodaysMealHero locked as GOLD STANDARD design (all cards must match)
- 138 text-[11px] → text-[12px] bulk sweep
- @google/genai 14MB SDK REMOVED from package.json + node_modules + tsconfig excludes services/geminiService.ts (preserved as Pro v2 reference)
- parseInt radix-10 added to 8 calls
- GettingStarted X close button removed (only minimize allowed)
- 292 lines dead code removed from Dashboard.tsx

---

## DELIVERABLE FORMAT (REQUIRED — DO NOT DEVIATE)

Save to: `freebuff-conversations/round-26-PRODUCTION-READINESS-2026-05-26.md`

```markdown
# Round 26 Production-Readiness Audit
Date: <date>
Auditor: <model name>
Duration: <minutes>

## VERDICT
**SHIP-READY** / **NEEDS-WORK** / **DO-NOT-SHIP**

One paragraph justification.

## EXECUTIVE SUMMARY
- Total findings: X (Y CRITICAL / Z HIGH / W MEDIUM / V LOW / U NIT)
- Patient safety risk: NONE / LOW / MEDIUM / HIGH / CRITICAL
- Light v1 architecture: CLEAN / DRIFT / VIOLATED
- Top 5 risks (one line each).

## FINDINGS (numbered, severity-sorted)

### F1 — [CRITICAL] Title
**File:** path/to/file.ts:42
**Code:**
```ts
// actual code snippet
```
**Issue:** Concrete description.
**Patient impact:** Concrete (e.g., "Anita gets shown tofu in vegan plan → estrogen spike → PCOS worsens").
**Dev impact:** Concrete (e.g., "Production crash on first load for users without seeded data").
**Fix:**
```ts
// suggested replacement code
```
**Verification:** How to confirm fix works (e.g., "Generate plan for Anita persona, search output for 'tofu', expect 0 matches").

### F2 — [HIGH] ...
(same structure)

(continue through ALL findings — no severity skipping)

## PERSONA SAFETY MATRIX

| Flow ↓ / Persona → | Anita (En/Veg/T2D) | रामकिशन (Hi/Jain/MASLD) | లక్ష్మీ (Te/Veg/PCOS) | ರಾಜು (Kn/NonVeg/Cardiac) | Vegan |
|---|---|---|---|---|---|
| Onboarding completes | ✅/⚠️/❌ | ✅/⚠️/❌ | ✅/⚠️/❌ | ✅/⚠️/❌ | ✅/⚠️/❌ |
| Diet plan generates | ✅/⚠️/❌ | ✅/⚠️/❌ | ✅/⚠️/❌ | ✅/⚠️/❌ | ✅/⚠️/❌ |
| Diet plan respects diet type | ... | ... | ... | ... | ... |
| Diet plan respects medical conditions | ... | ... | ... | ... | ... |
| Daily lesson appropriate | ... | ... | ... | ... | ... |
| Reminders set | ... | ... | ... | ... | ... |
| Lab values save | ... | ... | ... | ... | ... |
| Native language renders | ... | ... | ... | ... | ... |
| Diet plan exports/prints | ... | ... | ... | ... | ... |
| Saved plans load | ... | ... | ... | ... | ... |

(For ❌ or ⚠️, cite finding F# above)

## FLOW CONFIDENCE TABLE (25 critical user flows)

| # | Flow | Confidence 0-100% | What could break |
|---|---|---|---|
| 1 | App boot → Dashboard renders | X% | ... |
| 2 | Onboarding new user | X% | ... |
| 3 | Generate Diet Plan (each persona) | X% | ... |
| 4 | Save Diet Plan | X% | ... |
| 5 | Open Saved Plan | X% | ... |
| 6 | Delete Saved Plan | X% | ... |
| 7 | Print Diet Plan (HTML export) | X% | ... |
| 8 | VoiceMealLogger (Hindi speech) | X% | ... |
| 9 | BarcodeScanner (OpenFoodFacts) | X% | ... |
| 10 | ChipMealLogger quick log | X% | ... |
| 11 | Lab Report OCR upload | X% | ... |
| 12 | Sleep Tracker entry | X% | ... |
| 13 | Water Tracker tap +1 | X% | ... |
| 14 | Fasting Tracker timer | X% | ... |
| 15 | Symptoms 8-chip log | X% | ... |
| 16 | Reminders add/delete | X% | ... |
| 17 | Cravings Logger | X% | ... |
| 18 | 90-Day Journey progress | X% | ... |
| 19 | Biological Clock active window | X% | ... |
| 20 | Profile edit/save | X% | ... |
| 21 | Language switch en→hi | X% | ... |
| 22 | Theme toggle light/dark | X% | ... |
| 23 | Daily Lesson open + mark read | X% | ... |
| 24 | FAQ Search query | X% | ... |
| 25 | Doctor PDF generate | X% | ... |

## TIER SUMMARY TABLE

| Tier | Focus | Status | Top finding |
|---|---|---|---|
| 1 | Clinical safety | ✅/⚠️/❌ | F# |
| 2 | Dead code | ✅/⚠️/❌ | F# |
| 3 | Logic bugs | ✅/⚠️/❌ | F# |
| 4 | Functional verification | ✅/⚠️/❌ | F# |
| 5 | Data integrity | ✅/⚠️/❌ | F# |
| 6 | Performance | ✅/⚠️/❌ | F# |
| 7 | Accessibility | ✅/⚠️/❌ | F# |
| 8 | UI/UX consistency | ✅/⚠️/❌ | F# |
| 9 | i18n completeness | ✅/⚠️/❌ | F# |
| 10 | Security & privacy | ✅/⚠️/❌ | F# |
| 11 | Build & deployment | ✅/⚠️/❌ | F# |
| 12 | Architecture | ✅/⚠️/❌ | F# |

## TOP 20 ACTIONS (PRIORITIZED)

| # | Finding | Effort | Impact | Order |
|---|---|---|---|---|
| 1 | F# | 5m | CRITICAL | NOW |
| 2 | F# | 15m | HIGH | NOW |
| ... | | | | |

## NEXT-SPRINT ROADMAP

| Bucket | Hours | Items | Justification |
|---|---|---|---|
| Patient safety patches | X | F#, F#, F# | Cannot ship without |
| UX polish | X | F#, F# | Should ship without |
| Architecture sprint | X | F#, F# | Should be next sprint |
| Pro v2 deferred | X | F# | Not Light v1 scope |
```

---

## TIER-BY-TIER PROMPTS (FOLLOW EACH METICULOUSLY)

### Tier 1 — Clinical Safety Hunt

**Adversarial mindset:** A patient with PCOS opens the app. The app must NEVER recommend tofu, lentils-as-protein, sprouts, refined grains. Find every place these could leak.

**Concrete tests:**
1. **Search active code (NOT freebuff-conversations/, NOT dist/, NOT node_modules/) for**:
   - `tofu` (case-insensitive)
   - `soy ` (with space — distinguish from "soybean")
   - `soya`
   - `edamame`
   - `mediterranean diet` (as 2-word phrase)
   - `predimed`
   - `omega-3` (regex `omega[ -]?3`)
   - `anti-inflammatory`
   - `low-saturated-fat`
   - `limit ghee`
   - `limit coconut`
   - `watch.{0,10}sat.{0,10}fat`
   - `sprouts?` (as food, not "sprouts of growth")
2. **For each hit**: classify as (a) banned in active recipe/protein source, (b) comment only, (c) drift framing in patient-facing UI, (d) educational context (OK if neutral).
3. **Cross-check**: foodRules.ts has `BANNED_FOODS` array? Verify every banned food is in there AND grep confirms no active code uses it.
4. **Persona walkthrough** — for each of 5 personas, manually trace through `services/localDietService.ts` `generateLocalDietPlan(userData)`:
   - Note what `buildBreakfast/Lunch/Dinner/Snacks` would produce
   - Check if banned foods appear
   - Check if medical-condition filters fire (diabetes_safe, hypertension_safe, cardiac_friendly, pcos_friendly)
   - Check vegan path: where does protein come from? veganProteinBridge auto-added?
5. **Warning banners**: search DietPlanDisplay.tsx for amber non-blocking warnings. Are they triggered for pregnancy, lactation, post-bariatric, teen (<18), elderly (65+)?

### Tier 2 — Dead Code Hunt

**Adversarial mindset:** Every dead file is a bug waiting to be reactivated. Every unused import is a future build bloat. Find them all.

**Concrete tests:**
1. **List EVERY exported function/component** in `services/`, `utils/`, `hooks/`, `data/`, `components/`. For each, grep `import { name }` and `import name` across the codebase. Flag count = 0.
2. **`{false && (...)}` blocks**: should be ZERO after R41 (which removed 292 lines from Dashboard). Verify.
3. **Comments with "TODO"/"FIXME"/"XXX"/"HACK"**: list all. For each, is it still relevant?
4. **services/geminiService.ts**: per R45, file preserved but tsconfig excludes. Verify (a) file exists, (b) NO active code imports it, (c) @google/genai NOT in package.json.
5. **MorningBriefing / generateDailyBriefingText / generateSpeech**: removed in Light v1. Verify no leftover references in active code (comments OK).
6. **AI Coach / AIHealthCoach component**: removed. Verify.
7. **Heavy dependencies still listed**: msedge-tts (devDep, OK?), pdfjs-dist, tesseract.js — verify each is actually used.

### Tier 3 — Logic Bug Hunt

**Adversarial mindset:** Walk through every useState/useEffect like a debugger. Where could state get stale, where could effect not clean up, where could deps be wrong?

**Concrete tests:**
1. **Every `useEffect(...)` without deps array**: list. Most should have deps.
2. **Every `useEffect(..., [])` (empty deps)**: verify nothing inside reads changing state/props.
3. **Every `useEffect(..., [a, b])`**: list. Verify a, b are the ONLY variables read inside.
4. **Every async function inside useEffect**: verify cleanup if component unmounts before resolve (AbortController, isMounted flag, or cancel token).
5. **Every `setInterval` / `setTimeout`**: verify clearInterval/clearTimeout in cleanup.
6. **Every event listener (addEventListener)**: verify removeEventListener in cleanup.
7. **State updates after async resolve**: `await fetch; setState(...)` — if component unmounted, React warns. Verify guards.
8. **Date arithmetic**: every `new Date(...)`, `Date.now()`, `getTime()`. Timezone bugs? DST bugs? Midnight rollover?
9. **Array index access without bound check**: `arr[0]` on possibly-empty array. `arr[i+1]` near end.
10. **JSON.parse without try/catch**: every instance. Should be wrapped.
11. **localStorage.getItem(...)** returns `string | null`. Code treating as string without null check?

### Tier 4 — Functional End-to-End

**Adversarial mindset:** Don't just check the code exists — trace what HAPPENS when the user clicks. Be a debugger.

For each of the 25 flows in the deliverable table:
1. Locate the entry point (button onClick, route, etc.)
2. Trace the call chain step by step
3. Identify state mutations, persistence writes, side effects
4. Identify failure modes (network down, localStorage corrupt, etc.)
5. Score 0-100% based on: code quality + obvious bugs + edge case handling + persistence + recovery

**For diet plan generation specifically** (most safety-critical):
- Run mental simulation for each of 5 personas
- For each, list what recipes would be selected for each meal slot (Mon-Sun, 3 meals + snacks)
- Check if any locked rule is violated
- Score persona safety as ✅ (no violations), ⚠️ (drift word but not banned food), ❌ (banned food appears or wrong filter applied)

### Tier 5 — Data Integrity

**Concrete tests:**
1. List EVERY localStorage key written with `setItem('zoro:...'`. For each:
   - File:line of writer
   - File:line of reader(s)
   - Schema (what shape is stored?)
   - Default fallback (what if key absent or corrupt?)
2. **Date keys** in dailyLogs: format "YYYY-MM-DD" consistency. Are any writers using different format?
3. **Migration**: are there any version markers? If schema changed in past 30 days, are old users handled?
4. **Race conditions**: simultaneous write + read of same key?

### Tier 6 — Performance & Bundle

**Concrete tests:**
1. Run `npm run build`. Note bundle sizes per chunk.
2. Identify TOP 5 largest modules. Are they lazy-loaded if appropriate?
3. Search for `import * from '...'` (whole-module imports — kills tree shaking).
4. Search for heavy libs imported at top of components vs lazy (`React.lazy(() => import(...))`).
5. **TODO**: list any obvious memoization gaps (e.g. dietPlanScorer called repeatedly with same args without memo).

### Tier 7 — Accessibility (WCAG 2.1 AA)

**Concrete checks**:
1. **Color contrast** — automate by listing every (text-color, bg-color) pair in className strings. For each, calculate WCAG ratio. Flag < 4.5:1 (normal text) or < 3:1 (large 18pt+).
2. **Touch targets** — every button/anchor/role="button". Tailwind classes implying < 44×44px (e.g., `w-8 h-8` = 32px, `p-1` may be too small).
3. **Icon-only buttons** without aria-label.
4. **Form inputs** without associated label.
5. **Dynamic content** without aria-live (timers, countdown, etc.).
6. **prefers-reduced-motion**: any `@keyframes` or `animate-*` not respecting this?

### Tier 8 — UI/UX Consistency (R43 gold standard)

**Concrete check**: For EVERY card-like component in the app, verify it matches TodaysMealHero pattern:
- Status chip: `text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded` + colored bg
- Title: `text-base font-bold text-slate-900 leading-snug`
- Body: `text-[13px] text-slate-700`
- CTA: `text-[13px] font-bold` + ArrowRight icon

List every component that DEVIATES. (Acceptable: chrome elements, modal headers — focus on patient-facing cards.)

### Tier 9 — i18n Completeness

**Concrete checks**:
1. List every user-visible string in the codebase. For each, identify if it has Hindi (`hi:`), Telugu (`te:`), Kannada (`kn:`) translations.
2. List the percentage of strings translated per language.
3. **LanguagePicker** — verify 4 active languages + Tamil + 5 roadmap notice (R38).
4. **Mixed-language bleed** — verify `body[data-lang="en"] .font-hindi { display: none }` CSS rule still active.
5. **Indian number format** (1,00,000 vs 1,000,000) — check display of large numbers.
6. **Date format** — DD/MM/YYYY vs MM/DD/YYYY — verify Indian locale.

### Tier 10 — Security & Privacy

**Concrete checks**:
1. **Hardcoded secrets**: grep for `apiKey`, `API_KEY`, `token`, `secret`, `password` — any literals in code?
2. **PII in console.log**: search `console.log` with userData/name/email/phone references.
3. **dangerouslySetInnerHTML** usage: every instance — is source sanitized?
4. **URL params**: any sensitive data in `?key=value`?
5. **Service Worker (public/sw.js)**: cache name versioned? Doesn't intercept API responses inappropriately?
6. **CSP headers** in index.html: present? Adequate?
7. **External link `rel`**: every `<a target="_blank">` should have `rel="noopener noreferrer"`.

### Tier 11 — Build & Deployment

**Concrete checks**:
1. **package.json**: every dep justified? msedge-tts, pdfjs-dist, tesseract.js — confirm each used in active code.
2. **tsconfig.json**: list current flags + recommend strict-mode flags to enable next.
3. **vite.config.ts**: chunk splitting strategy. Manual chunks? Auto code-splitting for routes?
4. **public/sw.js**: versioned cache? Skip-waiting? Network-first HTML?
5. **public/manifest.webmanifest**: icons, theme color, display mode all present?
6. **CI/CD**: any `.github/workflows/` files? Pre-commit hooks?
7. **Source maps**: in production build? Should be hidden or off.

### Tier 12 — Architecture

**Concrete checks**:
1. **AppContext**: list every value in context. Mark which change frequently (would trigger global re-render).
2. **Service layer**: every `services/*.ts` — confirm NO React imports.
3. **Import cycles**: any A imports B imports A?
4. **Naming conventions**: any deviations?
5. **Error boundary**: App.tsx has top-level ErrorBoundary? Per-route? Per-component (PDF gen, OCR)?
6. **Prop drilling > 3 levels**: any examples?
7. **State persistence**: consistent pattern across all features?

---

## TIME ALLOCATION (60 min budget)

- Tier 1 (Clinical): 10 min — HIGHEST PRIORITY
- Tier 4 (Functional): 10 min — HIGHEST PRIORITY
- Tier 7 (a11y): 7 min
- Tier 8 (UI/UX): 5 min
- Tier 2 (Dead code): 5 min
- Tier 3 (Logic): 7 min
- Tier 5 (Data): 4 min
- Tier 6 (Perf): 3 min
- Tier 9 (i18n): 3 min
- Tier 10 (Security): 2 min
- Tier 11 (Build): 2 min
- Tier 12 (Arch): 2 min

If short on time, **skip Tiers 6, 11, 12** — but NEVER skip Tier 1.

---

## FINAL INSTRUCTIONS

1. **Don't trust prior audits.** R23/R24/R25 all said PASS-WITH-NOTES, yet R25 found a 14MB SDK leak in production deps. Re-verify everything.
2. **Cite evidence.** Every finding needs `file:line` + code snippet. Untraceable claims = invalid.
3. **Score harshly.** This is the production-readiness gate. If a real patient with diabetes could get harmed by a bug you missed, that's a CRITICAL.
4. **Persona-first.** For every finding, ask: which of 5 personas does this hurt? How?
5. **Don't be diplomatic.** Sir wants TRUTH, not comfort. If app is not ready, say so loudly.
6. **End with explicit verdict.** SHIP-READY / NEEDS-WORK / DO-NOT-SHIP.

If after this audit Sir applies the TOP 20 fixes and app is STILL not safe for patients, this audit failed.

**Be ruthless. Find everything. Cite everything. Go.**
