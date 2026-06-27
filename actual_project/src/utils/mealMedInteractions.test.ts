// ─────────────────────────────────────────────────────────────────────────────
// mealMedInteractions.test.ts — Unit tests for meal-medication interaction
// warnings. Covers checkMealMedInteractions (meal-level) and
// getMedicationWarnings (plan-level) with all R68 + R43 detector paths.
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, expect, beforeEach } from 'vitest';
import { checkMealMedInteractions, getMedicationWarnings } from './mealMedInteractions';

// ─── checkMealMedInteractions (meal-level warnings) ─────────────────────────

describe('checkMealMedInteractions', () => {
  it('returns empty for no meal text', () => {
    expect(checkMealMedInteractions('', 'warfarin 5mg')).toEqual([]);
    expect(checkMealMedInteractions('', '')).toEqual([]);
  });

  it('returns empty for no medications', () => {
    expect(checkMealMedInteractions('palak paneer', '')).toEqual([]);
    expect(checkMealMedInteractions('palak paneer', null as unknown as string)).toEqual([]);
  });

  describe('Warfarin + high-Vit-K meals', () => {
    it('warns when meal contains palak', () => {
      const warnings = checkMealMedInteractions('palak paneer with roti', 'warfarin 5mg');
      expect(warnings).toHaveLength(1);
      expect(warnings[0].severity).toBe('high');
      expect(warnings[0].title).toContain('Warfarin');
    });

    it('warns when meal contains methi', () => {
      const warnings = checkMealMedInteractions('methi thepla', 'warfarin');
      expect(warnings).toHaveLength(1);
    });

    it('warns when meal contains broccoli', () => {
      const warnings = checkMealMedInteractions('broccoli salad', 'coumadin 2mg');
      expect(warnings).toHaveLength(1);
    });

    it('does NOT warn for low-Vit-K meals', () => {
      const warnings = checkMealMedInteractions('chicken curry rice', 'warfarin 5mg');
      expect(warnings).toHaveLength(0);
    });

    it('detects Telugu/Kannada greens', () => {
      const warnings = checkMealMedInteractions('palakura pappu', 'warfarin 5mg');
      expect(warnings).toHaveLength(1);
    });
  });

  describe('Statin + grapefruit meals', () => {
    it('warns when meal contains grapefruit', () => {
      const warnings = checkMealMedInteractions('grapefruit juice fresh', 'atorvastatin 20mg');
      expect(warnings).toHaveLength(1);
      expect(warnings[0].title).toContain('Statin');
    });

    it('warns when meal contains chakotra', () => {
      const warnings = checkMealMedInteractions('chakotra salad', 'rosuvastatin 10mg');
      expect(warnings).toHaveLength(1);
    });

    it('does NOT warn for non-interacting fruits', () => {
      const warnings = checkMealMedInteractions('orange juice', 'atorvastatin');
      expect(warnings).toHaveLength(0);
    });
  });

  describe('Multiple interactions', () => {
    it('returns multiple warnings when applicable', () => {
      const warnings = checkMealMedInteractions('palak paneer with grapefruit juice', 'warfarin 5mg, atorvastatin 20mg');
      expect(warnings.length).toBeGreaterThanOrEqual(2);
    });
  });
});

// ─── getMedicationWarnings (plan-level warnings) ────────────────────────────

describe('getMedicationWarnings', () => {
  beforeEach(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
  });

  it('returns empty for null/undefined medications', () => {
    expect(getMedicationWarnings(null)).toEqual([]);
    expect(getMedicationWarnings(undefined)).toEqual([]);
    expect(getMedicationWarnings('')).toEqual([]);
  });

  // ─── Lithium ──────────────────────────────────────────────────────────

  describe('Lithium warning (C1)', () => {
    it('warns on lithium', () => {
      const warnings = getMedicationWarnings('lithium carbonate 300mg');
      expect(warnings.some(w => w.title.includes('Lithium'))).toBe(true);
    });
  });

  // ─── Methotrexate ─────────────────────────────────────────────────────

  describe('Methotrexate warning (C2)', () => {
    it('warns on methotrexate', () => {
      const warnings = getMedicationWarnings('methotrexate 10mg weekly');
      expect(warnings.some(w => w.title.includes('Methotrexate'))).toBe(true);
    });

    it('warns on MTX + NSAID combination', () => {
      const warnings = getMedicationWarnings('methotrexate 10mg, ibuprofen 400mg');
      const mtxWarnings = warnings.filter(w => w.title.includes('NSAID'));
      expect(mtxWarnings.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ─── NSAIDs + HTN ─────────────────────────────────────────────────────

  describe('NSAIDs + Hypertension warning (C3)', () => {
    it('warns on NSAIDs + hypertension condition', () => {
      const warnings = getMedicationWarnings('ibuprofen 400mg', 'hypertension');
      expect(warnings.some(w => w.title.includes('NSAID'))).toBe(true);
    });

    it('warns on NSAIDs + ACE-i/ARB (HTN-treating med)', () => {
      const warnings = getMedicationWarnings('ibuprofen 400mg, ramipril 5mg');
      expect(warnings.some(w => w.title.includes('NSAID'))).toBe(true);
    });

    it('does NOT warn on NSAIDs alone (no HTN context)', () => {
      const warnings = getMedicationWarnings('ibuprofen 400mg');
      const nsaidWarnings = warnings.filter(w => w.title.includes('NSAID'));
      expect(nsaidWarnings.length).toBe(0);
    });
  });

  // ─── Beta-blocker ──────────────────────────────────────────────────────

  describe('Beta-blocker + hypoglycemia masking (C4a)', () => {
    it('warns on beta-blocker + insulin', () => {
      const warnings = getMedicationWarnings('atenolol 50mg, insulin 20 units');
      expect(warnings.some(w => w.title.includes('Beta-blocker'))).toBe(true);
    });

    it('warns on beta-blocker + sulfonylurea', () => {
      const warnings = getMedicationWarnings('metoprolol 25mg, glimepiride 2mg');
      expect(warnings.some(w => w.title.includes('Beta-blocker'))).toBe(true);
    });

    it('does NOT warn on beta-blocker alone (no hypoglycemic drug)', () => {
      const warnings = getMedicationWarnings('atenolol 50mg');
      const bbWarnings = warnings.filter(w => w.title.includes('Beta-blocker'));
      expect(bbWarnings.length).toBe(0);
    });
  });

  // ─── ACE/ARB ────────────────────────────────────────────────────────────

  describe('ACE/ARB + Potassium warning (C4b)', () => {
    it('warns on ACE/ARB', () => {
      const warnings = getMedicationWarnings('ramipril 5mg');
      expect(warnings.some(w => w.title.includes('ACE') || w.title.includes('Potassium'))).toBe(true);
    });

    it('warns on ARB', () => {
      const warnings = getMedicationWarnings('telmisartan 40mg');
      expect(warnings.some(w => w.title.includes('Potassium'))).toBe(true);
    });
  });

  // ─── Steroid ─────────────────────────────────────────────────────────────

  describe('Steroid warning (R62-C6 + R63)', () => {
    it('warns on systemic steroids', () => {
      const warnings = getMedicationWarnings('prednisolone 10mg');
      expect(warnings.some(w => w.title.includes('Steroid'))).toBe(true);
    });

    it('provides lighter warning for inhaled-only steroids', () => {
      const warnings = getMedicationWarnings('Pulmicort 400 mcg');
      expect(warnings.some(w => w.title.includes('Inhaled corticosteroid'))).toBe(true);
    });
  });

  // ─── GLP-1 ───────────────────────────────────────────────────────────────

  describe('GLP-1 warning (R66-F4)', () => {
    it('warns on Ozempic', () => {
      const warnings = getMedicationWarnings('Ozempic 0.5mg weekly');
      expect(warnings.some(w => w.title.includes('GLP-1'))).toBe(true);
    });

    it('warns on Mounjaro', () => {
      const warnings = getMedicationWarnings('Mounjaro 5mg weekly');
      expect(warnings.some(w => w.title.includes('GLP-1'))).toBe(true);
    });

    it('warns on Rybelsus', () => {
      const warnings = getMedicationWarnings('Rybelsus 14mg daily');
      expect(warnings.some(w => w.title.includes('GLP-1'))).toBe(true);
    });
  });

  // ─── SGLT2 ───────────────────────────────────────────────────────────────

  describe('SGLT2 warning (R66-F4)', () => {
    it('warns on Forxiga', () => {
      const warnings = getMedicationWarnings('Forxiga 10mg');
      expect(warnings.some(w => w.title.includes('SGLT2'))).toBe(true);
    });

    it('warns on Jardiance', () => {
      const warnings = getMedicationWarnings('Jardiance 25mg');
      expect(warnings.some(w => w.title.includes('SGLT2'))).toBe(true);
    });
  });

  // ─── R68: 9 New Drug Warnings ────────────────────────────────────────────

  describe('DPP-4 warning (R68)', () => {
    it('warns on Januvia', () => {
      const warnings = getMedicationWarnings('Januvia 100mg');
      expect(warnings.some(w => w.title.includes('DPP-4'))).toBe(true);
    });
  });

  describe('Bromocriptine warning (R68)', () => {
    it('warns on Cycloset', () => {
      const warnings = getMedicationWarnings('Cycloset 0.8mg');
      expect(warnings.some(w => w.title.includes('Bromocriptine'))).toBe(true);
    });
  });

  describe('Amylin analog warning (R68)', () => {
    it('warns on pramlintide', () => {
      const warnings = getMedicationWarnings('pramlintide 60mcg');
      expect(warnings.some(w => w.title.includes('Pramlintide'))).toBe(true);
    });
  });

  describe('Alpha-glucosidase inhibitor warning (R68)', () => {
    it('warns on voglibose', () => {
      const warnings = getMedicationWarnings('Volix 0.2mg');
      expect(warnings.some(w => w.title.includes('Voglibose') || w.title.includes('α-glucosidase'))).toBe(true);
    });
  });

  describe('Levodopa warning (R68)', () => {
    it('warns on Syndopa', () => {
      const warnings = getMedicationWarnings('Syndopa Plus 110');
      expect(warnings.some(w => w.title.includes('Levodopa'))).toBe(true);
    });
  });

  describe('Cyclosporine warning (R68)', () => {
    it('warns on Sandimmun', () => {
      const warnings = getMedicationWarnings('Sandimmun 100mg');
      expect(warnings.some(w => w.title.includes('Cyclosporine') || w.title.includes('Tacrolimus'))).toBe(true);
    });
  });

  describe('Anti-TB / Rifampicin warning (R68)', () => {
    it('warns on Rifampicin', () => {
      const warnings = getMedicationWarnings('Rifampicin 600mg');
      expect(warnings.some(w => w.title.includes('Rifampicin'))).toBe(true);
    });
  });

  describe('Antifungal azole warning (R68)', () => {
    it('warns on Fluconazole', () => {
      const warnings = getMedicationWarnings('Fluconazole 150mg');
      expect(warnings.some(w => w.title.includes('Antifungal'))).toBe(true);
    });

    it('escalates to CRITICAL when azole + statin combined', () => {
      const warnings = getMedicationWarnings('Fluconazole 150mg, atorvastatin 20mg');
      const rhabdoWarning = warnings.filter(w => w.title.includes('RHABDOMYOLYSIS') || w.title.includes('Rhabdomyolysis'));
      expect(rhabdoWarning.length).toBeGreaterThanOrEqual(1);
      expect(rhabdoWarning[0].severity).toBe('critical');
    });
  });

  describe('Biologic warning (R68)', () => {
    it('warns on Humira', () => {
      const warnings = getMedicationWarnings('Humira 40mg biweekly');
      expect(warnings.some(w => w.title.includes('Biologic'))).toBe(true);
    });
  });

  // ─── Statin CoQ10 ─────────────────────────────────────────────────────────

  describe('Statin CoQ10 warning (R68)', () => {
    it('warns on statins with CoQ10 advice', () => {
      const warnings = getMedicationWarnings('atorvastatin 20mg');
      expect(warnings.some(w => w.title.includes('CoQ10'))).toBe(true);
    });
  });

  // ─── Rybelsus Subtype ─────────────────────────────────────────────────────

  describe('Rybelsus subtype warning (R68)', () => {
    it('warns on Rybelsus with empty-stomach timing advice', () => {
      const warnings = getMedicationWarnings('Rybelsus 14mg');
      expect(warnings.some(w => w.title.includes('Rybelsus'))).toBe(true);
      const rybWarning = warnings.find(w => w.title.includes('Rybelsus'));
      expect(rybWarning?.title).toContain('30-min');
    });
  });

  // ─── Mounjaro Subtype ─────────────────────────────────────────────────────

  describe('Mounjaro subtype warning (R68)', () => {
    it('warns on Mounjaro with shortened liquid phase advice', () => {
      const warnings = getMedicationWarnings('Mounjaro 5mg');
      expect(warnings.some(w => w.title.includes('Mounjaro'))).toBe(true);
    });

    it('warns on tirzepatide', () => {
      const warnings = getMedicationWarnings('tirzepatide 5mg');
      expect(warnings.some(w => w.title.includes('Mounjaro'))).toBe(true);
    });

    it('warns on Zepbound', () => {
      const warnings = getMedicationWarnings('Zepbound 5mg');
      expect(warnings.some(w => w.title.includes('Mounjaro'))).toBe(true);
    });
  });

  // ─── Polypharmacy Meta-warning ────────────────────────────────────────────

  describe('Polypharmacy meta-warning (R68)', () => {
    it('triggers at 5+ chronic medication classes', () => {
      const meds = 'metformin 500mg, glimepiride 2mg, atorvastatin 20mg, ramipril 5mg, insulin 20 units';
      const warnings = getMedicationWarnings(meds);
      expect(warnings.some(w => w.title.includes('Polypharmacy'))).toBe(true);
    });

    it('does NOT trigger at 3 classes', () => {
      const meds = 'metformin 500mg, atorvastatin 20mg, ramipril 5mg';
      const warnings = getMedicationWarnings(meds);
      const polyWarning = warnings.filter(w => w.title.includes('Polypharmacy'));
      expect(polyWarning.length).toBe(0);
    });
  });

  // ─── R43: NEW Antiplatelet Warning ────────────────────────────────────────

  describe('Antiplatelet warning (R43)', () => {
    it('warns on aspirin', () => {
      const warnings = getMedicationWarnings('aspirin 75mg');
      expect(warnings.some(w => w.title.includes('Antiplatelet'))).toBe(true);
    });

    it('warns on clopidogrel', () => {
      const warnings = getMedicationWarnings('clopidogrel 75mg');
      expect(warnings.some(w => w.title.includes('Antiplatelet'))).toBe(true);
    });

    it('warns on Ecosprin', () => {
      const warnings = getMedicationWarnings('Ecosprin 75mg');
      expect(warnings.some(w => w.title.includes('Antiplatelet'))).toBe(true);
    });

    it('warns on Clopivas', () => {
      const warnings = getMedicationWarnings('Clopivas 75mg');
      expect(warnings.some(w => w.title.includes('Antiplatelet'))).toBe(true);
    });

    it('does NOT warn on non-antiplatelet meds', () => {
      const warnings = getMedicationWarnings('metformin 500mg');
      const apWarnings = warnings.filter(w => w.title.includes('Antiplatelet'));
      expect(apWarnings.length).toBe(0);
    });
  });

  // ─── R43: NEW Pregnancy-Unsafe Antibiotic Warning ─────────────────────────

  describe('Pregnancy-unsafe antibiotic warning (R43)', () => {
    it('warns on doxycycline', () => {
      const warnings = getMedicationWarnings('doxycycline 100mg');
      expect(warnings.some(w => w.title.includes('antibiotic'))).toBe(true);
    });

    it('warns on ciprofloxacin', () => {
      const warnings = getMedicationWarnings('ciprofloxacin 500mg');
      expect(warnings.some(w => w.title.includes('antibiotic'))).toBe(true);
    });

    it('does NOT warn on penicillin (Cat B safe)', () => {
      const warnings = getMedicationWarnings('amoxicillin 500mg');
      const abxWarnings = warnings.filter(w => w.title.includes('antibiotic'));
      expect(abxWarnings.length).toBe(0);
    });
  });

  // ─── Edge cases ────────────────────────────────────────────────────────────

  describe('Edge cases', () => {
    it('handles empty strings', () => {
      const warnings = getMedicationWarnings('');
      expect(warnings).toEqual([]);
    });

    it('handles null', () => {
      const warnings = getMedicationWarnings(null as unknown as string);
      expect(warnings).toEqual([]);
    });

    it('handles undefined', () => {
      const warnings = getMedicationWarnings(undefined as unknown as string);
      expect(warnings).toEqual([]);
    });

    it('handles medications with numbers and special chars', () => {
      const warnings = getMedicationWarnings('atorvastatin 20mg #123, metformin 500mg BD');
      // Should still detect statin
      expect(warnings.some(w => w.title.includes('CoQ10'))).toBe(true);
    });
  });
});
