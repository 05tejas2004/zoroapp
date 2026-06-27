// ─────────────────────────────────────────────────────────────────────────────
// Static Recipe Data — Heal From The Root (Zoro NutriDiet)
// All recipes text-only (no API generation, no image generation)
// Bilingual ingredients (English + Hindi)
// Categories:
//   1. Book Signatures (5)         — full recipes from Dr. Srinivas's protocol
//   2. Therapeutic Juices (20)     — clinical-use vegetable/herb juices
//   3. Energy Boosting (4)         — citrus/apple-base, low-glycemic
//   4. Skin Glow (4)               — vegetable + amla based
//   5. Immunity (4)                — citrus + amla (no honey)
//   6. Weight Management (4)       — vegetable based
//   7. Detox Waters (8)            — low-cal infusions
//   8. Vegetable Juices (8)        — citrus + veg base
//   9. Teas & Tonics (4)           — herbal
//  10. Healthy Smoothies (3)       — only low-fructose options retained
// ─────────────────────────────────────────────────────────────────────────────

export type DietTag =
  | 'pure_veg'
  | 'lacto_veg'
  | 'ovo_veg'
  | 'eggetarian'
  | 'pescatarian'
  | 'non_veg'
  | 'vegan'
  | 'jain'
  | 'all';

export interface Recipe {
  id: string;
  name: { en: string; hi: string };
  category: string;
  calories: number;
  prepTime: string; // e.g. "5 min"
  serves: number;
  ingredients: { en: string; hi: string }[];
  method: { en: string[]; hi: string[] };
  benefits: { en: string; hi: string };
  bestFor?: string[]; // diabetic, high-bp, etc.
  suitableFor: DietTag[];
  warnings?: { en: string; hi: string };
  sourceNote?: string; // Book chapter or "Dr. Srinivas clinical"
}

export interface RecipeCategory {
  id: string;
  title: { en: string; hi: string };
  description: { en: string; hi: string };
  disclaimer?: { en: string; hi: string };
  tint: string; // tailwind tint class for card
  recipes: Recipe[];
}

// ════════════════════════════════════════════════════════════════════════════
// 1. BOOK SIGNATURES — Dr. Srinivas's core daily protocol
// ════════════════════════════════════════════════════════════════════════════
const BOOK_SIGNATURES: RecipeCategory = {
  id: 'book_signatures',
  title: {
    en: 'Book Signature Protocol',
    hi: 'मूल Protocol की पाँच Drinks',
  },
  description: {
    en: "Dr. Srinivas's 90-day Heal From The Root daily liquid protocol. The foundation of every diet plan.",
    hi: 'डॉ. श्रीनिवास का 90 दिन का रोज़ का liquid protocol। हर diet का base यही है।',
  },
  tint: 'tint-emerald',
  recipes: [
    {
      id: 'ash_gourd_juice',
      name: { en: 'Ash Gourd Juice (On Waking)', hi: 'राख कद्दू का रस (उठते ही)' },
      category: 'Book Signature',
      calories: 35,
      prepTime: '5 min',
      serves: 1,
      ingredients: [
        { en: '200 ml fresh ash gourd (white pumpkin) juice', hi: '200 ml ताज़ा राख कद्दू (सफेद पेठा) का रस' },
        { en: 'Pinch of rock salt (optional)', hi: 'चुटकी भर सेंधा नमक (वैकल्पिक)' },
      ],
      method: {
        en: [
          'Peel and chop a small piece of ash gourd.',
          'Juice fresh — do not store more than 30 minutes.',
          'Drink immediately on waking, before any other food or drink.',
          'If unavailable: replace with a large glass of RO water + 5–10 mineral drops.',
        ],
        hi: [
          'राख कद्दू का छोटा टुकड़ा छीलकर काटें।',
          'ताज़ा juice निकालें — 30 मिनट से ज़्यादा न रखें।',
          'उठते ही, किसी और खाने-पीने से पहले पिएं।',
          'अगर न मिले: बड़ा गिलास RO water + 5–10 mineral drops।',
        ],
      },
      benefits: {
        en: 'Alkaline. Activates kidneys and liver. Soothes gut lining. Promotes complete morning bowel movement.',
        hi: 'Alkaline है। Kidney और liver को active करता है। आँतों को आराम। सुबह पेट साफ़ करने में मदद।',
      },
      bestFor: ['kidney', 'liver', 'gut', 'all_dieters'],
      suitableFor: ['pure_veg', 'lacto_veg', 'ovo_veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan', 'jain'],
      sourceNote: 'Book Chapter 12, Step 1',
    },
    {
      id: 'probiotic_milk',
      name: { en: 'Probiotic Milk (Morning, Default)', hi: 'Probiotic Milk (सुबह, मुख्य विकल्प)' },
      category: 'Book Signature',
      calories: 320,
      prepTime: 'Overnight (6–8 hr ferment)',
      serves: 1,
      ingredients: [
        { en: 'Gir Desi Cow milk (A2 protein) — 200–250 ml', hi: 'गिर देसी गाय का दूध (A2) — 200–250 ml' },
        { en: 'Almonds — 4–5, soaked overnight, peeled', hi: 'बादाम — 4–5, रात भर भीगे, छिले हुए' },
        { en: 'Walnuts — 2–3, soaked', hi: 'अखरोट — 2–3, भीगे हुए' },
        { en: 'Dry dates — 2 pieces (DRY only, not fresh)', hi: 'सूखी छुहारा — 2 (सूखी ही, ताज़ी नहीं)' },
        { en: 'Figs (anjeer) — 2 pieces', hi: 'अंजीर — 2' },
        { en: 'Tulsi OR mint OR cilantro — 1 handful', hi: 'तुलसी या पुदीना या धनिया — एक मुट्ठी' },
      ],
      method: {
        en: [
          'NIGHT: Warm milk to lukewarm (curd-setting temperature).',
          'Add and gently crush all soaked nuts and dry fruits into the milk.',
          'Cover and leave overnight, 6–8 hours. Natural fermentation forms a curd-like consistency — the probiotic culture.',
          'MORNING: Smoothly blend the entire mixture. Add a handful of tulsi, mint, OR cilantro. Blend.',
          'Drink immediately — freshness matters.',
        ],
        hi: [
          'रात को: दूध को गुनगुना करें (दही जमाने जैसा तापमान)।',
          'सारे भीगे हुए dry fruits हल्के से कुचलकर दूध में डालें।',
          'ढककर 6–8 घंटे रखें — fermentation से दही जैसी consistency बनेगी = probiotic culture।',
          'सुबह: पूरा mixture blend करें। एक मुट्ठी तुलसी/पुदीना/धनिया डालकर फिर blend करें।',
          'तुरंत पिएं — ताज़ापन ज़रूरी है।',
        ],
      },
      benefits: {
        en: 'One glass = complete protein + good fat + natural fiber + minerals + diverse beneficial gut bacteria. Restores gut lining, heals leaky gut, supports immune system.',
        hi: 'एक गिलास = complete protein + अच्छी वसा + natural fiber + खनिज + अच्छे gut bacteria। आँत की lining ठीक करता है, leaky gut भरता है, रोग-प्रतिरोधक मज़बूत।',
      },
      warnings: {
        en: 'Severe diabetics MUST use Option B (Zero-Carb Morning) instead — dry dates and figs may spike blood sugar. Lactose intolerant: try goat milk or Option B.',
        hi: 'गंभीर diabetic patient Option B (Zero-Carb Morning) ही लें — छुहारा और अंजीर sugar बढ़ा सकते हैं। Lactose intolerance में बकरी का दूध या Option B।',
      },
      suitableFor: ['lacto_veg', 'ovo_veg', 'eggetarian', 'pescatarian', 'non_veg', 'jain'],
      sourceNote: 'Book Chapter 12, Step 2',
    },
    {
      id: 'zero_carb_morning',
      name: { en: 'Zero-Carb Morning (Diabetic / Optional Alternative)', hi: 'Zero-Carb Morning (Diabetic / वैकल्पिक)' },
      category: 'Book Signature',
      calories: 280,
      prepTime: '15 min',
      serves: 1,
      ingredients: [
        { en: 'Steamed leafy greens (palak, methi, kale) — 1 bowl', hi: 'भाप में पकी हरी पत्तियाँ (पालक, मेथी, kale) — 1 कटोरी' },
        { en: 'Steamed/boiled vegetables (zucchini, broccoli, cauliflower, beans) — 1 bowl', hi: 'उबली सब्ज़ियाँ (zucchini, broccoli, फूलगोभी, बीन्स) — 1 कटोरी' },
        { en: 'Protein: 2 eggs (with yolk) OR 100 g fish OR 100 g chicken OR 100 g paneer (vegetarian)', hi: 'Protein: 2 अंडे (yolk सहित) या 100 g मछली या 100 g चिकन या 100 g पनीर (शाकाहारी)' },
        { en: 'Mixed salad: cucumber, tomato, lemon dressing', hi: 'सलाद: खीरा, टमाटर, नींबू' },
        { en: '1 tsp ghee or butter', hi: '1 चम्मच घी या मक्खन' },
      ],
      method: {
        en: [
          'Steam or lightly boil all vegetables — DO NOT overcook.',
          'Cook the protein in 1 tsp ghee/butter. No refined oils.',
          'Plate: salad first, then vegetables, then protein.',
          'Eat slowly. Chew well. No grains, no millets, no fruits with this meal.',
        ],
        hi: [
          'सब्ज़ियाँ भाप या हल्की उबाल दें — overcook न करें।',
          'Protein को 1 चम्मच घी/मक्खन में पकाएँ। Refined oil बिल्कुल नहीं।',
          'Plate: पहले salad, फिर सब्ज़ियाँ, फिर protein।',
          'धीरे खाएं, अच्छे से चबाएँ। कोई अनाज, बाजरा, फल इस meal में नहीं।',
        ],
      },
      benefits: {
        en: 'Zero blood-sugar spike. Pure protein + fiber + good fat. Ideal for diabetics, fatty liver, insulin resistance, weight loss, low-carb preference.',
        hi: 'Sugar बिल्कुल नहीं बढ़ता। शुद्ध protein + fiber + अच्छी वसा। Diabetic, fatty liver, insulin resistance, weight loss, low-carb के लिए आदर्श।',
      },
      bestFor: ['diabetic', 'insulin_resistance', 'fatty_liver', 'weight_loss', 'lactose_intolerance'],
      suitableFor: ['pure_veg', 'lacto_veg', 'ovo_veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan', 'jain'],
      sourceNote: 'Book Chapter 12, Step 2 (Diabetic alternative)',
    },
    {
      id: 'liquid_phase_options',
      name: { en: 'Liquid Phase (4 Options, 6-Hour Window)', hi: 'Liquid Phase (4 विकल्प, 6 घंटे)' },
      category: 'Book Signature',
      calories: 30,
      prepTime: '2 min each',
      serves: 1,
      ingredients: [
        { en: 'OPTION 1: Lemon water + rock salt — repeat freely', hi: 'विकल्प 1: नींबू पानी + सेंधा नमक — जब चाहें' },
        { en: 'OPTION 2: Plain buttermilk (no spices) — 200–250 ml', hi: 'विकल्प 2: सादा छाछ (बिना मसाला) — 200–250 ml' },
        { en: 'OPTION 3: Fresh mosambi/amla juice (diluted) — 100–150 ml', hi: 'विकल्प 3: ताज़ा मोसम्बी/आँवला रस (diluted) — 100–150 ml' },
        { en: 'OPTION 4: Coconut water + 5–10 mineral drops — 200 ml', hi: 'विकल्प 4: नारियल पानी + 5–10 mineral drops — 200 ml' },
      ],
      method: {
        en: [
          'For 6 hours after morning protein: NO solid food. Liquids only.',
          'Rotate between the 4 options as you feel.',
          'NOT allowed: packaged juice, tea, coffee, cold drinks, dairy milk.',
          'This window allows the gut to heal, lets beneficial bacteria develop, and lets the liver complete its morning work.',
        ],
        hi: [
          'सुबह के protein के बाद 6 घंटे: कोई ठोस भोजन नहीं, सिर्फ liquids।',
          'चारों विकल्प घूमा-फिराकर लें।',
          'मना है: packaged juice, चाय, coffee, ठंडे drinks, packet वाला दूध।',
          'यह window आँत को healing, अच्छे bacteria बनाने, और liver की सुबह की सफाई के लिए ज़रूरी है।',
        ],
      },
      benefits: {
        en: 'Electrolytes, Vitamin C, alkalizing, probiotics, gut soothing, 70+ trace minerals — all without breaking the gut healing window.',
        hi: 'Electrolytes, Vitamin C, alkaline, probiotic, आँत को आराम, 70+ खनिज — gut healing भी जारी।',
      },
      suitableFor: ['pure_veg', 'lacto_veg', 'ovo_veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan', 'jain'],
      sourceNote: 'Book Chapter 12, Step 3',
    },
    {
      id: 'green_kashay',
      name: { en: 'Green Kashay (Evening)', hi: 'Green Kashay (शाम)' },
      category: 'Book Signature',
      calories: 8,
      prepTime: '15 min',
      serves: 2,
      ingredients: [
        { en: 'Tulsi leaves — 8–10', hi: 'तुलसी पत्ते — 8–10' },
        { en: 'Mint leaves — 8–10', hi: 'पुदीना पत्ते — 8–10' },
        { en: 'Curry leaves — 8–10', hi: 'करी पत्ते — 8–10' },
        { en: 'Fresh coriander — small bunch', hi: 'ताज़ा धनिया — छोटा गुच्छा' },
        { en: 'Cumin (jeera) — ½ tsp', hi: 'जीरा — ½ चम्मच' },
        { en: 'Carom seeds (ajwain) — ½ tsp', hi: 'अजवायन — ½ चम्मच' },
        { en: 'Fennel seeds (saunf) — ½ tsp', hi: 'सौंफ — ½ चम्मच' },
        { en: 'Cinnamon stick — small piece', hi: 'दालचीनी — छोटा टुकड़ा' },
        { en: 'Bay leaves — 1–2', hi: 'तेज पत्ता — 1–2' },
        { en: 'Water — 2 glasses', hi: 'पानी — 2 गिलास' },
      ],
      method: {
        en: [
          'Add all ingredients to 2 glasses of water.',
          'Bring to a gentle boil. Simmer 5–7 minutes.',
          'Strain into a cup.',
          'Drink warm. NO sugar, NO milk, NO honey.',
        ],
        hi: [
          'सारी सामग्री 2 गिलास पानी में डालें।',
          'हल्का उबालें, 5–7 मिनट simmer करें।',
          'छानकर कप में लें।',
          'गुनगुना पिएं। चीनी, दूध, शहद बिल्कुल नहीं।',
        ],
      },
      benefits: {
        en: 'Concentrated medicinal herbal drink. Therapeutic phytonutrients that food alone cannot regularly deliver. Liver support, digestion, gut bacteria.',
        hi: 'तगड़ा औषधीय herbal drink। Therapeutic phytonutrients जो रोज़ खाने में नहीं मिलते। Liver, पाचन, gut bacteria की मदद।',
      },
      suitableFor: ['pure_veg', 'lacto_veg', 'ovo_veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan', 'jain'],
      sourceNote: 'Book Chapter 12, Step 5',
    },
  ],
};

// ════════════════════════════════════════════════════════════════════════════
// 2. THERAPEUTIC JUICES (20) — Clinical-use vegetable/herb combinations
// Standard naturopathic recipes, marked for Dr. Srinivas to review/edit.
// All are vegetable-based or low-fructose. NOT fruit juices.
// ════════════════════════════════════════════════════════════════════════════
const THERAPEUTIC_JUICES: RecipeCategory = {
  id: 'therapeutic_juices',
  title: { en: 'Therapeutic Juices (Clinical)', hi: 'चिकित्सीय रस (Clinical)' },
  description: {
    en: 'Vegetable and herb-based juices used in clinical practice. NOT fruit juices — minimal fructose, mineral and phytonutrient rich.',
    hi: 'सब्ज़ी और जड़ी-बूटी से बने रस — Clinical practice में इस्तेमाल। फलों के रस नहीं — कम fructose, ज़्यादा खनिज और phytonutrients।',
  },
  disclaimer: {
    en: 'These are therapeutic — use under guidance for the listed condition. Pregnant/lactating women, children, and patients on medications should consult Dr. Srinivas before use.',
    hi: 'ये चिकित्सीय हैं — बताई हुई स्थिति में निगरानी में लें। गर्भवती, स्तनपान, बच्चे, और दवा पर मरीज़ डॉ. श्रीनिवास से सलाह लें।',
  },
  tint: 'tint-mint',
  recipes: [
    therapeuticJuice('kidney_flush', 'Kidney Flush', 'किडनी फ्लश', 45, [
      { en: 'Cucumber (kheera) — 1 medium', hi: 'खीरा — 1 medium' },
      { en: 'Celery — 2 stalks', hi: 'अजवाइन के पत्ते (celery) — 2 डंठल' },
      { en: 'Lemon — 1, juiced', hi: 'नींबू — 1 का रस' },
      { en: 'Parsley — small handful (optional)', hi: 'पार्सले — थोड़ा (वैकल्पिक)' },
      { en: 'Water — 100 ml (if needed)', hi: 'पानी — 100 ml (ज़रूरत हो तो)' },
    ], 'Cucumber + lemon combination flushes kidneys. Celery is a natural diuretic. Supports kidney function and reduces water retention.', 'खीरा + नींबू किडनी साफ करता है। Celery प्राकृतिक diuretic है। किडनी function सुधार और water retention कम।', 'kidney health, water retention'),
    therapeuticJuice('water_cleanser', 'Excess Body Fluid / Water Cleanser', 'अतिरिक्त पानी निकासी', 50, [
      { en: 'Cucumber — 1 large', hi: 'खीरा — 1 बड़ा' },
      { en: 'Celery — 3 stalks', hi: 'Celery — 3 डंठल' },
      { en: 'Asparagus — 4–5 spears (or fennel bulb)', hi: 'Asparagus — 4–5 (या सौंफ का bulb)' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
    ], 'Natural diuretics drain excess fluid. Reduces puffiness, supports lymphatic drainage.', 'प्राकृतिक diuretic — अतिरिक्त पानी निकालते हैं। सूजन कम, lymphatic flow सुधार।', 'edema, puffiness, water retention'),
    therapeuticJuice('prostate_cleanser', 'Prostate Cleanser', 'प्रोस्टेट सफाई', 60, [
      { en: 'Tomato — 2 (lycopene-rich)', hi: 'टमाटर — 2 (lycopene)' },
      { en: 'Pumpkin seeds — 1 tbsp (zinc)', hi: 'कद्दू बीज — 1 चम्मच (जिंक)' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Parsley — handful', hi: 'पार्सले — थोड़ा' },
    ], 'Lycopene + zinc + selenium support prostate health. Reduces inflammation and supports urine flow.', 'Lycopene + zinc + selenium prostate के लिए। Inflammation कम, urine flow सुधार।', 'prostate health, BPH support'),
    therapeuticJuice('calcium_magnesium', 'Calcium / Magnesium Juice', 'कैल्शियम-मैग्नीशियम रस', 80, [
      { en: 'Kale or palak — 2 cups', hi: 'पालक या kale — 2 कप' },
      { en: 'Sesame seeds (til) — 1 tbsp', hi: 'तिल — 1 चम्मच' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
    ], 'Dark leafy greens + sesame = bioavailable calcium and magnesium. Bone health, muscle relaxation.', 'गहरी हरी पत्तियाँ + तिल = absorb होने वाला calcium-magnesium। हड्डियाँ, मांसपेशियाँ relaxation।', 'osteoporosis prevention, muscle cramps'),
    therapeuticJuice('arthritis_relief', 'Arthritis Relief Detox', 'गठिया से राहत', 90, [
      { en: 'Tart cherry juice (or pomegranate) — 100 ml', hi: 'खट्टी चेरी रस (या अनार) — 100 ml' },
      { en: 'Ginger — 1 inch', hi: 'अदरक — 1 इंच' },
      { en: 'Turmeric (raw) — ½ inch', hi: 'कच्ची हल्दी — ½ इंच' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Black pepper — pinch (boosts turmeric absorption)', hi: 'काली मिर्च — चुटकी (हल्दी absorb करने के लिए)' },
    ], 'Turmeric + ginger = potent therapeutic. Tart cherry reduces uric acid. Joint pain relief.', 'हल्दी + अदरक = inflammation का दुश्मन। चेरी uric acid कम। जोड़ों का दर्द।', 'arthritis, joint pain, gout'),
    therapeuticJuice('bladder_detox', 'Bladder Infection Detox', 'मूत्राशय संक्रमण', 60, [
      { en: 'Cranberry juice (unsweetened) — 100 ml', hi: 'cranberry रस (बिना चीनी) — 100 ml' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
      { en: 'Parsley — handful', hi: 'पार्सले — थोड़ा' },
    ], 'Cranberry prevents bacterial adhesion to bladder wall. Diuretic action flushes bacteria.', 'Cranberry bacteria को bladder से चिपकने नहीं देती। Diuretic action bacteria बहाता है।', 'UTI, recurrent bladder infection'),
    therapeuticJuice('general_tonic', 'General Health Tonic', 'सामान्य सेहत Tonic', 65, [
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Spinach — 1 cup', hi: 'पालक — 1 कप' },
      { en: 'Celery — 2 stalks', hi: 'Celery — 2 डंठल' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
      { en: 'Ginger — small piece', hi: 'अदरक — छोटा टुकड़ा' },
    ], 'Daily green tonic. Alkalizing, mineral-rich, supports detox pathways.', 'रोज़ का हरा tonic। Alkaline, खनिज-युक्त, body की detox करती है।', 'daily wellness, energy'),
    therapeuticJuice('fungi_yeast_cleanser', 'Fungi / Yeast Cleanser', 'फंगस-yeast सफाई', 50, [
      { en: 'Garlic — 1 clove (raw)', hi: 'लहसुन — 1 कली (कच्ची)' },
      { en: 'Ginger — 1 inch', hi: 'अदरक — 1 इंच' },
      { en: 'Coconut water — 200 ml', hi: 'नारियल पानी — 200 ml' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
      { en: 'Apple cider vinegar (raw) — 1 tsp', hi: 'सेब का सिरका (कच्चा) — 1 चम्मच' },
    ], 'Anti-fungal compounds (allicin in garlic, lauric acid in coconut). Fights candida overgrowth.', 'Garlic का allicin, नारियल का lauric acid — fungus के दुश्मन। Candida overgrowth कम।', 'candida, athlete\'s foot, fungal infections'),
    therapeuticJuice('cleansing_energy', 'Cleansing Energy Tonic', 'सफाई + ऊर्जा', 90, [
      { en: 'Beetroot — 1 small', hi: 'चुकंदर — 1 छोटा' },
      { en: 'Carrot — 1', hi: 'गाजर — 1' },
      { en: 'Apple (green) — 1', hi: 'सेब (हरा) — 1' },
      { en: 'Ginger — 1 inch', hi: 'अदरक — 1 इंच' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
    ], 'Liver-cleansing beetroot + sustained energy from beta-carotene. Pre-workout fuel.', 'Beetroot liver साफ करता है, beta-carotene से लंबी ऊर्जा। Workout से पहले अच्छा।', 'liver detox, energy, pre-workout'),
    therapeuticJuice('skin_cleanser', 'Skin Cleanser', 'त्वचा सफाई', 40, [
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Aloe vera gel (fresh) — 1 tbsp', hi: 'एलोवेरा gel — 1 चम्मच' },
      { en: 'Mint leaves — small handful', hi: 'पुदीना — थोड़ा' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
    ], 'Cooling, hydrating, therapeutic. Reduces internal heat that surfaces as skin breakouts.', 'ठंडक, hydration, therapeutic। Internal heat कम जो skin पर निकलती है।', 'acne, eczema, skin clarity'),
    therapeuticJuice('personal_v8', 'Personal Best V-8 (8-Vegetable)', 'पर्सनल बेस्ट V-8', 75, [
      { en: 'Tomato — 2', hi: 'टमाटर — 2' },
      { en: 'Carrot — 1', hi: 'गाजर — 1' },
      { en: 'Celery — 2 stalks', hi: 'Celery — 2 डंठल' },
      { en: 'Beetroot — small piece', hi: 'चुकंदर — छोटा टुकड़ा' },
      { en: 'Spinach — 1 cup', hi: 'पालक — 1 कप' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Bell pepper — ½', hi: 'शिमला मिर्च — ½' },
      { en: 'Parsley — handful', hi: 'पार्सले — थोड़ा' },
    ], 'Full-spectrum vegetable nutrition in one glass. 8 vegetables, all major minerals and phytonutrients.', '8 सब्ज़ियाँ — एक गिलास में पूरा वनस्पति पोषण। सभी प्रमुख खनिज और phytonutrients।', 'daily wellness, mineral support'),
    therapeuticJuice('potassium_juice', 'Potassium Juice', 'पोटैशियम रस', 70, [
      { en: 'Spinach — 2 cups', hi: 'पालक — 2 कप' },
      { en: 'Celery — 2 stalks', hi: 'Celery — 2 डंठल' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Coconut water — 100 ml', hi: 'नारियल पानी — 100 ml' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
    ], 'Potassium balances sodium. Supports blood pressure, heart rhythm, muscle function.', 'Potassium sodium को balance करता है। Blood pressure, heart, मांसपेशियों के लिए।', 'high BP, muscle cramps, heart support'),
    therapeuticJuice('crohn_colitis', 'Cleanse for Crohn\'s & Colitis', 'Crohn\'s & Colitis सफाई', 65, [
      { en: 'Cabbage juice (raw) — 100 ml', hi: 'पत्तागोभी रस (कच्चा) — 100 ml' },
      { en: 'Aloe vera gel — 1 tbsp', hi: 'एलोवेरा gel — 1 चम्मच' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Ginger — small piece', hi: 'अदरक — छोटा टुकड़ा' },
    ], 'Cabbage glutamine heals gut lining. Aloe vera reduces inflammation. Soothing for IBD.', 'पत्तागोभी का glutamine आँत भरता है। एलोवेरा inflammation कम। IBD में राहत।', 'IBD, Crohn\'s, ulcerative colitis'),
    therapeuticJuice('diverticulitis', 'Diverticulitis Detox', 'Diverticulitis सफाई', 55, [
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Aloe vera gel — 1 tbsp', hi: 'एलोवेरा gel — 1 चम्मच' },
      { en: 'Ginger — 1 inch', hi: 'अदरक — 1 इंच' },
      { en: 'Mint leaves — handful', hi: 'पुदीना — थोड़ा' },
      { en: 'Slippery elm bark powder — ½ tsp (optional)', hi: 'Slippery elm bark — ½ चम्मच (वैकल्पिक)' },
    ], 'Soothing for inflamed colon pouches. Therapeutic and gut-coating.', 'सूजी हुई आँत की pouches के लिए शांति। Therapeutic और आँत को coat करती है।', 'diverticulitis, IBS'),
    therapeuticJuice('piles_varicose', 'Piles & Varicose Veins Detox', 'बवासीर & Varicose Veins', 70, [
      { en: 'Beetroot — 1', hi: 'चुकंदर — 1' },
      { en: 'Spinach — 1 cup', hi: 'पालक — 1 कप' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
      { en: 'Horse chestnut extract — as directed (optional)', hi: 'Horse chestnut extract — निर्देशानुसार (वैकल्पिक)' },
    ], 'Beetroot strengthens vein walls. Iron + vitamin C support venous return. Reduces venous pressure.', 'Beetroot नसों की दीवार मज़बूत। Iron + vit C वापसी का प्रवाह सुधारते हैं। नसों का दबाव कम।', 'piles, varicose veins, hemorrhoids'),
    therapeuticJuice('constipation_cleanser', 'Constipation Cleanser', 'कब्ज सफाई', 70, [
      { en: 'Apple (with peel) — 1', hi: 'सेब (छिलके के साथ) — 1' },
      { en: 'Spinach — 1 cup', hi: 'पालक — 1 कप' },
      { en: 'Aloe vera gel — 1 tbsp', hi: 'एलोवेरा gel — 1 चम्मच' },
      { en: 'Flax seeds (soaked) — 1 tsp', hi: 'अलसी बीज (भीगे) — 1 चम्मच' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
    ], 'Soluble fiber + magnesium + aloe = natural laxative effect. Restores regular bowel movement.', 'Soluble fiber + magnesium + एलोवेरा = प्राकृतिक रेचक। नियमित पेट साफ।', 'chronic constipation, IBS-C'),
    therapeuticJuice('blood_builder', 'Blood Builder', 'खून बढ़ाने वाला', 110, [
      { en: 'Beetroot — 1', hi: 'चुकंदर — 1' },
      { en: 'Spinach — 2 cups', hi: 'पालक — 2 कप' },
      { en: 'Carrot — 1', hi: 'गाजर — 1' },
      { en: 'Apple — 1', hi: 'सेब — 1' },
      { en: 'Pomegranate seeds — ½ cup', hi: 'अनार दाने — ½ कप' },
      { en: 'Ginger — 1 inch', hi: 'अदरक — 1 इंच' },
    ], 'Iron + folate + B12 (from leafy greens) + vitamin C (for absorption). Builds hemoglobin.', 'Iron + folate + पत्तियों से B12 + vit C (absorb करने के लिए)। Hemoglobin बनाता है।', 'anemia, low hemoglobin, postpartum'),
    therapeuticJuice('allergy_cleanser', 'Allergy Cleanser', 'Allergy सफाई', 65, [
      { en: 'Stinging nettle leaves (or spinach) — 1 cup', hi: 'Nettle पत्ते (या पालक) — 1 कप' },
      { en: 'Ginger — 1 inch', hi: 'अदरक — 1 इंच' },
      { en: 'Turmeric (raw) — ½ inch', hi: 'कच्ची हल्दी — ½ इंच' },
      { en: 'Local raw honey — NOT USED (book restriction)', hi: 'कच्चा शहद — नहीं डालना (book के अनुसार)' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
    ], 'Natural antihistamine effect from quercetin and curcumin. Reduces seasonal allergy symptoms.', 'Quercetin और curcumin = प्राकृतिक antihistamine। मौसमी allergy कम।', 'seasonal allergies, hay fever'),
    therapeuticJuice('stomach_breath', 'Stomach Cleanser & Breath Refresher', 'पेट सफाई & ताज़ी सांस', 85, [
      { en: 'Mint leaves — large handful', hi: 'पुदीना — बड़ी मुट्ठी' },
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Fennel seeds (saunf) — ½ tsp', hi: 'सौंफ — ½ चम्मच' },
      { en: 'Coriander leaves — handful', hi: 'धनिया पत्ता — थोड़ा' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
    ], 'Mint + fennel = digestive carminative. Reduces bloating, freshens breath, eases acidity.', 'पुदीना + सौंफ = पाचन सहायक। पेट फूलना कम, सांस ताज़ा, acidity कम।', 'bloating, bad breath, acidity'),
    therapeuticJuice('acne_fighter', 'Acne Fighter', 'मुहाँसे सफाई', 70, [
      { en: 'Cucumber — 1', hi: 'खीरा — 1' },
      { en: 'Carrot — 1', hi: 'गाजर — 1' },
      { en: 'Spinach — 1 cup', hi: 'पालक — 1 कप' },
      { en: 'Lemon — 1', hi: 'नींबू — 1' },
      { en: 'Burdock root (or radish) — small piece', hi: 'मूली — छोटा टुकड़ा' },
    ], 'Liver detox + zinc + vitamin A = clearer skin. Beta-carotene for skin repair.', 'Liver सफाई + जिंक + vit A = साफ त्वचा। Skin repair के लिए beta-carotene।', 'acne, oily skin, hormonal breakouts'),
  ],
};

// Helper to keep therapeutic juice declarations terse
function therapeuticJuice(
  id: string,
  en: string,
  hi: string,
  cal: number,
  ing: { en: string; hi: string }[],
  benE: string,
  benH: string,
  bestFor: string
): Recipe {
  return {
    id,
    name: { en, hi },
    category: 'Therapeutic',
    calories: cal,
    prepTime: '5 min',
    serves: 1,
    ingredients: ing,
    method: {
      en: [
        'Wash all vegetables and herbs thoroughly.',
        'Juice or blend (with minimal water) all ingredients.',
        'Strain if blended.',
        'Drink fresh, on empty stomach for best effect.',
      ],
      hi: [
        'सब्ज़ियाँ और जड़ी-बूटियाँ अच्छे से धोएँ।',
        'सब को juice करें या blend करें (कम पानी के साथ)।',
        'Blend करा हो तो छान लें।',
        'खाली पेट ताज़ा पिएं — सबसे ज़्यादा फायदा।',
      ],
    },
    benefits: { en: benE, hi: benH },
    bestFor: bestFor.split(',').map((s) => s.trim()),
    suitableFor: ['pure_veg', 'lacto_veg', 'ovo_veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan'],
    sourceNote: 'Naturopathic — review by Dr. Srinivas',
  };
}

// ════════════════════════════════════════════════════════════════════════════
// 3-9. SHORTER CATEGORIES (filtered v11.2 — book aligned)
// ════════════════════════════════════════════════════════════════════════════

function simpleRecipe(
  id: string,
  category: string,
  en: string,
  hi: string,
  cal: number,
  ingsEn: string[],
  ingsHi: string[],
  benEn: string,
  benHi: string
): Recipe {
  return {
    id,
    name: { en, hi },
    category,
    calories: cal,
    prepTime: '5 min',
    serves: 1,
    ingredients: ingsEn.map((e, i) => ({ en: e, hi: ingsHi[i] || e })),
    method: {
      en: ['Wash all ingredients.', 'Blend or juice with minimal water.', 'Drink fresh.'],
      hi: ['सब अच्छे से धोएँ।', 'कम पानी के साथ blend या juice करें।', 'ताज़ा पिएं।'],
    },
    benefits: { en: benEn, hi: benHi },
    suitableFor: ['pure_veg', 'lacto_veg', 'ovo_veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan'],
  };
}

const ENERGY_BOOSTING: RecipeCategory = {
  id: 'energy_boosting',
  title: { en: 'Energy Boosting Juices', hi: 'ऊर्जा बढ़ाने वाले रस' },
  description: {
    en: 'Citrus and apple-based, low-glycemic. Pre-workout or mid-day slump.',
    hi: 'संतरा-सेब base, कम glycemic। Workout से पहले या दोपहर सुस्ती में।',
  },
  tint: 'tint-amber',
  recipes: [
    simpleRecipe('beet_apple_carrot', 'Energy', 'Beetroot, Apple & Carrot Juice', 'चुकंदर, सेब, गाजर रस', 100,
      ['Beetroot — 1 small', 'Apple (green) — 1', 'Carrot — 1', 'Ginger — small piece'],
      ['चुकंदर — 1 छोटा', 'सेब (हरा) — 1', 'गाजर — 1', 'अदरक — थोड़ा'],
      'Sustained energy from beta-carotene. Beetroot supports stamina.',
      'Beta-carotene से लंबी ऊर्जा। Beetroot stamina के लिए।'),
    simpleRecipe('orange_ginger_turmeric', 'Energy', 'Orange, Ginger & Turmeric Shot', 'संतरा, अदरक, हल्दी shot', 50,
      ['Orange — 1', 'Ginger — 1 inch', 'Turmeric (raw) — ½ inch', 'Black pepper — pinch'],
      ['संतरा — 1', 'अदरक — 1 इंच', 'कच्ची हल्दी — ½ इंच', 'काली मिर्च — चुटकी'],
      'Vitamin C burst + therapeutic. Quick morning lift.',
      'Vit C धमाका + therapeutic। तुरंत सुबह ताज़गी।'),
    simpleRecipe('spinach_apple_lemon', 'Energy', 'Spinach, Green Apple & Lemon Juice', 'पालक, हरा सेब, नींबू', 80,
      ['Spinach — 2 cups', 'Green apple — 1', 'Lemon — 1', 'Ginger — small piece'],
      ['पालक — 2 कप', 'हरा सेब — 1', 'नींबू — 1', 'अदरक — थोड़ा'],
      'Iron + chlorophyll + vitamin C. Reduces fatigue.',
      'Iron + chlorophyll + vit C। थकान कम।'),
    simpleRecipe('pomegranate_chia', 'Energy', 'Pomegranate & Chia Seed Energizer', 'अनार + Chia ऊर्जा', 130,
      ['Pomegranate seeds — 1 cup', 'Chia seeds (soaked) — 1 tbsp', 'Lemon — ½'],
      ['अनार दाने — 1 कप', 'Chia बीज (भीगे) — 1 चम्मच', 'नींबू — ½'],
      'Pomegranate polyphenols + chia seeds + protein.',
      'अनार के polyphenols + chia seeds + protein।'),
  ],
};

const SKIN_GLOW: RecipeCategory = {
  id: 'skin_glow',
  title: { en: 'Skin Glow Juices', hi: 'त्वचा निखार रस' },
  description: { en: 'Vegetable + amla based for radiant skin.', hi: 'सब्ज़ी + आँवला त्वचा के निखार के लिए।' },
  tint: 'tint-rose',
  recipes: [
    simpleRecipe('cucumber_aloe', 'Skin', 'Carrot, Cucumber & Aloe Vera Juice', 'गाजर, खीरा, एलोवेरा', 70,
      ['Carrot — 1', 'Cucumber — 1', 'Aloe vera gel — 1 tbsp', 'Lemon — 1'],
      ['गाजर — 1', 'खीरा — 1', 'एलोवेरा gel — 1 चम्मच', 'नींबू — 1'],
      'Hydration + beta-carotene + aloe healing.',
      'Hydration + beta-carotene + एलोवेरा से healing।'),
    simpleRecipe('tomato_celery', 'Skin', 'Tomato & Celery Radiance Juice', 'टमाटर, Celery निखार रस', 50,
      ['Tomato — 2', 'Celery — 2 stalks', 'Cucumber — 1', 'Lemon — 1'],
      ['टमाटर — 2', 'Celery — 2 डंठल', 'खीरा — 1', 'नींबू — 1'],
      'Lycopene protects skin. Hydrating, low calorie.',
      'Lycopene त्वचा बचाता है। Hydration, कम calorie।'),
    simpleRecipe('papaya_lemon', 'Skin', 'Papaya & Lemon Skin Brightener', 'पपीता, नींबू निखार', 90,
      ['Papaya (ripe) — 1 cup', 'Lemon — 1', 'Mint — handful'],
      ['पका पपीता — 1 कप', 'नींबू — 1', 'पुदीना — थोड़ा'],
      'Papain enzyme + vitamin C. Cell turnover.',
      'Papain enzyme + vit C। नई skin cells।'),
    simpleRecipe('amla_ginger', 'Skin', 'Amla & Ginger Glow Juice', 'आँवला + अदरक निखार', 40,
      ['Amla — 2 (deseeded)', 'Ginger — 1 inch', 'Cucumber — 1', 'Mint — handful'],
      ['आँवला — 2 (बीज निकले)', 'अदरक — 1 इंच', 'खीरा — 1', 'पुदीना — थोड़ा'],
      'Highest natural vitamin C. Collagen support.',
      'सबसे ज़्यादा प्राकृतिक vit C। Collagen बनाता है।'),
  ],
};

const IMMUNITY: RecipeCategory = {
  id: 'immunity',
  title: { en: 'Immunity Booster Juices', hi: 'रोग-प्रतिरोधक रस' },
  description: { en: 'Citrus + amla + herbs. No honey (book restriction).', hi: 'खट्टे फल + आँवला + जड़ी-बूटी। शहद नहीं (book restriction)।' },
  tint: 'tint-sky',
  recipes: [
    simpleRecipe('orange_grapefruit_ginger', 'Immunity', 'Orange, Grapefruit & Ginger Juice', 'संतरा, ग्रेपफ्रूट, अदरक', 90,
      ['Orange — 1', 'Grapefruit — ½', 'Ginger — 1 inch', 'Lemon — ½'],
      ['संतरा — 1', 'ग्रेपफ्रूट — ½', 'अदरक — 1 इंच', 'नींबू — ½'],
      'Triple vitamin C. Ginger anti-microbial.',
      'तीन गुना vit C। अदरक रोगाणुरोधी।'),
    simpleRecipe('amla_tulsi', 'Immunity', 'Amla, Tulsi & Date Paste Shot', 'आँवला, तुलसी, खजूर paste shot', 35,
      ['Amla — 2 (deseeded)', 'Tulsi leaves — 8–10', 'Date paste — ½ tsp (replaces honey)', 'Lemon — ½', 'Ginger — small piece'],
      ['आँवला — 2 (बीज निकले)', 'तुलसी पत्ते — 8–10', 'खजूर paste — ½ चम्मच (शहद की जगह)', 'नींबू — ½', 'अदरक — थोड़ा'],
      'Most vitamin C dense shot. Tulsi adaptogen. Honey replaced with date paste.',
      'सबसे ज़्यादा vit C। तुलसी adaptogen। शहद की जगह खजूर।'),
    simpleRecipe('pineapple_turmeric_pepper', 'Immunity', 'Pineapple, Turmeric & Black Pepper Juice', 'अनानास, हल्दी, काली मिर्च', 100,
      ['Pineapple — ½ cup', 'Turmeric (raw) — ½ inch', 'Black pepper — pinch', 'Ginger — small piece', 'Lemon — ½'],
      ['अनानास — ½ कप', 'कच्ची हल्दी — ½ इंच', 'काली मिर्च — चुटकी', 'अदरक — थोड़ा', 'नींबू — ½'],
      'Bromelain enzyme + curcumin (10x absorption with pepper). Therapeutic.',
      'Bromelain enzyme + curcumin (मिर्च से 10x absorb)। Therapeutic।'),
    simpleRecipe('kale_spinach_lemon', 'Immunity', 'Kale, Spinach & Lemon Defender', 'Kale, पालक, नींबू रक्षक', 60,
      ['Kale — 1 cup', 'Spinach — 1 cup', 'Lemon — 1', 'Cucumber — 1'],
      ['Kale — 1 कप', 'पालक — 1 कप', 'नींबू — 1', 'खीरा — 1'],
      'Dark greens + vitamin C. Antioxidant defense.',
      'गहरी पत्तियाँ + vit C। Antioxidant बचाव।'),
  ],
};

const WEIGHT_MGMT: RecipeCategory = {
  id: 'weight_management',
  title: { en: 'Weight Management Juices', hi: 'वज़न नियंत्रण रस' },
  description: { en: 'Vegetable-based, very low calorie. Supports fat metabolism.', hi: 'सब्ज़ी base, बहुत कम calorie। वसा metabolism में मदद।' },
  tint: 'tint-emerald',
  recipes: [
    simpleRecipe('lauki_mint', 'Weight', 'Bottle Gourd (Lauki) & Mint Juice', 'लौकी + पुदीना रस', 30,
      ['Lauki (peeled) — 1 cup', 'Mint — handful', 'Cumin (jeera) — pinch', 'Lemon — 1'],
      ['लौकी (छिली) — 1 कप', 'पुदीना — थोड़ा', 'जीरा — चुटकी', 'नींबू — 1'],
      'Very low calorie. Diuretic. Cooling.',
      'बहुत कम calorie। Diuretic। ठंडक।'),
    simpleRecipe('celery_cucumber', 'Weight', 'Celery & Cucumber Lean Green Juice', 'Celery + खीरा हरा रस', 35,
      ['Celery — 3 stalks', 'Cucumber — 1', 'Spinach — 1 cup', 'Lemon — 1', 'Ginger — small piece'],
      ['Celery — 3 डंठल', 'खीरा — 1', 'पालक — 1 कप', 'नींबू — 1', 'अदरक — थोड़ा'],
      'Negligible calories. Hydrating. Mineral rich.',
      'लगभग 0 calorie। Hydration। खनिज।'),
    simpleRecipe('grapefruit_rosemary', 'Weight', 'Grapefruit & Rosemary Metabolism Booster', 'ग्रेपफ्रूट + Rosemary', 75,
      ['Grapefruit — 1', 'Rosemary — 1 sprig', 'Cucumber — 1', 'Lemon — ½'],
      ['ग्रेपफ्रूट — 1', 'Rosemary — 1 टहनी', 'खीरा — 1', 'नींबू — ½'],
      'Naringin in grapefruit boosts fat oxidation. Rosemary aids digestion.',
      'ग्रेपफ्रूट का naringin वसा जलाने में मदद। Rosemary पाचन।'),
    simpleRecipe('cabbage_apple', 'Weight', 'Cabbage & Apple Fat Burner Juice', 'पत्तागोभी + सेब', 65,
      ['Cabbage — 1 cup (chopped)', 'Apple (green) — 1', 'Ginger — 1 inch', 'Lemon — 1'],
      ['पत्तागोभी — 1 कप (कटी)', 'हरा सेब — 1', 'अदरक — 1 इंच', 'नींबू — 1'],
      'Sulforaphane supports liver detox. High fiber, low calorie.',
      'Sulforaphane liver detox। Fiber ज़्यादा, calorie कम।'),
  ],
};

const DETOX_WATERS: RecipeCategory = {
  id: 'detox_waters',
  title: { en: 'Detox Waters', hi: 'Detox Water' },
  description: { en: 'Infused waters — 8–12 hour cold infusion. Hydration with subtle benefit.', hi: 'पानी में जड़ी-बूटी 8–12 घंटे। Hydration के साथ हल्का फायदा।' },
  tint: 'tint-sky',
  recipes: [
    simpleRecipe('lemon_cucumber_mint', 'Detox', 'Lemon, Cucumber & Mint', 'नींबू, खीरा, पुदीना', 8,
      ['Lemon slices — ½ lemon', 'Cucumber slices — ½', 'Mint — handful', 'Water — 1 liter'],
      ['नींबू slices — ½ नींबू', 'खीरा slices — ½', 'पुदीना — थोड़ा', 'पानी — 1 लीटर'],
      'Classic. Alkalizing. Hydration.',
      'Classic। Alkaline। Hydration।'),
    simpleRecipe('strawberry_basil', 'Detox', 'Strawberry & Basil Infusion', 'स्ट्रॉबेरी + तुलसी', 12,
      ['Strawberries — 4–5, halved', 'Basil/tulsi leaves — handful', 'Water — 1 liter'],
      ['स्ट्रॉबेरी — 4–5, आधी', 'तुलसी पत्ते — थोड़े', 'पानी — 1 लीटर'],
      'Antioxidants. Tulsi adaptogen.',
      'Antioxidants। तुलसी adaptogen।'),
    simpleRecipe('ginger_turmeric_elixir', 'Detox', 'Ginger & Turmeric Elixir', 'अदरक + हल्दी अमृत', 15,
      ['Ginger — 1 inch (sliced)', 'Turmeric — ½ inch (sliced)', 'Lemon — ½', 'Black pepper — pinch', 'Warm water — 1 liter'],
      ['अदरक — 1 इंच slices', 'हल्दी — ½ इंच slices', 'नींबू — ½', 'काली मिर्च — चुटकी', 'गुनगुना पानी — 1 लीटर'],
      'Therapeutic. Drink warm.',
      'Therapeutic। गुनगुना पिएं।'),
    simpleRecipe('grapefruit_rosemary_water', 'Detox', 'Grapefruit & Rosemary Splash', 'ग्रेपफ्रूट + Rosemary', 18,
      ['Grapefruit slices — ½', 'Rosemary — 1 sprig', 'Water — 1 liter'],
      ['ग्रेपफ्रूट slices — ½', 'Rosemary — 1 टहनी', 'पानी — 1 लीटर'],
      'Light citrus + herbal aroma.',
      'हल्का citrus + herbal सुगंध।'),
    simpleRecipe('orange_lemon_ginger', 'Detox', 'Orange, Lemon & Ginger Infusion', 'संतरा, नींबू, अदरक', 14,
      ['Orange slices — ¼', 'Lemon slices — ¼', 'Ginger — 1 inch', 'Water — 1 liter'],
      ['संतरा slices — ¼', 'नींबू slices — ¼', 'अदरक — 1 इंच', 'पानी — 1 लीटर'],
      'Vitamin C + ginger digestive.',
      'Vit C + अदरक पाचन।'),
    simpleRecipe('raspberry_mint', 'Detox', 'Raspberry & Mint Water', 'रास्पबेरी + पुदीना', 10,
      ['Raspberries — 6–8', 'Mint — handful', 'Water — 1 liter'],
      ['रास्पबेरी — 6–8', 'पुदीना — थोड़ा', 'पानी — 1 लीटर'],
      'Berry antioxidants.',
      'Berry के antioxidants।'),
    simpleRecipe('apple_cinnamon', 'Detox', 'Apple Cinnamon Detox Water', 'सेब + दालचीनी', 16,
      ['Apple slices — ½ apple', 'Cinnamon stick — 1', 'Water — 1 liter'],
      ['सेब slices — ½', 'दालचीनी — 1 stick', 'पानी — 1 लीटर'],
      'Cinnamon supports blood sugar.',
      'दालचीनी sugar नियंत्रण।'),
    simpleRecipe('kiwi_lime', 'Detox', 'Kiwi & Lime Splash', 'किवी + नींबू', 18,
      ['Kiwi slices — 1', 'Lime slices — ½', 'Mint — handful', 'Water — 1 liter'],
      ['किवी slices — 1', 'नींबू slices — ½', 'पुदीना — थोड़ा', 'पानी — 1 लीटर'],
      'Kiwi vitamin C powerhouse.',
      'किवी vit C भरपूर।'),
  ],
};

const VEGETABLE_JUICES: RecipeCategory = {
  id: 'vegetable_juices',
  title: { en: 'Daily Vegetable Juices', hi: 'रोज़ की सब्ज़ी रस' },
  description: { en: 'Citrus + vegetable base. Daily wellness drinks.', hi: 'खट्टे फल + सब्ज़ी base। रोज़ की सेहत।' },
  tint: 'tint-mint',
  recipes: [
    simpleRecipe('classic_green', 'Daily', 'Classic Green Juice', 'Classic हरा रस', 80,
      ['Celery — 2 stalks', 'Green apple — 1', 'Cucumber — 1', 'Lemon — 1', 'Ginger — small'],
      ['Celery — 2 डंठल', 'हरा सेब — 1', 'खीरा — 1', 'नींबू — 1', 'अदरक — थोड़ा'],
      'Daily green. Mineral-rich, alkalizing.',
      'रोज़ का हरा। खनिज, alkaline।'),
    simpleRecipe('carrot_apple_ginger', 'Daily', 'Carrot, Apple & Ginger Zinger', 'गाजर, सेब, अदरक', 100,
      ['Carrot — 2', 'Apple — 1', 'Ginger — 1 inch', 'Lemon — ½'],
      ['गाजर — 2', 'सेब — 1', 'अदरक — 1 इंच', 'नींबू — ½'],
      'Beta-carotene + spice. Eye and skin support.',
      'Beta-carotene + मसाला। आँख और त्वचा।'),
    simpleRecipe('beet_carrot_lemon', 'Daily', 'Beet, Carrot & Lemon Earth Juice', 'चुकंदर, गाजर, नींबू', 95,
      ['Beetroot — 1 small', 'Carrot — 1', 'Lemon — 1', 'Ginger — small'],
      ['चुकंदर — 1 छोटा', 'गाजर — 1', 'नींबू — 1', 'अदरक — थोड़ा'],
      'Liver-loving. Iron + nitrates.',
      'Liver के लिए। Iron + nitrates।'),
    simpleRecipe('cucumber_kale', 'Daily', 'Cucumber & Kale Paradise Juice', 'खीरा + Kale रस', 60,
      ['Cucumber — 1', 'Kale — 2 cups', 'Apple (green) — 1', 'Lemon — 1'],
      ['खीरा — 1', 'Kale — 2 कप', 'हरा सेब — 1', 'नींबू — 1'],
      'Most nutrient-dense green. Daily detox.',
      'सबसे पौष्टिक हरा। रोज़ की detox।'),
    simpleRecipe('pineapple_mint_ginger', 'Daily', 'Pineapple, Mint & Ginger Cooler', 'अनानास, पुदीना, अदरक', 90,
      ['Pineapple — ½ cup', 'Mint — handful', 'Ginger — 1 inch', 'Cucumber — 1'],
      ['अनानास — ½ कप', 'पुदीना — थोड़ा', 'अदरक — 1 इंच', 'खीरा — 1'],
      'Bromelain + cooling herbs.',
      'Bromelain + ठंडी herbs।'),
    simpleRecipe('watermelon_basil', 'Daily', 'Watermelon & Basil Refresher', 'तरबूज + तुलसी', 75,
      ['Watermelon — 1 cup', 'Basil/tulsi — handful', 'Lemon — ½'],
      ['तरबूज — 1 कप', 'तुलसी — थोड़ी', 'नींबू — ½'],
      'Hydration. Natural sweetness only.',
      'Hydration। प्राकृतिक मिठास।'),
    simpleRecipe('pomegranate_blueberry', 'Daily', 'Pomegranate & Blueberry Antioxidant Blast', 'अनार + Blueberry', 110,
      ['Pomegranate seeds — ½ cup', 'Blueberries — ¼ cup', 'Lemon — ½'],
      ['अनार दाने — ½ कप', 'Blueberries — ¼ कप', 'नींबू — ½'],
      'Highest antioxidant content drink.',
      'सबसे ज़्यादा antioxidants वाला drink।'),
    simpleRecipe('orange_turmeric', 'Daily', 'Orange & Turmeric Sunshine Juice', 'संतरा + हल्दी', 80,
      ['Orange — 2', 'Turmeric (raw) — ½ inch', 'Black pepper — pinch'],
      ['संतरा — 2', 'कच्ची हल्दी — ½ इंच', 'काली मिर्च — चुटकी'],
      'Vitamin C + curcumin combo.',
      'Vit C + curcumin जोड़ी।'),
  ],
};

const TEAS_TONICS: RecipeCategory = {
  id: 'teas_tonics',
  title: { en: 'Teas & Tonics', hi: 'चाय और Tonics' },
  description: { en: 'Herbal infusions for all dieters. No caffeine spikes.', hi: 'जड़ी-बूटी की चाय — सभी dieters के लिए। Caffeine नहीं।' },
  tint: 'tint-amber',
  recipes: [
    simpleRecipe('lemon_ginger_tea', 'Tea', 'Lemon & Ginger Detox Tea', 'नींबू + अदरक चाय', 5,
      ['Ginger — 1 inch (sliced)', 'Lemon — 1', 'Hot water — 1 cup'],
      ['अदरक — 1 इंच slices', 'नींबू — 1', 'गर्म पानी — 1 कप'],
      'Daily warm starter.',
      'रोज़ की गुनगुनी शुरुआत।'),
    simpleRecipe('dandelion_tea', 'Tea', 'Dandelion Root Tea', 'Dandelion जड़ चाय', 0,
      ['Dandelion root — 1 tsp', 'Hot water — 1 cup'],
      ['Dandelion जड़ — 1 चम्मच', 'गर्म पानी — 1 कप'],
      'Liver detox classic.',
      'Liver detox classic।'),
    simpleRecipe('green_tea_mint', 'Tea', 'Green Tea with Mint', 'हरी चाय + पुदीना', 2,
      ['Green tea bag — 1', 'Mint leaves — 5–6', 'Hot water — 1 cup'],
      ['हरी चाय — 1 बैग', 'पुदीना — 5–6 पत्ते', 'गर्म पानी — 1 कप'],
      'EGCG antioxidant + mint freshness.',
      'EGCG antioxidant + पुदीना ताज़गी।'),
    simpleRecipe('turmeric_pepper_tonic', 'Tea', 'Turmeric & Black Pepper Tonic', 'हल्दी + काली मिर्च', 12,
      ['Turmeric (raw or powder) — ½ tsp', 'Black pepper — pinch', 'Coconut milk — 100 ml', 'Hot water — 100 ml'],
      ['हल्दी — ½ चम्मच', 'काली मिर्च — चुटकी', 'नारियल दूध — 100 ml', 'गर्म पानी — 100 ml'],
      'Golden milk style. Therapeutic before bed.',
      'Golden milk। सोने से पहले therapeutic।'),
  ],
};

const HEALTHY_SMOOTHIES: RecipeCategory = {
  id: 'smoothies',
  title: { en: 'Healthy Smoothies', hi: 'सेहतमंद Smoothies' },
  description: { en: 'Low-fructose smoothies only. Mango/banana smoothies removed (book restriction).', hi: 'कम fructose smoothies। आम/केले की smoothies हटाई गईं (book के अनुसार)।' },
  tint: 'tint-lavender',
  recipes: [
    simpleRecipe('green_goddess', 'Smoothie', 'Green Goddess (Spinach, Kale, Avocado)', 'Green Goddess', 220,
      ['Spinach — 1 cup', 'Kale — 1 cup', 'Avocado — ½', 'Cucumber — 1', 'Lemon — 1', 'Coconut water — 100 ml'],
      ['पालक — 1 कप', 'Kale — 1 कप', 'Avocado — ½', 'खीरा — 1', 'नींबू — 1', 'नारियल पानी — 100 ml'],
      'Healthy fats + greens. Filling, low sugar.',
      'अच्छी वसा + हरी सब्ज़ी। पेट भरता है, कम sugar।'),
    simpleRecipe('berry_blast', 'Smoothie', 'Berry Blast (Mixed Berries, Almond Milk)', 'Berry Blast', 160,
      ['Mixed berries (blueberry, raspberry, strawberry) — 1 cup', 'Almond milk (unsweetened) — 200 ml', 'Chia seeds — 1 tsp'],
      ['Mixed berries — 1 कप', 'बादाम दूध (बिना चीनी) — 200 ml', 'Chia बीज — 1 चम्मच'],
      'Lowest-glycemic fruit smoothie. Antioxidant rich.',
      'सबसे कम glycemic फल smoothie। Antioxidants।'),
    simpleRecipe('cardamom_almond', 'Smoothie', 'Ayurvedic Cardamom & Almond Smoothie', 'इलायची-बादाम smoothie', 200,
      ['Almonds (soaked, peeled) — 8–10', 'Cardamom — 2 pods', 'A2 cow milk — 200 ml', 'Date paste — ½ tsp (optional)'],
      ['बादाम (भीगे, छिले) — 8–10', 'इलायची — 2', 'A2 गाय का दूध — 200 ml', 'खजूर paste — ½ चम्मच (वैकल्पिक)'],
      'Vata-pacifying. Sustaining energy.',
      'Vata शांत करता है। लंबी ऊर्जा।'),
  ],
};

// ════════════════════════════════════════════════════════════════════════════
// EXPORT — All categories
// ════════════════════════════════════════════════════════════════════════════
export const ALL_RECIPE_CATEGORIES: RecipeCategory[] = [
  BOOK_SIGNATURES,
  THERAPEUTIC_JUICES,
  ENERGY_BOOSTING,
  SKIN_GLOW,
  IMMUNITY,
  WEIGHT_MGMT,
  DETOX_WATERS,
  VEGETABLE_JUICES,
  TEAS_TONICS,
  HEALTHY_SMOOTHIES,
];

export function getAllRecipes(): Recipe[] {
  return ALL_RECIPE_CATEGORIES.flatMap((c) => c.recipes);
}

export function getRecipesForDiet(dietType: DietTag): Recipe[] {
  return getAllRecipes().filter((r) => r.suitableFor.includes(dietType));
}

export function findRecipe(id: string): Recipe | undefined {
  return getAllRecipes().find((r) => r.id === id);
}
