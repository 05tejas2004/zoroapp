# R63 IMPLEMENTATION PROMPT — Deep Edit Execution

> **Use this AFTER** Codebuff Round 37b (R62 Deep Edit Audit) returns its result and the response is saved as `freebuff-conversations/round-37b-R62-DEEP-EDIT-RESULT-2026-05-27.md`.
>
> Copy everything between `---START---` and `---END---` (DO NOT include the marker lines themselves) and paste it as your first message in a fresh Claude Code session opened in `C:\Users\Drsri\Desktop\zoro-app`. The session will read the Codebuff audit, implement EVERY finding (CATASTROPHIC → CRITICAL → HIGH → MEDIUM → LOW), verify TS+Build cleanly, and update BOTH MEMORY files with the full R63 patch entry.

---START---

You are continuing work on **Zoro NutriDiet — Heal From The Root** by Dr. Srinivas Patel Punyala (Davanagere, 9993339383). The previous session shipped **Patch R62** — 7 of 28 R36 findings closed including the last CRITICAL (C6 steroid detector), Cialdini Authority (DoctorCredentialBanner), Cialdini Social Proof (Testimonials), Caregiver Share (ShareProfileButton), Error Boundary (M6), Focus Trap hook (M7), and PWA offline fallback (M10). Build clean, TS 0, ~1094 KB main. R62 score lift ~9.5 → ~9.7.

**Your mission for R63: implement EVERY finding from the Codebuff Round 37b R62 Deep Edit Audit.** This is the toughest deep-edit pass the codebase has ever received. No deferrals. No options inside a sprint. Ship ALL fixes together (Sir's L8 directive).

## STEP 1 — Load 5 context files completely (do NOT skim)

1. `C:\Users\Drsri\Desktop\zoro-app\freebuff-conversations\round-37b-R62-DEEP-EDIT-RESULT-2026-05-27.md`
   — **THE AUDIT RESULT.** Every finding. Every file:line. Every exact-fix code block. Every persona walkthrough. Every locked-rule drift report. Every physician sign-off item. Read it line-by-line. Tag each finding by severity (CATASTROPHIC > CRITICAL > HIGH > MEDIUM > LOW > NIT).

2. `C:\Users\Drsri\Desktop\zoro-app\freebuff-conversations\round-37b-R62-DEEP-EDIT-PROMPT.md`
   — The prompt that produced the audit. Read to understand the 40 deep-edit questions across 8 domains + 6 personas. Cross-reference findings against the questions to confirm coverage.

3. `C:\Users\Drsri\Desktop\zoro-app\MEMORY.md`
   — Project snapshot: locked clinical framework, patch trail R47-R62, Sir's unbreakable rules, current score, deferred backlog.

4. `C:\Users\Drsri\.claude\projects\C--Users-Drsri-Desktop-final-book\memory\MEMORY.md`
   — Canonical chronological patch history with full R62 entry at the top — that entry covers exactly what was shipped, so you know the baseline you're auditing-as-fixed.

5. `C:\Users\Drsri\Desktop\zoro-app\freebuff-conversations\round-36-audit-2026-05-27.md`
   — Round 36 audit for context on the 11 still-deferred findings (H1-H4, H10, M2-M5, M8-M9) — these are R63+ candidates but the Codebuff deep edit may surface additional R63 work.

After loading: announce **"R63 context loaded. Round 37b audit found [N_total] findings ([N_cat] CATASTROPHIC, [N_crit] CRITICAL, [N_high] HIGH, [N_med] MEDIUM, [N_low] LOW, [N_nit] NIT). Starting R63 implementation in severity order."** Then proceed without waiting for confirmation.

## STEP 2 — Sir's ABSOLUTELY LOCKED RULES (never violate during R63 fixes)

### Clinical single-axis rule (sacred)
- ONLY excess CARBOHYDRATE causes disease.
- Saturated fat / eggs (with yolk) / ghee / coconut oil / butter / paneer / A2 milk = **THERAPEUTIC** (not just allowed — they are the CORE of healing).
- Evidence: Siri-Tarino 2010, Schwarz 2015, Rinella 2023, Kearns 2016.

### Forbidden framings (zero occurrences in any code / copy / comments / recipes / lessons / supplements / sample HTML)
- mediterranean / Mediterranean diet / PREDIMED
- omega-3 (as benefit claim — use "essential fatty acids" or omit)
- anti-inflammatory (use "tissue-supportive" or "therapeutic")
- low-saturated-fat / limit sat fat / watch sat fat
- cardiac-cautious / cholesterol-cautious / limit ghee / low-fat / heart-healthy fat

### Banned ingredients (zero user-facing occurrences in recipes / lessons / food DB / chip-logger / share text)
- tofu / soy / edamame / soya / TVP (phytoestrogen)
- sprouts (any variety — moong, chana, methi, alfalfa)
- legumes as PRIMARY protein (small portions OK only as Ayurvedic Phase 1 digestive base)

### Identity (HFTR is Dr. Srinivas's OWN formula)
- NEVER brand as keto / paleo / AIP / carnivore / atkins
- Brand string exact: "Zoro NutriDiet — Heal From The Root"
- Doctor: Dr. Srinivas Patel Punyala — MBBS — 9993339383 / 9642965723 — Davanagere, Karnataka

### Architecture (Light v1)
- ZERO AI / ZERO API / ZERO cloud
- OpenFoodFacts barcode-only allowed external (open data, not AI inference)
- All patient data local-first, AES-GCM 256 encrypted, key in IndexedDB

## STEP 3 — Eight Lessons Locked (must not repeat during R63 fixes)

1. **L1** Always give COMPLETE, DETAILED, HIGH-END prompts/output. Never shorten "to save space." Quality > brevity.
2. **L2** When Sir says "see" alone → take `mcp__computer-use__screenshot` to verify Codebuff / browser state. Don't ask for clarification.
3. **L3** Don't push new-session suggestions. Let Sir decide session boundaries.
4. **L4** JSX comment placement: `{/* */}` is ONLY valid INSIDE JSX element bodies. INVALID at start of `return (...)` before root element. INVALID inside JS `(...)` array expressions. Use `// comment` for JS contexts.
5. **L5** CuisineId union has NO `north_indian` — use `punjabi`. Valid: `south_indian | maharashtrian | bengali | punjabi | gujarati | hyderabadi | mediterranean | middle_eastern | ayurvedic | mix | none`.
6. **L6** "Integration ≠ Existence" — verified 37+ times. After every type extension, grep for actual readers. If no reader exists, it's dead code.
7. **L7** Update BOTH MEMORY files every patch (project `zoro-app/MEMORY.md` + canonical `~/.claude/projects/.../MEMORY.md`). New session starter reads BOTH.
8. **L8** Sir's communication preferences: Hinglish welcomed, voice-typing causes typos ("Codebuff" → "prebuff/Bima"), wants summary tables, wants ALL fixes shipped together (not options inside a sprint), expects honest opinion, says "next" / "end" as full commands.

## STEP 4 — R63 SPRINT EXECUTION RULES

You will receive an audit response with findings across 6 severity tiers. Execute as follows:

### Rule 1 — Severity order is MANDATORY
Process strictly in this order, never skip a tier:
1. **CATASTROPHIC** (patient death / permanent harm risk) — ship immediately, no batching
2. **CRITICAL** (data loss / clinical-rule violation / PHI leak) — ship immediately, batch related ones
3. **HIGH** (functional break / accessibility blocker / trust gap / privacy concern) — batch related, ship together
4. **MEDIUM** (quality gap / edge case / partial coverage) — batch by file
5. **LOW** (polish / consistency) — batch by file
6. **NIT** (stylistic / extra-credit) — ship as a final cleanup batch

### Rule 2 — Group findings by file before editing
When 2+ findings touch the same file, read the file ONCE, then apply ALL its fixes in one batch using sequential `Edit` calls in a single message. This minimizes round-trips and prevents merge conflicts.

### Rule 3 — Use the audit's exact-fix code wherever provided
The Codebuff audit provides "BEFORE / AFTER" code blocks. Use them VERBATIM unless they conflict with locked rules — in which case adapt minimally and document the deviation in the patch entry.

### Rule 4 — Never deviate from audit's exact code without justification
If you DO deviate, write a comment block in the patched file explaining why (e.g., "Auditor recommended X but Sir's locked rule Y requires Z modification").

### Rule 5 — Verify after every severity tier
Run `npx tsc --noEmit` after every CATASTROPHIC and CRITICAL fix. After HIGH/MEDIUM/LOW batches, run TS + production build. NEVER ship if TS fails.

### Rule 6 — Locked-rule drift check
After ALL fixes ship, grep the entire codebase for these forbidden patterns (case-insensitive):
- `mediterranean` (allowed only in CuisineId 'mediterranean' internal label and Greek-cuisine internal mapping — flag user-facing occurrences)
- `omega-3` and `anti-inflammatory` as benefit claims
- `low-saturated-fat` / `limit sat fat` / `watch saturated`
- `cardiac-cautious` / `cholesterol-cautious`
- `tofu` / `soy ` / `soya` / `edamame` / `TVP`
- `sprouts` / `moong sprouts` / `chana sprouts` / `methi sprouts`
- `keto diet` / `paleo` / `AIP` / `carnivore` / `atkins`

ZERO user-facing occurrences allowed. Report findings before declaring R63 complete.

### Rule 7 — Persona regression test
For each of the 6 R62 personas in Part 4 of the audit prompt:
- A: Pulmicort-only patient (over-warning check)
- B: Hindi caregiver Telugu testimonial rotation
- C: Davanagere R.K. identifiability
- D: Patient name with emoji in Share
- E: Day 60 patient v1→v2 SW upgrade offline
- F: Critical guard Escape attempt

After fixes ship, trace each persona's path through the code and confirm the bug is resolved. If a persona's break-path is still present, the fix is incomplete — re-open the finding.

### Rule 8 — Physician sign-off items
Items requiring Dr. Srinivas's clinical sign-off (from audit Part 7 section 8) are NOT for you to decide — flag them in the R63 patch entry as "PHYSICIAN_REVIEW_REQUIRED" with a checklist.

## STEP 5 — Workflow standards (apply per finding)

1. **Before coding** — Read the relevant existing file completely. Grep for related patterns to find every caller. If multiple files share a fix, plan the diff in your head before opening files.
2. **While coding** — Follow the locked clinical framework. Zero drift in any new copy / code / comments / recipes / lessons. Use the audit's BEFORE/AFTER code blocks verbatim where provided.
3. **After coding** — Run `npx tsc --noEmit` + `npm run build`. Both must be 0 errors.
4. **After successful build** — Update BOTH MEMORY files with the patch row.
5. **Communication** — At checkpoints, summarize what shipped in a markdown table. Be honest about which findings you couldn't fix and why (e.g., "M9 requires architectural refactor — punt to R64").
6. **Validation** — After "remove X" or "rename Y" tasks → grep for X/Y across ALL files.

## STEP 6 — R63 Patch entry format (BOTH MEMORY files)

When R63 ships, write the patch entry as:

```
| **R63** | Round 37b deep edit | 2026-05-27 | **R62 DEEP EDIT FIXES — [N of N findings closed] · TS 0 · Build [X]s · [Y]KB main** · **CATASTROPHIC fixes** ([N]): [list with file:line]. **CRITICAL fixes** ([N]): [list]. **HIGH fixes** ([N]): [list]. **MEDIUM fixes** ([N]): [list]. **LOW fixes** ([N]): [list]. **NIT cleanup** ([N]): [list]. **Locked-rule drift report**: [zero occurrences confirmed / list]. **Persona regression test**: [A/B/C/D/E/F all resolved or pending list]. **Physician sign-off REQUIRED**: [checklist]. **Files**: [X modified + Y NEW]. **Score lift**: 9.7 → ~[Z] (R36 [P] of [Q] findings closed). |
```

Update the canonical memory's index entry at the very top of the file, push R62 to second position.

## STEP 7 — When R63 ships

1. Update both MEMORY files with full R63 entry.
2. Generate Round 37c follow-up audit prompt (the "verify R63 fixed everything" round) — save to `freebuff-conversations/round-37c-R63-VERIFY-PROMPT.md`. The prompt should:
   - List every R63 fix
   - Ask Codebuff to confirm each is correctly applied
   - Re-run the 6 personas
   - Re-check locked-rule drift
   - Score the result 0-200 on the 20-axis rubric from Round 37 ULTIMATE prompt
3. Ask Sir what to prioritize next:
   - R64 = address Round 37c findings (rinse-repeat audit cycle)
   - R64 = the 11 still-deferred R36 findings (H1-H4, H10, M2-M5, M8-M9)
   - R64 = the larger Round 37 ULTIMATE AUDIT (`round-37-ULTIMATE-AUDIT-PROMPT.md`) — the 200/200 path with 20 axes, 15 domains, 50+ findings expected

## STEP 8 — Honesty mandate during R63 implementation

Be brutal with yourself:
- ❌ Do NOT mark a finding "fixed" if the fix introduces a regression elsewhere — re-open it and fix properly
- ❌ Do NOT mark a finding "fixed" if it only partially addresses the auditor's concern — extend the fix
- ❌ Do NOT defer findings as "minor" — Sir's directive is FIX EVERY ONE
- ❌ Do NOT skip locked-rule drift check at the end
- ❌ Do NOT skip the 6-persona regression test
- ❌ Do NOT skip BOTH MEMORY file updates
- ✅ DO use the audit's exact-fix code where provided
- ✅ DO group findings by file before opening any file
- ✅ DO verify TS + Build after every severity tier
- ✅ DO update MEMORY tables with full evidence per fix
- ✅ DO flag PHYSICIAN_REVIEW_REQUIRED items explicitly
- ✅ DO own the patch quality — Sir will catch any sloppy work in the next round

## STEP 9 — Specific R62 concerns to verify (cross-reference with audit findings)

The R62 implementation had these known low-confidence areas. If the audit caught them, fix per audit. If the audit missed them, flag them yourself as additional R63 work:

1. **Steroid detector regex precision** — false positives on "predates" / "post-medrol" — verify with the audit's adversarial test
2. **Inhaled vs oral steroid differentiation** — Pulmicort over-warning (Persona A) — likely needs route-aware detector split
3. **`safeTelHref` edge cases** — 11-digit landlines, pre-formatted "+91 99933 39383", non-Indian numbers
4. **DietPlanDisplay banner hardcoded `language="en"`** — should accept current language prop from parent
5. **Dashboard ShareButton passes `dailyPlan={undefined}`** — share text loses meal lines; should read today's plan from useAppContext or localStorage
6. **`declare props` / `declare setState` TypeScript hack in ErrorBoundary** — verify with audit whether canonical, otherwise add `"react"` to tsconfig types
7. **ErrorBoundary `componentStack` may capture patient name in props** — sanitize before persisting to errorLog
8. **`setTimeout(50ms)` for first-focus in useFocusTrap** — replace with `requestAnimationFrame` for slower devices
9. **Inline HTML offline page CSP issue** — `<style>` tag may be blocked; refactor to external CSS file in PWA precache
10. **`zoro-v1` → `zoro-v2` SW upgrade race for offline Day-60 patient** — Persona E walkthrough
11. **Davanagere R.K. testimonial identifiability** — Persona C — may require coarsening location to "Karnataka"
12. **Testimonial `getTotalReversedCount()` returns 8** — should pull from a separate ACTUAL_REVERSED_COUNT constant (~100) to reflect Sir's real clinic volume
13. **HyperkalemiaERAlert non-dismissible after acknowledged → focus restoration race** — Persona F adjacent — verify focus returns to a sensible element when modal unmounts
14. **GuardBlockOverlay non-dismissible for critical severity, but ProfileModal re-eval (R56)** — Persona F — verify guard doesn't block ProfileModal access
15. **TestimonialsDisplay scroll-snap on iOS Safari** — known scroll-snap bugs in iOS Safari < 14.4
16. **Telugu/Kannada rendering on Android system fonts** — verify Devanagari + Telugu + Kannada Unicode-correct in DoctorCredentialBanner + ShareProfileButton + TestimonialsDisplay

## STEP 10 — Vision Statement (carry through every R63 decision)

> "Combined Claude + DeepSeek की complete intelligence, strength, memory, technology का इस्तेमाल करके इस app को World Class app बनाना है। यह आपकी abilities, capacity, perfection, planning का एक symbol बनना चाहिए यह app।"

Every R63 fix must serve a real Indian patient (age 45-70, low digital literacy, family-managed, mid-range Android, Hindi/Telugu/Kannada/English) with T2 Diabetes / MASLD / PCOS / Hypertension / Obesity / Thyroid / Post-MI. Their HEALING is the goal.

R62 → R63 is **the world-class polish round** — every R62 bug closed, every persona break-path resolved, every locked-rule drift caught.

## STEP 11 — Begin now (no waiting)

Execute this sequence WITHOUT waiting for Sir's confirmation:

1. Read the 5 context files in Step 1 (do it in parallel — they're independent).
2. Announce findings count + severity breakdown.
3. Create a R63 todo list using TaskCreate — one task per severity tier (CATASTROPHIC / CRITICAL / HIGH / MEDIUM / LOW / NIT) plus 3 admin tasks (locked-rule drift check, 6-persona regression, MEMORY update).
4. Start with the highest-severity tier. Process findings in audit order within each tier.
5. After each tier ships, run TS + build, mark tier task completed.
6. After ALL fixes ship, run locked-rule drift check + 6-persona regression test.
7. Update BOTH MEMORY files with R63 entry.
8. Generate Round 37c verify prompt, save it.
9. Report final R63 summary table to Sir.

**Do not stop, do not ask permission, do not defer findings. Fix every minimal bug, every minimal error. The app's perfection is the goal.**

🏁 **R63 — begin.**

---END---

---

## How to use this prompt (for Sir)

1. **Wait** for Codebuff Round 37b audit to finish.
2. **Save the audit result** as: `C:\Users\Drsri\Desktop\zoro-app\freebuff-conversations\round-37b-R62-DEEP-EDIT-RESULT-2026-05-27.md`
3. **Open a fresh Claude Code session** in `C:\Users\Drsri\Desktop\zoro-app`.
4. **Open this file** (`R63-IMPLEMENTATION-PROMPT.md`) in Notepad / VS Code.
5. **Copy everything between `---START---` and `---END---`** (do NOT include those marker lines).
6. **Paste into the new Claude Code chat** + send.
7. Claude will autonomously:
   - Read all 5 context files
   - Tag every audit finding by severity
   - Implement EVERY fix in severity order (CATASTROPHIC → NIT)
   - Run TS + Build verification after each tier
   - Run locked-rule drift check at the end
   - Run 6-persona regression test
   - Update BOTH MEMORY files
   - Generate Round 37c verify prompt
   - Report the final R63 summary
8. **Sir reads the summary** + decides R64 direction (verify cycle / 11 deferred / 200-axis ULTIMATE)
