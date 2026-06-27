// ─────────────────────────────────────────────────────────────────────────────
// reflectionInsights.ts — Deterministic insights engine that reads the
// patient's 15 onboarding reflection answers and produces personalised
// Day-1 suggestions.
//
// Sir's directive (2026-05-16): the 15 introspective questions are not
// "data we collect and forget" — they must produce *immediate clinical value*
// on the Dashboard.
//
// R99-α-2b (2026-05-29 night) — MULTILINGUAL refactor:
// Sir caught that the Reveal screen showed Hindi insights to Telugu users.
// All insight content now uses LangString (hi/en/te/kn) with Sir's author voice
// code-switching pattern.
// R112 (2026-06-03 overnight) — Kannada (kn) strings ADDED for all 5 insights
// + the summariseReflection helper (te-referenced; every English code-switch term
// — Blood Sugar Pattern, insulin resistance, HbA1c lab test, vegetable oils,
// Protocol, Family Mode, Genes — preserved exactly). Fixes the active Rule 12
// violation where kn users were silently shown the English fallback.
// ⚠️ Sir: please review the kn WORDING in the morning (Rule 7).
//
// 5 deterministic clusters detected:
//
//   1. INSULIN-RESISTANCE PATTERN
//      Triggers: ≥2 of [Q3 tiredness, Q4 hunger-after-eating, Q5 cravings,
//                       Q9 often-low-energy]
//      Action:   Suggest HbA1c lab + view Insulin Resistance lesson
//
//   2. SLEEP-STRESS CORTISOL CLUSTER
//      Triggers: ≥2 of [Q6 sleep-belief, Q8 stress-impact, Q12 screen-impact]
//      Action:   9:30 PM sleep window + evening pranayama protocol
//
//   3. HIDDEN-VEGETABLE-OILS PARADOX
//      Triggers: Q7 home-food-paradox = affirmative AND
//                Q11 traditional-wisdom = affirmative
//      Action:   "Vegetable Oils" lesson + cooking-oil audit
//
//   4. FAMILY-EMPOWERMENT MINDSET
//      Triggers: Q13 family-lifestyle = affirmative
//      Action:   Family Mode + "Genes are not destiny" lesson
//
//   5. WISDOM-SEEKER PROFILE
//      Triggers: Q14 anti-fear = affirmative AND
//                Q11 traditional-wisdom = affirmative
//      Action:   Unlock full lessons archive · evidence-first guidance
//
// NO AI · NO API · purely deterministic boolean logic.
// All copy follows Sir's author voice code-switching pattern.
// ─────────────────────────────────────────────────────────────────────────────

import type { ReflectionAnswers } from '../types/patientProfile';
import { loadReflectionAnswers } from '../utils/reflectionAnswersStorage';
import type { LangString, AppLang } from '../data/onboardingTranslations';
import { t } from '../data/onboardingTranslations';

export type InsightCategory =
  | 'insulin_resistance'
  | 'cortisol_stress'
  | 'hidden_oils'
  | 'family_empowerment'
  | 'wisdom_seeker';

/**
 * A single Day-1 insight surfaced to the patient.
 * Designed to render as a card on the Dashboard / Reveal screen.
 *
 * R99-α-2b: title/description/actionLabel now multilingual via LangString.
 */
export interface ReflectionInsight {
  /** Stable string id for React keys. */
  id: string;

  /** Cluster category — drives the icon + colour theme on the card. */
  category: InsightCategory;

  /** Multilingual headline (4-6 words). */
  title: LangString;

  /** Multilingual empathetic 1-2 sentence explanation. */
  description: LangString;

  /** Decorative emoji shown beside the title. */
  emoji: string;

  /** Multilingual call-to-action button label. */
  actionLabel: LangString;

  /** ActiveTab id from App.tsx that the action button navigates to. */
  actionTarget: string;

  /** 1 = critical · 2 = important · 3 = informational (rendering order). */
  priority: 1 | 2 | 3;

  /** Brief evidence/clinical reason — English only (developer audit field). */
  reason: string;
}

// ─── Internal helpers ───────────────────────────────────────────────────────

function isAffirmative(v: ReflectionAnswers[keyof ReflectionAnswers]): boolean {
  return v === 'affirmative';
}

function countAffirmative(values: Array<ReflectionAnswers[keyof ReflectionAnswers]>): number {
  return values.filter(isAffirmative).length;
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Run the deterministic insight engine on a set of reflection answers.
 *
 * Pure function — same input always produces same output (no Math.random,
 * no Date.now in the result). Returns insights ordered by priority ascending
 * (so critical insights render first).
 *
 * @param answers - Reflection answers; if omitted, loaded from localStorage.
 */
export function deriveInsights(answers?: ReflectionAnswers): ReflectionInsight[] {
  const a = answers ?? loadReflectionAnswers();
  const insights: ReflectionInsight[] = [];

  // ── 1. INSULIN-RESISTANCE PATTERN ──────────────────────────────────────
  const insulinScore = countAffirmative([
    a.q3_tiredness,
    a.q4_hunger_after_eating,
    a.q5_cravings,
    a.q9_energy_stability, // affirmative = "अक्सर low" by design
  ]);
  if (insulinScore >= 2) {
    insights.push({
      id: 'insight_insulin_resistance',
      category: 'insulin_resistance',
      emoji: '🩸',
      title: {
        hi: 'Blood Sugar Pattern संदिग्ध',
        en: 'Blood Sugar Pattern Worth Checking',
        te: 'Blood Sugar Pattern పరిశీలించాలి',
        kn: 'Blood Sugar Pattern ಪರಿಶೀಲಿಸಬೇಕು',
      },
      description: {
        hi: 'थकान, बार-बार भूख, cravings और low energy — यह pattern insulin resistance के शुरुआती संकेत हो सकते हैं। HbA1c lab test से इसे simply confirm किया जा सकता है।',
        en: 'Tiredness, frequent hunger, cravings and low energy — this pattern can be early signals of insulin resistance. HbA1c lab test can simply confirm it.',
        te: 'అలసట, తరచూ ఆకలి, కోరికలు మరియు తక్కువ శక్తి — ఇవి insulin resistance ప్రారంభ సంకేతాలు కావచ్చు. HbA1c lab test తో సులభంగా నిర్ధారించవచ్చు.',
        kn: 'ಆಯಾಸ, ಪದೇಪದೇ ಹಸಿವು, ಕಡುಬಯಕೆ ಮತ್ತು ಕಡಿಮೆ ಶಕ್ತಿ — ಇವು insulin resistance ನ ಆರಂಭಿಕ ಸಂಕೇತಗಳಾಗಿರಬಹುದು. HbA1c lab test ಮೂಲಕ ಇದನ್ನು ಸುಲಭವಾಗಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಬಹುದು.',
      },
      actionLabel: {
        hi: 'Labs जोड़ें',
        en: 'Add Lab Values',
        te: 'Lab Values చేర్చండి',
        kn: 'Lab Values ಸೇರಿಸಿ',
      },
      actionTarget: 'lab_intake',
      priority: 1,
      reason:
        `${insulinScore} of 4 insulin-resistance signals flagged (Q3 tiredness, Q4 post-meal hunger, Q5 cravings, Q9 low energy).`,
    });
  }

  // ── 2. SLEEP-STRESS CORTISOL CLUSTER ───────────────────────────────────
  const stressScore = countAffirmative([
    a.q6_sleep_belief,
    a.q8_stress_impact,
    a.q12_screen_impact,
  ]);
  if (stressScore >= 2) {
    insights.push({
      id: 'insight_cortisol_stress',
      category: 'cortisol_stress',
      emoji: '🌙',
      title: {
        hi: 'नींद-तनाव cluster',
        en: 'Sleep & Stress Pattern',
        te: 'నిద్ర & ఒత్తిడి నమూనా',
        kn: 'ನಿದ್ರೆ & ಒತ್ತಡ ನಮೂನೆ',
      },
      description: {
        hi: 'आप नींद और stress के असर को समझते हैं — यह बहुत बड़ी awareness है। 9:30 PM की sleep window और शाम का pranayama आपकी journey में मदद करेगा।',
        en: 'You understand the impact of sleep and stress — that is a big awareness. A 9:30 PM sleep window and evening pranayama will help your journey.',
        te: 'మీరు నిద్ర మరియు ఒత్తిడి ప్రభావాన్ని అర్థం చేసుకున్నారు — ఇది చాలా పెద్ద అవగాహన. 9:30 PM నిద్ర సమయం మరియు సాయంత్రం ప్రాణాయామం మీ ప్రయాణంలో సహాయపడతాయి.',
        kn: 'ನೀವು ನಿದ್ರೆ ಮತ್ತು ಒತ್ತಡದ ಪ್ರಭಾವವನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೀರಿ — ಇದು ತುಂಬಾ ದೊಡ್ಡ ಅರಿವು. 9:30 PM ನಿದ್ರೆಯ ಸಮಯ ಮತ್ತು ಸಂಜೆಯ ಪ್ರಾಣಾಯಾಮ ನಿಮ್ಮ ಪ್ರಯಾಣದಲ್ಲಿ ಸಹಾಯ ಮಾಡುತ್ತವೆ.',
      },
      actionLabel: {
        hi: 'Protocol देखें',
        en: 'View Protocol',
        te: 'విధానం చూడండి',
        kn: 'Protocol ನೋಡಿ',
      },
      actionTarget: 'journey',
      priority: 2,
      reason:
        `${stressScore} of 3 sleep-stress markers flagged (Q6 sleep, Q8 stress, Q12 screen-time).`,
    });
  }

  // ── 3. HIDDEN-VEGETABLE-OILS PARADOX ───────────────────────────────────
  if (isAffirmative(a.q7_home_food_paradox) && isAffirmative(a.q11_traditional_wisdom)) {
    insights.push({
      id: 'insight_hidden_oils',
      category: 'hidden_oils',
      emoji: '🛢️',
      title: {
        hi: 'घर के खाने का छुपा सच',
        en: 'Home Food Paradox · Hidden Oils',
        te: 'ఇంటి ఆహార వైరుధ్యం · దాగిన నూనెలు',
        kn: 'ಮನೆ ಊಟದ ವೈರುಧ್ಯ · ಅಡಗಿರುವ ಎಣ್ಣೆಗಳು',
      },
      description: {
        hi: 'घर का खाना healthy होना चाहिए — लेकिन अक्सर modern vegetable oils (refined sunflower, soybean, palm) इसका असली कारण होते हैं। आपकी traditional wisdom की समझ इसे आसानी से fix कर सकती है।',
        en: 'Home food should be healthy — but often modern vegetable oils (refined sunflower, soybean, palm) are the real cause. Your traditional wisdom understanding can easily fix this.',
        te: 'ఇంటి ఆహారం ఆరోగ్యకరంగా ఉండాలి — కానీ చాలాసార్లు ఆధునిక vegetable oils (refined sunflower, soybean, palm) దీని అసలు కారణం. మీ సాంప్రదాయ జ్ఞానమే దీన్ని సులభంగా సరిచేయగలదు.',
        kn: 'ಮನೆಯ ಊಟ ಆರೋಗ್ಯಕರವಾಗಿರಬೇಕು — ಆದರೆ ಹಲವು ಬಾರಿ ಆಧುನಿಕ vegetable oils (refined sunflower, soybean, palm) ಇದರ ನಿಜವಾದ ಕಾರಣ. ನಿಮ್ಮ ಸಾಂಪ್ರದಾಯಿಕ ಜ್ಞಾನವೇ ಇದನ್ನು ಸುಲಭವಾಗಿ ಸರಿಪಡಿಸಬಲ್ಲದು.',
      },
      actionLabel: {
        hi: 'Lesson पढ़ें',
        en: 'Read Oils Lesson',
        te: 'నూనెల పాఠం చదవండి',
        kn: 'ಎಣ್ಣೆಗಳ ಪಾಠ ಓದಿ',
      },
      actionTarget: 'lessons',
      priority: 2,
      reason:
        'Q7 home-food-paradox + Q11 traditional-wisdom both affirmative — patient is primed for the oils-audit lesson.',
    });
  }

  // ── 4. FAMILY-EMPOWERMENT MINDSET ──────────────────────────────────────
  if (isAffirmative(a.q13_family_lifestyle)) {
    insights.push({
      id: 'insight_family_empowerment',
      category: 'family_empowerment',
      emoji: '👪',
      title: {
        hi: 'Genes आपका Destiny नहीं हैं',
        en: 'Genes Are Not Destiny',
        te: 'జన్యువులు మీ విధి కాదు',
        kn: 'Genes ನಿಮ್ಮ ವಿಧಿಯಲ್ಲ',
      },
      description: {
        hi: 'आप मानते हैं कि lifestyle से family pattern बदल सकता है — यह empowering belief है। आपकी journey आपके बच्चों के लिए भी एक gift है।',
        en: 'You believe lifestyle can change family pattern — this is an empowering belief. Your journey is also a gift to your children.',
        te: 'జీవనశైలితో కుటుంబ నమూనాను మార్చవచ్చని మీరు నమ్ముతారు — ఇది శక్తినిచ్చే నమ్మకం. మీ ప్రయాణం మీ పిల్లల కోసం కూడా ఒక బహుమతి.',
        kn: 'ಜೀವನಶೈಲಿಯಿಂದ ಕುಟುಂಬದ ನಮೂನೆಯನ್ನು ಬದಲಾಯಿಸಬಹುದು ಎಂದು ನೀವು ನಂಬುತ್ತೀರಿ — ಇದು ಶಕ್ತಿ ತುಂಬುವ ನಂಬಿಕೆ. ನಿಮ್ಮ ಪ್ರಯಾಣ ನಿಮ್ಮ ಮಕ್ಕಳಿಗೂ ಒಂದು ಕೊಡುಗೆ.',
      },
      actionLabel: {
        hi: 'Family Mode',
        en: 'Open Family Mode',
        te: 'Family Mode తెరవండి',
        kn: 'Family Mode ತೆರೆಯಿರಿ',
      },
      actionTarget: 'family_mode',
      priority: 3,
      reason: 'Q13 family-lifestyle affirmative — patient holds the empowerment belief.',
    });
  }

  // ── 5. WISDOM-SEEKER PROFILE ───────────────────────────────────────────
  if (isAffirmative(a.q14_anti_fear) && isAffirmative(a.q11_traditional_wisdom)) {
    insights.push({
      id: 'insight_wisdom_seeker',
      category: 'wisdom_seeker',
      emoji: '💡',
      title: {
        hi: 'समझदारी · डर नहीं',
        en: 'Clear Guidance · No Fear',
        te: 'స్పష్టమైన మార్గదర్శనం · భయం లేదు',
        kn: 'ಸ್ಪಷ್ಟ ಮಾರ್ಗದರ್ಶನ · ಭಯವಿಲ್ಲ',
      },
      description: {
        hi: 'आप fear-based content नहीं चाहते — यह आपकी सबसे बड़ी ताकत है। हमारी सारी lessons evidence-based और practical हैं — कोई scare tactics नहीं।',
        en: "You don't want fear-based content — that's your biggest strength. All our lessons are evidence-based and practical — no scare tactics.",
        te: 'మీకు భయపెట్టే సమాచారం వద్దు — ఇది మీ అతిపెద్ద శక్తి. మా పాఠాలు అన్నీ ఆధారాలతో కూడినవి మరియు ఆచరణాత్మకం — భయపెట్టే ఎత్తుగడలు ఏవీ లేవు.',
        kn: 'ನಿಮಗೆ ಭಯ ಹುಟ್ಟಿಸುವ ಮಾಹಿತಿ ಬೇಡ — ಇದು ನಿಮ್ಮ ಅತಿದೊಡ್ಡ ಶಕ್ತಿ. ನಮ್ಮ ಪಾಠಗಳೆಲ್ಲವೂ ಸಾಕ್ಷ್ಯಾಧಾರಿತ ಮತ್ತು ಪ್ರಾಯೋಗಿಕ — ಭಯ ಹುಟ್ಟಿಸುವ ತಂತ್ರಗಳು ಯಾವುವೂ ಇಲ್ಲ.',
      },
      actionLabel: {
        hi: 'Lessons देखें',
        en: 'Open Lessons',
        te: 'పాఠాలు చూడండి',
        kn: 'ಪಾಠಗಳನ್ನು ನೋಡಿ',
      },
      actionTarget: 'lessons',
      priority: 3,
      reason:
        'Q14 anti-fear + Q11 traditional-wisdom both affirmative — patient is a wisdom-seeker, ready for full lessons archive.',
    });
  }

  return insights.sort((a1, b1) => a1.priority - b1.priority);
}

/**
 * Lightweight check — does this patient have any insights at all?
 * Useful for Dashboard to decide whether to show the insights panel.
 */
export function hasAnyInsights(answers?: ReflectionAnswers): boolean {
  return deriveInsights(answers).length > 0;
}

/**
 * Aggregate the reflection into a 1-line summary for the reveal screen.
 * Pure presentation helper — no insights derivation.
 *
 * R99-α-2b: now multilingual via lang parameter.
 */
export function summariseReflection(answers?: ReflectionAnswers, lang: AppLang = 'en'): string {
  const a = answers ?? loadReflectionAnswers();
  const flagged: string[] = [];

  // Flag words use Sir's code-switching pattern — keep English clinical terms,
  // translate connective words to current language
  const flagWords: Record<string, LangString> = {
    tiredness: { hi: 'थकान', en: 'tiredness', te: 'అలసట', kn: 'ಆಯಾಸ' },
    frequentHunger: { hi: 'बार-बार भूख', en: 'frequent hunger', te: 'తరచూ ఆకలి', kn: 'ಪದೇಪದೇ ಹಸಿವು' },
    cravings: { hi: 'cravings', en: 'cravings', te: 'కోరికలు', kn: 'ಕಡುಬಯಕೆ' },
    lowEnergy: { hi: 'low energy', en: 'low energy', te: 'తక్కువ శక్తి', kn: 'ಕಡಿಮೆ ಶಕ್ತಿ' },
    homeFoodParadox: { hi: 'home food paradox', en: 'home food paradox', te: 'ఇంటి ఆహార వైరుధ్యం', kn: 'ಮನೆ ಊಟದ ವೈರುಧ್ಯ' },
  };

  if (isAffirmative(a.q3_tiredness)) flagged.push(t(flagWords.tiredness, lang));
  if (isAffirmative(a.q4_hunger_after_eating)) flagged.push(t(flagWords.frequentHunger, lang));
  if (isAffirmative(a.q5_cravings)) flagged.push(t(flagWords.cravings, lang));
  if (isAffirmative(a.q9_energy_stability)) flagged.push(t(flagWords.lowEnergy, lang));
  if (isAffirmative(a.q7_home_food_paradox)) flagged.push(t(flagWords.homeFoodParadox, lang));

  const emptyMessage: LangString = {
    hi: 'आपकी awareness बहुत अच्छी है — हम साथ-साथ चलेंगे',
    en: 'Your awareness is excellent — we will walk together',
    te: 'మీ అవగాహన చాలా బాగుంది — మనం కలిసి నడుద్దాం',
    kn: 'ನಿಮ್ಮ ಅರಿವು ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ — ನಾವು ಜೊತೆಯಾಗಿ ನಡೆಯೋಣ',
  };

  const flaggedPrefix: LangString = {
    hi: 'Awareness flagged',
    en: 'Awareness flagged',
    te: 'గుర్తించిన అంశాలు',
    kn: 'ಗುರುತಿಸಿದ ಅಂಶಗಳು',
  };

  if (flagged.length === 0) {
    return t(emptyMessage, lang);
  }

  return `${t(flaggedPrefix, lang)}: ${flagged.slice(0, 3).join(' · ')}`;
}
