# Round 26 — ULTIMATE EXHAUSTIVE AUDIT (FIND EVERYTHING)

You are running Round 26 — the MOST AGGRESSIVE, MOST THOROUGH audit ever performed on the Zoro NutriDiet codebase (`C:\Users\Drsri\Desktop\zoro-app`).

**This is the FINAL audit before release readiness check.** Previous 25 audits found issues. We need to find EVERYTHING that remains. Sir's directive: **"कुछ भी ऐसा मत छोड़ो जो perfect app में जो भी रहना है"** — leave NOTHING that a perfect app shouldn't have.

## YOUR MANDATE

1. **Be RUTHLESS.** Flag every issue, no matter how minor.
2. **Be EXHAUSTIVE.** Inspect every file, every function, every component, every helper, every type, every condition.
3. **Verify FUNCTIONALITY.** Trace every user flow end-to-end. Don't just check code exists — verify it WORKS.
4. **Question EVERYTHING.** If something looks suspicious, dig deeper.
5. **No mercy.** Even comments, naming, dead code, sub-optimal patterns — call them out.
6. **Persona stress-test.** Run each feature mentally against all 4 personas + vegan stress test.

If after this audit you say "PASS clean", we should be able to ship to production without fear.

---

## CONTEXT — Sir's Locked Rules

1. **Single-axis rule** (foundational, NEVER violate): Only excess CARBOHYDRATE is the enemy. Saturated fat, eggs (yolk), ghee, coconut oil, butter, paneer, A2 milk = FINE. **FORBIDDEN drift framings**: Mediterranean (as diet, not as cuisine tag) / PREDIMED / omega-3 (as benefit, not as product) / anti-inflammatory / low-saturated-fat / cardiac-cautious / cholesterol-cautious / "limit ghee" / "watch sat fat".
2. **Legumes-as-primary-protein BANNED** (carb load). Tofu/soy BANNED (phytoestrogen). Sprouts BANNED.
3. **NOT keto/paleo branded app** — HFTR is Sir's OWN formula. Recipes can include keto-style (zero-carb aligned) but NEVER brand as "keto".
4. **Diet plan app, NOT restaurant** — patient cooks at home. No halal/kosher filters needed.
5. **Light v1 architecture: ZERO AI/API/cloud** (OpenFoodFacts barcode DB is the ONLY exception).
6. **4 personas + vegan stress-test mandatory**:
   - Anita Sharma (English, Veg, T2 Diabetes, age 42)
   - रामकिशन (Hindi, Jain, Fatty Liver/MASLD, age 58)
   - లక్ష్మీ దేవి (Telugu, Veg, PCOS, age 31)
   - ರಾಜು (Kannada, Non-veg, Post-MI, age 65)
   - + Vegan stress test (anyone with dietType: 'vegan')

## RECENT PATCH HISTORY (R45 latest)

R34-R39: Visual overhaul + Public Sans → Inter + PJS swap + typography sweep + Dashboard hex hygiene
R40-R42: MEMORY checkpoint + session wrap
R43: TodaysMealHero gold-standard polish (GettingStarted X removed, 4 Pillars compact, DailyLessonCard darker, JourneyHero matches)
R44: Round 24 grand audit fixes (M-1 verified, M-2 138× text-[11px]→[12px] bulk sweep, M-3 mediterranean acceptable, M-5 omega-3 comment cleaned)
R45: **Round 25 CRITICAL fixes** — @google/genai 14MB SDK REMOVED from package.json + node_modules + package-lock + tsconfig excludes geminiService.ts. parseInt radix-10 added to 8 calls.

**Last verdict**: Round 25 = Codebase health B- (47 findings, top 5 critical addressed in R45)

---

## AUDIT SCOPE — 12 TIERS (NUCLEAR-LEVEL THOROUGHNESS)

### Tier 1 — CLINICAL SAFETY (ZERO TOLERANCE)
**For every file, every string, every comment**:
1. Search every `*.ts`, `*.tsx`, `*.html`, `*.md` for FORBIDDEN drift words: `mediterranean diet`, `mediterranean style`, `predimed`, `omega-3` (as benefit), `anti-inflammatory diet`, `low-saturated-fat`, `cardiac-cautious`, `cholesterol-cautious`, `limit ghee`, `limit coconut oil`, `watch saturated fat`, `heart-healthy fat`, `good cholesterol`, `bad cholesterol`. Count exact hits.
2. Search for BANNED foods in active recipes: `tofu`, `soy `, `soya`, `edamame`, `lentil` (as main protein), `chana` (as main protein), `rajma`, `chickpea` (as main protein), `sprout`, `moong sprout`. Flag each location.
3. **Persona simulator** — For each persona, trace what diet plan they would actually get:
   - Anita (T2D + Veg): Should filter `diabetes_safe: true` + `dietType: veg`. Verify scorer respects this.
   - रामकिशन (Jain + MASLD): Jain excludes root veg + onion + garlic. MASLD requires `cardiac_friendly` boost. Trace through buildDailyPlan.
   - लక్ष్मీ (Veg + PCOS): Should get `pcos_friendly: true` recipes preferentially.
   - ರಾಜು (Non-veg + Post-MI): Should get `cardiac_friendly: true` + `hypertension_safe: true`.
   - Vegan: Verify veganProteinBridge auto-added. Verify NO tofu/legume fallback.
4. **PCOS-as-IR consistency**: `isInsulinResistanceCondition` in utils/healthConditions.ts must cover PCOS. Verify all consumers (mealAnalyzer, TodaysMealHero, DietPlanDisplay) use it.
5. **Pregnancy/lactation/post-bariatric warning banners** — verify they fire for the right conditions (regex match).
6. **Zero-grain dinner enforcement** — buildDinner should NEVER produce a recipe containing rice/wheat/oat/millet/jowar/bajra/ragi/foxtail/etc. Trace recipeContainsGrain helper.

### Tier 2 — DEAD CODE & UNREACHABLE PATHS
1. **List EVERY exported function** in services/*.ts and utils/*.ts. For each, grep usages. Flag any with 0 usages.
2. **List EVERY component** in components/**/*.tsx. For each, grep `import X` references. Flag any with 0 usages.
3. **Search for `{false && (...)}`** patterns — should be zero after R41.
4. **Search for `if (false)`, `while (false)`, conditional returns that can never execute**.
5. **Unused destructured props/state**: `const { a, b } = obj` where `b` is never used.
6. **Unused imports**: spot-check 20 most-modified files for icon/component imports that never appear in JSX.
7. **Orphan files**: any `.ts` / `.tsx` file in src that's not imported by any other file (excluding entry points + types).
8. **Dead localStorage keys**: list every key written via `localStorage.setItem('zoro:...'`. For each, find readers. Flag write-only.

### Tier 3 — BROKEN LOGIC (HUNT EVERY BUG)
For EVERY useState/useEffect/useMemo/useCallback in the codebase:
1. **Stale closures**: handler references state variable instead of setter callback. List file:line for each.
2. **Missing deps**: useEffect/useMemo/useCallback dependency arrays missing variables read inside. ESLint react-hooks/exhaustive-deps style.
3. **Race conditions**: multiple setState in sequence without batching. Async ops without cleanup.
4. **Off-by-one**: every `length - 1`, `< length` vs `<= length`, `slice(0, n)` usage.
5. **Number coercion bugs**: `+x` where x might be undefined → NaN. `parseInt` without radix (should be zero after R45 — verify).
6. **Date math**: every `new Date()` usage. Verify timezone safety. Verify day calculation in JourneyHero matches user's local midnight.
7. **String comparison**: case-sensitivity bugs (`.toLowerCase()` missing).
8. **Boolean coercion**: `if (count)` where count could be NaN, `if (str)` where str could be empty.

### Tier 4 — FUNCTIONAL END-TO-END VERIFICATION (CRITICAL FLOWS)
Trace each flow line-by-line. **Provide confidence score 0-100% AND list every assumption.** Test each persona where applicable.

1. **App boot** → load profile → Dashboard renders → all 4 tabs accessible
2. **Onboarding new user** → name/age/diet/goal → save → Dashboard appears
3. **Generate Diet Plan** (each persona):
   - Anita: produces 7-day plan with diabetes_safe veg recipes
   - रामकिशन: produces Jain-safe (no onion/garlic/root veg) MASLD plan
   - లక్ష్మీ: PCOS-friendly veg plan
   - ರಾಜು: cardiac+hypertension non-veg plan
   - Vegan: produces vegan plan with veganProteinBridge, no tofu
4. **Save Diet Plan** → appears in SavedPlans
5. **Open Saved Plan** → DailyPlanCard renders all meals (including veganProteinBridge if vegan)
6. **Delete Saved Plan** → confirmation → removed from list
7. **Print Diet Plan** → HTML generates → opens in new window → all meals visible → print preserves colors (R34 fix)
8. **VoiceMealLogger** → speak Hindi "मैंने रोटी दाल खाई" → mealParser extracts items → mealAnalyzer calculates calories → log saved → appears in dailyLogs
9. **BarcodeScanner** → scan EAN-13 → OpenFoodFacts API call → product found → per-100g calorie calculated (R213 HC-3 fix) → log saved
10. **ChipMealLogger** → select 3 chips → quick log button → counts added to today
11. **Lab Report Upload** → image → Tesseract OCR → labParser extracts HbA1c/lipids/creatinine → validation runs → values saved to userData.healthMetrics
12. **Sleep Tracker** → enter bedtime → adherence calculated (golden window 8:30 PM - 11 PM) → persisted
13. **Water Tracker** → tap +1 glass 8 times → persists → loads on refresh → goal banner shows "Goal reached"
14. **Fasting Tracker** → enter last meal time → calculates hours since → stage banner (Glycogen depletion / Ketosis / Autophagy)
15. **Symptoms** → tap 8 symptom chips → severity 0-10 → persists per-day
16. **Reminders** → add reminder with time → list updates → persists
17. **Cravings Logger** → log craving with intensity → counter increments → analytics view
18. **Journey calculation** → userData.startDate "2026-05-21" → today's day-of-90 = correct integer → phase boundary (1-30 Clean / 31-60 Rebuild / 61-90 Maintain) accurate
19. **Biological Clock**: current hour matches active organ window. Crosses midnight correctly.
20. **Profile changes** → edit name/diet → Save Changes → userData updates → re-renders affected screens
21. **Language switch** en→hi → body[data-lang] updates → Hindi labels appear → Hindi font loads
22. **Theme toggle** light→dark → CSS variables update → all components render dark variant correctly
23. **Daily Lesson** → opens LessonModal → audio plays (if MP3 present) → mark as read → persists
24. **FAQ Search** → search "diabetes" → returns relevant lessons → no AI/API call
25. **Doctor PDF** → generates → contains all sections → print-ready

For EACH of the above 25 flows, give confidence 0-100% AND list what could break (test brittleness).

### Tier 5 — DATA INTEGRITY & SCHEMA
1. **Every localStorage key**: list all `localStorage.setItem('zoro:...')` writes. For each, the matching read should `JSON.parse` inside try/catch.
2. **Schema drift**: if userData has been extended over time, old users may not have new fields. Each component reading userData.X should default-handle missing.
3. **Migration paths**: any breaking schema change should have a migration. Spot-check for version markers.
4. **Type safety on persisted data**: data from localStorage is `unknown`. Every reader should validate shape (not just JSON.parse).
5. **dailyLogs structure**: keys are dates "YYYY-MM-DD". Values are arrays. Verify all writers/readers respect this.
6. **Date boundaries**: midnight rollover — does today's logs flip at 00:00 user local time? Or UTC?

### Tier 6 — PERFORMANCE & BUNDLE
1. **Bundle size**: main bundle target < 800KB minified (currently 909KB). Identify the biggest lazy-loadable chunks.
2. **Initial paint**: trace what runs on App.tsx mount before first render. Anything heavy there is bad.
3. **Re-render storms**: any state in AppContext that changes frequently triggering all consumers? List candidates.
4. **useMemo coverage**: identify expensive computations missing memoization.
5. **List virtualization**: Lessons, Recipes, Saved Plans — long lists. Are they virtualized? If not, scroll perf may degrade past 50 items.
6. **Image optimization**: any raw image imports without lazy loading or WebP fallback?
7. **CSS bloat**: Tailwind purge config — is it tight? Any unused CSS shipping?
8. **Async work blocking UI**: labParser, mealAnalyzer, dietPlanScorer — are they sync? Heavy sync work in event handlers causes jank.

### Tier 7 — ACCESSIBILITY (WCAG 2.1 AA EXHAUSTIVE)
1. **Color contrast** — list every text/background combination in components. Test each against WCAG AA 4.5:1 (normal) / 3:1 (large 18pt+).
2. **Touch targets** — every interactive element must be ≥ 44×44px. Spot-check all chips, dots, FABs, swiper indicators.
3. **Keyboard nav** — every interactive element reachable via Tab. Focus rings visible. Skip link works.
4. **Screen reader** — aria-label on icon-only buttons. role attributes on custom widgets. aria-live on dynamic regions (countdown timers, fasting hours, journey day).
5. **Heading hierarchy** — h1 → h2 → h3 monotonic on each screen.
6. **Form labels** — every input has associated label (<label for> or aria-label).
7. **Color-only signaling** — never rely on color alone (red error must also have icon/text).
8. **Reduced motion** — `prefers-reduced-motion` honored for animations.

### Tier 8 — UI/UX CONSISTENCY
1. **R43 gold standard** (TodaysMealHero pattern): every card should match. Re-verify:
   - Status chip: text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded + colored bg
   - Title: text-base font-bold text-slate-900 leading-snug
   - Body: text-[13px] text-slate-700
   - CTA: text-[13px] font-bold + ArrowRight 3.5px
2. **Spacing**: 4/8/12/16/24px grid. Any one-off values?
3. **Border radius**: 8/12/16/24px standard. Any one-offs?
4. **Shadow**: shadow-sm / shadow-md / shadow-lg. Any inline shadows?
5. **Color palette**: every color should be from Tailwind palette. Any hex literals outside R39 deferred list?
6. **Loading states**: every async action shows a loader. Identify any silent waits.
7. **Error states**: every async action handles failure gracefully. Identify any unhandled promise rejections.
8. **Empty states**: every list/grid that can be empty has friendly empty state + CTA.
9. **Success feedback**: every save/log/submit gives visible confirmation.
10. **Mobile layout**: 412×915 viewport — no horizontal scroll, no clipped text, no inaccessible CTAs.

### Tier 9 — INTERNATIONALIZATION (i18n COMPLETENESS)
1. **Hindi coverage**: every patient-facing string should have hi: counterpart in active languages. List any monolingual EN strings missing Hindi.
2. **Telugu coverage**: same — list TE gaps.
3. **Kannada coverage**: same — list KN gaps.
4. **Font rendering**: verify Tiro Devanagari (Hindi), Noto Sans Telugu, Noto Sans Kannada all load. Test for Tofu (☐) fallback symbol.
5. **Mixed language bleed**: with body[data-lang="en"], Hindi text should be hidden (R136 fix). Verify CSS rule works.
6. **Date formatting**: locale-aware? hi-IN format for Hindi users?
7. **Number formatting**: thousands separator (1,000 vs 1.000) — Indian users expect Indian system (1,00,000).
8. **Recipe names in regional languages**: should include native script + English.
9. **LanguagePicker roadmap notice** (R38) — Tamil + 5 more — still displayed?

### Tier 10 — SECURITY & PRIVACY
1. **No hardcoded secrets**: no API keys, tokens, passwords in source. Grep for common patterns.
2. **No PII leaks**: no console.log of userData, healthMetrics, names. Spot-check 10 files.
3. **localStorage encryption**: should health data be encrypted? Currently plain JSON. Acceptable for Light v1?
4. **XSS prevention**: any dangerouslySetInnerHTML usage? Verify all sources are sanitized.
5. **URL params**: any sensitive data in query strings? URL params logged in browser history.
6. **External links**: any links opening in new tab should have rel="noopener noreferrer".
7. **CSP / security headers**: any meta tags missing? Vite preview / serve has appropriate headers?
8. **Service Worker**: doesn't cache PII responses. Doesn't intercept API calls inappropriately.

### Tier 11 — BUILD & DEPLOYMENT HEALTH
1. **package.json audit**: every dependency justified? Any unused? (After R45, @google/genai gone.)
2. **devDependencies vs dependencies** split correct?
3. **tsconfig.json strictness**: current settings vs ideal. List specific flags to enable next.
4. **Vite config**: chunk splitting, manual chunks, code splitting for routes/heavy components.
5. **Service Worker (public/sw.js)**: versioned cache name? Skip-waiting? Network-first for HTML, cache-first for assets?
6. **PWA manifest**: icons present? Theme color? Start URL? Display mode?
7. **CI/CD**: any GitHub Actions / pre-commit hooks? Should there be?
8. **Source maps in production**: leak info — should be disabled or hidden.
9. **Console.log in production**: should be stripped or behind DEV flag.
10. **Console.error noise**: catch blocks that swallow errors — log them visibly.

### Tier 12 — ARCHITECTURAL HEALTH (DEEP)
1. **AppContext purity**: what state lives there? Any frequent-update state causing global re-renders?
2. **Custom hooks consistency**: useStreak, useFastingWindow, useCravingsLogger, etc. — do they follow same patterns?
3. **Service layer separation**: services/*.ts should be pure (no React imports). Verify.
4. **Type sharing**: types.ts central. Any duplicate type definitions across files?
5. **Component coupling**: import cycles between components. Verify none.
6. **Naming conventions**: PascalCase components, camelCase functions, UPPER_SNAKE constants. Spot-check.
7. **Error boundary architecture** (R25 finding #5): App.tsx has no top-level ErrorBoundary. Component-level? List recommended placement.
8. **State persistence pattern**: useAppContext + localStorage — is the sync pattern consistent across all persisted state?
9. **Side effects in render**: any code that does I/O during render (vs in useEffect)?
10. **Prop drilling**: any prop drilled more than 3 levels deep?

---

## DELIVERABLES

Save report to: `freebuff-conversations/round-26-ULTIMATE-audit-2026-05-26.md`

Required format:
1. **Verdict**: PRODUCTION-READY / NEEDS-WORK / NOT-READY (overall)
2. **Per-tier table** (1-12) with ✅/⚠️/❌ + 1-line summary
3. **Numbered findings** with severity (CRITICAL / HIGH / MEDIUM / LOW / NIT):
   - File:line
   - Issue description
   - Why it matters (user impact + dev impact)
   - Suggested fix (specific code change OR refactor description)
4. **TOP 20 actions** for immediate fix (prioritized by impact × effort)
5. **Tier 4 25-flow confidence table**: each flow scored 0-100% with what could break
6. **Persona safety matrix**: 4 personas × 25 flows = 100 cells, each ✅/⚠️/❌
7. **Bundle analysis**: size breakdown, top 10 largest modules
8. **Accessibility deep-dive**: WCAG AA pass/fail per Tier 7 sub-item
9. **i18n gap matrix**: language × feature coverage
10. **Recommended next-sprint roadmap** (estimated hours per item)

## TIME BUDGET

- Estimated audit time: **25-40 minutes** (this is the deepest audit ever)
- Quota: up to 60 minutes acceptable
- If quota gets low, prioritize Tiers 1, 4, 7, 8 (clinical safety, functional verification, accessibility, UI consistency)

## STYLE

- **Don't gloss over.** Every finding numbered, sourced, fixable.
- **Don't be diplomatic.** If something is broken, say it's broken.
- **Don't repeat past audit findings as-is.** If R24/R25 already flagged it, only mention if it WASN'T fixed in R44/R45.
- **Be opinionated.** Recommend specific patterns, not just "consider refactoring".
- **Quote code.** When flagging issues, include the actual offending code snippet.

## SUCCESS CRITERIA

After this audit:
1. Sir should know **exactly** what's broken and what's not.
2. Sir should have a prioritized list of **next 20 actions**.
3. Sir should have confidence per major flow.
4. Sir should know whether each persona gets correct outputs.
5. Sir should know whether app is production-ready.

If after fixing the TOP 20 findings, app is still not production-ready, this audit failed.

**Go. Find everything.**
