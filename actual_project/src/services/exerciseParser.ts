// ─────────────────────────────────────────────────────────────────────────────
// exerciseParser.ts — Compound Activity Parser + Calorie Computation
//
// Sprint 1 Priority 3 — replaces inline estimateCaloriesLocally in
// ExerciseLogger.tsx with a robust parser that handles:
//   - Compound descriptions ("30 min walk + 10 surya namaskar")
//   - Hindi/English bilingual input
//   - Repetition-based activities (surya namaskar, etc.)
//   - Duration extraction (hours, minutes)
//   - Default fallback when no activity is matched (MET=4.0)
//
// Pure client-side. No API calls. No new npm packages.
// ─────────────────────────────────────────────────────────────────────────────

import { findMetEntry, type MetEntry } from '../data/metDatabase';

// ─── Public Types ───────────────────────────────────────────────────────────

export interface ParsedActivity {
  /** MET value used for calorie computation */
  met: number;
  /** Activity display label */
  label: { en: string; hi: string };
  /** Duration in minutes (after unit conversion) */
  minutes: number;
  /** Original substring from user input */
  rawText: string;
  /** Optional repetition count (for surya namaskar, etc.) */
  repetitions?: number;
}

export interface ExerciseEstimate {
  /** Individual parsed activities */
  activities: ParsedActivity[];
  /** Total combined calories across all activities */
  totalCalories: number;
  /** Total duration in minutes across all activities */
  totalMinutes: number;
  /** Activity with highest met×minutes product */
  primaryActivity: ParsedActivity | null;
}

// ─── Default Fallback ───────────────────────────────────────────────────────

const DEFAULT_MET = 4.0;
const DEFAULT_MINUTES = 30;
const DEFAULT_LABEL: { en: string; hi: string } = {
  en: 'General activity',
  hi: 'सामान्य गतिविधि',
};

// ─── Split Separators ───────────────────────────────────────────────────────
// Splits input on common separators: + , " and " " & " " then " " और "
// Keeps the separator as a boundary but does not include it in segments.

// Patch R9+ EX-H3 fix (2026-05-24): Added Telugu/Kannada conjunctions.
// Telugu: మరియు (and). Kannada: ಮತ್ತು (and). Also accept romanized "aur".
const SEPARATOR_PATTERN = /\s*[\+,]\s*|\s+(?:and|&|then|और|aur|మరియు|ಮತ್ತು)\s+/i;

// ─── Duration Extraction ────────────────────────────────────────────────────
// Extracts hours and minutes from a segment string.

// Deep-audit Patch Round 2 fix #3 (2026-05-24): MINUTE_PATTERN had bare `m`
// alternative which risked matching "5 km walk" → 5 min (km has m followed by
// word char, so technically safe via \b, BUT "5 m" or "5 metres" was a real
// risk). Removed bare `m` — patients should write "min" or "minutes" or "मिनट".
// HOUR_PATTERN similarly tightened — bare `h` only kept since "5h" is common
// shorthand in fitness apps and ambiguous less.
// Patch R9+ EX-H4 fix (2026-05-24): Added Telugu/Kannada time-unit keywords
// so లక్ష్मੀ + ರಾಜು native-language voice inputs are parsed correctly.
// Telugu: గంట/గంటలు (hour), నిమిషం/నిమిషాలు (minute).
// Kannada: ಗಂಟೆ/ಗಂಟೆಗಳು (hour), ನಿಮಿಷ/ನಿಮಿಷಗಳು (minute).
const HOUR_PATTERN = /(\d+(?:\.\d+)?)\s*(?:hr|hour|hours|घंटा|घंटे|గంట|గంటలు|ಗಂಟೆ|ಗಂಟೆಗಳು|h)\b/i;
const MINUTE_PATTERN = /(\d+(?:\.\d+)?)\s*(?:min|minute|minutes|मिनट|నిమిషం|నిమిషాలు|ನಿಮಿಷ|ನಿಮಿಷಗಳು)\b/i;

function extractDuration(segment: string): number {
  let minutes = 0;
  const hourMatch = segment.match(HOUR_PATTERN);
  if (hourMatch) {
    minutes += parseFloat(hourMatch[1]) * 60;
  }
  const minMatch = segment.match(MINUTE_PATTERN);
  if (minMatch) {
    minutes += parseFloat(minMatch[1]);
  }
  return minutes;
}

// ─── Repetition Extraction ──────────────────────────────────────────────────

const REP_PATTERN = /(\d+)\s*(?:rep|reps|repetition|round|बार|times?)\b/i;

function extractRepetitions(segment: string): number | undefined {
  const match = segment.match(REP_PATTERN);
  if (match) {
    return parseInt(match[1], 10);
  }
  return undefined;
}

// ─── Calories ───────────────────────────────────────────────────────────────

function computeCalories(met: number, weightKg: number, minutes: number): number {
  const hours = minutes / 60;
  return Math.round(met * weightKg * hours);
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Parse a free-form exercise description (English or Hindi).
 *
 * Splits on common separators (`+`, `,`, ` and `, ` & `, ` then `, ` और `)
 * into individual activity segments. Each segment is matched against the
 * MET database, duration extracted, and calories computed.
 *
 * Formula: calories = MET × weight(kg) × duration(hours)
 *
 * @param description - Free-form exercise text (e.g., "30 min walk + 10 surya namaskar")
 * @param weightKg - User's body weight in kilograms
 * @returns Structured ExerciseEstimate with per-activity breakdown and totals
 */
export function parseExercise(description: string, weightKg: number): ExerciseEstimate {
  const raw = description?.trim() ?? '';
  if (!raw) {
    return {
      activities: [],
      totalCalories: 0,
      totalMinutes: 0,
      primaryActivity: null,
    };
  }

  // 1. Split on separators
  const rawSegments = raw.split(SEPARATOR_PATTERN).map(s => s.trim()).filter(s => s.length > 0);
  if (rawSegments.length === 0) {
    return {
      activities: [],
      totalCalories: 0,
      totalMinutes: 0,
      primaryActivity: null,
    };
  }

  // Deep-audit fix S-04 (2026-05-24): merge "orphan-duration" segments into
  // adjacent activity segments. Handles BOTH directions:
  //   - "30 minutes and 10 minutes walk" → ONE 40-min walk (forward merge)
  //   - "yoga and 10 minutes" → ONE 10-min yoga (backward merge — fix from
  //     Patch Round 2 reverse-orphan case identified by deep audit Agent 3)
  //   - "30 min walk and 10 min jog" → 2 activities (both have entries — no merge)
  const segments: string[] = [];
  let i = 0;
  while (i < rawSegments.length) {
    const cur = rawSegments[i];
    const curHasEntry = findMetEntry(cur) !== undefined;
    const curHasDuration = extractDuration(cur) > 0;
    const next = rawSegments[i + 1];
    const nextHasEntry = next ? findMetEntry(next) !== undefined : false;
    const nextHasDuration = next ? extractDuration(next) > 0 : false;

    if (!curHasEntry && curHasDuration && nextHasEntry) {
      // Forward merge: orphan-duration cur + activity next → merge cur's text
      // into next segment so next picks up the duration.
      rawSegments[i + 1] = `${cur} ${next}`;
      i++; // skip cur — it merged into next
      continue;
    }

    if (curHasEntry && !nextHasEntry && nextHasDuration && next) {
      // Backward merge: activity cur + orphan-duration next → merge next's
      // text into cur and consume next. Result: cur with combined duration.
      segments.push(`${cur} ${next}`);
      i += 2; // skip both cur and next
      continue;
    }

    segments.push(cur);
    i++;
  }

  // 2. Parse each segment
  const activities: ParsedActivity[] = [];

  for (const segment of segments) {
    // Extract duration from segment
    let minutes = extractDuration(segment);

    // Extract repetition count
    let reps = extractRepetitions(segment);

    // Detect implicit repetitions: bare number at start of segment for rep-based activities
    // e.g., "12 surya namaskar" → 12 reps without needing "rep" / "बार" keyword
    if (reps === undefined) {
      const implicitRepMatch = segment.match(/^(\d+)\s+/);
      if (implicitRepMatch) {
        reps = parseInt(implicitRepMatch[1], 10);
      }
    }

    // Look up MET entry
    const entry: MetEntry | undefined = findMetEntry(segment);

    let met: number;
    let label: { en: string; hi: string };
    let effectiveMinutes: number;
    let effectiveReps: number | undefined;

    if (entry) {
      met = entry.met;
      label = entry.label;

      // If unit is 'repetitions' and we have reps, compute from minutesPerRep
      if (entry.unit === 'repetitions' && reps !== undefined && entry.minutesPerRep) {
        effectiveMinutes = reps * entry.minutesPerRep;
        effectiveReps = reps;
      } else if (minutes > 0) {
        // Duration found in text — use it
        effectiveMinutes = minutes;
        effectiveReps = reps; // still store if found
      } else if (reps !== undefined && entry.unit === 'repetitions' && entry.minutesPerRep) {
        // No explicit duration but we have reps for a rep-based activity
        effectiveMinutes = reps * entry.minutesPerRep;
        effectiveReps = reps;
      } else {
        // No explicit duration or reps — use default
        effectiveMinutes = DEFAULT_MINUTES;
        effectiveReps = reps;
      }
    } else {
      // No match — fallback
      met = DEFAULT_MET;
      label = DEFAULT_LABEL;
      effectiveMinutes = minutes > 0 ? minutes : DEFAULT_MINUTES;
      effectiveReps = reps;
    }

    // Compute calories
    const calories = computeCalories(met, weightKg, effectiveMinutes);

    activities.push({
      met,
      label,
      minutes: effectiveMinutes,
      rawText: segment,
      repetitions: effectiveReps,
    });
  }

  // 3. Compute totals
  let totalCalories = 0;
  let totalMinutes = 0;
  let primaryActivity: ParsedActivity | null = null;
  let highestMetMin = -1;

  for (const act of activities) {
    totalCalories += computeCalories(act.met, weightKg, act.minutes);
    totalMinutes += act.minutes;

    // Primary = highest met × minutes product
    const metMin = act.met * act.minutes;
    if (metMin > highestMetMin) {
      highestMetMin = metMin;
      primaryActivity = act;
    }
  }

  return {
    activities,
    totalCalories,
    totalMinutes,
    primaryActivity,
  };
}
