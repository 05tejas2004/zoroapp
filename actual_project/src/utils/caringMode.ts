// utils/caringMode.ts
// R99-δ (2026-05-29) — "Caring Mode" safe hand-off for pregnant / lactating patients.
//
// Sir's directive (verbatim intent): pregnancy & breastfeeding are the HIGHEST
// medico-legal exposure and the MOST vulnerable population. The app must DETECT
// them (via patientGuard's existing multilingual detectors) but must NOT
// auto-generate a diet or 30-day reversal protocol. Instead it shows a soft, warm
// note inviting an in-person consultation with Dr. Srinivas, and keeps education /
// lessons read-only. After a DIRECT (in-person) consult, Dr. Srinivas unlocks the
// supervised program on the patient's own device by entering a clearance PIN that
// only he knows — the patient can never self-clear by tapping around.
//
// ── SECURITY HONESTY (Operating Rule 10) ───────────────────────────────────────
// The clearance PIN lives in the client bundle (CLINIC_CONFIG.clinicianClearancePin
// / VITE_CLINIC_CLEARANCE_PIN). It is NOT cryptographic protection against someone
// who reads the JavaScript bundle. Its purpose is to prevent ACCIDENTAL or casual
// self-clearance by the patient/family during normal use — which is exactly the
// clinical-safety goal. Treat it as a physical "doctor turns the key" gesture, not
// as a secret. Do NOT store anything sensitive behind it.
//
// ── FAIL-SAFE (Operating Rule 5) ───────────────────────────────────────────────
// Every localStorage access is wrapped in try/catch. If storage is unavailable
// (private mode / SSR) the device reads as NOT cleared → the patient stays in the
// safe-handoff state. We never fail "open" into auto-generating a plan.

import { CLINIC_CONFIG } from '../data/clinicConfig';

/**
 * localStorage key. Presence of a (truthy) value means a clinician has cleared
 * THIS device for the supervised program. The value stored is the ISO timestamp
 * of when clearance was granted (useful for audit / future re-lock-after-N-days).
 * Underscore namespace matches the app's other `zoro_*` keys.
 */
export const CARING_MODE_CLEARED_KEY = 'zoro_caring_mode_cleared';

/** True iff Dr. Srinivas has cleared this device for the supervised program. */
export function isCaringModeCleared(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return Boolean(localStorage.getItem(CARING_MODE_CLEARED_KEY));
  } catch {
    // Private mode / SSR / disabled storage → fail SAFE (stays in safe-handoff).
    return false;
  }
}

/** Records clearance (stores the ISO timestamp so we know WHEN it was granted). */
export function setCaringModeCleared(): void {
  try {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CARING_MODE_CLEARED_KEY, new Date().toISOString());
  } catch {
    // If storage write fails, clearance is simply not persisted → the patient
    // stays in the safe-handoff state on next read. Fail safe, never fail open.
  }
}

/** Reverts to the safe-handoff state (e.g. after delivery / weaning, or to re-lock). */
export function clearCaringModeClearance(): void {
  try {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(CARING_MODE_CLEARED_KEY);
  } catch {
    /* no-op */
  }
}

/** ISO timestamp of when clearance was granted, or null if never cleared. */
export function getCaringModeClearedAt(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(CARING_MODE_CLEARED_KEY);
  } catch {
    return null;
  }
}

/**
 * Verifies the clinician clearance PIN against CLINIC_CONFIG.clinicianClearancePin.
 *
 * - Trims both sides before comparing (tolerates trailing space from soft keyboards).
 * - Empty / whitespace-only input never matches.
 * - If NO PIN is configured (empty string) this returns false — fail SAFE: the
 *   device cannot be cleared without a real, deliberately-configured PIN.
 */
export function verifyClinicianPin(input: string): boolean {
  const expected = String(CLINIC_CONFIG.clinicianClearancePin ?? '').trim();
  const got = String(input ?? '').trim();
  if (!expected) return false; // no PIN configured → cannot clear (fail safe)
  if (!got) return false;
  return got === expected;
}
