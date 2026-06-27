// ─────────────────────────────────────────────────────────────────────────────
// cuisines.ts — Tier A cuisine definitions for Zoro NutriDiet recipe engine.
//
// Tier A = perfect fit with Dr. Srinivas's core rules (no peanut/soy/sprouts,
// zero-grain AM/PM, 20% lunch millet, no GMO/processed/preserved).
//
// 9 cuisines total: 6 Indian sub-regions + Mediterranean + Middle Eastern + Ayurvedic.
// Tier B (Thai/Japanese/French/Continental) deferred to future versions.
// Tier C (Chinese/Mexican/Russian/Brazilian/Nordic/US/UK) REMOVED.
//
// Target audience: Indians in India + diaspora.
// Default cuisine mode: MIX (rotates across all 9 Tier A cuisines daily).
// ─────────────────────────────────────────────────────────────────────────────

export type CuisineId =
  | 'south_indian'
  | 'maharashtrian'
  | 'bengali'
  | 'punjabi'
  | 'gujarati'
  | 'hyderabadi'
  | 'mediterranean'
  | 'middle_eastern'
  | 'ayurvedic'
  | 'mix'           // rotates across all Tier A — DEFAULT
  | 'none';         // legacy fallback

// R104+ (2026-06-02) — Rule 12 retrofit: name + description upgraded to
// all 4 langs (en/hi/te/kn). Per Rule 13 Tier 1, regional/brand cuisine
// names stay English everywhere; native gloss only for everyday descriptions.
type Lang = 'en' | 'hi' | 'te' | 'kn';

export interface Cuisine {
  id: CuisineId;
  group: 'indian' | 'international' | 'principle_based' | 'mix';
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  signaturePalette: string[];   // hallmark spice/herb profile for cuisine-variation engine
  preferredFats: string[];      // which fats from ALLOWED_FOODS this cuisine uses
  signatureGreens: string[];    // typical leafy greens used
  cookingMethods: string[];     // typical methods
  bookEvidence?: string;
}

export const CUISINES: Cuisine[] = [
  // ─── INDIAN SUB-REGIONS ────────────────────────────────────────────────
  {
    id: 'south_indian',
    group: 'indian',
    name: {
      en: 'South Indian',
      hi: 'दक्षिण भारतीय',
      te: 'దక్షిణ భారతీయ',
      kn: 'ದಕ್ಷಿಣ ಭಾರತೀಯ',
    },
    description: {
      en: 'Curry leaves, mustard seed, coconut, tamarind. Light, fermented, spice-rich.',
      hi: 'करी पत्ता, राई, नारियल, इमली. हल्का, fermented, मसाले से भरपूर.',
      te: 'కరివేపాకు, ఆవాలు, కొబ్బరి, చింతపండు. తేలికైన, fermented, మసాలాల్తో నిండిన.',
      kn: 'ಕರಿಬೇವಿನ ಎಲೆ, ಸಾಸಿವೆ, ಕೊಬ್ಬರಿ, ಹುಣಸೆಹಣ್ಣು. ಹಗುರ, fermented, ಮಸಾಲೆಯಿಂದ ತುಂಬಿದ.',
    },
    signaturePalette: ['curry_leaves', 'mustard_seed', 'asafoetida', 'fenugreek_seed', 'coriander'],
    preferredFats: ['cold_pressed_coconut_oil', 'cold_pressed_sesame_oil', 'ghee_homemade'],
    signatureGreens: ['curry_leaves', 'coriander', 'drumstick_leaves', 'mint'],
    cookingMethods: ['steam', 'temper', 'stir_fry', 'soup_rasam', 'fermented_idli_style'],
  },
  {
    id: 'maharashtrian',
    group: 'indian',
    name: {
      en: 'Maharashtrian',
      hi: 'महाराष्ट्रियन',
      te: 'మహారాష్ట్రియన్',
      kn: 'ಮಹಾರಾಷ್ಟ್ರೀಯನ್',
    },
    description: {
      en: 'Goda masala, coconut, kokum, peanut-free coastal style.',
      hi: 'गोड़ा मसाला, नारियल, kokum, peanut-free तटीय शैली.',
      te: 'గోడా మసాలా, కొబ్బరి, kokum, peanut-free తీర శైలి.',
      kn: 'ಗೋಡಾ ಮಸಾಲ, ಕೊಬ್ಬರಿ, kokum, peanut-free ಕರಾವಳಿ ಶೈಲಿ.',
    },
    signaturePalette: ['goda_masala_spice_set', 'mustard_seed', 'asafoetida', 'turmeric', 'coriander'],
    preferredFats: ['ghee_homemade', 'cold_pressed_coconut_oil'],
    signatureGreens: ['coriander', 'curry_leaves', 'mint', 'methi'],
    cookingMethods: ['stir_fry', 'steam', 'grill', 'bhurji', 'tikki_no_grain'],
  },
  {
    id: 'bengali',
    group: 'indian',
    name: {
      en: 'Bengali',
      hi: 'बंगाली',
      te: 'బెంగాలీ',
      kn: 'ಬಂಗಾಳಿ',
    },
    description: {
      en: 'Panch phoron, mustard oil, fish-forward, light gravies.',
      hi: 'पंच फोरन, सरसों तेल, मछली प्रधान, हल्की gravies.',
      te: 'పంచ ఫోరోన్, ఆవాల నూనె, చేపలు ప్రధానంగా, తేలికైన gravies.',
      kn: 'ಪಂಚ ಫೋರೋನ್, ಸಾಸಿವೆ ಎಣ್ಣೆ, ಮೀನು ಪ್ರಧಾನ, ಹಗುರ gravies.',
    },
    signaturePalette: ['panch_phoron_spice_set', 'mustard_seed', 'nigella_seed', 'fenugreek_seed', 'cumin'],
    preferredFats: ['cold_pressed_mustard_oil', 'ghee_homemade'],
    signatureGreens: ['coriander', 'dill', 'mint', 'methi'],
    cookingMethods: ['bhapa_steam', 'jhol_light_curry', 'paturi_wrapped', 'bhaja_pan_fry'],
  },
  {
    id: 'punjabi',
    group: 'indian',
    name: {
      en: 'Punjabi',
      hi: 'पंजाबी',
      te: 'పంజాబీ',
      kn: 'ಪಂಜಾಬಿ',
    },
    description: {
      en: 'Tandoor-grilled, hearty, dairy-rich (paneer, yogurt). Bread/rice replaced.',
      hi: 'तंदूर grilled, ज़बरदस्त, डेयरी प्रधान (पनीर, दही). Bread/rice replaced.',
      te: 'Tandoor-grilled, బలమైన, dairy-rich (పనీర్, పెరుగు). Bread/rice replaced.',
      kn: 'Tandoor-grilled, ಸಮೃದ್ಧ, dairy-rich (ಪನೀರ್, ಮೊಸರು). Bread/rice replaced.',
    },
    signaturePalette: ['kasuri_methi', 'garam_masala_homemade', 'cumin', 'coriander', 'ginger_garlic'],
    preferredFats: ['ghee_homemade', 'cold_pressed_mustard_oil'],
    signatureGreens: ['sarson', 'methi', 'palak', 'coriander', 'mint'],
    cookingMethods: ['tandoor_grill', 'kadai_stir_fry', 'bhurji', 'sabzi_dry'],
  },
  {
    id: 'gujarati',
    group: 'indian',
    name: {
      en: 'Gujarati',
      hi: 'गुजराती',
      te: 'గుజరాతీ',
      kn: 'ಗುಜರಾತಿ',
    },
    description: {
      en: 'Sweet-savory balance via tamarind/lemon. Light, herb-rich, lots of seasonal veg.',
      hi: 'इमली/नींबू से मीठा-नमकीन balance. हल्का, herb-rich, मौसमी सब्जियाँ.',
      te: 'చింతపండు/నిమ్మ తో తీపి-ఉప్పు balance. తేలికైన, herb-rich, కాలానుగుణ కూరగాయలు.',
      kn: 'ಹುಣಸೆಹಣ್ಣು/ನಿಂಬೆ ಮೂಲಕ ಸಿಹಿ-ಉಪ್ಪು balance. ಹಗುರ, herb-rich, ಋತುಮಾನದ ತರಕಾರಿಗಳು.',
    },
    signaturePalette: ['mustard_seed', 'cumin', 'asafoetida', 'curry_leaves', 'green_chili'],
    preferredFats: ['ghee_homemade', 'cold_pressed_groundnut_oil_limited'],
    signatureGreens: ['methi', 'coriander', 'curry_leaves', 'mint'],
    cookingMethods: ['steam_dhokla_no_grain', 'stir_fry_shaak', 'grill', 'bhurji'],
  },
  {
    id: 'hyderabadi',
    group: 'indian',
    name: {
      en: 'Hyderabadi',
      hi: 'हैदराबादी',
      te: 'హైదరాబాదీ',
      kn: 'ಹೈದರಾಬಾದಿ',
    },
    description: {
      en: 'Royal Deccan style — almond-thickened gravies (no peanut), saffron, slow-cook.',
      hi: 'शाही दक्कनी शैली — बादाम-thickened gravies (no peanut), केसर, धीमी पकाई.',
      te: 'రాజ దక్కన్ శైలి — బాదం-thickened gravies (no peanut), కుంకుమపువ్వు, slow-cook.',
      kn: 'ರಾಜ ಡೆಕ್ಕನ್ ಶೈಲಿ — ಬಾದಾಮಿ-thickened gravies (no peanut), ಕೇಸರಿ, slow-cook.',
    },
    signaturePalette: ['saffron', 'green_cardamom', 'cinnamon', 'cloves', 'mint', 'kewra'],
    preferredFats: ['ghee_homemade', 'cold_pressed_sesame_oil'],
    signatureGreens: ['mint', 'coriander', 'curry_leaves'],
    cookingMethods: ['dum_slow_cook', 'tandoor_grill', 'salan_almond_thickened'],
  },

  // ─── INTERNATIONAL (Tier A) ────────────────────────────────────────────
  {
    id: 'mediterranean',  // internal id only — DO NOT change without recipe migration. User-facing name = "EVOO Coastal" per Rule 4 (no "Mediterranean" framing user-facing).
    group: 'international',
    name: {
      en: 'EVOO Coastal',
      hi: 'जैतून-तटीय',
      te: 'EVOO తీర',
      kn: 'EVOO ಕರಾವಳಿ',
    },
    description: {
      en: 'Extra-virgin olive oil, fish, feta, herbs, fresh vegetables. Low refined-carb whole-food pattern.',
      hi: 'Extra-virgin जैतून तेल, मछली, feta, herbs, ताज़ी सब्ज़ियाँ. Low refined-carb whole-food pattern.',
      te: 'Extra-virgin ఆలివ్ నూనె, చేపలు, feta, herbs, తాజా కూరగాయలు. Low refined-carb whole-food pattern.',
      kn: 'Extra-virgin ಆಲಿವ್ ಎಣ್ಣೆ, ಮೀನು, feta, herbs, ತಾಜಾ ತರಕಾರಿಗಳು. Low refined-carb whole-food pattern.',
    },
    signaturePalette: ['oregano', 'rosemary', 'thyme', 'basil_fresh', 'lemon_zest', 'garlic'],
    preferredFats: ['extra_virgin_olive_oil', 'ghee_homemade'],
    signatureGreens: ['basil_fresh', 'arugula', 'mint', 'coriander', 'kale'],
    cookingMethods: ['grill', 'roast', 'salad_raw', 'pan_sear', 'baked_fish'],
    bookEvidence: 'Whole-food cuisine pattern — low refined carb, traditional cold-pressed fats, fresh herbs and fish.',
  },
  {
    id: 'middle_eastern',
    group: 'international',
    name: {
      en: 'Middle Eastern',
      hi: 'मध्य पूर्व',
      te: 'మధ్య ప్రాచ్య',
      kn: 'ಮಧ್ಯ ಪ್ರಾಚ್ಯ',
    },
    description: {
      en: 'Grilled kebabs, yogurt sauces, herb salads, tahini. Skip pita/rice/hummus.',
      hi: 'Grilled kebabs, दही sauces, herb salads, तिल पेस्ट. Pita/rice/hummus skip.',
      te: 'Grilled kebabs, పెరుగు sauces, herb salads, నువ్వుల పేస్ట్. Pita/rice/hummus skip.',
      kn: 'Grilled kebabs, ಮೊಸರು sauces, herb salads, ಎಳ್ಳಿನ ಪೇಸ್ಟ್. Pita/rice/hummus skip.',
    },
    signaturePalette: ['sumac', 'zaatar_homemade', 'mint', 'parsley', 'lemon', 'garlic'],
    preferredFats: ['extra_virgin_olive_oil', 'cold_pressed_sesame_oil'],
    signatureGreens: ['parsley', 'mint', 'arugula', 'coriander'],
    cookingMethods: ['grill_shawarma', 'kebab_skewer', 'mezze_small_plates', 'yogurt_marinate'],
  },

  // ─── PRINCIPLE-BASED (algorithmically recommended) ─────────────────────
  {
    id: 'ayurvedic',
    group: 'principle_based',
    name: {
      en: 'Ayurvedic',
      hi: 'आयुर्वेदिक',
      te: 'ఆయుర్వేద',
      kn: 'ಆಯುರ್ವೇದ',
    },
    description: {
      en: 'Tridoshic — balances Vata/Pitta/Kapha based on your constitution. Aligns with body clock + organ healing windows.',
      hi: 'त्रिदोषिक — Vata/Pitta/Kapha के अनुसार body constitution balance. Body clock + organ healing windows के साथ aligned.',
      te: 'త్రిదోషిక — మీ శరీర constitution ఆధారంగా Vata/Pitta/Kapha balance. Body clock + organ healing windows తో aligned.',
      kn: 'ತ್ರಿದೋಷಿಕ — ನಿಮ್ಮ ಶರೀರ constitution ಆಧಾರಿತ Vata/Pitta/Kapha balance. Body clock + organ healing windows ಜೊತೆ aligned.',
    },
    signaturePalette: ['cumin', 'coriander_seed', 'fennel_seed', 'ginger', 'turmeric', 'black_pepper'],
    preferredFats: ['a2_cow_ghee', 'ghee_homemade', 'cold_pressed_sesame_oil'],
    signatureGreens: ['coriander', 'mint', 'curry_leaves', 'methi'],
    cookingMethods: ['steam_sattvic', 'light_saute_ghee', 'broth_kashay', 'kitchari_lentil_free'],
    bookEvidence: 'Heal From The Root protocol Ch.3, 7, 9 — Ayurvedic foundations of organ healing windows, dosha-based dietary modulation.',
  },

  // ─── DEFAULT MIX MODE ──────────────────────────────────────────────────
  {
    id: 'mix',
    group: 'mix',
    name: {
      en: 'Mix (Recommended)',
      hi: 'मिश्रित (recommended)',
      te: 'మిశ్రమ (recommended)',
      kn: 'ಮಿಶ್ರ (recommended)',
    },
    description: {
      en: 'Rotates across all 9 cuisines daily for maximum variety — prevents boredom, maintains compliance past Day 21.',
      hi: 'सभी 9 cuisines में रोज़ rotate — boredom रोकता है, 21 दिन के बाद भी compliance बनाए रखता है.',
      te: 'అన్ని 9 cuisines లో రోజువారీ rotate — boredom నివారిస్తుంది, Day 21 తరువాత కూడా compliance కొనసాగిస్తుంది.',
      kn: 'ಎಲ್ಲಾ 9 cuisines ನಲ್ಲಿ ದೈನಂದಿನ rotate — boredom ತಡೆಯುತ್ತದೆ, Day 21 ನಂತರವೂ compliance ಉಳಿಸಿಕೊಳ್ಳುತ್ತದೆ.',
    },
    signaturePalette: [],
    preferredFats: [],
    signatureGreens: [],
    cookingMethods: [],
  },

  // legacy
  {
    id: 'none',
    group: 'mix',
    name: {
      en: 'Any',
      hi: 'कोई भी',
      te: 'ఏదైనా',
      kn: 'ಯಾವುದಾದರೂ',
    },
    description: {
      en: 'Defaults to Mix mode.',
      hi: 'Mix mode पर default.',
      te: 'Mix mode కి default.',
      kn: 'Mix mode ಗೆ default.',
    },
    signaturePalette: [],
    preferredFats: [],
    signatureGreens: [],
    cookingMethods: [],
  },
];

export const TIER_A_CUISINES = CUISINES.filter(c => c.group !== 'mix');

export function getCuisine(id: CuisineId): Cuisine | undefined {
  return CUISINES.find(c => c.id === id);
}

/**
 * Algorithmically determine if Ayurvedic diet should be recommended to a patient
 * based on body type, lab markers, and symptom profile.
 *
 * Returns a recommendation tier from 'strong' (clear Ayurvedic candidate) to 'none'.
 * UI uses this to surface "Ayurvedic diet आपको suit होगा" prompt.
 */
export interface AyurvedicRecommendationInput {
  dominantDosha?: 'vata' | 'pitta' | 'kapha' | 'mixed';
  hasChronicDigestive?: boolean;
  hasInflammatoryMarkers?: boolean;
  prefersTraditional?: boolean;
  age?: number;
}

export function shouldRecommendAyurvedic(input: AyurvedicRecommendationInput): 'strong' | 'moderate' | 'none' {
  let score = 0;
  if (input.dominantDosha && input.dominantDosha !== 'mixed') score += 2;
  if (input.hasChronicDigestive) score += 2;
  if (input.hasInflammatoryMarkers) score += 1;
  if (input.prefersTraditional) score += 2;
  if (input.age !== undefined && input.age >= 50) score += 1;
  if (score >= 5) return 'strong';
  if (score >= 3) return 'moderate';
  return 'none';
}
