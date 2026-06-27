# Round 24 — GRAND APP AUDIT (Comprehensive Full-Codebase Review)

You are running Round 24 of a locked external audit pattern on the Zoro NutriDiet codebase (`C:\Users\Drsri\Desktop\zoro-app`). This is a **GRAND COMPREHENSIVE AUDIT** — wider than previous rounds which focused on specific patches.

## CONTEXT — Sir's Locked Rules (DO NOT challenge, only enforce)

1. **Single-axis rule** (foundational): Only excess CARBOHYDRATE is the enemy. Saturated fat, eggs (yolk), ghee, coconut oil, butter, paneer, A2 milk = FINE. **FORBIDDEN drift framings**: Mediterranean / PREDIMED / omega-3 / anti-inflammatory / low-saturated-fat / cardiac-cautious / cholesterol-cautious.
2. **Legumes-as-primary-protein BANNED** (carb load).
3. **Tofu/soy BANNED** (phytoestrogen).
4. **NOT a keto/paleo branded app** — HFTR is Sir's OWN formula. Recipes can include keto-style (zero-carb aligned) but NEVER brand as "keto".
5. **Diet plan app, NOT restaurant** — patient cooks at home, sources own ingredients. No halal/kosher filters needed.
6. **Light v1 architecture: ZERO AI/API/cloud calls** (OpenFoodFacts public-domain DB is the only exception for barcode scanning).
7. **4 personas + vegan stress test mandatory**:
   - Anita Sharma (English, Veg, T2 Diabetes)
   - रामकिशन (Hindi, Jain, Fatty Liver)
   - లక్ష్మీ దేవి (Telugu, Veg, PCOS)
   - ರಾಜು (Kannada, Non-veg, Post-MI)
   - + Vegan stress test (anyone choosing vegan diet)

## RECENT PATCHES SHIPPED (R34-R43, last 24 hours)

Day 5 (2026-05-25 to 2026-05-26 morning) marathon visual + clinical overhaul:

- **R34**: WCAG AA contrast bulk sweep (42 files) + skip-to-content link + print color-adjust
- **R35**: Visual disturbance fixes Tier 1-3 (Dashboard greeting, Header, BiologicalClockHero, TodaysMealHero, TodaysAction, JourneyHero, BottomTabBar, MacroDistributionSelector, FABs)
- **R36**: **Font system swap** — Public Sans (x-height 510/1000) → Inter (body, 545/1000) + Plus Jakarta Sans (display, 555/1000). +12% apparent size matching industry standard (HealthifyMe/Stripe).
- **R37**: Bulk eyebrow sweep — `text-[11px] font-bold uppercase` → `text-[12px] font-bold uppercase` across 70 files via sed.
- **R38**: TIER C clinical subset — A4.6 groundnut oil decision documented in foodRules.ts (cold-pressed oil ALIGNED, whole peanut/peanut butter BANNED) + LanguagePicker Tamil + 5 langs roadmap notice.
- **R39**: Dashboard.tsx hex hygiene — 17 hex colors → Tailwind classes. 31 dynamic backgroundColor hex on progress fills DEFERRED (per-tile colorClass refactor ~30min/tile).
- **R40**: MEMORY checkpoint saved (session_2026_05_25_visual_overhaul_R34_R39.md).
- **R41**: Round 23 audit fixes — F1 (text-[9.5px] missed by R34 sed → text-[11px]) + F3 (292 lines of dead `{false && (...)}` block removed from Dashboard.tsx).
- **R42**: Session wrap-up + stale task cleanup + browser verify.
- **R43**: Sir's polish per "TodaysMealHero gold standard" — (A) GettingStarted X button removed (only minimize allowed), (B) 4 Pillars cards compact 180→140px + match TodaysMealHero typography, (C) DailyLessonCard darker quote text-slate-800 italic, (D) JourneyHero chip + body + CTA match TodaysMealHero pattern.

## AUDIT SCOPE — 10 TIERS

### Tier A — CLINICAL SAFETY (CRITICAL)
1. Single-axis rule violations: search ALL files for "mediterranean", "predimed", "omega-3", "anti-inflammatory", "low-saturated-fat", "cardiac-cautious", "cholesterol-cautious", "saturated fat warning", "limit ghee", "limit coconut oil". Any hits = violation.
2. Tofu/soy references: search for "tofu", "soy", "soya", "edamame" outside foodRules.ts BANNED list. Any usage = critical bug.
3. Legume-as-primary-protein: search for "lentil" / "chana" / "rajma" / "black beans" / "chickpeas" as main protein source in any recipe or diet plan generation logic.
4. Persona coverage: verify all 4 personas + vegan stress test generate sensible diet plans without violations. Especially check vegan path doesn't fall back to tofu.
5. PCOS / diabetes / cardiac safety flags: verify `pcos_friendly`, `diabetes_safe`, `hypertension_safe`, `cardiac_friendly` on recipes are used correctly in dietPlanScorer.

### Tier B — LIGHT V1 ARCHITECTURE
1. AI/API leaks: search for `GoogleGenAI`, `OpenAI`, `Anthropic`, `gemini`, `gpt-`, `claude-`, `process.env.API`, `fetch(.+api.+)`. Any non-OpenFoodFacts API = violation.
2. Cloud service imports: `firebase`, `supabase`, `aws-sdk`, `azure`, `mongodb` — all forbidden in Light v1.
3. Verify all data persistence uses localStorage / IndexedDB only (no Firestore, no Realtime DB).
4. Service Worker (`public/sw.js`): version cache, network-first HTML, API skip for medical data, skipWaiting + clients.claim.

### Tier C — CODE QUALITY
1. TypeScript errors: confirm `tsc --noEmit` returns 0 errors.
2. Build: confirm `npm run build` succeeds.
3. Unused imports / dead code: scan for components imported but never rendered, helpers defined but never called, `{false && (...)}` blocks.
4. `as any` casts: count + flag any new ones since R12 (when 8 were removed). Acceptable max: ~10 across the app.
5. useEffect dependency arrays: spot-check 5 critical components (DietPlanDisplay, Dashboard, SavedPlans, ChipMealLogger, MealLoggerHub) for missing deps or stale closures.

### Tier D — ACCESSIBILITY (WCAG AA)
1. Color contrast: spot-check 10 text/background pairs across Dashboard tiles. Must pass WCAG AA 4.5:1 for normal text, 3:1 for large text (18pt+).
2. Touch targets: minimum 44×44px for interactive elements. Spot-check BottomTabBar, FABs, snap-slider dots, lesson cards.
3. Screen reader: verify all interactive elements have `aria-label`, role attributes on custom widgets, proper heading hierarchy.
4. Keyboard navigation: verify skip-to-content link works, focus rings visible, tab order logical.
5. `text-[11px]` and smaller: should be 12px+ minimum for body text. Acceptable for badge counts / numeric chips only.

### Tier E — VISUAL CONSISTENCY (R43 GOLD STANDARD)
**TodaysMealHero is now the locked design pattern.** All cards should follow:
- Status chip: `text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded` + colored bg
- Title: `text-base font-bold text-slate-900 leading-snug` (16px)
- Body: `text-[13px] text-slate-700` (13px slate-700 — DARKER)
- CTA: `text-[13px] font-bold` + colored text + ArrowRight icon 3.5px

Verify these cards match the pattern:
- DailyLessonCard ✓ (just fixed in R43-C)
- JourneyHero ✓ (just fixed in R43-D)
- 4 Pillars cards ✓ (just fixed in R43-B)
- TodaysAction ✓ (fixed in R35)
- Reminder card (in Dashboard.tsx)
- Snapshot tile cards (Calories, Water, Sleep, Fasting, Symptoms)
- FeatureTile cards (FeaturesHub.tsx)

Flag any card NOT matching this pattern.

### Tier F — FONT SWAP REGRESSIONS (R36)
1. Search for hardcoded `font-family: 'Public Sans'` or `fontFamily: 'Public Sans'` in inline styles. Any hit = won't pick up new Inter/PJS fonts.
2. Verify `font-display` Tailwind class actually resolves to Plus Jakarta Sans (check tailwind.config.ts).
3. Verify `font-hindi` still works for Hindi users (Tiro Devanagari Hindi).
4. Line-height tightness: spot-check `BiologicalClockHero text-[13px] mt-1`, `Dashboard.tsx` macro labels at `text-[11px] font-semibold`, `Header.tsx` tagline. With Inter/PJS's larger x-height, these may feel cramped — note any.

### Tier G — DATA INTEGRITY
1. localStorage keys: verify naming convention (`zoro:*` prefix), no collisions.
2. Migration safety: check if any key schema changes could break existing user data.
3. Diet plan generation: simulate Anita (T2D + Veg) → should produce 7-day plan with diabetes_safe + veg recipes.
4. Lab parser: spot-check labParser.ts handles common HbA1c / lipid / creatinine values.
5. Exercise parser: verify MET database has Telugu/Kannada keywords (R10 EX-H2).

### Tier H — RESPONSIVE / MOBILE
1. Viewport 412×915px (iPhone 14 Pro): all critical screens must render without horizontal scroll.
2. Touch target spacing: at least 8px gap between adjacent interactive elements.
3. Bottom tab bar safe-area: `paddingBottom: env(safe-area-inset-bottom, 0px)` present in BottomTabBar.tsx.
4. Snap sliders: verify `scroll-snap-type: x mandatory` on Dashboard horizontal swipers.

### Tier I — PRINT / SHARE UX
1. Diet plan generated HTML (`public/sample-diet-plan.html`, `public/basic-diet-chart.html`): verify NO sprouts (removed R28), NO tofu, NO "Mediterranean" framings.
2. DietPlanDisplay generatePlanAsHtml: verify includes veganProteinBridge meal when present (R30).
3. Print color-adjust: `index.css @media print` should have `-webkit-print-color-adjust: exact` on all elements (R34).
4. DoctorReport.tsx PDF generation: spot-check it produces valid HTML.

### Tier J — INTERNATIONALIZATION
1. Hindi: search for hardcoded "हिंदी" / Devanagari text outside `font-hindi` className. Should always be wrapped.
2. Telugu/Kannada: verify rendering doesn't fall back to Tofu (☐) symbols. Noto Sans Telugu/Kannada loaded in index.html.
3. English-only mode: verify `body[data-lang="en"]` hides `.font-hindi` elements (CSS rule in index.html line 218-222).
4. LanguagePicker: verify 4 active languages + Tamil + 5 roadmap notice (R38).

## DELIVERABLES

Save report to: `freebuff-conversations/round-24-grand-app-audit-2026-05-26.md`

Required format:
1. **Verdict**: PASS / PASS-WITH-NOTES / FAIL (overall)
2. **Per-tier table**: A-J each with ✅/⚠️/❌ + 1-line summary
3. **Numbered findings** with severity (CRITICAL / HIGH / MEDIUM / LOW):
   - File:line
   - Issue description
   - Why it matters
   - Suggested fix (specific code change)
4. **Top 5 recommended fixes** for immediate action
5. **Suggested followups** for next round / Pro v2 sprint

## TIME BUDGET
- Estimated audit time: 8-12 minutes (depending on model)
- Quota: ~10-15 minutes acceptable (DeepSeek V4 Flash or similar)

## KEY FOCUS AREAS (PRIORITIZE)
1. Sir's locked clinical rules (Tier A) — any violation here is CRITICAL
2. R43 polish verification (Tier E) — TodaysMealHero pattern adoption
3. F2 deferred hex (Tier C-3) — Dashboard 31 dynamic backgroundColor on progress fills
4. F4 line-height theoretical (Tier F-4) — now that fonts have been live 1 day
5. Persona safety (Tier A-4) — especially vegan path

Go.
