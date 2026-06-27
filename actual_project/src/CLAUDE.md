# Zoro NutriDiet — Project Instructions (Cloud Code)

This is **Zoro NutriDiet — "Heal From The Root"**, a clinical chronic-disease-reversal Progressive Web App by Dr. Srinivas Patel Punyala, built for Indian patients in four languages: English, Hindi (हिन्दी), Telugu (తెలుగు), and Kannada (ಕನ್ನಡ). Treat every change here as patient-facing clinical software. The full operating rules, language rules, and patch history live in the user memory at `C:\Users\Drsri\.claude\projects\C--Users-Drsri-Desktop-final-book\memory\MEMORY.md` and its linked files; read them before working.

## Rule 18 — Communication & Presentation Grammar (mandatory, every message, every session)
Whenever you communicate with Sir, and in every word of app-facing text, write in complete, well-formed, grammatically correct sentences — in the voice of a top author and writer of the relevant language (Hindi, Telugu, English, Kannada). Do **not** use terse AI-shorthand, telegraphic fragments, clipped "done/fixed" stubs, heavy abbreviation, or awkward hyphenated code-mix (for example, write "जिन्हें ज़्यादा डायबिटीज है", never "उच्च-diabetic"). The grammar standard for talking to Sir is the same as for the app's content. The test is always Sir's clarity and dignity; read each message once, as he would, before sending it. The detailed standard is in `memory/LANGUAGE-PERFECTION-PROTOCOL.md` (8-point rubric) and `memory/hindi-medical-writing-style.md` (§0.B natural code-mix).

## The non-negotiable app invariants
- **Rule 4 — single-axis clinical framework.** Only excess refined carbohydrate and sugar drive disease; ghee, butter, eggs, coconut oil, paneer, and A2 milk are therapeutic. User-facing text must contain zero of: Mediterranean, PREDIMED, omega-3-as-benefit, anti-inflammatory diet, low-fat / limit-ghee, keto / paleo / carnivore / atkins as advice, and zero tofu / soy / soya / edamame / sprouts as promoted foods.
- **Rule 12 — four-language lockstep.** Any change to user-facing text must be made in all four languages together (English, Hindi, Telugu, Kannada), with true content parity, in the same edit.
- **Light v1 — zero AI, zero API, zero cloud at runtime.** The only permitted external runtime call is the OpenFoodFacts barcode lookup. Audio and HTML are generated at build time (Edge TTS) and shipped as static files; never introduce a runtime API or AI dependency.
- **Patient safety is sacred.** Preserve every medication-continuity warning, renal/CKD guard, and drug-interaction caution. Never let the app claim a personalised or lab-driven modification it does not actually perform (false confidence is the worst class of bug).

## Verify before you claim "done" (Rule 1 / Rule 2)
TypeScript compiling is not proof the app works. After any change, run `npx tsc --noEmit`, `npm run build`, and `npm test`, and confirm the real output. For user-facing changes, verify the rendered result (live DOM or screenshot). Re-render HTML (`npm run render:hi` / `render:te` / `render:kn`) and regenerate audio only after the text is locked.

## Honesty (Rule 10 / Rule 17)
Report honest fractions, never inflated scores. Clearly separate what you verified from what still needs Sir's review. If a source or tool blocks something, say so plainly rather than fabricating a result.
