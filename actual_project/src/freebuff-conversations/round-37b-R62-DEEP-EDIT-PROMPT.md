# 🔬 CODEBUFF ROUND 37b — R62 DEEP EDIT AUDIT

> **Mission: brutal line-by-line review of every R62 change.** Find every bug, every edge case, every integration gap, every type miss, every UX regression, every locked-rule drift, every privacy leak, every accessibility miss. Be cruel. Sir's directive: "complete deep editing" — no flattery, no PASS-WITH-NOTES, every minimal error.
>
> **Pattern locked 37 rounds:** every external audit catches what internal review misses. R62 shipped 7 fixes + 6 NEW files + 11 modifications in ~3 hours. High probability of subtle gaps. Find them all.

---

## PART 0 — Setup & Context

### App
**Zoro NutriDiet — Heal From The Root** by Dr. Srinivas Patel Punyala (Davanagere, 9993339383). React 19 + TypeScript 5.8 + Vite 6 + Tailwind 4 + PWA + IndexedDB + Web Crypto. Light v1 mandate: ZERO AI / ZERO API / ZERO cloud (OpenFoodFacts barcode only). Target patient: Indian adults 30-70 yrs with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI.

### R62 Patch (just shipped — what you are auditing)
- **C6** Last remaining R36 CRITICAL — Steroid-induced diurnal hyperglycemia detector + warning
- **H7** Cialdini Authority — `DoctorCredentialBanner.tsx` (NEW, 3 variants × 4 langs)
- **H8** Cialdini Social Proof — `data/testimonials.ts` (NEW, 8 anonymized seeds) + `TestimonialsDisplay.tsx` (NEW)
- **H9** Caregiver share — `ShareProfileButton.tsx` (NEW, Web Share API + WhatsApp wa.me fallback)
- **M6** Crash defense — `ErrorBoundary.tsx` (NEW class component) wrapping DietPlanDisplay + LabReportIntake
- **M7** Modal accessibility — `useFocusTrap.ts` (NEW hook) applied to SlipRecoveryModal + GuardBlockOverlay + HyperkalemiaERAlert
- **M10** PWA offline robustness — `sw.js` v1 → v2 with 3-tier offline navigation fallback

Build: 1094 KB main (net-zero growth via tree-shaking) + 517 KB pdf lazy chunk. TS 0 errors. Production build passes.

---

## PART 1 — Sir's ABSOLUTELY LOCKED CLINICAL FRAMEWORK (carry through every line of review)

### Single-axis rule (sacred)
- ONLY excess CARBOHYDRATE causes disease.
- Saturated fat / eggs (with yolk) / ghee / coconut oil / butter / paneer / A2 milk = **THERAPEUTIC** (not just allowed — they are the CORE of healing).
- Evidence: Siri-Tarino 2010 (n=347,747 meta), Schwarz 2015 (fructose vs starch), Rinella 2023 (MASLD nomenclature), Kearns 2016 (sugar industry).

### Forbidden framings (zero occurrences — flag every drift as CRITICAL)
- mediterranean / Mediterranean diet / PREDIMED
- omega-3 (as benefit claim — use "essential fatty acids" or omit)
- anti-inflammatory (use "tissue-supportive" or "therapeutic")
- low-saturated-fat / limit sat fat / watch sat fat
- cardiac-cautious / cholesterol-cautious / limit ghee / low-fat / heart-healthy fat

### Banned ingredients (zero user-facing occurrences — flag as CRITICAL)
- tofu / soy / edamame / soya / TVP (phytoestrogen)
- sprouts (any variety — moong, chana, methi, alfalfa)
- legumes as PRIMARY protein (small portions OK only as Ayurvedic Phase 1 digestive base)

### Identity (HFTR is Dr. Srinivas's OWN formula)
- NEVER brand as keto / paleo / AIP / carnivore / atkins
- Brand string exact: "Zoro NutriDiet — Heal From The Root"
- Doctor: Dr. Srinivas Patel Punyala — MBBS — 9993339383 / 9642965723 — Davanagere, Karnataka

### Architecture
- Light v1 — ZERO AI / ZERO API / ZERO cloud
- All patient data local-first, AES-GCM 256 encrypted (R50), key in IndexedDB
- OpenFoodFacts barcode-only allowed external

---

## PART 2 — R62 FILE-BY-FILE DEEP EDIT TARGETS

### 2.1 NEW FILES (6) — review every line, find every bug

| File | Lines | What it does | Specific deep-edit concerns |
|------|-------|-------------|---------|
| `components/DoctorCredentialBanner.tsx` | 220 | Cialdini Authority — Dr. Srinivas identity surfaced in 3 variants × 4 langs | Phone regex normalization · variant prop default · safe tel: href · Telugu/Kannada fallback · accessibility |
| `components/TestimonialsDisplay.tsx` | 185 | Cialdini Social Proof — anonymized testimonial carousel | Filter chain priority · compact-mode determinism · scroll-snap on iOS Safari · empty-list guard |
| `components/ShareProfileButton.tsx` | 210 | Caregiver/family share via Web Share API + WhatsApp fallback | XSS in encodeURIComponent · privacy posture (zero PHI in share text) · noopener+noreferrer · clipboard fallback chain |
| `components/ErrorBoundary.tsx` | 170 | Class-component crash defense | `declare` field hack — is it sound? · errorLog cap correctness · PHI leak risk in stack traces · reload race |
| `data/testimonials.ts` | 240 | 8 anonymized seed testimonials | Privacy: are initials truly non-identifying? · Lab tuple realism · forbidden-framings check · Sir's identity preserved |
| `hooks/useFocusTrap.ts` | 140 | Modal accessibility helper | First-focusable race · removed-mid-trap edge case · setTimeout cleanup · SSR safety |

### 2.2 MODIFIED FILES (11) — review every diff, find every regression

| File | Change | Specific deep-edit concerns |
|------|--------|------|
| `utils/healthConditions.ts` | + `hasSteroidRegimen()` (~28 lines) | Regex precision: false positives like "predates" / "cortisone-free" / "post-medrol" / "pre-budesonide"? Inhaled-only steroids (Pulmicort inhaler — 200 mcg twice daily) carry MINIMAL systemic glucose impact — should they trigger? |
| `utils/mealMedInteractions.ts` | + steroid warning + import | Warning copy: is "(prednisolone / dexamethasone / methylprednisolone / deflazacort / Wysolone / Omnacortil / Medrol)" the right disclosure? Hindi/Telugu/Kannada translation MISSING — warning is English only. Steroid taper context (patient on 2.5 mg/day prednisolone vs 60 mg/day) — same warning? |
| `data/clinicConfig.ts` | DEFAULT_PHONES array seed change | env override branch — if `VITE_CLINIC_PHONES=' '` (whitespace only), does it correctly fall through to default? `.split(',').filter(Boolean)` strips empty strings — verify. |
| `App.tsx` | + ErrorBoundary import + 2 wraps | Wraps planner-tab DietPlanDisplay AND lab_intake-tab LabReportIntake. What about ChipMealLogger? BarcodeScanner? VoiceMealLogger? PhotoMealLogger? FastingTracker? OCR worker can throw too — should we wrap MealLoggerHub? Why wasn't Dashboard wrapped? |
| `components/LandingPage.tsx` | + 2 sections (Banner + Testimonials) | Section 3.5 banner uses `variant="full"` + `language={language}` — but language is `SupportedLanguage`, banner expects `'en' \| 'hi' \| 'te' \| 'kn'`. Type compatibility? Section 3.6 testimonials carousel — does it scroll-snap properly on iOS Safari (which has scroll-snap bugs)? |
| `components/DietPlanDisplay.tsx` | + footer banner | Banner uses `language="en"` hardcoded — but the patient's language could be HI/TE/KN. Why not `isHindiUser ? 'hi' : 'en'` pattern like Dashboard does? |
| `components/Dashboard.tsx` | + ShareButton + Testimonials (Day-7+) | ShareProfileButton receives `dailyPlan={undefined}` — share text will skip meal lines. Is this UX acceptable? Dashboard does not own dietPlan — should it accept it as a prop or via useAppContext? |
| `components/SlipRecoveryModal.tsx` | useRef + useEffect replaced with useFocusTrap | Removed the explicit `primaryRef` + .focus() call. useFocusTrap focuses FIRST focusable inside container. Verify: first focusable is the primary "Got it — keep going" button (not the close button or tel: link). |
| `components/GuardBlockOverlay.tsx` | + useFocusTrap with dismissible logic | `isDismissible = guard.severity !== 'critical'` — but `severity` is `'critical' \| 'warning' \| 'info'`. For 'warning' severity, the override checkbox flow allows continuing. If patient Escapes the modal mid-checkbox, do they bypass the override entirely? |
| `components/HyperkalemiaERAlert.tsx` | + useFocusTrap NON-dismissible | dismissible:false means Escape does NOTHING. But the component renders nothing if `acknowledged` is true. What if patient clicks Acknowledge button → state changes to acknowledged → component unmounts → focus restoration may fail because original opener is gone? |
| `public/sw.js` | VERSION bump + 3-tier fallback | The inline minimal HTML offline page includes `tel:+919993339383` — but Sir's clinic config phones are dynamic via env. Hardcoding is brittle. Also: inline HTML uses `<style>` tag inside the response — CSP issues? Service worker scope correctly bounded to '/'? Old `zoro-v1-shell` and `zoro-v1-runtime` caches deleted properly? |

---

## PART 3 — DEEP-EDIT QUESTIONS (answer each with file:line evidence)

### Domain 1 — Steroid detector (C6)
**Q1.1** Does the regex `\bprednisolone\b` correctly match "prednisolone 10 mg PO daily" but NOT match "post-prednisolone era" or "pre-prednisolone trial"? Test all 25 brand patterns in the regex against 10 false-positive strings and 10 true-positive strings.

**Q1.2** Inhaled steroids (Pulmicort/Foracort — 100-400 mcg twice daily delivered via DPI/MDI) have systemic glucose impact of <2 mg/dL at therapeutic doses — vastly smaller than oral 10 mg prednisolone (which raises 4-h post-dose glucose 40-80 mg/dL). Should `hasSteroidRegimen` differentiate by route? Currently it does NOT, so a patient on Pulmicort-only would get the same DIET WINDOW MUST BE MODIFIED warning as a patient on 30 mg/day oral Wysolone. Is this over-warning acceptable (better safe than sorry) or harmful (alert fatigue, false reassurance bypass)?

**Q1.3** The warning copy is English-only. Sir's patient base includes Hindi/Telugu/Kannada speakers. The other R61 warnings (Lithium × Na, MTX × folate, etc.) are also English-only. Should R62 ship multilingual steroid warning, or wait for a broader i18n sweep across all warnings?

**Q1.4** The warning says "before your steroid dose" — but patient may be on bedtime dexamethasone (10 PM dose → 6 AM peak). The standard "8 AM steroid = 12 PM peak" assumption breaks. Recommend a more nuanced warning that asks patient WHEN they take steroid?

**Q1.5** Steroid taper (decreasing dose over weeks) creates a paradoxical hypoadrenalism risk if patient stops abruptly. The warning does NOT mention "never stop steroids without doctor's guidance" — is this an omission?

### Domain 2 — DoctorCredentialBanner (H7)
**Q2.1** Function `safeTelHref(phone: string)`: strips all non-digits, then if length === 10 prepends "+91". What about 11-digit numbers starting with "0" (Indian landline format like 08192-XXXX)? What about international format already "+91 99933 39383"? Trace through and report.

**Q2.2** Telugu and Kannada translations use Devanagari fallback strings — but verify the actual Telugu / Kannada strings render correctly (proper Telugu script Reva-Vati nuktas, Kannada conjuncts). Check `SPECIALIZATIONS_HI` — does the Hindi list also need Telugu/Kannada equivalents, or is "Hindi only" the explicit decision?

**Q2.3** `variant="full"` renders the credentials section twice on LandingPage (Section 3.5) and the hero already has an inline "Founder strip" (line 178-187). Are these duplicative? Should one be removed?

**Q2.4** `CLINIC_CONFIG.phoneNumbers` — DEFAULT_PHONES is `['9993339383','9642965723']`. If `VITE_CLINIC_PHONES=''` is set (empty string), `'' .split(',').filter(Boolean)` returns `[]` — but the new conditional `env.VITE_CLINIC_PHONES ? ... : DEFAULT_PHONES` would treat empty string as falsy and use DEFAULT_PHONES. Is this intentional or surprising? White-label deployments might WANT to disable phones — they'd need to set `VITE_CLINIC_PHONES=' '` (whitespace) which is truthy. Documentation gap?

**Q2.5** The full variant renders specializations as a 2-column grid with `slice(0, 4)` in the standard variant. Is the slice intentional (specializations list is 6, only 4 shown)? Why not show all 6? Why 4 specifically?

### Domain 3 — Testimonials (H8)
**Q3.1** The 8 seed testimonials have lab values like "HbA1c 8.2 → 5.8" — these are realistic but NOT real (audit comments say "REPLACE with REAL consented patient testimonials before production"). Should the seed data have a "SAMPLE" or "ILLUSTRATIVE" badge displayed to patients until real testimonials are populated? Otherwise patients see fictional outcomes presented as fact.

**Q3.2** `getTotalReversedCount()` returns 8 (the seed count). The comment says "REPLACE with actual clinic count once available." Patient sees "8+ patients healed" — but Sir's real reversal volume is likely 100+. Is showing 8 a deflation of trust? Should the seed have a separate `ACTUAL_REVERSED_COUNT = 100` placeholder?

**Q3.3** Testimonial t-1 quote in English: "I was on 3 diabetes medicines. After 90 days on Dr. Srinivas's protocol, I am off all of them." — this implies stopping medications. Is this a regulatory/medico-legal concern? Should there be a disclaimer "Under physician supervision only"?

**Q3.4** TestimonialsDisplay's compact mode uses `Math.floor(Date.now() / (24 * 60 * 60 * 1000)) % items.length` for deterministic per-day rotation. This is timezone-naive — Date.now() is UTC milliseconds, so the day-boundary is UTC midnight, not IST. Patient sees the "new" testimonial at 5:30 AM IST. Acceptable?

**Q3.5** Privacy: initials "R.K." + age 52 + location "Davanagere" + condition "T2D + MASLD" — in a small city, is this triangulatable to a real patient? Davanagere has ~440,000 people; if Sir's clinic has 50 active T2D+MASLD patients, the testimonial could be identifiable. Should location be coarsened to "Karnataka" or "South India"?

### Domain 4 — ShareProfileButton (H9)
**Q4.1** `buildShareText()` concatenates patient name + meal names + Dr. Srinivas contact. If patient name contains HTML/special chars (e.g., `<script>` injection from voice typing), would `encodeURIComponent(text)` strip them? Trace `encodeURIComponent('<script>alert(1)</script>')` and verify WhatsApp wa.me receives safe text.

**Q4.2** The fallback chain: try Web Share → if AbortError (user cancel) → silent return → else → clipboard write → window.open wa.me. If clipboard write succeeds but window.open is blocked by popup blocker (common in mobile Safari iOS), patient sees nothing happen. Add an explicit "Copied — paste in WhatsApp" toast?

**Q4.3** The compact prop renders the button as 32x32 with MessageCircle icon — but the min-h-[44px] class is applied. Is this contradiction (small visual + 44px touch area)? Verify the rendered DOM.

**Q4.4** `noopener,noreferrer` is correctly set on window.open. But `window.open` in Web Share fallback may itself be popup-blocked. Add fallback to anchor `<a>` with `href={'https://wa.me/?text=' + encoded}` + `target="_blank"`?

**Q4.5** Dashboard passes `dailyPlan={undefined}` — share text will skip meal lines. So patient shares "{name}'s Heal From The Root plan today" + "Please support them at meal times — no rice/chapati/sugar today." + Dr. contact line. Is this acceptable UX given Dashboard does not own the dietPlan? Alternative: Dashboard reads latest saved plan from localStorage and passes it.

### Domain 5 — ErrorBoundary (M6)
**Q5.1** The `declare` field overrides for `props` and `setState` — is this the canonical TypeScript pattern for project's tsconfig (`types:["node"]` excludes auto-loaded `@types/react` class shapes)? Or is there a cleaner solution (e.g., adding `"react"` to tsconfig types)?

**Q5.2** `safeAppendErrorLog()` writes to `localStorage.getItem(ERROR_LOG_KEY)` — but R50/R51 migrated PHI keys to encrypted storage. The error log includes `componentStack` which may contain rendered prop values — including patient name in props (e.g., `<DietPlanDisplay name="Ramesh" ...>`). Is this a PHI leak via the error log?

**Q5.3** Error log is capped at 20 entries via `.slice(-ERROR_LOG_MAX)` — but what if a single error message is >2000 chars (e.g., stack trace with full module paths)? Total localStorage usage could grow to 40-60 KB just for error log. Compete with quota eviction (R51)?

**Q5.4** `handleReload` calls `this.setState({hasError:false})` then `window.location.reload()`. The setState is unnecessary (about to reload). Cosmetic issue, but verifies the intent — should it just be `reload()`?

**Q5.5** Recovery UI says "Your data is safe." But ErrorBoundary fires on render error — what if the error was caused BY corrupt localStorage data (e.g., malformed JSON)? Reloading will just throw again. Need a "Reset corrupted data" option?

### Domain 6 — useFocusTrap (M7)
**Q6.1** The hook iterates `querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR).forEach(...)` — the selector excludes `[tabindex="-1"]` but includes `[tabindex]:not([tabindex="-1"])`. What about `tabindex="0"` vs `tabindex="1"`? Tab order should respect explicit positive tabindex but the hook treats them all equally. Acceptable?

**Q6.2** Restoration of previous focus uses `setTimeout(restoreTarget.focus, 10)`. What if the trigger element is unmounted (e.g., parent state changed)? `restoreTarget.focus()` silently fails. Should we check `document.contains(restoreTarget)` first?

**Q6.3** The hook is applied to GuardBlockOverlay with `dismissible = guard.severity !== 'critical'`. But severity values are `'critical' | 'warning' | 'info'`. What if a future enum value (e.g., 'caution') is added? The strict check would default to dismissible:true, which may not be the intended fallback for severity types we haven't anticipated.

**Q6.4** HyperkalemiaERAlert uses `dismissible: false` but the component renders nothing if `acknowledged` is true. After patient clicks Acknowledge, `setAcknowledged(true)` → component returns null on next render → focus trap cleanup fires → focus tries to restore to "previous element" which was outside the (now-unmounted) modal. Edge: what if the previous element is also unmounted (parent re-rendered)? Hook silently fails. Acceptable but should be documented.

**Q6.5** First-focusable focus happens inside `setTimeout(50ms)`. On slow mid-Android devices, 50 ms may be too short and the modal contents may not yet be rendered. Result: container.querySelectorAll returns empty, focus falls back to container itself (with tabindex=-1). User sees no visible focus indicator. Should we use `requestAnimationFrame` instead of fixed 50 ms?

### Domain 7 — sw.js (M10)
**Q7.1** The inline minimal HTML offline page hardcodes `tel:+919993339383` — but Sir's clinic config phones are env-driven. If a white-label deployment overrides phones, the offline page still shows the default. Should the build script inject the configured phone at build time?

**Q7.2** The inline offline page uses `<style>...</style>` tag in the HTML body. If the host site enforces a strict CSP with `style-src 'self'`, the inline style is blocked. The patient sees an unstyled offline page. Verify the response sets `Content-Security-Policy: ... 'unsafe-inline'` header — or refactor to external CSS file.

**Q7.3** VERSION bump from `'zoro-v1'` to `'zoro-v2'` triggers the activate handler to delete all caches that don't start with `'zoro-v2'`. But what if a returning patient (Day 60) has their previously cached app shell (`zoro-v1-shell`) and they open the app while OFFLINE? The new v2 SW is registered but cannot install (network needed for new assets). Patient is blocked? Trace the install → activate → fetch lifecycle for offline-only returning user.

**Q7.4** The 2nd tier fallback `caches.match(req)` matches the original deep-link URL. But if the URL has query params (e.g., `/diet-plan?day=7`), the cache key includes the params. Will it match? sw.js needs `{ignoreSearch: true}` option.

**Q7.5** The inline offline HTML response status is 200 — but it should arguably be 503 (Service Unavailable) so the patient's browser doesn't cache it. Otherwise: patient comes back online, opens the same deep link, browser serves the cached 200 offline page instead of fetching the real app. Verify with `Cache-Control: no-store` header on the inline response.

### Domain 8 — Integration & wiring
**Q8.1** Dashboard imports `TestimonialsDisplay` + `ShareProfileButton` (R62) plus existing `FirstWeekGuide`, `WellbeingCheckIn`, etc. — total Dashboard.tsx component imports are now 30+. Bundle impact on Dashboard chunk?

**Q8.2** LandingPage adds 2 new sections (3.5 banner + 3.6 testimonials) — what's the new total scroll length on mobile (target 360x640)? Does the primary CTA (Section 2) still fit above the fold? Run a manual viewport check.

**Q8.3** DietPlanDisplay footer banner renders with hardcoded `language="en"`. The plan generation is language-aware (via `userData.language`). Verify the DietPlanDisplay component knows the current language and pass it correctly.

**Q8.4** App.tsx wraps DietPlanDisplay + LabReportIntake in ErrorBoundary, but NOT Dashboard, MealLoggerHub, BarcodeScanner, FastingTracker, etc. Why these two and not others? Should EVERY tab be wrapped, or only the high-risk ones?

**Q8.5** SlipRecoveryModal lost its explicit `primaryRef.current?.focus()` call when migrated to useFocusTrap. The useFocusTrap focuses the FIRST focusable inside the container. The modal has: `<button>Got it — keep going</button>` + `<a href="tel:9993339383">Call Dr. Srinivas</a>`. First focusable is the "Got it" button — good. But what about the close X button, if it exists? Currently the modal has no top-right close X. Should it have one for accessibility (Escape works, but mouse users may not know)?

---

## PART 4 — ADVERSARIAL TEST PERSONAS (specifically for R62)

### Persona A — Pulmicort-only patient (Q1.2 elaborated)
- Madhu, 35, asthma since age 8, on Pulmicort 200 mcg twice daily (DPI inhaler)
- No glucose abnormality, normal HbA1c 5.4%
- Joins the app, enters "Pulmicort 200" in medications
- Expected: app should NOT raise alarm-level diet window modification warning (inhaled steroid systemic effect <2 mg/dL)
- Actual: `hasSteroidRegimen` matches `\bbudesonide\b` AND `\bpulmicort\b` — fires the high-severity warning
- Verify: is this over-warning acceptable, or should the detector return a route-aware result (e.g., `hasOralSteroidRegimen` vs `hasInhaledSteroidRegimen`)?

### Persona B — Hindi caregiver enters Telugu testimonial
- DIL Lakshmi enters her father-in-law's profile, language set to Hindi
- She scrolls to Dashboard testimonials section (Day-7+)
- TestimonialsDisplay renders 1 testimonial per day via compact mode
- If today's pick is testimonial t-2 (M.S. Hyderabad PCOS), Lakshmi sees the Hindi quote
- If today's pick is t-3 (V.P. Bangalore HTN), Lakshmi sees the Hindi quote (Kannada fallback ignored since lang is hi)
- VERIFY: rotation is deterministic — if Lakshmi waits 24 h, she sees the NEXT testimonial. But she's in IST. Date.now()/86400000 changes at UTC midnight (5:30 AM IST). So her "new testimonial" happens at 5:30 AM. Confusing?

### Persona C — Davanagere patient who knows R.K.
- Lakshmi's neighbor is a 52-year-old man with T2D+MASLD who recently saw Dr. Srinivas
- Lakshmi sees testimonial t-1: "R.K., 52, Davanagere, T2D + MASLD, 90 days"
- Lakshmi infers this is her neighbor (initials match, age matches, condition matches, city matches)
- Privacy violation per DPDPA Section 8 (purpose-bound data use)?
- VERIFY: should Davanagere-specific testimonials be hidden when the user's profile shows location = Davanagere?

### Persona D — Patient name with emoji
- Vishakha enters her name as "विशाखा ❤️" (Hindi name + heart emoji from name field)
- She clicks Share with family — buildShareText composes: "विशाखा ❤️'s Heal From The Root plan today"
- encodeURIComponent encodes the emoji + Devanagari correctly
- WhatsApp wa.me receives the encoded URL
- VERIFY: emoji renders correctly in WhatsApp? Devanagari renders correctly? Any encoding edge case?

### Persona E — Day 60 patient comes back offline after v1→v2 SW upgrade
- Ramesh had the app installed on Day 1 with sw.js v1 caching `zoro-v1-shell`
- Sir releases R62 with sw.js v2
- Ramesh opens app on Day 60 with network — new SW installs but is in "waiting" state until v1 SW deactivates
- Day 61 — Ramesh opens app offline
- Which SW serves the request? v1 (active) → /index.html cached → still works
- Day 62 — Ramesh opens app with network — v1 SW updates, v2 takes over, deletes `zoro-v1-shell`
- Day 62 evening — Ramesh opens app offline — v2 SW active, but `zoro-v2-shell` may not be populated yet (depends on install completion)
- Result: blank screen or inline minimal offline page?

### Persona F — Critical guard Escape attempt
- Pregnant patient on insulin enters profile
- patientGuard returns canGenerate:false, severity:'critical'
- GuardBlockOverlay renders with `isDismissible = false` (because severity === 'critical')
- Patient presses Escape — useFocusTrap.onClose is NOT called (dismissible:false)
- Patient clicks outside the modal — no click-outside handler, modal stays
- Patient cannot proceed to generate plan
- Patient changes profile to remove insulin → ProfileModal close re-evals guard (R56 fix)
- VERIFY: does ProfileModal re-eval actually fire when GuardBlockOverlay is showing? Or does GuardBlockOverlay block all interactions including ProfileModal access?

---

## PART 5 — OUTPUT FORMAT

For each finding:

```
### [SEVERITY] [ID]. [Title]

**Severity:** CATASTROPHIC | CRITICAL | HIGH | MEDIUM | LOW | NIT
**Domain:** [1-8 from Part 3]
**File:** path/to/file.ts:[line range]
**Current behavior:**
  [What happens now]
**Expected behavior:**
  [What should happen]
**Patient impact:**
  [Specific harm — quantify if possible — link to Persona A-F]
**Evidence:**
  [Locked rule / WCAG SC / OWASP / RCT citation / Cialdini principle]
**Exact fix:**
  ```typescript
  // BEFORE:
  ...
  // AFTER:
  ...
  ```
**Effort:** [hours]
**Score lift:** [+X on which R62 axis]
```

Severity calibration (be strict):
- **CATASTROPHIC** — patient death / permanent harm risk (DKA, hyperkalemia, hypoglycemia coma, drug interaction missed)
- **CRITICAL** — data loss / clinical-rule violation / PHI leak (Single-axis drift, mediterranean framing leak, missing drug detector, PHI in localStorage unencrypted)
- **HIGH** — functional break / accessibility blocker / trust gap / privacy concern (modal not keyboard-traversable, missing form label, testimonial identifiable)
- **MEDIUM** — quality gap / partial coverage / minor edge case (translation gap, animation jank, regex over-match)
- **LOW** — polish / consistency (typography hierarchy, copy refinement, comment quality)
- **NIT** — stylistic / extra-credit (JSDoc gap, file convention, unused import)

---

## PART 6 — HONESTY MANDATE

> **No PASS-WITH-NOTES.** No "great work overall, just a few minor issues." Sir explicitly requested **deep editing** — find every bug.

If you find fewer than **30 findings across 11 modified files + 6 new files (17 files total)**, you have NOT pushed hard enough — re-read Part 3 questions and dig deeper. Every R62 file has 2-4 findings hiding in it.

If the R62 work is **truly clean** in a domain, explicitly say "Domain X passed — only NIT-level findings remain" and list them anyway. NO domain is allowed to be skipped silently.

Do NOT:
- ❌ Praise without specific code evidence
- ❌ Use "well done" / "impressive" / "good job"
- ❌ Group findings into "and several similar issues" — list ALL with file:line
- ❌ Defer findings as "consider in future" — Sir's directive is FIX NOW

DO:
- ✅ Find what R62 missed (especially Integration ≠ Existence — pattern locked 37 times)
- ✅ Quantify patient impact (link to Persona A-F)
- ✅ Provide copy-paste-ready fix code
- ✅ Rank top 10 highest-leverage R62 fixes (patient impact ÷ effort)

---

## PART 7 — FINAL REPORT STRUCTURE

Your audit response MUST contain these sections in order:

1. **Executive Summary** — 1-paragraph honest R62 verdict + total findings count + severity breakdown
2. **R62 Score Sheet** — was the score lift 9.5 → ~9.7 justified? Rate each of the 7 R62 fixes 0-10 individually
3. **6-Persona Walk-Through** — break-paths discovered for each persona (Part 4)
4. **8-Domain Deep Findings** — every finding with structured format from Part 5, grouped by domain
5. **Top 10 Highest-Leverage R62 Fixes** — ranked by patient impact ÷ effort
6. **R63 Sprint Recommendations** — group R62 findings into a focused R63 sprint (~8-10 hours)
7. **Locked-Rule Drift Check** — explicit grep results for mediterranean / omega-3 benefit / anti-inflammatory / low-sat-fat / tofu / soy / sprouts in R62 files. ZERO tolerance.
8. **Verification Checklist for Dr. Srinivas** — list of clinical claims in R62 code that require physician sign-off:
   - Steroid warning copy (Q1.4 — bedtime steroid case, Q1.5 — taper warning)
   - Steroid route discrimination (Q1.2 — inhaled vs oral)
   - Testimonial lab outcomes plausibility (Q3.1 — realistic ranges)
   - Testimonial medico-legal disclaimer (Q3.3 — "off medicines" claims)
   - 12-month maintenance projection in Day 90 ref (if discussed)

---

## PART 8 — OPENING LINE

Begin your response with EXACTLY this format:

> "Round 37b — R62 DEEP EDIT AUDIT. Reviewed [N files], found [N_total] findings: [N_cat] CATASTROPHIC, [N_crit] CRITICAL, [N_high] HIGH, [N_med] MEDIUM, [N_low] LOW, [N_nit] NIT. R62 score lift verdict: [justified / partially justified / not justified]. Top fix: [Title] — [estimated patient impact] — [hours]. Begin honest report below."

Then proceed with all 8 sections from Part 7.

---

## PART 9 — INSTRUCTIONS FOR CLAUDE + DEEPSEEK COLLABORATION

This deep edit is run by:
- **Claude (auditor)** — line-by-line review of every R62 diff. Flag every drift, every type miss, every integration gap. Cite file:line for every finding.
- **DeepSeek (editor)** — challenge Claude's findings, add missed angles, sharpen fix code, debate severity classifications.

Both must:
1. Agree on the final findings count per severity.
2. Sign off on the Top 10 highest-leverage fixes.
3. Provide a unified R63 sprint plan.
4. If disagreement on a finding's severity, list both positions and let Sir decide.

Sir's directive (verbatim, 2026-05-27):
> "अभी जो आपने work किया इसका complete deep editing करवाएंगे pre buff के साथ — minimal bugs है या minimal जो भी errors है वह भी clear हो जाए"

This is **the deepest possible review of R62**. Output of this audit becomes the R63 sprint plan. The R63 sprint pushes score from ~9.7 → 9.9+.

Do not waste this round. Maximum depth. Zero flattery. Every minimal bug. Every minimal error.

🏁 **Go.**
