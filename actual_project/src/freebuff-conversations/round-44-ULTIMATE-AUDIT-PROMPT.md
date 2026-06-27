# Round 44 — ULTIMATE DEEP AUDIT (Post R70–R96 + Verify Round)

**Date:** 2026-05-28
**Target patches in scope:** R70 LandingQuiz · R71 PDF+QR · R72 Polish · R73 Streak IST · R74 Quiz options · R75 5-slide flow · R76 Baseline buttons · R77 Real-usage audit · R78 33-feature audit · R79 CKD3 false-confidence · R80 Gout · R81 IBD · R82 Pregnancy+Anti-TB+Antifungal · R83 Dialysis banner · R84 Multilingual safety prefix · R85-R89 audit verifications · R94 LCP splash · R95 WCAG · R96 Cialdini
**Goal:** Find every error, bug, race condition, edge case, security flaw, accessibility violation, or practical patient-facing problem that survived 251 Vitest tests + browser smoke testing.

---

## 🎯 YOUR ROLE

You are a **senior code auditor + clinical-safety reviewer** working on a chronic-disease reversal app that serves real Indian patients. The lead AI (Claude Opus 4.7 Max) just shipped 28 patches in one autonomous session. Some of those patches were function-tested + browser-smoke-tested but NOT every code path was exercised at the engineer level. Your job: find what slipped through.

**Severity tiers:**
- **CRITICAL**: patient could be harmed (wrong meal for CKD, wrong reading for IST midnight, wrong drug warning suppressed, etc.)
- **HIGH**: feature silently broken or false-confidence (claims to do X but doesn't)
- **MEDIUM**: UX degradation, accessibility violation, error not handled
- **LOW**: code smell, unused dead code, naming inconsistency

**Mandatory output format:** finding number · file:line · severity · 1-line problem · 1-line fix · 1-line proof-of-bug (concrete reproduction scenario, NOT generic "this could happen")

---

## 📂 PATCH-BY-PATCH AUDIT TARGETS

### R70 LandingQuiz (`components/LandingQuiz.tsx`)
Sir's directive: 8 original curiosity questions, NO score, acknowledgment options + wisdom reveal.
**Scrutinize:**
- Back-button mid-quiz: does pressing browser-back during Q3 corrupt state?
- Browser refresh on Q5: do you lose progress or get stuck on stale wisdom?
- Multiple option clicks on same Q: locked correctly?
- The `selected !== null` guard — works with React 19 strict mode double-render?
- Are all 8 wisdom strings present and bilingual? Check for typos in Hindi text.
- `setTimeout(setCopied(false), 2000)` clones — any stale closure?

### R71 + R72 BookDownloadQR (`components/BookDownloadQR.tsx` · `scripts/generate-placeholder-pdf.mjs`)
**Scrutinize:**
- `URL.revokeObjectURL` timing on Copy: does the 2-sec reset race with rapid double-click?
- `navigator.clipboard.writeText` in iframe contexts — does the legacy fallback actually copy in Safari/iOS WebView?
- QR code aria-label leaks the absolute URL — privacy concern if patient screen-shares?
- PDF stream completion — does the `await new Promise((resolveStream))` correctly wait for pdfkit finalization?
- `dangerouslySetInnerHTML` on QR SVG — what if `qrcode` library output ever contains user-controlled data? (currently URL only — verify it's properly escaped)
- The `useEffect` cancellation flag: race condition if `bookUrl` prop changes during async generate?

### R73 Streak IST timezone (`utils/dateUtils.ts` + 14 migrated callsites)
**Scrutinize:**
- `getLocalDateStringNDaysAgo(daysAgo)` — does `setDate(d.getDate() - i)` correctly handle DST spring-forward / fall-back in IST? (IST has no DST but other locales might)
- Patient who travels US→India mid-protocol — does her streak survive timezone change without breakage?
- The historical UTC-stored data referenced in `dateUtils.ts` comment: is there an existing migration path? Or does Day-1 patient who logged at 2 AM IST on May 27 now lose that entry because the lookup uses local date?
- 14 migrated callsites — verify ALL are migrated. Look for stray `new Date().toISOString().split('T')[0]` in: mockData.ts · CoachDashboard · AppointmentCalendar · BodyMeasurementsTracker · ExportBackup · Journal · LabReportIntake · HealthMonitor · Challenges — these were NOT migrated. Audit each: do any of them participate in streak math?
- `getLocalTimezoneOffsetHours()` sign inversion: returns +5.5 for IST. Verify the inversion is correct (JS getTimezoneOffset returns minutes WEST of UTC, so IST returns -330; we negate → +330 → /60 → +5.5).

### R75 5-Slide Landing (`components/LandingPage.tsx`)
**Scrutinize:**
- Slide 2 (Quiz) sets `currentSlide` advancement in LandingQuiz's `onCTAClick`. Race: if user clicks the bottom Nav "Next" button while quiz is mid-question, does it advance the slide OR the quiz question?
- Bottom Nav "Back" on Slide 5: does going back to Slide 4 reset the quiz state on Slide 2?
- Sticky top bar progress bar: does the `aria-valuenow` update when `currentSlide` changes?
- `mounted` state re-triggers per slide change — what if user rapidly clicks Next 3x? Does any animation get stuck?
- Slide 2 has `showNext=false` (quiz manages its own). But what if quiz never completes? Patient stuck on slide 2 forever with no back button?

### R76 Baseline Buttons (`components/BaselineTestRequisition.tsx` + `App.tsx`)
**Scrutinize:**
- `setTimeout(() => { removeChild + revokeObjectURL }, 200)` — what if user navigates away within 200ms? Memory leak on the unremoved anchor?
- `baselineAcknowledged` state mutation — concurrent localStorage write + React state update: any chance of ordering issues that re-render the gate spuriously?
- The `try { localStorage.setItem... } catch {}` swallows quota errors silently. If quota is full, patient clicks Continue → state changes but localStorage doesn't persist → reload → patient back on baseline page. Silent failure.

### R79+R80+R81 Patient-Safety Filters (`services/localDietService.ts` deriveConditionModifiers)
**Scrutinize:**
- The R80 gout regex `/\b(gout|uric acid|hyperuricemia|allopurinol|febuxostat|zyloric|zyloprim)\b/`:
  - FALSE POSITIVE: patient with "no gout history" in conditions text — does the word "gout" still trigger? (boundary check)
  - FALSE NEGATIVE: patient on "Zyloric" (case-sensitive missing?) — verify case-insensitive
  - "Uric Acid: 4.5 (Normal)" — patient's lab REPORTING text contains "uric acid" → false positive?
- R81 IBD regex `/\b(ibd|inflammatory bowel|crohn|ulcerative colitis|colitis flare|ibd flare|ileitis|active flare)\b/`:
  - "history of mild colitis, currently resolved" — currently NOT in flare but regex matches "colitis" → false positive restricts raw fiber unnecessarily
  - Patient with "irritable bowel syndrome" (IBS, different condition) — does "ibd" word boundary correctly NOT match?
- R79 CKD3 threshold: `cond.severity === 'severe'` fires at creatinine > 2.0. What about creatinine = exactly 2.0? Boundary case — does it go to moderate or severe?
- All three new restrictions stack with the existing recipe filter — but the recipe filter checks `r.ckd_safe` boolean. Are ALL recipes correctly tagged? Count `ckd_safe: true` (23) + `ckd_safe: false` (17) = 40, but recipe library has 65 recipes. **25 recipes have NO `ckd_safe` tag** — the filter treats undefined as falsy (excludes them). Is that the intended fail-safe behavior, or are 25 valid recipes silently excluded?

### R82 Pregnancy + Anti-TB + Antifungal (`utils/patientGuard.ts`)
**Scrutinize:**
- Archetype check ORDER matters because they `return` on first match. With pregnancy + rifampicin + biologic — which fires first?
- `hasPregnancyUnsafeAntibiotic` regex includes some antibiotics that also overlap with Anti-TB list (rifampicin is sometimes classified as antibiotic). Possible double-firing or wrong archetype winning?
- Antifungal Cat D applies to high-dose Fluconazole (>150 mg/day). Current detector `hasAntifungalAzole` matches ANY fluconazole, including single 150 mg dose for vaginal candidiasis (which is Cat C, acceptable). Is the body text accurate for this dual-mode case? Could a patient get incorrectly blocked from a routine single-dose treatment?

### R83 Dialysis Banner (`services/localDietService.ts`)
**Scrutinize:**
- `isDialysisSupervisedMode = potassiumMgMax <= 2000 && proteinCapGPerKg <= 0.6`. The R79 CKD3 path sets potassiumMgMax to 3000, NOT 2000. So banner only fires for CKD 4-5. But what if a patient has BOTH CKD3 AND another condition (e.g., chronic hyperkalemia from spironolactone) that drops K+ ceiling separately? The current logic only checks the FINAL combined value. False trigger possible.
- Banner text mentions "🚨" emoji + "Emergency: 9993339383". If clinic phone changes (CLINIC_CONFIG.phoneNumbers[0]), the hardcoded 9993339383 in the dialysisBanner template literal still uses CLINIC_CONFIG.phoneNumbers[0] — verify correctly. (Or is it hardcoded?)

### R84 Multilingual Safety Prefix (`components/GuardBlockOverlay.tsx`)
**Scrutinize:**
- `readPatientLanguage()` reads localStorage every render. If user changes language mid-session (via Settings), does the next critical guard pick up the new language? Or stale?
- `lang={readPatientLanguage()}` HTML attribute — does it correctly hint screen readers to switch voice/pronunciation?
- The Hindi/Telugu/Kannada strings hardcoded in GuardBlockOverlay — should they live in `data/landingTranslations.ts` like other multilingual content? Currently duplicated in 2 files (patientGuard.ts AND GuardBlockOverlay.tsx). DRY violation + drift risk.
- The prefix is `role="alert"` — does it announce twice (once via role="alert" + once via aria-describedby in alertdialog)?

### R94 LCP Inline Splash (`index.html`)
**Scrutinize:**
- The inline `<style>` keyframe `zoro-pulse` — does it conflict with Tailwind keyframes after React mounts?
- The splash div has `position:fixed;inset:0;z-index:1`. If React's actual UI also has z-index:1 elements, do they stack correctly?
- On extremely slow networks where Inter font hasn't loaded, the splash uses font-family stack ending in `sans-serif` — verify FOUT acceptable
- The splash never auto-removes. React replaces `#root` content on mount → splash gone via React render. But if React throws during initial render, splash stays forever with no error to the patient. Add a 10-second timeout that shows "Loading taking too long — refresh"?

### R85-R89 Verifications
**Scrutinize:**
- R85 Body Measurements: the localStorage key `zoro:body_measurements_v1` is read by which other components? Are all readers updating their derived state when this changes?
- R88 Lab Report Intake — `Save All` button: if user clicks twice rapidly, does it create duplicate entries?
- R89 Reminders: the `Notification API` permission flow — does the app check the current permission state before scheduling? If permission was revoked after grant, reminders fire silently with no UI warning.

### R96 Cialdini
**Scrutinize:**
- Sir's clinical-ethics decision to skip Scarcity — is there any current copy in the app that accidentally implements Scarcity (e.g., "Limited time offer", "Only N spots left")? Verify zero such occurrences.

---

## 🔬 CROSS-CUTTING CONCERNS (check across all files)

1. **Race conditions on `setState` after async**: any `setState` call inside async function that completes after component unmount?
2. **Untyped `any` leaks**: grep for `as any` and `: any` — note context, severity
3. **Hardcoded strings that should be translated**: search for English-only strings in components that render to all 4 languages
4. **Silent catches**: every `catch {}` should either log or surface to user; verify no critical errors swallowed
5. **Date string format inconsistency**: After R73, all daily-log paths should use `toLocalDateString()`. Verify NO orphan `toISOString().split('T')[0]` in code paths that affect streak/log/today's plate
6. **localStorage quota exceeded**: which writes are wrapped in try/catch and which throw uncaught?
7. **IndexedDB version migrations**: R73 didn't bump storage version. Will old patients have date keys in UTC format that no longer match the new local lookup keys?
8. **React 19 strict mode**: any `useEffect` with side effects that double-fire?
9. **Memory leaks**: every `setTimeout` in components should have cleanup in useEffect return
10. **ARIA live regions**: any duplicate announcements when both `role="alert"` and `aria-live="assertive"` are set?
11. **PII in error messages**: grep `console.error` and check no patient name/condition/medication is logged
12. **Build artifacts**: are old `dist/` files cached and serving stale code? Verify dev/prod parity

---

## 🎯 SPECIFIC SCENARIOS TO REPRO

For each, simulate the patient input and trace the code:

| # | Patient scenario | Expected | What to check |
|---|------------------|----------|---------------|
| 1 | Pregnant + Insulin + Rifampicin | PREGNANCY_WITH_INSULIN (older C1 archetype) should win OR Anti-TB? | Archetype priority |
| 2 | CKD Stage 5 + Pregnant + Fluconazole | Multiple criticals — which surfaces? | Same as above |
| 3 | Patient with HbA1c 6.5 + Allopurinol | Only restrictPurines, no diabetic-severe | Multi-condition stacking |
| 4 | Telugu user with creatinine 1.7 + IBD | Plan intro should have BOTH CKD3 + IBD reasons in modifiers.reasons array | Stacking order |
| 5 | User logs meal at 12:01 AM IST on May 30 | Stored under "2026-05-30" via R73 fix. Streak counter on May 29 23:55 IST shouldn't yet count this as Day 30. | IST boundary |
| 6 | User switches from Hindi to Telugu mid-session | Next critical guard shows Telugu prefix (not Hindi cached) | readPatientLanguage live |
| 7 | User uploads a 50 MB PDF to Lab Report Intake | App doesn't crash; user gets reasonable size limit warning | File size guard |
| 8 | Splash skeleton + slow 3G | Splash visible for ~5 seconds; then React renders | LCP path |
| 9 | User completes quiz, clicks "See what you'll get" 3 times rapidly | Doesn't advance to Slide 5 (skip Slide 3+4); stays at Slide 3 | Click debouncing |
| 10 | User opens app on Day 91 (post-protocol) | Day-90 BeforeAfterCard available; Day 91+ DIADEM offboarding lessons SHOULD appear but are deferred. Current behavior: ??? | Day-91 state |

---

## ⚠️ KNOWN DEFERRED ITEMS (DO NOT FLAG, but verify they don't break anything)

- 11 pregnancy archetype FULL body translations to HI/TE/KN (only safety prefix translated — body remains English)
- Recipe Library 65 → 180 (incomplete content sprint)
- Day 21-30 plateau lessons (3 missing)
- Day 91+ DIADEM offboarding (12 missing + UI mode not built)
- Day 31-89 lesson gaps (~40 missing)
- Cross-tab causality tokens (M2) — not yet implemented
- Scarcity Cialdini principle — intentionally not added per clinical ethics

---

## 📤 OUTPUT FORMAT

```
## FINDINGS SUMMARY
- CRITICAL: <count>
- HIGH: <count>
- MEDIUM: <count>
- LOW: <count>
- Total LOC scanned: <count>

## FINDING #1
File: utils/dateUtils.ts:45
Severity: HIGH
Problem: getLocalDateStringNDaysAgo doesn't handle locale fallback when window is undefined in SSR
Fix: Add typeof window !== 'undefined' guard before reading getDate
Reproduction: In Node.js test environment without window, calling getLocalDateStringNDaysAgo(7) throws ReferenceError
Affected callers: hooks/useStreak.ts:67 (calculateStreakFromLogs)

## FINDING #2
...
```

Up to **50 findings**. Prioritize by patient-safety impact. Include LOW findings only if they're truly trivial (e.g., 1-line dead code).

---

## 🏁 START NOW

Begin systematic file scan. Output findings as you discover them — no need to batch. Sir is awaiting actionable items, not a polished report.

**Files of highest interest (start here):**
1. `services/localDietService.ts` (deriveConditionModifiers + plan intro)
2. `utils/patientGuard.ts` (13 archetypes + multilingual)
3. `utils/dateUtils.ts` + all 14 migrated callsites
4. `components/GuardBlockOverlay.tsx` (multilingual prefix render)
5. `components/LandingPage.tsx` (5-slide flow)
6. `components/LandingQuiz.tsx` (state machine)
7. `components/BookDownloadQR.tsx` (clipboard + revokeObjectURL)
8. `components/BaselineTestRequisition.tsx` + `App.tsx` baseline state
9. `index.html` (LCP splash + CSP)
10. All 110 .tsx files for cross-cutting concerns

End when you've reported findings or confirmed clean.
