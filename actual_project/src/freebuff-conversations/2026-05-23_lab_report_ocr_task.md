# 🤖 Freebuff Task — Lab Report OCR Improvement

**Date**: 2026-05-23
**Status**: Prompt ready for Sir's manual invocation

---

## 📋 HOW TO USE (Sir's steps)

1. **Open Freebuff** — double-click `C:\Users\Drsri\Desktop\Freebuff.lnk` OR run from Terminal:
   ```
   "%USERPROFILE%\.config\manicode\freebuff.exe"
   ```
2. **Press Enter** to start session (Sir has 5 sessions/6h; uses 1)
3. **Copy the prompt** below (everything between the ===== markers)
4. **Paste into Freebuff** and press Enter
5. **Wait** for full response (may take 30-90 seconds)
6. **Copy the entire response** and paste it into the "Freebuff's Response" section below in this file
7. **Tell Claude**: "Freebuff response saved — analyze it"

Claude will then deep-dive review and integrate the useful parts.

---

## ✉️ PROMPT TO PASTE INTO FREEBUFF

```
============================ COPY FROM HERE ============================

I need help with a React/TypeScript/Vite chronic-disease coaching app.

HARD CONSTRAINT: NO API allowed. Zero Gemini/OpenAI/Anthropic/cloud OCR. Pure client-side. Patient runs this on a budget Android phone with 2GB RAM, on mobile data.

## THE BUG

Lab Report Upload uses Tesseract.js OCR + simple regex to extract values from Indian lab PDFs (Thyrocare, SRL, Apollo, Dr. Lal PathLabs).

Real patient uploaded a real Thyrocare PDF (63 pages, 6.1MB). OCR extracted:
- Fasting Glucose = 22 mg/dL  (real value was 92 — OCR picked wrong number near keyword)
- Vitamin D = 2 ng/mL  (real value was 22 — OCR cut off digit)

App labeled both as "Optimal" because grading logic had no severeLow threshold. CLINICAL SAFETY BUG — diabetic patient thinks they're fine.

I've already added physiologic min/max bounds (FG: 40-600, Vit D: 5-200) that flag impossible values as "Verify — looks unusual". That's a safety net. But the root cause is poor OCR extraction.

## WHAT I NEED FROM YOU

Write production code for a v2 lab report parser that:

### Strategy
1. PDF text-layer extraction FIRST using pdf.js v4 (instant, accurate when PDF has selectable text)
2. Tesseract.js OCR fallback ONLY for pages that lack text layer (image-only scans)
3. Positional/columnar awareness — Indian lab PDFs have tabular layout: [Test Name | Result | Unit | Reference Range]. Use coordinate proximity to associate numbers with field names.
4. Confidence scoring 0-100 per extracted value
5. Physiologic plausibility validation (reject if outside human range)

### Function signature

```ts
export interface ExtractedLabValue {
  fieldType: string;        // e.g., 'glucose', 'vitamin_d'
  value: number;            // numeric value
  unit: string;             // extracted unit (mg/dL, ng/mL, etc.)
  confidence: number;       // 0-100
  pageNumber: number;
  rawSnippet: string;       // raw text snippet for verification UI
  source: 'pdf_text' | 'ocr' | 'manual';
  flagged: boolean;         // true if value seems suspect
}

export async function parseLabReport(
  file: File,
  onProgress?: (step: string, pct: number) => void,
): Promise<ExtractedLabValue[]>;
```

### Specific deliverables

(a) Full TypeScript code for `parseLabReport` function
(b) Field-name → regex map for top 10 Indian lab fields (HbA1c, Fasting Glucose, Total Cholesterol, HDL, LDL, Triglycerides, Vitamin D, B12, TSH, Creatinine) — with examples from Thyrocare format
(c) The PDF text-layer extraction approach (pdf.js textContent API + table column detection algorithm)
(d) The Tesseract.js fallback logic — when to use it (image-only pages), how to limit memory on mobile
(e) Confidence scoring algorithm — based on: pattern match quality, distance from field name, unit match, plausibility check
(f) Web Worker setup so it doesn't freeze the UI

### Indian lab format examples (for your regex)

Thyrocare typical row:
```
HbA1c                         7.5         %          4.0-5.6
Glycated Hemoglobin           7.5         %          Normal: <5.7
Fasting Blood Glucose         126         mg/dL      70-100
Vitamin D, 25-Hydroxy         18.2        ng/mL      30-100 (Sufficient)
TSH                           4.8         μIU/mL     0.4-4.5
```

SRL Diagnostics row (slightly different):
```
HBA1C (HPLC)        :  7.5  %        4.0 - 5.6
GLUCOSE FASTING     :  126  mg/dL    70 - 100
```

### Performance constraints
- Memory: <300MB total (mobile budget)
- CPU: don't block main thread (Web Worker mandatory)
- PDF size up to 100 pages must work
- First result within 5 seconds for text-layer PDFs

## OUTPUT FORMAT

Provide:
1. ARCHITECTURE (1-2 paragraphs explaining the pipeline)
2. CODE (complete TypeScript, no placeholders or TODOs)
3. REGEX TABLE (top 10 fields × Indian format examples)
4. PERFORMANCE NOTES (memory/CPU/mobile considerations)
5. TEST CASES (how to verify it works correctly)

Do NOT use any cloud API. Do NOT suggest Gemini/OpenAI/Google Cloud Vision. Pure client-side only.

============================ END OF PROMPT ============================
```

---

## 📥 FREEBUFF'S RESPONSE

Paste Freebuff's full response below this line:

```
(Sir — paste Freebuff's response here, then tell Claude to analyze)




```

---

## 🔍 CLAUDE'S DEEP-DIVE ANALYSIS

(Filled in by Claude after Sir provides response)

### Strengths
-

### Concerns
-

### Adaptations needed for our codebase
-

### Verdict
- [ ] Use as-is
- [ ] Adapt + integrate selectively
- [ ] Useful as reference, but write our own
- [ ] Doesn't solve the problem, try different prompt

---

## 🛠️ INTEGRATION PLAN

(If we decide to use code from Freebuff)

1. Files to create/modify:
2. Tests to run:
3. Browser verification steps:
4. Sir's approval needed before commit: yes/no
