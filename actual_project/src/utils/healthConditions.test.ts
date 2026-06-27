// ─────────────────────────────────────────────────────────────────────────────
// healthConditions.test.ts — Unit tests for clinical condition + medication
// detectors. Covers multilingual detection, edge cases, and boundary conditions.
//
// Patch R66 (2026-05-27) — L1: Initial Vitest scaffolding for verified refactor
// safety. Coverage targets the highest-risk utilities first: medication
// detectors (false negative = patient harm) + condition detectors
// (false positive = wrong dietary rules).
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, expect } from 'vitest';
import {
  isInsulinResistanceCondition,
  isDiabeticCondition,
  isPCOSCondition,
  isMASLDCondition,
  isPregnantCondition,
  isLactatingCondition,
  isPostBariatricCondition,
  isCardiacCondition,
  isHypertensionCondition,
  isThyroidCondition,
  isObesityCondition,
  isKidneyCondition,
  isHyperlipidemiaCondition,
  hasSulfonylurea,
  hasInsulin,
  hasMetformin,
  hasWarfarin,
  hasStatin,
  hasPotassiumRetainingDrug,
  hasLithium,
  hasMethotrexate,
  hasNSAIDs,
  hasBetaBlocker,
  hasACEorARB,
  hasSteroidRegimen,
  hasInhaledSteroidOnly,
  hasGLP1,
  hasSGLT2,
  // R68: 9 new R42 detectors
  hasDPP4,
  hasBromocriptine,
  hasAmylinAnalog,
  hasAlphaGlucosidaseInhibitor,
  hasLevodopa,
  hasCyclosporine,
  hasAntiTB,
  hasAntifungalAzole,
  hasBiologic,
} from './healthConditions';

// ─── isInsulinResistanceCondition ──────────────────────────────────────────

describe('isInsulinResistanceCondition', () => {
  it('returns true for T2D', () => {
    expect(isInsulinResistanceCondition('Type 2 diabetes')).toBe(true);
    expect(isInsulinResistanceCondition(['diabetes'])).toBe(true);
    expect(isInsulinResistanceCondition('t2d')).toBe(true);
  });

  it('returns true for PCOS', () => {
    expect(isInsulinResistanceCondition('PCOS')).toBe(true);
    expect(isInsulinResistanceCondition(['PCOD'])).toBe(true);
  });

  it('returns true for MASLD / fatty liver', () => {
    expect(isInsulinResistanceCondition('MASLD')).toBe(true);
    expect(isInsulinResistanceCondition('fatty liver')).toBe(true);
    expect(isInsulinResistanceCondition('NAFLD')).toBe(true);
  });

  it('returns true for metabolic syndrome / insulin resistance', () => {
    expect(isInsulinResistanceCondition('metabolic syndrome')).toBe(true);
    expect(isInsulinResistanceCondition('insulin resistance')).toBe(true);
  });

  it('returns false for unrelated conditions', () => {
    expect(isInsulinResistanceCondition('hypertension')).toBe(false);
    expect(isInsulinResistanceCondition('asthma')).toBe(false);
    expect(isInsulinResistanceCondition('')).toBe(false);
  });

  it('safely handles null/undefined', () => {
    expect(isInsulinResistanceCondition(null)).toBe(false);
    expect(isInsulinResistanceCondition(undefined)).toBe(false);
  });

  it('detects Hindi/Telugu/Kannada insulin resistance', () => {
    expect(isInsulinResistanceCondition('इंसुलिन प्रतिरोध')).toBe(true);
    expect(isInsulinResistanceCondition('ఇన్సులిన్ ప్రతిఘటన')).toBe(true);
    expect(isInsulinResistanceCondition('ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ')).toBe(true);
  });
});

// ─── isDiabeticCondition ──────────────────────────────────────────────────

describe('isDiabeticCondition', () => {
  it('detects diabetes keywords', () => {
    expect(isDiabeticCondition('diabetes')).toBe(true);
    expect(isDiabeticCondition('type 2 diabetes')).toBe(true);
    expect(isDiabeticCondition('sugar')).toBe(true);
    expect(isDiabeticCondition('blood sugar')).toBe(true);
  });

  it('returns false for non-diabetes', () => {
    expect(isDiabeticCondition('obesity')).toBe(false);
    expect(isDiabeticCondition('')).toBe(false);
  });
});

// ─── isPCOSCondition ──────────────────────────────────────────────────────

describe('isPCOSCondition', () => {
  it('detects PCOS/PCOD', () => {
    expect(isPCOSCondition('PCOS')).toBe(true);
    expect(isPCOSCondition(['PCOD'])).toBe(true);
    expect(isPCOSCondition('polycystic ovary')).toBe(true);
  });

  it('returns false for unrelated', () => {
    expect(isPCOSCondition('thyroid')).toBe(false);
  });
});

// ─── isMASLDCondition ─────────────────────────────────────────────────────

describe('isMASLDCondition', () => {
  it('detects fatty liver conditions', () => {
    expect(isMASLDCondition('MASLD')).toBe(true);
    expect(isMASLDCondition('fatty liver')).toBe(true);
    expect(isMASLDCondition('NAFLD')).toBe(true);
    expect(isMASLDCondition('NASH')).toBe(true);
  });
});

// ─── isPregnantCondition ──────────────────────────────────────────────────

describe('isPregnantCondition', () => {
  it('detects pregnancy in English', () => {
    expect(isPregnantCondition('pregnant')).toBe(true);
    expect(isPregnantCondition('Pregnancy')).toBe(true);
    expect(isPregnantCondition('gestational diabetes')).toBe(true);
  });

  it('detects pregnancy in Hindi/Telugu/Kannada', () => {
    expect(isPregnantCondition('गर्भवती')).toBe(true);
    expect(isPregnantCondition('గర్భవతి')).toBe(true);
    expect(isPregnantCondition('ಗರ್ಭಿಣಿ')).toBe(true);
  });

  it('returns false for unrelated', () => {
    expect(isPregnantCondition('thyroid')).toBe(false);
  });
});

// ─── isLactatingCondition ─────────────────────────────────────────────────

describe('isLactatingCondition', () => {
  it('detects lactation in English', () => {
    expect(isLactatingCondition('lactating')).toBe(true);
    expect(isLactatingCondition('breastfeeding')).toBe(true);
    expect(isLactatingCondition('postpartum')).toBe(true);
  });

  it('detects lactation in Hindi/Telugu/Kannada', () => {
    expect(isLactatingCondition('स्तनपान')).toBe(true);
    expect(isLactatingCondition('తల్లి పాలు')).toBe(true);
    expect(isLactatingCondition('ಹಾಲುಣಿಸುವ')).toBe(true);
  });
});

// ─── isPostBariatricCondition ─────────────────────────────────────────────

describe('isPostBariatricCondition', () => {
  it('detects bariatric surgery history', () => {
    expect(isPostBariatricCondition('bariatric surgery')).toBe(true);
    expect(isPostBariatricCondition('gastric bypass')).toBe(true);
    expect(isPostBariatricCondition('sleeve gastrectomy')).toBe(true);
    expect(isPostBariatricCondition('Roux-en-Y')).toBe(true);
  });
});

// ─── isCardiacCondition ───────────────────────────────────────────────────

describe('isCardiacCondition', () => {
  it('detects cardiac conditions', () => {
    expect(isCardiacCondition('heart disease')).toBe(true);
    expect(isCardiacCondition('CAD')).toBe(true);
    expect(isCardiacCondition('coronary artery disease')).toBe(true);
  });
});

// ─── isHypertensionCondition ──────────────────────────────────────────────

describe('isHypertensionCondition', () => {
  it('detects hypertension', () => {
    expect(isHypertensionCondition('hypertension')).toBe(true);
    expect(isHypertensionCondition('high BP')).toBe(true);
    expect(isHypertensionCondition('high blood pressure')).toBe(true);
    expect(isHypertensionCondition('HTN')).toBe(true);
  });

  it('detects hypertension in Hindi/Telugu/Kannada', () => {
    expect(isHypertensionCondition('उच्च रक्तचाप')).toBe(true);
    expect(isHypertensionCondition('అధిక రక్తపోటు')).toBe(true);
    expect(isHypertensionCondition('ಅಧಿಕ ರಕ್ತದೊತ್ತಡ')).toBe(true);
  });
});

// ─── isThyroidCondition ───────────────────────────────────────────────────

describe('isThyroidCondition', () => {
  it('detects thyroid conditions', () => {
    expect(isThyroidCondition('hypothyroid')).toBe(true);
    expect(isThyroidCondition('hyperthyroid')).toBe(true);
    expect(isThyroidCondition('Hashimoto')).toBe(true);
    expect(isThyroidCondition('Graves')).toBe(true);
  });
});

// ─── isObesityCondition ───────────────────────────────────────────────────

describe('isObesityCondition', () => {
  it('detects obesity', () => {
    expect(isObesityCondition('obese')).toBe(true);
    expect(isObesityCondition('overweight')).toBe(true);
    expect(isObesityCondition('BMI 30')).toBe(true);
  });
});

// ─── isKidneyCondition ────────────────────────────────────────────────────

describe('isKidneyCondition', () => {
  it('detects kidney conditions', () => {
    expect(isKidneyCondition('CKD')).toBe(true);
    expect(isKidneyCondition('renal failure')).toBe(true);
    expect(isKidneyCondition('nephropathy')).toBe(true);
  });
});

// ─── isHyperlipidemiaCondition ────────────────────────────────────────────

describe('isHyperlipidemiaCondition', () => {
  it('detects high cholesterol', () => {
    expect(isHyperlipidemiaCondition('high cholesterol')).toBe(true);
    expect(isHyperlipidemiaCondition('hyperlipidemia')).toBe(true);
    expect(isHyperlipidemiaCondition('triglycerides')).toBe(true);
  });
});

// ─── Medication Detectors ─────────────────────────────────────────────────

describe('hasSulfonylurea', () => {
  it('detects sulfonylurea drugs', () => {
    expect(hasSulfonylurea('glimepiride')).toBe(true);
    expect(hasSulfonylurea('Amaryl')).toBe(true);
    expect(hasSulfonylurea('gliclazide')).toBe(true);
    expect(hasSulfonylurea('Diamicron')).toBe(true);
  });

  it('returns false for non-sulfonylurea', () => {
    expect(hasSulfonylurea('metformin')).toBe(false);
    expect(hasSulfonylurea('')).toBe(false);
    expect(hasSulfonylurea(null)).toBe(false);
  });

  it('detects Hindi/Telugu/Kannada Amaryl', () => {
    expect(hasSulfonylurea('अमारिल')).toBe(true);
    expect(hasSulfonylurea('అమరిల్')).toBe(true);
    expect(hasSulfonylurea('ಅಮರಿಲ್')).toBe(true);
  });
});

describe('hasInsulin', () => {
  it('detects insulin therapy (not insulin resistance)', () => {
    expect(hasInsulin('insulin')).toBe(true);
    expect(hasInsulin('Lantus')).toBe(true);
    expect(hasInsulin('Humalog')).toBe(true);
    expect(hasInsulin('Wosulin')).toBe(true);
    expect(hasInsulin('Insugen')).toBe(true);
  });

  it('does NOT trigger on insulin resistance alone', () => {
    expect(hasInsulin('insulin resistance')).toBe(false);
  });

  it('detects Hindi insulin', () => {
    expect(hasInsulin('इंसुलिन')).toBe(true);
  });
});

describe('hasMetformin', () => {
  it('detects metformin', () => {
    expect(hasMetformin('metformin')).toBe(true);
    expect(hasMetformin('Glucophage')).toBe(true);
    expect(hasMetformin('Glycomet')).toBe(true);
  });

  it('detects Hindi/Telugu/Kannada metformin', () => {
    expect(hasMetformin('मेटफॉर्मिन')).toBe(true);
    expect(hasMetformin('మెట్ఫార్మిన్')).toBe(true);
    expect(hasMetformin('ಮೆಟ್ಫಾರ್ಮಿನ್')).toBe(true);
  });
});

describe('hasWarfarin', () => {
  it('detects warfarin', () => {
    expect(hasWarfarin('warfarin')).toBe(true);
    expect(hasWarfarin('Coumadin')).toBe(true);
    expect(hasWarfarin('Acitrom')).toBe(true);
  });
});

describe('hasStatin', () => {
  it('detects statins', () => {
    expect(hasStatin('atorvastatin')).toBe(true);
    expect(hasStatin('rosuvastatin')).toBe(true);
    expect(hasStatin('Crestor')).toBe(true);
    expect(hasStatin('Lipitor')).toBe(true);
  });
});

describe('hasPotassiumRetainingDrug', () => {
  it('detects ACE-i, ARBs, and K-sparing diuretics', () => {
    expect(hasPotassiumRetainingDrug('ramipril')).toBe(true);
    expect(hasPotassiumRetainingDrug('telmisartan')).toBe(true);
    expect(hasPotassiumRetainingDrug('spironolactone')).toBe(true);
  });
});

describe('hasLithium', () => {
  it('detects lithium', () => {
    expect(hasLithium('lithium')).toBe(true);
    expect(hasLithium('Litarex')).toBe(true);
    expect(hasLithium('lithium carbonate')).toBe(true);
  });

  it('does NOT trigger on short fragments', () => {
    expect(hasLithium('lit')).toBe(false);
  });
});

describe('hasMethotrexate', () => {
  it('detects methotrexate', () => {
    expect(hasMethotrexate('methotrexate')).toBe(true);
    expect(hasMethotrexate('MTX')).toBe(true);
    expect(hasMethotrexate('Folitrax')).toBe(true);
  });
});

describe('hasNSAIDs', () => {
  it('detects NSAIDs', () => {
    expect(hasNSAIDs('ibuprofen')).toBe(true);
    expect(hasNSAIDs('diclofenac')).toBe(true);
    expect(hasNSAIDs('Voveran')).toBe(true);
    expect(hasNSAIDs('Combiflam')).toBe(true);
  });

  it('does NOT flag paracetamol as NSAID', () => {
    expect(hasNSAIDs('paracetamol')).toBe(false);
    expect(hasNSAIDs('acetaminophen')).toBe(false);
  });
});

describe('hasBetaBlocker', () => {
  it('detects beta-blockers', () => {
    expect(hasBetaBlocker('atenolol')).toBe(true);
    expect(hasBetaBlocker('metoprolol')).toBe(true);
    expect(hasBetaBlocker('Tenormin')).toBe(true);
    expect(hasBetaBlocker('Concor')).toBe(true);
  });
});

describe('hasACEorARB', () => {
  it('detects ACE-i and ARBs', () => {
    expect(hasACEorARB('ramipril')).toBe(true);
    expect(hasACEorARB('telmisartan')).toBe(true);
    expect(hasACEorARB('losartan')).toBe(true);
    expect(hasACEorARB('Cardace')).toBe(true);
  });
});

// ─── Steroid Detectors ────────────────────────────────────────────────────

describe('hasSteroidRegimen', () => {
  it('detects systemic steroids', () => {
    expect(hasSteroidRegimen('prednisolone')).toBe(true);
    expect(hasSteroidRegimen('dexamethasone')).toBe(true);
    expect(hasSteroidRegimen('Wysolone')).toBe(true);
  });

  it('detects inhaled steroids', () => {
    expect(hasSteroidRegimen('Pulmicort')).toBe(true);
    expect(hasSteroidRegimen('Foracort')).toBe(true);
    expect(hasSteroidRegimen('Budecort')).toBe(true);
  });

  it('does NOT trigger on "cortisone-free" skincare products', () => {
    expect(hasSteroidRegimen('cortisone-free cream')).toBe(false);
  });
});

describe('hasInhaledSteroidOnly', () => {
  it('returns true for inhaled-only steroids', () => {
    expect(hasInhaledSteroidOnly('Pulmicort')).toBe(true);
    expect(hasInhaledSteroidOnly('Foracort')).toBe(true);
    expect(hasInhaledSteroidOnly('Budecort 400 mcg')).toBe(true);
  });

  it('returns false when systemic steroids are present (even with inhaled)', () => {
    expect(hasInhaledSteroidOnly('prednisolone + Pulmicort')).toBe(false);
    expect(hasInhaledSteroidOnly('Wysolone')).toBe(false);
  });

  it('returns false for unrelated medications', () => {
    expect(hasInhaledSteroidOnly('metformin')).toBe(false);
    expect(hasInhaledSteroidOnly('')).toBe(false);
    expect(hasInhaledSteroidOnly(null)).toBe(false);
  });
});

// ─── R66-F2: hasInsulin Hindi/Telugu/Kannada resistance exclusion ─────────

describe('hasInsulin multilingual resistance exclusion (R66-F2)', () => {
  it('detects Hindi insulin brand name', () => {
    expect(hasInsulin('इंसुलिन Lantus 20 units')).toBe(true);
  });

  it('excludes Hindi insulin + English resistance', () => {
    expect(hasInsulin('इंसुलिन resistance')).toBe(false);
  });

  it('excludes Hindi insulin + Hindi resistance प्रतिरोध', () => {
    expect(hasInsulin('इंसुलिन प्रतिरोध')).toBe(false);
  });

  it('excludes Telugu insulin + Telugu resistance', () => {
    expect(hasInsulin('ఇంసులిన్ ప్రతిఘటన')).toBe(false);
  });

  it('excludes Kannada insulin + Kannada resistance', () => {
    expect(hasInsulin('ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ')).toBe(false);
  });

  it('still detects Wosulin30/70 English brand', () => {
    expect(hasInsulin('Wosulin 30/70 daily')).toBe(true);
  });
});

// ─── R66-F4: hasGLP1 detector ─────────────────────────────────────────────

describe('hasGLP1 (R66-F4)', () => {
  it('detects Ozempic', () => {
    expect(hasGLP1('Ozempic 0.5mg weekly')).toBe(true);
  });

  it('detects semaglutide', () => {
    expect(hasGLP1('semaglutide 1mg')).toBe(true);
  });

  it('detects Wegovy', () => {
    expect(hasGLP1('Wegovy 2.4mg')).toBe(true);
  });

  it('detects Trulicity (dulaglutide)', () => {
    expect(hasGLP1('Trulicity 1.5mg')).toBe(true);
  });

  it('detects Mounjaro (tirzepatide)', () => {
    expect(hasGLP1('Mounjaro 5mg')).toBe(true);
  });

  it('detects Rybelsus (oral semaglutide)', () => {
    expect(hasGLP1('Rybelsus 14mg')).toBe(true);
  });

  it('detects Hindi ओजेम्पिक', () => {
    expect(hasGLP1('ओजेम्पिक 0.5mg')).toBe(true);
  });

  it('detects Telugu ఓజెంపిక్', () => {
    expect(hasGLP1('ఓజెంపిక్ 0.5mg')).toBe(true);
  });

  it('detects Kannada ಓಜೆಂಪಿಕ್', () => {
    expect(hasGLP1('ಓಜೆಂಪಿಕ್ 0.5mg')).toBe(true);
  });

  it('returns false for non-GLP-1 meds', () => {
    expect(hasGLP1('metformin')).toBe(false);
    expect(hasGLP1('insulin')).toBe(false);
    expect(hasGLP1('paracetamol')).toBe(false);
    expect(hasGLP1('')).toBe(false);
    expect(hasGLP1(null)).toBe(false);
  });
});

// ─── R66-F4: hasSGLT2 detector ────────────────────────────────────────────

describe('hasSGLT2 (R66-F4)', () => {
  it('detects Forxiga (dapagliflozin)', () => {
    expect(hasSGLT2('Forxiga 10mg')).toBe(true);
  });

  it('detects Jardiance (empagliflozin)', () => {
    expect(hasSGLT2('Jardiance 25mg')).toBe(true);
  });

  it('detects Invokana (canagliflozin)', () => {
    expect(hasSGLT2('Invokana 100mg')).toBe(true);
  });

  it('detects generic dapagliflozin', () => {
    expect(hasSGLT2('dapagliflozin 10mg')).toBe(true);
  });

  it('detects Steglatro (ertugliflozin)', () => {
    expect(hasSGLT2('Steglatro 15mg')).toBe(true);
  });

  it('detects Hindi फॉर्क्सिगा', () => {
    expect(hasSGLT2('फॉर्क्सिगा 10mg')).toBe(true);
  });

  it('detects Telugu ఫోర్క్సిగా', () => {
    expect(hasSGLT2('ఫోర్క్సిగా 10mg')).toBe(true);
  });

  it('detects Kannada ಫೋರ್ಕ್ಸಿಗಾ', () => {
    expect(hasSGLT2('ಫೋರ್ಕ್ಸಿಗಾ 10mg')).toBe(true);
  });

  it('returns false for non-SGLT2 meds', () => {
    expect(hasSGLT2('metformin')).toBe(false);
    expect(hasSGLT2('Ozempic')).toBe(false);
    expect(hasSGLT2('insulin')).toBe(false);
    expect(hasSGLT2('')).toBe(false);
    expect(hasSGLT2(null)).toBe(false);
  });
});

// ─── R66-F3: hasSteroidRegimen multilingual ───────────────────────────────

describe('hasSteroidRegimen multilingual (R66-F3)', () => {
  it('detects Hindi प्रेडनिसोलोन', () => {
    expect(hasSteroidRegimen('प्रेडनिसोलोन 10mg')).toBe(true);
  });

  it('detects Hindi वायसोलोन (Wysolone brand)', () => {
    expect(hasSteroidRegimen('वायसोलोन 10mg')).toBe(true);
  });

  it('detects Telugu ప్రెడ్నిసోలోన్', () => {
    expect(hasSteroidRegimen('ప్రెడ్నిసోలోన్ 10mg')).toBe(true);
  });

  it('detects Kannada ಪ್ರೆಡ್ನಿಸೋಲೋನ್', () => {
    expect(hasSteroidRegimen('ಪ್ರೆಡ್ನಿಸೋಲೋನ್ 10mg')).toBe(true);
  });

  it('still detects English prednisolone', () => {
    expect(hasSteroidRegimen('prednisolone 10mg')).toBe(true);
  });
});

// ─── R67-F5: Glycomet-GP combination drug regex fix ─────────────────────

describe('hasSulfonylurea Glycomet-GP regex (R67-F5)', () => {
  it('detects Glycomet-GP1 (metformin + glimepiride combo)', () => {
    expect(hasSulfonylurea('Glycomet-GP1 2mg BD')).toBe(true);
  });

  it('detects Glycomet-GP2', () => {
    expect(hasSulfonylurea('Glycomet-GP2')).toBe(true);
  });

  it('detects Glycomet-G1 (without P)', () => {
    expect(hasSulfonylurea('Glycomet-G1')).toBe(true);
  });

  it('detects original glimepiride generic', () => {
    expect(hasSulfonylurea('glimepiride 2mg')).toBe(true);
  });

  it('does NOT match unrelated text', () => {
    expect(hasSulfonylurea('paracetamol')).toBe(false);
  });

  it('does NOT match plain Glycomet (without GP)', () => {
    // "Glycomet" alone is metformin only — should NOT match sulfonylurea
    // Note: hasMetformin would catch this separately
    expect(hasSulfonylurea('Glycomet 500mg')).toBe(false);
  });
});

// ─── R68: 9 NEW R42 drug detectors ─────────────────────────────────────────

describe('hasDPP4 (R68)', () => {
  it('detects Januvia (sitagliptin)', () => {
    expect(hasDPP4('Januvia 100mg')).toBe(true);
  });
  it('detects Janumet combo', () => {
    expect(hasDPP4('Janumet 50/1000 BD')).toBe(true);
  });
  it('detects Galvus (vildagliptin)', () => {
    expect(hasDPP4('Galvus 50mg')).toBe(true);
  });
  it('detects Trajenta (linagliptin)', () => {
    expect(hasDPP4('Trajenta 5mg')).toBe(true);
  });
  it('returns false for unrelated', () => {
    expect(hasDPP4('metformin')).toBe(false);
    expect(hasDPP4(null)).toBe(false);
  });
});

describe('hasBromocriptine (R68)', () => {
  it('detects Cycloset', () => {
    expect(hasBromocriptine('Cycloset 0.8mg')).toBe(true);
  });
  it('detects Sicriptin', () => {
    expect(hasBromocriptine('Sicriptin 2.5mg')).toBe(true);
  });
  it('returns false for unrelated', () => {
    expect(hasBromocriptine('metformin')).toBe(false);
  });
});

describe('hasAmylinAnalog (R68)', () => {
  it('detects pramlintide', () => {
    expect(hasAmylinAnalog('pramlintide 60mcg')).toBe(true);
  });
  it('detects Symlin', () => {
    expect(hasAmylinAnalog('Symlin 30 units')).toBe(true);
  });
});

describe('hasAlphaGlucosidaseInhibitor (R68)', () => {
  it('detects acarbose', () => {
    expect(hasAlphaGlucosidaseInhibitor('acarbose 50mg TDS')).toBe(true);
  });
  it('detects voglibose Indian brand Volix', () => {
    expect(hasAlphaGlucosidaseInhibitor('Volix 0.2mg')).toBe(true);
  });
  it('detects Glucobay', () => {
    expect(hasAlphaGlucosidaseInhibitor('Glucobay 50mg')).toBe(true);
  });
});

describe('hasLevodopa (R68)', () => {
  it('detects Syndopa Indian brand', () => {
    expect(hasLevodopa('Syndopa Plus 110')).toBe(true);
  });
  it('detects Tidomet', () => {
    expect(hasLevodopa('Tidomet LS')).toBe(true);
  });
  it('detects generic levodopa', () => {
    expect(hasLevodopa('levodopa carbidopa 25/100')).toBe(true);
  });
});

describe('hasCyclosporine (R68)', () => {
  it('detects Sandimmun', () => {
    expect(hasCyclosporine('Sandimmun 100mg BD')).toBe(true);
  });
  it('detects Panimun', () => {
    expect(hasCyclosporine('Panimun Bioral 100')).toBe(true);
  });
  it('detects tacrolimus', () => {
    expect(hasCyclosporine('tacrolimus 2mg')).toBe(true);
  });
});

describe('hasAntiTB (R68 — R42 Persona 16)', () => {
  it('detects Rifampicin', () => {
    expect(hasAntiTB('Rifampicin 600mg')).toBe(true);
  });
  it('detects RIPE regimen brands', () => {
    expect(hasAntiTB('Akurit-4')).toBe(true);
    expect(hasAntiTB('Rcinex 600')).toBe(true);
  });
  it('detects INH', () => {
    expect(hasAntiTB('isoniazid 300mg')).toBe(true);
  });
});

describe('hasAntifungalAzole (R68 — R42 Persona 17)', () => {
  it('detects Fluconazole', () => {
    expect(hasAntifungalAzole('Fluconazole 150mg')).toBe(true);
  });
  it('detects Forcan Indian brand', () => {
    expect(hasAntifungalAzole('Forcan 150')).toBe(true);
  });
  it('detects Itraconazole', () => {
    expect(hasAntifungalAzole('Itraconazole 100mg')).toBe(true);
  });
});

describe('hasBiologic (R68 — R42 Persona 20)', () => {
  it('detects Infliximab', () => {
    expect(hasBiologic('Infliximab 5mg/kg infusion')).toBe(true);
  });
  it('detects Humira', () => {
    expect(hasBiologic('Humira pen 40mg every 2 weeks')).toBe(true);
  });
  it('detects Enbrel', () => {
    expect(hasBiologic('Enbrel 50mg weekly')).toBe(true);
  });
  it('detects Xeljanz (JAK inhibitor)', () => {
    expect(hasBiologic('Xeljanz 5mg BD')).toBe(true);
  });
});
