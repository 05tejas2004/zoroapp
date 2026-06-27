// ─────────────────────────────────────────────────────────────────────────────
// caringMode.test.ts — Unit tests for R99-δ "Caring Mode" clearance helpers.
//
// Covers the localStorage-backed clearance flag (read / set / clear / timestamp)
// and the clinician PIN verification. The PIN expectation is read from
// CLINIC_CONFIG so this test stays drift-proof if Sir changes the configured PIN.
//
// Operating Rule 5 (patient safety is sacred): these helpers decide whether a
// pregnant / breastfeeding patient's device is unlocked for the supervised
// program. Failing SAFE (never auto-clearing, never matching an empty PIN) is the
// whole point, so the default-not-cleared and empty-input paths are tested
// explicitly.
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, expect, beforeEach, beforeAll, vi } from 'vitest';
import {
  CARING_MODE_CLEARED_KEY,
  isCaringModeCleared,
  setCaringModeCleared,
  clearCaringModeClearance,
  getCaringModeClearedAt,
  verifyClinicianPin,
} from './caringMode';
import { CLINIC_CONFIG } from '../data/clinicConfig';

// Minimal localStorage mock — note removeItem (clearCaringModeClearance needs it).
const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

beforeAll(() => {
  // caringMode.ts gates every access behind `typeof window !== 'undefined'`
  // (SSR safety). The default vitest environment is 'node' (no window), so stub a
  // minimal window plus the bare localStorage the helpers reference.
  vi.stubGlobal('localStorage', mockLocalStorage);
  vi.stubGlobal('window', { localStorage: mockLocalStorage });
});

beforeEach(() => {
  mockLocalStorage.clear();
});

describe('Caring Mode clearance flag', () => {
  it('is NOT cleared by default — fail safe (stays in the safe hand-off)', () => {
    expect(isCaringModeCleared()).toBe(false);
    expect(getCaringModeClearedAt()).toBeNull();
  });

  it('setCaringModeCleared() marks the device cleared and stores an ISO timestamp', () => {
    setCaringModeCleared();
    expect(isCaringModeCleared()).toBe(true);
    const at = getCaringModeClearedAt();
    expect(at).not.toBeNull();
    // Stored value must be a valid ISO timestamp (round-trips through Date).
    expect(Number.isNaN(Date.parse(at as string))).toBe(false);
  });

  it('clearCaringModeClearance() reverts to the safe hand-off state', () => {
    setCaringModeCleared();
    expect(isCaringModeCleared()).toBe(true);
    clearCaringModeClearance();
    expect(isCaringModeCleared()).toBe(false);
    expect(getCaringModeClearedAt()).toBeNull();
  });

  it('persists under the documented localStorage key', () => {
    setCaringModeCleared();
    expect(mockLocalStorage.getItem(CARING_MODE_CLEARED_KEY)).not.toBeNull();
  });
});

describe('verifyClinicianPin', () => {
  // Read the expectation from the single source so the test never drifts from the
  // configured PIN (default '2470', or whatever VITE_CLINIC_CLEARANCE_PIN sets).
  const correctPin = String(CLINIC_CONFIG.clinicianClearancePin ?? '').trim();

  it('sanity: a non-empty PIN is configured (default placeholder or env override)', () => {
    // If this ever fails, the app shipped with NO clearance PIN — which fails SAFE
    // (no device can be cleared) but is almost certainly a misconfiguration.
    expect(correctPin.length).toBeGreaterThan(0);
  });

  it('accepts the configured clinician PIN', () => {
    expect(verifyClinicianPin(correctPin)).toBe(true);
  });

  it('tolerates surrounding whitespace from soft keyboards', () => {
    expect(verifyClinicianPin(`  ${correctPin}  `)).toBe(true);
  });

  it('rejects an incorrect PIN', () => {
    // Both candidates differ from the configured PIN by length/content, so they can
    // never accidentally equal it regardless of what Sir configures.
    expect(verifyClinicianPin(`${correctPin}9`)).toBe(false);
    expect(verifyClinicianPin(`wrong-${correctPin}`)).toBe(false);
  });

  it('rejects empty / whitespace-only input — patient cannot self-clear by tapping', () => {
    expect(verifyClinicianPin('')).toBe(false);
    expect(verifyClinicianPin('   ')).toBe(false);
    expect(verifyClinicianPin(null as unknown as string)).toBe(false);
    expect(verifyClinicianPin(undefined as unknown as string)).toBe(false);
  });
});
