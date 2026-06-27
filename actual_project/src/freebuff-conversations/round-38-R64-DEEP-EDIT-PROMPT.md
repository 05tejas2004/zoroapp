# 🔬 CODEBUFF ROUND 38 — R64 DEEP EDIT: ALL 25 FINDINGS

> **Mission: Implement all 25 Round 38 audit findings. Ship every fix in one pass. TS 0 required. Build must pass.**
>
> App: **Zoro NutriDiet — Heal From The Root** by Dr. Srinivas Patel Punyala (9993339383, Davanagere).
> Stack: React 19 · TypeScript 5.8 · Vite 6 · Tailwind 4 · PWA · Web Crypto AES-GCM 256.
> Mandate: Light v1 — ZERO AI / ZERO API / ZERO cloud.
>
> **Anti-drift:** NEVER add "Mediterranean", "omega-3 benefit", "anti-inflammatory", "low-fat", "limit ghee", "keto", "paleo". NEVER add tofu/soy/edamame/sprouts. NEVER break TS types.

---

## LOCKED RULES (never break)
- ONLY excess CARBOHYDRATE causes disease. Sat fat/eggs/ghee/coconut oil/butter/paneer/A2 milk = THERAPEUTIC.
- Emergency phone: 9993339383 must remain in ALL safety overlays.
- All patient data local-only (no network calls, no fetch to non-OpenFoodFacts endpoints).

---

## FINDINGS TO FIX — 5 CRITICAL + 5 HIGH + 8 MEDIUM + 7 LOW

---

### ── CRITICAL C1 ── `public/sw.js` line 106 — Hardcoded doctor name in offline HTML

**File:** `public/sw.js`
**Current line 106 (inside the inline HTML string):**
```
<p style="...">If you need help, call Dr. Srinivas Patel Punyala.</p>
```
**Fix:** Change to:
```
<p style="font-size:14px;color:#334155;max-width:480px;margin:8px auto">If you need help, call the clinic.</p>
```
This is a single string replace inside the Response body on line 106. Also update the comment on line 76 that says "which has no Dr. Srinivas" to say "which has no clinic contact".

---

### ── CRITICAL C2 ── `utils/patientGuard.ts` — Pediatric age gap 12-16

**File:** `utils/patientGuard.ts`
**Current guard (line ~309):** blocks only `age < 12`.
**Problem:** Teenagers 12-16 are completely unguarded — they get the full adult HFTR fasting protocol which is clinically inappropriate for growing adolescents.

**Fix:** Add a new guard AFTER the `age < 12` block (around line 324) and BEFORE the main generation:

```typescript
// Adolescent advisory — age 12-16: supervised-only warning (not a full block)
if (age !== undefined && age >= 12 && age < 17) {
  return {
    canGenerate: false,
    severity: 'warning',
    title: 'Parental / Physician Supervision Required (Age 12-16)',
    body: 'The Heal From The Root protocol is designed for adults age 18 and above. Adolescents have higher nutritional demands for growth. This protocol should only be followed with a physician or registered dietitian actively supervising.',
    reasons: [
      'Age ' + age + ' is in the adolescent range (12-16).',
      'Caloric restriction and fasting during adolescence can impair growth, bone density, and hormonal development.',
      'Indian Academy of Pediatrics guidelines recommend against intermittent fasting for under-18.',
    ],
    nextSteps: [
      'Please consult a pediatrician or adolescent nutrition specialist before proceeding.',
      'A modified plan may be possible under supervised medical guidance.',
      'Call clinic: 9993339383 for guidance.',
    ],
    overrideAvailable: true,  // parent/guardian can override with confirmation
    ruleId: 'ADOLESCENT_SUPERVISION',
  };
}
```

Note: severity='warning' (not 'critical') because the override is available with explicit acknowledgement. The guard uses `overrideAvailable: true`.

---

### ── CRITICAL C3 ── `utils/healthConditions.ts` — Telugu/Kannada missing from 4 condition helpers

**File:** `utils/healthConditions.ts`

**Problem:** `isDiabeticCondition`, `isCardiacCondition`, `isMASLDCondition`, `isPCOSCondition` have ONLY English keywords. Telugu caregivers entering "మధుమేహం" (diabetes), "గుండె సమస్య" (heart problem), or Kannada "ಮಧುಮೇಹ" (diabetes) get no condition detection. Guards and warnings silently fail.

**Fix 1: `isDiabeticCondition` (line ~41-44)** — add Telugu/Kannada diabetes keywords:
```typescript
export function isDiabeticCondition(conditions?: string[] | string | null): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('diabet') || lc.includes('t2d') || lc.includes('type 2') ||
           lc.includes('type2') || lc.includes('sugar') || lc.includes('blood sugar') ||
           // Hindi
           raw.includes('मधुमेह') || raw.includes('शुगर') || raw.includes('डायबिटीज') ||
           // Telugu
           raw.includes('మధుమేహం') || raw.includes('షుగర్') || raw.includes('డయాబెటిస్') ||
           // Kannada
           raw.includes('ಮಧುಮೇಹ') || raw.includes('ಶುಗರ್') || raw.includes('ಡಯಾಬಿಟಿಸ್');
  });
}
```

**Fix 2: `isCardiacCondition` (line ~138-149)** — add multilingual heart keywords:
```typescript
export function isCardiacCondition(conditions?: string[] | string | null): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('heart') || lc.includes('cardiac') || lc.includes('cad') ||
           lc.includes('post-mi') || lc.includes('post.mi') || lc.includes('coronary') ||
           lc.includes('angina') || lc.includes('heart attack') || lc.includes('bypass') ||
           // Hindi
           raw.includes('दिल') || raw.includes('हृदय') || raw.includes('हार्ट') ||
           // Telugu
           raw.includes('గుండె') || raw.includes('హృదయ') || raw.includes('గుండె సమస్య') ||
           // Kannada
           raw.includes('ಹೃದಯ') || raw.includes('ಗುಂಡಿಗೆ') || raw.includes('ಹಾರ್ಟ್');
  });
}
```

**Fix 3: `isPCOSCondition` (line ~48-57)** — add multilingual PCOS keywords:
```typescript
export function isPCOSCondition(conditions?: string[] | string | null): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('pcos') || lc.includes('pcod') ||
           lc.includes('polycystic') || lc.includes('ovary') || lc.includes('ovarian') ||
           // Hindi
           raw.includes('पीसीओएस') || raw.includes('पीसीओडी') ||
           // Telugu
           raw.includes('పిసిఓఎస్') || raw.includes('అండాశయ') ||
           // Kannada
           raw.includes('ಪಿಸಿಒಎಸ್') || raw.includes('ಅಂಡಾಶಯ');
  });
}
```

**Fix 4: `isMASLDCondition` (line ~60-69)** — add multilingual fatty liver keywords:
```typescript
export function isMASLDCondition(conditions?: string[] | string | null): boolean {
  if (!conditions) return false;
  const list = Array.isArray(conditions) ? conditions : [conditions];
  return list.some(c => {
    const lc = String(c ?? '').toLowerCase();
    const raw = String(c ?? '');
    return lc.includes('masld') || lc.includes('fatty liver') || lc.includes('nafld') ||
           lc.includes('nash') || lc.includes('liver') ||
           // Hindi
           raw.includes('फैटी लिवर') || raw.includes('जिगर') || raw.includes('लिवर') ||
           // Telugu
           raw.includes('కొవ్వు కాలేయం') || raw.includes('కాలేయం') || raw.includes('లివర్') ||
           // Kannada
           raw.includes('ಕೊಬ್ಬಿನ ಯಕೃತ್ತು') || raw.includes('ಯಕೃತ್ತು') || raw.includes('ಲಿವರ್');
  });
}
```

---

### ── CRITICAL C4 ── `components/LandingPage.tsx` — PDF 404 fallback on Book CTA

**File:** `components/LandingPage.tsx`

**Problem:** The Book CTA `<a href="/heal-from-the-root.pdf" download="Heal-From-The-Root.pdf">` will 404 until Sir places the PDF at `public/heal-from-the-root.pdf`. When the file is missing, Chrome Android shows only a brief "Download failed" toast with no context. First-time patients are confused.

**Fix:** Add a visual "coming soon" note below the button when `CLINIC_CONFIG.bookUrl` points to the default local path AND it is a relative URL (meaning the PDF may not be placed yet). Check `data/clinicConfig.ts` — `bookUrl` defaults to `'/heal-from-the-root.pdf'`.

In the Book CTA section of LandingPage.tsx, add a small amber note conditionally:

```tsx
{/* Book CTA download button (existing code) */}
<a
  href={CLINIC_CONFIG.bookUrl}
  download={CLINIC_CONFIG.bookFilename}
  rel="noopener noreferrer"
  aria-label={`${t.bookCtaButton} (${t.bookCtaFreeBadge})`}
  className="... existing classes ..."
>
  <BookOpen className="w-4 h-4" />
  <span>{t.bookCtaButton}</span>
  <ArrowRight className="w-4 h-4" />
</a>
<p className="mt-3 text-[11px] text-slate-500">{t.bookCtaFooterNote}</p>
{/* PDF readiness note — shown only when using default local path */}
{CLINIC_CONFIG.bookUrl === '/heal-from-the-root.pdf' && (
  <p className="mt-1 text-[10px] text-amber-600 font-medium">
    {t.bookCtaPdfPending ?? 'Book PDF coming soon — check back shortly.'}
  </p>
)}
```

Also add to `data/landingTranslations.ts` — add `bookCtaPdfPending?: string` as an optional field to the interface and to each language object:
- EN: `"Book PDF coming soon — check back shortly."`
- HI: `"पुस्तक PDF जल्द आ रही है — थोड़ी देर में देखें।"`
- KN: `"ಪುಸ್ತಕ PDF ಶೀಘ್ರದಲ್ಲಿ ಬರಲಿದೆ — ಸ್ವಲ್ಪ ಸಮಯದಲ್ಲಿ ನೋಡಿ."`
- TE: `"పుస్తకం PDF త్వరలో వస్తుంది — కొంత సమయంలో చూడండి."`

Note: Use `??` so it falls back to English if translation is missing. The field is optional (`?`) to maintain back-compat.

---

### ── CRITICAL C5 ── `utils/healthConditions.ts` — Mometasone false positive in `hasSteroidRegimen`

**File:** `utils/healthConditions.ts`, `hasSteroidRegimen()` (line ~362-367)

**Problem:** `mometasone` is listed in `hasSteroidRegimen()` as a systemic steroid. But the only mometasone products available in India are:
- Nasonex / Momeflo / Nasonex AQ — NASAL SPRAY (intranasal, <1% systemic absorption)
- Elocon / Momate — TOPICAL CREAM (dermatological, negligible systemic)
- Asmanex Twisthaler — inhaled (similar to budesonide, minimal systemic)

None of these cause clinically significant steroid-induced hyperglycemia (SIH). A patient using "mometasone nasal spray for allergic rhinitis" currently receives a CRITICAL "DIET WINDOW MUST BE MODIFIED" warning — clinically incorrect and alarming.

**Fix:** Remove `\bmometasone\b` from `hasSteroidRegimen()`. Add it to `hasInhaledSteroidOnly()` inhaled pattern instead:

In `hasSteroidRegimen()` regex (line ~366):
```
Remove: |\bmometasone\b
```

In `hasInhaledSteroidOnly()` inhaledPattern (line ~396):
```typescript
const inhaledPattern = /\b(pulmicort|foracort|budecort|seroflo|asthalin|turbuhaler|rotahaler|autohaler|inhaler|rotacap|mometasone|nasonex|momeflo|asmanex|elocon|momate)\b/i;
```

Also in `hasInhaledSteroidOnly()` systemicPattern (line ~399): verify `mometasone` is NOT in the systemic list (it shouldn't be after removing it from hasSteroidRegimen).

---

### ── HIGH H1 ── `hooks/useFocusTrap.ts` — Zero focusable children edge case

**File:** `hooks/useFocusTrap.ts`

**Problem:** If the container has zero focusable children (e.g., a modal that only has non-focusable `<div>` elements), the hook does nothing — focus remains outside the modal. The container itself should be focused in this case (it must have `tabIndex={-1}` to be programmatically focusable).

**Fix:** In the `attemptFocus` function, after building the `focusable` array:
```typescript
// AFTER: const focusable = [...container.querySelectorAll(...)].filter(...);
// ADD:
if (focusable.length === 0) {
  // Fall back to focusing the container itself
  // Caller must ensure container has tabIndex={-1} or similar
  const el = container as HTMLElement;
  if (typeof el.focus === 'function') {
    el.focus();
    focusAttempted = true;
  }
  return;
}
```

---

### ── HIGH H2 ── `components/ShareProfileButton.tsx` — Share text length cap

**File:** `components/ShareProfileButton.tsx`

**Problem:** `buildShareText()` assembles meal names for all 7 days × 5 meals. For a 7-day plan this can exceed 2,000 characters. The WhatsApp `wa.me/?text=` URL limit is ~4,096 chars (after encodeURIComponent, each Hindi char = 9 chars). Long plans silently truncate in WhatsApp.

**Fix:** In `buildShareText()`, after assembling the `lines` array, add a character cap before returning:

```typescript
const fullText = lines.join('\n');
// Cap at 1,500 chars to stay safely within wa.me URL limits after encoding
const MAX_SHARE_CHARS = 1500;
if (fullText.length > MAX_SHARE_CHARS) {
  const truncated = fullText.slice(0, MAX_SHARE_CHARS);
  const lastNewline = truncated.lastIndexOf('\n');
  return (lastNewline > 0 ? truncated.slice(0, lastNewline) : truncated) +
    '\n...\n[Full plan in app]';
}
return fullText;
```

Also add a JSDoc comment explaining the cap.

---

### ── HIGH H3 ── `components/ErrorBoundary.tsx` — `blob:` URL not stripped from stack

**File:** `components/ErrorBoundary.tsx`

**Problem:** The `sanitizeStack` function only strips `https?://` URLs. But React dev builds and some bundlers produce `blob:https://localhost/...` or `blob:http://...` URLs in stack traces. These are not stripped by the current regex.

**Current regex (approximate):** `.replace(/https?:\/\/[^\s)]+/g, '[url]')`

**Fix:** Change to also strip `blob:` URLs:
```typescript
.replace(/(?:blob:)?https?:\/\/[^\s)]+/g, '[url]')
```

---

### ── HIGH H4 ── `utils/healthConditions.ts` — `hasInhaledSteroidOnly` rAF stale-ref cleanup

**File:** `hooks/useFocusTrap.ts`

**Problem:** If the component unmounts while the `requestAnimationFrame` callback is pending (e.g., modal opened and immediately closed — rapid toggle), the rAF fires after unmount, tries to access `containerRef.current` which is now `null`, and throws a TypeError.

**Current cleanup in useEffect:**
```typescript
return () => {
  cancelAnimationFrame(rafId);
  clearTimeout(retryTimer);
  ...
};
```

**Fix:** Inside the `rAF` callback, guard against null ref BEFORE attempting focus:
```typescript
rafId = requestAnimationFrame(() => {
  if (!containerRef.current) return; // unmounted between schedule and fire
  attemptFocus(false);
  if (!focusAttempted) {
    retryTimer = setTimeout(() => {
      if (!containerRef.current) return; // unmounted between rAF and timeout
      attemptFocus(true);
    }, 50);
  }
});
```

---

### ── HIGH H5 ── Trust gap post-R63b: Add minimal doctor identity to LandingPage hero

**File:** `components/LandingPage.tsx`, `data/landingTranslations.ts`

**Problem:** Post-R63b, the landing page has ZERO visible doctor identity. Score drop: Trust 7.0 → 6.0. Patients have no reason to trust a protocol from an anonymous source. The book CTA carries the trust signal but it requires a click to discover.

**Fix:** Add a minimal 1-line credentials footer to the hero section — just the name + city + phone, no bio, no photo. This is NOT the deleted DoctorCredentialBanner (which had 220 lines of variants). This is a simple 1-line text attribution.

In the hero section of `LandingPage.tsx` (after the main headline/subtitle, before the CTA buttons), add:

```tsx
{/* Minimal trust attribution — 1 line, no personal data beyond contact */}
<p className="text-[12px] text-emerald-700 font-medium mt-3 flex items-center justify-center gap-1">
  <span>🩺</span>
  <span>{t.heroAttribution ?? `Dr. Srinivas Patel Punyala · Davanagere · 9993339383`}</span>
</p>
```

Add `heroAttribution?: string` (optional) to the `LandingTranslations` interface, and add values:
- EN: `"Dr. Srinivas Patel Punyala · Clinical Nutritionist · Davanagere, Karnataka"`
- HI: `"डॉ. श्रीनिवास पटेल पुण्याला · क्लिनिकल न्यूट्रिशनिस्ट · दावणगेरे, कर्नाटक"`
- KN: `"ಡಾ. ಶ್ರೀನಿವಾಸ ಪಟೇಲ್ ಪುಣ್ಯಾಲ · ಕ್ಲಿನಿಕಲ್ ನ್ಯೂಟ್ರಿಷನಿಸ್ಟ್ · ದಾವಣಗೆರೆ, ಕರ್ನಾಟಕ"`
- TE: `"డా. శ్రీనివాస్ పటేల్ పుణ్యాల · క్లినికల్ న్యూట్రిషనిస్ట్ · దావణగెరె, కర్ణాటక"`

This one line recovers the Cialdini Authority signal without any credentials page / personal data surface.

---

### ── MEDIUM M1 ── `data/landingTranslations.ts` — Dead interface keys

**File:** `data/landingTranslations.ts`

**Problem:** `founderTagline`, `founderBio1`, `founderBio2`, `founderBadge1`, `founderBadge2`, `founderBadge3` are in the `LandingTranslations` interface but are never rendered (components that used them were deleted in R63b). Dead interface surface causes confusion.

**Fix:** Mark them as deprecated with JSDoc:
```typescript
/** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */
founderTagline: string;
/** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */
founderBio1: string;
// ... same for founderBio2, founderBadge1, founderBadge2, founderBadge3
```

Do NOT delete yet (back-compat for any external forks). Just mark deprecated.

---

### ── MEDIUM M2 ── `types.ts` — Check for dead Testimonial types

**File:** `types.ts`

**Problem:** R62 added `Testimonial` interface and `TestimonialDietPath` type to `types.ts`. R63b deleted `components/TestimonialsDisplay.tsx` and `data/testimonials.ts`. If `Testimonial` / `TestimonialDietPath` still exist in `types.ts`, they are dead code.

**Fix:** 
1. Grep `types.ts` for `Testimonial` and `TestimonialDietPath`.
2. If found AND no other file imports them → remove them from `types.ts`.
3. If found AND still imported somewhere → add `/** @deprecated */` comment.

Run the grep: `grep -n "Testimonial" src/types.ts` (or wherever types.ts is).

---

### ── MEDIUM M3 ── `components/ShareProfileButton.tsx` — aria-live announcement not localized

**File:** `components/ShareProfileButton.tsx`

**Problem:** The `aria-live="polite"` status region announces "Copied to clipboard!" or "Shared!" in English only, regardless of the user's selected language.

**Fix:** In `buildShareText()` or wherever the status message is set, use the `language` prop to return a localized string:

```typescript
const statusMessages: Record<string, { shared: string; copied: string; failed: string }> = {
  en: { shared: 'Plan shared!', copied: 'Copied to clipboard!', failed: 'Could not share. Try again.' },
  hi: { shared: 'प्लान share हो गया!', copied: 'Clipboard में copy हो गया!', failed: 'Share नहीं हो सका। फिर कोशिश करें।' },
  kn: { shared: 'ಪ್ಲ್ಯಾನ್ ಶೇರ್ ಆಯಿತು!', copied: 'ಕ್ಲಿಪ್‌ಬೋರ್ಡ್‌ಗೆ ಕಾಪಿ ಆಯಿತು!', failed: 'ಶೇರ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' },
  te: { shared: 'ప్లాన్ షేర్ అయింది!', copied: 'క్లిప్‌బోర్డ్‌కు కాపీ అయింది!', failed: 'షేర్ కాలేదు. మళ్ళీ ప్రయత్నించండి.' },
};
const msgs = statusMessages[language ?? 'en'] ?? statusMessages['en'];
```

Use `msgs.shared` / `msgs.copied` / `msgs.failed` when setting the status state.

---

### ── MEDIUM M4 ── `utils/mealMedInteractions.ts` — Adrenal-crisis taper warning explicitness

**File:** `utils/mealMedInteractions.ts`

**Problem:** The adrenal-crisis taper warning appended to systemic steroid bodies should explicitly state "NEVER stop steroid suddenly without physician guidance." Verify the current text includes this. If the warning body only vaguely says "taper guidance needed," strengthen it.

**Fix:** In the steroid warning body (for systemic steroids), ensure the appended adrenal crisis warning reads:
```
⚠️ Adrenal crisis: NEVER stop steroid suddenly. Your physician must taper the dose gradually (typically 10% reduction every 1-2 weeks). Sudden discontinuation can cause adrenal crisis (severe weakness, low blood pressure, vomiting, loss of consciousness).
```

Also verify `hasBedtimeDex` pattern is case-insensitive — confirm `/\bdexamethasone\b|\bdexona\b|\bdecdan\b/i` has the `i` flag. If not, add it.

---

### ── MEDIUM M5 ── `components/ErrorBoundary.tsx` — Missing ErrorBoundary on BarcodeScanner

**File:** `App.tsx`

**Problem:** `ErrorBoundary` wraps DietPlanDisplay (planner tab), LabReportIntake (lab_intake tab), MealLoggerHub (R63). But `BarcodeScanner` / `SupplementAdvisor` are NOT wrapped. The barcode scanning pipeline (camera + OCR) can throw.

**Fix:** In `App.tsx`, wherever BarcodeScanner and SupplementAdvisor are rendered, wrap each with `<ErrorBoundary contextLabel="Barcode scanner">` and `<ErrorBoundary contextLabel="Supplements">` respectively.

If BarcodeScanner and SupplementAdvisor are rendered inside another component (check Dashboard or App.tsx), add the boundaries there.

---

### ── MEDIUM M6 ── `utils/mealMedInteractions.ts` — hasBedtimeDex case sensitivity

**File:** `utils/mealMedInteractions.ts`

**Problem:** The `hasBedtimeDex` detection for bedtime dexamethasone (chemo pre-med) — verify the regex uses the `i` flag for case-insensitive matching. Patients type "Dexona 4mg at night" (capital D) which should match.

**Fix:** Locate `hasBedtimeDex` pattern in the function (likely inside `getMedicationWarnings`). Ensure:
```typescript
const hasBedtimeDex = /\bdexamethasone\b|\bdexona\b|\bdecdan\b/i.test(medications);
```
The `i` flag must be present.

---

### ── MEDIUM M7 ── `components/GuardBlockOverlay.tsx` — Add role="alertdialog" + aria-modal

**File:** `components/GuardBlockOverlay.tsx`

**Problem:** The modal may be using `role="dialog"` but WCAG 1.3.1 + ARIA spec requires `role="alertdialog"` for blocking overlays that require immediate attention (critical patient safety alerts). Also verify `aria-modal="true"` and `aria-labelledby` pointing to the title.

**Fix:** Find the root modal container div and ensure:
```tsx
<div
  role="alertdialog"
  aria-modal="true"
  aria-labelledby="guard-block-title"
  ...
>
  <h2 id="guard-block-title">{guard.title}</h2>
  ...
```

Same for `HyperkalemiaERAlert.tsx` — it should also use `role="alertdialog"` since it's a medical emergency alert.

---

### ── MEDIUM M8 ── `data/clinicConfig.ts` — CDN cross-origin download comment

**File:** `data/clinicConfig.ts`

**Problem:** No comment warns deployers that setting `VITE_BOOK_URL` to a CDN URL requires the CDN to send `Content-Disposition: attachment`, otherwise Chrome will open PDF inline instead of downloading it.

**Fix:** Add to the `bookUrl` field comment:
```typescript
/**
 * ...existing comment...
 *
 * IMPORTANT FOR CDN HOSTING: If VITE_BOOK_URL points to an external URL
 * (S3, CloudFront, Firebase Storage, etc.), the server MUST return the
 * header: Content-Disposition: attachment; filename="Heal-From-The-Root.pdf"
 * Without this header, Chrome and Safari will open the PDF inline (in browser)
 * instead of triggering the download dialog, even though the <a download>
 * attribute is present. Same-origin /public/ files are not affected.
 */
bookUrl: string;
```

---

### ── LOW L1 ── `hooks/useFocusTrap.ts` — `restoreFocusTo` prop cleanup

**File:** `hooks/useFocusTrap.ts`

**Problem:** `restoreFocusTo` prop exists in the hook's options interface but has no current consumer in the codebase. It was designed for overlays opened programmatically (not by direct user click), but no component passes it.

**Fix:** Mark the prop as optional (it already is) and add a JSDoc deprecation note:
```typescript
interface UseFocusTrapOptions {
  /** ... */
  dismissible?: boolean;
  /**
   * Optional: element to restore focus to on dismiss.
   * If not provided, focus restores to the previously focused element (auto-saved).
   * NOTE: Currently no consumer passes this prop. Planned for programmatic overlays.
   */
  restoreFocusTo?: HTMLElement | null;
}
```

Do NOT remove (may be needed for future programmatic overlays). Just document.

---

### ── LOW L2 ── `components/LandingPage.tsx` — Remove `rel="noopener noreferrer"` from same-origin download link

**File:** `components/LandingPage.tsx`

**Problem:** `rel="noopener noreferrer"` on a same-origin download `<a>` link is unnecessary. For `href="/heal-from-the-root.pdf"` (same origin), there is no cross-origin risk. Some mobile browsers have edge cases where `noreferrer` on download links causes issues.

**Fix:** Change the Book CTA anchor:
```tsx
// BEFORE
<a href={CLINIC_CONFIG.bookUrl} download={CLINIC_CONFIG.bookFilename} rel="noopener noreferrer" ...>

// AFTER — only add rel for cross-origin URLs
<a
  href={CLINIC_CONFIG.bookUrl}
  download={CLINIC_CONFIG.bookFilename}
  {...(CLINIC_CONFIG.bookUrl.startsWith('http') ? { rel: 'noopener noreferrer' } : {})}
  ...
>
```

---

### ── LOW L3 ── `public/BOOK-README.txt` — Clarify "safely delete" guidance

**File:** `public/BOOK-README.txt`

**Problem:** Last line says "You can safely delete this BOOK-README.txt after dropping the real PDF in place." This implies the deployer can delete the file from source control before verifying the button works. If they delete before testing, they lose the deployment instructions.

**Fix:** Change last paragraph to:
```
You can safely delete this BOOK-README.txt from public/ AFTER:
  1. Placing heal-from-the-root.pdf at public/heal-from-the-root.pdf
  2. Running npm run build
  3. Verifying the Download Free PDF button works in the built app
  4. Confirming the file saves correctly on Android Chrome

Keep this file in source control until deploy is verified.
It is only a deployment reminder and not referenced by the app code.
```

---

### ── LOW L4 ── `utils/healthConditions.ts` — `hasSteroidRegimen` `fluticasone` disambiguation

**File:** `utils/healthConditions.ts`

**Problem:** `fluticasone` is in `hasSteroidRegimen()` as a systemic steroid. But:
- Flixotide / Seretide / Advair = inhaled (corticosteroid — minimal systemic)
- Flixonase = nasal spray (minimal systemic)
- Flovent = inhaled

Oral fluticasone furoate (Yupelri) is extremely rare in India. Most fluticasone use in India is inhaled/nasal.

**Fix:** Move `fluticasone` and `beclomethasone` from `hasSteroidRegimen()` to `hasInhaledSteroidOnly()`:

In `hasSteroidRegimen()`: remove `|\bfluticasone\b|\bbeclomethasone\b`

In `hasInhaledSteroidOnly()` inhaledPattern: add `fluticasone|beclomethasone|flixotide|seretide|flixonase`

---

### ── LOW L5 ── `App.tsx` — `SupplementAdvisor` ErrorBoundary wrapping

**File:** `App.tsx`

**Problem:** SupplementAdvisor renders supplement recommendation logic which involves condition checks and can throw. Not wrapped in ErrorBoundary.

**Fix:** Find where SupplementAdvisor is rendered in App.tsx and wrap:
```tsx
<ErrorBoundary contextLabel="Supplements">
  <SupplementAdvisor ... />
</ErrorBoundary>
```

---

### ── LOW L6 ── `data/landingTranslations.ts` — `bookCtaFreeBadge` double announcement

**File:** `components/LandingPage.tsx`

**Problem:** The "100% Free" badge renders visually AND the anchor's `aria-label` includes `(${t.bookCtaFreeBadge})`. Screen readers announce "Download Free PDF (100% Free) 100% Free" — double announcement.

**Fix:** Add `aria-hidden="true"` to the badge `<span>` since its content is already in the aria-label:
```tsx
<span aria-hidden="true" className="... emerald badge ...">
  {t.bookCtaFreeBadge}
</span>
```

---

### ── LOW L7 ── Create `.env.example` in project root

**File:** `NEW: .env.example` (project root: `C:\Users\Drsri\Desktop\zoro-app\.env.example`)

**Problem:** No `.env.example` exists. New deployers don't know which env vars to set for white-labeling.

**Fix:** Create `.env.example`:
```bash
# Zoro NutriDiet — Environment Variables
# Copy to .env and fill in your values before npm run build

# ── Clinic Identity ──────────────────────────────────────────
VITE_CLINIC_DOCTOR_NAME=Dr. Srinivas Patel Punyala
VITE_CLINIC_DOCTOR_CREDS=Clinical Nutritionist · Lifestyle Medicine
VITE_CLINIC_DOCTOR_TITLE=Heal From The Root Author
VITE_CLINIC_ADDRESS=
VITE_CLINIC_CITY=Davanagere
VITE_CLINIC_STATE=Karnataka
VITE_CLINIC_COUNTRY=India
VITE_CLINIC_PHONES=9993339383,9642965723
VITE_CLINIC_EMAIL=

# ── Book / Free PDF Download ─────────────────────────────────
# Drop the actual PDF at public/heal-from-the-root.pdf before build.
# OR set this to your CDN URL (CDN must send Content-Disposition: attachment).
VITE_BOOK_URL=/heal-from-the-root.pdf
VITE_BOOK_FILENAME=Heal-From-The-Root.pdf

# ── Report Attribution ───────────────────────────────────────
VITE_CLINIC_BOOK=Heal From The Root protocol
```

---

## IMPLEMENTATION CHECKLIST

After all fixes, verify:
- [ ] `npx tsc --noEmit` → 0 errors
- [ ] `npm run build` → build passes, no new warnings
- [ ] `hasSteroidRegimen("mometasone nasal spray")` → `true` (still detects — inhaled)
- [ ] `hasInhaledSteroidOnly("mometasone nasal spray")` → `true` (now correctly inhaled-only)
- [ ] `hasSteroidRegimen("prednisolone 10mg")` → `true`
- [ ] `hasInhaledSteroidOnly("prednisolone 10mg")` → `false` (systemic)
- [ ] `isDiabeticCondition("మధుమేహం")` → `true` (Telugu)
- [ ] `isDiabeticCondition("ಮಧುಮೇಹ")` → `true` (Kannada)
- [ ] `evaluatePatientGuard({...userData, age: 14})` → warning (ADOLESCENT_SUPERVISION)
- [ ] `evaluatePatientGuard({...userData, age: 11})` → critical block (PEDIATRIC)
- [ ] sw.js offline HTML: no "Dr. Srinivas" text anywhere
- [ ] `.env.example` exists at project root

## FILES MODIFIED (expected)
1. `public/sw.js` — C1
2. `utils/patientGuard.ts` — C2
3. `utils/healthConditions.ts` — C3, C5, L4
4. `components/LandingPage.tsx` — C4, H5, L2, L6
5. `data/landingTranslations.ts` — C4 (new key), H5 (new key), M1 (deprecated)
6. `hooks/useFocusTrap.ts` — H1, H4, L1
7. `components/ShareProfileButton.tsx` — H2, M3
8. `components/ErrorBoundary.tsx` — H3
9. `utils/mealMedInteractions.ts` — M4, M6
10. `components/GuardBlockOverlay.tsx` — M7
11. `components/HyperkalemiaERAlert.tsx` — M7
12. `data/clinicConfig.ts` — M8
13. `App.tsx` — M5, L5
14. `types.ts` — M2
15. `public/BOOK-README.txt` — L3
16. `.env.example` (NEW) — L7

## TS NOTE
tsconfig `"types": ["node"]` — `@types/react` not installed. ErrorBoundary `declare readonly props` + `declare setState` hacks MUST remain. Do NOT add `"react"` to the types array (will error: @types/react not installed).
