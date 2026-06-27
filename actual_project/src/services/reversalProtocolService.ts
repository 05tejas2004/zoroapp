// ─────────────────────────────────────────────────────────────────────────────
// Reversal Protocol Service — 30-Day Phased Plan from Medical Metrics
// Phase 1 Clean (Day 1–10), Phase 2 Heal (Day 11–20), Phase 3 Maintain (Day 21–30)
// Per Dr. Srinivas's "Heal From The Root" 90-day framework, compressed to 30 days
// for the first-cycle reversal protocol.
// ─────────────────────────────────────────────────────────────────────────────

import { analyzeMetrics, type MetricInput, type IdentifiedCondition, type ConditionId } from '../data/conditionRules';
import { findRecipe, type Recipe } from '../data/recipes';
import { LESSONS, type DailyLesson } from '../data/lessons';

export type PhaseId = 'clean' | 'heal' | 'maintain';

export interface ProtocolPhase {
  id: PhaseId;
  title: { en: string; hi: string };
  dayRange: { start: number; end: number };
  focus: { en: string; hi: string };
  whatHappens: { en: string; hi: string };
  dailyInstructions: { en: string[]; hi: string[] };
  recommendedJuices: Recipe[];
  pinnedLessons: DailyLesson[];
  warnings?: { en: string; hi: string };
}

export interface ReversalProtocol {
  id: string;
  generatedOn: string; // ISO date
  metrics: MetricInput;
  identifiedConditions: IdentifiedCondition[];
  summary: { en: string; hi: string };
  totalDuration: number; // days
  phases: ProtocolPhase[];
  expectedOutcome: { en: string; hi: string };
  monitoringSchedule: { en: string[]; hi: string[] };
  disclaimer: { en: string; hi: string };
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function uniqueLessons(days: number[]): DailyLesson[] {
  const unique = Array.from(new Set(days)).sort((a, b) => a - b);
  return unique
    .map((d) => LESSONS.find((l) => l.day === d))
    .filter((l): l is DailyLesson => l !== undefined);
}

function uniqueJuices(ids: string[]): Recipe[] {
  return Array.from(new Set(ids))
    .map((id) => findRecipe(id))
    .filter((r): r is Recipe => r !== undefined);
}

// ─── Renal (CKD) potassium safety ───────────────────────────────────────────
// CKD / reduced kidney function → potassium MUST be limited (hyperkalemia can
// cause fatal cardiac arrhythmia). These therapeutic juices are leafy-green /
// celery / beetroot / coconut-water heavy = high potassium, so they are withheld
// when renal concern is present. Verified by ingredient review of data/recipes.ts.
const HIGH_K_JUICE_IDS = new Set<string>([
  'potassium_juice', 'kidney_flush', 'general_tonic', 'water_cleanser',
  'calcium_magnesium', 'cleansing_energy', 'personal_v8', 'blood_builder',
  'allergy_cleanser', 'green_kashay',
]);

// Mirrors hasRenalConcern() in supplementPrescriptionEngine.ts. The kidney_stress
// condition is raised by analyzeMetrics() when creatinine > 1.2 mg/dL or urea > 40.
function hasRenalConcern(metrics: MetricInput, conditions: IdentifiedCondition[]): boolean {
  if (conditions.some((c) => c.id === 'kidney_stress')) return true;
  if (metrics.creatinine !== undefined && metrics.creatinine > 1.2) return true;
  if (metrics.urea !== undefined && metrics.urea > 40) return true;
  return false;
}

// Drop high-potassium juices for renal patients; guarantee a low-K fallback (ash gourd).
function renalSafeJuices(ids: string[], renalConcern: boolean): string[] {
  if (!renalConcern) return ids;
  const safe = ids.filter((id) => !HIGH_K_JUICE_IDS.has(id));
  if (!safe.includes('ash_gourd_juice')) safe.unshift('ash_gourd_juice');
  return safe;
}

const RENAL_JUICE_WARNING = {
  en: 'KIDNEY SAFETY: Your labs suggest reduced kidney function, so high-potassium juices (leafy greens, celery, beetroot, coconut water) have been withheld from this plan — excess potassium is dangerous for weak kidneys (hyperkalemia → heart-rhythm risk). Use only the juices shown here, and confirm every juice with Dr. Srinivas or your nephrologist before starting.',
  hi: 'किडनी सुरक्षा: आपकी labs के अनुसार किडनी function कम है, इसलिए high-potassium juices (हरी पत्तेदार सब्ज़ियाँ, celery, चुकंदर, नारियल पानी) इस plan से हटा दिए गए हैं — कमज़ोर किडनी के लिए ज़्यादा potassium ख़तरनाक है (hyperkalemia → हृदय-गति जोखिम)। केवल यहाँ दिखाए गए juices ही लें, और कोई भी juice शुरू करने से पहले डॉ. श्रीनिवास या nephrologist से पुष्टि करें।',
};

function withRenalWarning(
  base: { en: string; hi: string } | undefined,
  renalConcern: boolean,
): { en: string; hi: string } | undefined {
  if (!renalConcern) return base;
  if (!base) return RENAL_JUICE_WARNING;
  return {
    en: `${base.en}\n\n${RENAL_JUICE_WARNING.en}`,
    hi: `${base.hi}\n\n${RENAL_JUICE_WARNING.hi}`,
  };
}

function severityRank(s: 'mild' | 'moderate' | 'severe'): number {
  return s === 'severe' ? 3 : s === 'moderate' ? 2 : 1;
}

// ─── Phase Builders ─────────────────────────────────────────────────────────

function buildCleanPhase(conditions: IdentifiedCondition[], renalConcern: boolean): ProtocolPhase {
  const allLessonDays = conditions.flatMap((c) => c.pinnedLessonDays);
  const allJuiceIds = conditions.flatMap((c) => c.recommendedJuices);
  const cleanLessonDays = [1, 3, 4, 6, ...allLessonDays.filter((d) => d <= 10)];

  return {
    id: 'clean',
    title: { en: 'Phase 1 — CLEAN', hi: 'चरण 1 — सफाई' },
    dayRange: { start: 1, end: 10 },
    focus: {
      en: 'Eliminate inflammatory inputs. Activate gut healing. Open the cleansing pathways.',
      hi: 'सूजन के स्रोत हटाएँ। आँत की healing शुरू करें। शरीर के सफाई रास्ते खोलें।',
    },
    whatHappens: {
      en: 'In the first 10 days, the body releases stored toxins, rebalances electrolytes, and gut bacteria begin to reset. Energy may dip on Day 2–4 (the "carb withdrawal" window) — this is normal. By Day 7, most patients report better sleep and clearer mornings.',
      hi: 'पहले 10 दिन में शरीर जमा toxins निकालता है, electrolytes संतुलित होते हैं, और gut bacteria reset होने लगते हैं। Day 2–4 में ऊर्जा गिर सकती है (carb withdrawal) — यह सामान्य है। Day 7 तक अधिकतर मरीज़ बेहतर नींद और साफ़ सुबह बताते हैं।',
    },
    dailyInstructions: {
      en: [
        'Eliminate ALL: refined carbs (rice, wheat, maida, sugar), refined seed oils, packaged foods, alcohol, tea/coffee with sugar.',
        'Switch to the daily protocol: 6 morning liquid options → morning protein window (Probiotic Milk or Zero-Carb) → liquid phase → lunch (70% veg + protein + ghee) → Green Kashay → zero-carb dinner before 8 PM.',
        'Sleep before 10 PM EVERY night — even if work is incomplete.',
        '30-min morning walk in direct sunlight.',
        'Mineral drops in water — frequent throughout the day.',
        'NO snacking. NO cheat meals. NO exceptions.',
      ],
      hi: [
        'पूरी तरह बंद: refined carbs (चावल, गेहूं, मैदा, चीनी), refined seed oil, packaged food, शराब, चीनी वाली चाय/कॉफ़ी।',
        'दैनिक protocol अपनाएँ: 6 morning liquid → morning protein → liquid phase → lunch (70% सब्ज़ी + protein + घी) → Green Kashay → 8 बजे से पहले zero-carb dinner।',
        'हर रात 10 बजे से पहले सोएं — काम अधूरा भी हो तो।',
        'सुबह 30 मिनट सीधी धूप में चलें।',
        'पानी में Mineral drops — दिनभर।',
        'कोई snacking नहीं। कोई cheat नहीं। कोई exception नहीं।',
      ],
    },
    recommendedJuices: uniqueJuices(
      renalSafeJuices(['ash_gourd_juice', 'general_tonic', 'kidney_flush', ...allJuiceIds], renalConcern),
    ).slice(0, 6),
    pinnedLessons: uniqueLessons(cleanLessonDays).slice(0, 5),
    warnings: withRenalWarning({
      en: 'Day 2–4 may bring "keto flu" symptoms — fatigue, headache, irritability. Push through with electrolytes (lemon + rock salt water). If you have diabetes on insulin/sulfonylurea, adjust dosing with your physician BEFORE Day 1 to avoid hypoglycemia.',
      hi: 'Day 2–4 में "keto flu" लक्षण आ सकते हैं — थकान, सिरदर्द, चिड़चिड़ापन। Electrolytes (नींबू + सेंधा नमक पानी) से निकालें। यदि diabetes में insulin/sulfonylurea ले रहे हैं — Day 1 से पहले डॉक्टर से dosing adjust करवाएँ ताकि hypoglycemia न हो।',
    }, renalConcern),
  };
}

function buildHealPhase(conditions: IdentifiedCondition[], renalConcern: boolean): ProtocolPhase {
  const allLessonDays = conditions.flatMap((c) => c.pinnedLessonDays);
  const allJuiceIds = conditions.flatMap((c) => c.recommendedJuices);
  const healLessonDays = [12, 18, ...allLessonDays.filter((d) => d > 10 && d <= 25)];

  return {
    id: 'heal',
    title: { en: 'Phase 2 — HEAL', hi: 'चरण 2 — Healing' },
    dayRange: { start: 11, end: 20 },
    focus: {
      en: 'Deep repair begins. Insulin sensitivity returns. Lab values start shifting.',
      hi: 'गहरी मरम्मत शुरू। Insulin sensitivity वापस। Lab values बदलने लगती हैं।',
    },
    whatHappens: {
      en: 'By Day 11, the gut lining is repairing rapidly, fat-burning is the default fuel, and most patients see weight loss of 2–4 kg by Day 20. Sleep deepens. Energy is steady through the day. This is when lab values start to visibly improve — recheck at Day 20 if possible.',
      hi: 'Day 11 तक gut की lining तेज़ी से ठीक हो रही, वसा-जलाना default ईंधन हो जाता है, और Day 20 तक अधिकतर मरीज़ 2–4 kg वज़न कम देखते हैं। नींद गहरी होती है। दिनभर ऊर्जा स्थिर रहती है। Lab values दिखने लगती हैं — Day 20 पर recheck कर सकते हैं।',
    },
    dailyInstructions: {
      en: [
        'Extend fasting window: aim for 14–16 hours between dinner and breakfast.',
        'Add resistance training 3x/week (any form — bodyweight, bands, weights).',
        'Daily therapeutic juice rotation based on your conditions (see below).',
        'Continue strict 8:30 PM sleep window.',
        'Lab recheck at Day 20 if feasible (HbA1c won\'t show full change yet but fasting glucose, triglycerides, ALT/AST will).',
        'Begin tracking weekly progress photos for motivation.',
      ],
      hi: [
        'उपवास window बढ़ाएँ: dinner और breakfast के बीच 14–16 घंटे।',
        'हफ़्ते में 3 बार resistance training (कोई भी — bodyweight, bands, weights)।',
        'अपनी स्थितियों के अनुसार daily therapeutic juice रोटेशन (नीचे देखें)।',
        'सख़्त 8:30 PM sleep window जारी।',
        'Day 20 पर lab recheck यदि संभव (HbA1c पूरा नहीं दिखेगा, पर fasting glucose, triglycerides, ALT/AST बदलेंगे)।',
        'Weekly progress photos से motivation बनाए रखें।',
      ],
    },
    recommendedJuices: uniqueJuices(
      renalSafeJuices([...allJuiceIds, 'cleansing_energy', 'green_kashay'], renalConcern),
    ).slice(0, 6),
    pinnedLessons: uniqueLessons(healLessonDays).slice(0, 5),
    warnings: withRenalWarning(undefined, renalConcern),
  };
}

function buildMaintainPhase(conditions: IdentifiedCondition[], renalConcern: boolean): ProtocolPhase {
  const allLessonDays = conditions.flatMap((c) => c.pinnedLessonDays);
  const allJuiceIds = conditions.flatMap((c) => c.recommendedJuices);
  const maintainLessonDays = [24, 30, ...allLessonDays.filter((d) => d > 20)];

  return {
    id: 'maintain',
    title: { en: 'Phase 3 — MAINTAIN', hi: 'चरण 3 — स्थिरता' },
    dayRange: { start: 21, end: 30 },
    focus: {
      en: 'Stabilize gains. Address medication tapering with physician. Build lifelong habits.',
      hi: 'लाभ स्थिर करें। दवा कम करने के लिए डॉक्टर से बात करें। आजीवन आदतें बनाएँ।',
    },
    whatHappens: {
      en: 'By Day 21, the protocol feels natural — not restrictive. Cravings have faded. Energy is high and steady. THIS IS THE PHASE TO WORK WITH YOUR PHYSICIAN ON MEDICATION ADJUSTMENT (especially diabetes medications, BP medications, statins) — these often need to be reduced as the body heals.',
      hi: 'Day 21 तक protocol natural लगने लगता है — restrictive नहीं। Cravings चली जाती हैं। ऊर्जा स्थिर। यही समय है डॉक्टर के साथ MEDICATION ADJUSTMENT पर काम करने का (खासकर diabetes, BP, statins की दवाएँ) — शरीर ठीक होते जैसे ये कम करनी पड़ती हैं।',
    },
    dailyInstructions: {
      en: [
        'Maintain all Phase 2 habits — no relaxation yet.',
        'Re-check key labs at Day 30: HbA1c, lipids, ALT/AST, fasting glucose.',
        'IMPORTANT: Work with your physician to taper medications as labs improve — DO NOT self-discontinue.',
        'Begin planning the next 30-day cycle (Phase 1 Heal continuation if labs not fully normalized, or Maintenance protocol if normalized).',
        'Consider supervised liver/kidney cleanse with Dr. Srinivas if recommended (Day 25–30 window per book).',
      ],
      hi: [
        'सारी Phase 2 आदतें जारी — अभी ढील नहीं।',
        'Day 30 पर key labs recheck: HbA1c, lipids, ALT/AST, fasting glucose।',
        'महत्वपूर्ण: डॉक्टर के साथ medication tapering करें जब labs सुधरें — खुद से बंद न करें।',
        'अगला 30-दिन cycle plan करें (अगर labs पूरे normal नहीं तो Heal phase जारी, normal तो Maintenance)।',
        'डॉक्टर श्रीनिवास की निगरानी में liver/kidney cleanse पर विचार (Day 25–30 window per book)।',
      ],
    },
    recommendedJuices: uniqueJuices(
      renalSafeJuices([...allJuiceIds, 'general_tonic', 'cleansing_energy'], renalConcern),
    ).slice(0, 6),
    pinnedLessons: uniqueLessons(maintainLessonDays).slice(0, 5),
    warnings: withRenalWarning(undefined, renalConcern),
  };
}

// ─── Main Generator ─────────────────────────────────────────────────────────

export function generateReversalProtocol(
  metrics: MetricInput,
  patientName?: string
): ReversalProtocol {
  const conditions = analyzeMetrics(metrics);
  // Sort by severity, severe first
  conditions.sort((a, b) => severityRank(b.severity) - severityRank(a.severity));

  // BLOCKER fix (deep-audit 5.1): withhold high-potassium juices from CKD / renal patients
  const renalConcern = hasRenalConcern(metrics, conditions);

  const conditionNames = conditions
    .map((c) => c.id.replace(/_/g, ' '))
    .join(', ');

  const summary = {
    en: `${patientName ? `${patientName}, your ` : 'Your '}30-day reversal protocol targets: ${conditionNames}. The plan follows Dr. Srinivas Patel Punyala's "Heal From The Root" framework — a phased approach: Phase 1 CLEAN (Day 1–10) eliminates the root drivers, Phase 2 HEAL (Day 11–20) repairs the underlying systems, and Phase 3 MAINTAIN (Day 21–30) stabilizes the gains and works with your physician on medication adjustment.`,
    hi: `${patientName ? `${patientName}, आपका ` : 'आपका '}30-दिन का reversal protocol लक्षित करता है: ${conditionNames}। यह योजना डॉ. श्रीनिवास पटेल पुण्याला की "Heal From The Root" framework पर आधारित है — चरण 1 CLEAN (Day 1–10) में जड़ कारण हटाते हैं, चरण 2 HEAL (Day 11–20) में अंदरूनी systems ठीक होती हैं, और चरण 3 MAINTAIN (Day 21–30) में लाभ स्थिर होते हैं और डॉक्टर के साथ medication adjustment होता है।`,
  };

  const phases: ProtocolPhase[] = [
    buildCleanPhase(conditions, renalConcern),
    buildHealPhase(conditions, renalConcern),
    buildMaintainPhase(conditions, renalConcern),
  ];

  const allExpectedChanges = conditions.map((c) => `• ${c.id.replace(/_/g, ' ')}: ${c.expectedLabChange.en}`).join('\n');
  const allExpectedChangesHi = conditions.map((c) => `• ${c.id.replace(/_/g, ' ')}: ${c.expectedLabChange.hi}`).join('\n');

  return {
    id: `protocol_${Date.now()}`,
    generatedOn: new Date().toISOString(),
    metrics,
    identifiedConditions: conditions,
    summary,
    totalDuration: 30,
    phases,
    expectedOutcome: {
      en: `Expected lab changes by Day 30:\n${allExpectedChanges}\n\nNote: These are typical ranges from Dr. Srinivas's clinical experience and supporting research. Individual response varies based on adherence, age, duration of underlying condition, and starting severity.`,
      hi: `Day 30 तक अपेक्षित lab बदलाव:\n${allExpectedChangesHi}\n\nनोट: ये डॉ. श्रीनिवास के clinical अनुभव और शोध की सामान्य ranges हैं। व्यक्तिगत प्रतिक्रिया adherence, उम्र, बीमारी की अवधि, और शुरुआती severity पर निर्भर है।`,
    },
    monitoringSchedule: {
      en: [
        'Day 1 (Baseline): Document starting labs, weight, BP, energy/sleep ratings (1–10).',
        'Day 10 (End of Phase 1): Weight, BP, fasting glucose, sleep/energy ratings. Photo.',
        'Day 20 (End of Phase 2): Full lab recheck if possible — HbA1c, lipids, ALT/AST. Weight, BP, photo.',
        'Day 30 (End of Phase 3): Full lab recheck. Photo. Plan next 30-day cycle with physician.',
      ],
      hi: [
        'Day 1 (Baseline): शुरुआती labs, वज़न, BP, energy/sleep ratings (1–10) नोट करें।',
        'Day 10 (Phase 1 के अंत में): वज़न, BP, fasting glucose, sleep/energy ratings। Photo।',
        'Day 20 (Phase 2 के अंत में): यदि संभव तो पूरा lab recheck — HbA1c, lipids, ALT/AST। वज़न, BP, photo।',
        'Day 30 (Phase 3 के अंत में): पूरा lab recheck। Photo। डॉक्टर के साथ अगला 30-दिन cycle plan।',
      ],
    },
    disclaimer: {
      en: 'This protocol is generated from the encoded clinical rules in Dr. Srinivas\'s "Heal From The Root" framework. It is educational and does NOT replace your physician\'s care. If you are on insulin, sulfonylureas, BP medications, or lipid-lowering therapy, you MUST coordinate medication adjustment with your treating physician BEFORE Day 1 — these doses often need to drop as the protocol takes effect, and unadjusted doses can cause dangerous hypoglycemia or hypotension. Stop the protocol immediately and seek medical care if you experience severe symptoms.',
      hi: 'यह protocol डॉ. श्रीनिवास की "Heal From The Root" framework के नियमों से बनाया गया है। यह शैक्षिक है और आपके डॉक्टर के इलाज का विकल्प नहीं है। यदि आप insulin, sulfonylureas, BP की दवाएँ, या lipid-lowering therapy पर हैं — Day 1 से पहले अपने इलाज करने वाले डॉक्टर से medication adjustment ज़रूर करवाएँ। Protocol लेने पर ये doses अक्सर कम करनी पड़ती हैं, बिना adjustment से dangerous hypoglycemia या hypotension हो सकता है। गंभीर लक्षण दिखें तो तुरंत protocol रोकें और चिकित्सा सहायता लें।',
    },
  };
}
