import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, XCircle, Wheat, Drumstick, UtensilsCrossed } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { useAppContext } from './AppContext';

// ─────────────────────────────────────────────────────────────────────────────
// ProtocolFoodGuide — Zero-API reference panel showing what the patient
// CAN and CANNOT eat, derived from their own profile (dietType, conditions).
//
// Replaces the removed Quick Pick (ChipMealLogger). Added 2026-06-08 per
// Dr. Srinivas's directive: "clearly हमारे diet के instructions क्या खाना,
// क्या नहीं खाना? According to उनके medical reports उनके condition के according
// वहां पर show होना चाहिए."
//
// Rule 4: ZERO API. All logic is hardcoded TypeScript.
// Rule 12: All 4 languages in same commit — EN / HI / TE / KN.
// Rule 5: Patient safety — dietType and conditions drive every section.
// ─────────────────────────────────────────────────────────────────────────────

type Lang = 'en' | 'hi' | 'te' | 'kn';
type DietKey = 'jain' | 'vegan' | 'vegetarian' | 'eggetarian' | 'pescatarian' | 'non_veg' | 'heal_from_root';

// ── Helpers ──────────────────────────────────────────────────────────────────

function getLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const s = localStorage.getItem('zoro_language');
  if (s === 'hi' || s === 'te' || s === 'kn') return s;
  return 'en';
}

function deriveDiet(userData: any): DietKey {
  const t = userData?.dietType;
  const v = userData?.vegetarianMode;
  if (t === 'jain') return 'jain';
  if (t === 'vegan') return 'vegan';
  if (t === 'heal_from_root') return 'heal_from_root';
  if (t === 'pescatarian') return 'pescatarian';
  if (t === 'vegetarian') return v === 'eggetarian' ? 'eggetarian' : 'vegetarian';
  if (t === 'eggetarian') return 'eggetarian';
  if (t === 'non_vegetarian') return 'non_veg';
  if (v === 'eggetarian') return 'eggetarian';
  if (v === 'mixed' || v === 'non_vegetarian') return 'non_veg';
  return 'vegetarian';
}

function getConditions(userData: any): Set<string> {
  const set = new Set<string>();
  const cond = (userData?.otherConditions || '').toLowerCase();
  const goal = (userData?.goal || '').toLowerCase();
  if (/diabetes|diabetic|t2d/.test(cond) || /reverse_diabetes/.test(goal)) set.add('diabetes');
  if (/pcos|pcod/.test(cond) || /improve_pcos/.test(goal)) set.add('pcos');
  if (/fatty liver|masld|nafld/.test(cond) || /reverse_fatty_liver/.test(goal)) set.add('fatty_liver');
  if (/ckd|kidney/.test(cond)) set.add('ckd');
  if (/thyroid|hypothyroid/.test(cond)) set.add('thyroid');
  return set;
}

// ── UI strings ────────────────────────────────────────────────────────────────

const UI: Record<Lang, {
  title: string; subtitle: string;
  secCarb: string; secProtein: string; secMeals: string;
  allowed: string; restricted: string;
  breakfast: string; lunch: string; snack: string; dinner: string;
  zeroGrain: string; milletLunch: string;
  fontClass: string;
}> = {
  en: {
    title: 'Protocol Food Guide',
    subtitle: 'What to eat · what to avoid — matched to your health profile',
    secCarb: 'Carbohydrates',
    secProtein: 'Protein',
    secMeals: 'Meal Plan',
    allowed: 'Allowed',
    restricted: 'Restricted',
    breakfast: 'Breakfast (7:30 AM)',
    lunch: 'Lunch (12:30 PM)',
    snack: 'Snack (4 PM)',
    dinner: 'Dinner (by 8 PM)',
    zeroGrain: 'Zero grain',
    milletLunch: '20% millet only at lunch',
    fontClass: '',
  },
  hi: {
    title: 'Protocol Food Guide',
    subtitle: 'क्या खाएं · क्या नहीं — आपके health profile के अनुसार',
    secCarb: 'Carbohydrates',
    secProtein: 'Protein',
    secMeals: 'Meal Plan',
    allowed: 'खा सकते हैं',
    restricted: 'नहीं खाना',
    breakfast: 'सुबह का नाश्ता (7:30 AM)',
    lunch: 'दोपहर का खाना (12:30 PM)',
    snack: 'शाम का Snack (4 PM)',
    dinner: 'रात का खाना (8 PM तक)',
    zeroGrain: 'अनाज बिल्कुल नहीं',
    milletLunch: 'दोपहर में केवल 20% Millet',
    fontClass: 'font-hindi',
  },
  te: {
    title: 'Protocol Food Guide',
    subtitle: 'ఏమి తినాలి · ఏమి తినకూడదు — మీ ఆరోగ్య profile ప్రకారం',
    secCarb: 'Carbohydrates',
    secProtein: 'Protein',
    secMeals: 'Meal Plan',
    allowed: 'తినవచ్చు',
    restricted: 'తినకూడదు',
    breakfast: 'అల్పాహారం (7:30 AM)',
    lunch: 'మధ్యాహ్న భోజనం (12:30 PM)',
    snack: 'సాయంత్రం Snack (4 PM)',
    dinner: 'రాత్రి భోజనం (8 PM లోపు)',
    zeroGrain: 'ధాన్యాలు అస్సలు వద్దు',
    milletLunch: 'మధ్యాహ్నం మాత్రమే 20% Millet',
    fontClass: 'font-telugu',
  },
  kn: {
    title: 'Protocol Food Guide',
    subtitle: 'ಏನು ತಿನ್ನಬಹುದು · ಏನು ಬೇಡ — ನಿಮ್ಮ ಆರೋಗ್ಯ profile ಪ್ರಕಾರ',
    secCarb: 'Carbohydrates',
    secProtein: 'Protein',
    secMeals: 'Meal Plan',
    allowed: 'ತಿನ್ನಬಹುದು',
    restricted: 'ತಿನ್ನಬಾರದು',
    breakfast: 'ಬೆಳಗಿನ ತಿಂಡಿ (7:30 AM)',
    lunch: 'ಮಧ್ಯಾಹ್ನದ ಊಟ (12:30 PM)',
    snack: 'ಸಂಜೆ Snack (4 PM)',
    dinner: 'ರಾತ್ರಿ ಊಟ (8 PM ಒಳಗೆ)',
    zeroGrain: 'ಧಾನ್ಯ ಬೇಡ',
    milletLunch: 'ಮಧ್ಯಾಹ್ನ ಮಾತ್ರ 20% Millet',
    fontClass: 'font-kannada',
  },
};

// ── Carb data ─────────────────────────────────────────────────────────────────

const CARB_ALLOWED: Record<Lang, string[]> = {
  en: [
    'All leafy greens (palak, methi, dill, curry leaves, coriander)',
    'Gourds & cruciferous (lauki, tinda, karela, cabbage, broccoli, cauliflower)',
    'Allowed root veg: carrot, radish, onion, garlic, ginger',
    'Millet at lunch only (foxtail, kodo, barnyard, little, proso, pearl)',
    'Berries (black grapes with seeds, guava, green apple, papaya, pomegranate)',
    'Coconut (water + flesh)',
  ],
  hi: [
    'सभी leafy greens (पालक, मेथी, सोया, करी पत्ता, धनिया)',
    'Gourds और cruciferous (लौकी, तिंडा, करेला, पत्तागोभी, ब्रोकली)',
    'Allowed root veg: गाजर, मूली, प्याज़, लहसुन, अदरक',
    'Millet केवल दोपहर में (foxtail, kodo, barnyard, little, proso, pearl)',
    'Berries (काले अंगूर, अमरूद, हरा सेब, पपीता, अनार)',
    'नारियल (पानी + गिरी)',
  ],
  te: [
    'అన్ని leafy greens (పాలకూర, మెంతి, సోపు, కరివేపాకు, కొత్తిమీర)',
    'Gourds మరియు cruciferous (సొరకాయ, కాకరకాయ, క్యాబేజీ, బ్రోకలీ)',
    'అనుమతి ఉన్న root veg: క్యారెట్, మూలంగి, ఉల్లిపాయ, వెల్లుల్లి, అల్లం',
    'Lunch లో మాత్రమే Millet (foxtail, kodo, barnyard, little, proso, pearl)',
    'Berries (నల్ల ద్రాక్ష, జామ, ఆకుపచ్చ యాపిల్, బొప్పాయి, దానిమ్మ)',
    'కొబ్బరి (నీళ్ళు + అల్లం)',
  ],
  kn: [
    'ಎಲ್ಲಾ leafy greens (ಪಾಲಕ, ಮೆಂತ್ಯ, ಸಬ್ಸಿಗೆ, ಕರಿಬೇವು, ಕೊತ್ತಂಬರಿ)',
    'Gourds ಮತ್ತು cruciferous (ಸೋರೆಕಾಯಿ, ಹಾಗಲಕಾಯಿ, ಎಲೆಕೋಸು, ಬ್ರಾಕೊಲಿ)',
    'ಅನುಮತಿ ಇರುವ root veg: ಕ್ಯಾರೆಟ್, ಮೂಲಂಗಿ, ಈರುಳ್ಳಿ, ಬೆಳ್ಳುಳ್ಳಿ, ಶುಂಠಿ',
    'Lunch ನಲ್ಲಿ ಮಾತ್ರ Millet (foxtail, kodo, barnyard, little, proso, pearl)',
    'Berries (ಕಪ್ಪು ದ್ರಾಕ್ಷಿ, ಪೇರಲ, ಹಸಿರು ಸೇಬು, ಪಪ್ಪಾಯ, ದಾಳಿಂಬೆ)',
    'ತೆಂಗಿನಕಾಯಿ (ನೀರು + ತಿರುಳು)',
  ],
};

const CARB_RESTRICTED: Record<Lang, string[]> = {
  en: [
    'Rice, wheat, bread, roti made from maida — all banned',
    'Potato, sweet potato, beetroot, yam, arbi — all banned root veg',
    'Sugar, jaggery, honey (in large amounts)',
    'Packaged / processed / ready-to-eat food',
    'Mango, banana, chickoo, custard apple, dragon fruit',
    'Fruit juices (only crystal-clear juices allowed — mausambi, lemon, amla)',
  ],
  hi: [
    'चावल, गेहूं, ब्रेड, मैदे की रोटी — सब बंद',
    'आलू, शकरकंद, चुकंदर, जिमीकंद, अरबी — सभी banned root veg',
    'चीनी, गुड़, शहद (अधिक मात्रा में)',
    'Packaged / processed / ready-to-eat खाना',
    'आम, केला, चीकू, सीताफल, ड्रैगन फ्रूट',
    'Fruit juice (केवल crystal-clear juice — मौसंबी, नींबू, आंवला)',
  ],
  te: [
    'అన్నం, గోధుమ, బ్రెడ్, మైదా రొట్టె — అన్నీ నిషేధం',
    'బంగాళాదుంప, చిలగడదుంప, బీట్‌రూట్, చేమ — అన్నీ banned root veg',
    'పంచదార, బెల్లం, తేనె (అధిక పరిమాణంలో)',
    'Package చేసిన / processed / ready-to-eat ఆహారం',
    'మామిడి, అరటి, సపోట, సీతాఫలం, dragon fruit',
    'Fruit juice (crystal-clear juice మాత్రమే — మొసంబి, నిమ్మ, ఉసిరి)',
  ],
  kn: [
    'ಅನ್ನ, ಗೋಧಿ, ಬ್ರೆಡ್, ಮೈದಾ ರೊಟ್ಟಿ — ಎಲ್ಲಾ ನಿಷೇಧ',
    'ಆಲೂಗಡ್ಡೆ, ಸಿಹಿ ಆಲೂ, ಬೀಟ್‌ರೂಟ್, ಸೇವಂತಿಗೆ ಗೆಡ್ಡೆ — ಎಲ್ಲಾ banned root veg',
    'ಸಕ್ಕರೆ, ಬೆಲ್ಲ, ಜೇನು (ಹೆಚ್ಚಿನ ಪ್ರಮಾಣದಲ್ಲಿ)',
    'Package ಮಾಡಿದ / processed / ready-to-eat ಆಹಾರ',
    'ಮಾವು, ಬಾಳೆ, ಸಪೋಟ, ಸೀತಾಫಲ, dragon fruit',
    'Fruit juice (crystal-clear juice ಮಾತ್ರ — ಮೊಸಂಬಿ, ನಿಂಬೆ, ನೆಲ್ಲಿಕಾಯಿ)',
  ],
};

// Condition-specific extra restrictions
const CARB_CONDITION_NOTES: Record<string, Record<Lang, string>> = {
  diabetes: {
    en: 'Diabetes: even natural sugars from fruit — keep portions small (1 small fruit/day max)',
    hi: 'Diabetes: फल से मिलने वाली natural sugar भी कम करें (1 छोटा फल/दिन अधिकतम)',
    te: 'Diabetes: పండ్ల నుండి వచ్చే natural sugar కూడా తగ్గించాలి (రోజుకు 1 చిన్న పండు మాత్రమే)',
    kn: 'Diabetes: ಹಣ್ಣಿನಿಂದ ಬರುವ natural sugar ಕೂಡ ಕಡಿಮೆ ಮಾಡಿ (ದಿನಕ್ಕೆ 1 ಚಿಕ್ಕ ಹಣ್ಣು ಮಾತ್ರ)',
  },
  pcos: {
    en: 'PCOS: strictly zero sugar, zero refined grain — insulin control is the core goal',
    hi: 'PCOS: sugar और refined grain बिल्कुल नहीं — insulin control सबसे ज़रूरी है',
    te: 'PCOS: పంచదార మరియు refined grain పూర్తిగా వద్దు — insulin control ముఖ్యమైన లక్ష్యం',
    kn: 'PCOS: ಸಕ್ಕರೆ ಮತ್ತು refined grain ಸಂಪೂರ್ಣ ಬೇಡ — insulin control ಮುಖ್ಯ ಗುರಿ',
  },
  fatty_liver: {
    en: 'Fatty liver: fructose is a primary trigger — avoid fruit juice, packaged sauces, and all added sugar',
    hi: 'Fatty liver: fructose सबसे बड़ा trigger — fruit juice, packaged sauces, और added sugar बंद',
    te: 'Fatty liver: fructose ప్రధాన కారణం — fruit juice, packaged sauces, added sugar అన్నీ వద్దు',
    kn: 'Fatty liver: fructose ಮುಖ್ಯ ಕಾರಣ — fruit juice, packaged sauces, added sugar ಎಲ್ಲಾ ಬೇಡ',
  },
  ckd: {
    en: 'CKD: limit high-potassium vegetables (tomato, spinach in large qty). Portions critical.',
    hi: 'CKD: high-potassium सब्ज़ियां कम करें (टमाटर, पालक अधिक मात्रा में नहीं). मात्रा महत्वपूर्ण है।',
    te: 'CKD: high-potassium కూరగాయలు తగ్గించాలి (టమాటా, పాలకూర అధికంగా వద్దు). మోతాదు చాలా ముఖ్యం.',
    kn: 'CKD: high-potassium ತರಕಾರಿ ಕಡಿಮೆ ಮಾಡಿ (ಟೊಮ್ಯಾಟೊ, ಪಾಲಕ ಹೆಚ್ಚಿಗೆ ಬೇಡ). ಪ್ರಮಾಣ ಮುಖ್ಯ.',
  },
};

// ── Protein data ──────────────────────────────────────────────────────────────

const PROTEIN_ALLOWED: Record<DietKey, Record<Lang, string[]>> = {
  jain: {
    en: [
      'Paneer (homemade from A2 milk)',
      'Dahi / yogurt (full-fat, plain)',
      'A2 milk (warm, morning)',
      'A2 ghee (therapeutic — 2–3 tsp/day)',
      'Nuts: almond, walnut, pistachio, cashew (limited)',
      'Seeds: flax, chia, pumpkin, sunflower, sesame, hemp',
      'Microgreens (mustard / radish / fenugreek — 7-14 day)',
    ],
    hi: [
      'Paneer (A2 दूध का homemade)',
      'दही (full-fat, plain)',
      'A2 दूध (गर्म, सुबह)',
      'A2 घी (therapeutic — 2–3 tsp/day)',
      'Nuts: बादाम, अखरोट, पिस्ता, काजू (सीमित)',
      'Seeds: flax, chia, कद्दू, सूरजमुखी, तिल, hemp',
      'Microgreens (sarson / mooli / methi — 7-14 day)',
    ],
    te: [
      'Paneer (A2 పాల నుండి homemade)',
      'పెరుగు (full-fat, plain)',
      'A2 పాలు (వేడిగా, ఉదయం)',
      'A2 నెయ్యి (therapeutic — 2–3 tsp/day)',
      'Nuts: బాదం, వాల్‌నట్, పిస్తా, జీడిపప్పు (తక్కువగా)',
      'Seeds: flax, chia, గుమ్మడి, పొద్దుతిరుగుడు, నువ్వులు, hemp',
      'Microgreens (ఆవాలు / మూలంగి / మెంతి — 7-14 రోజులు)',
    ],
    kn: [
      'Paneer (A2 ಹಾಲಿನ homemade)',
      'ಮೊಸರು (full-fat, plain)',
      'A2 ಹಾಲು (ಬಿಸಿಯಾಗಿ, ಬೆಳಿಗ್ಗೆ)',
      'A2 ತುಪ್ಪ (therapeutic — 2–3 tsp/day)',
      'Nuts: ಬಾದಾಮಿ, ವಾಲ್ನಟ್, ಪಿಸ್ತಾ, ಗೋಡಂಬಿ (ಸೀಮಿತ)',
      'Seeds: flax, chia, ಕುಂಬಳ, ಸೂರ್ಯಕಾಂತಿ, ಎಳ್ಳು, hemp',
      'Microgreens (ಸಾಸಿವೆ / ಮೂಲಂಗಿ / ಮೆಂತ್ಯ — 7-14 ದಿನ)',
    ],
  },
  vegan: {
    en: [
      'A2 ghee (therapeutic — 2–3 tsp/day)',
      'Coconut milk / coconut cream (cooking base)',
      'Nuts: almond, walnut, pistachio, cashew (limited)',
      'Seeds: flax, chia, pumpkin, sunflower, sesame, hemp',
      'Microgreens (mustard / radish / fenugreek — 7-14 day)',
    ],
    hi: [
      'A2 घी (therapeutic — 2–3 tsp/day)',
      'Coconut milk / cream (cooking base)',
      'Nuts: बादाम, अखरोट, पिस्ता, काजू (सीमित)',
      'Seeds: flax, chia, कद्दू, सूरजमुखी, तिल, hemp',
      'Microgreens (sarson / mooli / methi — 7-14 day)',
    ],
    te: [
      'A2 నెయ్యి (therapeutic — 2–3 tsp/day)',
      'Coconut milk / cream (cooking base)',
      'Nuts: బాదం, వాల్‌నట్, పిస్తా, జీడిపప్పు (తక్కువగా)',
      'Seeds: flax, chia, గుమ్మడి, పొద్దుతిరుగుడు, నువ్వులు, hemp',
      'Microgreens (ఆవాలు / మూలంగి / మెంతి — 7-14 రోజులు)',
    ],
    kn: [
      'A2 ತುಪ್ಪ (therapeutic — 2–3 tsp/day)',
      'Coconut milk / cream (cooking base)',
      'Nuts: ಬಾದಾಮಿ, ವಾಲ್ನಟ್, ಪಿಸ್ತಾ, ಗೋಡಂಬಿ (ಸೀಮಿತ)',
      'Seeds: flax, chia, ಕುಂಬಳ, ಸೂರ್ಯಕಾಂತಿ, ಎಳ್ಳು, hemp',
      'Microgreens (ಸಾಸಿವೆ / ಮೂಲಂಗಿ / ಮೆಂತ್ಯ — 7-14 ದಿನ)',
    ],
  },
  vegetarian: {
    en: [
      'Paneer (homemade from A2 milk)',
      'Dahi / yogurt (full-fat, plain)',
      'A2 milk (warm, morning)',
      'A2 ghee (therapeutic — 2–3 tsp/day)',
      'Nuts: almond, walnut, pistachio, cashew (limited)',
      'Seeds: flax, chia, pumpkin, sunflower, sesame, hemp',
      'Microgreens (mustard / radish / fenugreek)',
    ],
    hi: [
      'Paneer (A2 दूध का homemade)',
      'दही (full-fat, plain)',
      'A2 दूध (गर्म, सुबह)',
      'A2 घी (therapeutic — 2–3 tsp/day)',
      'Nuts: बादाम, अखरोट, पिस्ता, काजू (सीमित)',
      'Seeds: flax, chia, कद्दू, सूरजमुखी, तिल, hemp',
      'Microgreens (sarson / mooli / methi)',
    ],
    te: [
      'Paneer (A2 పాల నుండి homemade)',
      'పెరుగు (full-fat, plain)',
      'A2 పాలు (వేడిగా, ఉదయం)',
      'A2 నెయ్యి (therapeutic — 2–3 tsp/day)',
      'Nuts: బాదం, వాల్‌నట్, పిస్తా, జీడిపప్పు (తక్కువగా)',
      'Seeds: flax, chia, గుమ్మడి, పొద్దుతిరుగుడు, నువ్వులు, hemp',
      'Microgreens (ఆవాలు / మూలంగి / మెంతి)',
    ],
    kn: [
      'Paneer (A2 ಹಾಲಿನ homemade)',
      'ಮೊಸರು (full-fat, plain)',
      'A2 ಹಾಲು (ಬಿಸಿಯಾಗಿ, ಬೆಳಿಗ್ಗೆ)',
      'A2 ತುಪ್ಪ (therapeutic — 2–3 tsp/day)',
      'Nuts: ಬಾದಾಮಿ, ವಾಲ್ನಟ್, ಪಿಸ್ತಾ, ಗೋಡಂಬಿ (ಸೀಮಿತ)',
      'Seeds: flax, chia, ಕುಂಬಳ, ಸೂರ್ಯಕಾಂತಿ, ಎಳ್ಳು, hemp',
      'Microgreens (ಸಾಸಿವೆ / ಮೂಲಂಗಿ / ಮೆಂತ್ಯ)',
    ],
  },
  eggetarian: {
    en: [
      'Eggs (whole — yolk is therapeutic; 2–3/day)',
      'Paneer (homemade from A2 milk)',
      'Dahi / yogurt (full-fat, plain)',
      'A2 milk (warm, morning)',
      'A2 ghee (therapeutic — 2–3 tsp/day)',
      'Nuts: almond, walnut, pistachio, cashew (limited)',
      'Seeds: flax, chia, pumpkin, sunflower, sesame, hemp',
    ],
    hi: [
      'Eggs (पूरे — yolk therapeutic है; 2–3/day)',
      'Paneer (A2 दूध का homemade)',
      'दही (full-fat, plain)',
      'A2 दूध (गर्म, सुबह)',
      'A2 घी (therapeutic — 2–3 tsp/day)',
      'Nuts: बादाम, अखरोट, पिस्ता, काजू (सीमित)',
      'Seeds: flax, chia, कद्दू, सूरजमुखी, तिल, hemp',
    ],
    te: [
      'గుడ్లు (పూర్తి — yolk therapeutic; రోజుకు 2–3)',
      'Paneer (A2 పాల నుండి homemade)',
      'పెరుగు (full-fat, plain)',
      'A2 పాలు (వేడిగా, ఉదయం)',
      'A2 నెయ్యి (therapeutic — 2–3 tsp/day)',
      'Nuts: బాదం, వాల్‌నట్, పిస్తా, జీడిపప్పు (తక్కువగా)',
      'Seeds: flax, chia, గుమ్మడి, పొద్దుతిరుగుడు, నువ్వులు, hemp',
    ],
    kn: [
      'ಮೊಟ್ಟೆ (ಪೂರ್ಣ — yolk therapeutic; ದಿನಕ್ಕೆ 2–3)',
      'Paneer (A2 ಹಾಲಿನ homemade)',
      'ಮೊಸರು (full-fat, plain)',
      'A2 ಹಾಲು (ಬಿಸಿಯಾಗಿ, ಬೆಳಿಗ್ಗೆ)',
      'A2 ತುಪ್ಪ (therapeutic — 2–3 tsp/day)',
      'Nuts: ಬಾದಾಮಿ, ವಾಲ್ನಟ್, ಪಿಸ್ತಾ, ಗೋಡಂಬಿ (ಸೀಮಿತ)',
      'Seeds: flax, chia, ಕುಂಬಳ, ಸೂರ್ಯಕಾಂತಿ, ಎಳ್ಳು, hemp',
    ],
  },
  pescatarian: {
    en: [
      'Fish (fresh — rotate varieties; grilled / steamed / curry)',
      'Eggs (whole — yolk is therapeutic; 2–3/day)',
      'Paneer (homemade from A2 milk)',
      'Dahi / yogurt (full-fat, plain)',
      'A2 ghee (therapeutic — 2–3 tsp/day)',
      'Nuts: almond, walnut, pistachio, cashew (limited)',
      'Seeds: flax, chia, pumpkin, sunflower, sesame, hemp',
    ],
    hi: [
      'Fish (ताज़ी — varieties rotate करें; grilled / steamed / curry)',
      'Eggs (पूरे — yolk therapeutic; 2–3/day)',
      'Paneer (A2 दूध का homemade)',
      'दही (full-fat, plain)',
      'A2 घी (therapeutic — 2–3 tsp/day)',
      'Nuts: बादाम, अखरोट, पिस्ता, काजू (सीमित)',
      'Seeds: flax, chia, कद्दू, सूरजमुखी, तिल, hemp',
    ],
    te: [
      'చేప (తాజా — రకాలు మార్చండి; grilled / steamed / curry)',
      'గుడ్లు (పూర్తి — yolk therapeutic; రోజుకు 2–3)',
      'Paneer (A2 పాల నుండి homemade)',
      'పెరుగు (full-fat, plain)',
      'A2 నెయ్యి (therapeutic — 2–3 tsp/day)',
      'Nuts: బాదం, వాల్‌నట్, పిస్తా, జీడిపప్పు (తక్కువగా)',
      'Seeds: flax, chia, గుమ్మడి, పొద్దుతిరుగుడు, నువ్వులు, hemp',
    ],
    kn: [
      'ಮೀನು (ತಾಜಾ — ವಿಧಗಳು ಬದಲಾಯಿಸಿ; grilled / steamed / curry)',
      'ಮೊಟ್ಟೆ (ಪೂರ್ಣ — yolk therapeutic; ದಿನಕ್ಕೆ 2–3)',
      'Paneer (A2 ಹಾಲಿನ homemade)',
      'ಮೊಸರು (full-fat, plain)',
      'A2 ತುಪ್ಪ (therapeutic — 2–3 tsp/day)',
      'Nuts: ಬಾದಾಮಿ, ವಾಲ್ನಟ್, ಪಿಸ್ತಾ, ಗೋಡಂಬಿ (ಸೀಮಿತ)',
      'Seeds: flax, chia, ಕುಂಬಳ, ಸೂರ್ಯಕಾಂತಿ, ಎಳ್ಳು, hemp',
    ],
  },
  non_veg: {
    en: [
      'Eggs (whole — yolk is therapeutic; 2–3/day)',
      'Chicken (fresh; rotate with fish & mutton — not the same protein 2 days in a row)',
      'Fish (fresh, any variety)',
      'Mutton (goat — moderate)',
      'Paneer (homemade from A2 milk)',
      'Dahi / yogurt (full-fat, plain)',
      'A2 ghee (therapeutic — 2–3 tsp/day)',
      'Nuts: almond, walnut, pistachio, cashew (limited)',
    ],
    hi: [
      'Eggs (पूरे — yolk therapeutic; 2–3/day)',
      'Chicken (ताज़ा; fish और mutton के साथ rotate — एक ही protein 2 दिन नहीं)',
      'Fish (ताज़ी, कोई भी variety)',
      'Mutton (बकरे का — moderate)',
      'Paneer (A2 दूध का homemade)',
      'दही (full-fat, plain)',
      'A2 घी (therapeutic — 2–3 tsp/day)',
      'Nuts: बादाम, अखरोट, पिस्ता, काजू (सीमित)',
    ],
    te: [
      'గుడ్లు (పూర్తి — yolk therapeutic; రోజుకు 2–3)',
      'Chicken (తాజా; చేప మరియు మటన్ తో మార్చుకోండి — వరుసగా 2 రోజులు ఒకే protein వద్దు)',
      'చేప (తాజా, ఏ రకమైనా)',
      'మటన్ (మేక మాంసం — మితంగా)',
      'Paneer (A2 పాల నుండి homemade)',
      'పెరుగు (full-fat, plain)',
      'A2 నెయ్యి (therapeutic — 2–3 tsp/day)',
      'Nuts: బాదం, వాల్‌నట్, పిస్తా, జీడిపప్పు (తక్కువగా)',
    ],
    kn: [
      'ಮೊಟ್ಟೆ (ಪೂರ್ಣ — yolk therapeutic; ದಿನಕ್ಕೆ 2–3)',
      'Chicken (ತಾಜಾ; ಮೀನು ಮತ್ತು ಮಟನ್ ಜೊತೆ ಬದಲಿಸಿ — ಸತತ 2 ದಿನ ಒಂದೇ protein ಬೇಡ)',
      'ಮೀನು (ತಾಜಾ, ಯಾವ ರೀತಿ ಆದರೂ)',
      'ಮಟನ್ (ಆಡಿನ ಮಾಂಸ — ಮಿತವಾಗಿ)',
      'Paneer (A2 ಹಾಲಿನ homemade)',
      'ಮೊಸರು (full-fat, plain)',
      'A2 ತುಪ್ಪ (therapeutic — 2–3 tsp/day)',
      'Nuts: ಬಾದಾಮಿ, ವಾಲ್ನಟ್, ಪಿಸ್ತಾ, ಗೋಡಂಬಿ (ಸೀಮಿತ)',
    ],
  },
  heal_from_root: {
    en: [
      'Eggs (whole — yolk is therapeutic; 2–3/day)',
      'Chicken (fresh; rotate with fish & mutton)',
      'Fish (fresh, any variety)',
      'Paneer (homemade from A2 milk)',
      'Dahi / yogurt (full-fat, plain)',
      'A2 ghee (therapeutic — 2–3 tsp/day)',
      'Nuts: almond, walnut, pistachio, cashew (limited)',
      'Seeds: flax, chia, pumpkin, sunflower, sesame, hemp',
    ],
    hi: [
      'Eggs (पूरे — yolk therapeutic; 2–3/day)',
      'Chicken (ताज़ा; fish और mutton के साथ rotate करें)',
      'Fish (ताज़ी, कोई भी variety)',
      'Paneer (A2 दूध का homemade)',
      'दही (full-fat, plain)',
      'A2 घी (therapeutic — 2–3 tsp/day)',
      'Nuts: बादाम, अखरोट, पिस्ता, काजू (सीमित)',
      'Seeds: flax, chia, कद्दू, सूरजमुखी, तिल, hemp',
    ],
    te: [
      'గుడ్లు (పూర్తి — yolk therapeutic; రోజుకు 2–3)',
      'Chicken (తాజా; చేప మరియు మటన్ తో మార్చుకోండి)',
      'చేప (తాజా, ఏ రకమైనా)',
      'Paneer (A2 పాల నుండి homemade)',
      'పెరుగు (full-fat, plain)',
      'A2 నెయ్యి (therapeutic — 2–3 tsp/day)',
      'Nuts: బాదం, వాల్‌నట్, పిస్తా, జీడిపప్పు (తక్కువగా)',
      'Seeds: flax, chia, గుమ్మడి, పొద్దుతిరుగుడు, నువ్వులు, hemp',
    ],
    kn: [
      'ಮೊಟ್ಟೆ (ಪೂರ್ಣ — yolk therapeutic; ದಿನಕ್ಕೆ 2–3)',
      'Chicken (ತಾಜಾ; ಮೀನು ಮತ್ತು ಮಟನ್ ಜೊತೆ ಬದಲಿಸಿ)',
      'ಮೀನು (ತಾಜಾ, ಯಾವ ರೀತಿ ಆದರೂ)',
      'Paneer (A2 ಹಾಲಿನ homemade)',
      'ಮೊಸರು (full-fat, plain)',
      'A2 ತುಪ್ಪ (therapeutic — 2–3 tsp/day)',
      'Nuts: ಬಾದಾಮಿ, ವಾಲ್ನಟ್, ಪಿಸ್ತಾ, ಗೋಡಂಬಿ (ಸೀಮಿತ)',
      'Seeds: flax, chia, ಕುಂಬಳ, ಸೂರ್ಯಕಾಂತಿ, ಎಳ್ಳು, hemp',
    ],
  },
};

const PROTEIN_BANNED: Record<Lang, string[]> = {
  en: [
    'Peanuts (highest-carb "nut" — actually a legume)',
    'Sprouts of any kind (dal/legume — too high in carbs when sprouted)',
    'Soy / tofu / edamame / soya chunks (phytoestrogen risk)',
    'Protein powders / shakes (processed, industrial)',
    'Processed meat (sausage, salami, packaged cold cuts)',
  ],
  hi: [
    'मूंगफली (सबसे ज़्यादा carb वाला "nut" — असल में legume है)',
    'किसी भी प्रकार के Sprouts (दाल / legume — sprouted होने पर भी carb ज़्यादा)',
    'Soy / tofu / edamame / soya chunks (phytoestrogen risk)',
    'Protein powder / shake (processed, industrial)',
    'Processed meat (sausage, salami, packaged cold cuts)',
  ],
  te: [
    'వేరుశెనగలు (అత్యధిక carb ఉన్న "nut" — అసలు legume)',
    'ఏ రకమైన Sprouts అయినా (దాల్ / legume — sprouted అయినా carb ఎక్కువే)',
    'Soy / tofu / edamame / soya chunks (phytoestrogen risk)',
    'Protein powder / shake (processed, industrial)',
    'Processed meat (sausage, salami, packaged cold cuts)',
  ],
  kn: [
    'ಕಡಲೆಕಾಯಿ (ಅತಿ ಹೆಚ್ಚಿನ carb ಇರುವ "nut" — ನಿಜವಾಗಿ legume)',
    'ಯಾವ ರೀತಿಯ Sprouts ಆದರೂ (ದಾಳ್ / legume — sprouted ಆದರೂ carb ಹೆಚ್ಚೇ)',
    'Soy / tofu / edamame / soya chunks (phytoestrogen risk)',
    'Protein powder / shake (processed, industrial)',
    'Processed meat (sausage, salami, packaged cold cuts)',
  ],
};

// ── Meal templates ────────────────────────────────────────────────────────────

const MEAL_TEMPLATES: Record<Lang, {
  slot: string; time: string; grain: string; grainColor: string;
  composition: string; examples: string[];
}[]> = {
  en: [
    {
      slot: 'Breakfast', time: '7:30 AM', grain: 'Zero grain', grainColor: '#C9963A',
      composition: 'Protein + vegetables + leafy greens + nuts/seeds',
      examples: ['2 eggs + sautéed palak + almonds', 'Paneer bhurji + cucumber + walnuts', 'Dahi + cucumber + pumpkin seeds'],
    },
    {
      slot: 'Lunch', time: '12:30 PM', grain: '20% millet only', grainColor: '#2D5A3D',
      composition: '70% vegetables + protein, 20% millet roti/rice, 10% dahi',
      examples: ['1 small millet roti + sabzi + dahi', 'Foxtail millet + egg curry + salad', 'Kodo millet + chicken + mixed veg'],
    },
    {
      slot: 'Snack', time: '4 PM', grain: 'Zero grain', grainColor: '#C9963A',
      composition: 'Protein OR crystal-clear juice (optional)',
      examples: ['Handful of walnuts + 1 boiled egg', 'Paneer cubes + cucumber', 'Amla + lemon juice'],
    },
    {
      slot: 'Dinner', time: 'Before 8 PM', grain: 'Zero grain', grainColor: '#C9963A',
      composition: 'Protein + vegetables + leafy greens — lightest meal of the day',
      examples: ['Vegetable soup + chicken + salad', 'Egg omelette + methi sabzi', 'Paneer + lauki sabzi + salad'],
    },
  ],
  hi: [
    {
      slot: 'नाश्ता', time: '7:30 AM', grain: 'अनाज नहीं', grainColor: '#C9963A',
      composition: 'Protein + सब्ज़ियां + leafy greens + nuts/seeds',
      examples: ['2 अंडे + भुनी पालक + बादाम', 'Paneer bhurji + खीरा + अखरोट', 'दही + खीरा + pumpkin seeds'],
    },
    {
      slot: 'दोपहर का खाना', time: '12:30 PM', grain: 'केवल 20% millet', grainColor: '#2D5A3D',
      composition: '70% सब्ज़ियां + protein, 20% millet roti, 10% दही',
      examples: ['1 छोटी millet roti + सब्ज़ी + दही', 'Foxtail millet + egg curry + salad', 'Kodo millet + chicken + mixed veg'],
    },
    {
      slot: 'शाम का Snack', time: '4 PM', grain: 'अनाज नहीं', grainColor: '#C9963A',
      composition: 'Protein या crystal-clear juice (optional)',
      examples: ['मुट्ठी भर अखरोट + 1 उबला अंडा', 'Paneer cubes + खीरा', 'आंवला + नींबू पानी'],
    },
    {
      slot: 'रात का खाना', time: '8 PM से पहले', grain: 'अनाज नहीं', grainColor: '#C9963A',
      composition: 'Protein + सब्ज़ियां + leafy greens — दिन का सबसे हल्का खाना',
      examples: ['सब्ज़ी soup + chicken + salad', 'Egg omelette + मेथी सब्ज़ी', 'Paneer + लौकी सब्ज़ी + salad'],
    },
  ],
  te: [
    {
      slot: 'అల్పాహారం', time: '7:30 AM', grain: 'ధాన్యం వద్దు', grainColor: '#C9963A',
      composition: 'Protein + కూరగాయలు + leafy greens + nuts/seeds',
      examples: ['2 గుడ్లు + వేయించిన పాలకూర + బాదం', 'Paneer bhurji + దోసకాయ + వాల్‌నట్', 'పెరుగు + దోసకాయ + pumpkin seeds'],
    },
    {
      slot: 'మధ్యాహ్న భోజనం', time: '12:30 PM', grain: '20% millet మాత్రమే', grainColor: '#2D5A3D',
      composition: '70% కూరగాయలు + protein, 20% millet రొట్టె, 10% పెరుగు',
      examples: ['1 చిన్న millet రొట్టె + కూర + పెరుగు', 'Foxtail millet + గుడ్డు కూర + salad', 'Kodo millet + chicken + mixed veg'],
    },
    {
      slot: 'సాయంత్రం Snack', time: '4 PM', grain: 'ధాన్యం వద్దు', grainColor: '#C9963A',
      composition: 'Protein లేదా crystal-clear juice (ఐచ్ఛికం)',
      examples: ['పిడికెడు వాల్‌నట్ + 1 ఉడికించిన గుడ్డు', 'Paneerముక్కలు + దోసకాయ', 'ఉసిరి + నిమ్మ నీరు'],
    },
    {
      slot: 'రాత్రి భోజనం', time: '8 PM లోపు', grain: 'ధాన్యం వద్దు', grainColor: '#C9963A',
      composition: 'Protein + కూరగాయలు + leafy greens — రోజులో అత్యంత తేలికైన భోజనం',
      examples: ['కూర soup + chicken + salad', 'Egg omelette + మెంతి కూర', 'Paneer + సొరకాయ కూర + salad'],
    },
  ],
  kn: [
    {
      slot: 'ತಿಂಡಿ', time: '7:30 AM', grain: 'ಧಾನ್ಯ ಬೇಡ', grainColor: '#C9963A',
      composition: 'Protein + ತರಕಾರಿ + leafy greens + nuts/seeds',
      examples: ['2 ಮೊಟ್ಟೆ + ಹುರಿದ ಪಾಲಕ + ಬಾದಾಮಿ', 'Paneer bhurji + ಸೌತೆಕಾಯಿ + ವಾಲ್ನಟ್', 'ಮೊಸರು + ಸೌತೆಕಾಯಿ + pumpkin seeds'],
    },
    {
      slot: 'ಮಧ್ಯಾಹ್ನದ ಊಟ', time: '12:30 PM', grain: '20% millet ಮಾತ್ರ', grainColor: '#2D5A3D',
      composition: '70% ತರಕಾರಿ + protein, 20% millet ರೊಟ್ಟಿ, 10% ಮೊಸರು',
      examples: ['1 ಚಿಕ್ಕ millet ರೊಟ್ಟಿ + ಪಲ್ಯ + ಮೊಸರು', 'Foxtail millet + ಮೊಟ್ಟೆ ಸಾರು + salad', 'Kodo millet + chicken + mixed veg'],
    },
    {
      slot: 'ಸಂಜೆ Snack', time: '4 PM', grain: 'ಧಾನ್ಯ ಬೇಡ', grainColor: '#C9963A',
      composition: 'Protein ಅಥವಾ crystal-clear juice (ಐಚ್ಛಿಕ)',
      examples: ['ಒಂದು ಹಿಡಿ ವಾಲ್ನಟ್ + 1 ಬೇಯಿಸಿದ ಮೊಟ್ಟೆ', 'Paneer ತುಂಡು + ಸೌತೆಕಾಯಿ', 'ನೆಲ್ಲಿಕಾಯಿ + ನಿಂಬೆ ನೀರು'],
    },
    {
      slot: 'ರಾತ್ರಿ ಊಟ', time: '8 PM ಒಳಗೆ', grain: 'ಧಾನ್ಯ ಬೇಡ', grainColor: '#C9963A',
      composition: 'Protein + ತರಕಾರಿ + leafy greens — ದಿನದ ಅತ್ಯಂತ ಹಗುರ ಊಟ',
      examples: ['ತರಕಾರಿ soup + chicken + salad', 'Egg omelette + ಮೆಂತ್ಯ ಪಲ್ಯ', 'Paneer + ಸೋರೆಕಾಯಿ ಪಲ್ಯ + salad'],
    },
  ],
};

// ── Section component ─────────────────────────────────────────────────────────

interface SectionProps {
  title: string; icon: React.ReactNode; defaultOpen?: boolean;
  children: React.ReactNode;
}
const Section: React.FC<SectionProps> = ({ title, icon, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-[#EDE7D9] rounded-[16px] overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-[#F7F3EC] hover:bg-[#EDE7D9] transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-[13px] font-bold text-[#1A3D28] uppercase tracking-wider">{title}</span>
        </div>
        {open
          ? <ChevronUp className="h-4 w-4 text-[#7A9A82]" />
          : <ChevronDown className="h-4 w-4 text-[#7A9A82]" />
        }
      </button>
      {open && <div className="px-4 pt-3 pb-4 bg-white/60">{children}</div>}
    </div>
  );
};

// ── Item row ──────────────────────────────────────────────────────────────────

const AllowedItem: React.FC<{ text: string }> = ({ text }) => (
  <li className="flex items-start gap-2 py-1">
    <CheckCircle2 className="h-3.5 w-3.5 text-[#2D5A3D] shrink-0 mt-0.5" />
    <span className="text-[12px] text-[#1A3D28] leading-snug">{text}</span>
  </li>
);

const BannedItem: React.FC<{ text: string }> = ({ text }) => (
  <li className="flex items-start gap-2 py-1">
    <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
    <span className="text-[12px] text-red-800 leading-snug">{text}</span>
  </li>
);

// ── Main component ────────────────────────────────────────────────────────────

const ProtocolFoodGuide: React.FC = () => {
  const { userData } = useAppContext();
  const lang = getLang();
  const t = UI[lang];
  const diet = deriveDiet(userData);
  const conditions = getConditions(userData);

  const proteinItems = PROTEIN_ALLOWED[diet]?.[lang] ?? PROTEIN_ALLOWED['vegetarian'][lang];

  return (
    <div className={`space-y-3 ${t.fontClass}`}>
      {/* Header */}
      <div className="px-1">
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#C9963A]">
          {t.title}
        </p>
        <p className="text-[12px] text-[#2D5A3D] italic mt-0.5">{t.subtitle}</p>
      </div>

      {/* Carbohydrates section */}
      <Section
        title={t.secCarb}
        icon={<Wheat className="h-4 w-4 text-[#C9963A]" />}
        defaultOpen
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">{t.allowed}</p>
            <ul className="space-y-0.5">
              {CARB_ALLOWED[lang].map((item, i) => <AllowedItem key={i} text={item} />)}
            </ul>
          </div>
          <div className="mt-3 sm:mt-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-red-600 mb-1">{t.restricted}</p>
            <ul className="space-y-0.5">
              {CARB_RESTRICTED[lang].map((item, i) => <BannedItem key={i} text={item} />)}
            </ul>
          </div>
        </div>

        {/* Condition-specific notes */}
        {Array.from(conditions).filter(c => CARB_CONDITION_NOTES[c]).map(c => (
          <div key={c} className="mt-3 bg-[#FDF3DC] border border-[#EDE7D9] rounded-lg px-3 py-2">
            <p className="text-[12px] text-[#1A3D28] leading-snug">
              ⚠️ {CARB_CONDITION_NOTES[c][lang]}
            </p>
          </div>
        ))}
      </Section>

      {/* Protein section */}
      <Section
        title={t.secProtein}
        icon={<Drumstick className="h-4 w-4 text-[#2D5A3D]" />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">{t.allowed}</p>
            <ul className="space-y-0.5">
              {proteinItems.map((item, i) => <AllowedItem key={i} text={item} />)}
            </ul>
          </div>
          <div className="mt-3 sm:mt-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-red-600 mb-1">{t.restricted}</p>
            <ul className="space-y-0.5">
              {PROTEIN_BANNED[lang].map((item, i) => <BannedItem key={i} text={item} />)}
            </ul>
          </div>
        </div>
      </Section>

      {/* Meal templates section */}
      <Section
        title={t.secMeals}
        icon={<UtensilsCrossed className="h-4 w-4 text-[#2D5A3D]" />}
      >
        <div className="space-y-3">
          {MEAL_TEMPLATES[lang].map((slot, i) => (
            <div key={i} className="border border-[#EDE7D9] rounded-[12px] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-[#F7F3EC]">
                <div>
                  <p className="text-[13px] font-bold text-[#1A3D28]">{slot.slot}</p>
                  <p className="text-[11px] text-[#7A9A82]">{slot.time}</p>
                </div>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full border"
                  style={{ color: slot.grainColor, borderColor: slot.grainColor, backgroundColor: slot.grainColor + '18' }}
                >
                  {slot.grain}
                </span>
              </div>
              <div className="px-3 py-2">
                <p className="text-[12px] text-[#2D5A3D] font-semibold mb-1.5">{slot.composition}</p>
                <ul className="space-y-0.5">
                  {slot.examples.map((ex, j) => (
                    <li key={j} className="text-[12px] text-[#7A9A82] flex items-start gap-1.5">
                      <span className="mt-0.5 text-[#C9963A]">·</span>
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
};

export default ProtocolFoodGuide;
