// ─────────────────────────────────────────────────────────────────────────────
// Core Dietary Rules — Heal From The Root (Zoro NutriDiet)
// Source: Dr. Srinivas Patel Punyala's clinical protocol + book
// Bilingual (English + simple Hindi) — both shown to user
// ─────────────────────────────────────────────────────────────────────────────

export type Religion = 'hindu' | 'muslim' | 'sikh' | 'jain' | 'christian' | 'buddhist' | 'none';
export type DietType =
  | 'pure_veg'
  | 'lacto_veg'
  | 'ovo_veg'
  | 'eggetarian'
  | 'pescatarian'
  | 'non_veg'
  | 'vegan'
  | 'jain';

// ─── 5 Base Rules (shown to user) ───────────────────────────────────────────
export const CORE_DIETARY_RULES: Array<{ en: string; hi: string }> = [
  {
    en: 'Prioritize whole, unprocessed foods.',
    hi: 'पूरे, बिना प्रोसेस किए खाद्य पदार्थ पहले लें।',
  },
  {
    en: 'Eliminate added sugars and refined carbohydrates (rice, wheat, maida).',
    hi: 'चीनी और refined carbs (चावल, गेहूं, मैदा) पूरी तरह बंद।',
  },
  {
    en: 'Include a quality protein source with every meal.',
    hi: 'हर meal में एक quality protein source रखें।',
  },
  {
    en: 'Eat colorful vegetables and leafy greens — at least 70% of carbs from veg.',
    hi: 'रंग-बिरंगी सब्जियाँ और हरी पत्तियाँ — कम से कम 70% carbs सब्जियों से आएं।',
  },
  {
    en: 'Stay hydrated. Use mineral drops in water daily.',
    hi: 'पानी अच्छे से पिएं। रोज़ mineral drops डालें।',
  },
];

// ─── Strict Core Rules (used in diet generation prompt) ──────────────────────
// This is the non-negotiable rule set that wraps every diet plan.
export const STRICT_CORE_RULES = `
- **Universal Dietary Rules (Non-Negotiable):**
  - **Forbidden Grains & Flours:** Absolutely no rice, wheat, or maida (refined white flour).
  - **Forbidden Sweeteners:** No sugar in any form, no artificial sweeteners, and no honey.
  - **Forbidden Additives:** No artificial colors or tasting salts (like MSG).
  - **Forbidden Fats:** No refined oils. All cooking must use butter, ghee, coconut oil, or extra virgin olive oil.
  - **Forbidden Ingredients:** Tamarind and GMO foods are strictly forbidden.
  - **Approved Grains (Conditional):** For diets that are NOT Keto or Paleo, the only permitted grains are millets, oats, ragi, and jowar.
  - **Carbohydrate Sourcing:** At least 70% of carbohydrates must come from vegetables and leafy greens. A maximum of 30% can come from the "approved grains" list.
  - **Other Restrictions:** Avoid starchy root vegetables (except carrots/radishes in moderation), starchy/high-sugar fruits (banana, mango, custard apple, sapota, chikoo). Vitamin C-rich citrus fruits (orange, mosambi, amla, lemon, kiwi) and apples (green/red) are allowed in moderation.
  - **Alcohol:** Absolutely NO ALCOHOL is permitted.

- **Morning Protein Window — TWO Options (offered to ALL dieters, mandatory choice):**
  - **Option A (Default):** Probiotic Milk (Gir Desi Cow A2 milk + soaked almonds + walnuts + dry dates + figs, fermented overnight). One glass = complete morning nutrition.
  - **Option B (Zero-Carb Morning — mandatory for diabetics, available to all):** Steamed/boiled above-ground vegetables + protein (2 eggs with yolk OR 100 g fish OR 100 g chicken) + mixed salad. Replaces probiotic milk for low-carb starts.

- **Liquid Phase (6 hours after morning protein):**
  - No solid food. Liquids only. Allowed:
    - Lemon water + rock salt (no sugar) — repeat freely
    - Plain buttermilk (no spices) — 200–250 ml
    - Fresh mosambi/amla juice (diluted) — 100–150 ml
    - Coconut water + 5–10 mineral drops — 200 ml
    - RO water + mineral drops — frequently
  - NOT allowed during liquid phase: packaged juice, tea, coffee, cold drinks, dairy milk.

- **Lunch Structure (mandatory order):**
  - SALAD FIRST (always, before anything else): Large bowl raw mixed vegetables — cucumber, tomato, mooli, onion, bell pepper. Dressing: lemon, rock salt, black pepper, 1 tsp olive oil.
  - PROTEIN: 2 eggs (with yolk) OR 100–150 g fish OR 100 g chicken. (Vegetarian alternative: paneer or natural cheese per diet type. NOTE: tofu/soy and lentils-as-primary-protein are BANNED per single-axis rule — see foodRules.ts BANNED_FOODS.)
  - VEGETABLES: Cooked leafy greens, bhindi, cauliflower, zucchini — no limit.
  - NUTS + SEEDS: Almonds, walnuts, pumpkin seeds — as per protocol.
  - GOOD FAT: 1–2 tsp ghee/butter — mandatory.
  - MILLETS (Optional): One small ragi/jowar/bajra roti — non-diabetics only. Diabetics: ZERO grains.

- **Evening Green Kashay (mandatory):**
  - Tulsi, mint, curry leaves — 8–10 leaves of each + small bunch of fresh coriander.
  - Spices: ½ tsp jeera, ½ tsp ajwain, ½ tsp saunf, small piece cinnamon, 1–2 bay leaves.
  - Method: 2 glasses water, all ingredients gently boiled. Strain. Drink warm — no sugar, no milk.

- **Dinner (Before 8 PM — non-negotiable):**
  - No grains. No millets. No dal. No root vegetables at dinner.
  - Vegetarians: Steamed above-ground vegetables + citrus fruits (apple, guava, kiwi, mosambi) + small salad.
  - Non-vegetarians: 100 g fish or chicken + salad + steamed vegetables.

- **Mandatory Holistic Lifestyle:**
  - **Sleep:** Sleep before 10:00 PM, wake before 5:00 AM. Hormonal repair window: 8:30 PM – 11:30 PM. Non-negotiable.
  - **Stress Management:** Mentally relaxed, no overthinking, positive mindset. Medical necessity.
  - **Daily Exercise:** Minimum 1 hour daily physical activity — mandatory.
  - **Sunlight:** 20–30 minutes direct morning sunlight for Vitamin D + cortisol rhythm reset.

- **Conditional Logic (apply when relevant):**
  - **High creatinine / uric acid / protein:** Prioritize vegetarian protein, increase water, add Vitamin C foods.
  - **Cancer / psoriasis / infections / high hs-CRP:** Strictly eliminate sugar, refined carbs, and processed items (the actual drivers per book — single-axis rule). Add turmeric, ginger, fatty fish, berries, leafy greens as whole foods. NO refined seed oils, NO grain breakfast/dinner.
  - **Diabetic patients:** Zero grains, Option B morning (vegetables + protein), no fruits except small portions of citrus/berries, monitor blood sugar.
  - **Pregnancy/Lactation:** No liver/kidney cleanse, no fasting beyond 12 hours, increased mineral and protein needs.
  - **Pediatric (under 18):** No fasting, no cleanses, no caloric restriction. Focus on nutrient density.
  - **Elderly (65+):** Gentler protocols, smaller portions, easy-to-digest foods, supervised cleanses only.
`;

// ─── Religious / Cultural Filter ─────────────────────────────────────────────
export interface ReligionRules {
  label: { en: string; hi: string };
  forbidden: string[];          // Items strictly forbidden
  preference?: string;          // Soft preference (e.g. halal)
  notes: { en: string; hi: string };
}

export const RELIGIOUS_FILTERS: Record<Religion, ReligionRules> = {
  hindu: {
    label: { en: 'Hindu', hi: 'हिन्दू' },
    forbidden: ['beef', 'cow_meat'],
    notes: {
      en: 'No beef. Many practitioners avoid garlic, onion, and meat on certain days (Ekadashi, festivals).',
      hi: 'गोमांस नहीं। कई लोग एकादशी, त्योहारों पर लहसुन, प्याज़, मांस त्याग करते हैं।',
    },
  },
  muslim: {
    label: { en: 'Muslim', hi: 'मुस्लिम' },
    forbidden: ['pork', 'pig_meat', 'alcohol', 'non_halal_meat'],
    preference: 'halal',
    notes: {
      en: 'No pork, no alcohol. Meat must be halal-certified. Ramadan fasting requires meal timing adjustment.',
      hi: 'सूअर का मांस और शराब वर्जित। मांस हलाल होना चाहिए। रमज़ान में timing बदलनी पड़ेगी।',
    },
  },
  sikh: {
    label: { en: 'Sikh', hi: 'सिख' },
    forbidden: ['halal_meat', 'kosher_meat', 'tobacco'],
    preference: 'jhatka',
    notes: {
      en: 'Meat must be jhatka (not halal/kosher). Many Amritdhari Sikhs are vegetarian. No tobacco.',
      hi: 'मांस झटका हो (हलाल/कोषेर नहीं)। बहुत से अमृतधारी सिख शाकाहारी हैं। तंबाकू वर्जित।',
    },
  },
  jain: {
    label: { en: 'Jain', hi: 'जैन' },
    forbidden: [
      'meat',
      'fish',
      'eggs',
      'honey',
      'root_vegetables',
      'potato',
      'onion',
      'garlic',
      'ginger',
      'carrot',
      'radish',
      'beetroot',
      'turnip',
      'after_sunset_eating',
    ],
    notes: {
      en: 'Strict vegetarian. No root vegetables (potato, onion, garlic, ginger, carrot). No eggs, no honey. No eating after sunset.',
      hi: 'सख्त शाकाहारी। कंद-मूल (आलू, प्याज़, लहसुन, अदरक, गाजर) नहीं। अंडा, शहद नहीं। सूर्यास्त के बाद कुछ नहीं।',
    },
  },
  christian: {
    label: { en: 'Christian', hi: 'ईसाई' },
    forbidden: [],
    notes: {
      en: 'No specific dietary restrictions. Lent fasting (40 days) and Friday fasts may apply for some denominations.',
      hi: 'कोई विशेष प्रतिबंध नहीं। कुछ संप्रदायों में Lent और शुक्रवार का व्रत होता है।',
    },
  },
  buddhist: {
    label: { en: 'Buddhist', hi: 'बौद्ध' },
    forbidden: ['alcohol'],
    preference: 'vegetarian',
    notes: {
      en: 'Many practitioners are vegetarian or vegan. Mindful eating emphasized. No alcohol for strict practitioners.',
      hi: 'कई बौद्ध शाकाहारी या vegan होते हैं। शराब वर्जित। ध्यानपूर्वक भोजन।',
    },
  },
  none: {
    label: { en: 'No religious restriction', hi: 'कोई धार्मिक प्रतिबंध नहीं' },
    forbidden: [],
    notes: {
      en: 'No religious dietary filters applied.',
      hi: 'कोई धार्मिक filter नहीं।',
    },
  },
};

// ─── Diet Type Filter ────────────────────────────────────────────────────────
export interface DietTypeRules {
  label: { en: string; hi: string };
  allowed: string[];
  forbidden: string[];
  description: { en: string; hi: string };
}

export const DIET_TYPES: Record<DietType, DietTypeRules> = {
  pure_veg: {
    label: { en: 'Pure Vegetarian (Lacto)', hi: 'शुद्ध शाकाहारी (दूध सहित)' },
    allowed: ['dairy', 'vegetables', 'fruits', 'grains', 'legumes', 'nuts', 'seeds'],
    forbidden: ['meat', 'fish', 'eggs'],
    description: {
      en: 'Plant foods + dairy. No meat, fish, or eggs.',
      hi: 'पौधों से बना भोजन + दूध। मांस, मछली, अंडा नहीं।',
    },
  },
  lacto_veg: {
    label: { en: 'Lacto-Vegetarian', hi: 'लैक्टो-शाकाहारी' },
    allowed: ['dairy', 'vegetables', 'fruits', 'grains', 'legumes', 'nuts', 'seeds'],
    forbidden: ['meat', 'fish', 'eggs'],
    description: {
      en: 'Same as Pure Veg — plant foods plus dairy.',
      hi: 'Pure Veg जैसा — पौधे + दूध।',
    },
  },
  ovo_veg: {
    label: { en: 'Ovo-Vegetarian', hi: 'अंडा-शाकाहारी' },
    allowed: ['eggs', 'vegetables', 'fruits', 'grains', 'legumes', 'nuts', 'seeds'],
    forbidden: ['meat', 'fish', 'dairy'],
    description: {
      en: 'Plant foods + eggs. No dairy, no meat, no fish.',
      hi: 'पौधे + अंडा। दूध, मांस, मछली नहीं।',
    },
  },
  eggetarian: {
    label: { en: 'Eggetarian', hi: 'एगेटेरियन' },
    allowed: ['eggs', 'dairy', 'vegetables', 'fruits', 'grains', 'legumes', 'nuts', 'seeds'],
    forbidden: ['meat', 'fish'],
    description: {
      en: 'Vegetarian + eggs + dairy. No meat or fish.',
      hi: 'शाकाहारी + अंडा + दूध। मांस, मछली नहीं।',
    },
  },
  pescatarian: {
    label: { en: 'Pescatarian (Fish-eating)', hi: 'मछली-सहित शाकाहारी' },
    allowed: ['fish', 'seafood', 'dairy', 'eggs', 'vegetables', 'fruits', 'grains', 'legumes'],
    forbidden: ['meat', 'poultry'],
    description: {
      en: 'Vegetarian + fish + dairy + eggs. No meat or chicken.',
      hi: 'शाकाहारी + मछली + दूध + अंडा। मांस, चिकन नहीं।',
    },
  },
  non_veg: {
    label: { en: 'Non-Vegetarian (All)', hi: 'मांसाहारी (सभी)' },
    allowed: ['meat', 'poultry', 'fish', 'eggs', 'dairy', 'vegetables', 'fruits', 'grains', 'legumes'],
    forbidden: [],
    description: {
      en: 'All food groups. Religious filter applies (e.g. no beef for Hindu, no pork for Muslim).',
      hi: 'सब कुछ। धार्मिक filter लागू होगा (हिंदू को गोमांस नहीं, मुस्लिम को सूअर नहीं)।',
    },
  },
  vegan: {
    label: { en: 'Vegan (Plant-Only)', hi: 'पूर्ण शाकाहारी (पशु-उत्पाद रहित)' },
    allowed: ['vegetables', 'fruits', 'grains', 'legumes', 'nuts', 'seeds'],
    forbidden: ['dairy', 'meat', 'fish', 'eggs', 'honey'],
    description: {
      en: 'Plants only. No dairy, no meat, no fish, no eggs, no honey.',
      hi: 'सिर्फ पौधे। दूध, मांस, मछली, अंडा, शहद नहीं।',
    },
  },
  jain: {
    label: { en: 'Jain (Strict Vegetarian)', hi: 'जैन (सख्त शाकाहारी)' },
    allowed: ['dairy', 'above_ground_vegetables', 'fruits', 'grains', 'legumes', 'nuts', 'seeds'],
    forbidden: [
      'meat',
      'fish',
      'eggs',
      'honey',
      'root_vegetables',
      'potato',
      'onion',
      'garlic',
      'ginger',
      'carrot',
      'radish',
      'beetroot',
    ],
    description: {
      en: 'No root vegetables, no eggs, no honey. Above-ground plants + dairy only.',
      hi: 'कंद-मूल नहीं, अंडा-शहद नहीं। ज़मीन के ऊपर के पौधे + दूध।',
    },
  },
};

// ─── Medical Safety Layer ────────────────────────────────────────────────────
export const MEDICAL_SAFETY = {
  pregnancy: {
    en: 'Pregnant/lactating women: NO liver or kidney cleanses. NO fasting beyond 12 hours. Increased protein, iron, folate, calcium, mineral needs. Probiotic Milk encouraged. Always consult obstetrician before any major dietary change.',
    hi: 'गर्भवती/स्तनपान महिलाएँ: liver/kidney cleanse नहीं। 12 घंटे से ज़्यादा उपवास नहीं। Protein, iron, folate, calcium बढ़ाएँ। बड़े बदलाव से पहले डॉक्टर से सलाह।',
  },
  pediatric: {
    en: 'Children under 18: NO fasting, NO cleanses, NO caloric restriction. Focus on nutrient density, growth, and development. Allergen-aware introduction of foods.',
    hi: '18 साल से कम बच्चे: उपवास नहीं, cleanse नहीं, calorie कम नहीं। पोषण और विकास पर ध्यान।',
  },
  elderly: {
    en: 'Adults 65+: Gentler protocols, smaller portions, easy-to-digest foods. Supervised cleanses only. Monitor for sarcopenia (muscle loss) — prioritize protein.',
    hi: '65+ वरिष्ठ: हल्का protocol, छोटी portions, सुपाच्य भोजन। Cleanse केवल निगरानी में। Protein ज़रूरी।',
  },
  drug_food_interactions: {
    en: 'Common interactions to watch: Warfarin + green leafy vegetables (vitamin K), MAOIs + aged/fermented foods, Statins + grapefruit, Thyroid meds + soy/calcium (1-hour gap), Iron + tea/coffee (2-hour gap). Always cross-check with treating physician.',
    hi: 'सामान्य interactions: Warfarin + हरी पत्तियाँ (vit K), Statins + grapefruit, Thyroid + सोया/कैल्शियम (1 घंटा gap), Iron + चाय/कॉफी (2 घंटे gap)। डॉक्टर से confirm करें।',
  },
};

// ─── Disclaimer (mandatory display) ──────────────────────────────────────────
export const MEDICAL_DISCLAIMER = {
  en: `IMPORTANT: This app provides dietary education and lifestyle guidance based on Dr. Srinivas Patel Punyala's "Heal From The Root" protocol. It is NOT a substitute for medical advice, diagnosis, or treatment. Always consult your physician before starting any cleanse, fast, or major dietary change — especially if you have a chronic condition, are pregnant, breastfeeding, or take prescription medication. Stop any protocol immediately and seek medical care if you experience adverse symptoms.`,
  hi: `महत्वपूर्ण: यह ऐप डॉ. श्रीनिवास पटेल पुण्याला के "Heal From The Root" protocol पर आधारित आहार शिक्षा देता है। यह किसी डॉक्टर की सलाह, जाँच, या इलाज का विकल्प नहीं है। कोई भी cleanse, उपवास, या बड़ा बदलाव शुरू करने से पहले अपने डॉक्टर से सलाह ज़रूर लें — खासकर अगर आप कोई बीमारी, गर्भावस्था, स्तनपान, या दवा पर हैं। कोई भी असहज लक्षण दिखे तो तुरंत protocol रोकें और डॉक्टर से मिलें।`,
};

// ─── Diet Plan Structure (per Dr. Srinivas's protocol) ──────────────────────
// This is the meal-by-meal template that EVERY diet plan must follow.
// Used as the scaffold for AI diet generation AND as a manual reference.

export interface MealSlot {
  id: string;
  timeWindow: { en: string; hi: string };
  title: { en: string; hi: string };
  composition: { en: string[]; hi: string[] };
  carbRule: { en: string; hi: string };
  notes?: { en: string; hi: string };
}

// 6 morning liquid options — user rotates between these
export const MORNING_LIQUID_OPTIONS = [
  {
    id: 'ash_gourd',
    name: { en: 'Ash Gourd Juice (Default)', hi: 'राख कद्दू का रस (मुख्य)' },
    timing: 'On waking',
    benefit: { en: 'Alkaline, kidney-flushing, liver-activating', hi: 'Alkaline, kidney-flush, liver सक्रिय' },
  },
  {
    id: 'lemon_rock_salt',
    name: { en: 'Lemon water + rock salt', hi: 'नींबू पानी + सेंधा नमक' },
    timing: 'Anytime in liquid phase',
    benefit: { en: 'Electrolytes, Vitamin C, alkalizing', hi: 'Electrolytes, Vit C, alkaline' },
  },
  {
    id: 'ro_mineral',
    name: { en: 'RO water + mineral drops', hi: 'RO पानी + mineral drops' },
    timing: 'Frequent throughout day',
    benefit: { en: 'Hydration, restores trace minerals', hi: 'Hydration, खनिज पुनर्स्थापना' },
  },
  {
    id: 'coconut_mineral',
    name: { en: 'Coconut water + mineral drops', hi: 'नारियल पानी + mineral drops' },
    timing: 'Mid-morning, post-workout',
    benefit: { en: '70+ trace minerals, electrolytes', hi: '70+ खनिज, electrolytes' },
  },
  {
    id: 'buttermilk',
    name: { en: 'Plain buttermilk (no spices)', hi: 'सादा छाछ (बिना मसाला)' },
    timing: 'Mid-morning',
    benefit: { en: 'Probiotics, gut soothing', hi: 'Probiotics, आँत को आराम' },
  },
  {
    id: 'mosambi_amla',
    name: { en: 'Fresh mosambi/amla juice (diluted)', hi: 'ताज़ा मोसम्बी/आँवला रस (diluted)' },
    timing: 'Mid-morning',
    benefit: { en: 'Vitamin C, liver support', hi: 'Vit C, liver सहायता' },
  },
];

export const DIET_PLAN_STRUCTURE: MealSlot[] = [
  {
    id: 'morning_liquids',
    timeWindow: { en: '5–7 AM (On waking)', hi: '5–7 AM (उठते ही)' },
    title: { en: 'Morning Liquids — 6 Options', hi: 'सुबह के Liquids — 6 विकल्प' },
    composition: {
      en: [
        'Choose 1–2 from the 6 morning liquid options.',
        'Ash Gourd Juice or RO water + mineral drops is the default first drink.',
        'No tea, no coffee, no packaged juice.',
      ],
      hi: [
        '6 morning liquid विकल्पों में से 1–2 चुनें।',
        'पहला पेय: राख कद्दू का रस या RO पानी + mineral drops।',
        'चाय, coffee, packaged juice नहीं।',
      ],
    },
    carbRule: { en: 'ZERO carbohydrates', hi: 'शून्य carbohydrates' },
  },
  {
    id: 'morning_breakfast',
    timeWindow: { en: '7–9 AM', hi: '7–9 AM' },
    title: { en: 'Morning Breakfast — Zero-Carb', hi: 'सुबह का नाश्ता — Zero-Carb' },
    composition: {
      en: [
        'OPTION A — Probiotic Milk (book signature, default for non-diabetics)',
        'OPTION B — Zero-Carb Morning: steamed/boiled vegetables + protein (2 eggs OR 100g fish/chicken OR 100g paneer) + small salad + 1 tsp ghee',
        'Diabetic patients: MUST choose Option B.',
        'All dieters can choose Option B if low-carb preference.',
      ],
      hi: [
        'विकल्प A — Probiotic Milk (book की मुख्य drink, non-diabetic के लिए default)',
        'विकल्प B — Zero-Carb सुबह: उबली सब्ज़ियाँ + protein (2 अंडे या 100g मछली/चिकन या 100g पनीर) + salad + 1 tsp घी',
        'Diabetic patient: ज़रूर विकल्प B।',
        'सभी dieters विकल्प B चुन सकते हैं।',
      ],
    },
    carbRule: { en: 'ZERO carbohydrates from grains', hi: 'अनाज से शून्य carbohydrates' },
  },
  {
    id: 'liquid_phase',
    timeWindow: { en: '9 AM – 12 PM (6-hour liquid window)', hi: '9 AM – 12 PM (6 घंटे liquid window)' },
    title: { en: 'Liquid Phase — Morning to Midday', hi: 'Liquid Phase — सुबह से दोपहर' },
    composition: {
      en: [
        'No solid food. Liquids only.',
        'Rotate between any of the 6 morning liquid options.',
        'Use this time for the gut to heal and the liver to complete morning work.',
      ],
      hi: [
        'कोई ठोस भोजन नहीं। सिर्फ liquids।',
        '6 morning liquid विकल्पों में से कोई भी।',
        'यह समय आँत की healing और liver की सुबह की सफाई के लिए।',
      ],
    },
    carbRule: { en: 'Effectively zero', hi: 'लगभग शून्य' },
  },
  {
    id: 'lunch',
    timeWindow: { en: '12–2 PM (Pitta time / Metabolic Peak)', hi: '12–2 PM (पित्त काल / Metabolic Peak)' },
    title: { en: 'Lunch — Main Meal of the Day', hi: 'दोपहर — दिन का मुख्य भोजन' },
    composition: {
      en: [
        '70% of plate: vegetables (raw salad + steamed/boiled). MANDATORY largest portion.',
        '20% of plate: green leafy carbohydrates (palak, methi, kale, amaranth, etc.) — these count as the carb portion.',
        'Remaining 10%: from cooked above-ground vegetables.',
        'Order: SALAD FIRST, then protein + vegetables, then carbs.',
        'Protein: 2 eggs OR 100–150g fish OR 100g chicken OR 100g paneer (per diet type + religion). NOTE: tofu/soy and lentils-as-primary BANNED — see foodRules.ts.',
        'Nuts & seeds: 1 small handful — almonds, walnuts, pumpkin seeds, sunflower seeds.',
        'Total daily fat = 1 g per 1 kg body weight (general) OR 1.5 g/kg if exercising 1+ hour daily. This is the COMBINED daily fat — cooking fat + natural fat from foods (nuts, eggs, fish, paneer). NOT cooking + extra raw on top.',
        'Cooking medium: ONLY ghee, butter, coconut oil, or A2 cow ghee (saturated-stable). NO refined seed oils (sunflower/soybean/canola/corn/palm/vanaspati).',
        'Distribute cooking fat: ~20% breakfast, ~50% lunch, ~20% dinner, ~10% raw drizzle (on dal/salad).',
        'NO white rice/wheat/maida. Diabetics: ZERO grains.',
      ],
      hi: [
        '70% प्लेट: सब्ज़ियाँ (कच्चा salad + उबली/भाप)। सबसे बड़ा हिस्सा MANDATORY।',
        '20% प्लेट: हरी पत्तियों से carbohydrates (पालक, मेथी, kale, चौलाई आदि) — यही carb portion है।',
        'शेष 10%: ज़मीन के ऊपर की पकी सब्ज़ियाँ।',
        'क्रम: पहले SALAD, फिर protein + सब्ज़ियाँ, अंत में carbs।',
        'Protein: 2 अंडे या 100–150g मछली या 100g चिकन या 100g पनीर (diet type + धर्म के अनुसार)। नोट: tofu/soy और दाल-as-primary-protein BANNED हैं.',
        'Nuts और बीज: एक छोटी मुट्ठी — बादाम, अखरोट, कद्दू बीज, सूरजमुखी बीज।',
        'कुल दैनिक वसा = वज़न का 1 ग्राम प्रति 1 किलो (सामान्य) या 1.5 g/kg अगर रोज़ 1+ घंटे exercise करते हैं। यह कुल मिलाकर है — पकाने की वसा + भोजन की प्राकृतिक वसा (nuts, अंडे, मछली, पनीर)। पकाने पर अलग कच्चा ऊपर से नहीं।',
        'Cooking medium: सिर्फ़ घी, मक्खन, नारियल तेल, या A2 गाय का घी (saturated-stable)। Refined seed oil (सूरजमुखी/सोयाबीन/canola/मक्का/palm/vanaspati) बिल्कुल नहीं।',
        'पकाने की वसा बँटवारा: ~20% नाश्ता, ~50% lunch, ~20% dinner, ~10% कच्चा (दाल/सलाद पर)।',
        'चावल/गेहूं/मैदा नहीं। Diabetic: कोई अनाज नहीं।',
      ],
    },
    carbRule: {
      en: '20% green-leaf carbs + 70% non-starchy vegetables. NO grains for diabetics.',
      hi: '20% हरी पत्तियों के carbs + 70% non-starchy सब्ज़ियाँ। Diabetic को कोई अनाज नहीं।',
    },
    notes: {
      en: 'Total fat formula: body weight (kg) × multiplier. General adult = 1 g/kg. Active (1+ hr daily exercise) = 1.5 g/kg. Athlete = 1.8–2 g/kg. Example: 70 kg general → 70 g total fat/day (cooking + natural foods combined). 60% from cooking ghee (~42g), 40% from natural sources (nuts, eggs, fish, paneer ~28g). Cooking-fat split: ~8g breakfast, ~21g lunch, ~8g dinner, ~5g raw drizzle. ✅ Aligned with clinical/sports nutrition (general 0.8–1.2 g/kg; active 1.0–1.5; athletes 1.5–2.0). Within WHO/ACSM total fat range 20–35% energy. ⚠️ Saturated-fat fraction will exceed mainstream sub-guidelines (AHA <13g, WHO <22g) — accepted only when refined oils + sugar + processed carbs are eliminated and patient is medically supervised. Consult your physician.',
      hi: 'कुल वसा सूत्र: वज़न (kg) × multiplier। सामान्य = 1 g/kg, Active = 1.5 g/kg, Athlete = 1.8–2 g/kg। उदाहरण: 70 kg सामान्य → 70g कुल वसा/दिन (पकाने + प्राकृतिक मिलाकर)। 60% घी से (~42g), 40% प्राकृतिक (nuts, अंडे, मछली, पनीर ~28g)। पकाने का बँटवारा: नाश्ता ~8g, lunch ~21g, dinner ~8g, कच्चा ~5g। ✅ Clinical/sports nutrition (सामान्य 0.8–1.2 g/kg; active 1.0–1.5; athletes 1.5–2.0) के साथ aligned। WHO/ACSM कुल वसा range (20–35%) के अंदर। ⚠️ Saturated fat का अनुपात mainstream sub-guidelines (AHA <13g, WHO <22g) से ज़्यादा होगा — सिर्फ़ तब स्वीकार्य जब refined oil + चीनी + processed carbs पूरे बंद हों और मरीज़ डॉक्टर की निगरानी में हो। डॉक्टर से सलाह ज़रूरी।',
    },
  },
  {
    id: 'between_meals',
    timeWindow: { en: '2–6 PM (Vata time)', hi: '2–6 PM (वात काल)' },
    title: { en: 'Between Meals — Liquid Adjustments', hi: 'भोजन के बीच — Liquid Adjustments' },
    composition: {
      en: [
        'Adjust hunger and hydration with the 6 morning liquid options.',
        'Coconut water for electrolytes after activity.',
        'Buttermilk for gut soothing.',
        'Lemon water for craving control.',
        'NO snacks. NO biscuits. NO packaged food.',
      ],
      hi: [
        '6 morning liquid विकल्पों से भूख और hydration adjust करें।',
        'गतिविधि के बाद नारियल पानी।',
        'आँत को आराम के लिए छाछ।',
        'Cravings के लिए नींबू पानी।',
        'कोई snacks नहीं। कोई बिस्किट नहीं। Packaged भोजन नहीं।',
      ],
    },
    carbRule: { en: 'Effectively zero', hi: 'लगभग शून्य' },
  },
  {
    id: 'evening_kashay',
    timeWindow: { en: '5–6 PM', hi: '5–6 PM' },
    title: { en: 'Evening Green Kashay', hi: 'शाम का Green Kashay' },
    composition: {
      en: [
        'Tulsi + mint + curry leaves + coriander.',
        'Spices: jeera, ajwain, saunf, cinnamon, bay leaves.',
        'Boil 2 glasses water with all ingredients. Strain. Drink warm.',
        'NO sugar, NO milk, NO honey.',
      ],
      hi: [
        'तुलसी + पुदीना + करी पत्ता + धनिया।',
        'मसाले: जीरा, अजवायन, सौंफ, दालचीनी, तेज पत्ता।',
        '2 गिलास पानी में सब कुछ उबालें। छानें। गुनगुना पिएं।',
        'चीनी नहीं, दूध नहीं, शहद नहीं।',
      ],
    },
    carbRule: { en: 'ZERO carbohydrates', hi: 'शून्य carbohydrates' },
  },
  {
    id: 'dinner',
    timeWindow: { en: 'Before 8 PM (Kapha evening)', hi: '8 PM से पहले (कफ संध्या)' },
    title: { en: 'Dinner — Zero-Carb Light Meal', hi: 'रात्रि भोजन — Zero-Carb हल्का' },
    composition: {
      en: [
        'Protein: 2 eggs OR 100g fish/chicken OR 100g paneer (per diet type + religion). NOTE: tofu/soy BANNED — see foodRules.ts.',
        'Steamed above-ground vegetables (zucchini, broccoli, spinach, beans).',
        'Small mixed salad with lemon.',
        'NO grains. NO millets. NO dal. NO root vegetables. NO fruits.',
        'Liver\'s repair window begins at 10 PM — meal must be cleared before then.',
      ],
      hi: [
        'Protein: 2 अंडे या 100g मछली/चिकन या 100g पनीर (diet + धर्म के अनुसार)। नोट: tofu/soy BANNED है.',
        'भाप में पकी ज़मीन के ऊपर की सब्ज़ियाँ (zucchini, broccoli, पालक, बीन्स)।',
        'छोटा salad नींबू के साथ।',
        'कोई अनाज नहीं। कोई बाजरा नहीं। कोई दाल नहीं। कोई कंद-मूल नहीं। कोई फल नहीं।',
        'Liver की मरम्मत 10 बजे से — खाना पहले पच जाए।',
      ],
    },
    carbRule: { en: 'ZERO carbohydrates from grains/dal/roots/fruits', hi: 'अनाज/दाल/कंद-मूल/फल से शून्य carbohydrates' },
  },
  {
    id: 'post_dinner',
    timeWindow: { en: '8–10 PM', hi: '8–10 PM' },
    title: { en: 'Post-Dinner — Wind Down', hi: 'रात्रि भोजन के बाद — विश्राम' },
    composition: {
      en: [
        'Liquids only — warm water, herbal tea, RO water + mineral drops.',
        'Sleep before 10 PM — non-negotiable.',
      ],
      hi: [
        'सिर्फ liquids — गुनगुना पानी, herbal tea, RO पानी + mineral drops।',
        '10 बजे से पहले सोना — non-negotiable।',
      ],
    },
    carbRule: { en: 'ZERO', hi: 'शून्य' },
  },
];

// ─── Total Fat Protocol (Dr. Srinivas — aligned with clinical/sports nutrition) ──
// Per clinical and sports nutrition textbooks (verified May 2026):
//   - General adult: 0.8–1.2 g TOTAL fat per kg body weight per day
//   - Active / moderate exercise: 1.0–1.5 g/kg/day
//   - Athletes (endurance/strength): 1.5–2.0 g/kg/day
//   - ACSM total energy from fat: 20–35% of calories
// Dr. Srinivas's clinical rule: 1 g/kg (general) or 1.5 g/kg (physically active).
// This is TOTAL daily fat — NOT saturated fat alone.
// Within this total, the protocol restricts COOKING fats to saturated only
// (ghee, butter, coconut oil) and bans all refined seed oils.
// Other fat in the day comes naturally from nuts, seeds, eggs, fish, paneer.

export type ActivityLevel = 'sedentary' | 'general' | 'moderate' | 'active' | 'athlete';

export const FAT_PROTOCOL = {
  // g/kg multipliers per activity level (clinical-nutrition aligned)
  ratePerKgByActivity: {
    sedentary: 0.8,    // Little to no exercise
    general: 1.0,      // Dr. Srinivas's default — light daily walking
    moderate: 1.2,     // Moderate exercise 3–5 days/week
    active: 1.5,       // Heavy exercise / 1+ hour daily training
    athlete: 1.8,      // Endurance / strength athletes
  } as Record<ActivityLevel, number>,

  // Cooking fats — ONLY these are allowed (saturated-stable fats)
  allowedCookingFats: ['ghee', 'butter', 'coconut_oil', 'A2_cow_ghee'],
  // STRICTLY forbidden cooking media
  forbiddenCookingFats: ['sunflower_oil', 'soybean_oil', 'canola_oil', 'corn_oil', 'palm_oil', 'vanaspati', 'margarine'],

  // Total daily fat = cooking fat + natural fat from nuts/eggs/fish/dairy.
  // The user's 1 g/kg target is the COMBINED daily intake.
  // "Leftover" cooking ghee may be added directly to dal/vegetables (not extra on top).
  distributionRule: {
    en: 'Total daily fat = body weight (kg) × multiplier (1.0 general, 1.5 active). This is cooking fat + natural fat from foods combined — NOT cooking + extra raw on top. Allocate cooking fat across breakfast/lunch/dinner; if unused, the remainder can be taken raw (drizzled on dal, mixed in salad). Cooking medium: ghee/butter/coconut oil only.',
    hi: 'कुल दैनिक वसा = वज़न (kg) × multiplier (1.0 सामान्य, 1.5 active)। यह cooking वसा + भोजन की प्राकृतिक वसा मिलाकर है — cooking + ऊपर से कच्चा अलग नहीं। नाश्ता/lunch/dinner में cooking वसा बाँटें; बची हुई हिस्सा कच्चा (दाल पर, सलाद में) ले सकते हैं। Cooking medium: सिर्फ़ घी/मक्खन/नारियल तेल।',
  },
};

/**
 * Patch R26 (2026-05-25) — Round 16 Fix 3: Age-based macro guards.
 * Previously: pure weight × multiplier. Teen (48kg) got same per-kg as 50yr.
 * Elderly underweight (52kg @ 85yr) got insufficient protein for sarcopenia.
 *
 * Adjustments per HFTR clinical framework:
 *  - Teen (age 13-17): 0.85× — growth phase needs protein but less fat density
 *  - Young adult (18-64): 1.0× baseline
 *  - Elderly (65+): 1.0× fat but caller should boost PROTEIN 1.3× separately
 *    (sarcopenia prevention — Bauer 2013 PROT-AGE consensus)
 *
 * Note: This adjusts FAT only. Protein adjustment is a separate concern
 * (Sir's protocol: 1.2-1.5g/kg for elderly per book Ch.10).
 */
export function calculateDailyFatGrams(
  weightKg: number,
  activity: ActivityLevel = 'general',
  age?: number,
): number {
  if (!weightKg || weightKg <= 0) return 0;
  const multiplier = FAT_PROTOCOL.ratePerKgByActivity[activity] ?? 1.0;
  let ageMultiplier = 1.0;
  if (age != null && age > 0) {
    if (age < 18) ageMultiplier = 0.85;        // teen growth phase
    // age 65+ keeps 1.0 (fat unchanged; protein adjust elsewhere)
  }
  return Math.round(weightKg * multiplier * ageMultiplier);
}

/**
 * Returns true if the patient profile suggests elderly sarcopenia risk
 * (age >= 65). Used by meal builders to boost protein targets.
 */
export function isSarcopeniaRiskAge(age?: number): boolean {
  return age != null && age >= 65;
}

/**
 * Returns true if the patient profile suggests pediatric/adolescent care
 * (age < 18). Used by meal builders for portion + intensity adjustments.
 */
export function isPediatricAge(age?: number): boolean {
  return age != null && age > 0 && age < 18;
}

export function calculateDailyFatTeaspoons(weightKg: number, activity: ActivityLevel = 'general'): number {
  // 1 tsp ghee ≈ 4.5 g — for cooking-fat portion only
  return Math.round((calculateDailyFatGrams(weightKg, activity) / 4.5) * 10) / 10;
}

// Suggested split: ~60% of total fat from cooking (ghee/butter), ~40% from
// natural sources in foods (nuts, eggs, fish, paneer, coconut). The cooking
// portion is what the patient actually adds to pots — this is the practical figure.
export function distributeDailyFat(weightKg: number, activity: ActivityLevel = 'general') {
  const total = calculateDailyFatGrams(weightKg, activity);
  const cookingTotal = Math.round(total * 0.60);
  const naturalFromFoods = total - cookingTotal;
  return {
    totalGramsPerDay: total,
    activityLevel: activity,
    multiplier: FAT_PROTOCOL.ratePerKgByActivity[activity],
    cookingFatTotal: cookingTotal,
    naturalFatFromFoods: naturalFromFoods,
    breakdown: {
      breakfastCookingGrams: Math.round(cookingTotal * 0.20),  // 20% of cooking budget
      lunchCookingGrams: Math.round(cookingTotal * 0.50),      // 50% — main meal
      dinnerCookingGrams: Math.round(cookingTotal * 0.20),     // 20%
      rawDrizzleGrams: Math.round(cookingTotal * 0.10),        // 10% — added raw to dal/salad
    },
  };
}

// ─── Why the Mainstream "Saturated Fat = Bad" Story Is Outdated ────────────
// This is the scientific foundation of "Heal From The Root" — peer-reviewed
// research that supersedes the 1977-era diet-heart hypothesis. These citations
// are the same evidence base cited in the book itself.
//
// Core thesis (book Chapter 5–6):
//   • 80% of blood cholesterol is MADE by the liver — not absorbed from food.
//   • The liver makes that cholesterol from EXCESS CARBOHYDRATES (de novo
//     lipogenesis), not from dietary saturated fat.
//   • Mother's milk is 50–55% saturated fat — nature's blueprint for building
//     a new human. Saturated fat is structural, not pathogenic.
//   • Saturated fats raise HDL (the protective fraction). High-carb diets
//     lower HDL and create small-dense LDL (Pattern B — the harmful kind).
//   • Mainstream guidelines (AHA <13 g/day, WHO <22 g/day) were locked in
//     before this evidence emerged and trace back to a 1967 sugar-industry-
//     funded Harvard paper, exposed in 2016.
//   • The "evidence-to-practice gap" averages 17 years (Morris ZS, JRSM 2011).
//     This is why guidelines lag the science.

export const BOOK_EVIDENCE_BASE = [
  {
    claim: 'Saturated fat does not cause heart disease',
    paper: 'Siri-Tarino PW et al. — Saturated fat and CVD meta-analysis',
    journal: 'American Journal of Clinical Nutrition',
    year: 2010,
    finding: '21-study meta-analysis: no significant association between saturated fat and cardiovascular disease.',
  },
  {
    claim: 'Saturated fat does not cause heart disease',
    paper: 'Chowdhury R et al. — Fatty acids and coronary risk',
    journal: 'Annals of Internal Medicine',
    year: 2014,
    finding: 'Comprehensive review: dietary saturated fat not associated with coronary risk.',
  },
  {
    claim: 'No RCT evidence supports the original dietary fat guidelines',
    paper: 'Harcombe Z et al.',
    journal: 'BMJ Open Heart',
    year: 2015,
    finding: 'The 1977/1983 dietary fat guidelines were issued without supporting RCT evidence.',
  },
  {
    claim: 'Dietary cholesterol has minimal effect on blood cholesterol',
    paper: 'Rong Y et al. — Egg consumption and CVD risk',
    journal: 'BMJ',
    year: 2013,
    finding: 'Eating eggs has no link with heart disease. Dietary cholesterol minimal impact on blood cholesterol.',
  },
  {
    claim: 'Dietary cholesterol has minimal effect on blood cholesterol',
    paper: 'Berger S et al. — Dietary cholesterol and CVD',
    journal: 'American Journal of Clinical Nutrition',
    year: 2015,
    finding: 'Dietary cholesterol intake not associated with cardiovascular disease risk.',
  },
  {
    claim: 'Carbohydrates — not dietary fat — drive De Novo Lipogenesis',
    paper: 'Schwarz JM et al. — Hepatic De Novo Lipogenesis',
    journal: 'Journal of Clinical Investigation',
    year: 2015,
    finding: 'Carbohydrate intake (especially fructose) drives liver de novo lipogenesis 3.5×; dietary fat bypasses the liver via lymph.',
  },
  {
    claim: 'Fatty Liver is metabolic, not dietary fat',
    paper: 'Rinella ME et al. — MASLD Nomenclature Consensus',
    journal: 'Journal of Hepatology',
    year: 2023,
    finding: 'Global expert consensus renamed NAFLD → MASLD (Metabolic dysfunction Associated Steatotic Liver Disease) — official acknowledgment that metabolic dysfunction (carbs), not dietary fat, causes fatty liver.',
  },
  {
    claim: 'Low-carb diet reverses fatty liver',
    paper: 'Tendler D et al. — Low-carb diet and NAFLD',
    journal: 'Digestive Diseases & Sciences',
    year: 2007,
    finding: 'Low-carbohydrate ketogenic diet reverses non-alcoholic fatty liver disease.',
  },
  {
    claim: 'Modern dietary guidelines were shaped by industry deception',
    paper: 'Kearns CE et al. — Sugar Industry and Coronary Heart Disease',
    journal: 'JAMA Internal Medicine',
    year: 2016,
    finding: 'In 1967, the Sugar Research Foundation paid Harvard researchers to blame heart disease on saturated fat instead of sugar. Internal documents exposed in 2016.',
  },
  {
    claim: 'Public guidelines lag the science',
    paper: 'Morris ZS et al. — Evidence-to-practice gap',
    journal: 'Journal of the Royal Society of Medicine',
    year: 2011,
    finding: 'The gap between published evidence and clinical practice averages 17 years.',
  },
];

// ─── Mainstream Nutrition Guidelines (For Context, Not as Gold Standard) ────
// Two sets — TOTAL fat (where Dr. Srinivas's protocol fits comfortably) and
// SATURATED fat (which is where the outdated 1977-era guidance still sits).
// Documenting these for transparency, NOT to imply mainstream is correct.
export const MAINSTREAM_FAT_GUIDELINES = {
  totalFat: {
    ACSM: {
      org: 'American College of Sports Medicine',
      recommendation: '20–35% of total daily calories from fat',
      examplePerDay: '~44–78 g/day for a 2,000-calorie diet',
      perKg: 'General fitness: 0.5–1.5 g/kg; Athletes: 1.5–2.0 g/kg',
      source: 'ACSM Position Stand on Nutrition and Athletic Performance',
    },
    WHO: {
      org: 'World Health Organization',
      recommendation: '20–35% of total energy from fat',
      examplePerDay: '~44–78 g/day for a 2,000-calorie diet',
      source: 'WHO 2023 Total Fat Intake Guideline',
    },
    ICMR_NIN: {
      org: 'ICMR-NIN India (Dietary Guidelines for Indians 2024)',
      recommendation: 'Visible fat: 25–40 g/day adult men (sedentary→heavy activity); 20–30 g/day adult women',
      examplePerDay: 'Total fat (visible + invisible) ~20–30% of energy',
      source: 'https://main.icmr.nic.in/sites/default/files/upload_documents/DGI_07th_May_2024_fin.pdf',
    },
    Clinical: {
      org: 'Clinical Nutrition (textbook standard)',
      recommendation: '0.8–1.2 g/kg/day for general adults; 1.0–1.5 g/kg for moderate exercise; 1.5–2.0 g/kg for athletes',
      examplePerDay: '70 kg adult: 56–84 g/day general; ~105 g/day active',
      source: 'Healthline / NASM / clinical-nutrition consensus',
    },
  },
  saturatedFat: {
    AHA: {
      org: 'American Heart Association',
      recommendation: '<6% of total daily calories from saturated fat',
      examplePerDay: '~13 g/day for a 2,000-calorie diet',
      source: 'https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats/saturated-fats',
    },
    WHO_SFA: {
      org: 'World Health Organization',
      recommendation: '<10% of total energy from saturated fat',
      examplePerDay: '~22 g/day for a 2,000-calorie diet',
      source: 'WHO 2023 Saturated and Trans-Fatty Acid Intake Guideline',
    },
    Harvard: {
      org: 'Harvard Health',
      recommendation: '5–6% of total daily calories',
      examplePerDay: '~11–13 g/day for a 2,000-calorie diet',
      source: 'https://www.health.harvard.edu/heart-health/whats-your-daily-budget-for-saturated-fat',
    },
  },
};

// ─── Regulatory / Legal Notice — Evidence-Based Reframing ────────────────────
// Updated framing: this protocol reflects current peer-reviewed lipidology
// (2010–2023). Mainstream public-health guidelines lag this evidence by ~17
// years (Morris ZS, JRSM 2011) and trace back to a 1967 sugar-industry-funded
// study exposed by Kearns CE (JAMA Int Med 2016).
export const FAT_PROTOCOL_REGULATORY_NOTICE = {
  en: `Total Daily Fat Target — Dr. Srinivas's "Heal From The Root" protocol prescribes 1 g of total fat per kg body weight per day for general adults, and 1.5 g/kg for those exercising 1+ hour daily. This is fully aligned with clinical and sports nutrition standards (general 0.8–1.2 g/kg; active 1.0–1.5 g/kg; athletes 1.5–2.0 g/kg) and sits comfortably within the WHO/ACSM total-fat range of 20–35% of energy.

The "Cholesterol Confusion" — Why This Protocol Differs from 1977-Era Public Guidance:

The fear of saturated fat originated in a 1967 paper funded by the Sugar Research Foundation, which redirected blame for heart disease from sugar onto fat. Internal industry documents were exposed in 2016 (Kearns CE, JAMA Int Med 2016). Since then, peer-reviewed evidence has consistently vindicated saturated fat:

  • Siri-Tarino et al. (AJCN 2010) — 21-study meta-analysis: no link between saturated fat and CVD.
  • Chowdhury et al. (Ann Intern Med 2014) — large review: saturated fat not associated with coronary risk.
  • Harcombe et al. (BMJ Open Heart 2015) — original 1977 fat guidelines had NO RCT evidence.
  • Rong et al. (BMJ 2013) and Berger et al. (AJCN 2015) — dietary cholesterol has minimal effect on blood cholesterol.
  • Schwarz et al. (J Clin Invest 2015) — CARBOHYDRATES (not dietary fat) drive de novo lipogenesis 3.5× in the liver.
  • Rinella et al. (J Hepatology 2023) — global consensus renamed NAFLD → MASLD, formally acknowledging that fatty liver is caused by metabolic dysfunction (excess carbs), NOT by dietary fat.

What this means in practice:
  1. About 80% of blood cholesterol is made by the liver from excess carbohydrates. Cutting dietary saturated fat does not address the actual driver.
  2. Saturated fats from ghee, butter, coconut oil, A2 cow ghee, and egg yolk RAISE HDL (protective) and produce large, fluffy LDL (Pattern A — harmless). High-carb diets lower HDL and create small, dense LDL (Pattern B — the harmful kind).
  3. Mother's milk is 50–55% calories from saturated fat with essentially zero grain carbs. Nature uses saturated fat to build a new human. This is the strongest possible biological signal that saturated fat is structural, not pathogenic.
  4. The real metabolic threats are refined carbohydrates, sugar, fructose, refined seed oils, and trans fats — all of which this protocol eliminates.

Cooking Fat Restriction (Aligned with the Evidence Above):
ALL cooking fat must come from saturated-stable sources — ghee, butter, coconut oil, A2 cow ghee, extra-virgin olive oil. Refined seed oils (sunflower, soybean, canola, corn, palm, vanaspati) and margarine are strictly forbidden: their oxidized polyunsaturated fats and trans fats drive inflammation and cellular damage (BMJ 2013).

Mainstream Guidelines Comparison — for Transparency:
The AHA (<13 g/day saturated fat) and WHO (<22 g/day) limits date from the pre-2010 evidence base. The "evidence-to-practice gap" averages 17 years (Morris ZS, JRSM 2011), which is why public-health bodies have not yet revised these limits to match current lipidology. Patients on this protocol will technically exceed those legacy thresholds — by design, and in line with current peer-reviewed evidence.

What You Should Still Do:
  • Share this protocol and the cited research with your treating physician so they have the same updated context.
  • Have liver, kidney, and lipid panels monitored regularly (every 3–6 months on protocol).
  • If you have established heart disease, severe dyslipidemia, or are on lipid-lowering therapy, do not start unsupervised — work directly with Dr. Srinivas or a qualified physician familiar with this protocol.
  • Stop any protocol immediately and seek medical care if you experience adverse symptoms.

This notice is informational and does not constitute medical advice.`,

  hi: `कुल दैनिक वसा लक्ष्य — डॉ. श्रीनिवास का "Heal From The Root" protocol सामान्य वयस्कों के लिए 1 ग्राम कुल वसा प्रति 1 किलो वज़न रोज़, और रोज़ 1+ घंटे exercise करने वालों के लिए 1.5 ग्राम/kg देता है। यह clinical और sports nutrition standards (सामान्य 0.8–1.2 g/kg; active 1.0–1.5; athletes 1.5–2.0) के साथ पूरा aligned है और WHO/ACSM की कुल वसा range (20–35% energy) के अंदर है।

"Cholesterol Confusion" — यह protocol 1977 की पुरानी guidance से अलग क्यों है:

संतृप्त वसा (saturated fat) का डर एक 1967 के Harvard paper से शुरू हुआ था जिसे Sugar Research Foundation ने sponsor किया था — जिसने heart disease का दोष शक्कर से हटाकर वसा पर डाल दिया। उस industry के internal documents 2016 में सामने आए (Kearns CE, JAMA Int Med 2016)। तब से लगातार peer-reviewed शोध saturated fat को निर्दोष साबित कर रहे हैं:

  • Siri-Tarino et al. (AJCN 2010) — 21-study meta-analysis: saturated fat और दिल की बीमारी में कोई link नहीं।
  • Chowdhury et al. (Ann Intern Med 2014) — व्यापक review: saturated fat coronary risk से जुड़ा नहीं।
  • Harcombe et al. (BMJ Open Heart 2015) — 1977 की fat guidelines के पीछे कोई RCT evidence नहीं था।
  • Rong et al. (BMJ 2013), Berger et al. (AJCN 2015) — आहार का cholesterol blood cholesterol पर बहुत कम असर डालता है।
  • Schwarz et al. (J Clin Invest 2015) — Liver में De Novo Lipogenesis का असली कारण CARBOHYDRATES हैं (3.5×), आहार की वसा नहीं।
  • Rinella et al. (J Hepatology 2023) — वैश्विक consensus ने NAFLD का नाम बदलकर MASLD किया — आधिकारिक रूप से माना कि fatty liver metabolic dysfunction (अधिक carbs) से होता है, आहार की वसा से नहीं।

व्यवहार में इसका मतलब:
  1. लगभग 80% blood cholesterol liver द्वारा अतिरिक्त carbohydrates से बनता है। आहार की saturated fat कम करने से असली कारण ठीक नहीं होता।
  2. घी, मक्खन, नारियल तेल, A2 गाय का घी, अंडे की ज़र्दी से HDL (अच्छा) बढ़ता है और बड़े, हल्के LDL कण (Pattern A — हानिरहित) बनते हैं। अधिक-carb आहार HDL गिराता है और छोटे, घने LDL (Pattern B — असली खतरा) बनाता है।
  3. माँ का दूध 50–55% calories saturated fat से होता है, अनाज carbs लगभग शून्य। नया मानव शरीर बनाने के लिए प्रकृति saturated fat चुनती है — यह सबसे बड़ा biological संकेत है कि saturated fat structural है, बीमारी का कारण नहीं।
  4. असली खतरे: refined carbohydrates, चीनी, fructose, refined seed oils, trans fats — यह protocol इन सब को पूरी तरह हटाता है।

Cooking वसा प्रतिबंध (इसी evidence के अनुरूप):
पकाने की सारी वसा saturated-stable sources से होनी चाहिए — घी, मक्खन, नारियल तेल, A2 गाय का घी, extra-virgin olive oil। Refined seed oils (सूरजमुखी, सोयाबीन, canola, मक्का, palm, vanaspati) और margarine सख़्त मना: उनकी oxidized polyunsaturated और trans fat सूजन और cellular नुकसान करती हैं (BMJ 2013)।

Mainstream Guidelines — पारदर्शिता के लिए:
AHA (<13 g/दिन saturated fat) और WHO (<22 g/दिन) की सीमाएँ 2010 से पहले के evidence पर आधारित हैं। "Evidence-to-practice gap" औसतन 17 साल का है (Morris ZS, JRSM 2011), इसी कारण public-health सीमाएँ अभी तक update नहीं हुई हैं। इस protocol पर मरीज़ technically उन पुरानी सीमाओं को पार करेंगे — यह जानबूझकर है, और मौजूदा peer-reviewed evidence के अनुरूप है।

आपको फिर भी क्या करना चाहिए:
  • यह protocol और इसके citations अपने डॉक्टर को दिखाएँ ताकि वे भी updated context में हों।
  • Liver, kidney, और lipid रिपोर्ट हर 3–6 महीने जाँचवाएँ।
  • यदि स्थापित हृदय रोग, severe dyslipidemia, या lipid-lowering दवा पर हैं — बिना निगरानी के शुरू न करें। डॉ. श्रीनिवास या इस protocol से परिचित qualified डॉक्टर के साथ काम करें।
  • कोई भी असहज लक्षण दिखने पर तुरंत protocol रोकें और चिकित्सा सहायता लें।

यह notice सूचनात्मक है, चिकित्सकीय सलाह नहीं।`,
};

// ─── Backwards-compat aliases (so existing imports don't break) ──────────────
// Old names mapped to new — same semantic meaning. Prefer the new names going forward.
export const SATURATED_FAT_PROTOCOL = FAT_PROTOCOL;
export const SATURATED_FAT_REGULATORY_NOTICE = FAT_PROTOCOL_REGULATORY_NOTICE;
export const MAINSTREAM_SATURATED_FAT_GUIDELINES = MAINSTREAM_FAT_GUIDELINES.saturatedFat;
export const calculateSaturatedFatGrams = (weightKg: number) => calculateDailyFatGrams(weightKg, 'general');
export const calculateSaturatedFatTeaspoons = (weightKg: number) => calculateDailyFatTeaspoons(weightKg, 'general');
export const distributeSaturatedFat = (weightKg: number) => {
  const d = distributeDailyFat(weightKg, 'general');
  return {
    totalGramsPerDay: d.totalGramsPerDay,
    breakfastCookingGrams: d.breakdown.breakfastCookingGrams,
    lunchCookingGrams: d.breakdown.lunchCookingGrams,
    dinnerCookingGrams: d.breakdown.dinnerCookingGrams,
    rawConsumptionGrams: d.breakdown.rawDrizzleGrams,
  };
};

// ─── Helpers used by diet generation ─────────────────────────────────────────
export function buildForbiddenList(religion: Religion, dietType: DietType): string[] {
  return [
    ...RELIGIOUS_FILTERS[religion].forbidden,
    ...DIET_TYPES[dietType].forbidden,
  ];
}

export function getDietContextSummary(
  religion: Religion,
  dietType: DietType
): { en: string; hi: string } {
  const r = RELIGIOUS_FILTERS[religion];
  const d = DIET_TYPES[dietType];
  return {
    en: `${d.label.en} • ${r.label.en} — Forbidden: ${[
      ...r.forbidden,
      ...d.forbidden,
    ]
      .map((s) => s.replace(/_/g, ' '))
      .join(', ') || 'none'}`,
    hi: `${d.label.hi} • ${r.label.hi}`,
  };
}
