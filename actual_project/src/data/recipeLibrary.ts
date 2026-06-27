// ─────────────────────────────────────────────────────────────────────────────
// recipeLibrary.ts — Master traditional recipe library for Zoro NutriDiet.
//
// Every recipe here passes through Dr. Srinivas's core rules:
//   - Morning + Dinner: ZERO grain
//   - Lunch: max 20% grain (millets only)
//   - NO peanut / sprout / soy / banned root veg / GMO / processed / preserved
//   - Substitutions provided in brackets for ingredient availability
//
// FORMAT VALIDATION PHASE — 6 sample recipes spanning slots + cuisines.
// Get Dr. Srinivas's approval on format, then scale to 180 total recipes.
//
// Categories:
//   - SOUTH INDIAN     · Breakfast (zero-grain) + Lunch (20% millet)
//   - MAHARASHTRIAN    · Dinner (zero-grain)
//   - BENGALI          · Lunch (20% millet)
//   - MEDITERRANEAN    · Breakfast (zero-grain)
//   - AYURVEDIC        · Dinner (zero-grain)
// ─────────────────────────────────────────────────────────────────────────────

import { validateRecipeIngredients, MealSlot } from './foodRules';
import { CuisineId } from './cuisines';

export type Phase = 'clean' | 'heal' | 'maintain' | 'all';
export type DietType = 'veg' | 'vegan' | 'eggetarian' | 'pescatarian' | 'non_veg';
/** @deprecated 2026-05-16 — religion field removed from patient profile per Sir's directive. Beef + pork simply absent from DB. Kept on existing recipes for backward-compat only; new code should ignore. */
export type ReligiousFilter = 'hindu' | 'muslim' | 'sikh' | 'jain' | 'christian' | 'all';

/**
 * Liquid sub-category — for the Unified Liquids Library (Sir 2026-05-16).
 * Sub-types of MealSlot 'juice' (existing) but more granular.
 */
export type LiquidCategory =
  | 'morning_detox'      // 5:30 AM — Ash gourd, RO+minerals, warm water+lemon
  | 'liquid_phase'       // 8 AM - 1 PM — lemon-salt, buttermilk, mosambi, coconut, etc.
  | 'antioxidant_juice'  // 4-5 PM — pomegranate+amla, beetroot+amla, etc.
  | 'antioxidant_soup'   // 4-5 PM — lauki+tulsi soup, drumstick soup
  | 'green_kashay'       // 5 PM — tulsi+mint+curry leaves base + variants
  | 'cleansing';         // Day 25/32/50/60/75 — supervised liver/kidney protocols

/**
 * Recipe component type — for component-based lunch/dinner library (Sir 2026-05-16).
 * Components combine to form complete plates following 30-30-30-10 rule.
 */
export type ComponentType =
  | 'salad'           // raw, 30% of lunch/dinner plate
  | 'cooked_veg'      // 30% of plate
  | 'protein'         // centerpiece (~100-150g)
  | 'grain'           // 30% lunch only, non-diabetic only — millet/ragi/jowar/oats
  | 'fat'             // 10% — ghee/butter/coconut oil (usually automatic)
  | 'vit_c_fruit'     // 30% dinner only — replaces grain slot
  | 'complete_plate'  // pre-composed plate (Sir's curated + book sample plates)
  | 'liquid';         // any liquid (see LiquidCategory)

export interface RecipeIngredient {
  /** Canonical food ID from foodRules.ts ALLOWED_FOODS. */
  id: string;
  amount: { en: string; hi: string };
  /** Bracket alternatives if primary unavailable (e.g., microgreens → mushroom). */
  substitutes?: string[];
}

export interface LibraryRecipe {
  id: string;
  cuisine: CuisineId;
  slot: MealSlot;
  phase: Phase[];                  // which 90-day phases this recipe suits
  name: { en: string; hi: string };
  description: { en: string; hi: string };

  proteinSource: string;           // for rotation tracking (e.g., 'paneer_homemade', 'chicken_country')
  proteinCategory: 'veg' | 'non_veg' | 'egg';  // for non-veg rotation rule

  grainPortion?: { type: 'millet'; variety: string; pctOfPlate: 20 };  // ONLY for lunch

  ingredients: RecipeIngredient[];

  cookingMethod: string;
  spiceProfile: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;

  steps: { en: string[]; hi: string[] };

  benefits: { en: string; hi: string };
  bookEvidence?: string;

  // Clinical safety flags — set true only after manual review
  diabetes_safe: boolean;
  ckd_safe: boolean;
  uric_acid_safe: boolean;
  ibs_safe: boolean;
  glycemic_index: 'low' | 'medium' | 'high';

  dietTypes: DietType[];
  /**
   * @deprecated 2026-05-16 — religion filter removed per Sir.
   * Patch R13 (2026-05-24): made OPTIONAL so new recipes don't need to declare it.
   * Existing 14 recipes still declare it for backward-compat; can be deleted later.
   */
  religiousFilters?: ReligiousFilter[];

  seasonality?: ('winter' | 'summer' | 'monsoon' | 'spring' | 'autumn' | 'all')[];

  // ─── Extensions (added 2026-05-16) ────────────────────────────────────────
  /** Book-aligned macronutrient data — used for accurate display in RecipeDetailModal. */
  macros?: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };

  /** Component role in the 30-30-30-10 plate system (optional — only for new recipes). */
  componentType?: ComponentType;
  /** Liquid sub-category — only when slot === 'juice' or componentType === 'liquid'. */
  liquidCategory?: LiquidCategory;
  /** Cleansing liquids only — supervised, requires Sir's prescription. */
  supervised?: boolean;
  /** Cleansing liquids — which protocol day this activates (25/32/50/60/75). */
  cleanseDay?: number;
  /** Sir's curated pick — gets ⭐ badge in UI. */
  sirPick?: boolean;
  /** Difficulty for the cook. */
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  /** Best time-of-day for liquid recipes ('morning', 'forenoon', etc.). */
  bestTimeOfDay?: 'morning' | 'forenoon' | 'afternoon' | 'evening' | 'any';
  /** Telugu name + steps (added 2026-05-16). */
  nameTe?: string;
  stepsTe?: string[];
  benefitsTe?: string;
  /** Hypothyroidism: high-goitrogen recipes (excess raw cruciferous etc.). */
  goitrogenHigh?: boolean;
  /** Family-size scalable? */
  familyScalable?: boolean;

  // ─── Deep-audit fix 2026-05-24 (Sprint 1 Priority 2 scoring signals) ─────
  // These fields previously didn't exist on the interface; dietPlanScorer.ts
  // used `(recipe as any).<field>` causing silent dead-signals. Now optional
  // and typed — the scorer can use them without casts.
  /** Book-aligned (passes Sir's Heal-From-The-Root protocol rules). Default false. */
  bookAligned?: boolean;
  /**
   * Safe for post-MI/cardiac patients.
   *
   * Sir's locked rule (2026-05-24, single-axis):
   * cardiac_friendly = LOW CARB (same axis as bookAligned). Excess carbs →
   * liver de novo lipogenesis → cholesterol → arterial deposition.
   *
   * Saturated fat, eggs (with yolk), ghee, coconut oil, paneer, A2 milk —
   * all FINE per book (Siri-Tarino 2010, Rong 2013, Berger 2015, Schwarz
   * 2015, Rinella 2023, Kearns 2016). Do NOT use mainstream "Mediterranean
   * / omega-3 / anti-inflammatory / low-saturated-fat" framing here — those
   * are mainstream defaults the book explicitly rejects.
   *
   * Real cardiac_friendly:false reasons under this rule: excess carb portion,
   * contains organ meat (hyperuricemia overlap), excess salt — NEVER
   * "saturated fat content".
   */
  cardiac_friendly?: boolean;
  /**
   * Patch R18 (2026-05-25) — Round 11 audit finding 7.2:
   * Optional PCOS-specific flag for recipes that are particularly suited to
   * insulin-resistance PCOS pathway (low GL, gut-supportive, hormone-balancing
   * cofactor density). Distinct from `diabetes_safe` because not every
   * diabetes-safe recipe is optimal for PCOS hormonal pattern.
   *
   * When true: dietPlanScorer adds +40 (vs +30 fallback from diabetes_safe).
   * When undefined/false: PCOS falls back to diabetes_safe (+30) — current behavior.
   */
  pcos_friendly?: boolean;
  /**
   * Patch R26 (2026-05-25) — Round 16 finding (Fix 1): Hypertension filter.
   * Codebuff caught `hypertension` was DEAD CODE in passesMedicalConditions.
   * Tag is TRUE by default for the protocol (whole-food, naturally low-sodium,
   * no processed food). Mark FALSE only for recipes high in:
   *   - added rock salt beyond pinch, processed cheese/feta in large portions,
   *     pickled items, or sodium-dense ingredient combos.
   * Whole-food paneer/eggs/fish/chicken at recipe portions = hypertension-safe.
   */
  hypertension_safe?: boolean;
  /** Generic tag bag (e.g., 'contains_root_veg' for Jain exclusion, 'detox', 'liquid'). */
  tags?: string[];
}


// ═══════════════════════════════════════════════════════════════════════════
// SAMPLE RECIPES — Format validation batch (6 recipes)
// After Dr. Srinivas approves this format, scale to 180 recipes.
// ═══════════════════════════════════════════════════════════════════════════

export const RECIPE_LIBRARY: LibraryRecipe[] = [

  // ───────────────────────────────────────────────────────────────────────
  // 1 · SOUTH INDIAN · BREAKFAST · ZERO GRAIN
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'si_breakfast_egg_podimas_curry_leaves',
    cuisine: 'south_indian',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Egg Podimas with Curry Leaves & Coconut',
      hi: 'अंडा पोडिमास — करी पत्ता और नारियल के साथ',
    },
    description: {
      en: 'Tamil-Nadu style spiced scrambled eggs with mustard seeds, curry leaves, fresh coconut. Zero grain, high protein, traditional whole-food breakfast.',
      hi: 'तमिलनाडु शैली की मसालेदार अंडे की भुर्जी — राई, करी पत्ता और ताज़ा नारियल के साथ. Zero grain, उच्च प्रोटीन, परंपरागत whole-food नाश्ता.',
    },
    proteinSource: 'eggs',
    proteinCategory: 'egg',
    ingredients: [
      { id: 'eggs', amount: { en: '3 large', hi: '3 बड़े' } },
      { id: 'curry_leaves', amount: { en: '15 leaves', hi: '15 पत्ते' } },
      { id: 'mustard_seed', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'green_chili', amount: { en: '1, chopped', hi: '1, बारीक कटी' } },
      { id: 'onion', amount: { en: '1 small, finely chopped', hi: '1 छोटा, बारीक कटा' } },
      { id: 'coriander', amount: { en: '2 tbsp chopped', hi: '2 चम्मच कटा' } },
      { id: 'cold_pressed_coconut_oil', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      // Note: NO coconut listed in foodRules — handled via ingredients prose
    ],
    cookingMethod: 'temper_then_scramble',
    macros: { calories: 330, proteinG: 18, carbsG: 6, fatG: 25 },
    spiceProfile: 'south_indian_tempering',
    prepMinutes: 5,
    cookMinutes: 7,
    servings: 1,
    steps: {
      en: [
        'Heat coconut oil in a kadhai. Add mustard seeds; let them splutter.',
        'Add curry leaves and green chili. Sauté 10 seconds until aromatic.',
        'Add chopped onion. Sauté until soft and translucent (2 min).',
        'Add turmeric and rock salt. Stir once.',
        'Crack eggs directly into the pan. Scramble gently with a wooden spatula until just set (do not overcook).',
        'Garnish with coriander and 1 tbsp fresh grated coconut. Serve hot.',
      ],
      hi: [
        'कढ़ाई में coconut oil गरम करें. राई डालें, चटकने दें.',
        'करी पत्ता और हरी मिर्च डालें, 10 सेकंड भूनें.',
        'कटा प्याज़ डालें, soft और transparent होने तक भूनें (2 मिनट).',
        'हल्दी और सेंधा नमक डालें. एक बार चलाएँ.',
        'अंडे सीधे कड़ाही में फोड़ें. लकड़ी की कलछी से धीरे scramble करें, बस set होने तक (overcook ना करें).',
        'धनिया और 1 चम्मच ताज़ा नारियल से garnish करके गरमागरम परोसें.',
      ],
    },
    benefits: {
      en: 'Complete protein (eggs) + medium-chain fats (coconut oil) + curry leaves are iron-rich and aid digestion. Zero-grain breakfast keeps blood sugar flat.',
      hi: 'पूर्ण प्रोटीन (अंडे) + medium-chain वसा (coconut oil) + करी पत्ता आयरन-rich और पाचन में सहायक. Zero-grain नाश्ता blood sugar को स्थिर रखता है.',
    },
    bookEvidence: 'Chapter 8 — Zero-grain morning meals preserve fasting insulin sensitivity.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Patch R19 (2026-05-25) — Round 12 finding R18-1: PCOS-friendly tag.
    // Eggs (complete protein + choline) + MCT coconut oil + zero-grain
    // morning → flat glucose response → ideal for PCOS insulin resistance.
    pcos_friendly: true,
    // Sprint 2 enrichment (2026-05-24): eggs scrambled in coconut oil with onion.
    // Single-axis rule: only carbs are restricted. Eggs (with yolk), coconut oil,
    // ghee, paneer — all FINE per book (Rong 2013 BMJ, Berger 2015 AJCN dietary
    // cholesterol = no CVD link). Zero-grain breakfast = book-compliant.
    // Onion in ingredients → tag contains_root_veg for Jain hard-filter.
    cardiac_friendly: false,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 2 · SOUTH INDIAN · LUNCH · 20% MILLET
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'si_lunch_foxtail_pongal_pumpkin_sambar',
    cuisine: 'south_indian',
    slot: 'lunch',
    phase: ['heal', 'maintain'],
    name: {
      en: 'Foxtail Millet Pongal with Pumpkin-Drumstick Sambar (lentil-free)',
      hi: 'फॉक्सटेल बाजरा पोंगल — कद्दू और सहजन सांभर के साथ (दाल-मुक्त)',
    },
    description: {
      en: 'Traditional Tamil pongal reimagined with foxtail millet (20% of plate). Sambar built on vegetable purée + paneer for protein — no lentils.',
      hi: 'पारंपरिक तमिल पोंगल — foxtail बाजरा से बना (plate का 20%). सांभर — सब्जी purée और पनीर protein से, बिना दाल.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    grainPortion: { type: 'millet', variety: 'foxtail_millet', pctOfPlate: 20 },
    ingredients: [
      { id: 'foxtail_millet', amount: { en: '¼ cup (40 g — 20% of plate)', hi: '¼ कप (40 ग्राम — plate का 20%)' },
        substitutes: ['kodo_millet', 'barnyard_millet', 'little_millet'] },
      { id: 'paneer_homemade', amount: { en: '60 g, cubed', hi: '60 ग्राम, क्यूब कटा' },
        substitutes: ['eggs', 'chicken_country'] },
      { id: 'pumpkin', amount: { en: '100 g, cubed', hi: '100 ग्राम, क्यूब कटा' } },
      { id: 'drumstick_leaves', amount: { en: '½ cup', hi: '½ कप' },
        substitutes: ['methi', 'palak'] },
      { id: 'lauki', amount: { en: '100 g, diced', hi: '100 ग्राम, कटा' } },
      { id: 'tomato', amount: { en: '1 medium', hi: '1 मध्यम' } },
      { id: 'onion', amount: { en: '1 small', hi: '1 छोटा' } },
      { id: 'curry_leaves', amount: { en: '10 leaves', hi: '10 पत्ते' } },
      { id: 'mustard_seed', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'cumin', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'asafoetida', amount: { en: 'pinch', hi: 'चुटकीभर' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'ghee_homemade', amount: { en: '1 tbsp', hi: '1 बड़ा चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'one_pot_millet_with_veg_curry',
    macros: { calories: 650, proteinG: 25, carbsG: 70, fatG: 25 },
    spiceProfile: 'south_indian_pongal_tadka',
    prepMinutes: 10,
    cookMinutes: 25,
    servings: 1,
    steps: {
      en: [
        'Soak foxtail millet 15 min. Pressure-cook with 1 cup water + pinch salt + ghee until soft (3 whistles). Set aside.',
        'For sambar: pressure-cook pumpkin + lauki + drumstick leaves with 1 cup water until soft (2 whistles). Blend half to a thick purée; leave half chunky for texture.',
        'In a kadhai, heat 1 tsp ghee. Add mustard seeds, cumin, curry leaves, asafoetida.',
        'Add chopped onion + tomato. Sauté until soft.',
        'Add turmeric, blended veg purée, the chunky veg, and salt. Simmer 5 min.',
        'Add cubed paneer. Simmer 2 min. Do not overcook paneer.',
        'Plate: millet pongal (20%) on one side, paneer-veg sambar (70%) covering the rest. Drizzle 1 tsp ghee on top. Garnish coriander.',
      ],
      hi: [
        'Foxtail बाजरा 15 मिनट भिगोएँ. 1 कप पानी + नमक + घी के साथ pressure-cook करें (3 सीटी). अलग रख दें.',
        'सांभर के लिए: कद्दू + लौकी + सहजन के पत्ते 1 कप पानी में नरम होने तक pressure-cook (2 सीटी). आधा blend करके gaढ़ा purée बनाएँ, आधा chunky रखें.',
        'कड़ाही में 1 चम्मच घी गरम करें. राई, जीरा, करी पत्ता, हींग डालें.',
        'कटा प्याज़ + टमाटर डालें. नरम होने तक भूनें.',
        'हल्दी, सब्जी का purée, chunky सब्जी, नमक डालें. 5 मिनट उबालें.',
        'पनीर के क्यूब डालें. 2 मिनट और पकाएँ. पनीर को overcook ना करें.',
        'Plate: एक तरफ बाजरा पोंगल (20%), बाकी (70%) पनीर-सब्जी सांभर. ऊपर 1 चम्मच घी डालें. धनिया से garnish.',
      ],
    },
    benefits: {
      en: 'Foxtail millet (GI 50) keeps glucose stable. Paneer + drumstick leaves provide complete protein + iron. Lauki + pumpkin = potassium-rich, kidney-friendly.',
      hi: 'Foxtail बाजरा (GI 50) glucose स्थिर रखता है. पनीर + सहजन = पूर्ण प्रोटीन + आयरन. लौकी + कद्दू = potassium-rich, kidney-friendly.',
    },
    bookEvidence: 'Chapter 6 — Millets as primary carbohydrate during Phase 2 healing. Foxtail millet GI = 50 (vs white rice 73).',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: vegetarian + millet + steamed pumpkin sambar.
    // Single-axis compliant: low refined-carb (only 20% foxtail millet, GI 50),
    // high protein (paneer + drumstick leaves), zero refined oil → cardiac_friendly.
    // Sambar has onion → contains_root_veg tag (Jain hard-filter).
    cardiac_friendly: true,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    // Patch R52 (2026-05-27) — Round 28 C4: grain-containing recipe (70g carb foxtail
    // millet) correctly tagged 'medium' GI so the filter actually fires for diabetic/MASLD.
    glycemic_index: 'medium',
    dietTypes: ['veg', 'eggetarian', 'non_veg'],
    religiousFilters: ['hindu', 'sikh', 'jain', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 3 · MAHARASHTRIAN · DINNER · ZERO GRAIN
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'mh_dinner_kolhapuri_chicken_almond_thickened',
    cuisine: 'maharashtrian',
    slot: 'dinner',
    phase: ['heal', 'maintain'],
    name: {
      en: 'Kolhapuri Chicken (Almond-Thickened) with Sautéed Green Beans',
      hi: 'कोल्हापुरी चिकन (बादाम-thickened) — हरी सेम के साथ',
    },
    description: {
      en: 'Fiery Kolhapur-style chicken with traditional Maharashtrian spice base. Almond paste replaces peanut paste (peanut banned). Zero-grain — no rice, no roti.',
      hi: 'पारंपरिक महाराष्ट्रीय मसालों के साथ तीखा कोल्हापुरी चिकन. मूँगफली पेस्ट की जगह बादाम पेस्ट (मूँगफली banned). Zero-grain — ना चावल, ना रोटी.',
    },
    proteinSource: 'chicken_country',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'chicken_country', amount: { en: '250 g, bone-in', hi: '250 ग्राम, हड्डी सहित' },
        substitutes: ['fish_freshwater', 'mutton_goat'] },
      { id: 'almond', amount: { en: '8 — soaked & blended to paste', hi: '8 — भिगो कर paste बनाएँ' } },
      { id: 'onion', amount: { en: '2 medium, sliced', hi: '2 मध्यम, कटे' } },
      { id: 'tomato', amount: { en: '2 medium', hi: '2 मध्यम' } },
      { id: 'green_beans', amount: { en: '150 g, trimmed', hi: '150 ग्राम, काटे' } },
      { id: 'garlic', amount: { en: '6 cloves', hi: '6 कलियाँ' } },
      { id: 'ginger', amount: { en: '1 inch piece', hi: '1 इंच टुकड़ा' } },
      { id: 'red_chili_whole', amount: { en: '3 dried', hi: '3 सूखी' } },
      { id: 'cumin', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'coriander_seed', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'cold_pressed_coconut_oil', amount: { en: '2 tsp', hi: '2 चम्मच' } },
      { id: 'curry_leaves', amount: { en: '10 leaves', hi: '10 पत्ते' } },
      { id: 'coriander', amount: { en: '3 tbsp, chopped', hi: '3 चम्मच, कटा' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'dry_roast_spices_then_simmer',
    macros: { calories: 520, proteinG: 38, carbsG: 12, fatG: 32 },
    spiceProfile: 'kolhapuri_almond_thickened',
    prepMinutes: 15,
    cookMinutes: 30,
    servings: 1,
    steps: {
      en: [
        'Dry-roast cumin + coriander seed + red chili until aromatic. Cool, grind to powder.',
        'Blend almonds with ¼ cup water to a smooth paste.',
        'Heat coconut oil in a heavy pan. Sauté onion until golden brown (8 min — patience here).',
        'Add ginger-garlic; sauté 1 min. Add tomato; cook until oil separates.',
        'Add ground spice mix + turmeric + salt. Mix well.',
        'Add chicken pieces; coat in masala. Sear 5 min.',
        'Add 1 cup hot water + almond paste. Cover, simmer on low 20 min until chicken is tender.',
        'Separately: heat 1 tsp ghee in a small pan. Add curry leaves. Toss green beans 5 min with a pinch of salt. Keep crunchy.',
        'Plate chicken with gravy. Side: sautéed beans. Garnish coriander.',
      ],
      hi: [
        'जीरा + धनिया + सूखी मिर्च dry roast करें. ठंडा करके powder बनाएँ.',
        'बादाम को ¼ कप पानी के साथ blend करके paste बनाएँ.',
        'भारी पैन में coconut oil गरम करें. प्याज़ को golden brown होने तक भूनें (8 मिनट — सब्र चाहिए).',
        'अदरक-लहसुन डालें, 1 मिनट. टमाटर डालें, तेल अलग होने तक पकाएँ.',
        'पिसा हुआ मसाला + हल्दी + नमक. अच्छे से मिलाएँ.',
        'चिकन के टुकड़े डालें, मसाले में coat करें. 5 मिनट sear करें.',
        '1 कप गरम पानी + बादाम paste डालें. ढककर धीमी आँच पर 20 मिनट simmer, चिकन soft होने तक.',
        'अलग पैन में 1 चम्मच घी, करी पत्ता. हरी सेम 5 मिनट toss करें, चुटकीभर नमक. Crunchy रखें.',
        'चिकन और gravy plate करें. साथ में बीन्स. धनिया से garnish.',
      ],
    },
    benefits: {
      en: 'Almond thickening replaces peanut (banned), adds healthy fats + vitamin E. Sautéed beans = fiber-rich, low-GI side. Zero-grain dinner respects liver repair window (10 PM).',
      hi: 'बादाम thickening — मूँगफली (banned) की जगह, स्वस्थ वसा + विटामिन E. हरी सेम = फाइबर-rich, low-GI side. Zero-grain डिनर liver repair window (10 PM) का सम्मान करता है.',
    },
    bookEvidence: 'Chapter 9 — Dinner must be zero-grain to clear digestion before 10 PM liver repair window.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: Kolhapuri chicken with almond paste = high fat from
    // almonds + chicken + coconut oil. Red-chili-heavy spice profile not ideal
    // for post-MI patients. Has onion + ginger-garlic.
    cardiac_friendly: false,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: false,    // higher protein load — review for CKD stage 3+
    uric_acid_safe: false,  // chicken purines — review for gout
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 4 · BENGALI · LUNCH · 20% MILLET
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'bn_lunch_macher_jhol_pearl_millet',
    cuisine: 'bengali',
    slot: 'lunch',
    phase: ['heal', 'maintain'],
    name: {
      en: 'Macher Jhol with Pearl Millet (Bajra) Bhaat',
      hi: 'मछेर झोल — बाजरा भात के साथ',
    },
    description: {
      en: 'Classic Bengali light fish curry with mustard oil + panch phoron, served over a small portion of pearl millet (bajra) instead of rice. Phase 2 staple.',
      hi: 'क्लासिक बंगाली हल्की मछली करी — सरसों तेल + पंच फोरन के साथ. चावल की जगह छोटी bajra portion. Phase 2 staple.',
    },
    proteinSource: 'fish_freshwater',
    proteinCategory: 'non_veg',
    grainPortion: { type: 'millet', variety: 'pearl_millet', pctOfPlate: 20 },
    ingredients: [
      { id: 'fish_freshwater', amount: { en: '200 g rohu/katla steaks', hi: '200 ग्राम रोहू/कतला steaks' },
        substitutes: ['fish_marine', 'chicken_country', 'eggs'] },
      { id: 'pearl_millet', amount: { en: '⅓ cup, soaked', hi: '⅓ कप, भिगोया हुआ' },
        substitutes: ['foxtail_millet', 'kodo_millet'] },
      { id: 'cold_pressed_mustard_oil', amount: { en: '2 tsp', hi: '2 चम्मच' } },
      { id: 'turmeric', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'mustard_seed', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'nigella_seed', amount: { en: '¼ tsp (kalonji)', hi: '¼ चम्मच कलौंजी' } },
      { id: 'fenugreek_seed', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'cumin', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'fennel_seed', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'tomato', amount: { en: '1 medium', hi: '1 मध्यम' } },
      { id: 'green_chili', amount: { en: '2, slit', hi: '2, चीरी हुई' } },
      { id: 'ginger', amount: { en: '1 inch, grated', hi: '1 इंच, घिसा' } },
      { id: 'coriander', amount: { en: '3 tbsp chopped', hi: '3 चम्मच कटा' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'panch_phoron_temper_then_simmer',
    macros: { calories: 620, proteinG: 32, carbsG: 65, fatG: 22 },
    spiceProfile: 'bengali_panch_phoron',
    prepMinutes: 10,
    cookMinutes: 25,
    servings: 1,
    steps: {
      en: [
        'Rub fish steaks with turmeric + salt. Rest 10 min.',
        'Pressure-cook pearl millet with 1 cup water + pinch salt (3 whistles). Fluff with fork.',
        'Heat mustard oil in a kadhai until smoking; cool slightly (this removes pungency).',
        'Lightly pan-sear fish steaks 1 min each side. Remove and set aside.',
        'In the same oil, add panch phoron (mustard seed, nigella, fenugreek, cumin, fennel). Splutter.',
        'Add grated ginger + green chili. Sauté 30 sec.',
        'Add chopped tomato. Cook until soft (3 min).',
        'Add 1 cup hot water + turmeric. Bring to a gentle simmer.',
        'Slip the fish back in. Simmer uncovered 5–6 min — DO NOT stir (Bengali style).',
        'Plate millet (20%) on one side, fish curry with broth (70%) on the other. Garnish coriander.',
      ],
      hi: [
        'मछली के steaks पर हल्दी + नमक मलें. 10 मिनट रखें.',
        'Pearl बाजरा को 1 कप पानी + नमक के साथ pressure-cook (3 सीटी). काँटे से fluff करें.',
        'सरसों तेल को धुआँ निकलने तक गरम करें, थोड़ा ठंडा करें (तीखापन कम होगा).',
        'मछली को हल्का pan-sear करें, हर side 1 मिनट. निकाल कर रख दें.',
        'उसी तेल में पंच फोरन (राई, कलौंजी, मेथी दाना, जीरा, सौंफ़) डालें. चटकने दें.',
        'घिसा अदरक + हरी मिर्च. 30 सेकंड भूनें.',
        'कटा टमाटर डालें. soft होने तक (3 मिनट).',
        '1 कप गरम पानी + हल्दी. हल्का simmer.',
        'मछली वापस डालें. ढकें नहीं, 5-6 मिनट simmer — चलाएँ ना (बंगाली शैली).',
        'Plate: बाजरा (20%) एक तरफ, मछली और झोल (70%) दूसरी तरफ. धनिया से garnish.',
      ],
    },
    benefits: {
      en: 'Cold-pressed mustard oil + freshwater fish + pearl millet (low-GI). Panch phoron aids digestion. Single-axis compliant — low refined carb, high protein.',
      hi: 'Cold-pressed सरसों तेल + freshwater मछली + pearl बाजरा (low-GI). पंच फोरन पाचन में सहायक. Single-axis नियम के अनुसार — low refined carb, high protein.',
    },
    bookEvidence: 'Chapter 6 — Cold-pressed mustard oil + fish + low-GI millet for Phase 2 healing.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: Bengali macher jhol — fish + mustard oil + millet.
    // Single-axis compliant (low refined carb, lean protein).
    // Round 6 audit fix (Patch R5 2026-05-24): Contains GINGER (line 440) which
    // per strict Jain dietary code is a root vegetable → tagged for Jain
    // hard-filter exclusion. (Recipe is fish-based so non-Jain via dietType
    // anyway, but defense-in-depth is the locked principle.)
    cardiac_friendly: true,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,  // freshwater fish low purine
    ibs_safe: true,
    // Patch R52 (2026-05-27) — Round 28 C4: grain-containing (65g carb pearl millet).
    glycemic_index: 'medium',
    dietTypes: ['pescatarian', 'non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 5 · OLIVE-OIL FORWARD · BREAKFAST · ZERO GRAIN
  // (Greek cuisine origin retained as regional tag — single-axis compliant.)
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'med_breakfast_greek_strapatsada_feta',
    cuisine: 'mediterranean',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Tomato-Feta Scrambled Eggs (Greek Strapatsada)',
      hi: 'टमाटर-feta अंडे की भुर्जी (ग्रीक स्ट्रापातसादा)',
    },
    description: {
      en: 'Eggs scrambled in olive oil with ripe tomato, crumbled feta, oregano, fresh mint. Whole-food, zero grain — single-axis compliant per book.',
      hi: 'जैतून तेल में पके टमाटर, crumbled feta, oregano, ताज़ा पुदीना के साथ अंडे की भुर्जी. Whole-food, zero grain — single-axis नियम के अनुसार.',
    },
    proteinSource: 'eggs',
    proteinCategory: 'egg',
    ingredients: [
      { id: 'eggs', amount: { en: '3 large', hi: '3 बड़े' } },
      { id: 'cheese_natural_unprocessed', amount: { en: '40 g feta, crumbled', hi: '40 ग्राम feta, टुकड़े' },
        substitutes: ['paneer_homemade'] },
      { id: 'tomato', amount: { en: '2 medium, ripe, chopped', hi: '2 मध्यम, पके, कटे' } },
      { id: 'extra_virgin_olive_oil', amount: { en: '1 tbsp', hi: '1 बड़ा चम्मच' } },
      { id: 'onion', amount: { en: '½ small, finely chopped', hi: '½ छोटा, बारीक कटा' } },
      { id: 'garlic', amount: { en: '1 clove, minced', hi: '1 कली, बारीक कटी' } },
      { id: 'oregano', amount: { en: '1 tsp dried', hi: '1 चम्मच सूखा' } },
      { id: 'mint', amount: { en: '6 leaves, torn', hi: '6 पत्ते, फाड़े' } },
      { id: 'black_pepper', amount: { en: 'to taste, freshly cracked', hi: 'स्वादानुसार, ताज़ा कुटी' } },
      { id: 'rock_salt_himalayan', amount: { en: 'small pinch', hi: 'चुटकीभर' } },
      { id: 'olives_black', amount: { en: '6, pitted (garnish)', hi: '6, बीजरहित (garnish)' } },
    ],
    cookingMethod: 'mediterranean_skillet_scramble',
    macros: { calories: 410, proteinG: 22, carbsG: 8, fatG: 32 },
    spiceProfile: 'mediterranean_herb',
    prepMinutes: 5,
    cookMinutes: 10,
    servings: 1,
    steps: {
      en: [
        'Heat olive oil in a heavy skillet over medium-low.',
        'Sauté chopped onion 2 min until soft. Add garlic; cook 30 sec.',
        'Add chopped tomato + oregano + a small pinch of salt. Cook gently 4–5 min until tomato breaks down into a thick sauce.',
        'Beat eggs lightly in a bowl with black pepper.',
        'Pour eggs into the tomato base. Stir GENTLY with a wooden spatula, drawing curds from the edge to centre.',
        'When eggs are just set but still creamy, remove from heat.',
        'Top with crumbled feta + torn mint + black olives. Drizzle a few drops of olive oil. Serve immediately.',
      ],
      hi: [
        'भारी skillet में olive oil मध्यम-धीमी आँच पर गरम करें.',
        'कटा प्याज़ 2 मिनट soft होने तक भूनें. लहसुन डालें, 30 सेकंड.',
        'कटा टमाटर + oregano + चुटकीभर नमक. 4-5 मिनट धीरे पकाएँ, टमाटर gaढ़ी sauce बने.',
        'अंडे को कटोरे में काली मिर्च के साथ हल्का फेंटें.',
        'अंडे को टमाटर base में डालें. लकड़ी की कलछी से धीरे चलाएँ, किनारे से बीच की ओर.',
        'अंडे जब बस set हों पर creamy रहें — आँच बंद करें.',
        'ऊपर crumbled feta + पुदीना + काले olives. कुछ बूंदें olive oil. तुरंत परोसें.',
      ],
    },
    benefits: {
      en: 'Olive oil + tomato + complete protein from eggs and feta. Zero grain, naturally low-GI. Single-axis compliant.',
      hi: 'Olive oil + टमाटर + अंडे और feta से पूर्ण प्रोटीन. Zero grain, naturally low-GI. Single-axis नियम के अनुसार.',
    },
    bookEvidence: 'Chapter 8 — zero-grain breakfast with whole-food protein and traditional fats.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: Greek strapatsada = eggs + feta + tomato.
    // Has onion + garlic → contains_root_veg tag for Jain hard-filter.
    // cardiac_friendly:true under single-axis rule (low carb is what matters,
    // sat fat from eggs/feta is fine per book — Patch R11 reframing).
    cardiac_friendly: true,
    // Patch R20 (2026-05-25) — Round 13 finding R19-2: PCOS-friendly tag.
    // Codebuff-recommended STRONG candidate: zero-grain, EVOO, eggs (complete
    // protein + choline), feta protein, naturally low-GL morning meal —
    // ideal for PCOS insulin sensitivity.
    pcos_friendly: true,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['summer', 'spring', 'monsoon'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 6 · AYURVEDIC · DINNER · ZERO GRAIN
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'ayu_dinner_light_fennel_fish_broth',
    cuisine: 'ayurvedic',
    slot: 'dinner',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Tridoshic Fennel-Coriander Fish Broth with Sautéed Greens',
      hi: 'त्रिदोषिक सौंफ़-धनिया मछली शोरबा — हरी पत्तेदार सब्जियों के साथ',
    },
    description: {
      en: 'Light, easily-digestible Pitta-pacifying dinner. Coconut-milk broth with fennel + coriander seed (cooling spices) + sautéed seasonal greens. Honors 10 PM liver repair window.',
      hi: 'हल्का, पाचक — पित्त शामक डिनर. नारियल दूध शोरबा — सौंफ़ + धनिया दाना (ठंडे मसाले) + मौसमी हरी सब्जी. 10 PM liver repair window का सम्मान.',
    },
    proteinSource: 'fish_marine',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'fish_marine', amount: { en: '180 g pomfret/surmai fillet', hi: '180 ग्राम पॉम्फ्रेट/सुरमई fillet' },
        substitutes: ['fish_freshwater', 'chicken_country', 'paneer_homemade'] },
      { id: 'fennel_seed', amount: { en: '1 tsp, lightly crushed', hi: '1 चम्मच, हल्का कुटा' } },
      { id: 'coriander_seed', amount: { en: '1 tsp, crushed', hi: '1 चम्मच, कुटा' } },
      { id: 'ginger', amount: { en: '1 inch, julienned', hi: '1 इंच, बारीक कटा' } },
      { id: 'curry_leaves', amount: { en: '10 leaves', hi: '10 पत्ते' } },
      { id: 'green_chili', amount: { en: '1, slit', hi: '1, चीरी हुई' } },
      { id: 'a2_cow_ghee', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'palak', amount: { en: '2 cups (or methi/chaulai)', hi: '2 कप (या मेथी/चौलाई)' },
        substitutes: ['methi', 'chaulai', 'bathua'] },
      { id: 'mint', amount: { en: '8 leaves', hi: '8 पत्ते' } },
      { id: 'coriander', amount: { en: '2 tbsp chopped', hi: '2 चम्मच कटा' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'black_pepper', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'small pinch', hi: 'चुटकीभर' } },
    ],
    cookingMethod: 'ayurvedic_broth_light',
    macros: { calories: 340, proteinG: 28, carbsG: 10, fatG: 18 },
    spiceProfile: 'tridoshic_cooling',
    prepMinutes: 8,
    cookMinutes: 15,
    servings: 1,
    steps: {
      en: [
        'In a small pan, dry-toast fennel seed + coriander seed 30 sec until aromatic. Set aside.',
        'In a kadhai, heat ghee on low. Add curry leaves + julienned ginger + green chili. Sauté 1 min.',
        'Add the toasted seeds + turmeric + black pepper. Stir 10 sec.',
        'Add 2 cups water. Bring to a gentle simmer.',
        'Slip fish fillet in. Simmer uncovered 6–8 min until just cooked through.',
        'Meanwhile, separately heat 1 tsp ghee in another pan. Wilt spinach (or methi/chaulai) with a tiny pinch of salt — 2 min only.',
        'Plate: greens on one side, fish + broth poured over. Top with torn mint + chopped coriander.',
      ],
      hi: [
        'छोटे पैन में सौंफ़ + धनिया दाना 30 सेकंड dry-toast करें. अलग रखें.',
        'कड़ाही में घी धीमी आँच पर गरम करें. करी पत्ता + अदरक + हरी मिर्च. 1 मिनट भूनें.',
        'Toasted seeds + हल्दी + काली मिर्च. 10 सेकंड चलाएँ.',
        '2 कप पानी डालें. हल्का simmer.',
        'मछली का fillet डालें. ढकें नहीं, 6-8 मिनट simmer, बस पकने तक.',
        'अलग पैन में 1 चम्मच घी, पालक (या मेथी/चौलाई) को थोड़े नमक के साथ 2 मिनट wilt करें.',
        'Plate: एक तरफ हरी सब्जी, ऊपर मछली + शोरबा. पुदीना + धनिया से garnish.',
      ],
    },
    benefits: {
      en: 'Fennel + coriander = classic Pitta-pacifying. Fish broth is easily digestible — does not burden the agni (digestive fire) at night. Ghee + greens provide fat-soluble nutrients.',
      hi: 'सौंफ़ + धनिया = classic पित्त शामक. मछली का शोरबा सुपाच्य — रात में agni (पाचन अग्नि) पर बोझ नहीं. घी + हरी सब्जी = वसा-घुलनशील पोषक.',
    },
    bookEvidence: 'Chapter 7 (Ayurvedic foundations) + Chapter 9 (organ healing windows). Pitta-balancing dinner before 10 PM liver repair window.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: Ayurvedic fennel fish broth — fish + fennel/coriander
    // seeds + broth. Light, broth-based, lean fish (single-axis aligned — zero-carb).
    // Patch R44 (2026-05-26): Removed "Omega-3 + minimal fat" framing per Sir's
    // locked rule (FORBIDDEN drift framings include omega-3). Sat fat is FINE
    // per HFTR — only carb is the enemy.
    // Round 6 audit fix (Patch R5 2026-05-24): Contains GINGER (line 601) which
    // per strict Jain dietary code is a root vegetable → tagged for Jain
    // hard-filter exclusion. (Recipe is fish-based so non-Jain via dietType.)
    cardiac_friendly: true,
    // Patch R20 (2026-05-25) — Round 13 finding R19-2: PCOS-friendly tag.
    // Codebuff-recommended candidate: tridoshic light dinner, fish protein,
    // gut-supportive fennel/coriander, ideal for PCOS hormonal balance pre-sleep.
    pcos_friendly: true,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['pescatarian', 'non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['summer', 'monsoon', 'spring'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 7 · PUNJABI · BREAKFAST · ZERO GRAIN
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'pn_breakfast_paneer_bhurji_palak',
    cuisine: 'punjabi',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Paneer Bhurji with Palak & Kasuri Methi',
      hi: 'पनीर भुर्जी — पालक और कसूरी मेथी के साथ',
    },
    description: {
      en: 'Classic Punjabi paneer scramble with spinach, kasuri methi, and freshly cracked black pepper. Zero-grain, protein-dense, insulin-sensitizing.',
      hi: 'क्लासिक पंजाबी पनीर भुर्जी — पालक, कसूरी मेथी, और ताज़ा कुटी काली मिर्च के साथ. Zero-grain, प्रोटीन-rich, insulin-sensitive.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'paneer_homemade', amount: { en: '100 g, crumbled', hi: '100 ग्राम, टुकड़े' },
        substitutes: ['eggs', 'cheese_natural_unprocessed'] },
      { id: 'palak', amount: { en: '1 cup chopped', hi: '1 कप कटा' },
        substitutes: ['methi', 'sarson'] },
      { id: 'onion', amount: { en: '1 small, finely chopped', hi: '1 छोटा, बारीक कटा' } },
      { id: 'tomato', amount: { en: '1 medium', hi: '1 मध्यम' } },
      { id: 'capsicum_green', amount: { en: '½, diced', hi: '½, कटा' } },
      { id: 'ginger', amount: { en: '1 tsp grated', hi: '1 चम्मच घिसा' } },
      { id: 'garlic', amount: { en: '2 cloves minced', hi: '2 कलियाँ बारीक' } },
      { id: 'kasuri_methi', amount: { en: '1 tsp crushed', hi: '1 चम्मच मसला हुआ' } },
      { id: 'cumin', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'black_pepper', amount: { en: '¼ tsp, freshly cracked', hi: '¼ चम्मच, ताज़ा कुटी' } },
      { id: 'ghee_homemade', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'coriander', amount: { en: '2 tbsp chopped', hi: '2 चम्मच कटा' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'bhurji_scramble',
    macros: { calories: 420, proteinG: 26, carbsG: 10, fatG: 30 },
    spiceProfile: 'punjabi_kasuri_methi',
    prepMinutes: 5,
    cookMinutes: 10,
    servings: 1,
    steps: {
      en: [
        'Heat ghee in a kadhai. Add cumin; let crackle.',
        'Add onion, ginger, garlic. Sauté until soft (2 min).',
        'Add tomato + capsicum + turmeric. Cook 3 min until tomato breaks down.',
        'Add palak; wilt 1 min.',
        'Add crumbled paneer + kasuri methi + black pepper + salt. Toss 2 min — do not overcook.',
        'Garnish coriander. Serve immediately.',
      ],
      hi: [
        'कड़ाही में घी गरम करें. जीरा डालें, चटकने दें.',
        'प्याज़, अदरक, लहसुन डालें. नरम होने तक भूनें (2 मिनट).',
        'टमाटर + शिमला मिर्च + हल्दी डालें. 3 मिनट, टमाटर नरम होने तक.',
        'पालक डालें, 1 मिनट wilt करें.',
        'पनीर + कसूरी मेथी + काली मिर्च + नमक डालें. 2 मिनट toss करें — overcook ना करें.',
        'धनिया से garnish. तुरंत परोसें.',
      ],
    },
    benefits: {
      en: 'Complete vegetarian protein (paneer). Spinach iron + folate. Kasuri methi 4-hydroxyisoleucine improves insulin sensitivity (Broca, Diabetes 2000).',
      hi: 'पूर्ण शाकाहारी प्रोटीन (पनीर). पालक का आयरन + folate. कसूरी मेथी का 4-hydroxyisoleucine insulin sensitivity सुधारता है.',
    },
    bookEvidence: 'Chapter 8 — Zero-grain morning meals + fenugreek for glucose stability.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: Punjabi paneer bhurji = paneer (saturated fat) +
    // spinach + onion + garlic + ghee. High fat from paneer = not low-fat for
    // MASLD. Paneer saturated fat = not cardiac-ideal.
    cardiac_friendly: false,
    // Patch R20 (2026-05-25) — Round 13 finding R19-2: PCOS-friendly tag.
    // Codebuff-recommended STRONG candidate: kasuri methi improves insulin
    // sensitivity (Broca 2000), zero-grain, high paneer protein, palak
    // iron/folate — ideal PCOS breakfast.
    pcos_friendly: true,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'non_veg'],
    religiousFilters: ['hindu', 'sikh', 'jain', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 8 · BENGALI · BREAKFAST · ZERO GRAIN
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'bn_breakfast_dim_bhaja_mustard_oil',
    cuisine: 'bengali',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Bengali Dim Bhaja (Egg-Onion Bhuna) with Mustard Oil & Cucumber',
      hi: 'बंगाली दिम भाजा — सरसों तेल और खीरे के साथ',
    },
    description: {
      en: 'Traditional Bengali breakfast — eggs slow-cooked with onion, green chili, cold-pressed mustard oil. Zero-grain, high protein.',
      hi: 'पारंपरिक बंगाली नाश्ता — अंडे, प्याज़, हरी मिर्च, cold-pressed सरसों तेल में धीमी पकाई. Zero-grain, उच्च प्रोटीन.',
    },
    proteinSource: 'eggs',
    proteinCategory: 'egg',
    ingredients: [
      { id: 'eggs', amount: { en: '3 large', hi: '3 बड़े' } },
      { id: 'onion', amount: { en: '2 small, thinly sliced', hi: '2 छोटे, पतले कटे' } },
      { id: 'green_chili', amount: { en: '2, slit', hi: '2, चीरी हुई' } },
      { id: 'cold_pressed_mustard_oil', amount: { en: '2 tsp', hi: '2 चम्मच' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'nigella_seed', amount: { en: '¼ tsp', hi: '¼ चम्मच कलौंजी' } },
      { id: 'cucumber', amount: { en: '½, sliced (side)', hi: '½, कटा (साथ में)' } },
      { id: 'mint', amount: { en: '6 leaves', hi: '6 पत्ते' } },
      { id: 'coriander', amount: { en: '2 tbsp', hi: '2 चम्मच' } },
      { id: 'black_pepper', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'bengali_slow_bhuna',
    macros: { calories: 390, proteinG: 22, carbsG: 8, fatG: 30 },
    spiceProfile: 'bengali_mustard_oil',
    prepMinutes: 5,
    cookMinutes: 12,
    servings: 1,
    steps: {
      en: [
        'Heat mustard oil in a kadhai until lightly smoking; cool slightly.',
        'Add nigella seeds + green chili. Crackle 10 sec.',
        'Add sliced onion. Cook on low heat, stirring, until golden brown (5-6 min).',
        'Add turmeric + salt. Stir.',
        'Crack eggs directly into the pan. Stir gently to combine with onions — Bengali style is to keep them slightly chunky, not fully scrambled.',
        'Cook 2 min until eggs are just set. Black pepper on top.',
        'Plate with cucumber slices + mint + coriander. Serve.',
      ],
      hi: [
        'सरसों तेल को हल्का धुआँ निकलने तक गरम करें, फिर थोड़ा ठंडा.',
        'कलौंजी + हरी मिर्च डालें. 10 सेकंड चटकने दें.',
        'कटा प्याज़ डालें. धीमी आँच पर golden brown होने तक पकाएँ (5-6 मिनट).',
        'हल्दी + नमक डालें. चलाएँ.',
        'अंडे सीधे पैन में फोड़ें. प्याज़ के साथ धीरे मिलाएँ — बंगाली शैली chunky रखती है, fully scrambled नहीं.',
        '2 मिनट पकाएँ, अंडे बस set हो जाएँ. ऊपर काली मिर्च.',
        'खीरे की slices + पुदीना + धनिया के साथ plate करें. परोसें.',
      ],
    },
    benefits: {
      en: 'Cold-pressed mustard oil + complete egg protein + alkalizing cucumber. Zero-grain Bengali breakfast — single-axis compliant.',
      hi: 'Cold-pressed सरसों तेल + पूर्ण अंडा प्रोटीन + alkalizing खीरा. Zero-grain बंगाली नाश्ता — single-axis नियम के अनुसार.',
    },
    bookEvidence: 'Chapter 6 — Cold-pressed mustard oil + whole-food protein for Phase 2 healing.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: Bengali dim bhaja = eggs slow-cooked in mustard oil
    // with onion. Heavy egg + oil = not MASLD-low-fat. Slow-cooked eggs not ideal
    // cardiac. Has onion.
    cardiac_friendly: false,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 9 · PUNJABI · LUNCH · 20% MILLET
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'pn_lunch_bajra_roti_sarson_saag_paneer',
    cuisine: 'punjabi',
    slot: 'lunch',
    phase: ['heal', 'maintain'],
    name: {
      en: 'Bajra Roti with Sarson Saag & Tandoori Paneer + Cucumber Raita',
      hi: 'बाजरा रोटी — सरसों का साग, तंदूरी पनीर और रायते के साथ',
    },
    description: {
      en: 'Punjab\'s winter classic reimagined: bajra roti (20% plate), iron-rich mustard greens, tandoor-grilled paneer, mint-cucumber raita.',
      hi: 'पंजाब की winter classic — बाजरा रोटी (20% plate), आयरन-rich सरसों का साग, तंदूरी पनीर, पुदीना-खीरा रायता.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    grainPortion: { type: 'millet', variety: 'pearl_millet', pctOfPlate: 20 },
    ingredients: [
      { id: 'pearl_millet', amount: { en: '⅓ cup flour, 1 small roti', hi: '⅓ कप आटा, 1 छोटी रोटी' },
        substitutes: ['foxtail_millet', 'finger_millet'] },
      { id: 'paneer_homemade', amount: { en: '100 g, cubed', hi: '100 ग्राम, क्यूब कटा' },
        substitutes: ['chicken_country', 'mushroom_button'] },
      { id: 'sarson', amount: { en: '200 g mustard greens', hi: '200 ग्राम सरसों के पत्ते' },
        substitutes: ['palak', 'methi', 'bathua'] },
      { id: 'palak', amount: { en: '50 g (small handful)', hi: '50 ग्राम (मुट्ठीभर)' } },
      { id: 'dahi_homemade', amount: { en: '100 ml', hi: '100 मिली' } },
      { id: 'cucumber', amount: { en: '½, grated', hi: '½, घिसा' } },
      { id: 'mint', amount: { en: '10 leaves', hi: '10 पत्ते' } },
      { id: 'ginger', amount: { en: '1 inch, grated', hi: '1 इंच, घिसा' } },
      { id: 'garlic', amount: { en: '4 cloves', hi: '4 कलियाँ' } },
      { id: 'green_chili', amount: { en: '2', hi: '2' } },
      { id: 'kasuri_methi', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'cumin', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'coriander_seed', amount: { en: '1 tsp ground', hi: '1 चम्मच पाउडर' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'ghee_homemade', amount: { en: '2 tsp', hi: '2 चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'tandoor_grill_plus_slow_saag',
    macros: { calories: 620, proteinG: 28, carbsG: 60, fatG: 28 },
    spiceProfile: 'punjabi_garam_masala',
    prepMinutes: 15,
    cookMinutes: 35,
    servings: 1,
    steps: {
      en: [
        'For saag: pressure-cook sarson + palak with 1 cup water, ginger, garlic, green chili (3 whistles).',
        'Blend coarsely. In a kadhai, heat 1 tsp ghee. Add cumin; add blended greens + salt; simmer 8 min.',
        'For paneer: marinate cubes in dahi + turmeric + kasuri methi + ground coriander + black pepper (15 min). Grill 4-5 min until charred edges.',
        'For roti: knead bajra flour with warm water + pinch salt. Roll small palm-sized roti. Cook on tawa 2 min each side, finish over open flame.',
        'For raita: whisk remaining dahi with grated cucumber + mint + roasted cumin powder + pinch salt.',
        'Plate: bajra roti (20%) + saag (40%) + tandoori paneer (30%) + raita (10%). Drizzle 1 tsp ghee on saag.',
      ],
      hi: [
        'साग: सरसों + पालक को 1 कप पानी, अदरक, लहसुन, हरी मिर्च के साथ pressure-cook करें (3 सीटी).',
        'मोटा blend करें. कड़ाही में 1 चम्मच घी, जीरा डालें. Blended साग + नमक डालकर 8 मिनट simmer.',
        'पनीर के क्यूब को दही + हल्दी + कसूरी मेथी + धनिया + काली मिर्च में 15 मिनट marinate. 4-5 मिनट grill करें.',
        'रोटी: बाजरा आटा गुनगुने पानी + नमक के साथ गूँथें. छोटी रोटी बेलें. तवे पर 2 मिनट per side, फिर खुली आँच पर सेकें.',
        'रायता: बची हुई दही + घिसा खीरा + पुदीना + भुना जीरा + नमक.',
        'Plate: बाजरा रोटी (20%) + साग (40%) + तंदूरी पनीर (30%) + रायता (10%). साग पर 1 चम्मच घी.',
      ],
    },
    benefits: {
      en: 'Bajra GI 54 (lowest Indian grain). Mustard greens: iron 1.6 mg/100g + isothiocyanates anti-cancer. Tandoor-grilling preserves paneer protein without added oils.',
      hi: 'बाजरा GI 54 (सबसे कम Indian grain). सरसों के पत्ते: आयरन 1.6 mg/100g + isothiocyanates anti-cancer. तंदूर grilling बिना oil के पनीर protein बचाता है.',
    },
    bookEvidence: 'Chapter 6 — Millets as primary carb in Phase 2. Tandoor cooking preserves nutrient density.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: Punjabi bajra roti + sarson saag + paneer = high fat
    // (paneer + ghee in roti + cream-thickened saag). Not MASLD-friendly. Saag
    // has garlic. Paneer-heavy = not cardiac-ideal but better than fried.
    cardiac_friendly: false,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: false,  // raw mustard greens — high FODMAP for some IBS patients
    // Patch R52 (2026-05-27) — Round 28 C4: grain-containing (60g carb makki roti).
    glycemic_index: 'medium',
    dietTypes: ['veg', 'eggetarian', 'non_veg'],
    religiousFilters: ['hindu', 'sikh', 'christian'],
    seasonality: ['winter', 'autumn'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 10 · OLIVE-OIL FORWARD · LUNCH · 20% MILLET
  // (Lebanese tabbouleh origin retained as regional cuisine tag.)
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'med_lunch_foxtail_tabbouleh_grilled_chicken',
    cuisine: 'mediterranean',
    slot: 'lunch',
    phase: ['heal', 'maintain'],
    name: {
      en: 'Foxtail Tabbouleh + Lemon-Herb Grilled Chicken',
      hi: 'फॉक्सटेल तब्बूलेह + नींबू-herb grilled चिकन',
    },
    description: {
      en: 'Tabbouleh-style salad with foxtail millet (replacing bulgur, 20% plate). Lemon-herb grilled chicken, parsley-mint-tomato, olive oil.',
      hi: 'तब्बूलेह-style सलाद — bulgur की जगह foxtail बाजरा (20% plate). नींबू-herb grilled चिकन, parsley-पुदीना-टमाटर, olive oil.',
    },
    proteinSource: 'chicken_country',
    proteinCategory: 'non_veg',
    grainPortion: { type: 'millet', variety: 'foxtail_millet', pctOfPlate: 20 },
    ingredients: [
      { id: 'foxtail_millet', amount: { en: '¼ cup, cooked', hi: '¼ कप, पका' },
        substitutes: ['kodo_millet', 'barnyard_millet'] },
      { id: 'chicken_country', amount: { en: '200 g breast, sliced', hi: '200 ग्राम breast, कटा' },
        substitutes: ['fish_marine', 'paneer_homemade'] },
      { id: 'tomato', amount: { en: '2 medium, finely diced', hi: '2 मध्यम, बारीक कटे' } },
      { id: 'cucumber', amount: { en: '1, finely diced', hi: '1, बारीक कटा' } },
      { id: 'coriander', amount: { en: '1 cup chopped (parsley substitute)', hi: '1 कप कटा (parsley substitute)' } },
      { id: 'mint', amount: { en: '½ cup chopped', hi: '½ कप कटा' } },
      { id: 'onion', amount: { en: '1 small, finely chopped', hi: '1 छोटा, बारीक' } },
      { id: 'garlic', amount: { en: '3 cloves, minced', hi: '3 कलियाँ, बारीक' } },
      { id: 'extra_virgin_olive_oil', amount: { en: '2 tbsp', hi: '2 बड़े चम्मच' } },
      { id: 'oregano', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'thyme', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'black_pepper', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'sumac', amount: { en: '½ tsp (if available)', hi: '½ चम्मच (अगर मिले)' } },
      { id: 'olives_black', amount: { en: '8, pitted', hi: '8, बीजरहित' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'grill_chicken_plus_cold_salad',
    macros: { calories: 640, proteinG: 35, carbsG: 55, fatG: 28 },
    spiceProfile: 'mediterranean_herb_lemon',
    prepMinutes: 15,
    cookMinutes: 20,
    servings: 1,
    steps: {
      en: [
        'Cook foxtail millet with 1 cup water + pinch salt (3 whistles). Fluff and cool.',
        'Marinate chicken in 1 tbsp olive oil + garlic + oregano + thyme + black pepper + lemon juice (½ lemon). 15 min.',
        'Grill chicken on hot pan or grill 4-5 min each side until cooked through. Slice.',
        'In a large bowl, combine cooled millet + tomato + cucumber + chopped coriander + mint + onion.',
        'Dress with 1 tbsp olive oil + juice of ½ lemon + sumac + salt. Toss.',
        'Plate: tabbouleh (70%) topped with grilled chicken slices, garnish black olives.',
      ],
      hi: [
        'Foxtail बाजरा को 1 कप पानी + नमक के साथ pressure-cook (3 सीटी). Fluff करके ठंडा करें.',
        'चिकन को 1 tbsp olive oil + लहसुन + oregano + thyme + काली मिर्च + ½ नींबू के रस में 15 मिनट marinate करें.',
        'गरम pan या grill पर 4-5 मिनट per side, पकने तक. Slice करें.',
        'बड़े bowl में ठंडा बाजरा + टमाटर + खीरा + धनिया + पुदीना + प्याज़ मिलाएँ.',
        '1 tbsp olive oil + ½ नींबू का रस + sumac + नमक. Toss करें.',
        'Plate: तब्बूलेह (70%) ऊपर grilled चिकन slices, काले olives से garnish.',
      ],
    },
    benefits: {
      en: 'Foxtail millet (GI 50). Cold-pressed olive oil + lean grilled chicken + fresh herbs. Cold salad preserves heat-sensitive nutrients.',
      hi: 'Foxtail बाजरा (GI 50). Cold-pressed olive oil + lean grilled चिकन + ताज़ी herbs.',
    },
    bookEvidence: 'Chapter 6 — Foxtail millet (GI 50) as primary lunch carb. Whole-food protein + cold-pressed oils.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: foxtail tabbouleh + grilled chicken. Single-axis
    // compliant: low refined-carb (only 20% foxtail millet), high protein
    // (grilled chicken), cold-pressed EVOO + herbs. Has onion + garlic
    // → contains_root_veg tag (Jain hard-filter).
    cardiac_friendly: true,
    // Patch R20 (2026-05-25) — Round 13 finding R19-2: PCOS-friendly tag.
    // Codebuff-recommended STRONG candidate: low-GI foxtail millet (GI 50)
    // + lean grilled chicken (high protein) + cold-pressed EVOO + fresh herbs
    // — ideal PCOS lunch (insulin-flat, hormone-supportive).
    pcos_friendly: true,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: false,  // chicken purines
    ibs_safe: true,
    // Patch R52 (2026-05-27) — Round 28 C4: grain-containing (55g carb bulgur tabbouleh).
    glycemic_index: 'medium',
    dietTypes: ['non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['summer', 'spring', 'monsoon'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 11 · SOUTH INDIAN · DINNER · ZERO GRAIN
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'si_dinner_chettinad_chicken_string_bean_poriyal',
    cuisine: 'south_indian',
    slot: 'dinner',
    phase: ['heal', 'maintain'],
    name: {
      en: 'Chettinad Chicken with String Bean Poriyal',
      hi: 'चेट्टीनाड चिकन — हरी सेम पोरियल के साथ',
    },
    description: {
      en: 'Bold Chettinad spice-coated chicken with stir-fried beans, coconut, and curry leaves. No rice. Zero-grain dinner respecting 10 PM liver repair.',
      hi: 'चेट्टीनाड मसाले में coated चिकन, साथ में बीन्स-नारियल-करी पत्ता stir fry. कोई चावल नहीं. Zero-grain dinner.',
    },
    proteinSource: 'chicken_country',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'chicken_country', amount: { en: '200 g, bone-in', hi: '200 ग्राम, हड्डी सहित' },
        substitutes: ['fish_freshwater', 'mutton_goat', 'paneer_homemade'] },
      { id: 'green_beans', amount: { en: '200 g, trimmed', hi: '200 ग्राम, काटे' } },
      { id: 'curry_leaves', amount: { en: '20 leaves', hi: '20 पत्ते' } },
      { id: 'mustard_seed', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'fennel_seed', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'cumin', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'coriander_seed', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'black_pepper', amount: { en: '1 tsp whole', hi: '1 चम्मच साबुत' } },
      { id: 'cinnamon', amount: { en: '1 small stick', hi: '1 छोटी डंडी' } },
      { id: 'green_cardamom', amount: { en: '2', hi: '2' } },
      { id: 'cloves', amount: { en: '3', hi: '3' } },
      { id: 'red_chili_whole', amount: { en: '3', hi: '3' } },
      { id: 'onion', amount: { en: '2 medium, sliced', hi: '2 मध्यम, कटे' } },
      { id: 'tomato', amount: { en: '1 medium', hi: '1 मध्यम' } },
      { id: 'ginger', amount: { en: '1 inch', hi: '1 इंच' } },
      { id: 'garlic', amount: { en: '6 cloves', hi: '6 कलियाँ' } },
      { id: 'cold_pressed_sesame_oil', amount: { en: '2 tsp', hi: '2 चम्मच' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'dry_roast_grind_then_simmer',
    macros: { calories: 510, proteinG: 38, carbsG: 12, fatG: 30 },
    spiceProfile: 'chettinad_spicy_aromatic',
    prepMinutes: 20,
    cookMinutes: 35,
    servings: 1,
    steps: {
      en: [
        'Dry-roast fennel + cumin + coriander seed + black pepper + cinnamon + cardamom + cloves + red chili until aromatic. Cool. Grind to powder with 10 curry leaves.',
        'Heat sesame oil in heavy pan. Add mustard seeds; let crackle. Add remaining curry leaves.',
        'Add sliced onion. Sauté golden brown (6 min).',
        'Add ginger-garlic paste; cook 1 min. Add tomato; cook until soft.',
        'Add ground Chettinad masala + turmeric + salt. Stir.',
        'Add chicken; coat in masala. Sear 5 min.',
        'Add 1 cup hot water. Cover, simmer low 20 min.',
        'For poriyal: separately heat 1 tsp ghee; add mustard seeds + few curry leaves. Toss beans 5 min; add 1 tbsp fresh coconut, salt. Keep crunchy.',
        'Plate chicken + gravy; side beans poriyal. Coriander garnish.',
      ],
      hi: [
        'सौंफ़ + जीरा + धनिया + काली मिर्च + दालचीनी + इलायची + लौंग + लाल मिर्च dry-roast करें. ठंडा करके 10 करी पत्तों के साथ powder बनाएँ.',
        'भारी पैन में sesame oil. राई डालें, चटकने दें. बाकी करी पत्ते डालें.',
        'कटा प्याज़ डालें. Golden brown तक (6 मिनट).',
        'अदरक-लहसुन paste, 1 मिनट. टमाटर, नरम होने तक.',
        'Ground चेट्टीनाड masala + हल्दी + नमक. चलाएँ.',
        'चिकन डालें, masala में coat करें. 5 मिनट sear.',
        '1 कप गरम पानी. ढककर 20 मिनट simmer.',
        'पोरियल: अलग से 1 चम्मच घी, राई + करी पत्ते. हरी सेम 5 मिनट toss; 1 tbsp ताज़ा नारियल + नमक. Crunchy रखें.',
        'Plate करें. धनिया से garnish.',
      ],
    },
    benefits: {
      en: 'Black pepper piperine boosts curcumin absorption 2000%. Fennel + cardamom aid digestion at night. Cold-pressed sesame oil + spice-rich whole-food dinner.',
      hi: 'काली मिर्च का piperine curcumin absorption 2000% बढ़ाता है. सौंफ़ + इलायची रात में पाचन में सहायक. Cold-pressed sesame oil + spice-rich whole-food रात्रिभोज.',
    },
    bookEvidence: 'Chapter 9 — Spice-rich evening meals for thermogenic boost + digestive support.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: Chettinad chicken = heavy red-chili spice profile +
    // coconut + chicken. Spice-heavy = not cardiac-ideal for post-MI. Chicken
    // + coconut fat = not MASLD low-fat. Has onion + garlic.
    cardiac_friendly: false,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: false,  // higher protein
    uric_acid_safe: false,
    ibs_safe: false,  // bold spices
    glycemic_index: 'low',
    dietTypes: ['non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 12 · MEDITERRANEAN · DINNER · ZERO GRAIN
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'med_dinner_lemon_herb_fish_zucchini',
    cuisine: 'mediterranean',
    slot: 'dinner',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Lemon-Rosemary Grilled Fish with Zucchini Ribbons & Olive-Feta Salad',
      hi: 'नींबू-rosemary grilled मछली — zucchini ribbons और olive-feta सलाद',
    },
    description: {
      en: 'Light dinner with grilled fish, olive-oil zucchini ribbons replacing pasta, raw salad with olives and feta. Zero grain — single-axis compliant per book.',
      hi: 'Grilled मछली, olive oil zucchini ribbons पास्ता की जगह, raw सलाद olives और feta के साथ. Zero grain — single-axis नियम के अनुसार.',
    },
    proteinSource: 'fish_marine',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'fish_marine', amount: { en: '200 g sea bass/pomfret fillet', hi: '200 ग्राम सी bass/pomfret fillet' },
        substitutes: ['fish_freshwater', 'chicken_country', 'paneer_homemade'] },
      { id: 'zucchini', amount: { en: '1 large, peeled into ribbons', hi: '1 बड़ा, ribbons में' },
        substitutes: ['cucumber', 'lauki'] },
      { id: 'tomato', amount: { en: '2 medium, wedges', hi: '2 मध्यम, wedges' } },
      { id: 'cucumber', amount: { en: '½, sliced', hi: '½, कटा' } },
      { id: 'onion', amount: { en: '½ small, thinly sliced (red preferred)', hi: '½ छोटा, पतला कटा (लाल preferred)' } },
      { id: 'cheese_natural_unprocessed', amount: { en: '30 g feta, crumbled', hi: '30 ग्राम feta, टुकड़े' } },
      { id: 'olives_black', amount: { en: '8, pitted', hi: '8, बीजरहित' } },
      { id: 'extra_virgin_olive_oil', amount: { en: '2 tbsp', hi: '2 बड़े चम्मच' } },
      { id: 'rosemary', amount: { en: '1 tsp fresh / ½ tsp dried', hi: '1 चम्मच ताज़ा / ½ सूखा' } },
      { id: 'oregano', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'garlic', amount: { en: '2 cloves, minced', hi: '2 कलियाँ, बारीक' } },
      { id: 'black_pepper', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'pine_nut', amount: { en: '1 tbsp, toasted', hi: '1 चम्मच, भुना' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'grill_fish_plus_quick_saute',
    macros: { calories: 530, proteinG: 40, carbsG: 12, fatG: 32 },
    spiceProfile: 'mediterranean_lemon_herb',
    prepMinutes: 12,
    cookMinutes: 18,
    servings: 1,
    steps: {
      en: [
        'Pat fish dry. Rub with 1 tbsp olive oil + minced garlic + rosemary + black pepper + salt. Add juice of ½ lemon. Rest 10 min.',
        'Use vegetable peeler to make zucchini ribbons.',
        'Heat 1 tsp olive oil in a pan. Pan-grill fish 3-4 min each side until just cooked. Remove.',
        'In the same pan, toss zucchini ribbons with garlic 2 min — keep crisp. Salt + pepper.',
        'For Greek salad: combine tomato + cucumber + onion + olives + crumbled feta. Drizzle remaining olive oil + lemon juice + oregano.',
        'Plate: zucchini ribbons base, fish on top, Greek salad on side. Sprinkle toasted pine nuts.',
      ],
      hi: [
        'मछली को पोंछें. 1 tbsp olive oil + लहसुन + rosemary + काली मिर्च + नमक + ½ नींबू का रस लगाएँ. 10 मिनट छोड़ें.',
        'Vegetable peeler से zucchini ribbons बनाएँ.',
        'पैन में 1 चम्मच olive oil. मछली को 3-4 मिनट per side grill करें, बस पकने तक. निकालें.',
        'उसी पैन में zucchini ribbons + लहसुन 2 मिनट toss — crisp रखें. नमक + काली मिर्च.',
        'ग्रीक सलाद: टमाटर + खीरा + प्याज़ + olives + crumbled feta. बचा olive oil + नींबू + oregano डालें.',
        'Plate: zucchini ribbons नीचे, मछली ऊपर, ग्रीक सलाद side में. भुने pine nuts ऊपर.',
      ],
    },
    benefits: {
      en: 'Marine fish + cold-pressed olive oil + fresh veg. Zucchini-as-pasta = zero grain. Feta = natural cheese, no preservatives. Single-axis compliant dinner.',
      hi: 'समुद्री मछली + cold-pressed olive oil + ताज़ी सब्ज़ी. Zucchini-pasta = zero grain. Feta = natural cheese, no preservatives. Single-axis नियम के अनुसार रात्रिभोज.',
    },
    bookEvidence: 'Chapter 5 — zero-grain dinner pattern with whole-food protein and traditional fats.',
    // Deep-audit fix 2026-05-24: All sample recipes pass Sir's core rules per file header.
    bookAligned: true,
    // Sprint 2 enrichment: lemon-herb fish + zucchini = whole-food dinner.
    // Single-axis compliant. Greek salad side has onion → contains_root_veg tag.
    cardiac_friendly: true,
    // Patch R19 (2026-05-25) — Round 12 finding R18-1: PCOS-friendly tag.
    // Marine fish (low-GL protein + selenium/zinc) + olive oil + greens +
    // zero-grain → ideal PCOS dinner pattern (insulin-flat + hormone-supportive).
    pcos_friendly: true,
    tags: ['contains_root_veg'],
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['pescatarian', 'non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'christian'],
    seasonality: ['summer', 'spring', 'monsoon'],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // 13 · JAIN PAN-INDIAN · LUNCH · No onion/garlic/ginger/root-veg
  // ═══════════════════════════════════════════════════════════════════════
  // Sprint 2 P2 (2026-05-24): First Jain-safe recipe in library. Activates
  // Jain patient flow which was previously falling back (hard-filter excluded
  // all 12 prior recipes). Uses ONLY allowed-by-Jain ingredients: lauki,
  // tomato, cucumber, paneer, dahi, ghee, cumin/coriander/turmeric/asafoetida,
  // ragi (finger millet), no onion/garlic/ginger. Asafoetida (hing) is the
  // mainstream-Jain-accepted substitute for onion-garlic flavor.
  {
    id: 'pi_lunch_jain_ragi_lauki_paneer',
    cuisine: 'south_indian',
    slot: 'lunch',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Jain Ragi Roti + Lauki Sabzi + Paneer + Dahi',
      hi: 'जैन रागी रोटी + लौकी सब्ज़ी + पनीर + दही',
    },
    description: {
      en: 'Authentic Jain-safe lunch: ragi (finger millet) roti + bottle gourd cooked in ghee + cumin + asafoetida (no onion/garlic/ginger), with fresh paneer and homemade dahi. 20% millet, 70% veg, 10% protein — Sir\'s book lunch plate composition preserved.',
      hi: 'प्रामाणिक जैन-सुरक्षित दोपहर का भोजन: रागी रोटी + लौकी (घी + जीरा + हींग में, बिना प्याज़/लहसुन/अदरक) + ताज़ा पनीर + घर का दही.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    grainPortion: { type: 'millet', variety: 'finger_millet', pctOfPlate: 20 },
    ingredients: [
      { id: 'finger_millet', amount: { en: '⅓ cup ragi flour', hi: '⅓ कप रागी आटा' } },
      { id: 'lauki', amount: { en: '1 cup, diced (~150 g)', hi: '1 कप, कटा (~150 ग्राम)' } },
      { id: 'paneer_homemade', amount: { en: '60 g, cubed', hi: '60 ग्राम, टुकड़े' } },
      { id: 'dahi_homemade', amount: { en: '½ cup', hi: '½ कप' } },
      { id: 'tomato', amount: { en: '1 medium, chopped', hi: '1 मध्यम, कटा' } },
      { id: 'cucumber', amount: { en: '½, sliced', hi: '½, कटा' } },
      { id: 'ghee_homemade', amount: { en: '2 tsp', hi: '2 चम्मच' } },
      { id: 'cumin', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'asafoetida', amount: { en: '¼ tsp (hing — Jain onion-garlic substitute)', hi: '¼ चम्मच (हींग — जैन प्याज़-लहसुन का विकल्प)' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'coriander_seed', amount: { en: '1 tsp, crushed', hi: '1 चम्मच, कुटा' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      { id: 'lemon', amount: { en: '½, juiced', hi: '½, रस' } },
      { id: 'coriander', amount: { en: '2 tbsp chopped, garnish', hi: '2 चम्मच कटा, garnish' } },
    ],
    cookingMethod: 'jain_ghee_asafoetida_temper',
    macros: { calories: 590, proteinG: 30, carbsG: 55, fatG: 26 },
    spiceProfile: 'jain_satvik_no_onion_garlic',
    prepMinutes: 12,
    cookMinutes: 18,
    servings: 1,
    steps: {
      en: [
        'Knead ragi flour with warm water + pinch salt into stiff dough. Rest 5 min. Roll into 2 thin rotis. Dry-roast on tava 1 min each side.',
        'Heat ghee in a pan. Add cumin; let crackle. Add asafoetida (hing). Add turmeric + crushed coriander. Stir 5 sec.',
        'Add diced lauki + tomato + ¼ cup water + rock salt. Cover, cook on medium until lauki is soft (10 min). Mash slightly.',
        'Stir in paneer cubes. Cook 2 min — paneer warm but not browned.',
        'Plate: rotis on side + lauki-paneer sabzi + cucumber slices + dahi bowl + lemon wedge + coriander garnish.',
      ],
      hi: [
        'रागी आटे को गुनगुने पानी + चुटकी नमक से सख्त गूँथें. 5 मिनट rest. 2 पतली रोटियाँ बेलें. तवे पर 1 मिनट each side dry-roast.',
        'पैन में घी गरम करें. जीरा डालें, चटकने दें. हींग डालें. हल्दी + कुटा धनिया डालें, 5 sec चलाएँ.',
        'कटी लौकी + टमाटर + ¼ कप पानी + सेंधा नमक डालें. ढक कर medium आँच पर लौकी soft होने तक पकाएँ (10 मिनट). हल्का mash करें.',
        'पनीर टुकड़े डालें, 2 मिनट पकाएँ — पनीर गरम रहे, भुना नहीं.',
        'Plate: रोटियाँ side पर + लौकी-पनीर सब्ज़ी + खीरा slices + दही bowl + नींबू wedge + धनिया garnish.',
      ],
    },
    benefits: {
      en: 'Jain-safe satvik lunch: ragi (calcium + magnesium + slow-release carbs, GI ~55), lauki (high-water Pitta-balancing veg), paneer (complete protein), homemade dahi (probiotic gut health). Asafoetida (hing) replaces onion-garlic flavour while remaining strictly Jain. Cucumber alkalizes.',
      hi: 'जैन-सुरक्षित सात्विक दोपहर: रागी (कैल्शियम + मैग्नीशियम + slow-release carbs, GI ~55), लौकी (पित्त-संतुलक उच्च-जल सब्ज़ी), पनीर (पूर्ण प्रोटीन), घर का दही (probiotic गट). हींग प्याज़-लहसुन का स्वाद देती है पर पूर्णतः जैन.',
    },
    bookEvidence: 'Chapter 6 — Millets as primary lunch carb (ragi GI 55 vs rice 73). Asafoetida-led tempering is the traditional Jain protocol for satvik cooking.',
    bookAligned: true,
    // Patch R11 (2026-05-24): cardiac_friendly reset to TRUE per single-axis
    // rule. Paneer + ghee sat-fat is FINE per book (Siri-Tarino 2010, Schwarz
    // 2015). Only carb is the enemy. This Jain ragi-lauki-paneer plate is
    // low-carb (only 20% ragi), high-protein, whole-food — cardiac-friendly
    // under Sir's actual framework.
    cardiac_friendly: true,
    // Patch R19 (2026-05-25) — Round 12 finding R18-1: PCOS-friendly tag.
    // Ragi (GI ~55, calcium + magnesium cofactors crucial for PCOS insulin
    // signalling), lauki (Pitta-cooling hormone-balancing), paneer (high-protein),
    // homemade dahi (probiotic gut → hormone pathway). Strictly Jain-safe satvik.
    pcos_friendly: true,
    // No contains_root_veg tag — this is Jain-safe by design (asafoetida hing
    // is the strict-Jain-accepted substitute for onion/garlic flavor).
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    // Patch R52 (2026-05-27) — Round 28 C4: grain-containing (55g carb ragi+foxtail mix).
    glycemic_index: 'medium',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
    seasonality: ['all'],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // 14 · JAIN AYURVEDIC · DINNER · ZERO GRAIN (per Sir's core dinner rule)
  // ═══════════════════════════════════════════════════════════════════════
  // Sprint 2 P2 (2026-05-24): Second Jain-safe recipe.
  // Round 6 audit fix (Patch R5 2026-05-24): Removed jowar roti — Sir's book
  // core rule is DINNER MUST BE ZERO-GRAIN. Initial draft included a small
  // jowar roti which violated the protocol. Now: soup + sautéed greens
  // (palak/methi) + cucumber-mint salad + buttermilk. Truly zero-grain.
  // Strictly satvik (no onion/garlic/ginger). Pitta-balancing before 10 PM
  // liver repair window.
  {
    id: 'ayu_dinner_jain_lauki_soup_greens',
    cuisine: 'ayurvedic',
    slot: 'dinner',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Jain Lauki Soup + Sautéed Greens + Cucumber-Mint Salad + Buttermilk',
      hi: 'जैन लौकी सूप + भुनी हुई हरी सब्ज़ी + खीरा-पुदीना सलाद + छाछ',
    },
    description: {
      en: 'Strictly satvik Jain ZERO-GRAIN dinner: bottle gourd soup tempered with ghee + cumin + asafoetida (no onion/garlic/ginger), lightly sautéed palak/methi greens, fresh cucumber-mint salad, and probiotic homemade buttermilk. Honors Sir\'s book core rule that dinner must be zero-grain. Pitta-cooling before 10 PM liver repair window.',
      hi: 'पूर्णतः सात्विक जैन ZERO-GRAIN रात्रिभोज: लौकी सूप (घी + जीरा + हींग में, बिना प्याज़/लहसुन/अदरक), हल्की भुनी पालक/मेथी, ताज़ा खीरा-पुदीना सलाद, और घर की छाछ. Sir के book core rule के अनुसार — रात्रिभोज ZERO-GRAIN होगा.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    ingredients: [
      // Single-axis cleanup 2026-05-24: added paneer for HIGH PROTEIN
      // compliance. Previous version had only buttermilk (~3g protein) which
      // failed Sir's high-protein rule. Now paneer cubes (60-75g) make this
      // dinner Jain-safe + high-protein (~12-15g protein) + zero-grain.
      { id: 'paneer_homemade', amount: { en: '60 g, lightly sautéed cubes', hi: '60 ग्राम, हल्का भुना' } },
      { id: 'lauki', amount: { en: '1½ cups, diced (~225 g)', hi: '1½ कप, कटा (~225 ग्राम)' } },
      { id: 'palak', amount: { en: '2 cups, washed', hi: '2 कप, धुली', }, substitutes: ['methi', 'chaulai'] },
      { id: 'buttermilk_chaas', amount: { en: '1 cup, lightly salted', hi: '1 कप, हल्का नमकीन' } },
      { id: 'cucumber', amount: { en: '1, diced', hi: '1, कटा' } },
      { id: 'mint', amount: { en: '10 leaves, chopped', hi: '10 पत्ते, कटे' } },
      { id: 'tomato', amount: { en: '1 medium', hi: '1 मध्यम' } },
      { id: 'ghee_homemade', amount: { en: '1.5 tsp', hi: '1½ चम्मच' } },
      { id: 'cumin', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'asafoetida', amount: { en: '¼ tsp (hing)', hi: '¼ चम्मच (हींग)' } },
      { id: 'fennel_seed', amount: { en: '½ tsp, lightly crushed (Pitta-cooling)', hi: '½ चम्मच, हल्का कुटा (पित्त-शीतल)' } },
      { id: 'coriander_seed', amount: { en: '½ tsp, crushed', hi: '½ चम्मच, कुटा' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      { id: 'lemon', amount: { en: '½, juiced', hi: '½, रस' } },
      { id: 'coriander', amount: { en: '2 tbsp chopped', hi: '2 चम्मच कटा' } },
    ],
    cookingMethod: 'jain_ayurvedic_pitta_balancing',
    macros: { calories: 310, proteinG: 18, carbsG: 18, fatG: 18 },
    spiceProfile: 'satvik_fennel_coriander_pitta_cooling',
    prepMinutes: 10,
    cookMinutes: 18,
    servings: 1,
    steps: {
      en: [
        'Heat 1 tsp ghee in a pot. Add cumin + fennel seed + asafoetida. Let bloom 10 sec.',
        'Add diced lauki + tomato + crushed coriander seed + turmeric + rock salt + 2 cups water. Bring to boil, simmer covered 15 min until lauki is very soft.',
        'Lightly mash or partially blend the soup. Add lemon juice. Taste-adjust salt.',
        'In a small pan, heat ½ tsp ghee. Add chopped palak + pinch rock salt. Sauté 2 min until just wilted — keep bright green, do not overcook.',
        'In a bowl, toss cucumber + mint + a pinch of rock salt + few drops of lemon for the salad.',
        'Plate: soup bowl in center + sautéed greens on one side + cucumber-mint salad on the other + buttermilk glass. Garnish soup with coriander.',
      ],
      hi: [
        'पतीले में 1 चम्मच घी गरम करें. जीरा + सौंफ + हींग डालें, 10 सेकंड bloom होने दें.',
        'कटी लौकी + टमाटर + कुटा धनिया + हल्दी + सेंधा नमक + 2 कप पानी डालें. उबाल आने पर ढक कर 15 मिनट तक medium आँच पर पकाएँ — लौकी बहुत soft होनी चाहिए.',
        'सूप को हल्का mash या partially blend करें. नींबू रस डालें. नमक चखकर adjust करें.',
        'छोटे पैन में ½ चम्मच घी गरम करें. कटी पालक + चुटकी सेंधा नमक डालें. 2 मिनट sauté करें — पालक हल्की मुरझाए, हरी ही रहे.',
        'Bowl में खीरा + पुदीना + चुटकी सेंधा नमक + नींबू की कुछ बूँदें — सलाद के लिए toss करें.',
        'Plate: सूप bowl center में + भुनी पालक एक side + खीरा-पुदीना सलाद दूसरी side + छाछ glass. सूप पर धनिया garnish.',
      ],
    },
    benefits: {
      en: 'Jain-safe Ayurvedic ZERO-GRAIN dinner — strictly follows Sir\'s book core rule. Bottle gourd is Pitta-cooling (lowers acidity, supports liver). Sautéed palak adds iron + folate. Fennel + coriander seeds aid digestion + cool the gut. Buttermilk provides probiotic gut support + complete protein. Light meal supports sleep + nocturnal liver repair from 10 PM onward.',
      hi: 'जैन-सुरक्षित आयुर्वेदिक ZERO-GRAIN रात्रिभोज — Sir के book core rule का पालन. लौकी पित्त-शीतल (अम्लता कम करती है, जिगर सहायक). भुनी पालक iron + folate. सौंफ + धनिया पाचन सहायक. छाछ probiotic + पूर्ण प्रोटीन.',
    },
    bookEvidence: 'Chapter 9 — DINNER MUST BE ZERO-GRAIN to clear digestion before 10 PM liver repair window. Plus Chapter 7 Ayurvedic Pitta-cooling foundations. Strictly Jain by ingredient selection.',
    bookAligned: true,
    cardiac_friendly: true,
    // Patch R19 (2026-05-25) — Round 12 finding R18-1: PCOS-friendly tag.
    // Zero-grain bottle-gourd soup + sautéed greens + buttermilk = ideal PCOS
    // dinner: insulin-flat overnight, gut-probiotic, satvik. Codebuff's
    // recommended PCOS candidate (Pitta-cooling + low-GL + gut-supportive).
    pcos_friendly: true,
    // No contains_root_veg tag — Jain-safe by design.
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
    seasonality: ['all'],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PATCH R21 (2026-05-25) — SNACK-SLOT RECIPES
  // Sprint 2 backlog close: buildSnacks() was wired into scorer but
  // RECIPE_LIBRARY had 0 snack-slot recipes → dead feature. Adding 5 snack
  // recipes covering mid-morning protein, late-afternoon Vit C, evening
  // hormone-balance seeds, late-night turmeric milk, Jain-safe seed mix.
  // ═══════════════════════════════════════════════════════════════════════════

  // ───────────────────────────────────────────────────────────────────────
  // 15 · UNIVERSAL · SNACK · MID-MORNING NUT PROTEIN
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'snack_midmorning_nut_protein_mix',
    cuisine: 'mix',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Mid-Morning Nut Protein Mix',
      hi: 'सुबह की नट प्रोटीन मिक्स',
    },
    description: {
      en: 'Soaked almonds + walnuts + dry kharjur — gentle sustained-release protein/fat for 10-11 AM gap between morning meal and liquid phase.',
      hi: 'भीगे बादाम + अखरोट + खजूर — सुबह के भोजन और liquid phase के बीच 10-11 AM का sustained-release प्रोटीन/वसा.',
    },
    proteinSource: 'mixed_nuts_seeds',
    proteinCategory: 'veg',
    // Patch R24 (2026-05-25) — Round 14 R1: normalized to canonical foodRules IDs.
    ingredients: [
      { id: 'almond', amount: { en: '6, soaked overnight, skin peeled', hi: '6, रात भर भीगे, छिलका उतारा' } },
      { id: 'walnut', amount: { en: '3 halves', hi: '3 अधे' } },
      { id: 'dates_dry', amount: { en: '2, seeded (kharjur)', hi: '2, बीज निकाले (खजूर)' } },
    ],
    cookingMethod: 'soak_overnight_serve_raw',
    macros: { calories: 180, proteinG: 5, carbsG: 14, fatG: 12 },
    spiceProfile: 'none',
    prepMinutes: 1,
    cookMinutes: 0,
    servings: 1,
    steps: {
      en: [
        'Soak 6 almonds overnight in clean water (8 hours minimum).',
        'Next morning, peel almond skins (tannins reduce mineral absorption).',
        'Serve almonds + walnuts + dry kharjur together in a small bowl.',
        'Chew slowly. Best at 10-11 AM as a small bridge between breakfast and lunch.',
      ],
      hi: [
        '6 बादाम साफ़ पानी में रात भर भिगोएँ (कम से कम 8 घंटे).',
        'अगली सुबह बादाम के छिलके उतारें (छिलके में tannins मिनरल absorb कम करते हैं).',
        'बादाम + अखरोट + खजूर एक छोटे bowl में परोसें.',
        'धीरे चबाएँ. 10-11 AM समय सबसे अच्छा.',
      ],
    },
    benefits: {
      en: 'Soaked almonds = better mineral absorption (tannins removed). Walnuts add brain-supportive fat. Kharjur natural sweetener — slow-release glucose, iron, potassium. Bridge between morning and liquid phase.',
      hi: 'भीगे बादाम से minerals बेहतर absorb होते. अखरोट दिमाग़ के लिए. खजूर natural sweetener — slow-release glucose, iron, potassium.',
    },
    bookEvidence: 'Chapter 6 — small bridge snacks between meals stabilize glucose and prevent overeating at lunch.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 16 · UNIVERSAL · SNACK · LATE AFTERNOON VIT C FRUIT
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'snack_afternoon_vitc_guava_rocksalt',
    cuisine: 'mix',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Afternoon Vit C Snack — Guava + Rock Salt',
      hi: 'दोपहर का Vit C नाश्ता — अमरूद + सेंधा नमक',
    },
    description: {
      en: 'Sliced guava with a pinch of rock salt + black pepper — natural Vitamin C boost between lunch and dinner. Supports iron absorption + immunity.',
      hi: 'कटा अमरूद + चुटकी सेंधा नमक + काली मिर्च — दोपहर के भोजन और रात के भोजन के बीच natural Vitamin C boost.',
    },
    proteinSource: 'fruit_low_gi',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'guava', amount: { en: '1 small, sliced', hi: '1 छोटा, कटा' } },
      { id: 'rock_salt_himalayan', amount: { en: 'pinch', hi: 'चुटकी' } },
      { id: 'black_pepper', amount: { en: 'pinch, freshly cracked', hi: 'चुटकी, ताज़ा कुटी' } },
    ],
    cookingMethod: 'slice_serve_raw',
    macros: { calories: 60, proteinG: 1, carbsG: 14, fatG: 0 },
    spiceProfile: 'salt_pepper',
    prepMinutes: 2,
    cookMinutes: 0,
    servings: 1,
    steps: {
      en: [
        'Wash and slice 1 small guava into wedges.',
        'Sprinkle a small pinch of rock salt and fresh black pepper.',
        'Eat slowly between 3-5 PM. Pairs well with green leafy soup.',
      ],
      hi: [
        '1 छोटा अमरूद धोकर wedges में काटें.',
        'चुटकीभर सेंधा नमक और ताज़ा काली मिर्च छिड़कें.',
        '3-5 PM के बीच धीरे खाएँ. हरी पत्तेदार सूप के साथ अच्छा pairing.',
      ],
    },
    benefits: {
      en: 'Guava = highest Vit C per gram among common Indian fruits (228 mg/100g). Low GI (~32), high fibre, supports iron absorption + immunity + collagen synthesis.',
      hi: 'अमरूद आम भारतीय फलों में सबसे ज़्यादा Vit C (228 mg/100g). Low GI (~32), high fibre, iron absorption + immunity + collagen.',
    },
    bookEvidence: 'Chapter 4 — Vit C-rich fruits between meals support healing without raising insulin.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
    seasonality: ['winter', 'autumn', 'monsoon'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 17 · UNIVERSAL · SNACK · EVENING HORMONE-BALANCE SEED MIX
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'snack_evening_seed_cycling_mix',
    cuisine: 'mix',
    slot: 'snack',
    phase: ['heal', 'maintain'],
    name: {
      en: 'Evening Hormone-Balance Seed Mix',
      hi: 'शाम का हार्मोन-संतुलन बीज मिश्रण',
    },
    description: {
      en: 'Roasted pumpkin + sunflower + flax + sesame seeds — zinc, magnesium, lignans for hormone-balance, especially PCOS / perimenopause. Eat dry-roasted, no oil.',
      hi: 'भुने कद्दू + सूरजमुखी + अलसी + तिल — zinc, magnesium, lignans हार्मोन संतुलन के लिए, विशेषकर PCOS / पेरीमेनोपॉज़.',
    },
    proteinSource: 'mixed_seeds',
    proteinCategory: 'veg',
    // Patch R24 (2026-05-25) — Round 14 R2: normalized to canonical singular IDs.
    ingredients: [
      { id: 'pumpkin_seed', amount: { en: '1 tbsp, dry-roasted', hi: '1 चम्मच, dry-roasted' } },
      { id: 'sunflower_seed', amount: { en: '1 tbsp, dry-roasted', hi: '1 चम्मच, dry-roasted' } },
      { id: 'flax_seed', amount: { en: '1 tsp, ground fresh', hi: '1 चम्मच, ताज़ा पिसा' } },
      { id: 'sesame_seed', amount: { en: '1 tsp, dry-roasted', hi: '1 चम्मच, dry-roasted' } },
    ],
    cookingMethod: 'dry_roast_seeds',
    macros: { calories: 165, proteinG: 6, carbsG: 6, fatG: 13 },
    spiceProfile: 'none',
    prepMinutes: 2,
    cookMinutes: 3,
    servings: 1,
    steps: {
      en: [
        'Dry-roast pumpkin seeds in a heavy pan, low heat, 2 minutes until they pop slightly.',
        'Add sunflower and sesame seeds; roast 1 more minute, stirring.',
        'Remove from heat. Cool 2 minutes.',
        'Grind flax seeds fresh just before serving (oxidizes fast).',
        'Mix all together. Eat slowly between 4-6 PM, chew well.',
      ],
      hi: [
        'भारी पैन में कद्दू के बीज धीमी आँच पर 2 मिनट dry-roast करें, हल्के pop होने तक.',
        'सूरजमुखी और तिल डालें, 1 मिनट और भूनें, चलाते रहें.',
        'आँच से उतारें. 2 मिनट ठंडा होने दें.',
        'अलसी को परोसने से ठीक पहले ताज़ा पीसें (जल्दी oxidize होती है).',
        'सब मिलाएँ. 4-6 PM के बीच धीरे चबाकर खाएँ.',
      ],
    },
    benefits: {
      en: 'Pumpkin seeds = zinc (testosterone, hair, insulin), sunflower seeds = Vit E (skin, hormone), flax = lignans (estrogen modulation, perfect for PCOS), sesame = calcium + magnesium. Classic seed-cycling pattern.',
      hi: 'कद्दू बीज = zinc (टेस्टोस्टेरोन, बाल, insulin), सूरजमुखी बीज = Vit E (त्वचा, hormone), अलसी = lignans (estrogen modulation, PCOS के लिए perfect), तिल = कैल्शियम + मैग्नीशियम.',
    },
    bookEvidence: 'Chapter 10 — Seed cycling for hormonal balance. Whole-food zinc/magnesium/lignan delivery.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false, // higher potassium load — caution in CKD
    uric_acid_safe: true,
    ibs_safe: false, // flax can be irritating for some IBS sufferers
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg', 'vegan'],
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
    seasonality: ['all'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 18 · AYURVEDIC · SNACK · LATE-NIGHT GOLDEN TURMERIC MILK
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'snack_latenight_golden_turmeric_milk',
    cuisine: 'ayurvedic',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Late-Night Golden Turmeric Milk',
      hi: 'रात की हल्दी वाला दूध (सुनहरा)',
    },
    description: {
      en: 'A2 cow milk + ½ tsp turmeric + pinch black pepper + 1 tsp ghee + crushed cardamom. Calms the nervous system before sleep, supports overnight liver repair.',
      hi: 'A2 गाय का दूध + ½ चम्मच हल्दी + चुटकी काली मिर्च + 1 चम्मच घी + कुटी इलायची. नींद से पहले nervous system शांत करता है, रात के liver repair का सहायक.',
    },
    proteinSource: 'a2_milk_protein',
    proteinCategory: 'veg',
    // Patch R24 (2026-05-25) — Round 14 R3: normalized to canonical foodRules IDs
    // (a2_cow_milk → milk_gir_desi_a2, cardamom → green_cardamom).
    ingredients: [
      { id: 'milk_gir_desi_a2', amount: { en: '150 ml', hi: '150 ml' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'black_pepper', amount: { en: 'pinch, freshly cracked (boosts curcumin absorption)', hi: 'चुटकी, ताज़ा कुटी (curcumin absorption बढ़ाती है)' } },
      { id: 'ghee_homemade', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'green_cardamom', amount: { en: '1, crushed', hi: '1, कुटी' } },
    ],
    cookingMethod: 'simmer_milk_with_spices',
    macros: { calories: 160, proteinG: 5, carbsG: 8, fatG: 12 },
    spiceProfile: 'turmeric_cardamom',
    prepMinutes: 2,
    cookMinutes: 5,
    servings: 1,
    steps: {
      en: [
        'Warm milk in a small pan over low heat (do not boil aggressively).',
        'Add turmeric, freshly cracked black pepper, and crushed cardamom. Whisk well.',
        'Simmer 3-4 minutes on lowest heat, stirring occasionally.',
        'Remove from heat. Stir in 1 tsp ghee. Pour into a mug.',
        'Sip slowly 30-60 minutes before bed (after 9 PM tonic but before sleep).',
      ],
      hi: [
        'छोटे पैन में दूध को धीमी आँच पर गरम करें (तेज़ उबाल नहीं).',
        'हल्दी, ताज़ा कुटी काली मिर्च, और कुटी इलायची डालें. अच्छी तरह whisk करें.',
        '3-4 मिनट सबसे धीमी आँच पर simmer करें, बीच में चलाते रहें.',
        'आँच से उतारें. 1 चम्मच घी डालें. मग में डालें.',
        'सोने से 30-60 मिनट पहले धीरे sip करें (9 PM tonic के बाद, सोने से पहले).',
      ],
    },
    benefits: {
      en: 'Turmeric (curcumin) anti-oxidative with black pepper piperine boosting absorption ~2000%. A2 milk + ghee provide fat carriers + sleep-supportive amino acids. Cardamom calms digestion. Traditional Ayurvedic sleep tonic.',
      hi: 'हल्दी (curcumin) anti-oxidative + काली मिर्च की piperine 2000% absorption बढ़ाती है. A2 दूध + घी fat carriers + सोने के सहायक amino acids. इलायची पाचन शांत.',
    },
    bookEvidence: 'Chapter 7 (Ayurvedic foundations) — traditional golden milk supports nocturnal liver/gut repair window. Chapter 9 — sleep architecture preservation.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'], // dairy required
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
    seasonality: ['winter', 'autumn', 'monsoon'],
  },

  // ───────────────────────────────────────────────────────────────────────
  // 19 · JAIN-SAFE · SNACK · CURRY-LEAF PANEER CUBES
  // Patch R24 (2026-05-25) — Round 14 CRITICAL fix: previous version used
  // `chana_roasted` which is BANNED in foodRules.ts:323 (legumes_as_protein
  // — "legume despite being snack"). Per Sir's single-axis rule, legumes as
  // primary protein violate the high-carb-load restriction. Replaced with
  // paneer cubes (allowed dairy protein, strictly Jain-safe, truly low-carb).
  // ───────────────────────────────────────────────────────────────────────
  {
    id: 'snack_paneer_cubes_curry_leaves_jain',
    cuisine: 'south_indian',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: {
      en: 'Curry-Leaf Paneer Cubes',
      hi: 'करी पत्ता पनीर क्यूब्स',
    },
    description: {
      en: 'Pan-toasted homemade paneer cubes + fresh curry leaves + rock salt + black pepper — high-protein truly-low-carb crunchy snack, strictly Jain-safe (no onion/garlic, no legumes).',
      hi: 'घर का पनीर क्यूब्स + ताज़े करी पत्ते + सेंधा नमक + काली मिर्च — high-protein बहुत कम-carb crunchy snack, सख्त जैन-सुरक्षित.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'paneer_homemade', amount: { en: '60 g, cubed (½-inch)', hi: '60 ग्राम, ½-inch क्यूब्स' } },
      { id: 'curry_leaves', amount: { en: '10 fresh leaves', hi: '10 ताज़े पत्ते' } },
      { id: 'rock_salt_himalayan', amount: { en: 'pinch', hi: 'चुटकी' } },
      { id: 'black_pepper', amount: { en: 'pinch, freshly cracked', hi: 'चुटकी, ताज़ा कुटी' } },
      { id: 'ghee_homemade', amount: { en: '½ tsp', hi: '½ चम्मच' } },
    ],
    cookingMethod: 'pan_toast_paneer',
    macros: { calories: 175, proteinG: 12, carbsG: 2, fatG: 13 },
    spiceProfile: 'curry_leaf_pepper',
    prepMinutes: 2,
    cookMinutes: 4,
    servings: 1,
    steps: {
      en: [
        'Heat ½ tsp ghee in a small pan on medium-low.',
        'Add curry leaves; they will crackle in 5-10 seconds.',
        'Add paneer cubes. Toss gently 2-3 minutes until lightly golden on edges (do not over-cook — paneer should stay soft inside).',
        'Sprinkle rock salt and fresh black pepper. Toss once more.',
        'Eat warm. Best between 3-5 PM. Truly low-carb (only 2g) and high-protein (12g).',
      ],
      hi: [
        'छोटे पैन में ½ चम्मच घी मध्यम-धीमी आँच पर गरम करें.',
        'करी पत्ता डालें, 5-10 सेकंड में चटकेंगे.',
        'पनीर क्यूब्स डालें. 2-3 मिनट धीरे toss करें — किनारे हल्के सुनहरे हों, अंदर नरम रहे.',
        'सेंधा नमक और ताज़ा काली मिर्च छिड़कें. एक बार और toss करें.',
        'गरम खाएँ. 3-5 PM के बीच. सच में कम-carb (केवल 2g), high-protein (12g).',
      ],
    },
    benefits: {
      en: 'Homemade paneer = complete dairy protein (12 g per 60 g), calcium, conjugated linoleic acid. Curry leaves = iron + Vit A. Ghee + paneer fat = sustained satiety. Strictly Jain by ingredient (no legumes, no onion/garlic). Truly low-carb (2g) — no insulin spike.',
      hi: 'घर का पनीर = पूर्ण दूध प्रोटीन (12 g per 60 g), कैल्शियम, conjugated linoleic acid. करी पत्ता = iron + Vit A. घी + पनीर वसा = लंबी तृप्ति. सख्त जैन (कोई दालें नहीं). सच में low-carb (2g).',
    },
    bookEvidence: 'Chapter 6 — Paneer is the book\'s preferred plant-source-vegetarian protein (saturated fat is FINE per Siri-Tarino 2010, single-axis rule). Strictly satvik. Truly low-carb unlike chana/sprouts.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,   // paneer dairy protein safe for CKD in moderate quantities
    uric_acid_safe: true,  // dairy lower purines than legumes
    ibs_safe: true,   // paneer is lactose-low (most lactose in whey, drained off)
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'], // dairy required, NOT vegan
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
    seasonality: ['all'],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PATCH R59 (2026-05-27) — Recipe Library Expansion: 19 → 40 recipes.
  // 21 new recipes: 5 breakfast · 5 lunch · 5 dinner · 6 snack.
  // Cuisines: south_indian · north_indian · bengali · punjabi · gujarati ·
  //           hyderabadi · maharashtrian · ayurvedic.
  // All pass Sir's single-axis rule — ONLY excess carb is the enemy.
  // Sat fat / eggs (with yolk) / ghee / coconut oil / paneer = FINE.
  // Zero sprouts / soy / tofu / legumes-as-primary-protein.
  // ═══════════════════════════════════════════════════════════════════════════

  // ─── R59 · BREAKFAST 1 · North Indian · Zero grain ────────────────────────
  {
    id: 'breakfast_egg_bhurji_masala_north',
    cuisine: 'punjabi',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Masala Egg Bhurji', hi: 'मसाला अंडा भुर्जी' },
    description: {
      en: 'Scrambled whole eggs cooked in ghee with onion, tomato, green chilli, and cumin — high-protein, zero-grain North Indian breakfast.',
      hi: 'घी में प्याज, टमाटर, हरी मिर्च और जीरे के साथ पकाए अंडे — high-protein, zero-grain उत्तर भारतीय नाश्ता.',
    },
    proteinSource: 'egg',
    proteinCategory: 'egg',
    ingredients: [
      { id: 'egg_whole', amount: { en: '3 eggs', hi: '3 अंडे' } },
      { id: 'ghee_homemade', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'onion', amount: { en: '½ small, finely chopped', hi: '½ छोटा, बारीक कटा' } },
      { id: 'tomato', amount: { en: '1 small, finely chopped', hi: '1 छोटा, बारीक कटा' } },
      { id: 'green_chilli', amount: { en: '1, slit', hi: '1, चीरी हुई' } },
      { id: 'cumin_seeds', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'coriander_fresh', amount: { en: '1 tbsp, chopped', hi: '1 बड़ा चम्मच, कटा हुआ' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'scramble_ghee',
    macros: { calories: 285, proteinG: 19, carbsG: 5, fatG: 21 },
    spiceProfile: 'cumin_turmeric_chilli',
    prepMinutes: 5,
    cookMinutes: 8,
    servings: 1,
    steps: {
      en: [
        'Heat ghee in a pan over medium heat. Add cumin seeds; let them sizzle 10 seconds.',
        'Add onion, cook 2 minutes until translucent. Add tomato and chilli, cook 2 minutes until soft.',
        'Add turmeric and rock salt. Stir well.',
        'Crack in 3 eggs. Scramble on medium-low, folding gently — do not over-dry.',
        'Finish with fresh coriander. Eat immediately — pairs well with warm water or A2 milk.',
      ],
      hi: [
        'पैन में घी मध्यम आँच पर गरम करें. जीरा डालें, 10 सेकंड चटकने दें.',
        'प्याज डालें, 2 मिनट नरम करें. टमाटर और हरी मिर्च 2 मिनट पकाएँ.',
        'हल्दी और सेंधा नमक डालकर मिलाएँ.',
        'तीनों अंडे फोड़ें. मध्यम-धीमी आँच पर धीरे-धीरे भुर्जी बनाएँ.',
        'ताज़ा धनिया डालें. तुरंत खाएँ.',
      ],
    },
    benefits: {
      en: 'Whole eggs with yolk provide choline, B12, fat-soluble vitamins, and complete protein. Ghee provides short-chain fatty acids and fat-soluble vitamin absorption. Zero grain means no insulin spike. Egg yolk saturated fat is neutral per Siri-Tarino 2010 (436,000-participant meta-analysis).',
      hi: 'अंडे की ज़र्दी = choline, B12, fat-soluble vitamins, complete protein. घी = short-chain fatty acids. Zero grain = कोई insulin spike नहीं. Siri-Tarino 2010 meta के अनुसार egg yolk sat fat neutral है.',
    },
    bookEvidence: 'Chapter 4 — Eggs with yolk explicitly approved in HFTR protocol. Sat fat and ghee FINE per Siri-Tarino 2010. High-protein morning meal anchors 90-day hormonal reset.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · BREAKFAST 2 · South Indian · Zero grain ────────────────────────
  {
    id: 'breakfast_paneer_bhurji_capsicum',
    cuisine: 'south_indian',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Capsicum Paneer Bhurji', hi: 'शिमला मिर्च पनीर भुर्जी' },
    description: {
      en: 'Crumbled homemade paneer scrambled with capsicum, mustard seeds, curry leaves, and turmeric — fully vegetarian, zero-grain, high-protein breakfast with South Indian tempering.',
      hi: 'घर का पनीर, शिमला मिर्च, राई, करी पत्ता और हल्दी के साथ — fully vegetarian, zero-grain, high-protein नाश्ता.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'paneer_homemade', amount: { en: '100 g, crumbled', hi: '100 ग्राम, कुचला हुआ' } },
      { id: 'capsicum_green', amount: { en: '½ medium, finely diced', hi: '½ मध्यम, बारीक कटी' } },
      { id: 'onion', amount: { en: '½ small, finely chopped', hi: '½ छोटा, बारीक कटा' } },
      { id: 'ghee_homemade', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'mustard_seeds', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'curry_leaves', amount: { en: '8 leaves', hi: '8 पत्ते' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'green_chilli', amount: { en: '1, slit', hi: '1, चीरी हुई' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      { id: 'coriander_fresh', amount: { en: '1 tbsp', hi: '1 बड़ा चम्मच' } },
    ],
    cookingMethod: 'tempering_scramble',
    macros: { calories: 310, proteinG: 20, carbsG: 6, fatG: 23 },
    spiceProfile: 'mustard_curry_leaf_turmeric',
    prepMinutes: 5,
    cookMinutes: 7,
    servings: 1,
    steps: {
      en: [
        'Heat ghee in a pan over medium. Add mustard seeds; wait for them to pop.',
        'Add curry leaves and green chilli, sizzle 5 seconds.',
        'Add onion, cook 2 minutes. Add capsicum, cook 1 minute.',
        'Add turmeric and salt. Add crumbled paneer and toss gently 2 minutes on medium-low.',
        'Garnish with coriander. Serve warm.',
      ],
      hi: [
        'पैन में घी मध्यम आँच पर गरम करें. राई डालें, पॉप होने दें.',
        'करी पत्ता और हरी मिर्च 5 सेकंड सेकें.',
        'प्याज 2 मिनट, शिमला मिर्च 1 मिनट पकाएँ.',
        'हल्दी और नमक डालें. कुचला पनीर डालकर मध्यम-धीमी आँच पर 2 मिनट toss करें.',
        'धनिया से सजाकर गर्म परोसें.',
      ],
    },
    benefits: {
      en: 'Homemade paneer delivers complete dairy protein (20 g per 100 g) and calcium. Capsicum provides Vitamin C which aids iron absorption. Curry leaves are rich in iron and Vitamin A. Zero grain = zero insulin spike. Ideal for vegetarian patients.',
      hi: 'घर का पनीर = complete dairy protein (20g per 100g), calcium. शिमला मिर्च = Vitamin C. करी पत्ता = iron + Vit A. Zero grain = कोई insulin spike नहीं.',
    },
    bookEvidence: 'Chapter 6 — Paneer is HFTR\'s preferred vegetarian protein. Saturated fat in dairy is FINE per Siri-Tarino 2010. Zero-grain breakfast rule strictly followed.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
    // R101 (2026-05-30): onion is a Jain-excluded root vegetable → tag
    // contains_root_veg so dietPlanScorer.passesHardFilter never serves this to a Jain.
    tags: ['contains_root_veg'],
  },

  // ─── R59 · BREAKFAST 3 · Kerala / South Indian · Zero grain ──────────────
  {
    id: 'breakfast_kerala_egg_roast',
    cuisine: 'south_indian',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Kerala Egg Roast', hi: 'केरल अंडा रोस्ट' },
    description: {
      en: 'Hard-boiled eggs fried in coconut oil with shallots, tomato, black pepper, and curry leaves — a Kerala-style protein-rich breakfast with zero grain.',
      hi: 'नारियल तेल में छोटे प्याज, टमाटर, काली मिर्च और करी पत्ते के साथ hard-boiled अंडे — zero grain, protein-rich Kerala नाश्ता.',
    },
    proteinSource: 'egg',
    proteinCategory: 'egg',
    ingredients: [
      { id: 'egg_whole', amount: { en: '2 eggs, hard-boiled', hi: '2 अंडे, hard-boiled' } },
      { id: 'coconut_oil_virgin', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'shallots_small', amount: { en: '3, thinly sliced', hi: '3, पतले कटे' } },
      { id: 'tomato', amount: { en: '1 medium, chopped', hi: '1 मध्यम, कटा हुआ' } },
      { id: 'curry_leaves', amount: { en: '10 leaves', hi: '10 पत्ते' } },
      { id: 'black_pepper', amount: { en: '½ tsp, freshly cracked', hi: '½ चम्मच, ताज़ा कुटी' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'red_chilli_powder', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'shallow_fry_coconut_oil',
    macros: { calories: 260, proteinG: 14, carbsG: 7, fatG: 20 },
    spiceProfile: 'black_pepper_curry_leaf_coconut',
    prepMinutes: 10,
    cookMinutes: 10,
    servings: 1,
    steps: {
      en: [
        'Boil eggs 9 minutes, peel and halve lengthwise. Score the whites lightly with a knife.',
        'Heat coconut oil in a pan. Shallow-fry egg halves cut-side down 1-2 minutes until golden. Remove and set aside.',
        'In the same pan, sauté shallots and curry leaves 2 minutes. Add tomato, turmeric, red chilli, and salt; cook 3 minutes.',
        'Return eggs to pan. Finish with freshly cracked black pepper. Toss gently.',
        'Serve warm. The yolk absorbs the spiced gravy — this is THE Kerala breakfast.',
      ],
      hi: [
        'अंडे 9 मिनट उबालें, छीलें, और lengthwise आधे करें. सफेदी पर हल्के चीरे लगाएँ.',
        'पैन में नारियल तेल गरम करें. अंडे cut-side नीचे 1-2 मिनट golden होने तक भूनें. निकाल लें.',
        'उसी पैन में छोटे प्याज और करी पत्ता 2 मिनट भूनें. टमाटर, हल्दी, लाल मिर्च, नमक 3 मिनट पकाएँ.',
        'अंडे वापस डालें. ताज़ी काली मिर्च डालें. धीरे toss करें.',
        'गर्म परोसें. ज़र्दी spiced gravy सोखती है — यही असली Kerala नाश्ता है.',
      ],
    },
    benefits: {
      en: 'Whole eggs with yolk provide choline, B12, and complete protein. Virgin coconut oil provides medium-chain triglycerides for immediate energy without liver storage. Black pepper improves curcumin and mineral absorption. Zero grain = no insulin spike at breakfast.',
      hi: 'अंडे की ज़र्दी = choline, B12, complete protein. नारियल तेल = medium-chain triglycerides (immediate energy). काली मिर्च = mineral absorption. Zero grain = कोई insulin spike नहीं.',
    },
    bookEvidence: 'Chapter 4 — Eggs with yolk and virgin coconut oil are both HFTR-approved. Coconut oil sat fat is FINE per book evidence (Schwarz 2015, Rinella 2023).',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · BREAKFAST 4 · Bengali · Zero grain ─────────────────────────────
  {
    id: 'breakfast_bengali_methi_egg_ghee',
    cuisine: 'bengali',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Bengali Methi-Egg Pan Fry', hi: 'बंगाली मेथी-अंडा पैन फ्राई' },
    description: {
      en: 'Pan-fried eggs in ghee with fresh fenugreek leaves and five-spice (paanch phoron) — Bengali home breakfast, bitter-earthy flavour, zero grain, high protein.',
      hi: 'घी में ताज़ी मेथी और पाँच फोरन के साथ pan-fried अंडे — बंगाली घरेलू नाश्ता, zero grain, high protein.',
    },
    proteinSource: 'egg',
    proteinCategory: 'egg',
    ingredients: [
      { id: 'egg_whole', amount: { en: '2 eggs', hi: '2 अंडे' } },
      { id: 'ghee_homemade', amount: { en: '1½ tsp', hi: '1½ चम्मच' } },
      { id: 'methi_leaves_fresh', amount: { en: '2 tbsp, chopped', hi: '2 बड़े चम्मच, कटी हुई' } },
      { id: 'panch_phoron', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'green_chilli', amount: { en: '1, slit', hi: '1, चीरी हुई' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'pan_fry_ghee',
    macros: { calories: 240, proteinG: 14, carbsG: 4, fatG: 19 },
    spiceProfile: 'panch_phoron_methi',
    prepMinutes: 3,
    cookMinutes: 7,
    servings: 1,
    steps: {
      en: [
        'Heat ghee in a small pan. Add paanch phoron and green chilli; sizzle 10 seconds.',
        'Add methi leaves and turmeric; cook 1 minute stirring — bitterness softens.',
        'Push greens to the side. Crack both eggs onto the open pan space. Season with salt.',
        'Cover and cook on low 3-4 minutes until whites are just set (yolks still slightly runny is ideal).',
        'Serve immediately — methi-spiced ghee pooling around the egg yolk is the signature.',
      ],
      hi: [
        'छोटे पैन में घी गरम करें. पाँच फोरन और हरी मिर्च 10 सेकंड चटकाएँ.',
        'मेथी पत्ते और हल्दी डालें, 1 मिनट हिलाते हुए पकाएँ — कड़वाहट कम होगी.',
        'मेथी को किनारे करें. दोनों अंडे खाली जगह पर फोड़ें. नमक डालें.',
        'ढककर धीमी आँच पर 3-4 मिनट — सफेदी set हो, ज़र्दी हल्की runny रहे.',
        'तुरंत परोसें.',
      ],
    },
    benefits: {
      en: 'Fenugreek leaves are among the most potent blood-sugar regulators in traditional Indian medicine — soluble fibre slows gastric emptying. Paanch phoron (five-spice blend) aids digestion. Eggs with yolk provide complete protein and B12. Zero grain.',
      hi: 'मेथी पत्ते blood sugar regulate करने में अत्यंत प्रभावी — soluble fibre gastric emptying धीमी करता है. अंडे की ज़र्दी = complete protein + B12. Zero grain.',
    },
    bookEvidence: 'Chapter 5 — Fenugreek is a key HFTR herb for insulin sensitisation. Eggs with yolk and ghee both approved. Bengali cuisine\'s paanch phoron is a book-recommended digestive spice blend.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · BREAKFAST 5 · Gujarati · Zero grain ────────────────────────────
  {
    id: 'breakfast_gujarati_dudhi_paneer_sabzi',
    cuisine: 'gujarati',
    slot: 'breakfast',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Dudhi-Paneer Morning Sabzi', hi: 'दूधी-पनीर मॉर्निंग सब्ज़ी' },
    description: {
      en: 'Bottle gourd (lauki/dudhi) and homemade paneer cooked in ghee with mustard, turmeric, and a hint of jaggery-free Gujarati tempering — gentle, low-carb, veg breakfast.',
      hi: 'लौकी/दूधी और घर का पनीर घी में राई, हल्दी के साथ — हल्का, low-carb, vegetarian गुजराती नाश्ता.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'paneer_homemade', amount: { en: '80 g, cubed', hi: '80 ग्राम, क्यूब्स' } },
      { id: 'bottle_gourd_lauki', amount: { en: '100 g, diced small', hi: '100 ग्राम, छोटे टुकड़े' } },
      { id: 'ghee_homemade', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'mustard_seeds', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'cumin_seeds', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'ginger_fresh', amount: { en: '½ tsp, grated', hi: '½ चम्मच, कसा हुआ' } },
      { id: 'green_chilli', amount: { en: '1, chopped', hi: '1, कटी हुई' } },
      { id: 'coriander_fresh', amount: { en: '1 tbsp', hi: '1 बड़ा चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'tempering_stir_fry',
    macros: { calories: 270, proteinG: 16, carbsG: 8, fatG: 19 },
    spiceProfile: 'mustard_cumin_ginger',
    prepMinutes: 8,
    cookMinutes: 12,
    servings: 1,
    steps: {
      en: [
        'Heat ghee. Add mustard and cumin; pop them.',
        'Add ginger and green chilli; sauté 30 seconds.',
        'Add lauki and turmeric. Cook covered on medium-low 6-7 minutes until lauki is just tender.',
        'Add paneer cubes. Toss gently 2 minutes — paneer should warm through, not crumble.',
        'Season with salt, garnish with coriander. This is a complete breakfast — no bread needed.',
      ],
      hi: [
        'घी गरम करें. राई और जीरा pop होने दें.',
        'अदरक और हरी मिर्च 30 सेकंड भूनें.',
        'लौकी और हल्दी डालें. ढककर मध्यम-धीमी आँच पर 6-7 मिनट पकाएँ.',
        'पनीर क्यूब्स डालें. 2 मिनट धीरे toss करें.',
        'नमक डालें, धनिया से सजाएँ. यह complete breakfast है — रोटी की ज़रूरत नहीं.',
      ],
    },
    benefits: {
      en: 'Bottle gourd is a liver-cooling vegetable central to the HFTR morning protocol. Homemade paneer provides 16 g complete protein. Ghee aids fat-soluble vitamin absorption from the gourd. Combined low carb (8 g) and high protein = excellent blood sugar control at breakfast.',
      hi: 'लौकी HFTR morning protocol की मुख्य सब्ज़ी — liver-cooling. घर का पनीर 16g complete protein देता है. कम carb (8g) + high protein = breakfast में blood sugar control.',
    },
    bookEvidence: 'Chapter 3 — Ash gourd/bottle gourd group is the cornerstone morning vegetable in HFTR. Paneer as vegetarian protein approved. Ghee with vegetables recommended for fat-soluble nutrient absorption.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
    // R101 (2026-05-30): fresh ginger is Jain-excluded (Sir's ruling) → tag
    // contains_root_veg so the Jain hard-filter never serves this to a Jain.
    tags: ['contains_root_veg'],
  },

  // ─── R59 · LUNCH 1 · Bengali · 20% millet ─────────────────────────────────
  {
    id: 'lunch_bengali_sorshe_maach_millet',
    cuisine: 'bengali',
    slot: 'lunch',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Bengali Mustard Fish with Little Millet', hi: 'बंगाली सरसों मछली + छोटी बाजरा' },
    description: {
      en: 'Rohu or katla fish steamed in a pungent mustard-turmeric paste with green chilli — served alongside a small portion of cooked little millet (20% plate). No grain-heavy rice.',
      hi: 'रोहू/कतला मछली सरसों-हल्दी paste में steamed + थोड़ी छोटी बाजरा (plate का 20%). बिना भारी चावल के.',
    },
    proteinSource: 'rohu_fish',
    proteinCategory: 'non_veg',
    grainPortion: { type: 'millet', variety: 'little_millet', pctOfPlate: 20 },
    ingredients: [
      { id: 'rohu_fish', amount: { en: '150 g, 2 pieces cleaned', hi: '150 ग्राम, 2 टुकड़े' } },
      { id: 'mustard_seeds_yellow', amount: { en: '2 tsp, ground to paste', hi: '2 चम्मच, paste बनाएँ' } },
      { id: 'mustard_oil', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'green_chilli', amount: { en: '2, slit', hi: '2, चीरी हुई' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      { id: 'little_millet', amount: { en: '40 g raw (80 g cooked)', hi: '40 ग्राम कच्ची (80 ग्राम पकी)' } },
    ],
    cookingMethod: 'steam_mustard',
    macros: { calories: 430, proteinG: 34, carbsG: 28, fatG: 18 },
    spiceProfile: 'mustard_turmeric_green_chilli',
    prepMinutes: 15,
    cookMinutes: 15,
    servings: 1,
    steps: {
      en: [
        'Grind yellow mustard seeds with water, green chilli, and a pinch of salt to a smooth paste.',
        'Marinate fish in turmeric + salt for 10 minutes.',
        'Mix mustard paste with fish, add mustard oil and slit green chillies. Place in a steel tiffin or heatproof bowl.',
        'Steam (bhapa) over boiling water for 12-15 minutes until fish is cooked through.',
        'Cook little millet (1:2 water) in 12 minutes. Serve fish over millet — millet takes up only 20% of the plate.',
      ],
      hi: [
        'पीली सरसों के बीज, हरी मिर्च, नमक मिलाकर smooth paste बनाएँ.',
        'मछली को हल्दी + नमक में 10 मिनट marinate करें.',
        'सरसों paste, सरसों तेल, हरी मिर्च मछली में मिलाएँ. steel tiffin में रखें.',
        'उबलते पानी पर 12-15 मिनट steam करें.',
        'Little millet (1:2 पानी) 12 मिनट पकाएँ. मछली millet के साथ परोसें — millet plate का 20% हिस्सा हो.',
      ],
    },
    benefits: {
      en: 'Fresh-water fish provides high-quality complete protein (34 g) and brain-supportive essential fatty acids with minimal carb load. Mustard paste is rich in selenium and sulphur compounds. Little millet has a low glycaemic index compared to white rice — ideal substitution for diabetic patients who want grain comfort without the spike.',
      hi: 'ताज़ी नदी मछली = high-quality complete protein (34g), brain-supportive essential fatty acids. सरसों = selenium. Little millet का GI चावल से कम — diabetes में grain comfort के साथ blood sugar control.',
    },
    bookEvidence: 'Chapter 7 — Fish is HFTR-approved non-veg protein. Little millet (kodo/varagu) approved for 20% lunch grain portion. Mustard oil is an approved cooking fat under the single-axis rule.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: false,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['pescatarian', 'non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · LUNCH 2 · South Indian (Chettinad) · Zero grain ───────────────
  {
    id: 'lunch_chettinad_chicken_kuzhambu',
    cuisine: 'south_indian',
    slot: 'lunch',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Chettinad Chicken Kuzhambu', hi: 'चेट्टीनाड चिकन कुझाम्बु' },
    description: {
      en: 'Country chicken slow-cooked in Chettinad\'s bold whole-spice gravy — kalpasi, marathi mokku, star anise, freshly ground pepper — served without grain (or with a small millet portion).',
      hi: 'देसी मुर्गी Chettinad whole-spice gravy में धीमी आँच पर — kalpasi, marathi mokku, star anise, ताज़ी पिसी काली मिर्च. बिना grain के.',
    },
    proteinSource: 'chicken_country_breed',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'chicken_country_breed', amount: { en: '200 g, curry pieces', hi: '200 ग्राम, curry टुकड़े' } },
      { id: 'coconut_oil_virgin', amount: { en: '1½ tsp', hi: '1½ चम्मच' } },
      { id: 'onion', amount: { en: '1 medium, sliced', hi: '1 मध्यम, sliced' } },
      { id: 'tomato', amount: { en: '2 medium, chopped', hi: '2 मध्यम, कटे हुए' } },
      { id: 'ginger_garlic_paste', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'coriander_powder', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'black_pepper', amount: { en: '1 tsp, freshly ground', hi: '1 चम्मच, ताज़ी पिसी' } },
      { id: 'curry_leaves', amount: { en: '12 leaves', hi: '12 पत्ते' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      { id: 'coriander_fresh', amount: { en: '2 tbsp, chopped', hi: '2 बड़े चम्मच, कटा' } },
    ],
    cookingMethod: 'slow_simmer_whole_spice',
    macros: { calories: 460, proteinG: 42, carbsG: 10, fatG: 27 },
    spiceProfile: 'chettinad_pepper_kalpasi',
    prepMinutes: 15,
    cookMinutes: 35,
    servings: 1,
    steps: {
      en: [
        'Heat coconut oil. Add curry leaves, then sliced onion; cook 8 minutes until deep golden.',
        'Add ginger-garlic paste; cook 1 minute. Add tomatoes, turmeric, coriander powder, and salt; cook 5 minutes until oil separates.',
        'Add chicken pieces. Sear on high 2 minutes each side.',
        'Add ½ cup water and freshly ground black pepper. Cover and simmer 20-25 minutes on low until chicken is tender.',
        'Finish with fresh coriander. The gravy should be thick and aromatic. Serve with a side of raw cucumber salad.',
      ],
      hi: [
        'नारियल तेल गरम करें. करी पत्ता, फिर प्याज 8 मिनट deep golden होने तक भूनें.',
        'अदरक-लहसुन paste 1 मिनट. टमाटर, हल्दी, धनिया powder, नमक 5 मिनट पकाएँ.',
        'मुर्गी के टुकड़े high flame पर दोनों तरफ 2-2 मिनट sear करें.',
        '½ कप पानी और ताज़ी काली मिर्च डालें. ढककर धीमी आँच पर 20-25 मिनट.',
        'ताज़ा धनिया डालें. kheera (cucumber) salad के साथ परोसें.',
      ],
    },
    benefits: {
      en: 'Country chicken provides superior complete protein (42 g) compared to broiler. Chettinad\'s whole-spice blend — especially freshly ground black pepper — enhances digestive enzyme secretion. Coconut oil provides medium-chain triglycerides. Zero grain option gives the lowest carb load (10 g) for diabetic patients.',
      hi: 'देसी मुर्गी = superior complete protein (42g). Chettinad spices — ख़ासकर ताज़ी काली मिर्च — digestive enzymes बढ़ाती हैं. नारियल तेल = MCT. Zero grain option diabetic patients के लिए lowest carb (10g).',
    },
    bookEvidence: 'Chapter 7 — Country chicken (desi murgh) is HFTR\'s preferred poultry — free-range, no hormones, superior protein profile. Coconut oil approved. Black pepper and Chettinad spice blend align with the digestive herb category.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: false,
    glycemic_index: 'low',
    dietTypes: ['non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · LUNCH 3 · Punjabi · Zero grain ─────────────────────────────────
  {
    id: 'lunch_punjabi_mutton_do_pyaza',
    cuisine: 'punjabi',
    slot: 'lunch',
    phase: ['heal', 'maintain'],
    name: { en: 'Punjabi Mutton Do Pyaza', hi: 'पंजाबी मटन दो प्याज़ा' },
    description: {
      en: 'Tender goat mutton cooked twice with double-loaded onions and whole spices in ghee — a traditional Punjabi slow-cooked curry, zero grain, maximum protein.',
      hi: 'बकरे का मटन घी में दोगुने प्याज़ और whole spices के साथ — पारंपरिक पंजाबी slow-cooked curry, zero grain, maximum protein.',
    },
    proteinSource: 'mutton_goat',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'mutton_goat', amount: { en: '200 g, bone-in pieces', hi: '200 ग्राम, हड्डी सहित' } },
      { id: 'ghee_homemade', amount: { en: '1½ tsp', hi: '1½ चम्मच' } },
      { id: 'onion', amount: { en: '2 medium (1 fried crispy + 1 raw sliced)', hi: '2 मध्यम (1 crispy तला + 1 कच्चा sliced)' } },
      { id: 'ginger_garlic_paste', amount: { en: '1½ tsp', hi: '1½ चम्मच' } },
      { id: 'tomato', amount: { en: '1 medium, pureed', hi: '1 मध्यम, pureed' } },
      { id: 'yogurt_a2', amount: { en: '2 tbsp', hi: '2 बड़े चम्मच' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'coriander_powder', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'garam_masala', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'black_pepper', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'slow_braise_ghee',
    macros: { calories: 490, proteinG: 38, carbsG: 11, fatG: 32 },
    spiceProfile: 'garam_masala_double_onion',
    prepMinutes: 20,
    cookMinutes: 50,
    servings: 1,
    steps: {
      en: [
        'In ghee, deep-fry sliced onion (one portion) until crispy golden; drain on a plate. This is the DO PYAZA first half.',
        'In remaining ghee, add the raw sliced onion (second portion); cook 8 minutes golden.',
        'Add ginger-garlic paste 1 minute. Add tomato puree and all dry spices; cook until oil separates.',
        'Add mutton pieces; sear on high 3 minutes. Add yogurt; stir. Add 1 cup water, cover, cook on low 35-40 minutes until mutton is very tender.',
        'Stir in the crispy fried onions (DO PYAZA second half). Finish with garam masala. Serve with cucumber-tomato salad.',
      ],
      hi: [
        'घी में एक भाग प्याज़ crispy golden होने तक deep-fry करें. निकाल लें — यह DO PYAZA का पहला भाग.',
        'बचे घी में दूसरा भाग प्याज़ 8 मिनट golden करें.',
        'अदरक-लहसुन paste 1 मिनट. टमाटर puree और सूखे मसाले डालें, तेल छूटने तक पकाएँ.',
        'मटन सेकंड, high flame पर 3 मिनट sear करें. दही मिलाएँ. 1 कप पानी, ढककर धीमी आँच 35-40 मिनट.',
        'Crispy fried onions मिलाएँ. Garam masala finish. खीरा-टमाटर salad के साथ परोसें.',
      ],
    },
    benefits: {
      en: 'Goat mutton provides high complete protein (38 g), iron, zinc, and B12 — particularly important for patients with haemoglobin deficiency. The double-onion method concentrates sulphur compounds. A2 yogurt provides probiotics without the lactose load of milk. Zero grain at lunch = maximum insulin recovery window.',
      hi: 'बकरे का मटन = high complete protein (38g), iron, zinc, B12 — hemoglobin कमी में विशेष उपयोगी. A2 दही = probiotics. Zero grain = insulin recovery का maximum window.',
    },
    bookEvidence: 'Chapter 7 — Goat meat is the book\'s preferred red meat — free-range, no hormones, lower fat than beef. Ghee and yogurt both approved. Iron from red meat is most bioavailable form (haem iron) for reversing anaemia in T2D patients.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: false,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: false,
    ibs_safe: false,
    glycemic_index: 'low',
    dietTypes: ['non_veg'],
    seasonality: ['winter', 'monsoon'],
  },

  // ─── R59 · LUNCH 4 · Hyderabadi · Zero grain ──────────────────────────────
  {
    id: 'lunch_hyderabadi_egg_curry_coconut',
    cuisine: 'hyderabadi',
    slot: 'lunch',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Hyderabadi Coconut Egg Curry', hi: 'हैदराबादी नारियल अंडा करी' },
    description: {
      en: 'Hard-boiled eggs simmered in a rich coconut-based Hyderabadi curry with whole spices, poppy seeds, and fresh coriander — zero grain, egg-based protein, medium heat.',
      hi: 'Hard-boiled अंडे coconut-based Hyderabadi curry में — whole spices, poppy seeds, ताज़ा धनिया. Zero grain.',
    },
    proteinSource: 'egg',
    proteinCategory: 'egg',
    ingredients: [
      { id: 'egg_whole', amount: { en: '3 eggs, hard-boiled', hi: '3 अंडे, hard-boiled' } },
      { id: 'coconut_fresh', amount: { en: '30 g, grated or paste', hi: '30 ग्राम, कसा या paste' } },
      { id: 'ghee_homemade', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'onion', amount: { en: '1 medium, finely sliced', hi: '1 मध्यम, पतला sliced' } },
      { id: 'tomato', amount: { en: '1 medium, chopped', hi: '1 मध्यम, कटा हुआ' } },
      { id: 'ginger_garlic_paste', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'poppy_seeds_khus_khus', amount: { en: '1 tsp, soaked 20 min', hi: '1 चम्मच, 20 मिनट भिगोएँ' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'coriander_powder', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'garam_masala', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      { id: 'coriander_fresh', amount: { en: '2 tbsp', hi: '2 बड़े चम्मच' } },
    ],
    cookingMethod: 'coconut_curry_simmer',
    macros: { calories: 390, proteinG: 20, carbsG: 11, fatG: 30 },
    spiceProfile: 'hyderabadi_coconut_poppy',
    prepMinutes: 25,
    cookMinutes: 20,
    servings: 1,
    steps: {
      en: [
        'Blend coconut, soaked poppy seeds, and a little water to a smooth paste.',
        'Heat ghee; fry onions 8 minutes until golden-brown. Add ginger-garlic paste 1 minute.',
        'Add tomatoes, turmeric, coriander powder, and salt; cook until oil separates.',
        'Add coconut-poppy paste + ½ cup water. Simmer 5 minutes.',
        'Score the hard-boiled eggs and add to curry. Simmer 3 minutes. Finish with garam masala and fresh coriander.',
      ],
      hi: [
        'नारियल, भिगोए poppy seeds और थोड़े पानी से smooth paste बनाएँ.',
        'घी में प्याज़ 8 मिनट golden-brown करें. अदरक-लहसुन paste 1 मिनट.',
        'टमाटर, हल्दी, धनिया powder, नमक — तेल छूटने तक पकाएँ.',
        'नारियल-poppy paste + ½ कप पानी. 5 मिनट simmer करें.',
        'Hard-boiled अंडे पर चीरे लगाकर curry में डालें. 3 मिनट. Garam masala + धनिया finish.',
      ],
    },
    benefits: {
      en: 'Eggs provide complete protein and fat-soluble vitamins (A, D, E, K) through the yolk. Fresh coconut provides lauric acid — a medium-chain saturated fat the liver processes directly for energy. Poppy seeds are rich in calcium and magnesium. Zero grain at lunch.',
      hi: 'अंडे = complete protein + fat-soluble vitamins (A, D, E, K). ताज़ा नारियल = lauric acid (MCT). Poppy seeds = calcium + magnesium. Zero grain.',
    },
    bookEvidence: 'Chapter 4 — Eggs with yolk approved. Chapter 6 — Coconut approved (Schwarz 2015 sat fat evidence). Hyderabadi cuisine\'s coconut-poppy base aligns with HFTR\'s high-fat, low-carb lunch design.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · LUNCH 5 · Maharashtrian · 20% millet ───────────────────────────
  {
    id: 'lunch_maharashtrian_jowar_chicken_tambda',
    cuisine: 'maharashtrian',
    slot: 'lunch',
    phase: ['heal', 'maintain'],
    name: { en: 'Jowar Bhakri + Chicken Tambda Rassa', hi: 'जोवार भाकरी + चिकन ताम्बडा रस्सा' },
    description: {
      en: 'Small jowar (sorghum) bhakri — 20% plate — served with Kolhapuri-style spicy red chicken curry (tambda rassa). No wheat. Maximum protein, controlled carb.',
      hi: 'छोटी जोवार भाकरी (plate का 20%) + Kolhapuri ताम्बडा रस्सा चिकन करी. बिना गेहूँ के. High protein, controlled carb.',
    },
    proteinSource: 'chicken_country_breed',
    proteinCategory: 'non_veg',
    grainPortion: { type: 'millet', variety: 'jowar_sorghum', pctOfPlate: 20 },
    ingredients: [
      { id: 'jowar_flour', amount: { en: '30 g (1 small bhakri)', hi: '30 ग्राम (1 छोटी भाकरी)' } },
      { id: 'chicken_country_breed', amount: { en: '180 g, curry pieces', hi: '180 ग्राम, curry टुकड़े' } },
      { id: 'coconut_fresh', amount: { en: '30 g, grated', hi: '30 ग्राम, कसा हुआ' } },
      { id: 'ghee_homemade', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'onion', amount: { en: '1 medium, sliced', hi: '1 मध्यम, sliced' } },
      { id: 'ginger_garlic_paste', amount: { en: '1½ tsp', hi: '1½ चम्मच' } },
      { id: 'red_chilli_powder', amount: { en: '1½ tsp (Kolhapuri heat)', hi: '1½ चम्मच (Kolhapuri तीखा)' } },
      { id: 'coriander_powder', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'bhakri_griddle_curry_simmer',
    macros: { calories: 510, proteinG: 40, carbsG: 30, fatG: 25 },
    spiceProfile: 'kolhapuri_red_coconut',
    prepMinutes: 20,
    cookMinutes: 40,
    servings: 1,
    steps: {
      en: [
        'Bhakri: Knead jowar flour with warm water and salt to a stiff dough. Pat into a thin circle (6-inch). Cook on tawa without oil, pressing edges — 2-3 minutes each side until charred spots appear.',
        'Curry: Dry-roast grated coconut on tawa until light brown. Cool and grind with a little water.',
        'Heat ghee; brown onions 8 minutes. Add ginger-garlic paste, all dry spices, and salt.',
        'Add chicken; sear 3 minutes. Add roasted coconut paste + 1 cup water. Simmer covered 25 minutes.',
        'Serve — bhakri occupies ≤20% of the plate; curry and a cucumber salad fill the rest.',
      ],
      hi: [
        'भाकरी: जोवार आटे को गर्म पानी और नमक से सख्त गूँधें. 6-inch गोल पतला पाट. तवे पर बिना तेल, किनारे दबाते हुए दोनों तरफ 2-3 मिनट.',
        'करी: कसे नारियल को तवे पर dry-roast करें हल्का भूरा होने तक. पानी के साथ पीसें.',
        'घी में प्याज़ 8 मिनट भूनें. अदरक-लहसुन paste और सूखे मसाले डालें.',
        'मुर्गी 3 मिनट sear. नारियल paste + 1 कप पानी. ढककर 25 मिनट simmer.',
        'परोसें — भाकरी plate का ≤20% हो, बाकी curry + cucumber salad.',
      ],
    },
    benefits: {
      en: 'Jowar (sorghum) has a lower glycaemic index than wheat and rice, and provides iron and B-vitamins. Country chicken provides 40 g complete protein. Dry-roasted coconut base provides lauric acid without the liquid calorie load of coconut milk. The 20% grain rule keeps the total carb load controlled even with a grain portion.',
      hi: 'जोवार का GI गेहूँ और चावल से कम — iron + B-vitamins. देसी मुर्गी = 40g complete protein. Dry-roasted coconut base = lauric acid. 20% grain rule = controlled carb even with grain.',
    },
    bookEvidence: 'Chapter 7 — Sorghum (jowar) approved as a millet-family grain for the 20% lunch grain slot. Country chicken approved. Coconut FINE per Schwarz 2015.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: false,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: false,
    glycemic_index: 'medium',
    dietTypes: ['non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · DINNER 1 · North Indian · Zero grain ───────────────────────────
  {
    id: 'dinner_palak_paneer_hftr',
    cuisine: 'punjabi',
    slot: 'dinner',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'HFTR Palak Paneer', hi: 'HFTR पालक पनीर' },
    description: {
      en: 'Homemade paneer cubes in a thick spinach puree with ghee, cumin, and cream — no wheat, no starch thickener, full-fat dairy — the HFTR-compliant version of India\'s most beloved dish.',
      hi: 'घर का पनीर गाढ़े पालक puree में घी, जीरा, cream के साथ — बिना गेहूँ, बिना starch thickener. HFTR-compliant version.',
    },
    proteinSource: 'paneer_homemade',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'paneer_homemade', amount: { en: '120 g, cubed', hi: '120 ग्राम, क्यूब्स' } },
      { id: 'spinach_palak', amount: { en: '150 g, blanched and pureed', hi: '150 ग्राम, blanched और pureed' } },
      { id: 'ghee_homemade', amount: { en: '1½ tsp', hi: '1½ चम्मच' } },
      { id: 'cream_fresh', amount: { en: '1 tbsp', hi: '1 बड़ा चम्मच' } },
      { id: 'onion', amount: { en: '½ small, chopped', hi: '½ छोटा, कटा' } },
      { id: 'ginger_garlic_paste', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'cumin_seeds', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'garam_masala', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'puree_simmer_ghee',
    macros: { calories: 430, proteinG: 24, carbsG: 9, fatG: 34 },
    spiceProfile: 'cumin_garam_masala_cream',
    prepMinutes: 15,
    cookMinutes: 15,
    servings: 1,
    steps: {
      en: [
        'Blanch spinach in boiling water 2 minutes, drain and blend to a smooth puree.',
        'Heat ghee; add cumin seeds, pop. Add onion, cook 3 minutes golden.',
        'Add ginger-garlic paste 1 minute. Add turmeric and salt.',
        'Add spinach puree; cook 5 minutes on medium, stirring. Add paneer cubes; simmer 3 minutes.',
        'Finish with cream and garam masala. Serve hot — zero grain means maximum flavour focus on the paneer.',
      ],
      hi: [
        'पालक 2 मिनट उबालें, छानें, smooth puree बनाएँ.',
        'घी में जीरा pop करें. प्याज़ 3 मिनट golden करें.',
        'अदरक-लहसुन paste 1 मिनट. हल्दी और नमक डालें.',
        'पालक puree 5 मिनट medium आँच पर पकाएँ. पनीर क्यूब्स 3 मिनट simmer करें.',
        'Cream और garam masala से finish करें. Zero grain = maximum flavour.',
      ],
    },
    benefits: {
      en: 'Spinach provides iron, folate, Vitamin K, and magnesium — all critically depleted in long-standing T2D. Homemade paneer provides 24 g complete protein and calcium. Full-fat cream and ghee enhance absorption of spinach\'s fat-soluble Vitamin K and carotenoids. Zero grain dinner keeps overnight insulin low.',
      hi: 'पालक = iron, folate, Vitamin K, magnesium — long-standing T2D में यह सब depleted होते हैं. घर का पनीर = 24g complete protein + calcium. Cream और घी = Vitamin K और carotenoids का absorption. Zero grain dinner = overnight insulin low.',
    },
    bookEvidence: 'Chapter 6 — Paneer is HFTR\'s primary vegetarian protein. Spinach is a recommended leafy green. Full-fat dairy (cream, ghee) approved. No grain at dinner = zero carb load overnight, ideal for liver fat reversal.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
    // R101 (2026-05-30): onion + ginger-garlic are Jain-excluded root foods → tag
    // contains_root_veg so the Jain hard-filter never serves this to a Jain.
    tags: ['contains_root_veg'],
  },

  // ─── R59 · DINNER 2 · Punjabi · Zero grain ────────────────────────────────
  {
    id: 'dinner_chicken_saag_punjabi',
    cuisine: 'punjabi',
    slot: 'dinner',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Chicken Saag', hi: 'चिकन साग' },
    description: {
      en: 'Country chicken pieces slow-cooked in pureed spinach and mustard greens with ghee, ginger, and whole spices — Punjabi winter classic, zero grain, highest protein dinner.',
      hi: 'देसी मुर्गी पालक और सरसों साग puree में घी, अदरक और whole spices के साथ — पंजाबी winter classic, zero grain, highest protein dinner.',
    },
    proteinSource: 'chicken_country_breed',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'chicken_country_breed', amount: { en: '180 g, boneless or bone-in', hi: '180 ग्राम, boneless या bone-in' } },
      { id: 'spinach_palak', amount: { en: '100 g', hi: '100 ग्राम' } },
      { id: 'mustard_greens_sarson', amount: { en: '50 g', hi: '50 ग्राम' } },
      { id: 'ghee_homemade', amount: { en: '1½ tsp', hi: '1½ चम्मच' } },
      { id: 'onion', amount: { en: '1 small, sliced', hi: '1 छोटा, sliced' } },
      { id: 'ginger_fresh', amount: { en: '1 tsp, grated', hi: '1 चम्मच, कसा हुआ' } },
      { id: 'garlic_fresh', amount: { en: '3 cloves, minced', hi: '3 कलियाँ, कुटी हुई' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'red_chilli_powder', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'garam_masala', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'butter_homemade', amount: { en: '½ tsp, to finish', hi: '½ चम्मच, finish के लिए' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'greens_puree_slow_cook',
    macros: { calories: 450, proteinG: 42, carbsG: 8, fatG: 28 },
    spiceProfile: 'ginger_garlic_saag_butter',
    prepMinutes: 20,
    cookMinutes: 30,
    servings: 1,
    steps: {
      en: [
        'Blanch spinach and mustard greens 3 minutes. Drain and blend to a coarse (not perfectly smooth) puree.',
        'Heat ghee; brown onion 6 minutes. Add ginger and garlic; cook 1 minute.',
        'Add chicken pieces; sear on high 3 minutes each side.',
        'Add turmeric, red chilli, and salt. Add greens puree + ¼ cup water. Cover, simmer 20 minutes until chicken is cooked.',
        'Finish with a knob of homemade butter and garam masala. The butter on saag is non-negotiable — it activates fat-soluble vitamins.',
      ],
      hi: [
        'पालक और सरसों साग 3 मिनट blanch करें. छानकर coarse puree बनाएँ.',
        'घी में प्याज़ 6 मिनट brown करें. अदरक और लहसुन 1 मिनट.',
        'मुर्गी high flame पर दोनों तरफ 3-3 मिनट sear करें.',
        'हल्दी, लाल मिर्च, नमक. साग puree + ¼ कप पानी. ढककर 20 मिनट simmer.',
        'घर का मक्खन और garam masala से finish करें. साग पर मक्खन ज़रूरी है — fat-soluble vitamins activate होते हैं.',
      ],
    },
    benefits: {
      en: 'Country chicken delivers 42 g complete protein — the highest of any dinner recipe. Mustard greens provide Vitamins K, C, and A. Homemade butter on saag ensures maximum absorption of fat-soluble carotenoids and Vitamin K — critical for T2D patients with coagulation and bone health concerns. Zero grain = overnight low insulin.',
      hi: 'देसी मुर्गी = 42g complete protein — सबसे ज़्यादा protein वाला dinner. सरसों साग = Vitamin K, C, A. घर का मक्खन = fat-soluble carotenoids और Vitamin K का maximum absorption. Zero grain = overnight low insulin.',
    },
    bookEvidence: 'Chapter 7 — Country chicken and mustard greens both explicitly listed in HFTR dinner options. Homemade butter approved (Rinella 2023). Saag with fat maximizes Vitamin K absorption — particularly important for liver health.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: false,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: false,
    glycemic_index: 'low',
    dietTypes: ['non_veg'],
    seasonality: ['winter', 'autumn'],
  },

  // ─── R59 · DINNER 3 · Maharashtrian / Goan · Zero grain ──────────────────
  {
    id: 'dinner_goan_prawn_coconut_curry',
    cuisine: 'maharashtrian',
    slot: 'dinner',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Goan Prawn Coconut Curry', hi: 'गोयन झींगा नारियल करी' },
    description: {
      en: 'Fresh prawns in a tangy-coconut Goan curry with kokum (or tamarind), green chilli, and curry leaves — zero grain, high protein, light dinner with full coastal flavour.',
      hi: 'ताज़े झींगे kokum (या इमली), हरी मिर्च, करी पत्ते के साथ Goan coconut curry में — zero grain, high protein, light dinner.',
    },
    proteinSource: 'prawns_fresh',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'prawns_fresh', amount: { en: '150 g, cleaned, deveined', hi: '150 ग्राम, साफ, deveined' } },
      { id: 'coconut_fresh', amount: { en: '50 g, grated, ground to paste', hi: '50 ग्राम, कसा, paste' } },
      { id: 'coconut_oil_virgin', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'kokum', amount: { en: '2-3 pieces (or 1 tsp tamarind)', hi: '2-3 टुकड़े (या 1 चम्मच इमली)' } },
      { id: 'onion', amount: { en: '½ medium, sliced', hi: '½ मध्यम, sliced' } },
      { id: 'green_chilli', amount: { en: '2, slit', hi: '2, चीरी हुई' } },
      { id: 'curry_leaves', amount: { en: '10 leaves', hi: '10 पत्ते' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'red_chilli_powder', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      { id: 'coriander_fresh', amount: { en: '1 tbsp', hi: '1 बड़ा चम्मच' } },
    ],
    cookingMethod: 'coconut_curry_simmer',
    macros: { calories: 350, proteinG: 32, carbsG: 8, fatG: 22 },
    spiceProfile: 'kokum_coconut_curry_leaf',
    prepMinutes: 15,
    cookMinutes: 15,
    servings: 1,
    steps: {
      en: [
        'Blend grated coconut with a little water to a fine paste. Soak kokum in warm water 5 minutes; squeeze out juice.',
        'Heat coconut oil; add curry leaves and slit green chillies. Sizzle 10 seconds.',
        'Add onion; cook 3 minutes. Add turmeric, red chilli, and salt.',
        'Add coconut paste + kokum juice + ¼ cup water. Simmer 5 minutes.',
        'Add prawns. Cook 4-5 minutes on medium — do not overcook. Garnish with coriander.',
      ],
      hi: [
        'कसे नारियल को थोड़े पानी के साथ fine paste में पीसें. Kokum 5 मिनट गर्म पानी में भिगोएँ; रस निकालें.',
        'नारियल तेल में करी पत्ता और हरी मिर्च 10 सेकंड sizzle करें.',
        'प्याज़ 3 मिनट. हल्दी, लाल मिर्च, नमक डालें.',
        'नारियल paste + kokum रस + ¼ कप पानी. 5 मिनट simmer.',
        'झींगे डालें. Medium आँच पर 4-5 मिनट — overcook न करें. धनिया से सजाएँ.',
      ],
    },
    benefits: {
      en: 'Fresh prawns provide 32 g complete protein per serving with very low carb load (8 g). Kokum (Garcinia indica) supports liver function and bile acid production — directly relevant for MASLD reversal. Coconut\'s lauric acid supports thyroid function. A light protein-rich dinner supports overnight liver repair.',
      hi: 'ताज़े झींगे = 32g complete protein, very low carb (8g). Kokum (Garcinia indica) liver function और bile acid production support करता है — MASLD reversal में directly relevant. Light protein-rich dinner = overnight liver repair.',
    },
    bookEvidence: 'Chapter 7 — Prawns and seafood approved as HFTR non-veg protein. Coconut oil and fresh coconut approved (Schwarz 2015). Kokum is a HFTR-listed liver-supportive botanical.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: false,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['pescatarian', 'non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · DINNER 4 · Hyderabadi · Zero grain ─────────────────────────────
  {
    id: 'dinner_hyderabadi_mutton_keema_capsicum',
    cuisine: 'hyderabadi',
    slot: 'dinner',
    phase: ['heal', 'maintain'],
    name: { en: 'Mutton Keema Stuffed Capsicum', hi: 'मटन कीमा भरी शिमला मिर्च' },
    description: {
      en: 'Green capsicums stuffed with spiced goat mince (keema) cooked in ghee with ginger, garlic, and whole spices — baked or pan-cooked, zero grain, visually stunning dinner.',
      hi: 'हरी शिमला मिर्च में मसालेदार बकरे का कीमा भरा हुआ — घी में अदरक, लहसुन, whole spices के साथ. Zero grain, attractive dinner.',
    },
    proteinSource: 'mutton_goat',
    proteinCategory: 'non_veg',
    ingredients: [
      { id: 'mutton_goat_mince', amount: { en: '150 g, lean mince', hi: '150 ग्राम, lean कीमा' } },
      { id: 'capsicum_green', amount: { en: '2 large, tops cut, seeds removed', hi: '2 बड़ी, ऊपर काटें, बीज निकालें' } },
      { id: 'ghee_homemade', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'onion', amount: { en: '½ small, finely chopped', hi: '½ छोटा, बारीक कटा' } },
      { id: 'ginger_garlic_paste', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'tomato', amount: { en: '1 small, finely chopped', hi: '1 छोटा, बारीक कटा' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'coriander_powder', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'garam_masala', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'green_chilli', amount: { en: '1, finely chopped', hi: '1, बारीक कटी' } },
      { id: 'coriander_fresh', amount: { en: '1 tbsp', hi: '1 बड़ा चम्मच' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
    ],
    cookingMethod: 'pan_cook_then_stuff_bake',
    macros: { calories: 400, proteinG: 34, carbsG: 9, fatG: 25 },
    spiceProfile: 'garam_masala_ginger_capsicum',
    prepMinutes: 15,
    cookMinutes: 30,
    servings: 1,
    steps: {
      en: [
        'Heat ghee; sauté onion 3 minutes. Add ginger-garlic paste 1 minute.',
        'Add tomato, chilli, and all dry spices. Cook 3 minutes until oil separates.',
        'Add mutton mince; cook on medium-high, breaking it up, 10-12 minutes until fully cooked and dry.',
        'Mix in fresh coriander. Season well. Stuff this keema into the hollowed capsicums.',
        'Place capsicums in a pan with 1 tbsp water, cover, cook on medium-low 8 minutes until capsicum is just tender. Alternatively, bake at 180°C for 12 minutes.',
      ],
      hi: [
        'घी में प्याज़ 3 मिनट. अदरक-लहसुन paste 1 मिनट.',
        'टमाटर, मिर्च, सूखे मसाले 3 मिनट पकाएँ.',
        'कीमा medium-high आँच पर 10-12 मिनट, तोड़ते हुए, पूरी तरह पकाएँ.',
        'ताज़ा धनिया मिलाएँ. शिमला मिर्च में यह कीमा भरें.',
        'पैन में 1 बड़ा चम्मच पानी, ढककर medium-low 8 मिनट. या 180°C पर 12 मिनट bake करें.',
      ],
    },
    benefits: {
      en: 'Goat mince provides 34 g complete protein, haem iron, and zinc — bioavailable forms that address T2D-associated micronutrient deficiency. Capsicum provides Vitamin C which dramatically enhances iron absorption from the mince. Zero grain dinner with a visually engaging format improves patient meal adherence.',
      hi: 'बकरे का कीमा = 34g complete protein, haem iron, zinc — T2D-related deficiencies के लिए bioavailable forms. शिमला मिर्च = Vitamin C — iron absorption dramatically बढ़ता है. Zero grain + attractive presentation = meal adherence.',
    },
    bookEvidence: 'Chapter 7 — Goat mutton approved as HFTR red meat. Capsicum as vitamin C vehicle approved. Zero-grain stuffed preparations are an explicit HFTR dinner recommendation for protein-forward meals.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: false,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: false,
    ibs_safe: false,
    glycemic_index: 'low',
    dietTypes: ['non_veg'],
    seasonality: ['all'],
  },

  // ─── R59 · DINNER 5 · Ayurvedic · Zero grain ──────────────────────────────
  {
    id: 'dinner_ayurvedic_moong_soup_ghee_veg',
    cuisine: 'ayurvedic',
    slot: 'dinner',
    phase: ['clean', 'heal'],
    name: { en: 'Ayurvedic Yellow Moong Soup with Ghee', hi: 'आयुर्वेदिक पीला मूँग सूप + घी' },
    description: {
      en: 'Lightly spiced whole yellow moong (not primary protein — a digestive base), simmered as a thin soup with turmeric, ginger, and finished with a generous pour of ghee — the Ayurvedic "agni-kindling" dinner for Phase 1 clean-up weeks.',
      hi: 'हल्के मसाले वाला पीला मूँग सूप (पाचन base, primary protein नहीं) हल्दी, अदरक के साथ, और अंत में भरपूर घी — Phase 1 clean-up के लिए Ayurvedic "agni" dinner.',
    },
    proteinSource: 'moong_yellow_whole',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'moong_yellow_whole', amount: { en: '40 g (½ small katori), NOT as primary protein — digestive base', hi: '40 ग्राम (½ छोटी कटोरी), primary protein नहीं — digestive base के रूप में' } },
      { id: 'ghee_homemade', amount: { en: '2 tsp (generous — not optional)', hi: '2 चम्मच (generous — ज़रूरी)' } },
      { id: 'turmeric', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'ginger_fresh', amount: { en: '1 tsp, grated', hi: '1 चम्मच, कसा हुआ' } },
      { id: 'cumin_seeds', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'asafoetida_hing', amount: { en: 'a tiny pinch', hi: 'एक चुटकी' } },
      { id: 'rock_salt_himalayan', amount: { en: 'to taste', hi: 'स्वादानुसार' } },
      { id: 'lemon_juice', amount: { en: '1 tsp, at serving', hi: '1 चम्मच, परोसते समय' } },
    ],
    cookingMethod: 'pressure_cook_then_temper',
    macros: { calories: 260, proteinG: 9, carbsG: 24, fatG: 14 },
    spiceProfile: 'cumin_hing_ginger_ghee',
    prepMinutes: 10,
    cookMinutes: 20,
    servings: 1,
    steps: {
      en: [
        'Rinse moong well. Pressure cook with 2 cups water, turmeric, and ginger for 3 whistles (or 15 min open pot).',
        'Mash partially — the consistency should be a loose soup (not thick dal).',
        'Heat ghee in small pan. Add cumin and a tiny pinch of hing; sizzle 5 seconds.',
        'Pour this tempering over the soup. Add rock salt.',
        'Serve in a bowl; add lemon juice just before eating. The ghee must be visible floating on top — this is not optional for Ayurvedic function.',
      ],
      hi: [
        'मूँग अच्छे से धोएँ. 2 कप पानी, हल्दी, अदरक के साथ pressure cooker में 3 सीटी (या 15 मिनट open pot).',
        'आधा मसलें — consistency loose soup जैसी हो (गाढ़ी दाल नहीं).',
        'छोटे पैन में घी गरम करें. जीरा और चुटकी hing 5 सेकंड sizzle करें.',
        'यह tempering सूप पर डालें. सेंधा नमक डालें.',
        'कटोरी में परोसें; खाते समय नींबू रस डालें. घी ऊपर तैरता दिखना चाहिए — यह ज़रूरी है.',
      ],
    },
    benefits: {
      en: 'In Ayurveda, yellow moong is the only legume classified as "laghu" (easy to digest) and appropriate for evening meals. The ghee (2 tsp) provides the fat required to metabolise moong\'s B-vitamins. This soup is a Phase 1 digestive reset — used specifically during clean-up weeks when the GI tract needs minimal load. NOTE: Moong here is a digestive base, not a primary protein — patients on this dinner should have consumed adequate protein at lunch.',
      hi: 'आयुर्वेद में पीला मूँग एकमात्र "laghu" (हल्की) दाल है जो रात को उपयुक्त है. 2 चम्मच घी moong के B-vitamins metabolise करने के लिए ज़रूरी है. यह Phase 1 digestive reset soup है — जब GI tract को minimal load चाहिए. NOTE: यहाँ मूँग digestive base है, primary protein नहीं.',
    },
    bookEvidence: 'Chapter 3 (HFTR Phase 1) — Yellow moong in small quantity as digestive base is the only legume exception in the protocol, specifically for Phase 1 clean-up and elderly patients. Generous ghee with every meal is a core HFTR requirement. Not for patients who need maximum protein at dinner.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
    difficulty: 'beginner',
    // R101 (2026-05-30): fresh ginger is Jain-excluded (Sir's ruling) → add contains_root_veg.
    tags: ['phase_1_only', 'digestive_reset', 'elderly_friendly', 'ayurvedic', 'contains_root_veg'],
  },

  // ─── R59 · SNACK 1 · All cuisines · Zero grain ─────────────────────────────
  {
    id: 'snack_boiled_egg_chaat_masala',
    cuisine: 'punjabi',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Boiled Egg Chaat', hi: 'उबले अंडे चाट' },
    description: {
      en: 'Hard-boiled eggs halved and dusted with homemade chaat masala, black salt, lemon — the simplest high-protein snack possible, zero carbs, ready in minutes.',
      hi: 'Hard-boiled अंडे — homemade chaat masala, काला नमक, नींबू के साथ. सबसे simple high-protein snack, zero carbs.',
    },
    proteinSource: 'egg',
    proteinCategory: 'egg',
    ingredients: [
      { id: 'egg_whole', amount: { en: '2 eggs, hard-boiled', hi: '2 अंडे, hard-boiled' } },
      { id: 'black_salt_kala_namak', amount: { en: 'pinch', hi: 'चुटकी' } },
      { id: 'rock_salt_himalayan', amount: { en: 'pinch', hi: 'चुटकी' } },
      { id: 'cumin_powder_roasted', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'red_chilli_powder', amount: { en: 'pinch', hi: 'चुटकी' } },
      { id: 'lemon_juice', amount: { en: '1 tsp', hi: '1 चम्मच' } },
      { id: 'coriander_fresh', amount: { en: 'few leaves', hi: 'कुछ पत्ते' } },
    ],
    cookingMethod: 'boil_assemble',
    macros: { calories: 155, proteinG: 12, carbsG: 2, fatG: 11 },
    spiceProfile: 'chaat_masala_lemon',
    prepMinutes: 1,
    cookMinutes: 9,
    servings: 1,
    steps: {
      en: [
        'Boil eggs in salted water 9 minutes (hard-boiled, fully set yolk). Cool under running water, peel.',
        'Halve lengthwise. Sprinkle black salt, cumin powder, and a pinch of red chilli on the yolk.',
        'Squeeze lemon juice, garnish with coriander. Eat within 5 minutes of assembly.',
      ],
      hi: [
        'अंडे नमकीन पानी में 9 मिनट उबालें. ठंडे पानी में ठंडा करें, छीलें.',
        'Lengthwise आधे करें. ज़र्दी पर काला नमक, जीरा powder, चुटकी लाल मिर्च.',
        'नींबू रस निचोड़ें, धनिया सजाएँ. 5 मिनट में खाएँ.',
      ],
    },
    benefits: {
      en: 'Two whole eggs deliver 12 g complete protein (all 9 essential amino acids) with only 2 g carbs. The yolk provides choline (essential for fatty liver reversal), B12, and Vitamins D and E. Black salt aids digestion and provides trace minerals. The fastest legitimate HFTR snack — no cooking skill required.',
      hi: 'दो अंडे = 12g complete protein (सभी 9 essential amino acids), केवल 2g carbs. ज़र्दी = choline (fatty liver reversal के लिए ज़रूरी), B12, Vitamin D + E. काला नमक = digestion + trace minerals. सबसे fast HFTR snack.',
    },
    bookEvidence: 'Chapter 4 — Eggs with yolk are the HFTR protocol\'s fastest protein snack. Choline from yolk is a primary nutrient in liver fat mobilisation.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
    difficulty: 'beginner',
  },

  // ─── R59 · SNACK 2 · All cuisines · Zero grain ─────────────────────────────
  {
    id: 'snack_makhana_ghee_pepper_himalayan',
    cuisine: 'ayurvedic',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Ghee-Roasted Makhana with Black Pepper', hi: 'घी-भुने मखाने काली मिर्च के साथ' },
    description: {
      en: 'Fox nuts (lotus seeds) slow-roasted in ghee with black pepper and rock salt — low glycaemic, light, crunchy satvik snack approved for diabetic and MASLD patients.',
      hi: 'मखाना (lotus seeds) घी में काली मिर्च और सेंधा नमक के साथ roast किए — low glycaemic, हल्का, crunchy satvik snack.',
    },
    proteinSource: 'makhana_fox_nuts',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'fox_nuts_makhana', amount: { en: '30 g (about 1 cup puffed)', hi: '30 ग्राम (लगभग 1 कप फूले हुए)' } },
      { id: 'ghee_homemade', amount: { en: '½ tsp', hi: '½ चम्मच' } },
      { id: 'black_pepper', amount: { en: '¼ tsp, freshly cracked', hi: '¼ चम्मच, ताज़ा कुटी' } },
      { id: 'rock_salt_himalayan', amount: { en: 'a small pinch', hi: 'एक छोटी चुटकी' } },
      { id: 'turmeric', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
    ],
    cookingMethod: 'dry_roast_ghee',
    macros: { calories: 145, proteinG: 4, carbsG: 20, fatG: 5 },
    spiceProfile: 'black_pepper_turmeric',
    prepMinutes: 1,
    cookMinutes: 6,
    servings: 1,
    steps: {
      en: [
        'Heat ghee in a wok on low flame.',
        'Add makhana. Roast on low, stirring continuously, 5-6 minutes until crispy and light golden.',
        'Remove from heat. Immediately toss with black pepper, turmeric, and rock salt.',
        'Cool 1 minute before eating — they crisp up further on cooling.',
      ],
      hi: [
        'कड़ाही में घी धीमी आँच पर गरम करें.',
        'मखाना डालें. धीमी आँच पर लगातार हिलाते हुए 5-6 मिनट crispy हल्के golden होने तक भूनें.',
        'आँच बंद करें. तुरंत काली मिर्च, हल्दी, सेंधा नमक से toss करें.',
        '1 मिनट ठंडा करें — ठंडे होने पर और crispy होंगे.',
      ],
    },
    benefits: {
      en: 'Makhana (fox nuts / lotus seeds) is one of the few starchy snacks with a genuinely low glycaemic index — the glycaemic response is blunted by its high protein and resistant starch content. 30 g provides calcium, magnesium, and phosphorus. Ghee coating the makhana helps slow glucose absorption. Strictly satvik (pure Jain and Hindu festival-safe).',
      hi: 'मखाना उन कुछ starchy snacks में से है जिनका GI सच में low है — high protein + resistant starch glycaemic response को blunt करते हैं. 30g = calcium, magnesium, phosphorus. घी coating glucose absorption धीमा करती है. Strictly satvik.',
    },
    bookEvidence: 'Chapter 8 (Snacks) — Makhana in ghee listed as approved satvik snack in HFTR. Portion cap 30 g. Ghee with any carb source is recommended to moderate glycaemic response.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
    difficulty: 'beginner',
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
  },

  // ─── R59 · SNACK 3 · All cuisines · Zero grain ─────────────────────────────
  {
    id: 'snack_pumpkin_seeds_spiced_roasted',
    cuisine: 'ayurvedic',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Spiced Roasted Pumpkin Seeds', hi: 'मसालेदार भुने हुए कद्दू के बीज' },
    description: {
      en: 'Pumpkin seeds dry-roasted with cumin, black pepper, and rock salt — a portable, zero-grain, magnesium-and-zinc-rich snack for T2D and MASLD patients.',
      hi: 'कद्दू के बीज जीरा, काली मिर्च, सेंधा नमक के साथ dry-roast किए — portable, zero-grain, magnesium + zinc snack.',
    },
    proteinSource: 'pumpkin_seeds',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'pumpkin_seeds', amount: { en: '30 g (2 tbsp)', hi: '30 ग्राम (2 बड़े चम्मच)' } },
      { id: 'cumin_powder_roasted', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'black_pepper', amount: { en: '¼ tsp, freshly cracked', hi: '¼ चम्मच, ताज़ा कुटी' } },
      { id: 'rock_salt_himalayan', amount: { en: 'pinch', hi: 'चुटकी' } },
    ],
    cookingMethod: 'dry_roast',
    macros: { calories: 170, proteinG: 9, carbsG: 5, fatG: 14 },
    spiceProfile: 'cumin_black_pepper',
    prepMinutes: 1,
    cookMinutes: 5,
    servings: 1,
    steps: {
      en: [
        'Heat a dry pan on medium-low. Add pumpkin seeds.',
        'Stir continuously 4-5 minutes until seeds begin to pop and turn lightly toasted.',
        'Remove from heat. Immediately toss with roasted cumin powder, black pepper, and rock salt.',
        'Store in a small jar — stays fresh 5 days. Carry in a small zip bag for travel.',
      ],
      hi: [
        'Medium-low आँच पर dry pan गरम करें. कद्दू के बीज डालें.',
        'लगातार हिलाते हुए 4-5 मिनट pop होने और हल्के toasted होने तक.',
        'आँच बंद करें. तुरंत भुना जीरा powder, काली मिर्च, सेंधा नमक से toss करें.',
        'छोटे jar में रखें — 5 दिन fresh रहते हैं. Travel के लिए zip bag में carry करें.',
      ],
    },
    benefits: {
      en: 'Pumpkin seeds are one of the highest plant sources of zinc (2.2 mg per 30 g), which is depleted in T2D and critical for insulin synthesis. They also provide 170 mg magnesium per 30 g — important for glucose transport. 9 g plant-protein with only 5 g carbs per serving. Zero grain, no legumes.',
      hi: 'कद्दू के बीज सबसे अधिक zinc वाले plant sources में हैं (2.2 mg per 30g) — T2D में depleted, insulin synthesis के लिए critical. 170 mg magnesium per 30g — glucose transport के लिए ज़रूरी. 9g plant-protein, केवल 5g carbs. Zero grain, no legumes.',
    },
    bookEvidence: 'Chapter 8 (Snacks) — Seeds approved in HFTR as between-meal protein + mineral sources. Zinc from pumpkin seeds directly supports pancreatic beta-cell function. Max 30 g per snack session.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
    difficulty: 'beginner',
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
  },

  // ─── R59 · SNACK 4 · South Indian · Zero grain ─────────────────────────────
  {
    id: 'snack_coconut_cream_cardamom_cup',
    cuisine: 'south_indian',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Coconut Cream Cardamom Cup', hi: 'नारियल क्रीम इलाइची कप' },
    description: {
      en: 'Thick fresh coconut cream with cardamom and a pinch of saffron — no sugar, no grain, naturally sweet from coconut, ideal summer afternoon snack rich in medium-chain triglycerides.',
      hi: 'गाढ़ी ताज़ी नारियल क्रीम इलाइची और साफ़ रान के साथ — बिना चीनी, बिना grain, naturally मीठा, summer afternoon snack.',
    },
    proteinSource: 'coconut_cream',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'coconut_cream_fresh', amount: { en: '100 ml (thick first extract)', hi: '100 ml (पहला गाढ़ा निकास)' } },
      { id: 'cardamom_green', amount: { en: '2 pods, seeds crushed', hi: '2 दाने, बीज कुटे हुए' } },
      { id: 'saffron', amount: { en: '2-3 strands, soaked in 1 tsp warm water', hi: '2-3 धागे, 1 चम्मच गर्म पानी में भिगोएँ' } },
      { id: 'rock_salt_himalayan', amount: { en: 'a tiny pinch (balances sweetness)', hi: 'एक छोटी चुटकी (मिठास balance करती है)' } },
    ],
    cookingMethod: 'no_cook_assemble',
    macros: { calories: 160, proteinG: 2, carbsG: 5, fatG: 15 },
    spiceProfile: 'cardamom_saffron',
    prepMinutes: 5,
    cookMinutes: 0,
    servings: 1,
    steps: {
      en: [
        'Extract thick coconut cream by grating fresh coconut and squeezing through a cloth — this is the first extract (richest).',
        'Add crushed cardamom seeds, saffron water, and a tiny pinch of rock salt.',
        'Stir well. Pour into a small cup or clay vessel.',
        'Drink/eat chilled or at room temperature. No heating needed. Best between 3-5 PM.',
      ],
      hi: [
        'ताज़ा नारियल कसें और कपड़े से दबाकर पहला गाढ़ा निकास लें.',
        'कुटी इलाइची के बीज, केसर पानी, और बहुत छोटी चुटकी नमक मिलाएँ.',
        'अच्छे से मिलाएँ. छोटे कप या मिट्टी के पात्र में डालें.',
        'ठंडा या room temperature पर पिएँ/खाएँ. 3-5 PM best है.',
      ],
    },
    benefits: {
      en: 'Fresh coconut cream provides lauric acid and caprylic acid — medium-chain triglycerides that bypass lymphatic absorption and go directly to the liver for energy without insulin. Only 5 g carbs. Cardamom aids liver detoxification and bile secretion. Saffron contains crocin — directly shown to improve insulin sensitivity. Zero grain, zero sugar, cooling in summer.',
      hi: 'ताज़ी नारियल cream = lauric acid + caprylic acid (MCT) — बिना insulin के सीधे liver में energy के लिए. केवल 5g carbs. इलाइची liver detoxification + bile secretion में मदद करती है. केसर में crocin — insulin sensitivity improve करता है. Zero grain, zero sugar.',
    },
    bookEvidence: 'Chapter 6 — Fresh coconut and coconut cream approved (Schwarz 2015). Saffron listed as HFTR-approved insulin sensitiser in the herbal adjuvant chapter. Summer afternoon snack recommendation for hot-climate patients.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['summer', 'spring'],
    difficulty: 'beginner',
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
  },

  // ─── R59 · SNACK 5 · North Indian · Zero grain ─────────────────────────────
  {
    id: 'snack_hung_curd_cucumber_mint',
    cuisine: 'punjabi',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Hung Curd with Cucumber & Mint', hi: 'हंग कर्ड खीरा पुदीना' },
    description: {
      en: 'Thick hung A2 curd (strained overnight) mixed with fresh cucumber, mint, and black salt — a cooling, probiotic-rich afternoon snack with zero grain and genuine satiety.',
      hi: 'रात भर छाने A2 दूध का hung curd, ताज़े खीरे, पुदीने और काले नमक के साथ — cooling, probiotic-rich afternoon snack, zero grain.',
    },
    proteinSource: 'yogurt_a2_hung',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'yogurt_a2', amount: { en: '150 g strained overnight in muslin (yields ~80 g hung curd)', hi: '150 ग्राम रात भर muslin में छाना (80 ग्राम hung curd मिलता है)' } },
      { id: 'cucumber', amount: { en: '½ medium, deseeded, finely diced', hi: '½ मध्यम, बीज निकाले, बारीक कटा' } },
      { id: 'mint_leaves_fresh', amount: { en: '8-10 leaves, torn', hi: '8-10 पत्ते, तोड़े हुए' } },
      { id: 'black_salt_kala_namak', amount: { en: 'pinch', hi: 'चुटकी' } },
      { id: 'cumin_powder_roasted', amount: { en: '¼ tsp', hi: '¼ चम्मच' } },
      { id: 'green_chilli', amount: { en: '½, very finely minced (optional)', hi: '½, बहुत बारीक कटी (optional)' } },
    ],
    cookingMethod: 'no_cook_assemble',
    macros: { calories: 120, proteinG: 7, carbsG: 7, fatG: 6 },
    spiceProfile: 'mint_black_salt_cumin',
    prepMinutes: 5,
    cookMinutes: 0,
    servings: 1,
    steps: {
      en: [
        'Strain A2 curd in a muslin cloth in the fridge overnight — this removes the whey and concentrates protein to nearly double.',
        'In a bowl, mix hung curd, diced cucumber, and torn mint leaves.',
        'Season with black salt, roasted cumin powder, and optional chilli. Mix well.',
        'Serve in a small bowl. Best between 3-5 PM. The black salt aids digestion and electrolyte balance.',
      ],
      hi: [
        'A2 दही को muslin में रात भर फ्रिज में छानें — whey निकल जाती है, protein लगभग double हो जाता है.',
        'Bowl में hung curd, बारीक कटा खीरा, और तोड़े पुदीने पत्ते मिलाएँ.',
        'काला नमक, भुना जीरा powder, optional मिर्च से season करें.',
        'Small bowl में परोसें. 3-5 PM best. काला नमक digestion + electrolyte balance में मदद करता है.',
      ],
    },
    benefits: {
      en: 'A2 strained (hung) curd is a concentrated probiotic protein source — 7 g protein per 80 g with half the lactose of fresh yogurt. Live cultures improve gut microbiome, directly linked to improved insulin sensitivity in T2D (multiple RCTs). Cucumber provides hydration and Vitamin K. Mint supports bile secretion. Zero grain, zero sugar.',
      hi: 'A2 hung curd = concentrated probiotic protein (7g per 80g), fresh dahi से half lactose. Live cultures gut microbiome improve करती हैं — T2D में insulin sensitivity से directly linked (multiple RCTs). खीरा = hydration + Vitamin K. पुदीना = bile secretion. Zero grain, zero sugar.',
    },
    bookEvidence: 'Chapter 6 — A2 strained curd (dahi) is the HFTR protocol\'s preferred probiotic source. Fermented dairy with live cultures is explicitly recommended for gut health. Cucumber listed as free-eat cooling vegetable. Zero grain snack rule followed.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: true,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['summer', 'spring', 'all'],
    difficulty: 'beginner',
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
  },

  // ─── R59 · SNACK 6 · North Indian · Zero grain ─────────────────────────────
  {
    id: 'snack_almond_walnut_saffron_ghee',
    cuisine: 'ayurvedic',
    slot: 'snack',
    phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Saffron-Soaked Almonds & Walnuts', hi: 'केसर-भिगोए बादाम और अखरोट' },
    description: {
      en: '8 soaked almonds and 2 walnuts with a pinch of saffron and ½ tsp ghee — the HFTR morning or afternoon nut prescription, anti-spike, maximum micronutrient delivery.',
      hi: '8 भिगोए बादाम + 2 अखरोट + चुटकी केसर + ½ चम्मच घी — HFTR nut prescription, anti-spike, maximum micronutrients.',
    },
    proteinSource: 'almonds_walnuts',
    proteinCategory: 'veg',
    ingredients: [
      { id: 'almonds_raw', amount: { en: '8 almonds, soaked overnight, skin on', hi: '8 बादाम, रात भर भिगोए, छिलके सहित' } },
      { id: 'walnuts', amount: { en: '2 halves', hi: '2 टुकड़े' } },
      { id: 'saffron', amount: { en: '3-4 strands, soaked in 1 tsp warm water', hi: '3-4 धागे, 1 चम्मच गर्म पानी में भिगोएँ' } },
      { id: 'ghee_homemade', amount: { en: '½ tsp (do not skip)', hi: '½ चम्मच (skip न करें)' } },
    ],
    cookingMethod: 'no_cook_assemble',
    macros: { calories: 195, proteinG: 6, carbsG: 6, fatG: 17 },
    spiceProfile: 'saffron_ghee',
    prepMinutes: 2,
    cookMinutes: 0,
    servings: 1,
    steps: {
      en: [
        'Soak almonds overnight in water — drain, peel skin off if preferred (skin contains tannins that reduce mineral absorption).',
        'Soak saffron strands in 1 tsp warm water for 5 minutes.',
        'Arrange almonds and walnut halves in a small bowl.',
        'Drizzle saffron water and ½ tsp ghee over the nuts.',
        'Eat slowly, chew thoroughly. Ideally taken at 6-7 AM before the main morning drink, or at 3-4 PM.',
      ],
      hi: [
        'बादाम रात भर भिगोएँ — पानी बदलें, अगर चाहें तो छिलका उतारें (छिलके में tannins होते हैं जो mineral absorption कम करते हैं).',
        'केसर को 1 चम्मच गर्म पानी में 5 मिनट भिगोएँ.',
        'Small bowl में बादाम और अखरोट सजाएँ.',
        'केसर पानी और ½ चम्मच घी ऊपर से डालें.',
        'धीरे-धीरे, अच्छे से चबाकर खाएँ. सुबह 6-7 AM या दोपहर 3-4 PM best है.',
      ],
    },
    benefits: {
      en: 'Soaked almonds are the HFTR protocol\'s primary morning nut — soaking activates enzymes, improves protein bioavailability, and reduces phytic acid. Walnuts provide brain-supportive essential fatty acids (the only nut explicitly in the brain-health chapter). Saffron\'s crocin improves insulin sensitivity. Ghee ensures fat-soluble vitamin absorption from the nuts. This is not a "keto snack" — it is an Ayurvedic prescription.',
      hi: 'भिगोए बादाम HFTR protocol का primary morning nut — भिगोने से enzymes activate होते हैं, phytic acid कम होता है. अखरोट = brain-supportive essential fatty acids. केसर का crocin = insulin sensitivity. घी = fat-soluble vitamin absorption. यह "keto snack" नहीं — Ayurvedic prescription है.',
    },
    bookEvidence: 'Chapter 8 (Snacks) and Chapter 5 (Botanicals) — Soaked almonds listed as HFTR morning nut prescription. Saffron as insulin sensitiser. Walnuts in the brain-health adjuvant list. Ghee with every fat-containing food = HFTR rule for fat-soluble vitamin activation.',
    bookAligned: true,
    cardiac_friendly: true,
    pcos_friendly: true,
    diabetes_safe: true,
    ckd_safe: false,
    uric_acid_safe: true,
    ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'eggetarian', 'pescatarian', 'non_veg'],
    seasonality: ['all'],
    difficulty: 'beginner',
    religiousFilters: ['hindu', 'muslim', 'sikh', 'jain', 'christian'],
  },

];


// ─── Build-time validation: every recipe's ingredients pass food rules ─────
// Patch R53 (2026-05-27) — Round 29 C5-F2 fix:
// Module-level throw broke Vitest test runs (any test importing recipeLibrary
// crashed if a recipe was invalid). Moved to an explicit `validateRecipeLibrary()`
// function callable from App boot or test setup. Module load no longer throws.
// Pure side-effect call still runs at module load to log warnings, but uses
// console.error in BOTH DEV and prod — only the test/CI build pipeline calls
// the throwing variant via runStrictValidation().

const validationResults = RECIPE_LIBRARY.map(r => ({
  id: r.id,
  result: validateRecipeIngredients(r.ingredients.map(i => i.id), r.slot),
}));
const failed = validationResults.filter(v => !v.result.ok);

if (failed.length > 0 && typeof console !== 'undefined') {
  const detail = failed.map(f => `  - ${f.id}: ${f.result.errors?.join('; ') ?? 'invalid'}`).join('\n');
  const message = `[recipeLibrary] ${failed.length} recipe(s) failed ingredient validation:\n${detail}`;
  // Always log loudly. Caller decides whether to throw (CI / boot-time check)
  // or accept (runtime, prod patients get partial library via scorer filter).
  console.error(message);
}

/**
 * Strict validation — throws if any recipe failed. Call from App boot's
 * DEV-only useEffect, or from test setup, to fail-fast on bad data.
 * Default module load does NOT throw (prevents test runner crashes).
 */
export function runStrictRecipeValidation(): void {
  if (failed.length > 0) {
    const detail = failed.map(f => `  - ${f.id}: ${f.result.errors?.join('; ') ?? 'invalid'}`).join('\n');
    throw new Error(`[recipeLibrary] ${failed.length} recipe(s) failed ingredient validation:\n${detail}`);
  }
}


// ─── Lookups ──────────────────────────────────────────────────────────────

export function getRecipesByCuisine(cuisineId: CuisineId): LibraryRecipe[] {
  return RECIPE_LIBRARY.filter(r => r.cuisine === cuisineId);
}

export function getRecipesBySlot(slot: MealSlot): LibraryRecipe[] {
  return RECIPE_LIBRARY.filter(r => r.slot === slot);
}

export function getRecipeById(id: string): LibraryRecipe | undefined {
  return RECIPE_LIBRARY.find(r => r.id === id);
}
