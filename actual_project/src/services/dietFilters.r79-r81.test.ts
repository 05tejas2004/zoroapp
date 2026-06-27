// R79/R80/R81 patient-simulation tests — Sir's "real-usage" demand.
// We simulate actual patient inputs and verify the diet plan generator
// applies the correct restrictions. Function-level, but it exercises the
// SAME code path a real patient triggers.

import { describe, it, expect } from 'vitest';
import { deriveConditionModifiers } from './localDietService';

describe('R79 — H1 CKD Stage 3 false-confidence fix', () => {
  it('CKD 4-5 (creatinine > 2) — severe restrictions', () => {
    const mods = deriveConditionModifiers({
      creatinine: 3.5,
    } as any);
    expect(mods.proteinCapGPerKg).toBeLessThanOrEqual(0.6);
    expect(mods.restrictCoconutWater).toBe(true);
    expect(mods.potassiumMgMax).toBeLessThanOrEqual(2000);
    expect(mods.reasons.some(r => /CKD 4-5/i.test(r))).toBe(true);
  });

  it('CKD Stage 3 (creatinine 1.5-2.0) NOW applies K+ + coconut-water restriction', () => {
    const mods = deriveConditionModifiers({
      creatinine: 1.7,
    } as any);
    expect(mods.proteinCapGPerKg).toBeLessThanOrEqual(0.8);
    expect(mods.restrictCoconutWater).toBe(true);   // R79 NEW
    expect(mods.potassiumMgMax).toBeLessThanOrEqual(3000); // R79 NEW
    expect(mods.reasons.some(r => /CKD Stage 3/i.test(r))).toBe(true);
  });

  it('R97-D: Creatinine exactly 2.0 triggers SEVERE (CKD 4 boundary)', () => {
    const mods = deriveConditionModifiers({
      creatinine: 2.0,
    } as any);
    expect(mods.proteinCapGPerKg).toBeLessThanOrEqual(0.6);
    expect(mods.potassiumMgMax).toBeLessThanOrEqual(2000);
    expect(mods.reasons.some(r => /CKD 4-5/i.test(r))).toBe(true);
  });

  it('R97-D: Creatinine 1.99 stays in MODERATE (CKD Stage 3)', () => {
    const mods = deriveConditionModifiers({
      creatinine: 1.99,
    } as any);
    expect(mods.proteinCapGPerKg).toBe(0.8);
    expect(mods.potassiumMgMax).toBe(3000);
    expect(mods.reasons.some(r => /CKD Stage 3/i.test(r))).toBe(true);
  });

  it('Normal kidneys — no restrictions', () => {
    const mods = deriveConditionModifiers({
      creatinine: 0.9,
    } as any);
    expect(mods.proteinCapGPerKg).toBe(1.0);
    expect(mods.restrictCoconutWater).toBe(false);
    expect(mods.potassiumMgMax).toBe(4700);
  });
});

describe('R80 — H2 Gout text-detect', () => {
  it('Gout patient — restrictPurines fires', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: 'gout, hyperuricemia',
      medications: 'Allopurinol 100 mg',
    });
    expect(mods.restrictPurines).toBe(true);
    expect(mods.reasons.some(r => /gout|uric acid|organ meats/i.test(r))).toBe(true);
  });

  it('Patient on Febuxostat (Zyloric) — fires', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: '',
      medications: 'Febuxostat',
    });
    expect(mods.restrictPurines).toBe(true);
  });

  it('Healthy patient — restrictPurines stays false', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: 'mild diabetes',
      medications: 'Metformin',
    });
    expect(mods.restrictPurines).toBe(false);
  });

  it('R97-B: "Zyloric" (capitalized brand) → restrictPurines fires', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: '',
      medications: 'Zyloric 100mg',  // Real Indian patient often writes brand name in title case
    });
    expect(mods.restrictPurines).toBe(true);
  });

  it('R97-B: "ALLOPURINOL" (all caps) → restrictPurines fires', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: '',
      medications: 'ALLOPURINOL',
    });
    expect(mods.restrictPurines).toBe(true);
  });

  it('R97-B: "Febuxostat 80mg" mixed case → restrictPurines fires', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: '',
      medications: 'Febuxostat 80mg',
    });
    expect(mods.restrictPurines).toBe(true);
  });
});

describe('R81 — H3 IBD flare text-detect', () => {
  it('Crohn flare — restrictRawFiber fires', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: "Crohn's disease, active flare",
      medications: '',
    });
    expect(mods.restrictRawFiber).toBe(true);
    expect(mods.reasons.some(r => /IBD|raw salads|raw cruciferous/i.test(r))).toBe(true);
  });

  it('Ulcerative colitis — fires', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: 'ulcerative colitis',
      medications: '',
    });
    expect(mods.restrictRawFiber).toBe(true);
  });

  it('Healthy patient — restrictRawFiber stays false', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: 'PCOS',
      medications: '',
    });
    expect(mods.restrictRawFiber).toBe(false);
  });

  it('R97-B IBD: "CROHN\'S DISEASE" → restrictRawFiber fires', () => {
    const mods = deriveConditionModifiers(undefined, {
      otherConditions: "CROHN'S DISEASE, ACTIVE FLARE",
      medications: '',
    });
    expect(mods.restrictRawFiber).toBe(true);
  });
});

describe('R79+R80+R81 combined — multi-condition patient', () => {
  it('CKD3 + Gout + IBD all stack correctly', () => {
    const mods = deriveConditionModifiers(
      { creatinine: 1.6 } as any,
      { otherConditions: 'gout, IBD active flare', medications: 'Allopurinol' },
    );
    expect(mods.restrictCoconutWater).toBe(true);
    expect(mods.potassiumMgMax).toBeLessThanOrEqual(3000);
    expect(mods.restrictPurines).toBe(true);
    expect(mods.restrictRawFiber).toBe(true);
    expect(mods.reasons.length).toBeGreaterThanOrEqual(3); // CKD3 + gout + IBD reasons all present
  });
});
