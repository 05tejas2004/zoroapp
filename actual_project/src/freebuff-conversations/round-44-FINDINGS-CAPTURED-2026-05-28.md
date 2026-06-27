# Round 44 — Freebuff Audit Findings (captured 2026-05-28)

**Audited by:** DeepSeek V4 Flash (45 min budget used 10m 30s)
**Captured by:** Claude Opus 4.7 Max via computer-use screenshot (Sir's PowerShell window)
**Coverage:** 40+ files across codebase

---

## 🔴 CRITICAL / HIGH FINDINGS (8 visible — Sir may scroll to reveal more later)

### Finding #1 — HIGH — Date format inconsistency post-R73
**File:** `components/LabReportIntake.tsx` + `utils/correctionsStorage.ts` (+ others?)
**Problem:** R73 streak timezone fix (toLocalDateString) was NOT applied to LabReportIntake or correctionsStorage. They still use `new Date().toISOString().split('T')[0]`.
**Impact:** Lab values saved after 5:30 PM IST get wrong date stamp (still UTC). Daily correction notes filed under wrong day.
**Reproduction:** Patient logs lab result at 7 PM IST on May 28 → stored as 2026-05-28 LOCAL but if any code path uses UTC date, mismatch occurs.
**Fix:** Replace `new Date().toISOString().split('T')[0]` → `toLocalDateString()` from `utils/dateUtils.ts` in BOTH files.

### Finding #2 — MEDIUM — DRY violation: `readPatientLanguage()` duplicated
**Files:** `utils/patientGuard.ts` + `components/GuardBlockOverlay.tsx`
**Problem:** Same function body in 2 files. Risk: changes to one don't propagate, drift in clinical safety language.
**Fix:** Move `readPatientLanguage` + `SAFETY_PREFIX` to `utils/dateUtils.ts` or new `utils/i18n.ts`. Import in both consumers.

### Finding #3 — MEDIUM — Hardcoded clinic phone in 6 multilingual strings
**Files:** Multiple — `SAFETY_PREFIX` strings in `patientGuard.ts` + `GuardBlockOverlay.tsx` + `dialysisBanner` in `localDietService.ts` + Hindi/Telugu/Kannada translation files
**Problem:** Phone "9993339383" hardcoded in 6+ places. If Sir changes clinic phone, must update 6 files.
**Fix:** Template literal interpolation: `\`...${CLINIC_CONFIG.phoneNumbers[0]}.\`` — derive from single source of truth.

### Finding #4 — 🚨 CRITICAL — Archetype ordering bug
**File:** `utils/patientGuard.ts`
**Problem:** Pregnancy + Insulin archetype (acute DKA risk in pregnancy) is checked AFTER Anti-TB archetype. If patient has BOTH (pregnant + insulin + on rifampicin), Anti-TB fires first → patient sees TB warning, but the more acute DKA risk is hidden.
**Impact:** Worst-class clinical-safety bug — wrong winner in conflict scenario.
**Fix:** Reorder archetype checks by severity. Move PREGNANCY_WITH_INSULIN (and other acute-DKA archetypes) ABOVE Anti-TB/Antifungal/etc.

### Finding #5 — HIGH — No file size guard on lab upload
**File:** `components/LabReportIntake.tsx`
**Problem:** File input accepts any size PDF/image. A 50 MB PDF crashes the browser (Tesseract worker can't handle), no friendly error.
**Fix:** Validate `file.size < 10 * 1024 * 1024` (10 MB cap) before passing to Tesseract; show alert if exceeded.

### Finding #6 — HIGH — Gout regex missing case-insensitive flag
**File:** `services/localDietService.ts` deriveConditionModifiers
**Problem:** Regex `/\b(gout|...|zyloric|zyloprim)\b/` (no `/i` flag) → patient typing "Zyloric" (capital Z, real-world brand name) doesn't match.
**Impact:** R80 fix silently fails for patients who capitalize brand names. False negative on gout filter.
**Fix:** Add `/i` flag to the regex.

### Finding #7 — MEDIUM — CKD3 boundary at creatinine exactly 2.0
**File:** `data/conditionRules.ts`
**Problem:** `severity: m.creatinine > 2 ? 'severe' : 'moderate'`. At exactly 2.0, fails to trigger severe.
**Fix:** Change `> 2` to `>= 2` (or document the intended boundary).

### Finding #8 — LOW-MEDIUM — Perf: 20+ localStorage reads per guard evaluation
**File:** `utils/patientGuard.ts`
**Problem:** `evaluatePatientGuard()` constructs multiple guard bodies before returning. Each call to `withMultilingualSafetyPrefix()` calls `readPatientLanguage()` → `localStorage.getItem()` → synchronous I/O. With 20+ archetype checks, that's 20+ reads per guard eval.
**Fix:** Read language ONCE at start of `evaluatePatientGuard()`, pass as parameter to all archetype builders.

---

## 📋 Freebuff's "Suggested Followups" (verbatim from output)

1. Fix critical date bugs
2. Fix DRY + phone hardcode
3. Fix archetype ordering

---

## ⚠️ NOT YET CAPTURED

Sir's PowerShell shows "10m 30s" elapsed — Freebuff may have produced MORE findings above the visible scroll. The visible 8 are the FINAL summary block. Per Freebuff's "I've thoroughly audited 40+ files" statement, more findings likely exist higher in scroll buffer.

**TODO next session:** Sir scrolls PowerShell up + screenshots additional findings. Update this file with findings #9-#50.

---

## 🎯 R97 IMPLEMENTATION PLAN (auto-generated)

When Sir says "all" or "next" in next session, execute these 8 fixes in order of clinical-safety priority:

| Order | Patch | File(s) | Effort |
|-------|-------|---------|--------|
| 1 | R97-A: Reorder archetypes — PREGNANCY_WITH_INSULIN above Anti-TB | `utils/patientGuard.ts` | 10 min |
| 2 | R97-B: Gout regex `/i` flag | `services/localDietService.ts` | 2 min |
| 3 | R97-C: Date format — LabReportIntake + correctionsStorage migrate | `components/LabReportIntake.tsx` + `utils/correctionsStorage.ts` | 15 min |
| 4 | R97-D: CKD3 boundary `>= 2` | `data/conditionRules.ts` | 2 min |
| 5 | R97-E: File size guard (10 MB cap) | `components/LabReportIntake.tsx` | 15 min |
| 6 | R97-F: Centralize `readPatientLanguage` + `SAFETY_PREFIX` | New `utils/multilingualSafety.ts` | 20 min |
| 7 | R97-G: CLINIC_CONFIG phone interpolation in 6 hardcoded strings | Multiple files | 25 min |
| 8 | R97-H: Single language read per guard eval (perf) | `utils/patientGuard.ts` | 15 min |

**Verification protocol per fix:** TS 0 · Build clean · New Vitest test for the specific bug scenario · Browser screenshot for R97-A and R97-E.

**Total estimated effort:** ~2 hours autonomous + verification

---

## ✅ Session save state

- Findings captured: 8 of (probably ~50)
- Implementation order locked
- Next session can start with R97-A immediately
- No data lost across session boundary
