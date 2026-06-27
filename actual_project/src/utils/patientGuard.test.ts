// ─────────────────────────────────────────────────────────────────────────────
// patientGuard.test.ts — Unit tests for Patient Archetype Safety Guard.
// Covers all guard blocks, override paths, edge cases, and multilingual.
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, expect, beforeEach, beforeAll, vi } from 'vitest';
import { evaluatePatientGuard } from './patientGuard';
// R99-δ: import the clearance key from the single source so these tests stay
// drift-proof if the key string ever changes.
import { CARING_MODE_CLEARED_KEY } from './caringMode';
import type { UserData, HealthMetric } from '../types';

// Helper: create a mock UserData with defaults
function makeUser(overrides: Partial<UserData> = {}): UserData {
  return {
    name: 'Test Patient',
    age: 35,
    weight: 70,
    height: 170,
    gender: 'male',
    conditions: '',
    otherConditions: '',
    medications: '',
    allergies: '',
    dietType: 'veg',
    ...overrides,
  } as UserData;
}

// Helper: create mock HealthMetric (R69 fix — added id field required by interface)
let _mockMetricId = 0;
function makeHealthMetric(type: string, value: string): HealthMetric {
  return { id: `test-metric-${++_mockMetricId}`, type, value, date: '2026-05-21', unit: '' } as HealthMetric;
}

// Mock localStorage for tests that need it
const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    clear: () => { store = {}; },
  };
})();

beforeAll(() => {
  // Patch global for localStorage tests
  vi.stubGlobal('localStorage', mockLocalStorage);
  // R99-δ: caringMode.ts (called by the CARING_MODE guard block) gates every
  // storage access behind `typeof window !== 'undefined'` (SSR safety). The default
  // vitest environment is 'node' (no window), which would make isCaringModeCleared()
  // short-circuit to false and the clinician-cleared-path tests meaningless. Stub a
  // minimal window so the real browser code path is exercised. Side-effect audit
  // (Operating Rule 3): the only other window-guarded code reachable here is
  // readPatientLanguage(), which still returns 'en' when localStorage has no
  // 'zoro_language' key (cleared every beforeEach) — so no existing test changes.
  vi.stubGlobal('window', { localStorage: mockLocalStorage });
});

describe('evaluatePatientGuard', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  it('returns OK for a healthy adult', () => {
    const result = evaluatePatientGuard(makeUser());
    expect(result.canGenerate).toBe(true);
    expect(result.ruleId).toBe('OK');
  });

  it('returns OK for null/undefined userData', () => {
    expect(evaluatePatientGuard(null as unknown as UserData).canGenerate).toBe(true);
    expect(evaluatePatientGuard(undefined as unknown as UserData).canGenerate).toBe(true);
  });

  // ─── Pregnancy + Medication Guards ────────────────────────────────────

  describe('Pregnancy + Insulin guard', () => {
    it('blocks when pregnant + on insulin', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'insulin Lantus 20 units',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_INSULIN');
    });

    it('R99-δ: pregnancy alone now diverts to the Caring Mode safe hand-off (no auto-plan)', () => {
      // Before R99-δ this returned canGenerate:true (warning). Sir's directive
      // (2026-05-29): pregnant patients must NOT receive an auto-generated diet —
      // they get a warm soft hand-off until Dr. Srinivas clears the device in person.
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('CARING_MODE');
      expect(result.severity).toBe('info'); // soft note, never a red alarm
      expect(result.overrideAvailable).toBe(false); // cleared only via clinician PIN
    });
  });

  describe('Pregnancy + SGLT2 guard (R67)', () => {
    it('blocks pregnant + SGLT2', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'Forxiga 10mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_SGLT2');
    });

    it('does NOT block for SGLT2 alone (no pregnancy)', () => {
      const result = evaluatePatientGuard(makeUser({
        medications: 'Forxiga 10mg',
      }));
      // Should not block — pregnancy + SGLT2 combo is the danger
      expect(result.ruleId).toBe('OK');
    });
  });

  describe('Pregnancy + GLP-1 guard (R67)', () => {
    it('blocks pregnant + GLP-1', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'Ozempic 0.5mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_GLP1');
    });
  });

  describe('Pregnancy + MTX guard (R68)', () => {
    it('blocks pregnant + methotrexate', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'गर्भवती',
        medications: 'methotrexate 10mg weekly',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_MTX');
    });
  });

  describe('Pregnancy + Warfarin guard (R68)', () => {
    it('blocks pregnant + warfarin', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'warfarin 5mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_WARFARIN');
    });
  });

  describe('Pregnancy + Statin guard (R68)', () => {
    it('blocks pregnant + statin', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'atorvastatin 20mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_STATIN');
    });
  });

  describe('Pregnancy + ACE/ARB guard (R68)', () => {
    it('blocks pregnant + ACE inhibitor', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'ramipril 5mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_ACE_ARB');
    });

    it('blocks pregnant + ARB', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'telmisartan 40mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_ACE_ARB');
    });
  });

  describe('Pregnancy + Lithium guard (R68)', () => {
    it('blocks pregnant + lithium with overrideAvailable=true', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'lithium carbonate 300mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_LITHIUM');
      expect(result.overrideAvailable).toBe(true);
    });
  });

  // ─── R43: 4 NEW Pregnancy + Medication Archetypes ─────────────────────

  describe('Pregnancy + Beta-blocker guard (R43)', () => {
    it('blocks pregnant + beta-blocker', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'atenolol 50mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_BETA_BLOCKER');
    });

    it('detects metoprolol', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'metoprolol 25mg',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_BETA_BLOCKER');
    });

    it('detects Telugu beta-blocker', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'గర్భవతి',
        medications: 'అటెనోలోల్ 50mg',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_BETA_BLOCKER');
    });
  });

  describe('Pregnancy + NSAID guard (R43)', () => {
    it('blocks pregnant + NSAID', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'ibuprofen 400mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_NSAID');
    });

    it('detects diclofenac', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'diclofenac 50mg',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_NSAID');
    });

    it('detects Voveran Indian brand', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'Voveran 50mg',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_NSAID');
    });
  });

  describe('Pregnancy + Biologic guard (R43)', () => {
    it('blocks pregnant + biologic with overrideAvailable=true', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'Humira 40mg biweekly',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_BIOLOGIC');
      expect(result.overrideAvailable).toBe(true);
    });

    it('detects infliximab', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'infliximab 5mg/kg infusion',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_BIOLOGIC');
    });
  });

  describe('Pregnancy + unsafe antibiotic guard (R43)', () => {
    it('blocks pregnant + tetracycline antibiotic', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'doxycycline 100mg',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_ANTIBIOTIC');
    });

    it('detects ciprofloxacin', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'ciprofloxacin 500mg',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_ANTIBIOTIC');
    });

    it('detects gentamicin', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'gentamicin 80mg',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_ANTIBIOTIC');
    });

    it('does NOT flag penicillin (safe in pregnancy)', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'amoxicillin 500mg',
      }));
      // Should not be caught by antibiotic guard — penicillin is Category B
      expect(result.ruleId).not.toBe('PREGNANCY_WITH_ANTIBIOTIC');
    });
  });

  // ─── T1D + LADA Guards ───────────────────────────────────────────────

  describe('Type 1 Diabetes guard', () => {
    it('blocks Type 1 diabetes', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'type 1 diabetes',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('T1D_FASTING');
      expect(result.overrideAvailable).toBe(true);
    });

    it('blocks LADA (autoantibody detected)', () => {
      const result = evaluatePatientGuard(makeUser(), [
        makeHealthMetric('anti_gad', '15'),
      ]);
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('LADA_T1D');
    });

    it('does NOT block T2D', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'type 2 diabetes',
      }));
      expect(result.ruleId).toBe('OK');
    });
  });

  // ─── CKD Guards ──────────────────────────────────────────────────────

  describe('CKD Stage 4-5 guard', () => {
    it('R99-ε: CKD stage 4 now diverts to the Supervised Hold (was CKD_PROTEIN)', () => {
      // Before R99-ε this returned CKD_PROTEIN with overrideAvailable:true — a patient
      // could self-clear an advanced-CKD block via the generic override. Sir's directive:
      // failure-stage CKD is a clinician-PIN-only warm hold, never self-clearable.
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'CKD stage 4',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
      expect(result.overrideAvailable).toBe(false);
    });

    it('R99-ε: ESRD on dialysis diverts to the Supervised Hold', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'ESRD on dialysis',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
      expect(result.overrideAvailable).toBe(false);
    });
  });

  describe('CKD Stage 3 guard (warning)', () => {
    it('allows CKD stage 3 with protein modification', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'CKD stage 3',
      }));
      expect(result.canGenerate).toBe(true);
      expect(result.severity).toBe('warning');
    });
  });

  // ─── Pregnancy + Diabetes guard ──────────────────────────────────────

  describe('Pregnancy + Diabetes guard', () => {
    it('blocks pregnant + diabetic without insulin', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant, gestational diabetes',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREG_DIABETIC');
    });
  });

  // ─── Weight / Age Guards ─────────────────────────────────────────────

  describe('Severe underweight guard', () => {
    it('blocks severely underweight adult', () => {
      const result = evaluatePatientGuard(makeUser({
        age: '35',
        weight: '25',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PEDIATRIC_FASTING');
    });
  });

  describe('Pediatric age guard', () => {
    it('blocks children under 12', () => {
      const result = evaluatePatientGuard(makeUser({
        age: '10',
        weight: '35',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PEDIATRIC_FASTING');
    });


  });

  describe('Adolescent supervision guard (12-16)', () => {
    it('blocks adolescents with supervision warning', () => {
      const result = evaluatePatientGuard(makeUser({
        age: '14',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('ADOLESCENT_SUPERVISION');
      expect(result.overrideAvailable).toBe(true);
    });

    it('allows when override flag is set', () => {
      mockLocalStorage.setItem('zoro:guardOverride:ADOLESCENT_SUPERVISION', 'true');
      const result = evaluatePatientGuard(makeUser({
        age: '14',
      }));
      // With override, guard returns OK (early return)
      expect(result.ruleId).toBe('OK');
    });
  });

  // ─── Chemo + Transplant Guards ───────────────────────────────────────

  describe('Active chemotherapy guard', () => {
    it('R99-ε: chemo patients divert to the Supervised Hold (was CHEMO_RAW)', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'on chemotherapy',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
      expect(result.overrideAvailable).toBe(false);
    });
  });

  describe('Post-transplant guard', () => {
    it('R99-ε: transplant patients divert to the Supervised Hold (was TRANSPLANT_RAW)', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'kidney transplant on immunosuppressants',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
      expect(result.overrideAvailable).toBe(false);
    });
  });

  // ─── Eating Disorder Guard ───────────────────────────────────────────

  describe('Eating Disorder guard', () => {
    it('blocks patients with eating disorder history', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'anorexia history',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('EATING_DISORDER');
      expect(result.overrideAvailable).toBe(true);
    });
  });

  // ─── Lactation Guard (R99-δ Caring Mode) ─────────────────────────────

  describe('Lactation guard', () => {
    it('R99-δ: lactating now diverts to the Caring Mode safe hand-off (no auto-plan)', () => {
      // Before R99-δ this returned canGenerate:true (info, boosted plan). Sir's
      // directive: breastfeeding patients also get the warm soft hand-off until
      // Dr. Srinivas clears the device in person.
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'lactating',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('CARING_MODE');
      expect(result.severity).toBe('info');
      expect(result.overrideAvailable).toBe(false);
    });
  });

  // ─── R99-δ: Caring Mode clinician-cleared path ───────────────────────────
  // After Dr. Srinivas clears THIS device in person (PIN → localStorage key), the
  // Caring Mode hand-off is skipped and the original supervised-modification blocks
  // run again (pregnancy alone → warning, lactation → info). Critical contraindication
  // blocks (pregnancy + insulin, etc.) STILL fire regardless of clearance — clearance
  // only removes the soft hand-off, never a hard safety block.
  describe('R99-δ: Caring Mode clinician-cleared path', () => {
    it('uncleared device (default): pregnancy alone is held by Caring Mode', () => {
      // beforeEach clears mockLocalStorage, so no clearance key is present.
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'pregnant' }));
      expect(result.ruleId).toBe('CARING_MODE');
      expect(result.canGenerate).toBe(false);
    });

    it('cleared device: pregnancy alone returns to the supervised warning (canGenerate true)', () => {
      mockLocalStorage.setItem(CARING_MODE_CLEARED_KEY, new Date().toISOString());
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'pregnant' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('CARING_MODE');
    });

    it('cleared device: lactation returns to the supervised info plan (canGenerate true)', () => {
      mockLocalStorage.setItem(CARING_MODE_CLEARED_KEY, new Date().toISOString());
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'lactating' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('CARING_MODE');
    });

    it('cleared device: pregnancy + insulin STILL hard-blocks (clearance never bypasses a critical contraindication)', () => {
      mockLocalStorage.setItem(CARING_MODE_CLEARED_KEY, new Date().toISOString());
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'insulin Lantus 20 units',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_INSULIN');
    });
  });

  // ─── Guard priority order ────────────────────────────────────────────

  describe('Guard priority order', () => {
    it('R97-A: pregnancy + insulin fires before SGLT2 — DKA risk is highest priority', () => {
      // R97-A reorder: acute glycemic risk (insulin) must fire before SGLT2
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'Forxiga 10mg, insulin 20 units',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_INSULIN');
    });

    it('pregnancy + MTX fires before pregnancy + statin', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'methotrexate 10mg, atorvastatin 20mg',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_MTX');
    });

    it('pregnancy + beta-blocker fires before pregnancy alone', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'pregnant',
        medications: 'atenolol 50mg',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_BETA_BLOCKER');
    });
  });

  // ─── R97-A: Archetype priority — DKA risk wins over Anti-TB ─────────

  describe('R97-A: archetype priority — DKA risk wins over Anti-TB', () => {
    it('pregnant + insulin + rifampicin → PREGNANCY_WITH_INSULIN fires, NOT Anti-TB', () => {
      const result = evaluatePatientGuard({
        name: 'Test', age: '28', gender: 'female', weight: '60', height: '160',
        otherConditions: 'pregnancy',
        medications: 'Wosulin 30/70 + Rifampicin 600 mg',
      } as any);
      expect(result.ruleId).toBe('PREGNANCY_WITH_INSULIN');
      expect(result.ruleId).not.toBe('PREGNANCY_WITH_ANTI_TB');
    });
  });

  // ─── Multilingual detection ──────────────────────────────────────────

  describe('Multilingual pregnancy detection', () => {
    it('detects Hindi pregnancy', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'गर्भवती',
        medications: 'insulin',
      }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('PREGNANCY_WITH_INSULIN');
    });

    it('detects Telugu pregnancy', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'గర్భవతి',
        medications: 'insulin',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_INSULIN');
    });

    it('detects Kannada pregnancy', () => {
      const result = evaluatePatientGuard(makeUser({
        otherConditions: 'ಗರ್ಭಿಣಿ',
        medications: 'insulin Lantus',
      }));
      expect(result.ruleId).toBe('PREGNANCY_WITH_INSULIN');
    });
  });

  // ─── Edge cases ──────────────────────────────────────────────────────

  describe('Edge cases', () => {
    it('handles empty conditions gracefully', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: '' }));
      expect(result.canGenerate).toBe(true);
    });

    it('handles undefined conditions', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: undefined }));
      expect(result.canGenerate).toBe(true);
    });

    it('handles null medications', () => {
      const result = evaluatePatientGuard(makeUser({ medications: null as unknown as string }));
      expect(result.canGenerate).toBe(true);
    });
  });

  // ─── R99-ε: Supervised Hold family ───────────────────────────────────
  // Sir's LOCKED boundary: the hold is on SEVERITY / STAGE, not the disease name.
  // Failure / severe stages (advanced liver, CKD 3b+, heart failure, active cancer
  // treatment, transplant, severe insulin resistance) divert to ONE warm, clinician-
  // PIN-only hold (ruleId SUPERVISED_HOLD, severity 'info', overrideAvailable false).
  // Reversible / early stages (fatty liver 1-2, CKD 3a, stable CAD/stent, cancer
  // remission, plain insulin resistance) STAY in-program. Numeric labs (eGFR < 45,
  // HOMA-IR ≥ 8, fasting insulin ≥ 25) auto-hold even with no declared condition.
  describe('R99-ε: Supervised Hold family', () => {
    // ── Liver ──
    it('HOLDS advanced liver — cirrhosis', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'liver cirrhosis' }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS advanced liver — fibrosis', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'liver fibrosis F3' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS advanced liver — grade-3 fatty liver (severe steatosis)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'fatty liver grade 3' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — fatty liver grade 2 (reversible)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'fatty liver grade 2' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — plain NAFLD (reversible)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'NAFLD' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    it('the liver hold mentions FibroScan / FIB-4 / APRI in the consult-prep step (Sir’s mandate)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'liver cirrhosis' }));
      const prep = result.nextSteps?.[0] ?? '';
      expect(prep).toMatch(/FibroScan/i);
      expect(prep).toMatch(/FIB-4|APRI/i);
    });

    // ── Kidney ──
    it('HOLDS advanced kidney — CKD stage 3b', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'CKD stage 3b' }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS advanced kidney — CKD stage 5', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'CKD stage 5' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — bare CKD stage 3 (= 3a) keeps the protein warning, not a hold', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'CKD stage 3' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    it('HOLDS on a reading — eGFR 30 (< 45) with no declared condition', () => {
      const result = evaluatePatientGuard(makeUser(), [makeHealthMetric('egfr', '30')]);
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — eGFR 50 (45-59, = CKD 3a) does not hold', () => {
      const result = evaluatePatientGuard(makeUser(), [makeHealthMetric('egfr', '50')]);
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    // ── Heart ──
    it('HOLDS heart failure', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'heart failure' }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS reduced ejection fraction — EF 30%', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'HFrEF, EF 30%' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS NYHA class III', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'NYHA class III heart disease' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — stable CAD with a stent (reversible / managed)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'coronary stent placed, stable CAD' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — preserved EF 60% does not match the EF-numeric hold', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'EF 60% on echo' }));
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — hypertension alone is not a heart-failure hold', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'hypertension' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    // ── Cancer ──
    it('HOLDS active cancer treatment — chemotherapy', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'on chemotherapy' }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS active cancer treatment — undergoing radiotherapy', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'undergoing radiotherapy' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — cancer in remission (Sir’s explicit boundary)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'cancer in remission, survivor' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    // ── Transplant ──
    it('HOLDS transplant — organ transplant', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'liver transplant' }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS transplant — immunosuppressant drug (tacrolimus)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'on tacrolimus' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    // ── Insulin resistance ──
    it('HOLDS severe insulin resistance (declared in text)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'severe insulin resistance' }));
      expect(result.canGenerate).toBe(false);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS on a reading — HOMA-IR 9 (≥ 8)', () => {
      const result = evaluatePatientGuard(makeUser(), [makeHealthMetric('homa_ir', '9')]);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('HOLDS on a reading — fasting insulin 30 (≥ 25 µU/mL)', () => {
      const result = evaluatePatientGuard(makeUser(), [makeHealthMetric('fasting_insulin', '30')]);
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — plain insulin resistance (no severity qualifier)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'insulin resistance' }));
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    it('STAYS in-program — HOMA-IR 2 (normal) does not hold', () => {
      const result = evaluatePatientGuard(makeUser(), [makeHealthMetric('homa_ir', '2')]);
      expect(result.canGenerate).toBe(true);
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
    });

    // ── Shared shape (the warm-hold contract the overlay + CaringModeDietHold rely on) ──
    it('the hold is a warm info note (never red) cleared ONLY by the clinician PIN', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'liver cirrhosis' }));
      expect(result.severity).toBe('info');
      expect(result.overrideAvailable).toBe(false);
      expect(result.title).toBeTruthy();
      expect(result.body).toBeTruthy();
      // CaringModeDietHold renders nextSteps.slice(0,4) → the block emits exactly 4.
      expect(result.nextSteps).toHaveLength(4);
      expect(result.reasons).toHaveLength(3);
    });

    // ── Clinician-cleared device skips the hold (reversibility) ──
    it('cleared device: an advanced-liver patient is no longer held (Dr. Srinivas took over in person)', () => {
      mockLocalStorage.setItem(CARING_MODE_CLEARED_KEY, new Date().toISOString());
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'liver cirrhosis' }));
      expect(result.ruleId).not.toBe('SUPERVISED_HOLD');
      expect(result.canGenerate).toBe(true);
    });

    // ── Multilingual detection (same rules, every language — Sir's parity directive) ──
    it('detects Telugu cirrhosis (సిర్రోసిస్)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'సిర్రోసిస్' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('detects Hindi dialysis (डायलिसिस)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'डायलिसिस पर हूँ' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });

    it('detects Kannada heart failure (ಹೃದಯ ವೈಫಲ್ಯ)', () => {
      const result = evaluatePatientGuard(makeUser({ otherConditions: 'ಹೃದಯ ವೈಫಲ್ಯ' }));
      expect(result.ruleId).toBe('SUPERVISED_HOLD');
    });
  });
});
