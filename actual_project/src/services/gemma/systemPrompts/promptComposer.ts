import { DIET_MITRA_SYSTEM, FEW_SHOT_BY_LANG } from './dietMitraPrompt';

// ─────────────────────────────────────────────────────────────────────────────
// promptComposer — assembles the FULL Gemma 3 native multi-turn prompt for
// each Diet-Mitra inference.
//
// Layers stacked into the first user turn (Gemma 3 has no system role):
//   1. DIET_MITRA_SYSTEM         — 15-line locked clinical constraints
//   2. PATIENT CONTEXT block     — programmatically built from PatientContext
//   3. LESSON GROUNDING block    — optional, top-K snippets from Sir's 74 lessons
//   4. LANGUAGE LOCK reminder    — bound by the patient's UI lang
//   5. FEW_SHOT_EXAMPLES         — 10 multilingual Q&A in Sir's voice
//
// Then prior conversation turns are emitted in alternating
//   <start_of_turn>user…<end_of_turn>
//   <start_of_turn>model…<end_of_turn>
// pairs. The current user message is appended as the final user turn, then an
// OPEN <start_of_turn>model header tells Gemma where to begin generating.
//
// All execution stays on-device — composer is pure string concatenation.
// ─────────────────────────────────────────────────────────────────────────────

// ── PATIENT CONTEXT TYPES ──────────────────────────────────────────────────

/**
 * One biomarker measurement. `weeksAgo` lets the prompt anchor age of data
 * — Gemma reasons differently about "HbA1c 7.2 (2 weeks ago)" vs "(6 months ago)".
 */
export interface PatientBiomarker {
  value: number | string;
  unit?: string;
  weeksAgo?: number;
}

export interface PatientContext {
  name?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';

  /** Active clinical conditions — T2D, HTN, MASLD, PCOS, CKD3, hypothyroid, etc. */
  conditions?: string[];

  /** Goal of the protocol — reverse diabetes, reverse fatty liver, PCOS, etc. */
  goal?: string;

  /** Latest values for the labs Gemma reasons about most. */
  biomarkers?: {
    hba1c?: PatientBiomarker;
    fbs?: PatientBiomarker;
    ppbs?: PatientBiomarker;
    alt?: PatientBiomarker;
    ast?: PatientBiomarker;
    egfr?: PatientBiomarker;
    creatinine?: PatientBiomarker;
    tsh?: PatientBiomarker;
    ldl?: PatientBiomarker;
    hdl?: PatientBiomarker;
    triglycerides?: PatientBiomarker;
    bpSystolic?: PatientBiomarker;
    bpDiastolic?: PatientBiomarker;
  };

  /** Free-text list — metformin 500mg BD, telmisartan 40mg OD, etc. */
  medications?: string[];

  /** Where the patient is in Sir's 90-day Heal-From-The-Root protocol. */
  dietPhase?: {
    day: number;
    totalDays: number;
    phaseName: string; // "Refined carb elimination" / "Ghee therapeutic loading" / etc.
  };

  /** Last week / month summary — "skipped morning shake 3/7 days last week". */
  recentAdherence?: string;

  /** Family pattern — informs counseling tone. */
  familyHistory?: string[];

  /** Diet type chosen — heal_from_root / vegetarian / eggetarian / etc. */
  dietType?: string;

  /** Allergies — informs substitution guidance. */
  allergies?: string;

  /** Free-text "other conditions" stored in UserData. */
  otherConditions?: string;
}

// ── INPUT TO THE COMPOSER ──────────────────────────────────────────────────

export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
}

// Phase 1 chat scope (Sir lock 2026-06-11): only EN / HI / TE supported. All
// other languages — including KN which still appears in Rule 12 LESSONS lockstep
// — are routed to ChatComingSoon BEFORE this composer is ever called.
export type ChatLanguage = 'en' | 'hi' | 'te';

export interface PromptCompositionInput {
  patient: PatientContext;
  language: ChatLanguage;
  conversationHistory: ConversationTurn[];

  /**
   * Optional top-K excerpts from Sir's lessons surfaced by an on-device
   * retriever (Phase 1.5 — keyword/TF-IDF). When empty, the layer is skipped.
   */
  groundingSnippets?: string[];

  currentUserMessage: string;
}

// ── GEMMA 3 TURN TOKENS ────────────────────────────────────────────────────

const TURN_START_USER = '<start_of_turn>user';
const TURN_START_MODEL = '<start_of_turn>model';
const TURN_END = '<end_of_turn>';

// ── BLOCK FORMATTERS ───────────────────────────────────────────────────────

function bmark(b: PatientBiomarker | undefined, label: string): string | null {
  if (!b || b.value === undefined || b.value === '' || b.value === null) return null;
  const unit = b.unit ? ` ${b.unit}` : '';
  const age = typeof b.weeksAgo === 'number' ? ` (${b.weeksAgo}w ago)` : '';
  return `${label} ${b.value}${unit}${age}`;
}

function formatPatientBlock(p: PatientContext): string {
  if (!p) return '';
  const lines: string[] = [];

  // Identity
  const identity: string[] = [];
  if (p.name) identity.push(p.name);
  if (p.age) identity.push(`${p.age}y`);
  if (p.gender) identity.push(p.gender);
  if (identity.length) lines.push(`- Patient: ${identity.join(', ')}`);

  // Goal
  if (p.goal) lines.push(`- Protocol goal: ${p.goal}`);

  // Conditions (active + free-text)
  const conds: string[] = [];
  if (p.conditions?.length) conds.push(...p.conditions);
  if (p.otherConditions) conds.push(p.otherConditions);
  if (conds.length) lines.push(`- Active conditions: ${conds.join(', ')}`);

  // Biomarkers
  const bio = p.biomarkers ?? {};
  const bioLine = [
    bmark(bio.hba1c, 'HbA1c'),
    bmark(bio.fbs, 'FBS'),
    bmark(bio.ppbs, 'PPBS'),
    bmark(bio.alt, 'ALT'),
    bmark(bio.ast, 'AST'),
    bmark(bio.egfr, 'eGFR'),
    bmark(bio.creatinine, 'Creatinine'),
    bmark(bio.tsh, 'TSH'),
    bmark(bio.ldl, 'LDL'),
    bmark(bio.hdl, 'HDL'),
    bmark(bio.triglycerides, 'TG'),
    bmark(bio.bpSystolic, 'BPsys'),
    bmark(bio.bpDiastolic, 'BPdia'),
  ].filter(Boolean).join('; ');
  if (bioLine) lines.push(`- Biomarkers: ${bioLine}`);

  // Medications
  if (p.medications?.length) lines.push(`- Medications: ${p.medications.join(', ')}`);

  // Diet phase
  if (p.dietPhase) {
    const dp = p.dietPhase;
    lines.push(`- Diet phase: Day ${dp.day}/${dp.totalDays} — ${dp.phaseName}`);
  }

  // Diet type / allergies / adherence / family
  if (p.dietType) lines.push(`- Diet type: ${p.dietType}`);
  if (p.allergies) lines.push(`- Allergies: ${p.allergies}`);
  if (p.recentAdherence) lines.push(`- Recent adherence: ${p.recentAdherence}`);
  if (p.familyHistory?.length) lines.push(`- Family history: ${p.familyHistory.join(', ')}`);

  if (lines.length === 0) return '';
  return 'PATIENT CONTEXT (use these specifics in your reply when relevant):\n' + lines.join('\n');
}

function formatGroundingBlock(snippets: string[] | undefined): string {
  if (!snippets || snippets.length === 0) return '';
  const numbered = snippets.map((s, i) => `[Lesson excerpt ${i + 1}] ${s.trim()}`);
  return 'RELEVANT LESSONS FROM DR. SRINIVAS (cite where useful, do not invent):\n' + numbered.join('\n\n');
}

function languageName(lang: ChatLanguage): string {
  switch (lang) {
    case 'hi': return 'Hindi (Devanagari script)';
    case 'te': return 'Telugu (Telugu script)';
    case 'en':
    default:   return 'English (Latin script)';
  }
}

function languageAnchor(lang: ChatLanguage): string {
  switch (lang) {
    case 'hi': return 'Reply in Hindi (Devanagari). Match the example cadence above.';
    case 'te': return 'Reply in Telugu (తెలుగు script). Match the example cadence above.';
    case 'en':
    default:   return 'Reply in English. Match the example cadence above.';
  }
}

/**
 * Show ONLY the patient-language few-shot bundle. Gemma 3 1B's attention
 * budget is tight; showing cross-script bundles confuses the script-lock.
 * Each per-language bundle is dense enough (3 examples) to teach Sir's
 * prescriptive style and keeps every sentence Gemma sees in the script it
 * should reply in.
 */
function fewShotForLanguage(lang: ChatLanguage): string {
  return FEW_SHOT_BY_LANG[lang];
}

// ── HEADER ASSEMBLER ───────────────────────────────────────────────────────

function buildHeader(input: PromptCompositionInput): string {
  return [
    DIET_MITRA_SYSTEM,
    formatPatientBlock(input.patient),
    formatGroundingBlock(input.groundingSnippets),
    `EXAMPLES OF DR. SRINIVAS'S RESPONSE STYLE (match exactly — prescriptive, specific portions, no validation):`,
    fewShotForLanguage(input.language),
    // Terse script lock sits as the LAST line before the conversation turns
    // so it is closest to where Gemma generates — recency bias works for us.
    languageAnchor(input.language),
  ].filter(Boolean).join('\n\n');
}

// ── PUBLIC API ─────────────────────────────────────────────────────────────

/**
 * Compose the full Gemma 3 native multi-turn prompt. Caller passes the result
 * directly to `inferStreamRaw` — no further wrapping by GemmaService.
 *
 * Conversation history is capped to the last 6 turns to stay inside Gemma 3
 * 1B's 4096-token budget. Each turn averages ~50-150 tokens; header is ~1800.
 */
export function composeGemma3Prompt(input: PromptCompositionInput): string {
  const header = buildHeader(input);
  const lastSix = input.conversationHistory.slice(-6);

  const parts: string[] = [];
  let isFirstUserTurn = true;

  // Replay prior turns (alternating user/assistant).
  for (const turn of lastSix) {
    if (turn.role === 'user') {
      const userContent = isFirstUserTurn
        ? `${header}\n\nPatient question: ${turn.text}`
        : turn.text;
      parts.push(`${TURN_START_USER}\n${userContent}\n${TURN_END}`);
      isFirstUserTurn = false;
    } else {
      parts.push(`${TURN_START_MODEL}\n${turn.text}\n${TURN_END}`);
    }
  }

  // Current user message — either continuing history or fresh turn.
  const currentContent = isFirstUserTurn
    ? `${header}\n\nPatient question: ${input.currentUserMessage}`
    : input.currentUserMessage;
  parts.push(`${TURN_START_USER}\n${currentContent}\n${TURN_END}`);

  // Open model turn — Gemma fills this in.
  parts.push(`${TURN_START_MODEL}\n`);

  return parts.join('\n');
}

// Re-export for callers that want to inspect the header alone (debugging).
export { buildHeader as __debugBuildHeader };
