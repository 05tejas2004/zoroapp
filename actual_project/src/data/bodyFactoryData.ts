// ─────────────────────────────────────────────────────────────────────────────
// bodyFactoryData.ts — 12-organ nutrient map for BodyFactoryEducation page.
//
// Source: Sir's "Heal From The Root" book Ch 2 — "Your Body's Organs and
// Their Needs" — Factory analogy: organs = workers, nutrients = salary.
//
// R99-α-5 (2026-05-29 night) — Sir's directive:
// Replace CommitmentContract (premature commitment, Rule 5 false confidence)
// with educational organ-nutrient map. Patient sees body's needs BEFORE
// committing to protocol. Sets up baseline lab test relevance.
//
// Translation pattern (Sir's revised rule 2026-05-29):
//   - Telugu: maximum conceptual + connective words
//   - English: medical/scientific specific names (vitamins, minerals,
//     organ scientific names retained for clarity)
//   - Code-switching natural per book voice
//
// All 12 organs from book-foundation-notes.md Section 9 (organ-nutrient map).
// ─────────────────────────────────────────────────────────────────────────────

import type { LangString } from './onboardingTranslations';

export type OrganColor =
  | 'amber' | 'rose' | 'violet' | 'emerald' | 'sky'
  | 'pink' | 'coral' | 'green' | 'orange' | 'teal'
  | 'indigo' | 'crimson';

export interface OrganNutrient {
  /** Stable id for React keys. */
  id: string;
  /** Single emoji representing the organ — fallback when svgIcon absent. */
  emoji: string;
  /**
   * R99-α-5c — anatomical icon id mapping to healthicons-react component
   * in OrganIcons.tsx. When present, OrganCard renders the proper anatomical
   * SVG instead of the emoji fallback. CC0 public domain icons by
   * Resolve to Save Lives (healthicons.org).
   */
  svgIcon?: 'liver' | 'heart' | 'kidneys' | 'brain' | 'muscles' | 'gut' | 'thyroid' | 'hormonal' | 'skin' | 'blood';
  /** Card accent color theme. */
  color: OrganColor;
  /** Multilingual organ name (Telugu/Hindi script + English transliteration). */
  name: LangString;
  /** Function description — Sir's code-switching pattern. */
  function: LangString;
  /** Key nutrient "salary" — always English (specific names per Sir's rule). */
  nutrients: string[];
  /** What happens if salary stops — book Ch 2 consequence line. */
  salaryStops: LangString;
  /** Book chapter reference (developer audit). */
  bookRef: string;
}

// ═════════════════════════════════════════════════════════════════════════════
// HERO + CLOSING STRINGS
// ═════════════════════════════════════════════════════════════════════════════

export const BODY_FACTORY_HERO: Record<string, LangString> = {
  tag: {
    hi: '🏭 आपका शरीर · YOUR BODY',
    en: '🏭 YOUR BODY · A FACTORY',
    te: '🏭 మీ శరీరం · ఒక ఫ్యాక్టరీ',
    kn: '🏭 ನಿಮ್ಮ ಶರೀರ · ಒಂದು ಫ್ಯಾಕ್ಟರಿ',
  },
  heading: {
    hi: 'आपका शरीर एक factory है',
    en: 'Your body is a factory',
    te: 'మీ శరీరం ఒక ఫ్యాక్టరీ',
    kn: 'ನಿಮ್ಮ ಶರೀರ ಒಂದು ಫ್ಯಾಕ್ಟರಿ',
  },
  subtitle: {
    hi: '12 workers · 12 organs · हर एक को अपनी salary चाहिए',
    en: '12 workers · 12 organs · each one needs its salary',
    te: '12 కార్మికులు · 12 అవయవాలు · ప్రతి ఒక్కరికీ తనదైన జీతం కావాలి',
    kn: '12 ಕಾರ್ಮಿಕರು · 12 ಅವಯವಗಳು · ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ತಮ್ಮದೇ ಸಂಬಳ ಬೇಕು',
  },
  bookQuote: {
    hi: '"एक factory चलती है 12 workers से. हर एक का अपना काम. अगर एक worker को भी months तक salary न मिले — वो worker आना बंद कर देता है."',
    en: '"Imagine a factory running with 12 workers. Each worker has a specific job. If even one worker doesn\'t receive salary for months — that worker stops showing up."',
    te: '"ఒక ఫ్యాక్టరీని ఊహించుకోండి — 12 మంది కార్మికులతో నడిచేది. ప్రతి కార్మికుడికీ తనదైన పని ఉంటుంది. ఏ ఒక్క కార్మికుడికీ నెలల తరబడి జీతం అందకపోతే — ఆ కార్మికుడు రావడం మానేస్తాడు."',
    kn: '"ಒಂದು ಫ್ಯಾಕ್ಟರಿಯನ್ನು ಊಹಿಸಿಕೊಳ್ಳಿ — 12 ಮಂದಿ ಕಾರ್ಮಿಕರಿಂದ ನಡೆಯುತ್ತಿರುವುದು. ಪ್ರತಿಯೊಬ್ಬ ಕಾರ್ಮಿಕನಿಗೂ ತನ್ನದೇ ಕೆಲಸ ಇರುತ್ತದೆ. ಒಬ್ಬೇ ಕಾರ್ಮಿಕನಿಗೂ ತಿಂಗಳುಗಟ್ಟಲೆ ಸಂಬಳ ತಲುಪದಿದ್ದರೆ — ಆ ಕಾರ್ಮಿಕ ಬರುವುದನ್ನು ನಿಲ್ಲಿಸುತ್ತಾನೆ."',
  },
  bookCitation: {
    hi: '— Heal From The Root, Chapter 2',
    en: '— Heal From The Root, Chapter 2',
    te: '— Heal From The Root, Chapter 2',
    kn: '— Heal From The Root, Chapter 2',
  },
};

export const BODY_FACTORY_CLOSING: Record<string, LangString> = {
  insightTag: {
    hi: '💡 असली समझ',
    en: '💡 KEY INSIGHT',
    te: '💡 ముఖ్యమైన అవగాహన',
    kn: '💡 ಮುಖ್ಯವಾದ ಅರಿವು',
  },
  insightText: {
    hi: 'Skin · Hair आपकी inner health के mirrors हैं — problem नहीं. कोई shampoo, कोई cream बाहर से ठीक नहीं कर सकती जो अंदर से टूटा है.',
    en: 'Skin · Hair are mirrors of your inner health — not problems. No shampoo, no cream can fix from outside what is broken inside.',
    te: 'చర్మం · వెంట్రుకలు మీ లోపలి ఆరోగ్యానికి అద్దాలు — సమస్య కాదు. లోపల విరిగిపోయినదాన్ని బయట నుండి ఏ shampoo, ఏ cream సరిచేయలేవు.',
    kn: 'ಚರ್ಮ · ಕೂದಲು ನಿಮ್ಮ ಒಳಗಿನ ಆರೋಗ್ಯದ ಕನ್ನಡಿಗಳು — ಸಮಸ್ಯೆ ಅಲ್ಲ. ಒಳಗೆ ಒಡೆದದ್ದನ್ನು ಯಾವ shampoo, ಯಾವ cream ಹೊರಗಿನಿಂದ ಸರಿಪಡಿಸಲಾರವು.',
  },
  bridgeTag: {
    hi: '➜ अगला कदम',
    en: '➜ NEXT STEP',
    te: '➜ తదుపరి అడుగు',
    kn: '➜ ಮುಂದಿನ ಹೆಜ್ಜೆ',
  },
  bridgeText: {
    hi: 'आपके Baseline Lab Test से पता चलेगा — किस worker को salary missing है. फिर हम exact food + supplements से वो worker को ज़िंदा करेंगे.',
    en: 'Your Baseline Lab Test will reveal — which worker is missing salary. Then we will revive that worker with exact food + supplements.',
    te: 'మీ Baseline Lab Test ద్వారా తెలుస్తుంది — ఏ కార్మికుడికి జీతం అందడం లేదో. ఆ తర్వాత సరైన ఆహారం + supplements తో ఆ కార్మికుడిని తిరిగి పనిలోకి తీసుకువస్తాము.',
    kn: 'ನಿಮ್ಮ Baseline Lab Test ಮೂಲಕ ತಿಳಿಯುತ್ತದೆ — ಯಾವ ಕಾರ್ಮಿಕನಿಗೆ ಸಂಬಳ ತಲುಪುತ್ತಿಲ್ಲ ಎಂದು. ನಂತರ ಸರಿಯಾದ ಆಹಾರ + supplements ಮೂಲಕ ಆ ಕಾರ್ಮಿಕನನ್ನು ಮತ್ತೆ ಕೆಲಸಕ್ಕೆ ಕರೆತರುತ್ತೇವೆ.',
  },
  continueLabel: {
    hi: 'समझ गया · आगे बढ़ें',
    en: 'Got it · Continue',
    te: 'అర్థమైంది · ముందుకు',
    kn: 'ಅರ್ಥವಾಯಿತು · ಮುಂದೆ',
  },
  skipLabel: {
    hi: 'अभी skip करें',
    en: 'Skip for now',
    te: 'ఇప్పటికి skip చేయండి',
    kn: 'ಈಗ skip ಮಾಡಿ',
  },
  // R99-β: per-card "Salary (key nutrients)" label — was hardcoded English in
  // BodyFactoryEducation.tsx (showed for ALL languages). Made language-aware so
  // the Telugu view reads జీతం (ముఖ్య పోషకాలు), consistent with the జీతం ఆగితే →
  // cards. en/hi keep the prior English label (zero regression); kn falls back to en.
  nutrientsLabel: {
    hi: 'Salary (key nutrients)',
    en: 'Salary (key nutrients)',
    te: 'జీతం (ముఖ్య పోషకాలు)',
    kn: 'ಸಂಬಳ (ಮುಖ್ಯ ಪೋಷಕಾಂಶಗಳು)',
  },
  // Rule 12 — author attribution line (2026-06-09)
  authorLine: {
    en: 'Srinivas Patel Punyala · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
    hi: 'श्रीनिवास पटेल पुण्याला · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
    te: 'శ్రీనివాస్ పటేల్ పుణ్యాల · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
    kn: 'ಶ್ರೀನಿವಾಸ್ ಪಟೇಲ್ ಪುಣ್ಯಾಲ · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// 12 ORGANS — Book Ch 2 organ-nutrient table
// ═════════════════════════════════════════════════════════════════════════════

export const BODY_FACTORY_ORGANS: OrganNutrient[] = [
  // ─── 1. LIVER ──────────────────────────────────────────────────────────
  // R99-α-5b: Sir replaced brown-circle emoji with proper liver SVG
  {
    id: 'liver',
    emoji: '🟤',
    svgIcon: 'liver',
    color: 'amber',
    name: {
      hi: 'जिगर · Liver',
      en: 'Liver',
      te: 'కాలేయం · Liver',
      kn: 'ಲಿವರ್ · Liver',
    },
    function: {
      hi: 'Detox · Cholesterol regulation · Energy storage',
      en: 'Detox · Cholesterol regulation · Energy storage',
      te: 'Detox · Cholesterol regulation · శక్తి storage',
      kn: 'Detox · Cholesterol regulation · ಶಕ್ತಿ storage',
    },
    nutrients: ['B Vitamins', 'Choline', 'Zinc', 'Glutathione'],
    salaryStops: {
      hi: 'Salary रुकी → Brain fog, hormonal swings, toxin buildup',
      en: 'Salary stops → Brain fog, hormonal swings, toxin buildup',
      te: 'జీతం ఆగితే → Brain fog, hormonal swings, toxin buildup',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Brain fog, hormonal swings, toxin buildup',
    },
    bookRef: 'Ch 2 · Liver row',
  },

  // ─── 2. HEART ──────────────────────────────────────────────────────────
  {
    id: 'heart',
    emoji: '❤️',
    svgIcon: 'heart',
    color: 'rose',
    name: {
      hi: 'दिल · Heart',
      en: 'Heart',
      te: 'గుండె · Heart',
      kn: 'ಹೃದಯ · Heart',
    },
    function: {
      hi: 'Blood pumping · Rhythm maintain करना',
      en: 'Blood pumping · Rhythm maintenance',
      te: 'Blood pumping · Rhythm maintain చేయడం',
      kn: 'Blood pumping · Rhythm ನಿರ್ವಹಣೆ',
    },
    nutrients: ['Magnesium', 'CoQ10', 'Vitamin K2'],
    salaryStops: {
      hi: 'Salary रुकी → Irregular rhythm, High BP, fatigue',
      en: 'Salary stops → Irregular rhythm, High BP, fatigue',
      te: 'జీతం ఆగితే → Irregular rhythm, High BP, fatigue',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Irregular rhythm, High BP, fatigue',
    },
    bookRef: 'Ch 2 · Heart row',
  },

  // ─── 3. KIDNEYS ────────────────────────────────────────────────────────
  // R99-α-5b: Sir replaced single-bean emoji with proper kidneys-pair SVG
  {
    id: 'kidneys',
    emoji: '🫘',
    svgIcon: 'kidneys',
    color: 'coral',
    name: {
      hi: 'गुर्दे · Kidneys',
      en: 'Kidneys',
      te: 'మూత్రపిండాలు · Kidneys',
      kn: 'ಮೂತ್ರಪಿಂಡಗಳು · Kidneys',
    },
    function: {
      hi: 'Blood filtration · Electrolyte balance',
      en: 'Blood filtration · Electrolyte balance',
      te: 'Blood filtration · Electrolyte balance',
      kn: 'Blood filtration · Electrolyte balance',
    },
    nutrients: ['Potassium', 'Magnesium', 'Vitamin C', 'Zinc'],
    salaryStops: {
      hi: 'Salary रुकी → Toxin retention, BP rises, swelling',
      en: 'Salary stops → Toxin retention, BP rises, swelling',
      te: 'జీతం ఆగితే → Toxin retention, BP rises, swelling',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Toxin retention, BP rises, swelling',
    },
    bookRef: 'Ch 2 · Kidneys row',
  },

  // ─── 4. BRAIN ──────────────────────────────────────────────────────────
  {
    id: 'brain',
    emoji: '🧠',
    svgIcon: 'brain',
    color: 'violet',
    name: {
      hi: 'दिमाग · Brain',
      en: 'Brain',
      te: 'మెదడు · Brain',
      kn: 'ಮೆದುಳು · Brain',
    },
    function: {
      hi: 'Signaling · Memory · Mood',
      en: 'Signaling · Memory · Mood',
      te: 'Signaling · Memory · Mood',
      kn: 'Signaling · Memory · Mood',
    },
    nutrients: ['B12', 'Choline', 'Zinc'],
    salaryStops: {
      hi: 'Salary रुकी → Brain fog, depression, memory decline',
      en: 'Salary stops → Brain fog, depression, memory decline',
      te: 'జీతం ఆగితే → Brain fog, depression, memory decline',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Brain fog, depression, memory decline',
    },
    bookRef: 'Ch 2 · Brain row',
  },

  // ─── 5. BONES ──────────────────────────────────────────────────────────
  // R99-α-5d: Sir preferred the 🦴 bone emoji over the dark Skeleton healthicon
  // ("Normal bone का pic जो पहले डाले थे वही अच्छा है"). No svgIcon → emoji fallback.
  {
    id: 'bones',
    emoji: '🦴',
    color: 'amber',
    name: {
      hi: 'हड्डियाँ · Bones',
      en: 'Bones',
      te: 'ఎముకలు · Bones',
      kn: 'ಮೂಳೆಗಳು · Bones',
    },
    function: {
      hi: 'Structure · Mineral storage',
      en: 'Structure · Mineral storage',
      te: 'Structure · Mineral storage',
      kn: 'Structure · Mineral storage',
    },
    nutrients: ['Calcium', 'Vitamin D3', 'K2', 'Magnesium', 'Zinc'],
    salaryStops: {
      hi: 'Salary रुकी → Osteoporosis, joint pain, fractures',
      en: 'Salary stops → Osteoporosis, joint pain, fractures',
      te: 'జీతం ఆగితే → Osteoporosis, joint pain, fractures',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Osteoporosis, joint pain, fractures',
    },
    bookRef: 'Ch 2 · Bones row',
  },

  // ─── 6. MUSCLES ────────────────────────────────────────────────────────
  {
    id: 'muscles',
    emoji: '💪',
    svgIcon: 'muscles',
    color: 'rose',
    name: {
      hi: 'मांसपेशियाँ · Muscles',
      en: 'Muscles',
      te: 'కండరాలు · Muscles',
      kn: 'ಸ್ನಾಯುಗಳು · Muscles',
    },
    function: {
      hi: 'Movement · Glucose storage (शरीर में सबसे बड़ा store)',
      en: 'Movement · Glucose storage (body\'s largest store)',
      te: 'Movement · Glucose storage (శరీరంలో అతిపెద్ద store)',
      kn: 'Movement · Glucose storage (ಶರೀರದಲ್ಲಿ ಅತಿ ದೊಡ್ಡ store)',
    },
    nutrients: ['Protein', 'Magnesium', 'Iron', 'B6'],
    salaryStops: {
      hi: 'Salary रुकी → Sarcopenia, weakness, insulin resistance',
      en: 'Salary stops → Sarcopenia, weakness, insulin resistance',
      te: 'జీతం ఆగితే → Sarcopenia, weakness, insulin resistance',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Sarcopenia, weakness, insulin resistance',
    },
    bookRef: 'Ch 2 · Muscles row · Ch 7 muscle = glucose tank',
  },

  // ─── 7. GUT / DIGESTION SYSTEM ─────────────────────────────────────────
  // R99-α-5b: Sir clarified "Gut" = digestion system (जीरना व्यवस्था / జీర్ణ
  // వ్యవస్థ) — patients understand "digestion" better than "Gut" abstract term.
  // Also: SVG icon replaces sprout emoji (which was symbolic but not
  // anatomically suggestive of intestines).
  {
    id: 'gut',
    emoji: '🌱',
    svgIcon: 'gut',
    color: 'emerald',
    name: {
      hi: 'पाचन तंत्र · Digestion',
      en: 'Digestion · Gut',
      te: 'జీర్ణ వ్యవస్థ · Digestion',
      kn: 'ಜೀರ್ಣ ವ್ಯವಸ್ಥೆ · Digestion',
    },
    function: {
      hi: 'Nutrient absorption · Immunity · Serotonin (90%)',
      en: 'Nutrient absorption · Immunity · Serotonin (90%)',
      te: 'Nutrient absorption · Immunity · Serotonin (90%)',
      kn: 'Nutrient absorption · Immunity · Serotonin (90%)',
    },
    nutrients: ['Fiber', 'Probiotics', 'Zinc', 'Glutamine', 'Vitamin D'],
    salaryStops: {
      hi: 'Salary रुकी → Leaky gut, autoimmune, anxiety, dysbiosis',
      en: 'Salary stops → Leaky gut, autoimmune, anxiety, dysbiosis',
      te: 'జీతం ఆగితే → Leaky gut, autoimmune, anxiety, dysbiosis',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Leaky gut, autoimmune, anxiety, dysbiosis',
    },
    bookRef: 'Ch 2 · Gut row · Ch 11 Probiotic Milk Step 2',
  },

  // ─── 8. THYROID ────────────────────────────────────────────────────────
  {
    id: 'thyroid',
    emoji: '🦋',
    svgIcon: 'thyroid',
    color: 'coral',
    name: {
      hi: 'थायराइड · Thyroid',
      en: 'Thyroid',
      te: 'థైరాయిడ్ · Thyroid',
      kn: 'ಥೈರಾಯ್ಡ್ · Thyroid',
    },
    function: {
      hi: 'Metabolism · Energy · Body temperature',
      en: 'Metabolism · Energy · Body temperature',
      te: 'Metabolism · శక్తి · Body temperature',
      kn: 'Metabolism · ಶಕ್ತಿ · Body temperature',
    },
    nutrients: ['Iodine', 'Selenium', 'Zinc', 'Vitamin D', 'B12'],
    salaryStops: {
      hi: 'Salary रुकी → Hypothyroidism, fatigue, weight gain, hair fall',
      en: 'Salary stops → Hypothyroidism, fatigue, weight gain, hair fall',
      te: 'జీతం ఆగితే → Hypothyroidism, fatigue, weight gain, hair fall',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Hypothyroidism, fatigue, weight gain, hair fall',
    },
    bookRef: 'Ch 2 · Thyroid row · Ch 13 Arun case (TSH 147→6)',
  },

  // ─── 9. HORMONAL SYSTEM ────────────────────────────────────────────────
  // R99-α-5b: Sir changed "Cholesterol" → "Good Fats" — patient-friendly
  // language. Clinically the book Ch 5 says cholesterol-rich foods (ghee,
  // butter, eggs) are therapeutic for hormones, but "Cholesterol" as a chip
  // confuses patients (they're conditioned to fear it). "Good Fats" is
  // accurate, friendly, and aligned with book's revised messaging.
  // Also: SVG icon (3 connected endocrine nodes) replaces flower emoji.
  {
    id: 'hormonal',
    emoji: '🌸',
    svgIcon: 'hormonal',
    color: 'pink',
    name: {
      hi: 'हार्मोनल system · Hormonal',
      en: 'Hormonal System',
      te: 'హార్మోన్ల వ్యవస్థ · Hormonal',
      kn: 'ಹಾರ್ಮೋನು ವ್ಯವಸ್ಥೆ · Hormonal',
    },
    function: {
      hi: 'Reproduction · Mood · Energy regulation',
      en: 'Reproduction · Mood · Energy regulation',
      te: 'Reproduction · Mood · Energy regulation',
      kn: 'Reproduction · Mood · Energy regulation',
    },
    nutrients: ['Good Fats', 'Zinc', 'Vitamin D', 'B6'],
    salaryStops: {
      hi: 'Salary रुकी → PCOD, irregular periods, low testosterone, infertility',
      en: 'Salary stops → PCOD, irregular periods, low testosterone, infertility',
      te: 'జీతం ఆగితే → PCOD, irregular periods, low testosterone, infertility',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → PCOD, irregular periods, low testosterone, infertility',
    },
    bookRef: 'Ch 2 · Hormonal row · Ch 15 body types',
  },

  // ─── 10. SKIN ──────────────────────────────────────────────────────────
  // R99-α-5c: Sir specifically called out ✨ sparkles emoji was wrong for skin.
  // Replaced with healthicons `Body` silhouette — represents skin as outermost
  // organ. No standalone Skin icon exists in healthicons.
  {
    id: 'skin',
    emoji: '✨',
    svgIcon: 'skin',
    color: 'orange',
    name: {
      hi: 'त्वचा · Skin',
      en: 'Skin',
      te: 'చర్మం · Skin',
      kn: 'ಚರ್ಮ · Skin',
    },
    function: {
      hi: 'Protection · Detox support',
      en: 'Protection · Detox support',
      te: 'Protection · Detox support',
      kn: 'Protection · Detox support',
    },
    nutrients: ['Zinc', 'Vitamin C', 'Vitamin E', 'Biotin'],
    salaryStops: {
      hi: 'Salary रुकी → Acne, eczema, psoriasis, slow healing',
      en: 'Salary stops → Acne, eczema, psoriasis, slow healing',
      te: 'జీతం ఆగితే → Acne, eczema, psoriasis, slow healing',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Acne, eczema, psoriasis, slow healing',
    },
    bookRef: 'Ch 2 · Skin row · Mirror not problem',
  },

  // ─── 11. HAIR ──────────────────────────────────────────────────────────
  {
    id: 'hair',
    emoji: '💇',
    color: 'teal',
    name: {
      hi: 'बाल · Hair',
      en: 'Hair',
      te: 'వెంట్రుకలు · Hair',
      kn: 'ಕೂದಲು · Hair',
    },
    function: {
      hi: 'Growth · Strength · Vitality reflection',
      en: 'Growth · Strength · Vitality reflection',
      te: 'Growth · Strength · Vitality reflection',
      kn: 'Growth · Strength · Vitality reflection',
    },
    nutrients: ['Biotin', 'Iron', 'Zinc', 'Protein', 'Vitamin D', 'B12'],
    salaryStops: {
      hi: 'Salary रुकी → Hair fall, thinning, greying, brittleness',
      en: 'Salary stops → Hair fall, thinning, greying, brittleness',
      te: 'జీతం ఆగితే → Hair fall, thinning, greying, brittleness',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Hair fall, thinning, greying, brittleness',
    },
    bookRef: 'Ch 2 · Hair row',
  },

  // ─── 12. BLOOD ─────────────────────────────────────────────────────────
  {
    id: 'blood',
    emoji: '🩸',
    svgIcon: 'blood',
    color: 'crimson',
    name: {
      hi: 'खून · Blood',
      en: 'Blood',
      te: 'రక్తం · Blood',
      kn: 'ರಕ್ತ · Blood',
    },
    function: {
      hi: 'Oxygen transport · Immunity · Nutrient delivery',
      en: 'Oxygen transport · Immunity · Nutrient delivery',
      te: 'Oxygen transport · Immunity · Nutrient delivery',
      kn: 'Oxygen transport · Immunity · Nutrient delivery',
    },
    nutrients: ['Iron', 'B12', 'Folate', 'Vitamin C', 'Vitamin K'],
    salaryStops: {
      hi: 'Salary रुकी → Anemia, fatigue, breathlessness, slow healing',
      en: 'Salary stops → Anemia, fatigue, breathlessness, slow healing',
      te: 'జీతం ఆగితే → Anemia, fatigue, breathlessness, slow healing',
      kn: 'ಸಂಬಳ ನಿಂತರೆ → Anemia, fatigue, breathlessness, slow healing',
    },
    bookRef: 'Ch 2 · Blood row',
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// COLOR PALETTE (matches Sir's brand)
// ═════════════════════════════════════════════════════════════════════════════

export const ORGAN_COLOR_PALETTE: Record<OrganColor, {
  bg: string;
  bgSoft: string;
  border: string;
  text: string;
  ring: string;
}> = {
  amber:    { bg: 'bg-amber-100',    bgSoft: 'bg-amber-50',    border: 'border-amber-300',    text: 'text-amber-900',    ring: 'ring-amber-300' },
  rose:     { bg: 'bg-rose-100',     bgSoft: 'bg-rose-50',     border: 'border-rose-300',     text: 'text-rose-900',     ring: 'ring-rose-300' },
  violet:   { bg: 'bg-violet-100',   bgSoft: 'bg-violet-50',   border: 'border-violet-300',   text: 'text-violet-900',   ring: 'ring-violet-300' },
  emerald:  { bg: 'bg-emerald-100',  bgSoft: 'bg-emerald-50',  border: 'border-emerald-300',  text: 'text-emerald-900',  ring: 'ring-emerald-300' },
  sky:      { bg: 'bg-sky-100',      bgSoft: 'bg-sky-50',      border: 'border-sky-300',      text: 'text-sky-900',      ring: 'ring-sky-300' },
  pink:     { bg: 'bg-pink-100',     bgSoft: 'bg-pink-50',     border: 'border-pink-300',     text: 'text-pink-900',     ring: 'ring-pink-300' },
  coral:    { bg: 'bg-orange-100',   bgSoft: 'bg-orange-50',   border: 'border-orange-300',   text: 'text-orange-900',   ring: 'ring-orange-300' },
  green:    { bg: 'bg-green-100',    bgSoft: 'bg-green-50',    border: 'border-green-300',    text: 'text-green-900',    ring: 'ring-green-300' },
  orange:   { bg: 'bg-orange-100',   bgSoft: 'bg-orange-50',   border: 'border-orange-300',   text: 'text-orange-900',   ring: 'ring-orange-300' },
  teal:     { bg: 'bg-teal-100',     bgSoft: 'bg-teal-50',     border: 'border-teal-300',     text: 'text-teal-900',     ring: 'ring-teal-300' },
  indigo:   { bg: 'bg-indigo-100',   bgSoft: 'bg-indigo-50',   border: 'border-indigo-300',   text: 'text-indigo-900',   ring: 'ring-indigo-300' },
  crimson:  { bg: 'bg-red-100',      bgSoft: 'bg-red-50',      border: 'border-red-300',      text: 'text-red-900',      ring: 'ring-red-300' },
};
