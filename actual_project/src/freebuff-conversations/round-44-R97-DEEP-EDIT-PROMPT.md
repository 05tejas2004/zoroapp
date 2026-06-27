# R97 — DEEP EDIT PROMPT (post Round 44 audit)

**Paste this verbatim into Freebuff for autonomous fixing OR into next Claude session for guided fix.**

---

You are implementing 8 critical fixes identified in Round 44 audit of Zoro NutriDiet. Sir (Dr. Srinivas Patel Punyala, Davanagere clinic 9993339383) needs all 8 shipped in ONE patch (R97) and verified.

**Operating rules (from MEMORY):**
- TS 0 errors mandatory
- Build must pass
- New Vitest test per fix (for F1/F4/F6/F7 minimum)
- Real browser screenshot for F4 + F5
- No content invention — only code logic changes
- Honest reporting — if a fix needs Sir's clinical input, flag it

## EXECUTE IN THIS PRIORITY ORDER

### R97-A — F4 CRITICAL: Archetype ordering bug
**File:** `utils/patientGuard.ts`
**Bug:** PREGNANCY_WITH_INSULIN (acute DKA risk) is checked AFTER PREGNANCY_WITH_ANTI_TB. If a real patient has BOTH (pregnant + on insulin + on rifampicin for TB), Anti-TB warning fires but the more acute DKA risk is hidden.
**Fix:**
1. Read `evaluatePatientGuard` archetype check order top-to-bottom
2. Move all PREGNANCY_WITH_INSULIN, PREGNANCY_WITH_GLP1, PREGNANCY_WITH_SGLT2 (acute DKA/euglycemic-DKA archetypes) ABOVE the Anti-TB, Antifungal, Antibiotic checks
3. Also move T1D archetypes above Anti-TB
4. Verify priority: Acute glycemic risks → Cat X teratogens (MTX/Warfarin/Statin) → Cat D (Lithium/ACE-ARB/Beta-blocker/NSAID) → Anti-TB/Antifungal/Antibiotic → other
**Test:** Vitest case `pregnant + insulin + rifampicin → PREGNANCY_WITH_INSULIN wins (NOT Anti-TB)`.

### R97-B — F6 HIGH: Gout regex case-insensitive
**File:** `services/localDietService.ts` line ~134 (text-based gout detection)
**Bug:** Regex `/\b(gout|uric acid|hyperuricemia|allopurinol|febuxostat|zyloric|zyloprim)\b/` missing `/i` flag.
**Fix:** Append `/i` to the regex literal. Add same to R81 IBD regex (audit also).
**Test:** Vitest cases:
- "Zyloric 100mg" (capitalized) → restrictPurines: true
- "Allopurinol" (mixed case) → restrictPurines: true
- "ALLOPURINOL" (all caps) → restrictPurines: true

### R97-C — F1 HIGH: R73 incomplete — LabReportIntake + correctionsStorage
**Files:** `components/LabReportIntake.tsx` + `utils/correctionsStorage.ts`
**Bug:** Both still use `new Date().toISOString().split('T')[0]` — wrong day for entries after 5:30 PM IST.
**Fix:**
1. Import `toLocalDateString` from `../utils/dateUtils` in both files
2. Replace `new Date().toISOString().split('T')[0]` with `toLocalDateString()`
3. Replace any `d.toISOString().split('T')[0]` (where `d` is a Date variable) with `toLocalDateString(d)`
4. Audit all OTHER files Freebuff may have flagged in scroll-up: mockData.ts · CoachDashboard · AppointmentCalendar · BodyMeasurementsTracker · ExportBackup · Journal · HealthMonitor · Challenges — verify if any participate in streak/log math
**Test:** Vitest case `new Date(2026, 4, 28, 23, 30, 0)` (11:30 PM IST May 28) → both helpers return "2026-05-28", not "2026-05-29"

### R97-D — F7 MEDIUM: CKD3 boundary at creat = 2.0
**File:** `data/conditionRules.ts`
**Bug:** `severity: (m.creatinine || 0) > 2 ? 'severe' : 'moderate'`. Exactly 2.0 fails to trigger severe.
**Fix:** Change `> 2` to `>= 2.0`. Comment that 2.0 IS in CKD 4-5 territory per KDIGO.
**Test:** Vitest case `creatinine: 2.0` → severity === 'severe'

### R97-E — F5 HIGH: File size guard on Lab Report upload
**File:** `components/LabReportIntake.tsx`
**Bug:** No size validation. 50 MB PDF → browser crash, no friendly error.
**Fix:** Before passing to Tesseract:
```ts
const MAX_LAB_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
if (file.size > MAX_LAB_FILE_SIZE) {
  alert(`File too large (${(file.size/1024/1024).toFixed(1)} MB). Maximum 10 MB. Please reduce or split.`);
  return;
}
```
Add user-visible loading state during OCR. Both PDF + image paths.
**Test:** Create a mock 50 MB file → upload → assert no crash + alert shown.

### R97-F — F2 MEDIUM: Centralize `readPatientLanguage` + `SAFETY_PREFIX`
**New file:** `utils/multilingualSafety.ts`
**Contents:**
```ts
export type SupportedLang = 'en' | 'hi' | 'kn' | 'te';
export function readPatientLanguage(): SupportedLang { ... }
export const SAFETY_PREFIX: Record<SupportedLang, string> = { ... };
```
**Migrate:**
- `utils/patientGuard.ts` — remove local `readPatientLanguage` + `SAFETY_PREFIX`, import from new file
- `components/GuardBlockOverlay.tsx` — same
**Test:** Vitest case `import { readPatientLanguage, SAFETY_PREFIX } from '../utils/multilingualSafety'`.

### R97-G — F3 MEDIUM: CLINIC_CONFIG phone interpolation
**Files:** Multiple
**Bug:** Hardcoded "9993339383" in 6+ places
**Fix:** Find all hardcoded "9993339383" strings, replace with `${CLINIC_CONFIG.phoneNumbers[0]}` template interpolation. Include the SAFETY_PREFIX dictionary (move to a builder function that takes phone as arg, or just template-string each entry).
**Test:** Build verify — `CLINIC_CONFIG.phoneNumbers[0]` referenced where phone is used; grep `9993339383` returns ONLY clinicConfig.ts.

### R97-H — F8 LOW-MED: Single language read per guard eval
**File:** `utils/patientGuard.ts`
**Bug:** `evaluatePatientGuard()` checks ~20 archetypes; each calls `withMultilingualSafetyPrefix` → `readPatientLanguage` → localStorage.getItem (synchronous I/O). 20+ reads per guard.
**Fix:**
```ts
export function evaluatePatientGuard(userData, healthData?) {
  const lang = readPatientLanguage(); // once
  // pass `lang` to a NEW signature withMultilingualSafetyPrefix(body, lang)
  ...
}
```
**Test:** Spy on localStorage.getItem during a guard eval → assert called once (not 20+ times).

---

## OUTPUT FORMAT

After all 8 fixes:
1. TS check exit code
2. Build time
3. Vitest tests passing / total
4. New tests added count
5. List each fix done: file:line OLD → NEW
6. Any fix deferred (with reason)

## VERIFICATION

After implementation:
1. Browser-verify R97-A (Pregnant + insulin + rifampicin → DKA-risk archetype wins)
2. Browser-verify R97-E (Upload a fake 50 MB file → alert shows, no crash)
3. Vitest 251 → 251+8 (8 new tests minimum)
4. Update MEMORY entry: "R97 — 8 audit fixes from Round 44 (TS 0 · Build clean · Vitest N/N)"

START NOW. Execute fixes top-to-bottom.
