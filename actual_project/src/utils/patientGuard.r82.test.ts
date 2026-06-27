// R82 verification tests — Sir explicitly demanded real-patient testing,
// not just code review. These tests simulate pregnant patients on specific
// medications and verify the correct GuardBlock fires.

import { describe, it, expect } from 'vitest';
import { evaluatePatientGuard } from './patientGuard';

const PREGNANT_BASE = {
  name: 'TestPatient',
  age: '28',
  gender: 'female' as const,
  weight: '60',
  height: '160',
  activityLevel: 'moderate' as const,
  goal: 'maintain_weight' as const,
  preferences: '',
  allergies: '',
  dietType: 'standard' as const,
  vegetarianMode: 'mixed' as const,
  cuisine: 'none' as const,
  language: 'english' as const,
  startDate: '2026-05-28',
  targetCalories: '',
  targetProtein: '',
  targetCarbs: '',
  targetFats: '',
  otherConditions: 'pregnancy first trimester',
};

describe('R82 — Pregnancy + Anti-TB archetype', () => {
  it('fires PREGNANCY_WITH_ANTI_TB when pregnant + rifampicin', () => {
    const result = evaluatePatientGuard({
      ...PREGNANT_BASE,
      medications: 'Rifampicin 600 mg, Isoniazid 300 mg, Pyrazinamide',
    } as any);
    expect(result.ruleId).toBe('PREGNANCY_WITH_ANTI_TB');
    expect(result.canGenerate).toBe(false);
    expect(result.severity).toBe('critical');
    expect(result.body).toMatch(/anti-tb|rifampicin/i);
    expect(result.nextSteps.some(s => /9993339383/.test(s))).toBe(true);
  });

  it('also fires for Rifater / Rcinex brand combos', () => {
    const result = evaluatePatientGuard({
      ...PREGNANT_BASE,
      medications: 'Rcinex',
    } as any);
    expect(result.ruleId).toBe('PREGNANCY_WITH_ANTI_TB');
  });
});

describe('R82 — Pregnancy + Antifungal archetype', () => {
  it('fires PREGNANCY_WITH_ANTIFUNGAL when pregnant + fluconazole', () => {
    const result = evaluatePatientGuard({
      ...PREGNANT_BASE,
      medications: 'Fluconazole 150 mg weekly',
    } as any);
    expect(result.ruleId).toBe('PREGNANCY_WITH_ANTIFUNGAL');
    expect(result.canGenerate).toBe(false);
    expect(result.severity).toBe('critical');
    expect(result.body).toMatch(/fluconazole|itraconazole|antifungal/i);
  });

  it('fires for itraconazole brand (Sporanox / Canditral)', () => {
    const result = evaluatePatientGuard({
      ...PREGNANT_BASE,
      medications: 'Sporanox',
    } as any);
    expect(result.ruleId).toBe('PREGNANCY_WITH_ANTIFUNGAL');
  });

  it('does NOT fire for non-pregnant patient with fluconazole', () => {
    const result = evaluatePatientGuard({
      ...PREGNANT_BASE,
      otherConditions: 'diabetes',
      medications: 'Fluconazole',
    } as any);
    expect(result.ruleId).not.toBe('PREGNANCY_WITH_ANTIFUNGAL');
  });
});

describe('R82 — archetype ordering (specificity)', () => {
  it('Anti-TB takes precedence over generic pregnancy + antibiotic when both match', () => {
    // Rifampicin would also test as an antibiotic regex — verify specificity
    const result = evaluatePatientGuard({
      ...PREGNANT_BASE,
      medications: 'Rifampicin',
    } as any);
    expect(result.ruleId).toBe('PREGNANCY_WITH_ANTI_TB');
  });
});
