// ─────────────────────────────────────────────────────────────────────────────
// vitCFruitsLibrary.ts — Vitamin C rich fruit pairings for DINNER plate.
//
// Sir's directive (2026-05-16): Dinner plate replaces lunch's grain slot with
// 30% Vitamin C rich fruits. Apple · Guava · Kiwi · Mosambi · etc.
//
// These are PORTION SPECS not full recipes — patient eats fruit raw, this
// surfaces the right portion + serving suggestion + why-this-fruit reasoning.
// ─────────────────────────────────────────────────────────────────────────────

import type { LibraryRecipe } from './recipeLibrary';

export const VIT_C_FRUITS_LIBRARY: LibraryRecipe[] = [

  {
    id: 'fruit_green_apple_sliced',
    cuisine: 'mix', slot: 'dinner', phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Green Apple Slices (with skin)', hi: 'हरा सेब slices (छिलके सहित)' },
    description: { en: 'One small GREEN apple sliced (Sir prefers green over red — lower GI). Eat skin — fiber + quercetin antioxidant. Dinner-friendly Vit-C fruit.', hi: '1 छोटा हरा सेब slices (Sir हरा prefer करते हैं — कम GI). छिलका साथ खाएं.' },
    proteinSource: 'none', proteinCategory: 'veg',
    ingredients: [
      { id: 'green_apple', amount: { en: '1 small green apple (~100g)', hi: '1 छोटा हरा सेब (~100g)' } },
      { id: 'cinnamon_stick', amount: { en: 'pinch of ground (optional)', hi: 'चुटकी दालचीनी (optional)' } },
    ],
    cookingMethod: 'no_cook', spiceProfile: 'fresh',
    prepMinutes: 2, cookMinutes: 0, servings: 1,
    steps: { en: ['Wash apple. Slice with skin on.', 'Optional: dust pinch of cinnamon — blood sugar friendly.', 'Eat last in dinner.'], hi: ['सेब धोएं. छिलके सहित slices.', 'चुटकी दालचीनी — sugar friendly.', 'Dinner में अंत में.'] },
    benefits: { en: 'Quercetin antioxidant. Soluble fiber (pectin). Slow-releasing fructose. Low GI ~38.', hi: 'Quercetin antioxidant. Pectin fiber. धीमी fructose. Low GI.' },
    diabetes_safe: true, ckd_safe: true, uric_acid_safe: true, ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['all'], seasonality: ['all'],
    componentType: 'vit_c_fruit', sirPick: true, difficulty: 'beginner', familyScalable: true,
  },

  {
    id: 'fruit_guava_diced',
    cuisine: 'mix', slot: 'dinner', phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Diced Guava with Black Salt', hi: 'अमरूद + काला नमक' },
    description: { en: 'One small guava with seeds. Highest fiber + Vit C among common fruits. Diabetic-friendly.', hi: '1 छोटा अमरूद (बीज सहित). उच्च fiber + Vit C.' },
    proteinSource: 'none', proteinCategory: 'veg',
    ingredients: [
      { id: 'guava', amount: { en: '1 small (~100g), diced', hi: '1 छोटा (~100g), कटा' } },
      { id: 'rock_salt_himalayan', amount: { en: 'pinch', hi: 'चुटकी' } },
      { id: 'black_pepper', amount: { en: 'pinch (optional)', hi: 'चुटकी (optional)' } },
    ],
    cookingMethod: 'no_cook', spiceProfile: 'fresh',
    prepMinutes: 3, cookMinutes: 0, servings: 1,
    steps: { en: ['Wash + dice guava (with seeds).', 'Sprinkle rock salt + black pepper.', 'Chew well — seeds are roughage.'], hi: ['अमरूद धोकर बीज सहित काटें.', 'सेंधा नमक + काली मिर्च.', 'अच्छे से चबाएं.'] },
    benefits: { en: '4× more Vit C than orange. Lycopene. Soluble fiber. Glycemic-friendly.', hi: 'संतरे से 4× ज़्यादा Vit C. Lycopene. Fiber.' },
    diabetes_safe: true, ckd_safe: true, uric_acid_safe: true, ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['all'], seasonality: ['winter', 'autumn'],
    componentType: 'vit_c_fruit', sirPick: true, difficulty: 'beginner', familyScalable: true,
  },

  {
    id: 'fruit_kiwi_sliced',
    cuisine: 'mix', slot: 'dinner', phase: ['heal', 'maintain'],
    name: { en: 'Kiwi Slices (with skin)', hi: 'कीवी slices (छिलके सहित)' },
    description: { en: 'One small kiwi sliced. Eat skin if organic. Higher Vit C than oranges.', hi: '1 छोटी कीवी slices. Organic हो तो छिलका भी.' },
    proteinSource: 'none', proteinCategory: 'veg',
    ingredients: [
      { id: 'kiwi', amount: { en: '1 small (~80g)', hi: '1 छोटी (~80g)' } },
    ],
    cookingMethod: 'no_cook', spiceProfile: 'fresh',
    prepMinutes: 2, cookMinutes: 0, servings: 1,
    steps: { en: ['Wash thoroughly (especially if eating skin).', 'Slice into rounds. Eat fresh.'], hi: ['अच्छे से धोएं.', 'गोल slices करें. ताज़ा खाएं.'] },
    benefits: { en: 'Vit C + Vit K + actinidin enzyme (digestive). Pre-bed digestion friendly.', hi: 'Vit C + K + पाचक enzyme.' },
    diabetes_safe: true, ckd_safe: true, uric_acid_safe: true, ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['all'], seasonality: ['winter', 'spring'],
    componentType: 'vit_c_fruit', difficulty: 'beginner', familyScalable: true,
  },

  {
    id: 'fruit_mosambi_segments',
    cuisine: 'mix', slot: 'dinner', phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Mosambi Segments (whole, not juiced)', hi: 'मौसमी (साबुत, रस नहीं)' },
    description: { en: 'One mosambi peeled into segments. Eat whole — fiber intact. NOT juice.', hi: '1 मौसमी छीलकर segments. साबुत खाएं — रस नहीं.' },
    proteinSource: 'none', proteinCategory: 'veg',
    ingredients: [
      { id: 'mosambi', amount: { en: '1 small, peeled', hi: '1 छोटी, छिली' } },
    ],
    cookingMethod: 'no_cook', spiceProfile: 'fresh',
    prepMinutes: 3, cookMinutes: 0, servings: 1,
    steps: { en: ['Peel mosambi. Separate segments.', 'Eat whole — keep pith for fiber.'], hi: ['मौसमी छीलें. Segments अलग करें.', 'साबुत खाएं — pith fiber है.'] },
    benefits: { en: 'Vit C + flavonoids + soluble fiber. Liver supportive. NEVER juice (loses fiber).', hi: 'Vit C + flavonoids + fiber. Liver supportive.' },
    diabetes_safe: true, ckd_safe: false, uric_acid_safe: true, ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['all'], seasonality: ['winter', 'spring'],
    componentType: 'vit_c_fruit', sirPick: true, difficulty: 'beginner', familyScalable: true,
  },

  {
    id: 'fruit_pomegranate_arils',
    cuisine: 'mix', slot: 'dinner', phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Pomegranate Arils (½ cup)', hi: 'अनार के दाने (½ कप)' },
    description: { en: '½ cup fresh pomegranate arils. Punicalagins are most potent fruit antioxidants.', hi: '½ कप ताज़े अनार दाने. Punicalagins सबसे शक्तिशाली antioxidants.' },
    proteinSource: 'none', proteinCategory: 'veg',
    ingredients: [
      { id: 'pomegranate', amount: { en: '½ cup arils (~80g)', hi: '½ कप दाने (~80g)' } },
    ],
    cookingMethod: 'no_cook', spiceProfile: 'fresh',
    prepMinutes: 5, cookMinutes: 0, servings: 1,
    steps: { en: ['De-seed fresh pomegranate over a bowl of water (seeds sink, pith floats).', 'Eat ½ cup at dinner. Chew well.'], hi: ['पानी में अनार के दाने अलग करें (दाने नीचे, छिलका ऊपर).', '½ कप dinner में. अच्छे से चबाएं.'] },
    benefits: { en: 'Punicalagins (most potent fruit antioxidant). Cardio-protective. Therapeutic.', hi: 'Punicalagins सबसे शक्तिशाली. Heart-protective. Therapeutic.' },
    diabetes_safe: true, ckd_safe: true, uric_acid_safe: true, ibs_safe: true,
    glycemic_index: 'medium',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['all'], seasonality: ['winter', 'autumn'],
    componentType: 'vit_c_fruit', sirPick: true, difficulty: 'beginner', familyScalable: true,
  },

  {
    id: 'fruit_papaya_bowl',
    cuisine: 'mix', slot: 'dinner', phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Papaya Bowl with Black Pepper', hi: 'पपीता bowl + काली मिर्च' },
    description: { en: 'Half cup ripe papaya cubed. Digestive enzyme papain. Black pepper boosts curcumin (if pairing).', hi: '½ कप पका पपीता. पाचक enzyme · काली मिर्च से digestion और बेहतर.' },
    proteinSource: 'none', proteinCategory: 'veg',
    ingredients: [
      { id: 'papaya', amount: { en: '½ cup cubed (~80g)', hi: '½ कप कटा (~80g)' } },
      { id: 'black_pepper', amount: { en: 'pinch fresh-cracked', hi: 'चुटकी ताज़ी कुटी' } },
    ],
    cookingMethod: 'no_cook', spiceProfile: 'fresh',
    prepMinutes: 3, cookMinutes: 0, servings: 1,
    steps: { en: ['Cube ripe papaya into ½ cup serving.', 'Sprinkle pinch of black pepper.', 'Eat fresh at dinner.'], hi: ['पका पपीता ½ कप कटे hue tukde.', 'चुटकी काली मिर्च छिड़कें.', 'Dinner में ताज़ा खाएं.'] },
    benefits: { en: 'Papain (digestive enzyme) · Vit C · Vit A · low-GI · gentle on gut. Sir-allowed Vit C fruit.', hi: 'Papain पाचक · Vit C+A · low-GI. Sir-approved.' },
    diabetes_safe: true, ckd_safe: true, uric_acid_safe: true, ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['all'], seasonality: ['all'],
    componentType: 'vit_c_fruit', sirPick: true, difficulty: 'beginner', familyScalable: true,
  },

  {
    id: 'fruit_black_grapes_with_seeds',
    cuisine: 'mix', slot: 'dinner', phase: ['clean', 'heal', 'maintain'],
    name: { en: 'Black Grapes (with seeds) — ½ cup', hi: 'काले अंगूर (बीज सहित) — ½ कप' },
    description: { en: 'Half cup BLACK grapes WITH SEEDS (Sir explicit — NOT seedless GMO variety). Seeds carry resveratrol + proanthocyanidins.', hi: '½ कप काले अंगूर (बीज सहित — Sir explicit · seedless GMO नहीं). बीज में Resveratrol + proanthocyanidins.' },
    proteinSource: 'none', proteinCategory: 'veg',
    ingredients: [
      { id: 'black_grapes_with_seeds', amount: { en: '½ cup (~80g)', hi: '½ कप (~80g)' } },
    ],
    cookingMethod: 'no_cook', spiceProfile: 'none',
    prepMinutes: 2, cookMinutes: 0, servings: 1,
    steps: { en: ['Wash grapes thoroughly.', 'Eat with seeds — chew well.', '½ cup serving at dinner.'], hi: ['अंगूर अच्छे से धोएं.', 'बीज सहित खाएं · अच्छे से चबाएं.', '½ कप serving dinner में.'] },
    benefits: { en: 'Resveratrol + proanthocyanidins (seeds) — cardio + anti-aging. Polyphenols. Sir explicit on seeds — seedless variety lacks these.', hi: 'Resveratrol + proanthocyanidins (बीज में) — heart + anti-aging.' },
    diabetes_safe: true, ckd_safe: true, uric_acid_safe: true, ibs_safe: true,
    glycemic_index: 'medium',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['all'], seasonality: ['winter', 'spring'],
    componentType: 'vit_c_fruit', sirPick: true, difficulty: 'beginner', familyScalable: true,
  },

  {
    id: 'fruit_mixed_berry_bowl',
    cuisine: 'mediterranean', slot: 'dinner', phase: ['heal', 'maintain'],
    name: { en: 'Mixed Berry Bowl', hi: 'मिश्रित Berries' },
    description: { en: '½ cup strawberries + blueberries + raspberries. Lowest GI fruit category.', hi: '½ कप strawberry + blueberry + raspberry. Lowest GI.' },
    proteinSource: 'none', proteinCategory: 'veg',
    ingredients: [
      { id: 'berries_mixed', amount: { en: '½ cup mixed', hi: '½ कप मिश्रित' } },
    ],
    cookingMethod: 'no_cook', spiceProfile: 'fresh',
    prepMinutes: 3, cookMinutes: 0, servings: 1,
    steps: { en: ['Wash + drain berries.', 'Serve ½ cup at dinner.'], hi: ['Berries धोकर सुखाएं.', '½ कप dinner में.'] },
    benefits: { en: 'Anthocyanins + ellagic acid. Lowest sugar fruit. Brain-protective.', hi: 'Anthocyanins + ellagic acid. कम sugar. Brain-protective.' },
    diabetes_safe: true, ckd_safe: true, uric_acid_safe: true, ibs_safe: true,
    glycemic_index: 'low',
    dietTypes: ['veg', 'vegan', 'eggetarian', 'pescatarian', 'non_veg'],
    religiousFilters: ['all'], seasonality: ['summer', 'spring'],
    componentType: 'vit_c_fruit', difficulty: 'beginner', familyScalable: true,
  },
];
