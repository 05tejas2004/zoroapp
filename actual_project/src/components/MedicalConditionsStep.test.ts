import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('R98-K: T2D label clarity prevents T1D miscategorization', () => {
  const src = readFileSync(resolve(__dirname, 'MedicalConditionsStep.tsx'), 'utf8');

  it('diabetes label is explicitly "Type 2 Diabetes (T2D)"', () => {
    expect(src).toContain("label: 'Type 2 Diabetes (T2D)'");
    expect(src).not.toContain("label: 'Diabetes / Type 2 Diabetes'");
  });

  it('diabetes hint redirects T1D / LADA patients to medication picker', () => {
    expect(src).toMatch(/Type 1.*T1D.*LADA.*insulin/s);
  });

  it('JSDoc warning block exists explaining the id-vs-label mapping', () => {
    expect(src).toMatch(/R98-K/);
    expect(src).toMatch(/patientGuard\.ts T1D_FASTING/);
  });
});

describe('R99-β: Telugu display layer must not break the English detector contract', () => {
  const src = readFileSync(resolve(__dirname, 'MedicalConditionsStep.tsx'), 'utf8');

  // SAFETY (Rule 3+5): BaselineTestRequisition.generateRequisition() and patientGuard.ts
  // detect conditions via English keyword regex. The `label` field is the value
  // handleContinue() passes downstream — it MUST stay English even though the patient
  // now sees Telugu (rendered from labelLang). These assertions lock that contract so a
  // future "just translate the labels" edit cannot silently disable condition-specific
  // tests (Anti-GAD/Anti-TPO/AMH/FibroScan) or safety archetypes (T1D/CKD3/pregnancy).
  const englishSemanticLabels = [
    'Type 2 Diabetes (T2D)',
    'Thyroid disorder',
    'PCOS / PCOD',
    'Heart disease / Post-MI',
    'Fatty liver / MASLD / NAFLD',
    'High Blood Pressure',
    'Obesity / Overweight',
    'Kidney disease / CKD',
    'Pregnancy',
    'Breastfeeding / Lactating',
  ];

  it('keeps every English semantic label intact (downstream regex contract)', () => {
    for (const label of englishSemanticLabels) {
      expect(src, `English label missing: ${label}`).toContain(`label: '${label}'`);
    }
  });

  it('handleContinue concatenates opt.label (English), never the Telugu labelLang', () => {
    expect(src).toContain('conditionLabels.push(opt.label)');
    expect(src).not.toContain('conditionLabels.push(opt.labelLang');
  });

  it('renders the language-aware display layer (pickLang) for label + hint', () => {
    expect(src).toContain('pickLang(language, opt.labelLang, opt.label)');
    expect(src).toContain('pickLang(language, opt.hintLang, opt.hint)');
  });

  it('provides Telugu display labels with clinical acronyms preserved', () => {
    expect(src).toContain("te: 'టైప్ 2 మధుమేహం (T2D)'");
    expect(src).toContain("te: 'గుండె జబ్బు / Post-MI'");
    expect(src).toContain("te: 'కాలేయంలో కొవ్వు / MASLD / NAFLD'");
    expect(src).toContain("te: 'మూత్రపిండ వ్యాధి / CKD'");
    expect(src).toContain("te: 'అధిక రక్తపోటు'");
    expect(src).toContain("te: 'గర్భం'");
  });

  it('LEAK GUARD: no Hindi (Devanagari) or Kannada glyphs in any te display string', () => {
    // Extract every  te: '...'  display string (labelLang/hintLang). The COPY block key
    // is `te: {` (object) so it is not matched by the quoted-string pattern.
    const teValues = [...src.matchAll(/te:\s*'([^']*)'/g)].map((m) => m[1]);
    const devanagari = /[ऀ-ॿ]/;       // Hindi
    const kannada = /[ಀ-೿]/;          // Kannada
    const telugu = /[ఀ-౿]/;           // Telugu (expected)

    expect(teValues.length).toBeGreaterThan(5);
    expect(teValues.some((v) => telugu.test(v))).toBe(true);
    for (const v of teValues) {
      expect(devanagari.test(v), `Hindi leak in Telugu display string: "${v}"`).toBe(false);
      expect(kannada.test(v), `Kannada leak in Telugu display string: "${v}"`).toBe(false);
    }
  });
});
