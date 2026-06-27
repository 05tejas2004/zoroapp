# ROUND 29 — GRAND MASTER AUDIT (Full-Power Multi-Angle Sweep)

You are running **Round 29 — GRAND MASTER AUDIT** on **Zoro NutriDiet** (C:\Users\Drsri\Desktop\zoro-app).

This is the 29th external audit. Twenty-eight prior rounds covered: visual, code quality, production-readiness, stress test, clinical drug interactions. Round 29 mission: **use the FULL extent of your analytical capability to (a) verify that Patch R52 fixes shipped correctly, AND (b) find every remaining disturbance — visual, functional, clinical, performance, security, accessibility, UX — that prevents this from being the BEST Indian chronic-disease-reversal diet app on the market.**

---

## PART A — PROJECT CONTEXT (read carefully — non-negotiable rules)

### Sir's Locked Clinical Framework
- **Single-axis rule**: ONLY excess CARBOHYDRATE is the enemy. Saturated fat, eggs (with yolk), ghee, coconut oil, butter, paneer, A2 milk are FINE.
- **FORBIDDEN drift framings** (must NEVER appear in copy or comments): Mediterranean / PREDIMED / Omega-3 (as benefit) / anti-inflammatory / low-saturated-fat / cardiac-cautious / cholesterol-cautious / "limit ghee" / "watch sat fat"
- **BANNED foods**: tofu / soy / edamame (phytoestrogen), legumes-as-primary-protein (carb load), sprouts
- **NOT keto/paleo branded** — HFTR is Sir's OWN formula. Recipes max-pull from low-carb cuisines because zero-carb aligns with single-axis, but never brand as "keto."
- **Diet app NOT restaurant** — patient cooks at home. Halal/kosher/sourcing certifications are NOT app's concern; patient sources their own ingredients.
- **Light v1 mandate**: ZERO AI / ZERO API / ZERO cloud. OpenFoodFacts barcode DB is the ONLY exception (open data, barcode-only transmission, no PII).
- **Author**: Dr. Srinivas Patel Punyala (book "Heal From The Root"). App contact: 9993339383 / 9642965723.

### 5 Test Personas (the audit MUST simulate each)
1. **Anita Sharma** — English / Vegetarian / Type 2 Diabetes / 42y / urban Mumbai
2. **रामकिशन** — Hindi / Jain / MASLD (fatty liver) / 58y / Rajasthan
3. **లక్ష్మీ దేవి** — Telugu / Vegetarian / PCOS / 31y / Hyderabad
4. **ರಾಜು** — Kannada / Non-vegetarian / Post-MI cardiac / 65y / Bangalore
5. **Vegan stress test** — strict vegan / 35y / English / urban

### Tech Stack
- React 19, TypeScript 5.8 strict-mode-OFF (gradual migration deferred), Vite 6
- Tailwind 4, Lucide icons, Inter + Plus Jakarta Sans fonts
- PWA (service worker active, IndexedDB for crypto key persistence)
- localStorage primary persistence (5MB quota, R51 eviction wired)
- Tesseract.js (lab OCR), pdfjs-dist (lab PDF parsing), html2canvas (export)
- Web Crypto API (AES-GCM 256 + PBKDF2 100k) for PHI encryption foundation

---

## PART B — WHAT WAS JUST SHIPPED (R47-R52) — VERIFY THESE FIRST

### R47 (Round 26 fixes)
- XSS: `dangerouslySetInnerHTML` for grocery list → safe `<pre whitespace-pre-wrap>` rendering (components/DietPlanDisplay.tsx)
- PRNG patient-uniqueness: `patientSalt` via FNV-1a hash of name+birthYear in `services/dietPlanScorer.ts` + `services/localDietService.ts`
- F1 dead code DISMISSED (false positive — pdfjs+tesseract ARE dynamically imported, Vite tree-shakes correctly to 517KB lazy chunk)

### R48 (Round 27 critical fixes)
- Cross-tab `storage` event listener foundation (components/AppContext.tsx)
- `prefers-reduced-motion` CSS block (index.css) for vestibular accessibility
- Age/weight/height bounds: 1-120 / 20-300kg / 50-250cm (components/QuickStart.tsx)
- Removed artificial 250ms fetchInitialData delay (services/healthService.ts)

### R49 (XSS layered defense)
- New `sanitizeUserInput()` helper in `utils/htmlSafety.ts` — strips HTML tags, javascript: protocol, on* event handlers, caps length
- Applied to QuickStart name save (100-char cap)

### R50 (Round 27 deep — PHI encryption foundation)
- New `utils/secureStorage.ts` — full Web Crypto wrapper (AES-GCM 256 + PBKDF2 100k + random IV + IndexedDB key persistence)
- Public API: `setSecure`, `getSecure`, `migrateUnencryptedKey`, `clearMasterKey`, `isSecureStorageAvailable`
- Applied `sanitizeUserInput` to 7 text fields in components/UserInputForm.tsx (500-char cap)
- isMASLD + hypertension_safe scoring wired in dietPlanScorer (+25/+20 boosts)

### R51 (storage quota, network safety, SW PHI leak)
- New `utils/storageQuota.ts` — `estimateUsedBytes`, `getStoragePressure` (low/medium/high/critical), `evictOldDateKeyedEntries` (90/180/365 day windows), `performStorageCleanup`, `safeSetItem` (auto-retry on QuotaExceededError)
- `tileSources.ts` renamed `tileHooks.ts` + sleep fallback iterates dates to find most-recent valid entry
- WaterTracker debounced 250ms localStorage persistence (was every state change)
- VoiceMealLogger checks `navigator.onLine` before `speech.start()` (offline guard)
- `public/sw.js` — navigation fetch NO LONGER caches response (was leaking PHI in HTML)
- App.tsx boot useEffect calls `migrateUnencryptedKey` for googleHealthRecord_v3 + zoro:userData:backup

### R52 (Round 28 Priority 1 — JUST SHIPPED, NEEDS VERIFICATION)
1. **HealthMetricType union** extended with `'potassium' | 'sodium'` in types.ts (lines 297-300)
2. **Electrolyte catalog** entries in data/labFieldsCatalog.ts (lines 446-480) — Serum K+ with EMERGENCY at >6.0; Serum Na+ 125/135/145/150/160 thresholds + OCR patterns + Hindi labels
3. **Pregnancy/Lactation boost meal** — `pregnancyBoost?: Meal` field on DailyPlan (types.ts ~line 142). Auto-added 11 AM ~300 kcal in `buildDailyPlan` (services/localDietService.ts around line 840) when isPregnantCondition OR isLactatingCondition. Profile: A2 milk + soaked almonds + walnuts (DHA) + black sesame (calcium + galactagogue) + raisins (iron) + saffron + ghee. Lactating variant adds fennel. MealType union extended in components/DietPlanDisplay.tsx + new "11 AM Boost" tab + HTML export wired.
4. **Drug-Diet Interaction Engine** — 6 new detectors in `utils/healthConditions.ts` (after isCardiacCondition):
   - `hasSulfonylurea` — glipizide/glimepiride/gliclazide/glibenclamide/glyburide + Amaryl/Diamicron/Daonil/Glynase/Glyfix/Glycomet-G
   - `hasInsulin` — `\binsulin\b` word-bounded + Lantus/Humalog/Novomix/Ryzodeg/Tresiba/Basaglar
   - `hasMetformin` — Glucophage/Glycomet/Obimet
   - `hasWarfarin` — Coumadin/Acitrom/Nicoumalone
   - `hasStatin` — 7 statin generics + Lipitor/Crestor/Zocor/Atorlip/Rosulip/Rozavel
   - `hasPotassiumRetainingDrug` — `\w+pril\b` + `\w+sartan\b` + spironolactone/eplerenone/amiloride/Aldactone
   - 5 new warning items wired into DietPlanDisplay banner (hypoglycemia, B12 depletion, warfarin-greens-INR, statin-CoQ10-grapefruit, K+ ER threshold)
5. **Recipe GI filter fix** — 5 grain-containing recipes in data/recipeLibrary.ts updated 'low'→'medium' (R2 foxtail, R4 pearl millet, R9 makki, R10 bulgur, R13 ragi+foxtail Jain)
6. **Validation loud in DEV** — recipeLibrary.ts validation now throws on `import.meta.env.DEV` with per-recipe detail; prod stays warn-only
7. **Saved plan dedup + cap** — `handleSavePlan` in components/AppContext.tsx fingerprints `name+planTitle+dayCount` within 24h window, caps at 30 plans
8. **Storage eviction at boot** — App.tsx useEffect calls `performStorageCleanup` if pressure high/critical, re-checks every 5 min

**Build verified TS 0, 16.78s, 915KB main + 517KB lazy pdf.**

---

## PART C — R52 VERIFICATION CHECKLIST (audit these FIRST)

### C1 — R52 Drug Interaction Coverage
1. Read `utils/healthConditions.ts` after line 130 — the 6 new detectors.
2. For each detector, list **at least 3 Indian brand names** I MAY have missed.
3. Are there any Indian generic suffixes (e.g., `-met` for metformin combos, `-pride` for sulfonylureas) not covered?
4. Does `hasPotassiumRetainingDrug` correctly EXCLUDE non-K-affecting `-sartan` siblings (any false positives)?
5. Is `hasInsulin` word boundary `\binsulin\b` strict enough? Could "insulin resistance" still trigger? (Verify on a Hindi/English mix string like "diabetes with insulin resistance")
6. Critical edge: is there an Indian rapid-acting insulin brand (e.g., Wosulin, Insugen) NOT in the detector?

### C2 — R52 Pregnancy Boost Correctness
1. Read `services/localDietService.ts` around line 840 for the pregnancyBoost meal definition.
2. Are macros consistent? `calories: 300, protein: 10, carbs: 12, fats: 22` → Atwater approx = 4(10) + 4(12) + 9(22) = 286 kcal. **Off by 4.7%**. Acceptable, but please flag if you think it's misleading.
3. Is the meal SAFE for a Jain pregnant patient? (Verify no onion/garlic/root veg in ingredient list.)
4. Is the timing (11 AM, between breakfast and lunch) clinically appropriate, OR should it be later to avoid stacking with breakfast probiotic milk?
5. For LACTATING patients in 2nd-6th month postpartum: is +300 kcal sufficient (WHO says +500)? Audit suggests the warning banner advises the rest is "distributed across regular meals" — is this realistic given the protocol's other slots are already calorie-fixed?
6. Does the boost meal interfere with the patient's IF window if they're on IF?
7. **DOES THE TAB ACTUALLY RENDER?** Trace from buildDailyPlan → DailyPlan → DailyPlanCard → mealTypes useMemo → tab UI. ("Integration ≠ Existence" pattern — verify end-to-end visibility.)

### C3 — R52 GI Filter Correctness
1. After R52's 5-recipe update, count total recipes per GI tier: `low`, `medium`, `high`. Should be 14 low + 5 medium + 0 high.
2. Did I miss any other grain recipes (carbs ≥40g) that should also be `medium`?
3. Recipe 14 (Bengali Mustard Oil Fish, carbs=8) — is it actually `low`? (Yes, but verify.)
4. Spot-check: is the scorer in `services/dietPlanScorer.ts` actually penalizing `medium` GI for diabetic patients? Find the boost/penalty constant.

### C4 — R52 Saved Plan Dedup Edge Cases
1. Read `handleSavePlan` in components/AppContext.tsx (after R52 changes).
2. Edge case: patient saves plan at 23:59, then again at 00:01 next day — does the 24h window catch it correctly? (Time math via `new Date(p.id).getTime()`.)
3. Edge case: identical name but different plan content — does the dedup wrongly skip? (Should it dedup on content hash instead?)
4. Edge case: 30 plans saved, oldest evicted — is the EVICTED plan logged anywhere for patient awareness?
5. Race: patient clicks "Save" twice rapidly within React's batch window — does dedup catch the duplicate?

### C5 — R52 Validation Loud in DEV
1. Read recipeLibrary.ts after line 1764 — the validation block.
2. Does `(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true` cast trigger any TS warning?
3. Will the `throw new Error(message)` block module load in Jest/Vitest test runs, potentially breaking tests?
4. In prod, can a single malformed recipe silently dropped by scorer leave the user with FEWER pickable options than expected → degraded variety?
5. Should there be a UI alert OR sentry-like reporting when validation fails in prod?

### C6 — R52 Electrolyte Catalog Integration
1. Read data/labFieldsCatalog.ts entries for potassium + sodium.
2. Are the OCR regex patterns case-insensitive AND handle multiple report formats (Thyrocare, Dr. Lal Path, Metropolis, Apollo, SRL)?
3. Does the Supplement Advisor read these new lab fields? Check `services/supplementAdvisor.ts` or wherever supplement rules fire.
4. Is K+ >6.0 wired to ANY UI alert OR only the diet-plan banner? Should it also block diet generation entirely?
5. Hindi label "पोटैशियम स्तर" — is the script consistent with the rest of the app's Hindi (Devanagari vs Devanagari with diacritics)?
6. Are physMin/Max bounds (K+ 1.0-10.0, Na+ 100-200) clinically reasonable? K+ at 1.0 is incompatible with life — should physMin be 2.0 to flag obvious typos?

---

## PART D — TWELVE NEW ANGLES (never audited — full deep dive)

### D1 — Onboarding Funnel Friction (15 min)
Walk through the user's FIRST 5 minutes:
1. Landing page → Language Picker → QuickStart vs UserInputForm (which fires?)
2. How many fields BEFORE patient sees any value (diet plan, dashboard)?
3. Is there a "skip" option for non-critical fields?
4. Does the Indian phone-input mask handle +91, 10-digit, dashes, spaces correctly?
5. If patient enters age as float (40.5), does it crash?
6. Auto-save mid-form: if patient closes browser at field 3, do they restart from field 1?
7. Profile pic: are file size limits enforced? Format whitelist (jpg/png only)?
8. Test Requisition step (mandatory per R149): does it actually appear? Skip blocked?

### D2 — Error Recovery & Empty States (10 min)
1. Patient enters nonsense in "otherConditions" (e.g., "asdfgh", emoji, 5000 chars): how does the engine handle?
2. Lab upload corrupted PDF: error UX?
3. Tesseract OCR fails to read: fallback to manual entry visible?
4. Diet generation fails (e.g., scorer returns 0 candidates): blank screen or graceful "couldn't build plan, please adjust X" message?
5. Snapshot tiles when zero data: do they show friendly empty state or "0" / "N/A"?
6. Browser localStorage disabled (private mode): does the app crash or warn?
7. Web Crypto unavailable (very old browser): does secureStorage gracefully degrade?
8. Voice meal logger when no microphone permission: error UX in EN/HI/TE/KN?

### D3 — Offline-First Behavior (10 min)
1. Patient opens app on subway with no signal: which screens work? Which fail?
2. PWA install prompt: triggers correctly on Android Chrome / iOS Safari?
3. Service worker: does it cache critical assets only, NOT PHI? (R51 fixed nav response leak — verify.)
4. IndexedDB writes during offline: queued and synced when back online?
5. Lab OCR while offline: works (Tesseract is local) OR fails (network dep)?
6. Diet plan generation offline: works (deterministic local)?
7. TTS Web Speech API offline: works on Android (yes) vs iOS (varies)?

### D4 — Persona Switching / Multi-User (5 min)
1. Family of 4 sharing one phone: can each member have separate profile?
2. Currently single-profile via userData — is there ANY multi-user infra hidden?
3. If patient switches diet type mid-session (veg → non-veg), do saved plans / favorites correctly disambiguate?
4. Clear All Data button: does it actually clear ALL keys, or leave orphaned data behind?

### D5 — Performance Budgets (10 min)
1. Lighthouse Performance score (estimate): main bundle 915KB is concerning. Identify top 5 dependency contributors.
2. First Contentful Paint target: <1.8s on 4G. Current?
3. Recipe library is loaded eagerly — should it be lazy-loaded per slot (only when user clicks Generate)?
4. lessons.ts data: are all 50 lesson HTMLs in main bundle or lazy?
5. Worker chunks: labParser.worker is separate (R32 fix) — verify still separate.
6. Memoization audit: how many components are wrapped in React.memo? Are any unmemoized list rows in TodaysNutritionSheet causing re-renders?
7. useEffect dependency lints: any missing deps causing stale closures?

### D6 — Deep Accessibility (10 min)
1. Keyboard nav: tab through entire onboarding without mouse. Any focus traps? Skip-to-content link (R34) actually works?
2. Screen reader (VoiceOver/NVDA simulation): are aria-labels present on icon buttons? Live regions on important state changes?
3. Color contrast: bulk slate-400→slate-500 fixed body text (R34). What about disabled buttons, secondary tile labels? Any failing WCAG AA (4.5:1) still?
4. Form field labels: are all `<input>` elements associated with `<label htmlFor>` OR `aria-label`?
5. Error messages: associated via `aria-describedby` with their input?
6. Modal dialogs: focus trapped? Esc closes? Restore focus to trigger on close?
7. Reduced motion (R48): are ALL animations conditionally disabled, or just the major ones?
8. RTL: any string concatenation that would break for future Urdu/Arabic support?

### D7 — Touch / Mobile Gestures (5 min)
1. Touch target minimum 44×44 CSS px: audit FAB, BottomTabBar, MealCard buttons, calendar date picker.
2. Pinch-to-zoom: disabled or enabled? (Should be enabled for accessibility.)
3. Swipe gestures: implemented anywhere? If yes, is there fallback for users who can't swipe?
4. Long-press: any context menus?
5. Tap-to-call on phone numbers (9993339383): wrapped in `tel:` link?
6. Safe-area-inset for iPhone notch / dynamic island: respected on bottom tab bar?

### D8 — Notification & Reminder Logic (5 min)
1. Reminders feature: is it active? Web Notifications API permission flow?
2. 9 PM sleep window reminder (Sir's mandatory): wired?
3. Hydration nudges from WaterTracker: any?
4. Daily lesson reminder: scheduled?
5. Weekly detox cleanse Day 25/32/50/60/75 markers: surfaced anywhere?

### D9 — Print / Export Quality (5 min)
1. Print Diet Plan: page breaks land mid-recipe?
2. PDF export (if any): quality, fonts, page count for a 7-day plan?
3. Hindi/Telugu/Kannada glyphs in print: render correctly or fall back to boxes?
4. Grocery list print: alphabetized correctly?
5. Lab report export (Reports tab): includes all relevant fields?

### D10 — Lab Parser / Manual Entry Robustness (10 min)
1. Tesseract.js confidence threshold: what's the cutoff for auto-accept vs flag-for-review?
2. Hindi/Telugu/Kannada lab values: OCR robust or English-only?
3. Manual lab entry: validation on each field's physMin/physMax (R157 work)?
4. Plausibility: HbA1c 35% should NOT be accepted (typo for 3.5%?) — any safeguard?
5. Unit conversion: glucose mg/dL ↔ mmol/L handled? Some labs use SI units.
6. Cholesterol panel: total = HDL+LDL+VLDL — auto-check sum or accept independently?

### D11 — Educational Content Delivery (50 lessons) (5 min)
1. Lesson 1-50 HTMLs in /public/lessons/: file sizes? Total weight?
2. LessonModal: lazy-loads lesson HTMLs?
3. Audio (TTS / pre-generated MP3): which lessons have audio?
4. Prev/Next navigation between lessons: works correctly at boundary (L1 prev, L50 next)?
5. Progress tracking: which lessons has the user completed?
6. Citation links inside lesson HTMLs: external links open in new tab? Sanitized?

### D12 — Voice Meal Logger + Chip Logger Consistency (5 min)
1. Both end up writing to same dailyLogs[date] structure?
2. Chip logger has 1-tap quick-pick — does voice logger have parity for common items?
3. Voice transcription confidence threshold?
4. Hindi voice → English meal parser: does it work? (मेरा नाश्ता था पनीर भुर्जी और एक अंडा)
5. Punjabi/Marathi voice input: any handling?

---

## PART E — CROSS-CUTTING DEEP DIVES (only if time permits — these are nuanced)

### E1 — Storage Layer Audit
- Enumerate ALL localStorage keys the app reads/writes. Categorize: PHI / preferences / cache / dev-only.
- Which PHI keys still use unencrypted localStorage (R50 secureStorage only migrates 2 keys at boot)?
- Identify backup/restore path: can a user export their data and re-import on a new device?
- Identify "clear data" path: does it ALSO clear IndexedDB master key (else: orphaned ciphertext)?

### E2 — Type Safety Audit
- Find any remaining `as any`, `as unknown as`, or `@ts-ignore` / `@ts-expect-error` after R25 cleanup.
- Optional chaining that masks real bugs (e.g., `something?.value ?? 0` where `something` should never be undefined)?
- Non-null assertions (`!`) left in production code (R33 removed some — check for new ones)?

### E3 — Security Surface Audit
- Identify every `dangerouslySetInnerHTML`, `innerHTML =`, `document.write`, `eval`, `Function()` in src.
- Identify every external URL fetched. Any inadvertent CORS leak?
- `target="_blank"` without `rel="noopener noreferrer"`?
- Form actions that POST anywhere? (Should be zero — Light v1.)
- iframe usage? sandbox attr set?

### E4 — Single-Axis Drift Audit (Sir's Forbidden Language)
- Grep for: `mediterranean`, `predimed`, `omega-3`, `omega 3`, `anti-inflammatory`, `low.saturated`, `cardiac.cautious`, `cholesterol.cautious`, `limit.ghee`, `watch.sat.fat`, `low.fat`, `low.cholesterol`.
- Report EACH occurrence with file:line + verdict (drift / legitimate / needs Sir review).

### E5 — Banned Foods Audit
- Grep for: `tofu`, `soy`, `edamame`, `sprouts`, `moong.sprout`, `chana.sprout`, `legume.protein`, `dal.primary`.
- Confirm NONE are in user-facing diet plans, recipes, snack chips, or starter foods.

### E6 — Indian Cultural Sensitivity Audit
- Jain restrictions: zero onion/garlic/root veg in any Jain-tagged path. (R26 Fix 1 + R29 verify.)
- Hindu fasting days (Ekadashi, Mahashivratri): app aware?
- Muslim Ramadan: does IF/fasting logic conflict with patient's existing 30-day fast? (Optional — but a real-world bug.)
- Pregnancy + Indian cultural foods (e.g., 5th-month "godh bharai" feasts): does app handle "cheat day" requests gracefully?

### E7 — Clinical Safety Net Audit
- If patient enters HbA1c 14% + on insulin + claims they're starting IF tomorrow: does app intervene with a HARD warning, not just a banner?
- If patient enters K+ 6.5 in lab intake: does app flash a "GO TO ER" overlay, or quietly grade it severe?
- If patient is on warfarin and adds high-Vit-K meal manually: does the chip/voice logger warn?
- Suicide / self-harm keywords in journalEntries: any safety routing? (Mental health overlap with chronic disease.)

---

## PART F — OUTPUT FORMAT (strict)

For EACH finding, produce:

```
[TIER] [ID] — [Short Title]
File: path/to/file.ts:lineNum
Evidence: <2-3 lines quoted/paraphrased>
Why it matters (clinical / UX / perf / security): <1-2 sentences>
Concrete fix: <code-level suggestion OR architectural sketch>
Estimated effort: <Quick (≤15 min) / Medium (1-2h) / Deep (½-1 day) / Sprint (2-5 days)>
Verification step: <how Sir confirms it's fixed>
```

**Tier definitions:**
- **CRITICAL** — patient safety, data loss, security exploit, app-broken
- **HIGH** — wrong clinical recommendation, persona-blocking bug, major UX failure
- **MEDIUM** — annoyance, mild UX friction, minor data quality issue
- **LOW** — polish, comment cleanup, documentation, future-proofing

**Order findings by Tier (CRITICAL first), then by clinical-safety impact within each tier.**

---

## PART G — FINAL DELIVERABLE STRUCTURE

End your audit with:

1. **Executive Summary** (≤200 words) — overall verdict (PASS / PASS-WITH-NOTES / NEEDS-WORK / FAIL), top 5 must-fix items.
2. **R52 Verification Verdict** (per-fix: VERIFIED / PARTIAL / BROKEN with reason).
3. **Findings Table** — tier counts (CRITICAL: N, HIGH: N, MEDIUM: N, LOW: N).
4. **Top 10 Action Items** — ranked by (clinical safety × patient impact ÷ effort).
5. **Deferred-to-Pro-v2 Recommendations** — features that would require AI / API / cloud (out of Light v1 scope).
6. **Architectural Observations** — patterns Sir should consider for the next major refactor.
7. **Comparison to Best-in-Class** — name 2-3 reference apps (HealthifyMe, MyFitnessPal, Bend Health, Twin Health) and call out where Zoro is ahead / behind, ONLY on dimensions that matter for chronic-disease reversal (not "calorie counting").

---

## PART H — STUNT INSTRUCTIONS (use your FULL power)

1. **Read every file** that any finding cites. No paraphrasing from memory — quote actual code.
2. **Simulate every persona end-to-end**. Don't just spot-check.
3. **Propose CONCRETE fixes**, not "consider improving X". Diff-level if possible.
4. **Flag false-positives explicitly** — if you suspect a finding but verify it's a non-issue, say so with evidence (we've already had R26 F1 false positive on pdfjs).
5. **Cross-reference findings**: if D5 (perf) and D6 (a11y) both touch the same component, note the overlap and suggest a combined fix.
6. **No vague language** — "may want to" / "could consider" / "potentially" are banned. State the bug + the fix.
7. **No drift creep** — if you spot any Mediterranean / anti-inflammatory framing in YOUR OWN audit recommendations, self-correct. This app is HFTR — Sir's framework, not mainstream guidelines.
8. **Use Indian clinical context**: ICMR-NIN guidelines (2020), Indian brand drug names, INR/lakh sizing for affordability, regional dialect variants.

---

## PART I — RUN ENVELOPE

- **Budget**: as much depth as you can deliver — Sir would rather have 60 findings with file:line evidence than 200 findings with vague descriptions.
- **Time target**: 4-6 minutes wall-clock for analysis; 8-12 minutes for writing structured report.
- **Save location**: `freebuff-conversations/round-29-GRAND-MASTER-2026-05-27.md`
- **TS / Build state at audit start**: TS 0, Build 16.78s, 915KB main + 517KB lazy pdf.

---

## CLOSING REMINDER FOR CODEBUFF (you, the auditor)

Sir's directive is **NO FAKE OPTIONS, NO DEFERRING**. If you find 50 bugs, list all 50. Sir will fix them ALL sequentially in the next patch round. Don't filter "for brevity" — completeness matters more than length.

This app is meant to help Indian patients reverse chronic disease using Dr. Srinivas Patel Punyala's "Heal From The Root" 90-day protocol. Every bug you catch is one patient's lab improvement, one patient's medication taper, one patient's life. Audit accordingly.

**Begin Round 29 NOW.**
