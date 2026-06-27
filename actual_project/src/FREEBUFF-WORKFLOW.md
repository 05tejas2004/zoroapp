# 🤖 Freebuff AI Assistant — Code Helper Workflow

**Sir's directive (2026-05-23)**: When Claude needs code from another AI source (especially for problems requiring fresh approaches or alternative implementations), use **Freebuff** — a free, no-API-key AI coding assistant on Sir's Desktop.

---

## What is Freebuff?

- **Location**: `C:\Users\Drsri\.config\manicode\freebuff.exe`
- **Shortcut**: `C:\Users\Drsri\Desktop\Freebuff.lnk`
- **Model**: DeepSeek V4 Flash
- **Cost**: Free (no API key needed)
- **Purpose**: Generate code solutions, alternative implementations, debugging help

---

## When to use Freebuff

Use Freebuff as Claude's coding assistant when:

1. **Alternative implementation needed** — Current approach has limitations, want a fresh angle
2. **Specialized library research** — Tesseract.js vs PDF.js vs other OCR libraries, etc.
3. **Performance optimization** — Need faster/smaller algorithms
4. **Mobile-specific code** — When code must work on patient's mobile internet
5. **No-API constraint problems** — Sir's Light v1 = no API. Freebuff knows alternatives.

---

## Workflow: How Claude uses Freebuff

### Step 1: Define the problem clearly

Write a concrete prompt. Include:
- **What the feature needs to do** (clinical requirement)
- **Constraints** (no API, mobile data, offline-capable)
- **What's currently broken** (specific bugs)
- **Expected input/output** (data shapes)
- **Tech stack** (React, TypeScript, Vite)

### Step 2: Invoke Freebuff

```bash
"/c/Users/Drsri/.config/manicode/freebuff.exe" --cwd "/c/Users/Drsri/Desktop/zoro-app"
```

Pass the prompt via stdin or interactively.

### Step 3: Capture the response

Save Freebuff's output to a markdown file in `freebuff-conversations/` directory for reference.

### Step 4: Deep-dive analyze

Claude critically reviews the code:
- Does it actually solve the problem?
- Does it match our codebase patterns (React, TypeScript, hooks)?
- Are there security/clinical issues?
- Is it production-quality or proof-of-concept?
- Does it respect Sir's Light v1 = NO API rule?

### Step 5: Integrate (if useful)

- If yes → adapt code to our app conventions, add tests, browser-verify
- If no → document why, try another prompt, or escalate to Sir

---

## Today's task to delegate (2026-05-23)

**Problem**: Lab Report OCR is misreading values. Patient uploaded a real Indian lab report PDF; Tesseract.js extracted **Fasting Glucose = 22 mg/dL** (physiologically impossible, severe hypoglycemic coma) and labelled it "✓ Optimal". This is a CRITICAL clinical safety bug.

**Current implementation**: `components/LabReportIntake.tsx` + `services/labReportOCR.ts` using Tesseract.js + regex patterns in `data/labFieldsCatalog.ts`.

**Requirements**:
1. **No API** — must work on patient's mobile data, no Gemini/OpenAI/Anthropic
2. **Improve OCR accuracy** for Indian lab PDFs (Thyrocare, SRL, Apollo Health, Dr. Lal PathLabs)
3. **Better value extraction** — current regex picks up random numbers near keywords
4. **Handle multi-page PDFs** (the test PDF is 63 pages, 6.1MB)
5. **Mobile-friendly** — should not freeze patient's phone (memory + CPU constraints)
6. **TypeScript + React** — fits existing app

**Specific bugs to fix**:
- Fasting Glucose 22 (real value probably 92 or 106, OCR misread)
- Vit D 2 (real value probably 22 or 32, OCR misread)
- OCR confidence not surfaced — patient can't see "this value is uncertain, verify"

**Ask Freebuff for**:
1. Better Indian lab PDF parsing strategy (positional/columnar awareness, not just keyword regex)
2. Multi-pass extraction with confidence scoring
3. Alternative libraries to Tesseract.js if it gives better mobile accuracy
4. Self-validation: verify extracted value is reasonable (against physMin/physMax we just added)

---

## Lessons from previous Freebuff sessions

(Document any patterns Sir's team learns over time — what prompts work best, common pitfalls.)

---

## Future use cases for Freebuff

- Generate barcode-scan fallback for offline OpenFoodFacts cache
- Write Hindi NLP for symptom voice input
- Build PWA offline-first caching strategy
- Optimize MP3 audio file size without quality loss
- Generate test fixtures for patient personas
