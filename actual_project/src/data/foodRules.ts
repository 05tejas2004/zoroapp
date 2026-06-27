// ─────────────────────────────────────────────────────────────────────────────
// foodRules.ts — Single source of truth for ALLOWED + BANNED foods.
//
// Every recipe in `recipeLibrary.ts` MUST validate against these lists.
// Dr. Srinivas Patel Punyala's "Heal From The Root" clinical protocol.
//
// CORE RULES (locked):
//   - Morning + Dinner = ZERO grain (carbs from vegetables only)
//   - Lunch = 20% grain (millets only, no wheat/white rice)
//   - NO peanuts (legume, highest carb of all "nuts")
//   - NO sprouts (dal carbs); use MICROGREENS instead
//   - NO soy/tofu (phytoestrogen — especially restricted for females)
//   - Root vegetable WHITELIST only: carrot, radish, onion, garlic, ginger
//   - NO GMO / lab-grown / factory-made / preserved / ready-to-eat foods
// ─────────────────────────────────────────────────────────────────────────────

export const ALLOWED_FOODS = {
  /** All leafy greens are permitted unrestricted. */
  leafy_greens: [
    'palak',           // spinach
    'spinach_palak',   // alternative ID for spinach
    'methi',           // fenugreek leaves
    'methi_leaves_fresh', // alternative ID for fenugreek leaves
    'sarson',          // mustard greens
    'mustard_greens_sarson', // alternative ID for mustard greens
    'bathua',          // chenopodium / fat hen
    'chaulai',         // amaranth leaves
    'drumstick_leaves',
    'dill',            // sua bhaji
    'curry_leaves',
    'mint',            // pudina
    'mint_leaves_fresh', // alternative ID for mint
    'coriander',       // dhaniya
    'coriander_fresh', // alternative ID for coriander
    'radish_leaves',
    'spring_onion_greens',
    'kale',
    'arugula',
    'lettuce_all_varieties',
    'cabbage',
    'red_cabbage',
    'bok_choy',
    'swiss_chard',
  ],

  /** Above-ground vegetables — unrestricted unless flagged. */
  vegetables: [
    'cauliflower',
    'broccoli',
    'brussels_sprouts',
    'lauki',           // bottle gourd
    'bottle_gourd_lauki', // alternative ID for lauki
    'tinda',           // round gourd
    'parwal',          // pointed gourd
    'karela',          // bitter gourd
    'tori',            // ridge gourd
    'bhindi',          // okra
    'capsicum_green',
    'capsicum_red',
    'capsicum_yellow',
    'tomato',
    'brinjal_purple',
    'brinjal_green',
    'mushroom_button',
    'mushroom_shiitake',
    'mushroom_oyster',
    'cucumber',
    'snake_gourd',
    'ash_gourd',       // petha — book signature
    'pumpkin',         // limited portions for diabetic
    'zucchini',
    'green_beans',
    'french_beans',
    'cluster_beans',   // gawar
    'flat_beans',      // sem
    'asparagus',
    'artichoke',
    'olives_black',
    'olives_green',
    'celery',
    'fennel_bulb',
    'leek',
    'kohlrabi',        // ganth gobhi
    'coconut_fresh',   // fresh coconut pieces
    'coconut_cream_fresh', // fresh coconut cream
    'shallots_small',  // choti pyaz / sambar onions
  ],

  /** Root vegetables — STRICT WHITELIST. All others banned. */
  root_vegetables_LIMITED: [
    'carrot',
    'radish',
    'onion',
    'garlic',
    'garlic_fresh',  // alternative ID for garlic
    'ginger',
  ],

  /** Vegetarian protein sources. */
  proteins_veg: [
    'paneer_homemade',     // PREFER homemade over factory
    'dahi_homemade',
    'curd_set_homemade',
    'probiotic_milk',
    'buttermilk_chaas',
    'eggs',
    'egg_whole',       // alternative ID for whole eggs
    'microgreens_mustard',
    'microgreens_radish',
    'microgreens_fenugreek',
    'microgreens_sunflower',
    'microgreens_pea',
    'microgreens_broccoli',
    'cheese_natural_unprocessed', // feta, mozzarella di bufala (natural)
    'cream_fresh',     // fresh malai / cream
    'fox_nuts_makhana', // fox nuts — low-carb protein snack
    'moong_yellow_whole', // whole yellow moong dal — used in Ayurvedic soup base (small quantity)
    'yogurt_a2',       // A2 yogurt — alternative ID for dahi_homemade
  ],

  /** Non-vegetarian protein sources. Rotate day-by-day. */
  proteins_nonveg: [
    'chicken_country',
    'chicken_country_breed', // alternative ID for country chicken
    'chicken_organic',
    'fish_freshwater',      // rohu, katla
    'fish_marine',          // pomfret, surmai
    'rohu_fish',            // specific freshwater fish
    'mutton_goat',
    'mutton_goat_mince',    // minced goat meat / keema
    'eggs',
    'prawns_shrimp',        // limited (cholesterol)
    'prawns_fresh',         // alternative ID for fresh prawns
    'crab',
  ],

  /** Nuts — STRICTLY EXCLUDE peanuts (legume, not a nut). */
  nuts: [
    'almond',
    'almonds_raw',   // alternative ID for raw almonds
    'walnut',
    'walnuts',       // alternative ID for walnuts
    'pistachio',
    'cashew_limited',       // 4-6 pieces/serving max for diabetic
    'hazelnut',
    'pecan',
    'brazil_nut',
    'macadamia',
    'pine_nut',
  ],

  seeds: [
    'flax_seed',
    'chia_seed',
    'pumpkin_seed',
    'pumpkin_seeds',   // alternative ID for pumpkin seeds
    'sunflower_seed',
    'sesame_seed',
    'hemp_seed',
    'poppy_seed',           // khus-khus
    'poppy_seeds_khus_khus', // alternative ID for poppy seeds
    'fenugreek_seed',       // methi dana
  ],

  /** Millets — LUNCH SLOT ONLY (20% of plate by volume). */
  millets_lunch_only: [
    'foxtail_millet',       // kangni
    'kodo_millet',
    'barnyard_millet',      // sanwa
    'little_millet',        // kutki
    'proso_millet',         // chena
    'pearl_millet',         // bajra
    'finger_millet',        // ragi
    'sorghum',              // jowar
    'jowar_flour',          // jowar in flour form
  ],

  /** Cooking fats — cold-pressed only. */
  fats: [
    'ghee_homemade',        // gold standard
    'cold_pressed_coconut_oil',
    'coconut_oil_virgin',   // alternative ID for virgin coconut oil
    'cold_pressed_mustard_oil',
    'mustard_oil',          // cold-pressed mustard oil
    'cold_pressed_sesame_oil',
    // Patch R38 (2026-05-25) — A4.6 groundnut oil decision DOCUMENTED:
    // Per Sir's locked single-axis rule, what matters is CARB LOAD not legume origin.
    // Cold-pressed groundnut OIL = ~100% fat, ~0g carb → ALIGNED with single-axis rule.
    // Whole groundnut/peanut = ~16g carb/100g → BANNED below (legume + carb load).
    // Peanut butter = ~13-22g carb + processed → BANNED below.
    // "_limited" suffix means: usable as cooking fat but ghee/coconut/mustard preferred
    // (groundnut oil has higher omega-6 ratio which the book de-emphasises). Andhra
    // cuisine traditionally uses it; we honour that as a regional default in cuisines.ts.
    'cold_pressed_groundnut_oil_limited',
    'extra_virgin_olive_oil',              // for Mediterranean-style olive-forward recipes
    'butter_unsalted_homemade',
    'butter_homemade',      // alternative ID for homemade butter
    'a2_cow_ghee',
  ],

  /** Whole spices — all permitted. NO MASALA POWDERS with additives. */
  spices: [
    'cumin', 'cumin_seeds', 'coriander_seed', 'mustard_seed', 'mustard_seeds',
    'mustard_seeds_yellow', 'fennel_seed',
    'fenugreek_seed', 'nigella_seed', 'asafoetida', 'asafoetida_hing',
    'turmeric', 'black_pepper',
    'green_cardamom', 'cardamom_green', 'black_cardamom', 'cinnamon',
    'cloves', 'star_anise', 'bay_leaf', 'curry_leaves', 'kasuri_methi',
    'red_chili_whole', 'red_chilli_powder', 'green_chili', 'green_chilli',
    'long_pepper', 'amchur',
    'kalonji', 'ajwain', 'rock_salt_himalayan', 'black_salt_kala_namak', 'sea_salt',
    'saffron', 'rose_petals', 'oregano', 'rosemary', 'thyme',
    'basil_fresh', 'sumac', 'zaatar_homemade', 'paprika_pure',
    'coriander_powder', 'cumin_powder_roasted',
    'garam_masala', 'panch_phoron',
    'ginger_garlic_paste',
    'kokum',
  ],

  /** Traditional homemade fermented items only. */
  fermented_homemade: [
    'dahi_homemade',
    'buttermilk_chaas_homemade',
    'idli_dosa_batter_traditional_homemade',
    'kanji_carrot_homemade',
    'pickle_homemade_oil_based_no_preservatives',
  ],

  /** Permitted sweeteners (in extreme moderation; Phase 3 onwards). */
  sweeteners_phase_3_only: [
    'date_paste',           // medjool dates blended
    'fig_paste',
    'jaggery_homemade_palm', // homemade palm jaggery (NOT commercial)
    'stevia_natural_leaf',
  ],

  /**
   * Citrus + Vit-C-rich items. Used in liquids + dinner.
   * Added 2026-05-16 for unified Liquids Library.
   */
  citrus_and_vit_c: [
    'lemon',                  // nimbu
    'lemon_juice',            // lemon juice — used in recipes
    'lime',
    'mosambi',                // sweet lime
    'orange',
    'amla',                   // Indian gooseberry — highest natural Vit C
    'grapefruit',
    'kiwi',                   // dinner Vit C fruit
    'guava',                  // dinner Vit C fruit
    'pomegranate',            // antioxidant juice base
  ],

  /**
   * Vitamin C rich / low-GI / water-based fruits — ALLOWED.
   * Sir's 2-type framework (2026-05-16): only these are clinically OK · even at dinner.
   * 2 max servings/day · diabetics fine within this list.
   */
  fruits_vit_c_allowed: [
    'guava',                          // Sir explicit · highest fiber + Vit C
    'papaya',                         // digestive · low-GI
    'kiwi',                           // high Vit C + K
    'green_apple',                    // Sir explicit · NOT red (red is sweeter)
    'black_grapes_with_seeds',        // Sir explicit · seeds = resveratrol (NOT seedless GMO)
    'berries_mixed',                  // strawberries · blueberries · raspberries
    'blackberries',                   // Sir explicit
    'blueberries',                    // Sir explicit
    'pear',                           // low-GI
    'plum',                           // low-GI
    'pineapple',                      // Sir 2026-05-16: ALLOWED · bromelain · moderate
    'watermelon_limited',             // diabetics minimize
    'muskmelon_limited',              // diabetics minimize
    'fig_fresh',                      // limited
  ],

  /**
   * Sweet-flavored / high-fructose / cream-pulp fruits — BANNED in all conditions.
   * Sir explicit (2026-05-16): "Sweet flavored fruits in any condition restricted."
   */
  fruits_banned_high_gi: [
    'orange_sweet',                   // Nagpur/Valencia sweet variety
    'mango_ripe',                     // high GI + cream pulp (no clear juice)
    'banana_ripe',                    // high GI + cream pulp
    'dragon_fruit',                   // Sir explicit · sweet flavored
    'chickoo_sapota',                 // very high GI
    'custard_apple',                  // very sweet
    'lychee_excess',                  // limit
    'jackfruit_ripe',                 // limit
    'sugarcane',                      // pure sucrose
    'fresh_dates_palm',               // sugar bomb (only DRY dates in Probiotic Milk)
    'red_apple',                      // Sir prefers green over red
  ],

  /**
   * Fruits whose JUICE form is CLEAR + ALLOWED (Sir 2026-05-16).
   * Within fruits_vit_c_allowed, only these can be juiced. Mango/banana/papaya
   * cannot be juiced (cream pulp). Whole fruit always preferred over juice.
   */
  fruits_juiceable_clear: [
    'pineapple',
    'mosambi',                        // sour variety only
    'lemon',
    'amla',
    'kiwi',
    'green_apple',
    'pomegranate',                    // arils-deseeded juiceable
  ],

  /**
   * Permitted hydrating drinks bases. Used in Liquids Library.
   */
  liquids_base: [
    'water_ro_remineralized',
    'water_warm',
    'water_room_temp',
    'coconut_water_fresh',
    'mineral_drops',          // trace minerals for RO water
  ],

  /**
   * Herbs used in Kashay + Antioxidant drinks.
   */
  medicinal_herbs: [
    'tulsi',                  // holy basil — Kashay base
    'giloy',                  // amrita
    'bay_leaf',
    'cinnamon_stick',
    'ginger_fresh',
    'turmeric_fresh',
    'lemongrass',
    'rose_petals_organic',
  ],

  /**
   * A2 dairy items — used in Probiotic Milk + buttermilk.
   * Strictly Gir Desi or grass-fed A2 sources.
   */
  dairy_a2: [
    'milk_gir_desi_a2',       // grass-fed Gir cow milk
    'milk_buffalo_a2_limited',
  ],

  /**
   * Dry fruits used in Probiotic Milk (overnight set).
   */
  dry_fruits_pm: [
    'dates_dry',              // DRY dates only (NOT fresh) — book Ch.12
    'fig_dry',                // anjeer
    'raisin_black',
    'apricot_dry',
  ],
} as const;


export const BANNED_FOODS = {
  /** Legumes — banned as primary protein sources (high carb load). */
  legumes_as_protein: [
    'sprouts_moong',
    'sprouts_chana',
    'sprouts_kala_chana',
    'sprouts_methi',
    'sprouts_ALL',          // CATCH-ALL — no sprouts of any kind
    'peanut',
    'peanut_butter',
    'groundnut',
    'roasted_chana',         // legume despite being snack
  ],

  /** Soy and all soy derivatives — banned (phytoestrogen). */
  soy_products: [
    'tofu',
    'soy_milk',
    'soy_chunks_textured',
    'tempeh',
    'edamame',
    'soy_sauce',
    'miso',
    'natto',
    'soy_protein_isolate',
  ],

  /** Root vegetables NOT in whitelist. */
  root_vegetables: [
    'potato',
    'sweet_potato',
    'beetroot',
    'yam',                   // suran
    'arbi',                  // colocasia
    'turnip',                // shalgam
    'parsnip',
    'tapioca',               // sabudana
    'cassava',
    'jicama',
    'rutabaga',
  ],

  /** All grains banned at morning + dinner slots. */
  grains_morning_evening: [
    'ALL_GRAINS_AT_AM_PM',   // sentinel — validator removes any grain entry from non-lunch slots
  ],

  /** Refined grains banned at all times. */
  refined_grains_anytime: [
    'white_rice',
    'basmati_white',
    'maida',                 // refined wheat flour
    'wheat_flour_refined',
    'pasta_wheat',
    'noodles_wheat',
    'noodles_rice',
    'bread_white',
    'bread_brown_commercial',
    'cornflakes',
    'oats_instant',
    'oats_flavored',
    'puffed_rice_commercial',
    'rice_flour_commercial',
    'semolina',              // suji/rava
  ],

  /** Factory-processed and packaged foods. */
  factory_processed: [
    'maggi_noodles',
    'pasta_packaged',
    'bread_commercial',
    'biscuits_all',
    'chips_all',
    'namkeen_packaged',
    'instant_oats_flavored',
    'breakfast_cereals',
    'protein_bars_packaged',
    'protein_powder_artificial',
    'frozen_meals',
    'canned_vegetables',
    'canned_fruits_syrup',
  ],

  /** GMO / lab-grown / synthetic foods. */
  gmo_lab_grown: [
    'cultured_meat',
    'lab_dairy',
    'synthetic_milk',
    'gmo_corn',
    'gmo_soy',
    'gmo_papaya',
    'gmo_canola',
    'artificial_meat_substitutes', // beyond meat, etc.
  ],

  /** Tastemakers and artificial flavoring. */
  tastemakers: [
    'maggi_masala',
    'msg',                   // ajinomoto
    'masala_packets_with_additives',
    'soup_cubes',
    'bouillon_packaged',
    'instant_gravy_mix',
    'artificial_flavoring',
  ],

  /** Preserved and shelf-stable items. */
  preservatives: [
    'pickles_commercial',
    'jams_commercial',
    'jellies',
    'ketchup_commercial',
    'sauces_packaged',
    'mayo_commercial',
    'salad_dressings_bottled',
    'sodium_benzoate_foods',
    'sulfite_treated_foods',
  ],

  /** Ready-to-eat / heat-and-serve. */
  ready_to_eat: [
    'mtr_ready_packets',
    'haldiram_frozen',
    'gits_ready',
    'instant_breakfast_mix',
    'instant_idli_dosa_mix',
    'instant_upma_mix',
    'microwave_popcorn',
  ],

  /** Sweeteners banned (sugar industry deception — see Kearns 2016). */
  sweeteners: [
    'sugar_white',
    'sugar_brown',
    'sugar_caster',
    'sugar_powdered',
    'jaggery_commercial',    // commercial jaggery often refined
    'honey_anytime',         // Dr. Srinivas explicit ban
    'maple_syrup_commercial',
    'agave_nectar',
    'high_fructose_corn_syrup',
    'aspartame',
    'sucralose',
    'saccharin',
    'sugar_alcohols_xylitol',
    'sugar_alcohols_erythritol',
  ],

  /** Beverages. */
  beverages_banned: [
    'soft_drinks_all',
    'fruit_juice_packaged',
    'fruit_juice_concentrate',
    'energy_drinks',
    'sports_drinks',
    'instant_coffee_with_additives',
    'tea_bags_commercial_flavored',
    'alcohol_all',
  ],

  /** Hydrogenated and refined oils. */
  oils_refined: [
    'refined_sunflower_oil',
    'refined_soybean_oil',
    'refined_canola_oil',
    'palm_oil',
    'vanaspati',
    'margarine',
    'hydrogenated_oil',
  ],
} as const;


/** ─────────────────────────────────────────────────────────────────────────
 *  Validation utilities
 * ──────────────────────────────────────────────────────────────────────── */

const ALL_ALLOWED = new Set<string>([
  ...ALLOWED_FOODS.leafy_greens,
  ...ALLOWED_FOODS.vegetables,
  ...ALLOWED_FOODS.root_vegetables_LIMITED,
  ...ALLOWED_FOODS.proteins_veg,
  ...ALLOWED_FOODS.proteins_nonveg,
  ...ALLOWED_FOODS.nuts,
  ...ALLOWED_FOODS.seeds,
  ...ALLOWED_FOODS.millets_lunch_only,
  ...ALLOWED_FOODS.fats,
  ...ALLOWED_FOODS.spices,
  ...ALLOWED_FOODS.fermented_homemade,
  ...ALLOWED_FOODS.sweeteners_phase_3_only,
  ...ALLOWED_FOODS.citrus_and_vit_c,
  ...ALLOWED_FOODS.fruits_vit_c_allowed,
  ...ALLOWED_FOODS.fruits_juiceable_clear,
  ...ALLOWED_FOODS.liquids_base,
  ...ALLOWED_FOODS.medicinal_herbs,
  ...ALLOWED_FOODS.dairy_a2,
  ...ALLOWED_FOODS.dry_fruits_pm,
]);

const ALL_BANNED = new Set<string>([
  ...BANNED_FOODS.legumes_as_protein,
  ...BANNED_FOODS.soy_products,
  ...BANNED_FOODS.root_vegetables,
  ...BANNED_FOODS.refined_grains_anytime,
  ...BANNED_FOODS.factory_processed,
  ...BANNED_FOODS.gmo_lab_grown,
  ...BANNED_FOODS.tastemakers,
  ...BANNED_FOODS.preservatives,
  ...BANNED_FOODS.ready_to_eat,
  ...BANNED_FOODS.sweeteners,
  ...BANNED_FOODS.beverages_banned,
  ...BANNED_FOODS.oils_refined,
]);

export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner' | 'juice';

export interface IngredientCheck {
  ok: boolean;
  reason?: string;
}

/**
 * Validates a single ingredient ID against allow/ban lists + slot rules.
 * Used by recipe library at module-load to catch violations at build time.
 */
export function validateIngredient(
  ingredientId: string,
  slot: MealSlot,
): IngredientCheck {
  if (ALL_BANNED.has(ingredientId)) {
    return { ok: false, reason: `BANNED: ${ingredientId}` };
  }
  // Grain rule: only lunch slot allows millets
  if (ALLOWED_FOODS.millets_lunch_only.includes(ingredientId as never)) {
    if (slot !== 'lunch') {
      return { ok: false, reason: `Grain "${ingredientId}" not allowed in ${slot} slot (zero-grain rule)` };
    }
  }
  // Catch-all: any food not in allowed list is suspect
  if (!ALL_ALLOWED.has(ingredientId)) {
    return { ok: false, reason: `Unknown ingredient: ${ingredientId} — add to ALLOWED_FOODS first` };
  }
  return { ok: true };
}

/** Bulk validation for an entire recipe's ingredient list. */
export function validateRecipeIngredients(
  ingredientIds: string[],
  slot: MealSlot,
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  for (const id of ingredientIds) {
    const r = validateIngredient(id, slot);
    if (!r.ok && r.reason) errors.push(r.reason);
  }
  return { ok: errors.length === 0, errors };
}
