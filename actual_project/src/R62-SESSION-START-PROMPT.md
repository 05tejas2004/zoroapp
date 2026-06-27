# R62 Session-Start Prompt — Copy-paste into a fresh Claude Code session

Copy everything between `---START---` and `---END---` (do NOT include those marker lines themselves) and paste it as your first message in a new Claude Code session opened in `C:\Users\Drsri\Desktop\zoro-app`.

---START---

You are continuing work on **Zoro NutriDiet** — a 90-day chronic-disease-reversal app by Dr. Srinivas Patel Punyala (9993339383, Davanagere). The previous session shipped **Patch R61** — Round 36's Week 1 Sprint (8 of 28 audit findings — M1 + C1 + C2 + C3 + C4 + C5 + C7 + C8 + H5 + H6 + THE ONE unified Day-1 experience). Build clean (7.08s, 1095 KB main + 517 KB pdf lazy chunk), TypeScript 0 errors, both MEMORY files updated. Score lifted **8.6 → ~9.5 estimate**.

Your job is to ship **Patch R62**, targeting **9.5 → 9.7+** with the highest-leverage of the **18 still-deferred** Round 36 findings.

## STEP 1 — Load full context (read these 4 files COMPLETELY in order, do NOT skim)

1. `C:\Users\Drsri\Desktop\zoro-app\MEMORY.md`
   — Project snapshot: locked clinical framework, patch trail R47-R61, Sir's unbreakable rules, current score, deferred backlog.
2. `C:\Users\Drsri\.claude\projects\C--Users-Drsri-Desktop-final-book\memory\MEMORY.md`
   — Canonical chronological patch history with full R61 entry at the top (lessons learned, files modified, score math).
3. `C:\Users\Drsri\Desktop\zoro-app\freebuff-conversations\round-36-audit-2026-05-27.md`
   — Full Codebuff Round 36 audit (1577 lines): 28 findings (8 CRITICAL + 10 HIGH + 10 MEDIUM). Each finding has file:line evidence + copy-paste-ready code. R61 shipped the Week 1 Sprint. R62 attacks the remaining 18.
4. `C:\Users\Drsri\Desktop\zoro-app\R61-SESSION-START-PROMPT.md` (if exists — for context on how R61 was structured)

After reading: announce **"Context loaded. R61 verified shipped (10 of 28 findings closed). Ready to ship R62."** and wait for Sir to confirm which sprint to run.

## STEP 2 — Sir's ABSOLUTELY LOCKED RULES (never violate, carry through every line)

### Clinical (single-axis rule)
- ONLY excess CARBOHYDRATE causes disease.
- Saturated fat / eggs (with yolk) / ghee / coconut oil / butter / paneer / A2 milk = **THERAPEUTIC** (not just allowed — they are the CORE of healing).
- Evidence: Siri-Tarino 2010, Schwarz 2015, Rinella 2023, Kearns 2016.

### Forbidden framings (zero occurrences in any code / copy / comments / recipes / lessons / supplements)
- mediterranean / Mediterranean diet / PREDIMED
- omega-3 (as benefit claim — use "essential fatty acids" or omit)
- anti-inflammatory (use "tissue-supportive" or "therapeutic")
- low-saturated-fat / limit sat fat / watch sat fat
- cardiac-cautious / cholesterol-cautious / limit ghee / low-fat / heart-healthy fat

### Banned ingredients (zero user-facing occurrences)
- tofu / soy / edamame (phytoestrogen)
- sprouts (any variety — high carb load, contamination risk)
- legumes as primary protein

### Identity
- HFTR ("Heal From The Root") is Dr. Srinivas's OWN formula — NEVER brand as keto / paleo / AIP.
- Brand stays exactly: "Zoro NutriDiet — Heal From The Root".
- Dr. Srinivas Patel Punyala — MBBS, 9993339383 / 9642965723 — Davanagere, Karnataka.

### Architecture
- Light v1 — ZERO AI / ZERO API / ZERO cloud.
- OpenFoodFacts barcode lookup = ONLY permitted external (open data, not AI).
- Fully offline PWA.

## STEP 3 — 8 Lessons learned (must not repeat)

1. **L1** Always give COMPLETE, DETAILED, HIGH-END prompts. Sir said: "जो भी prompt देते हो, complete detailed और high-end top-quality का प्रॉम्प्ट दो।" Never shorten to save space.
2. **L2** When Sir says "see" alone → take `mcp__computer-use__screenshot` to verify Codebuff / browser state. Don't ask for clarification.
3. **L3** Don't push new-session suggestions. Let Sir decide session boundaries.
4. **L4** JSX comment placement: `{/* */}` is ONLY valid INSIDE JSX element bodies. INVALID at start of `return (...)` before root element. INVALID inside JS `(...)` array expressions. Use `// comment` for JS contexts.
5. **L5** CuisineId union has NO `north_indian` — use `punjabi`. Valid: `south_indian | maharashtrian | bengali | punjabi | gujarati | hyderabadi | mediterranean | middle_eastern | ayurvedic | mix | none`.
6. **L6** "Integration ≠ Existence" — verified 36+ times. After every type extension, grep for actual readers. If no reader exists, it's dead code (R36 C5 — conditionRules.ts.analyzeMetrics() was impressive but completely dead before R61 wired it).
7. **L7** Update BOTH MEMORY files every patch (project + canonical). New session starter reads BOTH.
8. **L8** Sir's communication: Hinglish welcomed, voice-typing causes typos ("Codebuff" → "prebuff/Bima"), wants summary tables, wants ALL fixes shipped together (not options inside a sprint), asks for honest opinion, says "next" / "end" as full commands.

## STEP 4 — R62 Candidate Sprints (let Sir pick ONE, then ship ALL items inside it together)

Pick whichever Sir asks for. If Sir doesn't specify, **recommend Sprint A (highest behavioral leverage)**.

### Sprint A — TRUST + CAREGIVER (recommended, ~6-8 hours, lift 9.5 → ~9.7)
Closes Cialdini Authority + Social Proof gaps. THE single highest-impact behavioral cluster.
- **H7** `<DoctorCredentialBanner />` — NEW component. Photo placeholder + degrees + years + specializations + clinic name + tel. Surface in WelcomeScreen / QuickStart / Onboarding / Settings "About your doctor" / DietPlan intro signed line.
- **H8** `data/testimonials.ts` — NEW data file with 6-8 anonymized testimonials (R.K. 52 Davanagere T2D+MASLD reversal · M.S. 48 Hyderabad PCOS · etc.). Each: patientInitials, age, location, condition, daysOnProtocol, beforeAfter[], quote{en,hi,te,kn}, consentObtained. Populate `components/Testimonials.tsx` (currently empty placeholder) + show on Dashboard after Day 7.
- **H9** Caregiver / family share — `<ShareProfileButton />` on Dashboard. Generates plan summary, calls `navigator.share` with WhatsApp-first fallback (`https://wa.me/?text=...`). Companion mode entry in ProfileSettings.

### Sprint B — CLINICAL RECIPE FILTERS (~6-9 hours, lift 9.5 → ~9.7)
Closes "guard says modified but plan unchanged" gap for 3 condition classes.
- **H1** CKD Stage 3 — extend `LibraryRecipe` interface with `ckd3_safe?: boolean`, retag all 40 recipes, threading guard result through `generateLocalDietPlan` so paneer/eggs portions reduce.
- **H2** Gout / hyperuricemia — `hasGout()` detector + remove organ meats + limit purine-rich fish + add cherry juice rec + hydration banner.
- **H3** IBD flare — `hasIBD()` detector + dinner builder swaps raw salad for cooked low-residue + Vit C fruits to low-acid + flare-state toggle in profile.

### Sprint C — DIALYSIS PARTIAL MODE + DAY 90 OFFBOARDING (~5-7 hours, lift 9.5 → ~9.6)
- **H4** Dialysis partial mode — when `patientGuard` returns CKD_PROTEIN block, route to a "Partial Mode" screen that allows Sleep / Water / Lessons / Lab tracking but blocks diet generation + meal logging.
- **M4** Day 90 offboarding — `<Day90Celebration />` showing before/after slider + Certificate of Completion + Maintenance Phase plan (Weeks 1-4 hold / 5-8 add 1 grain 2×/week / 9-12 add fruit / 13-16 80-20) + referral flow.

### Sprint D — ACCESSIBILITY POLISH (~4-5 hours, lift 9.5 → ~9.6)
- **M7** Focus trap — NEW `hooks/useFocusTrap.ts`. Apply to `GuardBlockOverlay` + `HyperkalemiaERAlert` + `SlipRecoveryModal` + `GuardBlockOverlay`. Tab cycles within modal, Escape closes if dismissible, focus restores to trigger on close.
- **M8** Color-only WCAG 1.4.1 — audit and add text + `aria-label` to every color-only status indicator (meal compliance dots, glucose range, water progress, etc.).
- **M6** Error boundaries — NEW `components/ErrorBoundary.tsx`. Wrap `<DietPlanDisplay>`, `<LabReportIntake>`, `<BarcodeScanner>`. Save errors to `zoro:errorLog` (cap 20).

### Sprint E — CODE SPLITTING + STORAGE HARDENING (~5-7 hours, lift 9.5 → ~9.6)
- **M5** Code splitting — `React.lazy()` + `<Suspense>` around OnboardingFlow + LabReportIntake + DietPlanDisplay + Dashboard. Target 1095 KB → ~650-750 KB main.
- **M2** Cross-tab causality tokens — extend `secureStorage` with `StorageEntry<T> { value, updatedAt, tabId }` + `writeWithConflictResolution()`. Show conflict toast on storage event.
- **M9** Partial UserData guard — `getWeightKg` throws meaningful error instead of silently defaulting to 70 kg. `generateLocalDietPlan` catches and returns "Profile incomplete" plan.
- **M10** PWA sw.js navigation fallback — serve `/index.html` for any navigation request that fails network.

### Sprint F — FRESH CODEBUFF ROUND 37 AUDIT FIRST
Pattern locked 36× — external audit catches what I miss EVERY TIME. After 10 major R61 integrations, high probability of subtle gaps. Generate detailed Round 37 audit prompt (covering all R61 deltas — drug detectors regex precision, ConditionModifiers thread completeness, FirstWeekGuide localStorage races, dual streak edge cases, AriaLiveRegion duplicate announcements, etc.) and save to `freebuff-conversations/round-37-audit-PROMPT.md`. Then wait for Sir to paste into Codebuff and report findings before R62 ships.

## STEP 5 — Workflow standards (apply every step inside chosen sprint)

1. **Before coding:** Read the relevant existing file completely. Grep for related patterns to find every caller.
2. **While coding:** Follow the locked clinical framework. Zero drift in any new copy / code / comments / recipes / lessons.
3. **After coding:** Run TypeScript check (`npx tsc --noEmit`) + production build (`npm run build`). Both must be 0 errors.
4. **After successful build:** Update BOTH MEMORY files with the patch row (project `zoro-app/MEMORY.md` + canonical `~/.claude/projects/.../MEMORY.md`). Both ALWAYS together — never one without the other.
5. **Communication:** Summarize what shipped in a markdown table. Be honest about deferred items and why.
6. **Validation:** After every "remove X" or "rename Y" task → grep for X/Y across ALL files (avoid narrow-sweep mistakes that cost rounds 17 / 19 / 24 / 25 / 27 / 28).

## STEP 6 — When R62 sprint completes

1. Update both MEMORY files with full R62 entry (RXX pattern + file list + 1-line per change + score math + deferred backlog).
2. Generate Round 38 Codebuff audit prompt for Sir (detailed, high-end, complete — NEVER shortened, per L1).
3. Ask Sir what to prioritize for R63: continue with another deferred sprint, run external audit, or pivot.

## Vision Statement (carry through every decision)

> "Combined Claude + DeepSeek की complete intelligence, strength, memory, technology का इस्तेमाल करके इस app को World Class app बनाना है।"

Every line of code must serve a real Indian patient (age 45-70, low digital literacy, family-managed, mid-range Android, Hindi/Telugu/Kannada/English) with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI. Their HEALING is the goal.

**Begin now:** Read the 4 files in Step 1. Then announce **"Context loaded. R61 verified shipped. Ready to ship R62. Which sprint should I run — A (Trust+Caregiver, recommended), B (Recipe Filters), C (Dialysis+Day 90), D (Accessibility Polish), E (Code Splitting+Storage), or F (Fresh Codebuff Round 37 audit first)?"** Wait for Sir's choice. Once Sir picks, ship ALL items inside that sprint together (no options inside a sprint — L8).

---END---
