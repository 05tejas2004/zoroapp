// ─────────────────────────────────────────────────────────────────────────────
// Onboarding Translations — Multilingual content for OnboardingFlow.tsx
//
// Sir's directive (2026-05-29 night, post-Telugu-discomfort audit):
//   "तेलुगू user के लिए जो भी discomfort यहां पर create हुआ वह सब clear करो"
//
// Voice & Pattern (from Sir's Telugu book, observed code-switching):
//   - Technical/clinical English terms STAY English: health, lifestyle, stress,
//     cortisol, insulin, glucose, screen time, supplements, protocol, lab,
//     Cholesterol, Fatty Liver, Diabetes, advice, control, energy, etc.
//   - Connective grammar + emotional/relational language in native script
//   - Honorific second-person (మీరు, आप)
//   - Conversational rural voice (not academic/Sanskrit-heavy)
//   - Polite, fear-free, no judgement, no blame
//
// Languages supported in this round:
//   - hi (Hindi)    — verbatim from OnboardingFlow.tsx (Sir's locked PDF)
//   - en (English)  — clear modern voice, code-switching preserved
//   - te (Telugu)   — Sir's author voice, code-switching per Telugu book pattern
//   - kn (Kannada)  — DEFERRED to next round (Sir will provide or review)
//
// Each question maps to a book chapter (cross-reference in book-foundation-notes.md
// Section 4 — The Pattern). The 15 questions = book's 16 chapters condensed into
// gentle introspection.
// ─────────────────────────────────────────────────────────────────────────────

import type { ReflectionAnswer } from '../types/patientProfile';

export type AppLang = 'en' | 'hi' | 'te' | 'kn';

export type LangString = Partial<Record<AppLang, string>> & { hi: string; en: string; te: string };

export type AccentColor =
  | 'sky' | 'emerald' | 'amber' | 'orange' | 'rose'
  | 'indigo' | 'teal' | 'violet' | 'yellow' | 'green'
  | 'brown' | 'slate' | 'pink' | 'sage' | 'gold';

export interface MultilingualQuestionOption {
  label: LangString;
  value: ReflectionAnswer;
  color: 'green' | 'yellow' | 'gray';
}

export interface MultilingualQuestion {
  key: string;
  number: string;
  emoji: string;
  accent: AccentColor;
  tag: LangString;
  question: LangString;
  options: MultilingualQuestionOption[];
  /** Book chapter alignment — for editor reference */
  bookRef?: string;
}

// ═════════════════════════════════════════════════════════════════════════════
// 15 REFLECTIVE QUESTIONS (book Ch 1-16 condensed into introspection)
// ═════════════════════════════════════════════════════════════════════════════

export const REFLECTIVE_QUESTIONS: MultilingualQuestion[] = [
  // ─── Q1 · Confusion about health advice — Book Intro (17-year gap) ─────────
  {
    key: 'q1_confusion',
    number: '01',
    emoji: '📱',
    accent: 'sky',
    bookRef: 'Intro · evidence-to-practice gap',
    tag: {
      hi: 'आज की सबसे बड़ी उलझन',
      en: 'Today\'s biggest confusion',
      te: 'ఇవాళ్టి అతిపెద్ద గందరగోళం',
      kn: 'ಇಂದಿನ ಅತಿ ದೊಡ್ಡ ಗೊಂದಲ',
    },
    question: {
      hi: 'क्या कभी ऐसा लगता है कि health के बारे में हर जगह अलग-अलग सलाह मिलती है — और समझ नहीं आता किस पर भरोसा करें?',
      en: 'Do you sometimes feel that health advice from everywhere says different things — and it\'s hard to know who to trust?',
      te: 'ఆరోగ్యం గురించి ప్రతి చోట వేర్వేరు సలహాలు వింటున్నారా — ఎవరిని నమ్మాలో అర్థం కావడం లేదా?',
      kn: 'ಆರೋಗ್ಯದ ಬಗ್ಗೆ ಪ್ರತಿ ಸ್ಥಳದಲ್ಲೂ ವಿಭಿನ್ನ ಸಲಹೆಗಳು ಕೇಳುತ್ತಿದ್ದೀರಾ — ಯಾರನ್ನು ನಂಬಬೇಕೆಂದು ಅರ್ಥವಾಗುತ್ತಿಲ್ಲವೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, बिल्कुल', en: 'Yes, exactly', te: 'అవును, నిజమే', kn: 'ಹೌದು, ನಿಜವೇ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'कभी-कभी', en: 'Sometimes', te: 'ఒక్కోసారి', kn: 'ಕೆಲವೊಮ್ಮೆ' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'मुझे clarity है', en: 'I have clarity', te: 'నాకు స్పష్టత ఉంది', kn: 'ನನಗೆ ಸ್ಪಷ್ಟತೆ ಇದೆ' },
      },
    ],
  },

  // ─── Q2 · Body signals before disease — Book Ch 1 (dashboard metaphor) ─────
  {
    key: 'q2_body_signals',
    number: '02',
    emoji: '🩺',
    accent: 'emerald',
    bookRef: 'Ch 1 · Dashboard / warning lights',
    tag: {
      hi: 'शरीर के संकेत',
      en: 'Body signals',
      te: 'శరీర సంకేతాలు',
      kn: 'ಶರೀರದ ಸಂಕೇತಗಳು',
    },
    question: {
      hi: 'क्या आपको लगता है कि शरीर बीमारी आने से पहले छोटे-छोटे संकेत देता है?',
      en: 'Do you believe the body gives small early signals before disease shows up?',
      te: 'వ్యాధి రాకముందే శరీరం చిన్న చిన్న సంకేతాలు ఇస్తుందని మీకు అనిపిస్తుందా?',
      kn: 'ಕಾಯಿಲೆ ಬರುವ ಮುಂಚೆಯೇ ಶರೀರ ಸಣ್ಣ-ಸಣ್ಣ ಸಂಕೇತಗಳನ್ನು ಕೊಡುತ್ತದೆ ಎಂದು ನಿಮಗೆ ಅನಿಸುತ್ತದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, मानता हूं', en: 'Yes, I believe so', te: 'అవును, నమ్ముతాను', kn: 'ಹೌದು, ನಂಬುತ್ತೇನೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'शायद', en: 'Maybe', te: 'ఏమో', kn: 'ಏನೋ ತಿಳಿಯದು'},
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'नहीं सोचा', en: 'Haven\'t thought about it', te: 'ఆలోచించలేదు', kn: 'ಆಲೋಚಿಸಲಿಲ್ಲ' },
      },
    ],
  },

  // ─── Q3 · Tiredness without effort — Book Ch 1 (warning lights) ────────────
  {
    key: 'q3_tiredness',
    number: '03',
    emoji: '😴',
    accent: 'amber',
    bookRef: 'Ch 1 · Pain/fatigue as warning lights',
    tag: {
      hi: 'थकान सामान्य है?',
      en: 'Is tiredness normal?',
      te: 'అలసట సాధారణమైపోయిందా?',
      kn: 'ಆಯಾಸ ಸಾಮಾನ್ಯವಾಗಿಬಿಟ್ಟಿದೆಯೇ?',
    },
    question: {
      hi: 'क्या बिना ज़्यादा मेहनत के भी कई बार थकान महसूस होती है?',
      en: 'Do you sometimes feel tired even without much physical work?',
      te: 'ఎక్కువ పని లేకుండానే చాలాసార్లు అలసటగా అనిపిస్తుందా?',
      kn: 'ಹೆಚ್ಚು ಕೆಲಸ ಮಾಡದೆಯೇ ಬಹಳ ಬಾರಿ ಆಯಾಸ ಎನಿಸುತ್ತಿದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, अक्सर', en: 'Yes, often', te: 'అవును, తరచూ', kn: 'ಹೌದು, ಆಗಾಗ್ಗೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'कभी-कभी', en: 'Sometimes', te: 'ఒక్కోసారి', kn: 'ಕೆಲವೊಮ್ಮೆ' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'शायद ही', en: 'Rarely', te: 'అరుదుగా', kn: 'ಅಪರೂಪ' },
      },
    ],
  },

  // ─── Q4 · Hunger after meals — Book Ch 3 (Tea Stall example) ───────────────
  {
    key: 'q4_hunger_after_eating',
    number: '04',
    emoji: '🍽️',
    accent: 'orange',
    bookRef: 'Ch 3 · Tea Stall example · cravings = nutrient SOS',
    tag: {
      hi: 'खाने के बाद भी भूख',
      en: 'Hungry even after eating',
      te: 'తిన్న తర్వాత కూడా ఆకలి',
      kn: 'ತಿಂದ ನಂತರವೂ ಹಸಿವು',
    },
    question: {
      hi: 'क्या खाना खाने के कुछ समय बाद फिर से कुछ खाने का मन करता है?',
      en: 'Do you sometimes feel hungry again shortly after finishing a meal?',
      te: 'భోజనం తిన్న కొంతసేపటికే మళ్ళీ ఏదైనా తినాలని అనిపిస్తుందా?',
      kn: 'ಊಟ ಮಾಡಿದ ಸ್ವಲ್ಪ ಹೊತ್ತಿಗೇ ಮತ್ತೆ ಏನಾದರೂ ತಿನ್ನಬೇಕೆನಿಸುತ್ತದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, होता है', en: 'Yes, happens often', te: 'అవును, అలాగే ఉంటుంది', kn: 'ಹೌದು, ಹಾಗೆಯೇ ಆಗುತ್ತದೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'कभी-कभी', en: 'Sometimes', te: 'ఒక్కోసారి', kn: 'ಕೆಲವೊಮ್ಮೆ' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'शायद ही', en: 'Rarely', te: 'అరుదుగా', kn: 'ಅಪರೂಪ' },
      },
    ],
  },

  // ─── Q5 · Sugary cravings under stress — Book Ch 3 + Ch 8 ──────────────────
  {
    key: 'q5_cravings',
    number: '05',
    emoji: '🍬',
    accent: 'rose',
    bookRef: 'Ch 3 · Cravings table · Ch 8 cortisol',
    tag: {
      hi: 'मीठा और cravings',
      en: 'Sweet & cravings',
      te: 'తీపి మరియు కోరికలు',
      kn: 'ಸಿಹಿ ಮತ್ತು cravings',
    },
    question: {
      hi: 'क्या stress, boredom या emotions के समय sugary foods या snacks खाने का मन ज़्यादा करता है?',
      en: 'When you feel stress, boredom or strong emotions, do you crave sugary foods or snacks more?',
      te: 'ఒత్తిడి, విసుగు లేదా భావోద్వేగాల సమయంలో తీపి పదార్థాలు లేదా చిరుతిళ్లు ఎక్కువగా తినాలని అనిపిస్తుందా?',
      kn: 'Stress, ಬೇಸರ ಅಥವಾ ಭಾವನೆಗಳ ಸಮಯದಲ್ಲಿ ಸಿಹಿ ಪದಾರ್ಥಗಳು ಅಥವಾ snacks ಹೆಚ್ಚು ತಿನ್ನಬೇಕೆಂದು ಅನಿಸುತ್ತದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, होता है', en: 'Yes, that happens', te: 'అవును, అలాగే ఉంటుంది', kn: 'ಹೌದು, ಹಾಗೆಯೇ ಆಗುತ್ತದೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'कभी-कभी', en: 'Sometimes', te: 'ఒక్కోసారి', kn: 'ಕೆಲವೊಮ್ಮೆ' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'मुझे control है', en: 'I have control', te: 'నాకు నియంత్రణ ఉంది', kn: 'ನನಗೆ ನಿಯಂತ್ರಣವಿದೆ' },
      },
    ],
  },

  // ─── Q6 · Sleep belief — Book Ch 8 (Nobel 2017 circadian) ──────────────────
  {
    key: 'q6_sleep_belief',
    number: '06',
    emoji: '🌙',
    accent: 'indigo',
    bookRef: 'Ch 8 · Sleep windows · Nobel 2017',
    tag: {
      hi: 'नींद और स्वास्थ्य',
      en: 'Sleep & health',
      te: 'నిద్ర మరియు ఆరోగ్యం',
      kn: 'ನಿದ್ರೆ ಮತ್ತು ಆರೋಗ್ಯ',
    },
    question: {
      hi: 'क्या आपको लगता है कि अच्छी नींद health पर गहरा असर डालती है?',
      en: 'Do you believe that good sleep has a deep impact on health?',
      te: 'మంచి నిద్ర ఆరోగ్యం మీద గాఢమైన ప్రభావం చూపిస్తుందని మీరు నమ్ముతారా?',
      kn: 'ಒಳ್ಳೆಯ ನಿದ್ರೆ ಆರೋಗ್ಯದ ಮೇಲೆ ಆಳವಾದ ಪರಿಣಾಮ ಬೀರುತ್ತದೆ ಎಂದು ನೀವು ನಂಬುತ್ತೀರಾ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, मानता हूं', en: 'Yes, I believe so', te: 'అవును, నమ్ముతాను', kn: 'ಹೌದು, ನಂಬುತ್ತೇನೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'शायद', en: 'Maybe', te: 'ఏమో', kn: 'ಏನೋ ತಿಳಿಯದು'},
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'नहीं सोचा', en: 'Haven\'t thought about it', te: 'ఆలోచించలేదు', kn: 'ಆಲೋಚಿಸಲಿಲ್ಲ' },
      },
    ],
  },

  // ─── Q7 · Home food paradox — Book Ch 4 (8 Mistakes) ───────────────────────
  {
    key: 'q7_home_food_paradox',
    number: '07',
    emoji: '🏠',
    accent: 'teal',
    bookRef: 'Ch 4 · 8 Mistakes (even good food can be wrong)',
    tag: {
      hi: 'घर का खाना फिर भी समस्या?',
      en: 'Home food but still issues?',
      te: 'ఇంటి ఆహారం అయినా సమస్య',
      kn: 'ಮನೆಯ ಊಟ ಆದರೂ ಸಮಸ್ಯೆ?',
    },
    question: {
      hi: 'क्या mostly घर का खाना खाने के बाद भी health issues बने रहते हैं?',
      en: 'Even when you mostly eat home-cooked food, do health issues still persist?',
      te: 'ఎక్కువగా ఇంటి ఆహారం తిన్నా ఆరోగ్య సమస్యలు ఎందుకు ఉంటాయని అనిపిస్తుందా?',
      kn: 'ಹೆಚ್ಚಾಗಿ ಮನೆಯ ಊಟ ತಿಂದರೂ ಆರೋಗ್ಯ ಸಮಸ್ಯೆಗಳು ಏಕೆ ಉಳಿಯುತ್ತವೆ ಎಂದು ಅನಿಸುತ್ತದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, यही उलझन है', en: 'Yes, that\'s my confusion', te: 'అవును, ఇదే గందరగోళం', kn: 'ಹೌದು, ಇದೇ ಗೊಂದಲ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'कभी-कभी', en: 'Sometimes', te: 'ఒక్కోసారి', kn: 'ಕೆಲವೊಮ್ಮೆ' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'मेरे साथ नहीं', en: 'Not with me', te: 'నాతో అలా కాదు', kn: 'ನನ್ನೊಂದಿಗೆ ಹಾಗಲ್ಲ' },
      },
    ],
  },

  // ─── Q8 · Stress physical impact — Book Ch 8 (cortisol cascade) ────────────
  {
    key: 'q8_stress_impact',
    number: '08',
    emoji: '🧠',
    accent: 'violet',
    bookRef: 'Ch 8 · Cortisol cascade affects every organ',
    tag: {
      hi: 'Stress का असर',
      en: 'Stress impact',
      te: 'ఒత్తిడి ప్రభావం',
      kn: 'Stress ಪ್ರಭಾವ',
    },
    question: {
      hi: 'क्या आपको लगता है कि मानसिक stress शरीर को physically भी प्रभावित करता है?',
      en: 'Do you believe that mental stress can physically affect the body?',
      te: 'మానసిక ఒత్తిడి శారీరక ఆరోగ్యాన్ని కూడా ప్రభావితం చేస్తుందని మీకు అనిపిస్తుందా?',
      kn: 'ಮಾನಸಿಕ stress ಶರೀರವನ್ನು ಶಾರೀರಿಕವಾಗಿಯೂ ಪ್ರಭಾವಿಸುತ್ತದೆ ಎಂದು ನಿಮಗೆ ಅನಿಸುತ್ತದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, बिल्कुल', en: 'Yes, definitely', te: 'అవును, నిజమే', kn: 'ಹೌದು, ನಿಜವೇ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'शायद', en: 'Maybe', te: 'ఏమో', kn: 'ಏನೋ ತಿಳಿಯದು'},
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'नहीं सोचा', en: 'Haven\'t thought about it', te: 'ఆలోచించలేదు', kn: 'ಆಲೋಚಿಸಲಿಲ್ಲ' },
      },
    ],
  },

  // ─── Q9 · Energy stability — Book Ch 6 (insulin resistance / glucose) ──────
  {
    key: 'q9_energy_stability',
    number: '09',
    emoji: '⚡',
    accent: 'yellow',
    bookRef: 'Ch 6 · Insulin resistance · glucose swings',
    tag: {
      hi: 'Energy में उतार-चढ़ाव',
      en: 'Energy ups & downs',
      te: 'శక్తిలో హెచ్చుతగ్గులు',
      kn: 'Energy ಯಲ್ಲಿ ಏರಿಳಿತ',
    },
    question: {
      hi: 'क्या दिनभर energy stable रहती है, या बार-बार low feel होता है?',
      en: 'Through the day, does your energy stay stable — or does it dip again and again?',
      te: 'శక్తి రోజంతా స్థిరంగా ఉంటుందా, లేక మళ్ళీ మళ్ళీ తక్కువగా అనిపిస్తుందా?',
      kn: 'ದಿನವಿಡೀ energy ಸ್ಥಿರವಾಗಿರುತ್ತದೆಯೇ, ಅಥವಾ ಮತ್ತೆ-ಮತ್ತೆ ಕಡಿಮೆ ಎನಿಸುತ್ತದೆಯೇ?',
    },
    // IMPORTANT semantics: affirmative = "often low" (clinical/awareness signal)
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: '⚠️ अक्सर low feel होता है', en: '⚠️ Often feel low', te: '⚠️ తరచూ తక్కువగా అనిపిస్తుంది', kn: '⚠️ ಆಗಾಗ್ಗೆ low ಎನಿಸುತ್ತದೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'कभी-कभी low', en: 'Sometimes low', te: 'ఒక్కోసారి తక్కువ', kn: 'ಕೆಲವೊಮ್ಮೆ low' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'Stable रहती है', en: 'Stays stable', te: 'స్థిరంగా ఉంటుంది', kn: 'Stable ಆಗಿರುತ್ತದೆ' },
      },
    ],
  },

  // ─── Q10 · Lifestyle change willingness — Book Ch 12 (90-day commitment) ───
  {
    key: 'q10_lifestyle_desire',
    number: '10',
    emoji: '🌱',
    accent: 'green',
    bookRef: 'Ch 12 · 90-day protocol begin',
    tag: {
      hi: 'Lifestyle बदलने की इच्छा',
      en: 'Willingness to change lifestyle',
      te: 'జీవనశైలి మార్పు కోరిక',
      kn: 'ಜೀವನಶೈಲಿ ಬದಲಾವಣೆಯ ಬಯಕೆ',
    },
    question: {
      hi: 'क्या आप अपनी health को बेहतर करने के लिए lifestyle changes सीखना चाहते हैं?',
      en: 'Are you willing to learn lifestyle changes that can improve your health?',
      te: 'మీ ఆరోగ్యాన్ని మెరుగుపరచడానికి జీవనశైలి మార్పులు నేర్చుకోవాలని ఉందా?',
      kn: 'ನಿಮ್ಮ ಆರೋಗ್ಯವನ್ನು ಸುಧಾರಿಸಲು ಜೀವನಶೈಲಿ ಬದಲಾವಣೆಗಳನ್ನು ಕಲಿಯಬೇಕೆಂದು ಇದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, तैयार हूं', en: 'Yes, ready', te: 'అవును, సిద్ధంగా ఉన్నాను', kn: 'ಹೌದು, ಸಿದ್ಧವಾಗಿದ್ದೇನೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'सीखना चाहता हूं', en: 'Want to learn', te: 'నేర్చుకోవాలని ఉంది', kn: 'ಕಲಿಯಬೇಕೆಂದು ಇದೆ' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'अभी सोच रहा हूं', en: 'Still thinking', te: 'ఇంకా ఆలోచిస్తున్నాను', kn: 'ಇನ್ನೂ ಆಲೋಚಿಸುತ್ತಿದ್ದೇನೆ' },
      },
    ],
  },

  // ─── Q11 · Traditional wisdom — Book Ch 4 Mistake #2 (1967 ghee) ───────────
  {
    key: 'q11_traditional_wisdom',
    number: '11',
    emoji: '🌾',
    accent: 'brown',
    bookRef: 'Ch 4 Mistake #2 · 1967 deception · ghee removed',
    tag: {
      hi: 'पुराने खाने की आदतें',
      en: 'Old food habits',
      te: 'పాత ఆహారపు అలవాట్లు',
      kn: 'ಹಳೆಯ ಆಹಾರದ ಅಭ್ಯಾಸಗಳು',
    },
    question: {
      hi: 'क्या आपने कभी सोचा है कि पहले की traditional food habits में कुछ अच्छी बातें थीं?',
      en: 'Have you ever felt that older, traditional food habits carried some real wisdom?',
      te: 'మన పాత సాంప్రదాయ ఆహారపు అలవాట్లలో మంచి విషయాలు ఉన్నాయని ఎప్పుడైనా అనిపించిందా?',
      kn: 'ನಮ್ಮ ಹಳೆಯ ಸಾಂಪ್ರದಾಯಿಕ ಆಹಾರದ ಅಭ್ಯಾಸಗಳಲ್ಲಿ ಒಳ್ಳೆಯ ವಿಷಯಗಳಿದ್ದವು ಎಂದು ಎಂದಾದರೂ ಅನಿಸಿದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, सोचा है', en: 'Yes, I have', te: 'అవును, అనిపించింది', kn: 'ಹೌದು, ಅನಿಸಿದೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'शायद', en: 'Maybe', te: 'ఏమో', kn: 'ಏನೋ ತಿಳಿಯದು'},
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'नहीं सोचा', en: 'Haven\'t thought about it', te: 'ఆలోచించలేదు', kn: 'ಆಲೋಚಿಸಲಿಲ್ಲ' },
      },
    ],
  },

  // ─── Q12 · Screen + sleep impact — Book Ch 8 (circadian) ───────────────────
  {
    key: 'q12_screen_impact',
    number: '12',
    emoji: '📺',
    accent: 'slate',
    bookRef: 'Ch 8 · Circadian disruption · sleep timing',
    tag: {
      hi: 'स्क्रीन और स्वास्थ्य',
      en: 'Screen & health',
      te: 'స్క్రీన్ మరియు ఆరోగ్యం',
      kn: 'Screen ಮತ್ತು ಆರೋಗ್ಯ',
    },
    question: {
      hi: 'क्या आपको लगता है कि screen time और sleep timing health को प्रभावित करते हैं?',
      en: 'Do you feel that screen time and sleep timing affect your health?',
      te: 'స్క్రీన్ సమయం మరియు నిద్ర సమయం ఆరోగ్యాన్ని ప్రభావితం చేస్తాయని మీకు అనిపిస్తుందా?',
      kn: 'Screen time ಮತ್ತು ನಿದ್ರೆಯ ಸಮಯ ಆರೋಗ್ಯವನ್ನು ಪ್ರಭಾವಿಸುತ್ತವೆ ಎಂದು ನಿಮಗೆ ಅನಿಸುತ್ತದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, मानता हूं', en: 'Yes, I believe so', te: 'అవును, నిజమే', kn: 'ಹೌದು, ನಂಬುತ್ತೇನೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'शायद', en: 'Maybe', te: 'ఏమో', kn: 'ಏನೋ ತಿಳಿಯದು'},
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'नहीं सोचा', en: 'Haven\'t thought about it', te: 'ఆలోచించలేదు', kn: 'ಆಲೋಚಿಸಲಿಲ್ಲ' },
      },
    ],
  },

  // ─── Q13 · Family history + lifestyle — Book Ch 15 (hormones) ──────────────
  {
    key: 'q13_family_lifestyle',
    number: '13',
    emoji: '👪',
    accent: 'pink',
    bookRef: 'Ch 15 · Hormones + lifestyle interaction',
    tag: {
      hi: 'Family History',
      en: 'Family History',
      te: 'కుటుంబ చరిత్ర',
      kn: 'ಕುಟುಂಬ ಇತಿಹಾಸ',
    },
    question: {
      hi: 'अगर family में health issues हैं, क्या lifestyle उन्हें प्रभावित कर सकता है?',
      en: 'If your family has a history of health issues, can lifestyle influence them?',
      te: 'కుటుంబంలో ఆరోగ్య సమస్యలు ఉంటే — అవి జన్యువుల కంటే ఎక్కువగా జీవనశైలి వల్లే వస్తున్నాయని మీకు అనిపిస్తుందా?',
      kn: 'ಕುಟುಂಬದಲ್ಲಿ ಆರೋಗ್ಯ ಸಮಸ್ಯೆಗಳಿದ್ದರೆ, ಜೀವನಶೈಲಿ ಅವುಗಳನ್ನು ಪ್ರಭಾವಿಸಬಲ್ಲದು ಎಂದು ಅನಿಸುತ್ತದೆಯೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, कर सकता है', en: 'Yes, it can', te: 'అవును, చేయగలదు', kn: 'ಹೌದು, ಮಾಡಬಲ್ಲದು' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'शायद', en: 'Maybe', te: 'ఏమో', kn: 'ಏನೋ ತಿಳಿಯದು'},
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'sure नहीं', en: 'Not sure', te: 'ఖచ్చితంగా చెప్పలేను', kn: 'ಖಚಿತವಾಗಿ ಹೇಳಲಾರೆ' },
      },
    ],
  },

  // ─── Q14 · Awareness vs Fear — Book tone (polite, fear-free) ───────────────
  {
    key: 'q14_anti_fear',
    number: '14',
    emoji: '💡',
    accent: 'sage',
    bookRef: 'Book tone · polite, fear-free, evidence-based',
    tag: {
      hi: 'Awareness vs Fear',
      en: 'Awareness vs Fear',
      te: 'అవగాహన vs భయం',
      kn: 'ಅರಿವು vs ಭಯ',
    },
    question: {
      hi: 'क्या आप fear-based health content की बजाय clear और practical guidance पसंद करते हैं?',
      en: 'Do you prefer clear, practical guidance over fear-based health content?',
      te: 'భయపెట్టే ఆరోగ్య సమాచారం కంటే స్పష్టమైన, ఆచరణాత్మక మార్గదర్శనం మీకు ఇష్టమా?',
      kn: 'ಭಯ ಹುಟ್ಟಿಸುವ ಆರೋಗ್ಯ ಮಾಹಿತಿಗಿಂತ ಸ್ಪಷ್ಟ, ಪ್ರಾಯೋಗಿಕ ಮಾರ್ಗದರ್ಶನ ನಿಮಗೆ ಇಷ್ಟವೇ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, बिल्कुल', en: 'Yes, definitely', te: 'అవును, ఇష్టమే', kn: 'ಹೌದು, ಇಷ್ಟವೇ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'दोनों ठीक हैं', en: 'Both are fine', te: 'రెండూ సరే', kn: 'ಎರಡೂ ಸರಿಯೇ' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'कुछ कह नहीं सकता', en: 'Can\'t say', te: 'చెప్పలేను', kn: 'ಹೇಳಲಾರೆ' },
      },
    ],
  },

  // ─── Q15 · Readiness to begin — Book Ch 16 (Conclusion / Begin) ────────────
  {
    key: 'q15_ready',
    number: '15',
    emoji: '🚀',
    accent: 'gold',
    bookRef: 'Ch 16 · "Begin. Don\'t wait for perfection."',
    tag: {
      hi: 'आपकी शुरुआत',
      en: 'Your beginning',
      te: 'మీ ప్రయాణం ప్రారంభం',
      kn: 'ನಿಮ್ಮ ಪಯಣ ಪ್ರಾರಂಭ',
    },
    question: {
      hi: 'क्या आप अपनी health journey को बेहतर समझने और धीरे-धीरे improve करने के लिए तैयार हैं?',
      en: 'Are you ready to understand your health journey better and improve it gradually?',
      te: 'మీ ఆరోగ్య ప్రయాణాన్ని బాగా అర్థం చేసుకుని, నెమ్మదిగా మెరుగుపరచుకోవడానికి సిద్ధంగా ఉన్నారా?',
      kn: 'ನಿಮ್ಮ ಆರೋಗ್ಯ ಪಯಣವನ್ನು ಚೆನ್ನಾಗಿ ಅರ್ಥಮಾಡಿಕೊಂಡು, ನಿಧಾನವಾಗಿ ಸುಧಾರಿಸಿಕೊಳ್ಳಲು ಸಿದ್ಧವಾಗಿದ್ದೀರಾ?',
    },
    options: [
      {
        value: 'affirmative', color: 'green',
        label: { hi: 'हां, तैयार हूं', en: 'Yes, ready', te: 'అవును, సిద్ధంగా ఉన్నాను', kn: 'ಹೌದು, ಸಿದ್ಧವಾಗಿದ್ದೇನೆ' },
      },
      {
        value: 'partial', color: 'yellow',
        label: { hi: 'सीखना चाहता हूं', en: 'Want to learn', te: 'నేర్చుకోవాలని ఉంది', kn: 'ಕಲಿಯಬೇಕೆಂದು ಇದೆ' },
      },
      {
        value: 'negative', color: 'gray',
        label: { hi: 'अभी सोच रहा हूं', en: 'Still thinking', te: 'ఇంకా ఆలోచిస్తున్నాను', kn: 'ಇನ್ನೂ ಆಲೋಚಿಸುತ್ತಿದ್ದೇನೆ' },
      },
    ],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SCREEN 1 — HOOK (Stage 1 intro)
// ═════════════════════════════════════════════════════════════════════════════

export const HOOK_SCREEN: Record<string, LangString> = {
  greeting: {
    hi: '✨ Namaste · नमस्ते',
    en: '✨ Namaste · Welcome',
    te: '✨ నమస్తే',
    kn: '✨ ನಮಸ್ತೆ · ಸ್ವಾಗತ',
  },
  // Title stays English across all (book title — never translated)
  subtitle: {
    hi: 'मूल से Healing शुरू करें',
    en: 'Begin healing from the root',
    te: 'మూలం నుండి Healing మొదలుపెడదాం',
    kn: 'ಮೂಲದಿಂದ Healing ಪ್ರಾರಂಭಿಸೋಣ',
  },
  promiseTag: {
    hi: '🤝 आपका वादा · Your Promise to Yourself',
    en: '🤝 Your Promise to Yourself',
    te: '🤝 మీ వాగ్దానం · మీకు మీరే',
    kn: '🤝 ನಿಮ್ಮ ವಾಗ್ದಾನ · ನಿಮಗೆ ನೀವೇ',
  },
  promiseQuote: {
    hi: '"मुझे lifestyle changes करना है ·\nसाथ में सच भी जानना है"',
    en: '"I want to make lifestyle changes ·\nand know the real truth too"',
    te: '"జీవనశైలి మార్పులు చేయాలి ·\nఅదే సమయంలో నిజం కూడా తెలుసుకోవాలి"',
    kn: '"ಜೀವನಶೈಲಿ ಬದಲಾವಣೆಗಳನ್ನು ಮಾಡಬೇಕು ·\nಜೊತೆಗೆ ನಿಜವನ್ನೂ ತಿಳಿದುಕೊಳ್ಳಬೇಕು"',
  },
  introHeading: {
    hi: 'कुछ सवाल हैं — खुद से पूछने के लिए।',
    en: 'A few questions — to ask yourself.',
    te: 'కొన్ని ప్రశ్నలు ఉన్నాయి — మిమ్మల్ని మీరే ప్రశ్నించుకోవడానికి.',
    kn: 'ಕೆಲವು ಪ್ರಶ್ನೆಗಳಿವೆ — ನಿಮ್ಮನ್ನು ನೀವೇ ಕೇಳಿಕೊಳ್ಳಲು.',
  },
  introSubtitle: {
    hi: 'कोई सही या ग़लत नहीं · बस ईमानदारी से सोचना है।',
    en: 'No right or wrong · just honest reflection.',
    te: 'సరైనది, తప్పు అనేది ఏదీ లేదు · కేవలం నిజాయితీగా ఆలోచించడం.',
    kn: 'ಸರಿ, ತಪ್ಪು ಎಂಬುದು ಯಾವುದೂ ಇಲ್ಲ · ಕೇವಲ ಪ್ರಾಮಾಣಿಕವಾಗಿ ಆಲೋಚಿಸುವುದು.',
  },
  noJudgementBadge: {
    hi: '🤝 कोई judgement नहीं · कोई blame नहीं',
    en: '🤝 No judgement · No blame',
    te: '🤝 విమర్శ లేదు · నింద లేదు',
    kn: '🤝 ವಿಮರ್ಶೆ ಇಲ್ಲ · ನಿಂದನೆ ಇಲ್ಲ',
  },
  // Rule 12 — author attribution (2026-06-09)
  authorLine: {
    en: 'Srinivas Patel Punyala · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
    hi: 'श्रीनिवास पटेल पुण्याला · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
    te: 'శ్రీనివాస్ పటేల్ పుణ్యాల · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
    kn: 'ಶ್ರೀನಿವಾಸ್ ಪಟೇಲ್ ಪುಣ್ಯಾಲ · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// QUESTION SCREEN — Footer hint
// ═════════════════════════════════════════════════════════════════════════════

export const QUESTION_FOOTER: Record<string, LangString> = {
  noRightWrong: {
    hi: 'कोई right या wrong जवाब नहीं · आपकी पहचान आपकी है',
    en: 'No right or wrong answer · your truth is yours',
    te: 'సరైన, తప్పు సమాధానం లేదు · మీ నిజం మీదే',
    kn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಉತ್ತರ ಇಲ್ಲ · ನಿಮ್ಮ ಸತ್ಯ ನಿಮ್ಮದೇ',
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// SCREEN 12 — SKIP CHECKPOINT
// ═════════════════════════════════════════════════════════════════════════════

export const SKIP_CHECKPOINT: Record<string, LangString> = {
  wellDoneTag: {
    hi: '✨ शाबाश · Well Done',
    en: '✨ Well Done',
    te: '✨ శభాష్ · బాగా చేశారు',
    kn: '✨ ಶಭಾಷ್ · ಚೆನ್ನಾಗಿ ಮಾಡಿದಿರಿ',
  },
  heading: {
    hi: '10 सवाल पूरे हुए!',
    en: '10 questions complete!',
    te: '10 ప్రశ్నలు పూర్తయ్యాయి!',
    kn: '10 ಪ್ರಶ್ನೆಗಳು ಪೂರ್ಣವಾದವು!',
  },
  body: {
    hi: 'आपने Part 1 (Self-Awareness) और Part 2 (Daily Patterns) पूरा कर लिया।',
    en: 'You completed Part 1 (Self-Awareness) and Part 2 (Daily Patterns).',
    te: 'మీరు భాగం 1 (స్వీయ-అవగాహన) మరియు భాగం 2 (రోజువారీ అలవాట్లు) పూర్తి చేశారు.',
    kn: 'ನೀವು ಭಾಗ 1 (ಸ್ವಯಂ-ಅರಿವು) ಮತ್ತು ಭಾಗ 2 (ರೋಜಿನ ಅಭ್ಯಾಸಗಳು) ಪೂರ್ಣಗೊಳಿಸಿದಿರಿ.',
  },
  wisdomBlockNote: {
    hi: 'अब 5 wisdom सवाल बाकी हैं — पुराने खाने की समझ, family, और आपकी commitment के बारे में।',
    en: 'Now 5 wisdom questions remain — about traditional food wisdom, family, and your commitment.',
    te: 'ఇప్పుడు 5 జ్ఞాన ప్రశ్నలు మిగిలాయి — సాంప్రదాయ ఆహార జ్ఞానం, కుటుంబం, మీ నిబద్ధత గురించి.',
    kn: 'ಈಗ 5 ಜ್ಞಾನ ಪ್ರಶ್ನೆಗಳು ಉಳಿದಿವೆ — ಸಾಂಪ್ರದಾಯಿಕ ಆಹಾರ ಜ್ಞಾನ, ಕುಟುಂಬ, ನಿಮ್ಮ ಬದ್ಧತೆಯ ಬಗ್ಗೆ.',
  },
  wisdomTime: {
    hi: '5 more questions · ~1 minute',
    en: '5 more questions · ~1 minute',
    te: 'మరో 5 ప్రశ్నలు · ~1 నిమిషం',
    kn: 'ಮತ್ತೆ 5 ಪ್ರಶ್ನೆಗಳು · ~1 ನಿಮಿಷ',
  },
  recommendedContinue: {
    hi: '✓ Recommended · नीचे "Continue" दबाएं',
    en: '✓ Recommended · press "Continue" below',
    te: '✓ సిఫార్సు · క్రింద "Continue" నొక్కండి',
    kn: '✓ ಶಿಫಾರಸು · ಕೆಳಗೆ "Continue" ಒತ್ತಿ',
  },
  recommendedSub: {
    hi: '5 wisdom questions + commitment',
    en: '5 wisdom questions + commitment',
    te: '5 జ్ఞాన ప్రశ్నలు + నిబద్ధత',
    kn: '5 ಜ್ಞಾನ ಪ್ರಶ್ನೆಗಳು + ಬದ್ಧತೆ',
  },
  skipLabel: {
    hi: 'Skip · सीधे Profile पर जाएं',
    en: 'Skip · go directly to Profile',
    te: 'Skip · నేరుగా Profile కి వెళ్ళండి',
    kn: 'Skip · ನೇರವಾಗಿ Profile ಗೆ ಹೋಗಿ',
  },
  skipSub: {
    hi: 'Q15 commitment + quick profile (~2 min)',
    en: 'Q15 commitment + quick profile (~2 min)',
    te: 'Q15 నిబద్ధత + త్వరిత profile (~2 నిమిషాలు)',
    kn: 'Q15 ಬದ್ಧತೆ + ತ್ವರಿತ profile (~2 ನಿಮಿಷ)',
  },
  laterNote: {
    hi: '💡 आप कभी भी later में wisdom questions complete कर सकते हैं',
    en: '💡 You can complete wisdom questions later anytime',
    te: '💡 జ్ఞాన ప్రశ్నలు ఎప్పుడైనా తర్వాత పూర్తి చేసుకోవచ్చు',
    kn: '💡 ಜ್ಞಾನ ಪ್ರಶ್ನೆಗಳನ್ನು ಎಂದಾದರೂ ನಂತರ ಪೂರ್ಣಗೊಳಿಸಬಹುದು',
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// SCREEN 18 — PROFILE FORM
// ═════════════════════════════════════════════════════════════════════════════

export const PROFILE_FORM: Record<string, LangString> = {
  tag: {
    hi: '📋 Quick Profile · आपकी जानकारी',
    en: '📋 Quick Profile · Your details',
    te: '📋 Quick Profile · మీ వివరాలు',
    kn: '📋 Quick Profile · ನಿಮ್ಮ ವಿವರಗಳು',
  },
  heading: {
    hi: 'कुछ basic details',
    en: 'Some basic details',
    te: 'కొన్ని ప్రాథమిక వివరాలు',
    kn: 'ಕೆಲವು ಮೂಲ ವಿವರಗಳು',
  },
  subtitle: {
    hi: 'सिर्फ़ इन्हीं details की ज़रूरत है personalization के लिए',
    en: 'Only these details are needed for personalization',
    te: 'వ్యక్తిగతీకరణ కోసం ఈ వివరాలు మాత్రమే అవసరం',
    kn: 'ವ್ಯಕ್ತಿಗತೀಕರಣಕ್ಕಾಗಿ ಈ ವಿವರಗಳು ಮಾತ್ರ ಬೇಕು',
  },
  nameLabel: {
    hi: 'आपको क्या कह कर बुलाएँ?',
    en: 'What should we call you?',
    te: 'మిమ్మల్ని ఏ పేరుతో పిలవాలి?',
    kn: 'ನಿಮ್ಮನ್ನು ಯಾವ ಹೆಸರಿನಿಂದ ಕರೆಯಬೇಕು?',
  },
  namePlaceholder: {
    hi: 'e.g., राजेश',
    en: 'e.g., Rajesh',
    te: 'ఉదా., అనిత',
    kn: 'ಉದಾ., ಅನಿತಾ',
  },
  nameHint: {
    hi: 'First name काफी है',
    en: 'First name is enough',
    te: 'మొదటి పేరు చాలు',
    kn: 'ಮೊದಲ ಹೆಸರು ಸಾಕು',
  },
  // R99-α-3 (2026-05-29 night) — Sir's container-size feedback: form labels
  // shortened to single-language anchors so narrow 2-col grid cells don't overflow.
  // Bilingual labels reserved for content sections (book pattern); form chrome
  // uses one language since user already picked it in LanguagePicker.
  ageLabel: {
    hi: 'उम्र',
    en: 'Age',
    te: 'వయసు',
    kn: 'ವಯಸ್ಸು',
  },
  yearsSuffix: {
    hi: 'yrs',
    en: 'yrs',
    te: 'yrs',
    kn: 'ವರ್ಷ',
  },
  genderLabel: {
    hi: 'Gender',
    en: 'Gender',
    te: 'లింగం',
    kn: 'ಲಿಂಗ',
  },
  genderFemale: {
    hi: '👩 महिला',
    en: '👩 Female',
    te: '👩 స్త్రీ',
    kn: '👩 ಮಹಿಳೆ',
  },
  genderMale: {
    hi: '👨 पुरुष',
    en: '👨 Male',
    te: '👨 పురుషుడు',
    kn: '👨 ಪುರುಷ',
  },
  genderOther: {
    hi: '🧑 अन्य',
    en: '🧑 Other',
    te: '🧑 ఇతర',
    kn: '🧑 ಇತರ',
  },
  weightLabel: {
    hi: 'वज़न',
    en: 'Weight',
    te: 'బరువు',
    kn: 'ತೂಕ',
  },
  heightLabel: {
    hi: 'क़द',
    en: 'Height',
    te: 'ఎత్తు',
    kn: 'ಎತ್ತರ',
  },
  dietLabel: {
    hi: 'खाने की पसंद',
    en: 'Eating Preference',
    te: 'ఆహార ప్రాధాన్యత',
    kn: 'ಆಹಾರದ ಆದ್ಯತೆ',
  },
  dietVeg: {
    hi: 'शाकाहारी',
    en: 'Vegetarian',
    te: 'శాకాహారం',
    kn: 'ಶಾಕಾಹಾರಿ',
  },
  dietEggetarian: {
    hi: 'अंडाशाकाहारी',
    en: 'Eggetarian',
    te: 'ఎగ్గెటేరియన్',
    kn: 'ಎಗ್ಗೆಟೇರಿಯನ್',
  },
  dietNonveg: {
    hi: 'मांसाहारी',
    en: 'Non-vegetarian',
    te: 'మాంసాహారం',
    kn: 'ಮಾಂಸಾಹಾರಿ',
  },
  // Sir's directive (2026-05-30): removed the beef/pork-exclusion disclaimer (could
  // feel pointed to some communities) and replaced it with a motivational line in the
  // Heal From The Root spirit — a lifetime given to family/work/society, now the turn
  // to care for one's own health with the right knowledge. Key renamed from beefPorkNote.
  ownHealthNote: {
    en: "All your life you've cared for family, work, and society. Now it's time to care for your own health — with the right knowledge, you can heal, and keep your loved ones healthy too. 🌱",
    hi: 'ज़िंदगी भर आपने परिवार, काम और समाज के लिए बहुत कुछ किया। अब समय है अपनी health पर ध्यान देने का — सही knowledge के साथ हम heal होंगे, और अपने लोगों को भी healthy रखेंगे। 🌱',
    te: 'జీవితమంతా కుటుంబం, work, society కోసం మీరు ఎంతో చేశారు. ఇప్పుడు మీ సొంత health మీద దృష్టి పెట్టే సమయం వచ్చింది — సరైన knowledge తో మనం heal అవుతాం, మన వాళ్లను కూడా ఆరోగ్యంగా ఉంచుతాం. 🌱',
    kn: 'ಜೀವನವಿಡೀ ಕುಟುಂಬ, work, ಸಮಾಜಕ್ಕಾಗಿ ನೀವು ಬಹಳ ಮಾಡಿದ್ದೀರಿ. ಈಗ ನಿಮ್ಮ ಸ್ವಂತ health ಮೇಲೆ ಗಮನ ಕೊಡುವ ಸಮಯ ಬಂದಿದೆ — ಸರಿಯಾದ knowledge ಜೊತೆ ನಾವು heal ಆಗುತ್ತೇವೆ, ನಮ್ಮ ಪ್ರಿಯವಾದವರನ್ನೂ ಆರೋಗ್ಯವಾಗಿ ಇಡುತ್ತೇವೆ. 🌱',
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// SCREEN 19 — PRIVACY PROMISE
// ═════════════════════════════════════════════════════════════════════════════

export const PRIVACY_SCREEN: Record<string, LangString> = {
  heading: {
    hi: 'Your data stays here',
    en: 'Your data stays here',
    te: 'మీ సమాచారం ఇక్కడే ఉంటుంది',
    kn: 'ನಿಮ್ಮ data ಇಲ್ಲಿಯೇ ಇರುತ್ತದೆ',
  },
  subtitle: {
    hi: 'आपका data इसी device पर रहेगा',
    en: 'Your data stays on this device only',
    te: 'మీ సమాచారం ఈ పరికరంలోనే ఉంటుంది',
    kn: 'ನಿಮ್ಮ data ಈ device ನಲ್ಲಿಯೇ ಇರುತ್ತದೆ',
  },
  trustFooter: {
    hi: '🔒 Your trust is our foundation · आपका विश्वास हमारी नींव है',
    en: '🔒 Your trust is our foundation',
    te: '🔒 మీ నమ్మకమే మా పునాది',
    kn: '🔒 ನಿಮ್ಮ ನಂಬಿಕೆಯೇ ನಮ್ಮ ಬುನಾದಿ',
  },
};

export interface PrivacyCommitment {
  emoji: string;
  label: LangString;
}

export const PRIVACY_COMMITMENTS: PrivacyCommitment[] = [
  {
    emoji: '☁️',
    label: {
      hi: 'No cloud uploads · कोई cloud नहीं',
      en: 'No cloud uploads',
      te: 'Cloud కి ఏదీ upload చేయము',
      kn: 'Cloud ಗೆ ಏನೂ upload ಮಾಡುವುದಿಲ್ಲ',
    },
  },
  {
    emoji: '🤖',
    label: {
      hi: 'No AI sharing · AI को share नहीं',
      en: 'No AI sharing',
      te: 'AI తో ఏదీ పంచుకోము',
      kn: 'AI ಜೊತೆ ಏನೂ ಹಂಚಿಕೊಳ್ಳುವುದಿಲ್ಲ',
    },
  },
  {
    emoji: '👁️',
    label: {
      hi: 'No tracking · कोई tracking नहीं',
      en: 'No tracking',
      te: 'ఎలాంటి tracking లేదు',
      kn: 'ಯಾವುದೇ tracking ಇಲ್ಲ',
    },
  },
  {
    emoji: '🇮🇳',
    label: {
      hi: 'DPDPA Act 2023 compliant · भारत के नियमों के अनुसार',
      en: 'DPDPA Act 2023 compliant',
      te: 'DPDPA Act 2023 కి అనుగుణంగా · భారత నిబంధనల ప్రకారం',
      kn: 'DPDPA Act 2023 ಗೆ ಅನುಸಾರ · ಭಾರತ ನಿಯಮಗಳ ಪ್ರಕಾರ',
    },
  },
  {
    emoji: '🗑️',
    label: {
      hi: 'Delete anytime · कभी भी delete कर सकते हैं',
      en: 'Delete anytime',
      te: 'ఎప్పుడైనా తొలగించుకోవచ్చు',
      kn: 'ಯಾವಾಗ ಬೇಕಾದರೂ delete ಮಾಡಬಹುದು',
    },
  },
  {
    emoji: '✈️',
    label: {
      hi: 'Works fully offline · Internet के बिना भी काम करता है',
      en: 'Works fully offline',
      te: 'Internet లేకుండానే పూర్తిగా పని చేస్తుంది',
      kn: 'Internet ಇಲ್ಲದೆಯೇ ಸಂಪೂರ್ಣವಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    },
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SCREEN 20 — HONEST REVEAL
// ═════════════════════════════════════════════════════════════════════════════

export const REVEAL_SCREEN: Record<string, LangString> = {
  journeyTag: {
    hi: '🌱 आपकी journey शुरू',
    en: '🌱 Your journey begins',
    te: '🌱 మీ ప్రయాణం మొదలు',
    kn: '🌱 ನಿಮ್ಮ ಪಯಣ ಮೊದಲು',
  },
  welcomeFallback: {
    hi: 'friend',
    en: 'friend',
    te: 'మిత్రమా',
    kn: 'ಮಿತ್ರ',
  },
  journeyQuote: {
    hi: '"यह awareness, understanding और sustainable\nlifestyle improvement की journey है।"',
    en: '"This is a journey of awareness, understanding\nand sustainable lifestyle improvement."',
    te: '"ఇది అవగాహన, అర్థం చేసుకోవడం మరియు స్థిరమైన\nజీవనశైలి మెరుగుదల కోసం చేసే ప్రయాణం."',
    kn: '"ಇದು ಅರಿವು, ಅರ್ಥ ಮಾಡಿಕೊಳ್ಳುವಿಕೆ ಮತ್ತು ಸ್ಥಿರವಾದ\nಜೀವನಶೈಲಿ ಸುಧಾರಣೆಗಾಗಿ ಮಾಡುವ ಪಯಣ."',
  },
  pillarAwareness: {
    hi: 'Awareness',
    en: 'Awareness',
    te: 'అవగాహన',
    kn: 'ಅರಿವು',
  },
  pillarUnderstanding: {
    hi: 'Understanding',
    en: 'Understanding',
    te: 'అర్థం',
    kn: 'ಅರ್ಥ',
  },
  pillarSustainable: {
    hi: 'Sustainable',
    en: 'Sustainable',
    te: 'స్థిరత్వం',
    kn: 'ಸ್ಥಿರತೆ',
  },
  insightsHeading: {
    hi: '🎯 आपके जवाबों से पहचाने पैटर्न',
    en: '🎯 Patterns from your answers',
    te: '🎯 మీ సమాధానాల నుండి గుర్తించిన నమూనాలు',
    kn: '🎯 ನಿಮ್ಮ ಉತ್ತರಗಳಿಂದ ಗುರುತಿಸಿದ ಮಾದರಿಗಳು',
  },
  nextStepsHeading: {
    hi: 'अगले कदम · Next Steps',
    en: 'Next Steps',
    te: 'తరువాతి అడుగులు',
    kn: 'ಮುಂದಿನ ಹೆಜ್ಜೆಗಳು',
  },
  step1Label: {
    hi: 'Lab values add करें',
    en: 'Add lab values',
    te: 'Lab values చేర్చండి',
    kn: 'Lab values ಸೇರಿಸಿ',
  },
  step1Sub: {
    hi: 'Smart supplement plan unlock होगा',
    en: 'Smart supplement plan unlocks',
    te: 'Smart supplement plan అందుబాటులోకి వస్తుంది',
    kn: 'Smart supplement plan ತೆರೆಯುತ್ತದೆ',
  },
  step2Label: {
    hi: "Today's diet देखें",
    en: "See today's diet",
    te: 'నేటి ఆహారం చూడండి',
    kn: 'ಇಂದಿನ ಊಟ ನೋಡಿ',
  },
  step2Sub: {
    hi: 'Phase 1 Clean से शुरू',
    en: 'Start with Phase 1 Clean',
    te: 'Phase 1 Clean తో మొదలు',
    kn: 'Phase 1 Clean ಜೊತೆ ಮೊದಲು',
  },
  step3Label: {
    hi: 'Daily lessons पढ़ें',
    en: 'Read daily lessons',
    te: 'రోజువారీ పాఠాలు చదవండి',
    kn: 'ರೋಜಿನ ಪಾಠಗಳನ್ನು ಓದಿ',
  },
  step3Sub: {
    hi: 'Evidence-based · fear-free',
    en: 'Evidence-based · fear-free',
    te: 'ఆధారాలతో · భయం లేకుండా',
    kn: 'ಸಾಕ್ಷ್ಯಾಧಾರಿತ · ಭಯ ರಹಿತ',
  },
  // Rule 12 — welcome prefix and author attribution (2026-06-09)
  welcomePrefix: {
    en: 'Welcome,',
    hi: 'स्वागत है,',
    te: 'స్వాగతం,',
    kn: 'ಸ್ವಾಗತ,',
  },
  authorLine: {
    en: 'Srinivas Patel Punyala · Author of "Heal From The Root"',
    hi: 'Srinivas Patel Punyala · "Heal From The Root" के लेखक',
    te: 'Srinivas Patel Punyala · "Heal From The Root" రచయిత',
    kn: 'Srinivas Patel Punyala · "Heal From The Root" ಲೇಖಕರು',
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// FOOTER BUTTONS + PROGRESS
// ═════════════════════════════════════════════════════════════════════════════

export const FOOTER: Record<string, LangString> = {
  back: {
    hi: 'Back',
    en: 'Back',
    te: 'వెనక్కి',
    kn: 'ಹಿಂದೆ',
  },
  continueLabel: {
    hi: 'Continue · आगे',
    en: 'Continue',
    te: 'ముందుకు',
    kn: 'ಮುಂದೆ',
  },
  finalLabel: {
    hi: 'Start Healing Journey',
    en: 'Start Healing Journey',
    te: 'Healing Journey మొదలుపెట్టండి',
    kn: 'Healing Journey ಪ್ರಾರಂಭಿಸಿ',
  },
  stepCounter: {
    hi: 'Step',
    en: 'Step',
    te: 'అడుగు',
    kn: 'ಹಂತ',
  },
  of: {
    hi: 'of',
    en: 'of',
    te: '/',
    kn: '/',
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// HELPER — Get string by language (falls back to English, then Hindi)
// ═════════════════════════════════════════════════════════════════════════════

/**
 * Resolve a multilingual string for the chosen language.
 * Fallback chain: requested → English → Hindi → first available.
 *
 * Why fallback? Phase 1 (this round): only hi/en/te have translations.
 * Kannada (kn) keys may be missing — we gracefully fall back to English so
 * the UI never shows undefined.
 */
export function t(str: LangString, lang: AppLang): string {
  return str[lang] || str.en || str.hi || Object.values(str)[0] || '';
}
