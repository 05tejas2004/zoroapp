// ─────────────────────────────────────────────────────────────────────────────
// reflectionAnswersStorage.ts — Persist patient's 15-question reflection
// answers to localStorage.
//
// Sir's directive (2026-05-16 PDF "15 Reflective Onboarding Questions"):
//   • 15 introspective questions become the new onboarding soul
//   • Q1-Q10 mandatory · Q11-Q14 optional (skippable) · Q15 commitment
//   • Answers feed the deterministic services/reflectionInsights.ts engine
//     to produce Day-1 personalised suggestions (no AI · no API)
//
// Each answer is one of: 'affirmative' | 'partial' | 'negative'
// (see types/patientProfile.ts → ReflectionAnswer).
// ─────────────────────────────────────────────────────────────────────────────

import type { ReflectionAnswers } from '../types/patientProfile';
import { emptyReflectionAnswers } from '../types/patientProfile';

const STORAGE_KEY = 'zoro:reflectionAnswers';

// ─── Read/Write primitives ──────────────────────────────────────────────────

/**
 * Load the patient's stored reflection answers from localStorage.
 * Returns an empty object (no answers) on first run or read failure.
 */
export function loadReflectionAnswers(): ReflectionAnswers {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyReflectionAnswers();
    const parsed = JSON.parse(raw);
    // Defensive: ensure it's an object, not an array or primitive
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as ReflectionAnswers;
    }
    return emptyReflectionAnswers();
  } catch {
    return emptyReflectionAnswers();
  }
}

/**
 * Persist the full reflection-answers object.
 * Silently no-ops on write failure (quota exceeded, private-mode browser, etc.).
 */
export function saveReflectionAnswers(answers: ReflectionAnswers): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  } catch {
    /* localStorage unavailable — degrade gracefully */
  }
}

/**
 * Clear all reflection answers — used by ProfileModal reset + multi-patient
 * switch. Will NOT throw on private-mode browsers.
 */
export function clearReflectionAnswers(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

// ─── Convenience helpers ────────────────────────────────────────────────────

/**
 * Mark the reflection step as completed and stamp completedAt.
 * Idempotent — calling multiple times preserves the first completion time.
 */
export function markReflectionComplete(answers: ReflectionAnswers, skippedWisdom = false): ReflectionAnswers {
  const next: ReflectionAnswers = {
    ...answers,
    skippedWisdomBlock: skippedWisdom,
    completedAt: answers.completedAt || new Date().toISOString(),
  };
  saveReflectionAnswers(next);
  return next;
}

/**
 * Has the patient completed the reflection (at least Q1-Q10 mandatory)?
 * Used to decide whether to surface insights on the Dashboard.
 */
export function hasCompletedReflection(answers?: ReflectionAnswers): boolean {
  const a = answers ?? loadReflectionAnswers();
  if (a.completedAt) return true;
  // Fallback heuristic: all mandatory Q1-Q10 answered
  const mandatory = [
    a.q1_confusion, a.q2_body_signals, a.q3_tiredness, a.q4_hunger_after_eating,
    a.q5_cravings, a.q6_sleep_belief, a.q7_home_food_paradox, a.q8_stress_impact,
    a.q9_energy_stability, a.q10_lifestyle_desire,
  ];
  return mandatory.every((v) => v !== undefined);
}

/**
 * Count how many of the 15 questions have been answered.
 * Used by the onboarding progress bar and the post-onboarding insights panel.
 */
export function countAnswered(answers?: ReflectionAnswers): { total: number; mandatory: number; wisdom: number } {
  const a = answers ?? loadReflectionAnswers();
  const all = [
    a.q1_confusion, a.q2_body_signals, a.q3_tiredness, a.q4_hunger_after_eating, a.q5_cravings,
    a.q6_sleep_belief, a.q7_home_food_paradox, a.q8_stress_impact, a.q9_energy_stability, a.q10_lifestyle_desire,
    a.q11_traditional_wisdom, a.q12_screen_impact, a.q13_family_lifestyle, a.q14_anti_fear, a.q15_ready,
  ];
  const mandatory = all.slice(0, 10).filter((v) => v !== undefined).length;
  const wisdom = all.slice(10, 14).filter((v) => v !== undefined).length;
  const total = all.filter((v) => v !== undefined).length;
  return { total, mandatory, wisdom };
}
