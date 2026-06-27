// Runtime proof of the CKD high-K juice BLOCKER fix.
import { generateReversalProtocol } from '../services/reversalProtocolService';

const HIGH_K = ['potassium_juice','kidney_flush','general_tonic','water_cleanser','calcium_magnesium','cleansing_energy','personal_v8','blood_builder','allergy_cleanser','green_kashay'];

// CKD patient: creatinine 2.0 → kidney_stress condition → renalConcern true
const ckd = generateReversalProtocol({ creatinine: 2.0, hba1c: 8.0, fastingGlucose: 160 } as any, 'Test CKD');
const ckdIds = [...new Set(ckd.phases.flatMap(p => p.recommendedJuices.map((j: any) => j.id)))];
const leaked = ckdIds.filter(id => HIGH_K.includes(id));
const warn = ckd.phases.some(p => p.warnings?.en?.includes('KIDNEY SAFETY'));
console.log('--- CKD patient (creatinine 2.0) ---');
console.log('juices offered:', ckdIds.join(', ') || '(none)');
console.log('HIGH-K leaked (must be NONE):', leaked.length ? '❌ ' + leaked.join(', ') : '✅ NONE');
console.log('renal warning shown:', warn ? '✅ YES' : '❌ NO');

// Normal patient: creatinine 0.9 → no renal → high-K juices allowed
const norm = generateReversalProtocol({ creatinine: 0.9, hba1c: 8.0, fastingGlucose: 160 } as any, 'Test Normal');
const normIds = [...new Set(norm.phases.flatMap(p => p.recommendedJuices.map((j: any) => j.id)))];
console.log('--- Normal patient (creatinine 0.9) ---');
console.log('juices offered:', normIds.join(', ') || '(none)');
console.log('high-K present (expected, not over-filtered):', normIds.some(id => HIGH_K.includes(id)) ? '✅ yes' : '⚠️ no');
console.log('normal renal warning (must be absent):', norm.phases.some(p => p.warnings?.en?.includes('KIDNEY SAFETY')) ? '❌ present' : '✅ absent');
