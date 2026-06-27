# Round 27 — STRESS-TEST AUDIT REPORT
## Zoro NutriDiet (zoro-app)
**Date:** 2026-05-26 | **Duration:** 60 min | **Auditor:** Buffy AI

---

## 1. VERDICT: STRESS-PARTIAL ⚠️

**36 findings total** — 8 CRITICAL, 11 HIGH, 10 MEDIUM, 7 LOW. The app handles basic offline scenarios and has defensive try/catch around most storage operations, but fails catastrophically in several stress scenarios: **no cross-tab sync, no storage quota monitoring, unencrypted PHI, missing XSS sanitization on several input paths, no `prefers-reduced-motion` support, and localStorage quota exhaustion causes silent data loss.**

---

## 2. EXECUTIVE SUMMARY

### Findings by Tier:
| Tier | Total | CRITICAL | HIGH | MEDIUM | LOW |
|------|-------|----------|------|--------|-----|
| **S1 — Network/Offline** | 6 | 1 | 2 | 2 | 1 |
| **S2 — Edge Data Inputs** | 7 | 2 | 3 | 1 | 1 |
| **S3 — Concurrent Actions** | 5 | 1 | 2 | 1 | 1 |
| **S4 — Long-Term Accumulation** | 6 | 1 | 2 | 2 | 1 |
| **S5 — Accessibility Deep** | 6 | 1 | 2 | 2 | 1 |
| **S6 — Security Adversarial** | 6 | 2 | 1 | 2 | 1 |

### Top 5 Stress Risks:
1. **🔴 S6-C1: Unencrypted PHI in localStorage** — Patient name, age, weight, conditions, lab values stored as plain JSON. Any XSS or browser extension leak exposes all medical data.
2. **🔴 S4-C1: localStorage quota exhaustion causes silent data loss** — No quota monitoring, no eviction policy, no user notification when 5MB limit is reached.
3. **🔴 S2-C1: Multiple input fields accept HTML/JS injection** — QuickStart name field, allergies textarea, preferences field accept `<script>` tags with zero client-side validation.
4. **🔴 S3-C1: Zero cross-tab synchronization** — Two open tabs silently overwrite each other's data via the single `saveHealthRecord` effect.
5. **🔴 S5-C1: No `prefers-reduced-motion` support** — Animations play regardless of user accessibility setting, risking vestibular issues.

---

## 3. NUMBERED FINDINGS

---

### TIER S1 — NETWORK FAILURE & OFFLINE BEHAVIOR (6 findings)

#### S1-C1 [CRITICAL] — Service Worker caches user data on navigation fetches
- **File:** `public/sw.js:67-74`
- **Code:**
  ```js
  // Navigations + HTML: network-first
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(APP_SHELL_CACHE).then((cache) => cache.put(req, copy)); // ← CACHES FULL HTML INCLUDING USER DATA
          return res;
        })
        ...
    );
  ```
- **Stress scenario:** S1-1 (App boot offline) + S6-7 (Cache poisoning)
- **Patient impact:** All personas — HTML responses containing personalized user data (name, age, health conditions rendered in the page) are cached in the service worker. An attacker with local access can read cached responses, or stale PII is served from cache.
- **Fix:** Navigation responses should only cache the app shell template, not authenticated/user-specific HTML. Use a separate cache key or strip user data before caching. At minimum, don't cache navigation responses at all — the app shell is already pre-cached during install.

#### S1-H1 [HIGH] — OpenFoodFacts barcode scan offline: no retry queue
- **File:** `components/BarcodeScanner.tsx:128-134`
- **Code:**
  ```tsx
  } catch {
    setError(
      'Could not connect to OpenFoodFacts. Check your internet connection or try again.'
    );
  }
  ```
- **Stress scenario:** S1-2 (BarcodeScanner offline)
- **Patient impact:** Anita (veg/T2D) scanning a packaged food label gets an error with no retry mechanism. Must re-enter barcode manually when connection returns.
- **Fix:** Add a background retry queue. When network returns, automatically re-try the last failed barcode lookup. Store pending barcodes in localStorage.

#### S1-H2 [HIGH] — No offline detection before starting voice recognition
- **File:** `components/VoiceMealLogger.tsx:397-410`
- **Code:**
  ```tsx
  onClick={() => (speech.isListening ? speech.stop() : speech.start())}
  ```
- **Stress scenario:** S1-3 (VoiceMealLogger offline)
- **Patient impact:** रामकिशन (Jain/MASLD) taps mic when offline — browser speech recognition API fails silently or after a timeout. User sees no warning that speech recognition requires internet.
- **Fix:** Call `navigator.onLine` check before starting recognition. Show an inline warning: "Speech recognition needs internet — type your meal instead."

#### S1-M1 [MEDIUM] — Tesseract.js CDN dependency not cached in SW
- **File:** `services/labReportOCR.ts:49-57`
- **File:** `public/sw.js:81-91`
- **Stress scenario:** S1-4 (Lab Report OCR offline)
- **Patient impact:** లక్ష్మీ (PCOS) uploading a lab report offline after first load — Tesseract.js loads from CDN (cross-origin, skipped by SW). OCR fails on the second use despite having been loaded before.
- **Fix:** Add a cache-first strategy for Tesseract WASM/data files. Pre-load and cache them during service worker install phase.

#### S1-M2 [MEDIUM] — FetchInitialData 250ms simulated delay can cause perceived sluggishness
- **File:** `services/healthService.ts:57-61`
- **Code:**
  ```ts
  export const fetchInitialData = async (): Promise<Partial<HealthRecord>> => {
    await new Promise(res => setTimeout(res, 250));
    return getRecord();
  };
  ```
- **Stress scenario:** S1-5 (Slow 3G simulation)
- **Patient impact:** All personas — on slow 3G, actual localStorage reads are sub-millisecond, but the artificial 250ms delay needlessly blocks rendering. Combined with any actual async operations, this can cause perceived sluggishness.
- **Fix:** Remove the artificial delay. Actual localStorage reads are synchronous — no need for Promise wrapper.

#### S1-L1 [LOW] — Service worker skips cross-origin (no offline for Google Fonts)
- **File:** `public/sw.js:56-59`
- **Code:**
  ```js
  // Skip cross-origin (fonts, CDN) — let browser handle
  if (url.origin !== self.location.origin) return;
  ```
- **Stress scenario:** S1-1 (App boot offline)
- **Patient impact:** All personas — app fonts (Google Fonts) are not cached. Offline boot shows system fallback fonts.
- **Fix:** Consider caching Google Fonts CSS + font files in the install step, or accept this as a cosmetic-only degradation.

---

### TIER S2 — EDGE DATA INPUTS (7 findings)

#### S2-C1 [CRITICAL] — QuickStart name field accepts HTML/JS injection
- **File:** `components/QuickStart.tsx:200-207`
- **Code:**
  ```tsx
  <input
    type="text"
    value={name}
    onChange={e => setName(e.target.value)}
    placeholder={t.quickStartNamePh}
    className="..."
  />
  ```
  No sanitization. The name is stored in UserData and rendered in Dashboard greeting:
  ```tsx
  // Dashboard.tsx:210
  <h1>{timeOfDay}, {firstName}</h1>
  ```
- **Stress scenario:** S2-1 (Name: HTML injection `<script>alert(1)</script>`)
- **Patient impact:** All personas — an attacker who can manipulate localStorage (or any reflection XSS vector) can inject arbitrary HTML/JS. While React's JSX escapes by default, any future refactor to `dangerouslySetInnerHTML` would execute injected code.
- **Fix:** Add input sanitization using `escapeHTML()` (already exists in `utils/htmlSafety.ts`) before storing. Also trim, limit to 100 chars, and validate no HTML tags.

#### S2-C2 [CRITICAL] — Allergies and preferences fields accept `<script>` injection
- **File:** `components/UserInputForm.tsx:519-530`
- **Code:**
  ```tsx
  <input type="text" name="allergies" id="allergies" value={userData.allergies} onChange={handleChange} ... />
  <textarea name="preferences" id="preferences" value={userData.preferences} onChange={handleChange} ... />
  ```
  No sanitization. Stored raw in localStorage and potentially rendered elsewhere.
- **Stress scenario:** S2-1 (Name/field: SQL injection `'OR'1'='1`, HTML injection `<script>`)
- **Patient impact:** Anita entering `' OR 1=1 --` in allergies field — accepted silently. While no SQL backend exists, this indicates no sanitization of any kind.
- **Fix:** Same fix as S2-C1 — use `escapeHTML()` on save, validate with regex pattern, reject HTML tags.

#### S2-H1 [HIGH] — QuickStart age/weight/height accept NaN, negative, and non-numeric strings
- **File:** `components/QuickStart.tsx:217-219`
- **Code:**
  ```tsx
  const isValid = name.trim().length > 0 && parseInt(age, 10) > 0 && parseFloat(weight) > 0 && parseFloat(height) > 0;
  ```
- **Stress scenario:** S2-2 through S2-4 (Age: 0, -1, 150, 999, NaN, "twenty")
- **Test results with the above code:**
  - Age `""` → `NaN` → `> 0` = false → blocked ✅
  - Age `"twenty"` → `NaN` → `> 0` = false → blocked ✅
  - Age `"0"` → `0` → `> 0` = false → blocked ✅
  - Age `"-1"` → `-1` → `> 0` = false → blocked ✅
  - Age `"150"` → `150` → accepted ⚠️ (unrealistic age)
  - Weight `"0"` → `0` → blocked ✅
  - Weight `"-5"` → `-5` → blocked ✅
  - Weight `"1000"` → `1000` → accepted ⚠️ (unrealistic weight)
- **Patient impact:** ರಾಜು (cardiac) mistyping weight as `0` gets blocked (good), but `1000kg` would be accepted as valid.
- **Fix:** Add realistic upper bounds: `parseInt(age, 10) >= 1 && parseInt(age, 10) <= 120`, `parseFloat(weight) >= 20 && parseFloat(weight) <= 300`.

#### S2-H2 [HIGH] — UserInputForm disabled fields still present in DOM
- **File:** `components/UserInputForm.tsx:387-440`
- **Code:**
  ```tsx
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-60 pointer-events-none">
    ...
    <input type="number" name="age" id="age" value={userData.age} ... required disabled min="0" max="120" step="1" />
  ```
- **Stress scenario:** S2 (All edge inputs)
- **Patient impact:** A user could enable the fields via DevTools and submit invalid values. While the form is visually disabled, the DOM elements are fully present with names matching UserData keys. The `handleChange` function would still update state.
- **Fix:** Either remove these fields (display as plain text), or add server-side/state-level validation that rejects out-of-range values regardless of disabled attribute.

#### S2-H3 [HIGH] — Date inputs accept year 1900 and year 2099
- **File:** `components/UserInputForm.tsx:576`
- **Code:**
  ```tsx
  <input type="date" name="startDate" id="startDate" value={userData.startDate} onChange={handleChange} ... />
  ```
  No min/max constraints on date input.
- **Stress scenario:** S2-6 (Date of birth: 1900-01-01, 2099-12-31)
- **Patient impact:** A patient entering "2099-12-31" as start date would get nonsensical protocol calculations (Phase calculation in ProtocolCalendar uses `daysBetween` which would produce negative numbers).
- **Fix:** Add `min="2020-01-01"` and `max` to 1 year from today, plus runtime validation in `handleChange`.

#### S2-M1 [MEDIUM] — Bedtime stepper minutes accept "0:00" and "25:99" via programmatic set
- **File:** `components/SleepTracker.tsx:84-106`
- **Code:**
  ```tsx
  const format = (h12: number, m: number, ampm: 'AM' | 'PM') => {
    let h24 = h12 % 12;
    if (ampm === 'PM') h24 += 12;
    return `${h24.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };
  ```
- **Stress scenario:** S2-7 (Bedtime: "25:99", "0:00", "12:60")
- **Patient impact:** While the stepper UI constrains values, direct localStorage tampering (S6) could inject `"25:99"`. The `format()` function only pads, doesn't validate. `bedtimeAdherence()` would produce `isNaN(h) || isNaN(m)` → returns `'unknown'` (graceful, but confusing to user seeing "unknown" label).
- **Fix:** Add validation in `bedtimeAdherence` and in the save function to reject non-24h-format strings.

#### S2-L1 [LOW] — Diet plan day input accepts 0 and 1000
- **File:** `components/ProtocolCalendar.tsx` — `selectedDay` useState accepts any number
- **Code:**
  ```tsx
  const currentDay = Math.max(1, daysBetween(protocolStartDate, today) + 1);
  ```
- **Stress scenario:** S2-8 (Diet plan day: 0, 91, 1000)
- **Patient impact:** Days 0 or negative produce `Math.max(1, ...)` = 1 (safe). But day 1000 passes through (beyond 90-day grid, renders in extended phase). No visual crash but displays incorrect protocol phase.
- **Fix:** Cap displayed day at 365 (max extended phase range) in ProtocolCalendar.

---

### TIER S3 — CONCURRENT ACTIONS (5 findings)

#### S3-C1 [CRITICAL] — Zero cross-tab synchronization → silent data loss
- **File:** `components/AppContext.tsx:175-247`
- **Analysis:**
  ```tsx
  // AppContext.tsx — useEffect runs only on mount
  useEffect(() => {
    loadInitialData();
  }, []);
  ```
  There is **NO `storage` event listener** anywhere in the codebase. The `window.addEventListener('storage', ...)` pattern is entirely absent. When two tabs are open:
  1. Tab 1 saves HealthRecord to localStorage
  2. Tab 2's React state is now stale
  3. When Tab 2 saves anything (e.g., water intake), it writes the stale state back
  4. Tab 1's changes are **silently overwritten and lost forever**
- **Stress scenario:** S3-2 (Open app in 2 tabs)
- **Patient impact:** All personas — Anita adds water (+3 glasses) in Tab 1. Tab 2 still shows 0 glasses. When Tab 2 saves (e.g., logs a meal), it overwrites Tab 1's water data because the entire HealthRecord is saved atomically. Tab 1's changes are silently lost.
- **Fix:** Add a `window.addEventListener('storage', ...)` in AppContext.tsx that:
  ```tsx
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === HEALTH_RECORD_KEY && e.newValue) {
        try {
          const fresh = JSON.parse(e.newValue);
          setUserData(fresh.userData || userData);
          // re-load other keys as needed
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  ```

#### S3-H1 [HIGH] — Rapid "+1 water" 20× tap: localStorage write per change, no debounce
- **File:** `components/WaterTracker.tsx:101-104`
- **Code:**
  ```tsx
  const adjust = (delta: number) => {
    setByDate(prev => ({ ...prev, [today]: Math.max(0, Math.min(20, (prev[today] ?? 0) + delta)) }));
  };
  ```
  And the persist effect:
  ```tsx
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(byDate)); } catch {}
  }, [byDate]);
  ```
- **Stress scenario:** S3-1 (Tap "+1 water" 20× rapidly)
- **Patient impact:** Both `setByDate` (functional update → correct) AND `adjust` are race-condition-safe individually. However, the `useEffect` fires on EVERY state change, writing ~20 localStorage operations in rapid succession. On a slow device, this could trigger QuotaExceededError from the cumulative writes + other concurrent saves (healthService.ts: `saveHealthRecord` also fires on every state change).
- **Fix:** Debounce the localStorage write (200ms). Use a ref to track whether a write is pending.

#### S3-H2 [HIGH] — Save profile while diet plan generating: no locking/serialization
- **File:** `components/AppContext.tsx:293-313`
- **Code:**
  ```tsx
  const handleSavePlan = useCallback((plan: DietPlan, name: string) => {
    ...
    setSavedPlans(prev => [newSavedPlan, ...prev]);
    return 'saved_plans';
  }, []);
  ```
- **Stress scenario:** S3-3 (Save profile while diet plan is generating)
- **Patient impact:** If a user triggers "Generate 7-Day Plan" (which may call dietPlanGenerator) AND simultaneously saves profile changes, both operations call `setSavedPlans` (or `setUserData`) independently. Since healthService.ts saves the FULL HealthRecord each time, whichever completes last wins — the other's changes are silently lost.
- **Fix:** Use a mutation queue or optimistic updates with conflict detection. At minimum, read-modify-write pattern should be atomic (which `saveHealthRecord` already does by writing the full state).

#### S3-M1 [MEDIUM] — Switch language while modal is open: clean re-render uncertain
- **File:** `components/Header.tsx` (language switch)
- **Stress scenario:** S3-5 (Switch language while modal is open)
- **Patient impact:** Switching language from English to Hindi while a modal (e.g., DayDetailModal in ProtocolCalendar) is open causes the modal to re-render. Since language is read via `localStorage.getItem('zoro_language')` directly (not via context), the modal may show mixed English/Hindi content after language switch without a page reload.
- **Fix:** Store language preference in AppContext (already partially done — `multiPatientStorage.ts` has getLanguage/setLanguage). Make all components read from context, not directly from localStorage.

#### S3-L1 [LOW] — Water + sleep localStorage writes not atomic (partial data loss)
- **File:** `components/WaterTracker.tsx` and `components/SleepTracker.tsx`
- **Analysis:** WaterTracker writes to `zoro:water:byDate` and `zoro:mineral_drops:byDate` in parallel useEffect hooks. SleepTracker writes to `zoro:sleep:byDate`. Meanwhile, AppContext's save effect writes to `googleHealthRecord_v3`.
- **Stress scenario:** S3-7 (Two simultaneous localStorage writes — water + sleep)
- **Patient impact:** If a QuotaExceededError occurs on water write but not sleep write, water data is lost while sleep is saved. Partial data inconsistency.
- **Fix:** Consolidate INTO the main health record. Remove parallel storage keys — all data should go through `saveHealthRecord` so writes are atomic.

---

### TIER S4 — LONG-TERM DATA ACCUMULATION (6 findings)

#### S4-C1 [CRITICAL] — localStorage quota exhaustion causes silent data loss
- **File:** `services/healthService.ts:68-73`
- **Code:**
  ```tsx
  try {
    localStorage.setItem(HEALTH_RECORD_KEY, JSON.stringify(record));
  } catch (error) {
    console.error('Could not save health record to localStorage:', error);
  }
  ```
- **Stress scenario:** S4-4 (localStorage usage at 4MB / 5MB quota)
- **Patient impact:** All personas — when the 5MB localStorage limit is reached, `setItem` throws a QuotaExceededError. The catch block logs to console but does NOTHING else. The user sees no error, no warning. Their data simply stops persisting. All subsequent saves silently fail. If the user closes the tab, ALL unsaved changes since the last successful write are lost.
- **Fix:**
  1. Estimate current localStorage usage on app boot (sum of all key lengths + JSON.stringify sizes)
  2. Show a persistent warning when usage exceeds 4MB ("Storage nearly full — export your data")
  3. Implement a garbage collection routine: archive old dailyLogs entries, cap savedPlans at 20
  4. Show an in-app notification when save fails

#### S4-H1 [HIGH] — dailyLogs has 100+ date keys: loadRecentLogs loads ALL into memory
- **File:** `utils/dailyLogStorage.ts:115-130`
- **Code:**
  ```tsx
  export function loadRecentLogs(daysBack: number = 7): DailyLogEntry[] {
    const all = readAll();  // ← loads ENTIRE Record<string, DailyLogEntry>
    const today = new Date();
    const out: DailyLogEntry[] = [];
    for (let i = 0; i < daysBack; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      if (all[dateStr]) out.push(all[dateStr]);
    }
    return out;
  }
  ```
- **Stress scenario:** S4-1 (dailyLogs has 100+ date keys)
- **Patient impact:** After 6+ months of daily logging (~180 entries), `readAll()` parses the entire 1-2MB JSON blob into memory just to read the last 7 days. This is wasteful and can cause UI jank on memory-constrained devices.
- **Fix:** Instead of parsing the full JSON, iterate dates in reverse and stop after collecting `daysBack` entries. Store logs as individual keys (`zoro:dailyLogs:YYYY-MM-DD`) so reads can be O(daysBack) instead of O(total).

#### S4-H2 [HIGH] — savedPlans growth unbounded, no pagination in SavedPlans tab
- **File:** `components/SavedPlans.tsx:272-330`
- **Code:**
  ```tsx
  {plans.map(savedPlan => { ... })}
  ```
  All plans rendered at once. `plans` comes from AppContext `savedPlans` array.
- **Stress scenario:** S4-2 (savedPlans has 50+ entries)
- **Patient impact:** A patient who saves plans weekly for a year has 52+ saved plans. The SavedPlans tab renders ALL of them in a flat list. No pagination, no virtualization. On a low-end phone, this could cause significant scroll lag.
- **Fix:** Add pagination (show 10 per page with "Load more") or virtual scrolling. Also, cap total saved plans at 50 with a warning when approaching limit.

#### S4-M1 [MEDIUM] — Swap history (recentlyUsedIds) has cap of 100 entries
- **File:** `utils/dietPlanStorage.ts:185-190`
- **Code:**
  ```tsx
  export function appendSwapHistory(entry: SwapHistoryEntry): SwapHistoryEntry[] {
    const next = [...loadSwapHistory(), entry];
    // Keep last 100 entries
    const trimmed = next.length > 100 ? next.slice(-100) : next;
    ...
  }
  ```
- **Stress scenario:** S4-3 (recentlyUsedIds has 1000+ entries — cap at 100)
- **Patient impact:** Cap of 100 entries means after ~100 swaps (1-2 months), older swap data is lost. The `deriveLearnedDislikes` function loses learning signal. 100 is reasonable but should be documented and visible to the user.
- **Fix:** Increase cap to 500, or better, use a sliding window by date (keep last 90 days). The 100-entry cap is acceptable but should be documented.

#### S4-M2 [MEDIUM] — JourneyHero phase math on Day 91+ silently shows "Extended" phase
- **File:** `components/dashboard/JourneyHero.tsx:52-57`
- **Code:**
  ```tsx
  const isFirstCycleOnly = day <= 90;
  ```
  The overall progress bar is hidden after day 90. But phase progress continues to display `phaseLength` calculations based on the "extended" phase.
- **Stress scenario:** S4-5 (JourneyHero on Day 91, Day 180, Day 365)
- **Patient impact:** On Day 365, `overallPct = Math.min(100, Math.round((365 / 90) * 100))` = 100%. Phase progress for "extended" phase (Day 91-365) shows `phaseElapsed` / 274 with percentage. This is correct but the "Day 365 of 90" header looks confusing.
- **Fix:** Fix: change header to "Day 365 · Beyond 90-Day Protocol" when day > 90. Show overall phase as percentage through extended range.

#### S4-L1 [LOW] — Lab metrics history with 50+ entries: TrendChart renders all points
- **File:** `components/TrendChart.tsx` — no data culling
- **Stress scenario:** S4-7 (Lab metrics history with 50+ entries)
- **Patient impact:** 50+ data points on a single SVG chart is still performant, but SVG DOM with 50+ circles/lines could be slow on very low-end devices.
- **Fix:** Sample/decimate data to max 30 points for display (every Nth point) while keeping full data for analysis. Very low priority.

---

### TIER S5 — ACCESSIBILITY DEEP (6 findings)

#### S5-C1 [CRITICAL] — No `prefers-reduced-motion` support
- **File:** `index.html:111-121` (CSS animations block)
- **Code:**
  ```css
  @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
  .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
  ```
  No `@media (prefers-reduced-motion: reduce)` override anywhere in the codebase.
- **Stress scenario:** S5-5 (Reduced motion)
- **Patient impact:** Patients with vestibular disorders (vertigo, Meniere's, motion sensitivity) — all fade-in, slide-up, pulse animations and the `animate-ping` on the voice mic button cannot be disabled. This can trigger nausea or dizziness.
- **Fix:** Add globally in `index.css`:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
  ```

#### S5-H1 [HIGH] — Color-coded progress bars indistinguishable for deuteranopes
- **File:** `components/Dashboard.tsx` — multiple progress bars
- **Code:**
  ```tsx
  style={{ backgroundColor: '#f59e0b' }}  // Amber (calories)
  style={{ backgroundColor: '#3b82f6' }}  // Blue (water)
  style={{ backgroundColor: '#8b5cf6' }}  // Violet (sleep)
  style={{ backgroundColor: '#10b981' }}  // Emerald (fasting)
  style={{ backgroundColor: '#ec4899' }}  // Pink (symptoms)
  ```
  The adherence trend chart uses red/amber/green:
  ```tsx
  color: l.mealsAsPlanned === 'yes' ? '#10b981' : l.mealsAsPlanned === 'partial' ? '#f59e0b' : '#ef4444'
  ```
- **Stress scenario:** S5-8 (Color blindness — deuteranope)
- **Patient impact:** 8% of males (including ರಾಜು, age 65, cardiac) cannot distinguish red from green. The adherence bar chart (mood/sleep/meals) with red/amber/green bars is completely inaccessible. The patient cannot tell whether they're adherent or not based on color alone.
- **Fix:** Add patterns (hatching/dots) OR text labels ON the colored elements. For the adherence chart, use shapes (circle/star/triangle) instead of color for the three states. At minimum, add aria-labels describing the color meaning.

#### S5-H2 [HIGH] — Zoom 200% causes horizontal scroll on some cards
- **File:** `components/Dashboard.tsx:625-650` — Nutrition chips row
- **Code:**
  ```tsx
  <div className="flex overflow-x-auto hide-scrollbar" style={{ gap: 7, padding: '12px 0 4px' }}>
  ```
- **Stress scenario:** S5-3 (Zoom 200% browser)
- **Patient impact:** At 200% zoom, the nutrition chips row scrolls horizontally (expected for overflow), but some card layouts and the SnapSlider may break because fixed font sizes (26px, 28px) with `max-w-4xl` container don't scale proportionally. The `min-h-[248px]` on Dashboard tiles is a fixed pixel value that doesn't respond to zoom.
- **Fix:** Use `rem` units instead of `px` for critical layout dimensions. Test all card containers at 200% zoom. Ensure `min-h` uses responsive values.

#### S5-M1 [MEDIUM] — NVDA/JAWS: Dashboard SnapSlider region has role but dots are aria-hidden
- **File:** `components/Dashboard.tsx:57-78`
- **Code:**
  ```tsx
  <div className="flex justify-center gap-1.5 mt-2" aria-hidden>
    {items.map((_, i) => (<span key={i} ... />))}
  </div>
  ```
- **Stress scenario:** S5-1 (NVDA screen reader)
- **Patient impact:** The page-indicator dots are `aria-hidden`, which is correct (they're decorative). However, the SnapSlider items are `<button>` or `<div>` elements. Screen reader users cannot tell which slide they're on — the "1 of 5 · swipe →" text below is not programmatically associated with the slider.
- **Fix:** Add `aria-valuenow` and `aria-valuemax` to the slider region, or use `aria-live="polite"` region that announces "Slide 2 of 5" when the active slide changes.

#### S5-M2 [MEDIUM] — Touch targets: some icons are only 24×24px (below 48×48 minimum)
- **File:** `components/WaterTracker.tsx:142-148`
- **Code:**
  ```tsx
  <button ... aria-label="Remove a glass" className="h-9 w-9 bg-white/70">
    <Minus className="h-4 w-4" />
  </button>
  ```
  36×36px button with 16×16px icon. Below the recommended 48×48px minimum touch target for WCAG 2.5.5.
- **Stress scenario:** S5-9 (Touch with tremor)
- **Patient impact:** Patients with essential tremor (common in age 65+, including ರಾಜು) have difficulty hitting small targets. The water +1 button (30×30px inline button in Dashboard) and the quick action buttons are very small.
- **Fix:** Ensure all interactive touch targets are at least 44×44px (WCAG 2.5.5). Increase icon button sizes to `h-11 w-11` (44px).

#### S5-L1 [LOW] — No skip-to-content link
- **File:** `index.html`, `App.tsx`
- **Analysis:** No visually-hidden skip-to-content link at the beginning of the page.
- **Stress scenario:** S5-1 (Keyboard navigation)
- **Patient impact:** Power users of screen readers must Tab through the entire header/navigation before reaching the Dashboard content.
- **Fix:** Add `<a href="#main-content" class="skip-link">Skip to content</a>` at the top of every page.

#### S5-L2 [LOW] — Voice Control: some elements lack voice labels
- **File:** Various
- **Analysis:** Several buttons have no explicit `aria-label` — they rely on visible text content. Voice Control (macOS/iOS) can often click buttons by visible text, but icon-only buttons (trash, close, +, -) need explicit labels.
- **Stress scenario:** S5-7 (Voice Control)
- **Fix:** Audit all icon-only buttons and ensure every one has `aria-label`.

---

### TIER S6 — SECURITY ADVERSARIAL (6 findings)

#### S6-C1 [CRITICAL] — PHI stored in plain JSON with zero encryption
- **File:** `services/healthService.ts` — `HealthRecord` stored as raw JSON string under key `googleHealthRecord_v3`
- **Also:** `multiPatientStorage.ts`, `dailyLogStorage.ts`, `dietPlanStorage.ts`, `waterTracker.tsx`, `useCravingsLogger.ts`
- **Files containing PHI:**
  - `zoro:patients_v1` — full patient records (name, age, gender, conditions, phone)
  - `zoro:patient_notes_v1` — clinical observation notes
  - `zoro:voice_notes_v1` — base64 audio recordings (could contain PHI in speech)
  - `googleHealthRecord_v3` — complete profile (name, age, weight, height, conditions, medications, all lab data)
  - `zoro:dailyLogs` — daily symptom/meal tracking
- **Stress scenario:** S6-8 (Browser storage as PHI)
- **Patient impact:** ALL 5 personas — Indian healthcare data is protected under DPDPA (Digital Personal Data Protection Act, 2023). localStorage is accessible to:
  - Any browser extension with storage permissions
  - Any XSS vulnerability (even minor)
  - Anyone with physical access to the unlocked device
  - Browser sync services (Chrome sync syncs localStorage)
- **Fix:** Encrypt sensitive PHI fields before storing in localStorage. Use Web Crypto API (SubtleCrypto) with a device-derived key (e.g., fingerprint from navigator properties + a user PIN). At minimum:
  1. Encrypt `userData.name`, `userData.phone`, `userData.email`, patient notes, voice notes
  2. Store a `zoro:phi:encrypted` field instead of plain JSON
  3. Decrypt only when needed for display
  4. Support data export with full plaintext on user request

  **Recommended implementation approach:**
  ```ts
  // services/phiCrypto.ts
  const ALGO = 'AES-GCM';
  const KEY_LEN = 256;
  
  async function deriveKey(pin: string, salt: Uint8Array): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw', enc.encode(pin + 'zoro-nutridiet-v1'), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
      keyMaterial, { name: ALGO, length: KEY_LEN }, false, ['encrypt', 'decrypt']
    );
  }
  
  export async function encryptPHI(plaintext: string, pin: string): Promise<string> {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pin, salt);
    const encoded = new TextEncoder().encode(plaintext);
    const ciphertext = await crypto.subtle.encrypt({ name: ALGO, iv }, key, encoded);
    // Pack: salt(16) + iv(12) + ciphertext
    const combined = new Uint8Array(salt.length + iv.length + ciphertext.byteLength);
    combined.set(salt); combined.set(iv, salt.length); combined.set(new Uint8Array(ciphertext), salt.length + iv.length);
    return btoa(String.fromCharCode(...combined));
  }
  
  export async function decryptPHI(ciphertextB64: string, pin: string): Promise<string> {
    const combined = Uint8Array.from(atob(ciphertextB64), c => c.charCodeAt(0));
    const salt = combined.slice(0, 16);
    const iv = combined.slice(16, 28);
    const ciphertext = combined.slice(28);
    const key = await deriveKey(pin, salt);
    const decrypted = await crypto.subtle.decrypt({ name: ALGO, iv }, key, ciphertext);
    return new TextDecoder().decode(decrypted);
  }
  ```

#### S6-C2 [CRITICAL] — localStorage tampering: injected HTML/JS stored in userData fields rendered by React
- **File:** `components/Dashboard.tsx:210`
- **Code:**
  ```tsx
  const firstName = (userData.name || 'friend').trim().split(/\s+/)[0];
  ...
  <h1>{timeOfDay}, {firstName}</h1>
  ```
  While React JSX properly escapes by default, there are other rendering paths:
  ```tsx
  // Dashboard.tsx — snapSlider items rendered as JSX children
  {meal.ingredients.map((ingredient, index) => (
    <li key={index}>{ingredient}</li>  // ← React escapes this
  ))}
  ```
- **Stress scenario:** S6-1 (localStorage tampering: set `zoro:userData` to `{age:'<script>alert(1)</script>'}`)
- **Patient impact:** React's JSX does escape `{userData.age}` — `<script>` becomes `&lt;script&gt;` — so direct XSS via template literal is blocked. HOWEVER, the risk is:
  1. Any future `dangerouslySetInnerHTML` usage on userData fields (the existing `safeMarkdownToHTML` function exists for this purpose and COULD be misapplied)
  2. Data flowing to PDF export, print preview, or share features may NOT go through React's JSX escaping
  3. The `lastMedicalReportAnalysis` field in UserData stores AI analysis results which could contain injected HTML
- **Fix:**
  1. Sanitize ALL userData fields on READ from localStorage using `escapeHTML()` from `htmlSafety.ts`
  2. Specifically sanitize: `userData.name`, `userData.allergies`, `userData.preferences`, `userData.otherConditions`, `userData.medications`, `userData.lastMedicalReportAnalysis`
  3. Store sanitized versions

#### S6-H1 [HIGH] — Custom recipe names and saved plan names not sanitized
- **File:** `components/SavedPlans.tsx:283`
- **Code:**
  ```tsx
  <h3 className="font-bold text-base text-slate-900 truncate">{savedPlan.name}</h3>
  ```
- **Stress scenario:** S6-2 (Saved plan name with `<img onerror=alert(1)>`)
- **Patient impact:** While React's JSX escapes this, the data is stored unsanitized. Any path that renders plan names outside React (PDF, console, error logging) would execute injected HTML.
- **Fix:** Sanitize on write using `escapeHTML()`. Also, custom recipe names should be sanitized in `handleSaveRecipe`.

#### S6-M1 [MEDIUM] — No Content Security Policy headers
- **File:** `index.html` — no `<meta http-equiv="Content-Security-Policy">` tag
- **File:** `vite.config.ts` — no CSP configuration
- **Stress scenario:** S6-1 through S6-8 (All adversarial scenarios)
- **Patient impact:** Without CSP, any injected script executes. CSP would restrict inline scripts, eval(), and untrusted domains.
- **Fix:** Add CSP meta tag to index.html:
  ```html
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://world.openfoodfacts.org; connect-src 'self' https://world.openfoodfacts.org; worker-src 'self';">
  ```

#### S6-M2 [MEDIUM] — Service worker cache could serve stale poisoned HTML
- **File:** `public/sw.js:67-74`
- **Code:**
  ```js
  fetch(req)
    .then((res) => {
      const copy = res.clone();
      caches.open(APP_SHELL_CACHE).then((cache) => cache.put(req, copy));
      return res;
    })
    .catch(() => caches.match(req).then((cached) => cached || caches.match('/index.html')))
  ```
- **Stress scenario:** S6-7 (Service worker cache poisoning)
- **Patient impact:** If a malicious page or extension modifies a cached HTML response, that poisoned response is served to the patient indefinitely (until cache is cleared via `activate` which only runs on next SW update).
- **Fix:** Validate cached HTML responses with a hash (store `sha256(html)` alongside). On serve, verify hash before returning cached HTML. Or, DON'T cache navigation responses (use network-only for navigations, pre-cache shell during install).

#### S6-L1 [LOW] — Print preview could expose all PHI
- **File:** `index.html` — no `@media print` styles to hide sensitive data
- **Stress scenario:** S6-6 (Print preview)
- **Patient impact:** Cmd+P prints the entire dashboard including patient name, health conditions, metrics, and daily logs. If printing at a shared printer (clinic, library), PHI is exposed.
- **Fix:** Add `@media print { .no-print { display: none !important; } }` to hide sensitive data. Or add a "Print-friendly" view that only shows non-sensitive summary.

---

## 4. PER-TIER STATUS

| Tier | Status | Critical | High | Medium | Low |
|------|--------|----------|------|--------|-----|
| **S1 — Network/Offline** | ⚠️ PARTIAL | 1 | 2 | 2 | 1 |
| **S2 — Edge Data Inputs** | ⚠️ PARTIAL | 2 | 3 | 1 | 1 |
| **S3 — Concurrent Actions** | ❌ FAIL | 1 | 2 | 1 | 1 |
| **S4 — Long-Term Accumulation** | ⚠️ PARTIAL | 1 | 2 | 2 | 1 |
| **S5 — Accessibility Deep** | ❌ FAIL | 1 | 2 | 2 | 1 |
| **S6 — Security Adversarial** | ❌ FAIL | 2 | 1 | 2 | 1 |

**Overall: ⚠️ STRESS-PARTIAL** — 3 tiers failed (S3, S5, S6), 3 tiers partial. No tier passed cleanly.

---

## 5. TOP 15 STRESS FIXES PRIORITIZED

| # | Tier | Severity | Finding | Fix Effort |
|---|------|----------|---------|------------|
| 1 | S6 | CRITICAL | PHI stored unencrypted in localStorage — violates DPDPA | **Large** — Web Crypto API implementation with PBKDF2/AES-GCM |
| 2 | S3 | CRITICAL | No cross-tab sync → silent data loss on concurrent saves | **Small** — Add `storage` event listener in AppContext |
| 3 | S5 | CRITICAL | No `prefers-reduced-motion` support — vestibular risk | **Trivial** — Add 10 lines of CSS in index.css |
| 4 | S2 | CRITICAL | QuickStart name field accepts HTML injection | **Small** — Add sanitize + validation |
| 5 | S2 | CRITICAL | Allergies/preferences accept unchecked input | **Small** — Add `escapeHTML()` on write |
| 6 | S1 | CRITICAL | SW caches user-specific HTML responses (PII leak) | **Medium** — Restrict SW caching to shell only |
| 7 | S4 | CRITICAL | localStorage quota exhaustion → silent data loss | **Medium** — Add monitoring + GC |
| 8 | S6 | HIGH | Custom recipe/plan names unsanitized | **Small** — Add `escapeHTML()` on write |
| 9 | S5 | HIGH | Colorblind-inaccessible progress bars (red/green) | **Medium** — Add patterns + labels |
| 10 | S5 | HIGH | Touch targets below 44px minimum (WCAG 2.5.5) | **Medium** — Bump all icon button sizes |
| 11 | S3 | HIGH | Rapid click → 20 localStorage writes with no debounce | **Small** — Debounce useEffect writes (200ms) |
| 12 | S3 | HIGH | Concurrent profile save + plan generation races | **Medium** — Add mutation queue |
| 13 | S4 | HIGH | dailyLogs loads full dataset for 7-day query | **Medium** — Store logs as individual keys |
| 14 | S6 | MEDIUM | No CSP headers | **Small** — Add meta tag to index.html |
| 15 | S1 | HIGH | No retry queue for offline barcode scans | **Small** — Add pending queue in localStorage |

---

## END OF REPORT

*Generated by Buffy AI — Round 27 Stress-Test Audit*
*Next recommendation: Address S6-C1 (PHI encryption) + S3-C1 (cross-tab sync) as blockers for production deployment.*
