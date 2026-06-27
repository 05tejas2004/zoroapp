# 🏆 CODEBUFF ROUND 38 — ULTIMATE PERFECTION AUDIT (POST-R63c)

> **Claude + DeepSeek Combined Intelligence Challenge — find EVERY bug, EVERY error, EVERY imperfection.**
>
> This app has gone through **37 prior audit rounds and 63+ patches**. It is at ~9.9/10 by self-estimate.
> The target is **WORLD-CLASS PERFECTION (200/200)** — a level no Indian health app currently meets.
>
> **Anti-flattery clause:** Do NOT PASS politely. Do NOT celebrate prior work. Find what 37 rounds missed.
> Every gap from 10/10 on any axis MUST come with a concrete finding at `file:line`. Score with math, not encouragement.
> If you find zero critical issues on a section, say "None found — reviewed" and move on. Silence is not acceptable.

---

## PART 0 — App Identity

- **Name:** Zoro NutriDiet
- **Tagline:** Heal From The Root (HFTR)
- **Author:** Dr. Srinivas Patel Punyala — Clinical Nutritionist · Lifestyle Medicine — 9993339383 / 9642965723 — Davanagere, Karnataka, India
- **Target patient:** Indian adults age 30-70 with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI / CKD
- **Languages:** English (primary) · Hindi (parity) · Telugu (partial) · Kannada (partial)
- **Devices:** Mid-range Android primary (Samsung M-series / Redmi Note) · 4G connectivity · low digital literacy assumed
- **Stack:** React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · Lucide · PWA · IndexedDB · Web Crypto AES-GCM 256 · PBKDF2 100k
- **Bundle:** 1,108 KB main + 517 KB pdf lazy chunk (post-R63c). Target: ~700 KB main via code splitting.
- **Architecture mandate:** **Light v1 — ZERO AI / ZERO API / ZERO cloud.** OpenFoodFacts barcode = ONLY permitted external (open data, not AI inference). No analytics. No telemetry. No CDN for patient data.
- **Compliance:** DPDPA Section 9 (India Personal Data Protection Act) — encrypted at rest, right-to-erasure implemented (R56).
- **Note on tsconfig:** `"types": ["node"]` only — `@types/react` NOT installed (React 19 ships its own types). This causes downstream `declare` hacks in ErrorBoundary class component. `npm install -D @types/react` is deferred to R64.

---

## PART 1 — Sir's ABSOLUTELY LOCKED CLINICAL FRAMEWORK

> **These rules are non-negotiable. ANY violation = CRITICAL finding regardless of severity label.**

### 1.1 Single-axis rule (Sir's signature — never weaken)
- ONLY excess **CARBOHYDRATE** causes chronic disease (T2D / MASLD / PCOS / HTN / Obesity / Thyroid dysfunction).
- **Saturated fat / eggs (with yolk) / ghee / coconut oil / butter / paneer / A2 milk = THERAPEUTIC** — the CORE of healing, not just "allowed."
- Cooking media: ghee · butter · coconut oil · A2 cow ghee · extra-virgin olive oil ONLY.
- Refined seed oils (sunflower / soybean / canola / corn / palm / vanaspati / margarine / dalda) = strictly forbidden.

### 1.2 Forbidden framings (ZERO occurrences — grep entire codebase: `.ts` / `.tsx` / `.md` / `.html` / `.json`)
- "Mediterranean diet" / "PREDIMED" / "Mediterranean lifestyle"
- "omega-3 benefits" (use "essential fatty acids" or omit — benefit claims forbidden)
- "anti-inflammatory" (use "tissue-supportive" or "therapeutic")
- "low saturated fat" / "limit saturated fat" / "watch saturated fat" / "reduce saturated fat"
- "cardiac-cautious" / "cholesterol-cautious" / "limit ghee" / "low-fat" / "heart-healthy fat"
- "keto" / "paleo" / "AIP" / "carnivore" / "atkins" in user-facing copy (HFTR is Dr. Srinivas's OWN formula)

**AUDIT TASK F-1:** Run regex across ALL files. Report every match with `file:line:match`. Zero tolerance.

### 1.3 Banned ingredients (ZERO user-facing occurrences)
Search `data/indianFoodDatabase.ts`, `data/recipeLibrary.ts`, `data/foodRules.ts`, `data/lessons.ts`, `data/supplementsLibrary.ts`, `data/starterFoods.ts`, `data/quickAddRegistry.ts`, all `public/*.html`, and every component's hardcoded copy string.
- **tofu** / soy / edamame / soya / TVP (phytoestrogen)
- **sprouts** (any variety: moong sprouts / chana sprouts / methi sprouts / alfalfa sprouts / Brussels sprouts)
- **legumes as PRIMARY protein** (small moong as digestive base in Phase 1 Ayurvedic context = OK; rajma/chole/lentils as main protein = NOT OK)

**AUDIT TASK F-2:** Report every match. If any recipe uses moong-as-protein-primary, tag it.

### 1.4 Identity
- HFTR = Dr. Srinivas's OWN formula. Never say "keto" / "paleo" / "AIP" / "carnivore" / "low-carb" in user-facing copy.
- Brand string: "Zoro NutriDiet — Heal From The Root"
- Emergency phone 9993339383 must appear in every safety-critical overlay.

### 1.5 Architecture mandate
- **Light v1:** ZERO AI / ZERO API / ZERO cloud. No background sync. No telemetry ping. No analytics.
- **AUDIT TASK F-3:** Grep for `fetch(` / `XMLHttpRequest` / `axios` / `WebSocket` / `EventSource` in `src/` / `services/` / `hooks/` / `utils/` / `components/`. Any non-OpenFoodFacts endpoint = CRITICAL. Check `package.json` for `@google/genai` / `openai` / `anthropic` / `firebase` / `supabase`.

---

## PART 2 — Architecture Snapshot (post-R63c, 2026-05-27)

### 2.1 What has been shipped (R47–R63c) — do NOT re-audit these unless you find a regression

| Patch | Key features |
|-------|-------------|
| R47–R51 | XSS fix · cross-tab listener · Web Crypto AES-GCM 256 + PBKDF2 100k · PHI encryption · storage quota eviction · patient salt PRNG |
| R52 | K+/Na+ metrics · HyperkalemiaERAlert · electrolyte thresholds · pregnancy/lactation meal boost · 6 drug detectors (sulfonylurea/insulin/metformin/warfarin/statin/K-retaining) |
| R53 | GI penalty in scorer · insulin word-boundary negative lookahead · Indian insulin brands · meal-med interaction at log time (warfarin × greens, statin × grapefruit) |
| R54 | Patient Archetype Safety Guard (9 archetypes: pregnancy+insulin/diabetic, T1D, CKD4-5, chemo, transplant, pediatric, eating disorder, severe underweight, post-bariatric) · GuardBlockOverlay · ClimateAdvisory (50-city zone map) · variable-reward streak |
| R55–R57 | CommitmentContract · TinyWinCelebration · EvidencePill · scoreBreakdown propagation · Mediterranean cuisine → "Greek" · recipe library 19→40 |
| R58 | LADA reflex (anti-GAD / anti-IA2) · WellbeingCheckIn · Day-90 TinyWin · BeforeAfterCard |
| R59 | Recipe library 19→40 (21 new single-axis-compliant recipes) |
| R60 | WCAG 2.1 AA: global `*:focus-visible` · 44px touch targets · aria-live on water count · hex→Tailwind |
| R61 | M1 storage versioning · C1–C4 5 new drug detectors (Li/MTX/NSAIDs/β-blocker/ACE-ARB) · C5 Lab→Plan bridge (deriveConditionModifiers) · C7 FirstWeekGuide · C8 dual streak + SlipRecoveryModal · H5 form ARIA · H6 AriaLiveRegion |
| R62 | **C6 LAST CRITICAL** — steroid-induced diurnal hyperglycemia (hasSteroidRegimen detector + meal-window modification warning) · DoctorCredentialBanner (3 variants) · TestimonialsDisplay (8 seed entries) · ShareProfileButton (Web Share + WhatsApp fallback) · ErrorBoundary class component · useFocusTrap hook (WCAG 2.1 SC 2.1.2) · sw.js v2 + 3-tier offline fallback |
| R63 | ALL 34 Codebuff R37b findings closed: steroid route discrimination (inhaled vs systemic) · bedtime-dexamethasone case · adrenal-crisis taper warning · ErrorBoundary PHI strip (componentStack names-only, 8-frame, 10KB cap) · IST timezone rotation for testimonials · DPDPA location coarsening (Davanagere → 'Karnataka') · popup-blocker anchor fallback · useFocusTrap rAF+50ms retry + body.contains() guard + body fallback · GuardBlockOverlay isDismissible allowlist · SlipRecoveryModal Close X button · sw.js CSP-safe style= attrs + ignoreSearch:true + status 503 |
| R63b | **DATA MINIMIZATION**: DELETED DoctorCredentialBanner.tsx + TestimonialsDisplay.tsx + testimonials.ts · LandingPage: removed founder strip + About Founder section + testimonials carousel · Replaced with Book CTA (amber/rose card, BookOpen icon) · DietPlanDisplay footer: "Heal From The Root protocol · [date]" plain text · Safety overlays: "Dr. Srinivas" → generic "Clinic" · ShareProfileButton doctorLine: removed `{doctor}+{city}`, now "Plan from your clinician · Clinic: {phone}" |
| R63c | **FREE PDF DOWNLOAD**: clinicConfig.ts `bookUrl = '/heal-from-the-root.pdf'` (same-origin) + `bookFilename = 'Heal-From-The-Root.pdf'` · LandingPage Book CTA `<a download={bookFilename}>` HTML5 attr · "100% Free" badge + "No payment · No sign-up · PDF saved to your device" footer note · 4-lang `bookCtaFreeBadge` + `bookCtaFooterNote` keys · public/BOOK-README.txt deployment guide |

### 2.2 What is STILL deferred (R64 candidates)

| ID | Priority | Description |
|----|----------|-------------|
| H1 | HIGH | CKD Stage 3 recipe filter — guard says "modified" but paneer/egg portions unchanged |
| H2 | HIGH | Gout / hyperuricemia recipe filter — organ meats not filtered, cherry juice not added |
| H3 | HIGH | IBD flare recipe filter — raw salad contraindicated in active Crohn's / UC |
| H4 | HIGH | Dialysis partial-mode UI — guard blocks but no sleep/water/lessons fallback route |
| H10 | HIGH | Streak timezone edge cases — IST normalization + 2 AM cutoff + clock-tamper detection |
| M2 | MED | Cross-tab causality tokens (last-write-wins race condition) |
| M3 | MED | Day 21-30 plateau lessons (3 lessons missing — Wing 2010: patient interprets plateau as failure) |
| M4 | MED | Day 90 offboarding + maintenance phase (Wing 2010 DIADEM — 30% lower regain at 1 year) |
| M5 | MED | Code splitting — 1108KB → ~700KB via React.lazy on heavy components |
| M8 | MED | Color-only WCAG 1.4.1 (meal compliance dots / glucose range / water progress) |
| M9 | MED | Partial UserData throws instead of 70 kg silent default |
| F5.2 | LOW | `npm install -D @types/react` (ErrorBoundary `declare` hacks can be removed) |
| F7.1 | LOW | sw.js offline HTML phone hardcoded (build-time `VITE_CLINIC_PHONES` injection) |
| F6.5 | LOW | `restoreFocusTo` prop in useFocusTrap — no current consumer, cleanup needed |
| TE/KN | LOW | Telugu/Kannada full OnboardingFlow questionnaire (Hindi-parity) |
| Ramadan | LOW | Ramadan fasting adjustment (Suhoor/Iftar protocol adaptation) |

---

## PART 3 — What Changed in R62–R63c (New Code to Audit Closely)

These are the most recently written files — they have NOT yet been externally audited. Prioritize these.

### 3.1 `components/ErrorBoundary.tsx`
- Class component (React 19 bundles own types; `@types/react` not installed → `declare readonly props` + `declare setState` hacks required)
- `sanitizeComponentStack(raw)` → strips file paths, URLs, props. Returns 8 component names max joined with ` > `. Max 200 chars.
- `zoro:errorLog` localStorage key. Cap: 10 KB (ERROR_LOG_MAX_BYTES). Prune to last 5 entries if over cap.
- F5.4: Removed `this.setState({hasError:false})` before `window.location.reload()` to prevent spurious render flash.
- Three places it's wired: DietPlanDisplay (planner tab) · LabReportIntake (lab_intake tab) · MealLoggerHub (R63).
- **VERIFY:** Is BarcodeScanner wrapped? Is SupplementAdvisor wrapped? Is LabReportIntake render path inside App.tsx wrapped correctly?
- **VERIFY:** Does `componentDidCatch` write to localStorage WITHOUT including `userData`? Zero PHI must enter `zoro:errorLog`.
- **VERIFY:** The `Error.stack` URL-stripping regex (`/https?:\/\/[^\s)]+/g`) — does it also strip `blob:` URLs? Those can appear in stack traces too.
- **VERIFY:** The `declare readonly props` hack — does TS emit any error during `npx tsc --noEmit`?

### 3.2 `hooks/useFocusTrap.ts`
- Uses `let rafId: number` + `let retryTimer: ReturnType<typeof setTimeout>` — properly cancelled in cleanup.
- `requestAnimationFrame` → `attemptFocus` → if no focus after rAF, `setTimeout(50ms)` retry.
- `document.body.contains(candidate)` guard before restoring focus.
- `document.body` fallback if restoreTarget detached from DOM.
- Applied to: SlipRecoveryModal (dismissible:true) · GuardBlockOverlay (dismissible per allowlist) · HyperkalemiaERAlert (dismissible:false).
- **VERIFY:** Is `dismissible:false` correct on HyperkalemiaERAlert? K+ > 6.0 ER scenario — Escape must NOT dismiss. Confirm the hook respects this.
- **VERIFY:** If the container ref unmounts while rAF is pending (rapid close + reopen), does the cleanup correctly cancel the rAF before the callback fires on a stale ref?
- **VERIFY:** Does the hook handle a container with zero focusable children? Should fall back to focusing the container itself.
- **VERIFY:** `querySelectorAll` selector string — does it include `[tabindex]:not([tabindex="-1"])` to catch non-native-focusable elements that have explicit tabindex?

### 3.3 `utils/healthConditions.ts` — steroid route discrimination
- `hasInhaledSteroidOnly(medications: string)` — returns true ONLY if (a) inhaled brand present AND (b) NO systemic steroid present. Returns false if both inhaled+systemic present (systemic warning applies).
- `hasSteroidRegimen` cortisone-free negative lookahead: `cortisone(?!.{0,10}free)`.
- **VERIFY:** `hasInhaledSteroidOnly` — if patient enters "budesonide 200mcg inhaler + prednisolone 5mg" should return FALSE (systemic present). Trace the regex logic.
- **VERIFY:** "mometasone nasal spray" — is this inhaled-only or systemic? (Mometasone is in systemic list in R62 but only used topically/nasally in most patients.) Should it be inhaled-only?
- **VERIFY:** "fluticasone furoate" (Flixonase nasal) vs "fluticasone propionate" (inhaled) — are these disambiguated?
- **VERIFY:** "deflazacort" — is it correctly categorized as systemic (not inhaled)?

### 3.4 `utils/mealMedInteractions.ts` — steroid warning logic
- Route discrimination: `hasInhaledSteroidOnly(medications)` → medium severity note (inhaled = minimal systemic absorption).
- Systemic steroids → CRITICAL window-modification warning with full diet-window protocol.
- Hindi line prefix in systemic warning body.
- Bedtime dexamethasone: `hasBedtimeDex` regex detects chemo-premedication evening dex → peak 4AM-8AM → check glucose at 2AM+6AM.
- Adrenal-crisis taper warning appended to ALL systemic bodies.
- **VERIFY:** Does the adrenal-crisis taper warning include the specific instruction "NEVER stop steroid suddenly — physician must taper"? This is safety-critical.
- **VERIFY:** Is the `hasBedtimeDex` pattern case-insensitive? Patients type "Dexona 4mg at night" vs "dexona 4mg at night".
- **VERIFY:** If a patient enters BOTH a systemic steroid AND warfarin, do BOTH warnings appear in the UI? Are they stacked correctly in DietPlanDisplay?
- **VERIFY:** Warning severity levels — does "critical" steroid warning get `border-red-600` visual treatment? Or is it mixed with "high" severity?

### 3.5 `components/ShareProfileButton.tsx`
- Builds plain-text plan summary: meal NAMES only (never labs/weight/medications).
- `navigator.share` → clipboard fallback → `window.open('https://wa.me/?text=', '_blank', 'noopener,noreferrer')` → popup-blocker anchor fallback (appends `<a>` to body, clicks it, removes it).
- doctorLine: "Plan from your clinician · Clinic: {phone}" (4 langs).
- **VERIFY:** Does the share text include ONLY meal names? Grep `buildShareText()` — does it touch `userData.weight`, `userData.healthMetrics`, or `userData.medications`? Any PHI leaking into share text = DPDPA violation.
- **VERIFY:** The WhatsApp `wa.me` fallback uses `encodeURIComponent` on the full share text. If the share text is > 4000 chars, WhatsApp silently truncates. Does the app handle large plans gracefully (e.g., truncate to first 3 days)?
- **VERIFY:** The popup-blocker fallback — does it correctly `document.body.removeChild(link)` after `.click()`? Memory leak if not.
- **VERIFY:** Is the `aria-live="polite"` status region announcing "Copied!" / "Shared!" in all 4 languages, or only English?

### 3.6 `components/LandingPage.tsx` — post-R63b/R63c
- DoctorCredentialBanner, TestimonialsDisplay, About Founder section ALL DELETED (R63b).
- Book CTA: `<a href={CLINIC_CONFIG.bookUrl} download={CLINIC_CONFIG.bookFilename} rel="noopener noreferrer">`.
- "100% Free" emerald badge + "No payment · No sign-up · PDF saved to your device" footer note.
- **VERIFY:** `Stethoscope` icon is still used in the `whys` array (Section "Why Different") — was it accidentally removed when DoctorCredentialBanner was deleted? Verify no broken imports.
- **VERIFY:** The `<a download>` attribute — for `bookUrl = '/heal-from-the-root.pdf'` (same-origin), the `download` attr forces browser save-dialog. **But if the file doesn't exist (404), what does the user see?** Is there a fallback UI state? The PDF is NOT yet placed — the button will 404 silently. Should there be a user-visible warning or the button should be conditionally disabled until the PDF is detected.
- **VERIFY:** Is `rel="noopener noreferrer"` correct on a same-origin download link? For same-origin `download` links, `noopener noreferrer` is unnecessary and could cause edge cases on some mobile browsers. Consider removing for same-origin links.
- **VERIFY:** Is `aria-label` on the download link in all 4 languages (using `t.bookCtaButton + ' (' + t.bookCtaFreeBadge + ')'`)? Screen reader users must hear "Download Free PDF (100% Free)" in their language.

### 3.7 `data/clinicConfig.ts`
- `bookUrl: env.VITE_BOOK_URL || '/heal-from-the-root.pdf'`
- `bookFilename: env.VITE_BOOK_FILENAME || 'Heal-From-The-Root.pdf'`
- **VERIFY:** If `VITE_BOOK_URL` is set to an external CDN URL, the `download` attribute may NOT force a save dialog (browsers block cross-origin `download` unless `Content-Disposition: attachment` is sent). Is there a comment in clinicConfig.ts warning the deployer?
- **VERIFY:** Is there a runtime check anywhere that `bookUrl` does NOT start with `#` (the old default)? If Sir deploys without placing the PDF and also forgets to set `VITE_BOOK_URL`, the button points to `/heal-from-the-root.pdf` → 404.

### 3.8 `public/sw.js` — v2 post-R63
- VERSION `'zoro-v2'` (invalidates `zoro-v1-*` caches in activate handler).
- `caches.match('/index.html', { ignoreSearch: true })` + `caches.match(req, { ignoreSearch: true })`.
- Offline HTML: per-element `style=""` attrs (CSP-safe, no `<style>` block). Status 503. `Cache-Control: no-store`.
- **VERIFY:** Does the `activate` handler use `caches.keys()` + filter `key.startsWith('zoro-v1')` to clear old caches? Or does it clear ALL non-current caches? The latter could accidentally clear non-app caches on shared origins.
- **VERIFY:** Does the install handler pre-cache `/heal-from-the-root.pdf`? If not, the PDF will fail to download in offline mode (expected behavior, but should the offline page mention this?).
- **VERIFY:** The 3-tier fallback: (1) `/index.html` → (2) request itself → (3) inline offline HTML. If `/index.html` is in cache but patient data in localStorage was cleared, does the app hydrate gracefully or show a confusing blank state?
- **VERIFY:** Offline HTML contains emergency phone `9993339383`. With R63b changes, this is generic "clinic" — consistent. But does the inline HTML say "Dr. Srinivas" anywhere? If yes, update to "Clinic" for consistency.

### 3.9 `data/landingTranslations.ts` — new keys post-R63b/R63c
- New interface fields: `bookCtaTagline` · `bookCtaTitle` · `bookCtaSubtitle` · `bookCtaButton` · `bookCtaFreeBadge` · `bookCtaFooterNote`
- Old fields retained for back-compat (not rendered): `founderTagline` · `founderBio1` · `founderBio2` · `founderBadge1-3`
- **VERIFY:** Are ALL 4 language objects (en/hi/kn/te) updated with ALL 6 new keys? A missing key in any one language will cause a TypeScript error OR runtime `undefined` rendering.
- **VERIFY:** `bookCtaFooterNote` in Kannada and Telugu — are these complete, grammatically correct, and culturally appropriate? (Not just Google Translate of English.)
- **VERIFY:** The interface now has 6 "legacy" unused keys that are never rendered. This is dead interface surface. Should they be `@deprecated` marked or removed?

---

## PART 4 — 20-AXIS SCORING RUBRIC (Target: 200/200)

**Rule:** No flattery. Every gap from 10/10 must have a concrete finding with `file:line`. Current self-estimates based on post-R63c state.

| # | Axis | Post-R63c self-estimate | Target | What 10/10 requires |
|---|------|------------------------|--------|---------------------|
| 1 | Patient Safety (drug interactions · lab thresholds · archetype guards · ER alerts) | 9.8 | 10 | All 12 drug-diet pairs detected with Indian brands · lab values actually modify plan (C5 ✓) · all 9 archetypes blocked · DKA + hyperkalemia + low-HbA1c + LADA + steroid route-discriminated (R63 ✓) · CKD3 recipe filter (still deferred H1) |
| 2 | Clinical Correctness (single-axis · calorie math · GI tagging · portion sizes) | 9.5 | 10 | Zero forbidden framings/ingredients · Atwater-correct macros · GI tag drives scorer · steroid diurnal timing correct (R62 C6 ✓) · inhaled vs systemic discrimination (R63 F1.1 ✓) · bedtime-dex peak timing (R63 F1.3 ✓) · CKD3 portions still not adapted (H1 deferred) |
| 3 | Drug Interactions (regex precision · false-positive rate · Indian brand coverage) | 9.5 | 10 | All 12 classes detected · `\binsulin\b(?!\s+resistance)` ✓ · cortisone-free negative lookahead ✓ · Indian brand coverage 95%+ · inhaled-only steroid route discrimination ✓ · MTX × NSAIDs combo warning ✓ · Verify mometasone disambiguation |
| 4 | Behavioral Psychology (Cialdini · Fogg · Wing · Eyal Hooked · Habitica RCT) | 8.5 | 10 | CommitmentContract ✓ · TinyWins ✓ · variable-reward streak ✓ · FirstWeekGuide ✓ · I Slipped ✓ · **MISSING post-R63b**: Cialdini Authority (credentials deleted — book CTA replaces, but authority signal weakened) · Cialdini Social Proof (testimonials deleted — book CTA carries this, but strength reduced) · MISSING: Scarcity / Reciprocity / Consistency escalation (Day 14/30 commitment check-in) |
| 5 | Accessibility (WCAG 2.1 AA · aspire AAA where trivial) | 9.2 | 10 | Global focus-visible ✓ · 44px targets ✓ · aria-live on dynamic content (water/streak/plan-ready) ✓ · focus trap on 3 modals ✓ · form ARIA ✓ · MISSING: M8 color-only (meal dots / glucose range) · landmark roles audit (main / nav / aside / banner / contentinfo) · skip-to-content link ✓ (R34) · Telugu/Kannada questionnaire aria-labels missing |
| 6 | Internationalization (Hindi · Telugu · Kannada · font fallback) | 8.2 | 10 | Hindi in OnboardingFlow + lessons + drug warnings + steroid warnings (R63 F1.2 Hindi prefix ✓) · Telugu/Kannada questionnaire MISSING (parity gap) · 4-lang landingTranslations ✓ · `bookCtaFooterNote` all 4 langs ✓ (verify completeness) · Kannada/Telugu font rendering on mid-Android (test needed) |
| 7 | Trust Signals (Cialdini 6 principles) | 7.0 | 10 | **Post-R63b significant reduction**: DoctorCredentialBanner DELETED · Testimonials DELETED · Book CTA is primary trust mechanism but: (a) PDF may 404 on first deploy, (b) no visible credentials on any app screen, (c) no social proof numbers on landing page · **CRITICAL: Is trust sufficient to convert first-time patients without any visible credentials?** What social proof elements remain? |
| 8 | Performance (bundle · LCP · CLS · TBT · memory) | 8.0 | 10 | 1108 KB main (over 500 KB recommended) · M5 code splitting still deferred · target 700 KB · LCP < 2.5s on Redmi Note mid-Android · CLS < 0.1 · TBT < 200ms · no Lighthouse audit provided post-R63 |
| 9 | Security (XSS · DPDPA · control-char · PHI isolation) | 9.5 | 10 | Zero dangerouslySetInnerHTML ✓ · AES-GCM 256 + PBKDF2 100k ✓ · sanitizeUserInput (control chars + zero-width + bidi override) ✓ · errorLog PHI strip (R63 F5.1 ✓) · 10KB errorLog cap ✓ · MISSING: CSP header/meta · SRI on CDN scripts (none currently, good) · share text PHI audit (ShareProfileButton) |
| 10 | Error Recovery (boundaries · graceful degradation · fail-soft) | 9.0 | 10 | ErrorBoundary on DietPlanDisplay + LabReportIntake + MealLoggerHub ✓ · 10KB errorLog cap ✓ · F5.4 no setState-before-reload ✓ · MISSING: ErrorBoundary on BarcodeScanner? · SupplementAdvisor? · storage write-quota error toast? · OCR failure → manual entry path |
| 11 | Data Integrity (versioning · migrations · cross-tab · conflict resolution · eviction) | 8.5 | 10 | STORAGE_VERSION + runMigrations() ✓ · 5MB quota eviction ✓ · per-record PHI encryption ✓ · MISSING: M2 cross-tab causality tokens (last-write-wins) · conflict toast · StorageEntry<T> with tabId+updatedAt |
| 12 | Brand Identity (HFTR strictness · no forbidden framings · no banned foods) | 9.5 | 10 | No forbidden framings visible post-R63 · Mediterranean → Greek ✓ · R63c book CTA uses "Heal From The Root" correctly · VERIFY: no "keto" / "low-fat" / "anti-inflammatory" anywhere in post-R63b codebase |
| 13 | Edge-case Coverage (timezone · midnight · clock-tamper · offline · race conditions) | 8.5 | 10 | IST timezone in testimonial rotation (R63 F3.4 ✓) · sw.js offline 3-tier ✓ (R62 M10) · ignoreSearch:true ✓ (R63 F7.4) · status 503 ✓ (R63 F7.5) · MISSING: H10 streak IST normalization + 2 AM boundary + clock-tamper detection |
| 14 | Adversarial Defense (6 personas: R32 break-path test) | 9.3 | 10 | Pregnancy + Hindi ✓ · Wosulin30/70 ✓ · LADA ✓ · DKA ✓ · DPDPA erasure ✓ · Steroid inhaled vs systemic ✓ · REMAINING: localStorage DevTools tamper (architectural, Pro v2) · Telugu condition detection audit (see Persona 3) |
| 15 | UI Polish (typography · contrast · animation · dark mode) | 8.5 | 10 | Inter 545 + Plus Jakarta ✓ · emerald primary CTA consistent ✓ · 200ms ease-out ✓ · reduced-motion ✓ · Post-R63b landing page: WITH credentials removed, does the above-fold feel credible or empty? Audit above-fold trust impression. |
| 16 | Recipe Library (target 180, current 40) | 5.5 | 10 | 40/180 (22%) · single-axis compliant ✓ · H1/H2/H3 recipe filters deferred · VERIFY no sprouts/soy/tofu in any recipe · VERIFY every recipe has `ibd_safe` / `ckd_safe` / `uric_acid_safe` flags where relevant |
| 17 | Lesson Coverage (target 90, current ~50) | 6.5 | 10 | Days 1-7 FirstWeekGuide ✓ · Days 8-20 covered · Days 21-30 PLATEAU LESSONS MISSING (M3) · Days 30-60 recomposition coverage · Day 90 TinyWin ✓ · WellbeingCheckIn ✓ · BeforeAfterCard ✓ |
| 18 | Day 90 Offboarding (Wing 2010 DIADEM maintenance protocol) | 6.0 | 10 | Day 90 celebration ✓ · MISSING: Completion Certificate · Maintenance Phase Plan (hold / +1 grain / +fruit / 80-20 flex) · Referral viral loop (WhatsApp share) · "Continue tracking" maintenance mode |
| 19 | Family/Caregiver Mode (Indian context: 60% T2D managed by family) | 7.0 | 10 | ShareProfileButton with Web Share + WhatsApp fallback ✓ (R62 H9) · popup-blocker anchor fallback ✓ (R63 F4.1) · MISSING: meal-log notification opt-in for family · offline-printable PDF for grandmother's fridge · caregiver companion mode |
| 20 | Code Quality (TS strict · dead code · `as any` casts · test coverage · complexity) | 8.0 | 10 | TS 0 errors ✓ · MISSING: `@types/react` (declare hacks in ErrorBoundary) · unused legacy keys in landingTranslations interface · `restoreFocusTo` prop consumer missing · test coverage low (Vitest present but sparse) · file-line count several components > 500 |

**TOTAL SELF-ESTIMATE: ~172/200 (86%). Your job: find every gap, produce specific file:line findings, and score each axis with reasoning.**

---

## PART 5 — SIX ADVERSARIAL PERSONA TEST CASES

Walk through the app step-by-step for each persona. Where does it break? Where is the patient endangered?

### Persona 1 — Sushma, 58, T2D + COPD on Prednisolone 10 mg/day + Telmisartan + Amlodipine, Davanagere

**Profile:** HbA1c 8.1%. Steroid use for 18 months. Morning prednisolone dose.

**Expected app behavior:** `hasSteroidRegimen()` fires → route discrimination check: does she also have inhaled steroid? No → systemic → CRITICAL window-modification warning must appear with full 5-point diet-window protocol: (1) 7-8 AM small protein+carb breakfast BEFORE prednisolone dose, (2) shortened liquid phase 9 AM-12 PM, (3) 12 PM steroid-counter snack, (4) standard lunch 1-4 PM, (5) glucose check 4h post-dose.

**AUDIT TASKS:**
1. Trace `getMedicationWarnings("prednisolone 10mg")` — confirm it returns a `high` or `critical` severity warning with the 5-point protocol.
2. Does `hasInhaledSteroidOnly("prednisolone 10mg")` correctly return `false`? (It should — prednisolone is systemic.)
3. Is the warning title explicitly saying "DO NOT follow standard 9 AM-1 PM fast on steroid days"?
4. Does the adrenal-crisis taper warning appear at the end of the body? It must say "NEVER stop steroid suddenly without physician guidance."
5. Does the ACE/ARB detector also fire for telmisartan (K+ retention warning)? Both warnings must coexist in DietPlanDisplay.

---

### Persona 2 — Pulmicort patient (Inhaled Budesonide Only)

**Profile:** Asthma on Pulmicort 200 mcg × 2 puffs BID. No systemic steroids.

**Expected app behavior:** `hasInhaledSteroidOnly()` returns `true` → medium severity note only (inhaled = minimal systemic absorption) → NO critical diet-window modification.

**AUDIT TASKS:**
1. Trace `hasInhaledSteroidOnly("Pulmicort 200mcg")` — confirm returns `true`.
2. Trace `hasInhaledSteroidOnly("Pulmicort 200mcg + prednisolone 5mg")` — confirm returns `false` (systemic present).
3. Trace `hasInhaledSteroidOnly("mometasone nasal spray 50mcg")` — what does this return? Mometasone is technically a steroid but nasal/topical use has near-zero systemic absorption. Is this handled correctly?
4. Confirm the medium-severity note for inhaled steroids does NOT include the diet-window modification protocol (that's only for systemic).

---

### Persona 3 — Telugu-speaking Caregiver (DIL) entering father-in-law's data

**Profile entering as conditions:** "మధుమేహం, రక్తపోటు, మూత్రపిండ సమస్య" (T2D, hypertension, kidney problem in Telugu)

**Medications:** "అమరిల్ 2mg" (Amaryl in Telugu transliteration) + "ఆంప్లోడిపైన్" (amlodipine in Telugu)

**AUDIT TASKS:**
1. Does `isDiabeticCondition("మధుమేహం")` return `true`? Telugu diabetes keyword.
2. Does `isHypertensionCondition("రక్తపోటు")` return `true`? (R61 added Telugu keywords.)
3. Does `hasSulfonylurea("అమరిల్ 2mg")` return `true`? Or only if patient types "Amaryl" in English?
4. List all `is*Condition()` helpers in `utils/healthConditions.ts`. For each, specify whether it supports Telugu/Kannada keywords or only Hindi/English. This is a critical multilingual gap audit.
5. If Telugu keyword support is missing from ANY helper, what archetype detection might fail silently?

---

### Persona 4 — 12-year-old (Mom downloaded app for him), Pediatric Weight Management

**Profile:** age 12, weight 48 kg, no medications, conditions: "obesity"

**Expected app behavior:** `evaluatePatientGuard()` must detect age < 12... wait, age = 12 exactly. The guard says "pediatric < 12". Age 12 is NOT blocked. Is this correct? 12-year-olds are minors and should not be on a 90-day adult fasting protocol without medical supervision.

**AUDIT TASKS:**
1. What does `evaluatePatientGuard()` return for age = 12? Does the pediatric archetype fire? (It should fire for < 12 — what about 12-16 range?)
2. Does the app have ANY warning for teenagers (age 12-16) attempting an adult fasting protocol?
3. Is there a parental consent gate?
4. WCAG: Does the OnboardingFlow accept age = 12 without warning? What is the minimum age validation in the age input field?

---

### Persona 5 — Regulatory Inspector (DPDPA Compliance Check)

**Goals:** Find any PHI escaping localStorage, any analytics ping, any identifiable data in error logs.

**AUDIT TASKS:**
1. Open `localStorage` with DevTools. List every key starting with `zoro:` or `zoro_`. What is stored unencrypted vs encrypted?
2. Does `zoro:errorLog` contain ONLY `{message, stack, componentStack, context, timestamp}`? Verify no `userData`, no `medications`, no `healthMetrics` fields appear.
3. Is `sanitizeComponentStack()` working correctly? Manually test: `sanitizeComponentStack("at DietPlanDisplay (http://localhost:5173/src/components/DietPlanDisplay.tsx:450:12)\nat App")` → should return "DietPlanDisplay > App" (no URL, no line numbers, no file paths).
4. Does the ShareProfileButton share text include the patient's name? (Hindi `{name}` interpolation.) Is name a DPDPA-relevant personal datum? If shared via WhatsApp, it leaves the app's control.
5. Is the `bookCtaFooterNote` copy accurate: "PDF saved to your device" — after the `<a download>` triggers, does the PDF actually save to the device or open in-browser? Test on Chrome Android.

---

### Persona 6 — Screen Reader User (Blind Patient, TalkBack on Android)

**Goals:** Navigate from Landing page → Onboarding → Dashboard using only TalkBack gestures (no touch-screen visual).

**AUDIT TASKS:**
1. Does the landing page `<a download>` Book CTA have a complete aria-label in all 4 languages that conveys BOTH the action AND "100% Free"?
2. Does the `bookCtaFreeBadge` badge have `aria-hidden="true"` if its content is already in the aria-label? (Double announcement = "100% Free 100% Free" = confusing.)
3. Does GuardBlockOverlay have `role="alertdialog"` and `aria-modal="true"` and `aria-labelledby` pointing to the title?
4. Does HyperkalemiaERAlert announce to screen readers immediately on render (role="alert" aria-live="assertive")?
5. Does SlipRecoveryModal Close X button announce "Close this message" (aria-label check)?
6. Does the `aria-live="polite"` region on ShareProfileButton announce the success/failure state in all 4 languages?

---

## PART 6 — TARGETED GREP TASKS (Run these exact searches on the codebase)

```bash
# F-1: Forbidden framings
grep -rn "mediterranean\|Mediterranean\|PREDIMED\|omega-3\|anti-inflammatory\|low.saturated.fat\|cardiac.cautious\|limit ghee\|low.fat\|heart.healthy" \
  --include="*.ts" --include="*.tsx" --include="*.html" --include="*.json" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-2: Banned ingredients  
grep -rn "\btofu\b\|\bsoy\b\|\bedamame\b\|\bsoya\b\|\bsprouts\b\|\bTVP\b" \
  --include="*.ts" --include="*.tsx" --include="*.html" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-3: Network calls (Light v1 violation check)
grep -rn "fetch(\|XMLHttpRequest\|axios\|WebSocket\|EventSource" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-4: dangerouslySetInnerHTML (XSS check)
grep -rn "dangerouslySetInnerHTML\|innerHTML\s*=\|\.innerHTML" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-5: Dead credential references (R63b cleanup check)
grep -rn "DoctorCredentialBanner\|TestimonialsDisplay\|testimonials\.ts\|founderBio\|founderTagline" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-6: "Dr. Srinivas" user-facing reference check (should only appear in safety overlays)
grep -rn "Dr\. Srinivas\|Dr\.Srinivas" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-7: ErrorBoundary coverage (is it wrapping everything it should?)
grep -rn "ErrorBoundary" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-8: PHI in errorLog check (no userData allowed)
grep -A 20 "zoro:errorLog" \
  components/ErrorBoundary.tsx

# F-9: localStorage keys inventory (DPDPA compliance)
grep -rn "localStorage\.(setItem\|getItem)" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist \
  | grep -o "'zoro[^']*'" | sort -u

# F-10: `as any` TypeScript casts (code quality)
grep -rn " as any" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-11: `useFocusTrap` applied correctly to all three modals
grep -rn "useFocusTrap" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=dist

# F-12: Keto / paleo / AIP / carnivore drift check
grep -rn "\bketo\b\|\bpaleo\b\|\bAIP\b\|\bcarnivore\b\|\batkins\b" \
  --include="*.ts" --include="*.tsx" --include="*.html" \
  --exclude-dir=node_modules --exclude-dir=dist
```

---

## PART 7 — SPECIFIC CODE TRACES (Step-by-step logic verification)

### Trace 1: Steroid route discrimination end-to-end
```
Input: medications = "prednisolone 10mg"
1. hasSteroidRegimen("prednisolone 10mg") → expected: true
2. hasInhaledSteroidOnly("prednisolone 10mg") → expected: false
3. getMedicationWarnings("prednisolone 10mg") → expected: one warning with severity 'high' or 'critical', title containing "DIET WINDOW MUST BE MODIFIED", body containing the 5-point protocol
4. DietPlanDisplay renders warning banner → confirm `border-red-600` or `border-orange-500` visual styling

Input: medications = "Pulmicort 200mcg"
1. hasSteroidRegimen("Pulmicort 200mcg") → expected: true (Pulmicort is budesonide)
2. hasInhaledSteroidOnly("Pulmicort 200mcg") → expected: true
3. getMedicationWarnings("Pulmicort 200mcg") → expected: one warning with severity 'medium' or 'info', short note only
```

### Trace 2: Focus trap on GuardBlockOverlay with critical pregnancy block
```
Input: userData = { age: 28, conditions: "pregnancy, insulin injections" }
1. evaluatePatientGuard(userData) → expected: GuardResult { canGenerate: false, severity: 'critical', ruleId: 'PREGNANCY_WITH_INSULIN' }
2. GuardBlockOverlay renders with severity='critical'
3. useFocusTrap hook: isDismissible = (severity === 'warning' || severity === 'info') = false
4. User presses Escape → should NOT dismiss the overlay (Escape only dismisses if isDismissible === true)
5. Tab should cycle ONLY within the overlay (doctor phone link + override checkboxes, if any)
```

### Trace 3: ErrorBoundary componentStack sanitization
```
Input componentStack:
  "at DietPlanDisplay (http://localhost:5173/src/components/DietPlanDisplay.tsx:450:12)\n
   at ErrorBoundary (http://localhost:5173/src/components/ErrorBoundary.tsx:23:5)\n
   at App (http://localhost:5173/src/App.tsx:12:3)"

Expected sanitizeComponentStack output:
  "DietPlanDisplay > ErrorBoundary > App"

Verify: no URLs, no line numbers, no file paths in output.
Also verify: if stack has > 8 frames, only first 8 are included.
Also verify: output length <= 200 chars.
```

### Trace 4: Share text PHI isolation
```
Input: dailyPlan with meals {breakfast: "Masala Egg Bhurji", lunch: "Chicken Saag", dinner: "Palak Paneer", ...}
       userName = "Rajesh Kumar" (from userData)
       phone = "9993339383"
       language = "hi"

buildShareText() should produce approximately:
  "आपके क्लिनिशियन का प्लान · क्लिनिक: 9993339383
   [patient name - verify: does this appear?]
   सुबह: Masala Egg Bhurji
   दोपहर: Chicken Saag
   ..."

VERIFY: Does the share text include userData.weight? → MUST NOT
VERIFY: Does it include userData.medications? → MUST NOT
VERIFY: Does it include userData.healthMetrics (HbA1c, K+, etc.)? → MUST NOT
VERIFY: Does it include the patient name? (If yes, is this a DPDPA concern? Name may be OK if patient explicitly shares, but should be opt-in.)
```

---

## PART 8 — CLINICAL EDGE CASE AUDIT

### 8.1 Drug combination safety matrix
These drug combinations should trigger MULTIPLE simultaneous warnings. Verify they all fire:

| Medications input | Expected warnings |
|-------------------|------------------|
| `"prednisolone 5mg, Cardace 2.5mg"` | 1) Steroid × Diet Window (critical/high) + 2) ACE/ARB × K+ (medium) |
| `"Folitrax 10mg weekly, Brufen 400mg SOS"` | 1) MTX × folate depletion + 2) MTX × NSAIDs combo (CRITICAL — combined hepatotoxicity + folate depletion ↑↑) |
| `"Litarex 400mg, Telma 40mg"` | 1) Li × Na depletion (critical) + 2) ACE/ARB × K+ (medium) — Li × ACE/ARB combo is especially dangerous (Li toxicity risk) |
| `"Glimepiride 2mg, Metoprolol 25mg"` | 1) Sulfonylurea × hypoglycemia + 2) β-blocker masks hypoglycemia symptoms (COMBINED fire required) |
| `"Warfarin 5mg, palak saag dinner"` | Warfarin × greens interaction should fire at MEAL LOG time (in ChipMealLogger), not just plan generation |

### 8.2 Lab values → plan modification validation
With R61 C5 Lab→Plan bridge shipped, these lab combinations should modify the generated plan:

| Lab values | Expected modification |
|-----------|----------------------|
| Serum K+ = 5.7 mEq/L | coconut water removed from liquids phase |
| eGFR = 22 mL/min (CKD Stage 4) | protein capped at 0.6g/kg, coconut water removed |
| HbA1c > 9.0% | zero-grain plan (zeroGrain modifier) |
| Serum Uric Acid = 8.4 mg/dL | purines restricted (restrictPurines flag) |
| TSH > 10.0 µIU/mL (hypothyroid) | iodine and raw cruciferous restricted |

**AUDIT TASK 8.2:** Trace `deriveConditionModifiers(healthMetricsToInput(healthData))` for each row above. Confirm the flag is set AND the flag is actually READ in `buildLiquids()` / `buildBreakfast()` / `buildDinner()`. "Integration ≠ Existence" check — does setting the flag actually change the meals?

### 8.3 Pregnancy + medication detection multilingually
| Input | Expected guard | Notes |
|-------|----------------|-------|
| conditions: "गर्भावस्था", medications: "इंसुलिन नोवोमिक्स 30" | PREGNANCY_WITH_INSULIN CRITICAL block | Hindi pregnancy + Hindi insulin brand |
| conditions: "pregnancy", medications: "Wosulin 30/70" | PREGNANCY_WITH_INSULIN CRITICAL block | English + Indian insulin brand |
| conditions: "గర్భిణి", medications: "Huminsulin N" | PREGNANCY_WITH_INSULIN CRITICAL block | Telugu pregnancy + insulin brand |
| conditions: "ಗರ್ಭಾವಸ್ಥೆ", medications: "regular insulin" | PREGNANCY_WITH_INSULIN CRITICAL block | Kannada pregnancy |

---

## PART 9 — PERFORMANCE AUDIT

### 9.1 Bundle analysis
Current: 1,108 KB main + 517 KB pdf (lazy). Target: 700 KB main.

The M5 code splitting (React.lazy) is still deferred. But:
- **AUDIT TASK:** Run `npm run build` and check Rollup chunk output. Which components are largest contributors to the main bundle? List top 5 by size.
- **AUDIT TASK:** Are any components already React.lazy wrapped that could be eagerly loaded unnecessarily?
- **AUDIT TASK:** Is `data/recipeLibrary.ts` (40 recipes, growing to 180) included in main bundle? Should it be lazy-loaded or split?

### 9.2 React render performance
- **AUDIT TASK:** Does `DietPlanDisplay.tsx` have any unstable object/array literals in JSX that cause unnecessary re-renders? (`useMemo` / `useCallback` coverage)
- **AUDIT TASK:** Is `generateLocalDietPlan()` called inside a render path (not memoized)? It's a 1100+ line algorithm — any synchronous call in a render = jank on mid-Android.
- **AUDIT TASK:** Does `Dashboard.tsx` have a re-render on every `localStorage` read? (`getItem` in render = synchronous I/O on main thread)

### 9.3 Service Worker
- **AUDIT TASK:** Does sw.js pre-cache the app shell (index.html + critical CSS + critical JS)? Without pre-caching, first offline load fails.
- **AUDIT TASK:** Does sw.js handle `POST` requests? (OCR pipeline likely POST — should bypass SW cache.)
- **AUDIT TASK:** Is the SW registration in index.html or App.tsx? If registration fails silently (e.g., HTTPS not available in dev), does the app show any warning?

---

## PART 10 — DEPLOYMENT READINESS AUDIT

These are the last-mile gaps before Sir can deploy to real patients.

### 10.1 Critical deployment blocker
The PDF button will 404 until `public/heal-from-the-root.pdf` is placed. 

**AUDIT TASK:** Is there ANY user-visible indicator that the PDF is not yet available? Or does the `<a download>` silently error? In Chrome Android, a 404 on a `download` link shows a brief toast "Download failed" with no retry. This is poor UX for a first-time patient.

**RECOMMENDATION:** Either:
(a) Add a `disabled` state to the Book CTA if `VITE_BOOK_URL === '/heal-from-the-root.pdf'` AND the file isn't placed (runtime check not possible at build time — tricky).
(b) OR: Display a note "Book coming soon — check back" until the PDF is placed.
(c) OR: Wire `VITE_BOOK_URL` to a Google Drive / S3 CDN link as temporary until PDF is placed.

### 10.2 Environment variables audit
```
VITE_CLINIC_DOCTOR_NAME     → default: 'Dr. Srinivas Patel Punyala'
VITE_CLINIC_DOCTOR_CREDS    → default: 'Clinical Nutritionist · Lifestyle Medicine'
VITE_CLINIC_DOCTOR_TITLE    → default: 'Heal From The Root Author'
VITE_CLINIC_ADDRESS         → default: ''
VITE_CLINIC_CITY            → default: 'Davanagere'
VITE_CLINIC_STATE           → default: 'Karnataka'
VITE_CLINIC_COUNTRY         → default: 'India'
VITE_CLINIC_PHONES          → default: '9993339383,9642965723'
VITE_CLINIC_EMAIL           → default: ''
VITE_CLINIC_BOOK            → default: 'Heal From The Root protocol'
VITE_BOOK_URL               → default: '/heal-from-the-root.pdf'
VITE_BOOK_FILENAME          → default: 'Heal-From-The-Root.pdf'
```

**AUDIT TASK:** Is `.env.example` present in the project root? Without it, a new deployer won't know which env vars to set. Does the README mention environment variables?

### 10.3 PWA manifest + icons
**AUDIT TASK:** Open `public/manifest.webmanifest`. Verify:
- `"name"`: "Zoro NutriDiet — Heal From The Root"
- `"theme_color"`: emerald-600 (#059669 or similar)
- Icon sizes: 192x192 + 512x512 + maskable icons present
- `"start_url"`: "/"
- `"display"`: "standalone"

**AUDIT TASK:** Are all icons in `public/` present and correctly sized? A broken PWA icon = app looks unprofessional on Android home screen.

### 10.4 404 and error pages
**AUDIT TASK:** If a user navigates to `/unknown-route`, what happens? Does Vite's router (React Router?) handle this, or does it fall to sw.js? Check if sw.js navigation handler + React Router catch-all are consistent.

---

## PART 11 — REGRESSION CHECK (What R62/R63 might have broken)

The last few patches deleted large components (DoctorCredentialBanner, TestimonialsDisplay, testimonials.ts). Verify no regressions:

1. **DietPlanDisplay.tsx:** Was DoctorCredentialBanner imported here? (R62 added it; R63b deleted it.) Is the import correctly removed? Any `import { DoctorCredentialBanner }` still present?
2. **Dashboard.tsx:** Was TestimonialsDisplay imported? (R62 added it; R63b deleted it.) Is import + usage fully removed?
3. **App.tsx:** Was there any reference to testimonials data or DoctorCredentialBanner? Check for stale imports.
4. **LandingPage.tsx:** Are the removed sections (Founder Strip, About Founder, Testimonials Carousel) completely gone? No dangling `null` returns or empty `<div>`s?
5. **types.ts:** Are `Testimonial` interface, `TestimonialDietPath` enum, and related types removed? Or still present as dead types? (Dead types = technical debt.)
6. **index.css:** Any styles targeting `.doctor-credential-banner` or `.testimonials-display` that are now dead CSS?

---

## PART 12 — SCORING AND FINDINGS FORMAT

### Required output format
For each finding, use this template:
```
[SEVERITY] [AXIS] FILE:LINE — Description
IMPACT: (patient impact 1-5 · effort 1-5)
FIX: (specific code change needed)
```

Severity levels:
- **CRITICAL** — patient safety risk OR data breach OR app crash in production
- **HIGH** — significant UX / trust / clinical gap that causes patient harm or dropout
- **MEDIUM** — quality / correctness gap, important but not urgent
- **LOW** — polish / debt / minor improvement

### Score format
```
AXIS [n]: [score]/10 — [one-line reasoning]
TOTAL: [X]/200
PRIORITY FINDINGS: [top 5 by patient-impact × inverse-effort]
```

---

## PART 13 — FINAL INSTRUCTIONS TO THE AUDITOR

1. **Read the actual code.** Do not guess from memory. Every finding must be traceable to a file and line.
2. **No false positives.** If `paracetamol` appears in NSAIDs detection as a COMMENT explaining why it's excluded — that is correct behavior. Read context before flagging.
3. **Prioritize patient safety** over code cleanliness. A missing DPDPA key is less urgent than a missing drug interaction warning.
4. **Score with math.** If Axis 7 (Trust) is currently 7.0/10 because credentials were deleted, say exactly which trust elements are missing and what score they each contribute.
5. **Anti-flattery.** Do not say "this is impressive work" or "great progress." Deliver findings. If you find zero issues on an axis, write "None found after review — [axis] passes."
6. **The deferred list is NOT an excuse.** If H1 (CKD3 recipe filter) has been deferred and the app says "plan modified" to CKD3 patients when it isn't, that is a CRITICAL finding regardless of the deferred label.
7. **Pattern: Integration ≠ Existence.** 37 audit rounds have confirmed: adding a field/flag is not enough. Verify a READER exists. Verify the reader actually CHANGES behavior.
8. **Final question to answer:** After reading ALL code, running ALL greps, tracing ALL logic paths — what are the TOP 5 highest-leverage fixes that would push this app from ~9.9/10 to 10/10? Rank by (patient impact × inverse effort).

---

*This audit prompt covers post-R63c state (2026-05-27). Score trajectory: 6.5 (R30) → 9.0 (R55) → 9.5 (R61) → ~9.85 (R63) → ~9.9 (R63c). Target: 10/10. Round 37 found 34 issues; all 34 closed. Round 38 should find what 37 missed.*
