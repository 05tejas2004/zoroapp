// ─────────────────────────────────────────────────────────────────────────────
// Indian Food Database — macro estimates per standard serving
// Used by Voice Meal Logger to parse spoken descriptions in Hindi/English/regional
// languages into approximate meal entries.
// All values are estimates per standard Indian serving size.
// ─────────────────────────────────────────────────────────────────────────────

export interface FoodItem {
  id: string;
  // Match terms: lowercase forms across Hindi (romanized), English, and regional names
  aliases: string[];
  // Display
  name: { en: string; hi: string; te?: string; kn?: string };
  category: 'grain' | 'protein' | 'dairy' | 'vegetable' | 'fruit' | 'liquid' | 'sweet' | 'fat' | 'spice' | 'snack';
  // Standard serving + macros
  servingSize: { en: string; hi: string; te?: string; kn?: string };
  calories: number;
  protein: number;     // g
  carbs: number;       // g
  fats: number;        // g
  // Book alignment flags
  bookAligned: boolean;   // true = part of "Heal From The Root" protocol
  diabeticFriendly: boolean;
  // Optional tags for therapeutic context
  tags?: string[];
}

export const INDIAN_FOOD_DB: FoodItem[] = [
  // ─── GRAINS / STARCHES ──────────────────────────────────────────────────
  {
    id: 'rice', aliases: ['rice', 'chawal', 'चावल', 'bhaat', 'भात', 'annam', 'அரிசி', 'అన్నం'],
    name: { en: 'White Rice', hi: 'सफ़ेद चावल', te: 'అన్నం', kn: 'ಅನ್ನ' },
    category: 'grain',
    servingSize: { en: '1 cup cooked (~150g)', hi: '1 कप पका (~150g)' },
    calories: 205, protein: 4, carbs: 45, fats: 0,
    bookAligned: false, diabeticFriendly: false,
    tags: ['avoid_in_protocol'],
  },
  {
    id: 'roti', aliases: ['roti', 'chapati', 'phulka', 'रोटी', 'चपाती', 'फुल्का'],
    name: { en: 'Wheat Roti', hi: 'गेहूं की रोटी', te: 'గోధుమ రొట్టె', kn: 'ಗೋಧಿ ರೊಟ್ಟಿ' },
    category: 'grain',
    servingSize: { en: '1 medium', hi: '1 मध्यम' },
    calories: 105, protein: 3, carbs: 18, fats: 2,
    bookAligned: false, diabeticFriendly: false,
    tags: ['avoid_in_protocol'],
  },
  {
    id: 'ragi_roti', aliases: ['ragi roti', 'finger millet roti', 'रागी रोटी', 'nachni'],
    name: { en: 'Ragi Roti', hi: 'रागी रोटी', te: 'రాగి రొట్టె', kn: 'ರಾಗಿ ರೊಟ್ಟಿ' },
    category: 'grain',
    servingSize: { en: '1 medium', hi: '1 मध्यम' },
    calories: 110, protein: 4, carbs: 22, fats: 1,
    bookAligned: true, diabeticFriendly: false, // approved millet but still carbs
    tags: ['approved_grain', 'millet'],
  },
  {
    id: 'jowar_roti', aliases: ['jowar roti', 'jowar', 'sorghum', 'ज्वार', 'jonna'],
    name: { en: 'Jowar Roti', hi: 'ज्वार की रोटी', te: 'జొన్న రొట్టె', kn: 'ಜೋಳದ ರೊಟ್ಟಿ' },
    category: 'grain',
    servingSize: { en: '1 medium', hi: '1 मध्यम' },
    calories: 100, protein: 3, carbs: 20, fats: 1,
    bookAligned: true, diabeticFriendly: false,
    tags: ['approved_grain', 'millet'],
  },
  {
    id: 'bajra_roti', aliases: ['bajra', 'pearl millet', 'बाजरा'],
    name: { en: 'Bajra Roti', hi: 'बाजरे की रोटी', te: 'సజ్జ రొట్టె', kn: 'ಸಜ್ಜೆ ರೊಟ್ಟಿ' },
    category: 'grain',
    servingSize: { en: '1 medium', hi: '1 मध्यम' },
    calories: 95, protein: 3, carbs: 18, fats: 1,
    bookAligned: true, diabeticFriendly: false,
    tags: ['approved_grain', 'millet'],
  },
  {
    id: 'khichdi', aliases: ['khichdi', 'खिचड़ी', 'kichadi'],
    name: { en: 'Khichdi (rice + dal)', hi: 'खिचड़ी (चावल + दाल)', te: 'కిచిడీ', kn: 'ಖಿಚಡಿ' },
    category: 'grain',
    servingSize: { en: '1 bowl (~200g)', hi: '1 कटोरी (~200g)' },
    calories: 200, protein: 8, carbs: 35, fats: 3,
    bookAligned: false, diabeticFriendly: false,
  },
  {
    id: 'oats', aliases: ['oats', 'oatmeal', 'जई', 'porridge'],
    name: { en: 'Oats Porridge', hi: 'ओट्स', te: 'ఓట్స్', kn: 'ಓಟ್ಸ್' },
    category: 'grain',
    servingSize: { en: '1 bowl (~150g cooked)', hi: '1 कटोरी (~150g पका)' },
    calories: 150, protein: 5, carbs: 27, fats: 3,
    bookAligned: true, diabeticFriendly: false,
    tags: ['approved_grain'],
  },

  // ─── PROTEIN ─────────────────────────────────────────────────────────────
  {
    id: 'eggs', aliases: ['eggs', 'egg', 'anda', 'अंडा', 'अंडे', 'kodi guddu', 'முட்டை'],
    name: { en: 'Eggs (whole, with yolk)', hi: 'अंडे (पूरे, yolk सहित)', te: 'గుడ్లు (యోక్‌తో)', kn: 'ಮೊಟ್ಟೆ (ಸಂಪೂರ್ಣ)' },
    category: 'protein',
    servingSize: { en: '2 whole eggs', hi: '2 पूरे अंडे' },
    calories: 155, protein: 13, carbs: 1, fats: 11,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'chicken', aliases: ['chicken', 'murgha', 'मुर्गा', 'chicken curry', 'चिकन'],
    name: { en: 'Chicken (cooked)', hi: 'चिकन', te: 'చికెన్', kn: 'ಚಿಕನ್' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 165, protein: 31, carbs: 0, fats: 4,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'fish', aliases: ['fish', 'machhli', 'मछली', 'pomfret', 'rohu', 'salmon', 'మీను'],
    name: { en: 'Fish (cooked)', hi: 'मछली', te: 'చేపలు', kn: 'ಮೀನು' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 165, protein: 22, carbs: 0, fats: 8,
    bookAligned: true, diabeticFriendly: true,
    tags: ['fish'],
  },
  // ─── Missing animal flesh entries (Patch Round 8 ML-C2 fix, 2026-05-24) ────
  // Previously ANIMAL_FLESH_IDS in mealAnalyzer.ts referenced 9 IDs but only
  // 2 (chicken, fish) existed in DB. Pescatarian/Jain detection silently
  // failed for mutton/lamb/beef/pork/prawn/shrimp/crab spoken aloud.
  {
    id: 'mutton', aliases: ['mutton', 'goat', 'goat meat', 'bakra', 'बकरा', 'मटन', 'mamsam'],
    name: { en: 'Mutton (goat meat)', hi: 'मटन (बकरे का मांस)' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 195, protein: 26, carbs: 0, fats: 9,
    bookAligned: true, diabeticFriendly: true,
    tags: ['red_meat'],
  },
  {
    id: 'lamb', aliases: ['lamb', 'lamb meat', 'lamb curry', 'मेमना'],
    name: { en: 'Lamb (cooked)', hi: 'मेमना' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 220, protein: 25, carbs: 0, fats: 12,
    bookAligned: true, diabeticFriendly: true,
    tags: ['red_meat'],
  },
  {
    id: 'beef', aliases: ['beef', 'gomansa', 'गोमांस', 'beef steak', 'beef curry'],
    name: { en: 'Beef', hi: 'गोमांस' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 250, protein: 26, carbs: 0, fats: 15,
    bookAligned: false, diabeticFriendly: true,
    tags: ['red_meat', 'hindu_forbidden'],
  },
  {
    id: 'pork', aliases: ['pork', 'pig', 'सूअर का मांस', 'pork curry', 'bacon', 'ham'],
    name: { en: 'Pork', hi: 'सूअर का मांस' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 240, protein: 25, carbs: 0, fats: 14,
    bookAligned: false, diabeticFriendly: true,
    tags: ['red_meat', 'muslim_forbidden'],
  },
  {
    id: 'prawn', aliases: ['prawn', 'prawns', 'shrimp', 'jhinga', 'झींगा', 'royyalu'],
    name: { en: 'Prawns / Shrimp', hi: 'झींगा' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 100, protein: 20, carbs: 0, fats: 2,
    bookAligned: true, diabeticFriendly: true,
    tags: ['fish', 'seafood'],
  },
  {
    id: 'crab', aliases: ['crab', 'kekda', 'केकड़ा', 'crab meat'],
    name: { en: 'Crab', hi: 'केकड़ा' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 95, protein: 19, carbs: 0, fats: 1,
    bookAligned: true, diabeticFriendly: true,
    tags: ['fish', 'seafood'],
  },
  {
    id: 'paneer', aliases: ['paneer', 'पनीर', 'cottage cheese'],
    name: { en: 'Paneer', hi: 'पनीर', te: 'పనీర్', kn: 'ಪನೀರ್' },
    category: 'protein',
    servingSize: { en: '100g', hi: '100g' },
    calories: 265, protein: 18, carbs: 6, fats: 20,
    bookAligned: true, diabeticFriendly: true,
  },
  // R65-C1 (2026-05-21): Removed tofu entry — phytoestrogen, banned per Light v1 / Sir's locked rules.
  {
    // Note (2026-05-23 audit): Removed 'sambar' / 'pulusu' / 'पुलिसु' aliases —
    // these are tamarind-based curries with vegetables, different macros from plain dal.
    // If sambar entry is needed, add as separate FoodItem with own calories/macros.
    id: 'dal', aliases: ['dal', 'dahl', 'दाल', 'lentils'],
    name: { en: 'Dal (lentil curry)', hi: 'दाल', te: 'పప్పు', kn: 'ಬೇಳೆ ಕಾಳು' },
    category: 'protein',
    servingSize: { en: '1 cup (~200g)', hi: '1 कप (~200g)' },
    calories: 200, protein: 12, carbs: 30, fats: 4,
    bookAligned: false, diabeticFriendly: false, // moderate carbs
  },
  {
    id: 'rajma', aliases: ['rajma', 'राजमा', 'kidney beans'],
    name: { en: 'Rajma (kidney beans)', hi: 'राजमा' },
    category: 'protein',
    servingSize: { en: '1 cup cooked (~180g)', hi: '1 कप पका (~180g)' },
    calories: 215, protein: 13, carbs: 39, fats: 1,
    bookAligned: false, diabeticFriendly: false,
  },
  {
    id: 'chole', aliases: ['chole', 'chana', 'चना', 'chickpeas', 'kabuli chana'],
    name: { en: 'Chole (chickpeas)', hi: 'छोले / चना' },
    category: 'protein',
    servingSize: { en: '1 cup (~180g)', hi: '1 कप (~180g)' },
    calories: 245, protein: 14, carbs: 41, fats: 4,
    bookAligned: false, diabeticFriendly: false,
  },
  {
    id: 'moong', aliases: ['moong', 'मूंग', 'green gram', 'moong dal sprouts', 'పెసర', 'hesaru'],
    name: { en: 'Moong Dal', hi: 'मूंग दाल', te: 'పెసర పప్పు', kn: 'ಹೆಸರು ಕಾಳು' },
    category: 'protein',
    servingSize: { en: '1 cup (~150g)', hi: '1 कप (~150g)' },
    calories: 180, protein: 12, carbs: 28, fats: 1,
    bookAligned: true, diabeticFriendly: false,
    tags: ['sprouted_friendly'],
  },

  // ─── DAIRY ──────────────────────────────────────────────────────────────
  {
    id: 'dahi', aliases: ['dahi', 'curd', 'yogurt', 'दही', 'perugu', 'thayir'],
    name: { en: 'Curd / Yogurt', hi: 'दही', te: 'పెరుగు', kn: 'ಮೊಸರು' },
    category: 'dairy',
    servingSize: { en: '1 bowl (~150g)', hi: '1 कटोरी (~150g)' },
    calories: 90, protein: 5, carbs: 7, fats: 5,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'buttermilk', aliases: ['buttermilk', 'chaas', 'chhachh', 'छाछ', 'मट्ठा', 'majjige', 'majjiga'],
    name: { en: 'Plain Buttermilk', hi: 'छाछ', te: 'మజ్జిగ', kn: 'ಮಜ್ಜಿಗೆ' },
    category: 'dairy',
    servingSize: { en: '1 glass (~250ml)', hi: '1 गिलास (~250ml)' },
    calories: 75, protein: 3, carbs: 9, fats: 3,
    bookAligned: true, diabeticFriendly: true,
    tags: ['liquid_phase', 'gut_soothing'],
  },
  {
    id: 'milk', aliases: ['milk', 'doodh', 'दूध', 'paalu'],
    name: { en: 'Milk', hi: 'दूध', te: 'పాలు', kn: 'ಹಾಲು' },
    category: 'dairy',
    servingSize: { en: '1 glass (~250ml)', hi: '1 गिलास (~250ml)' },
    calories: 150, protein: 8, carbs: 12, fats: 8,
    bookAligned: false, diabeticFriendly: false,
  },
  {
    id: 'probiotic_milk', aliases: ['probiotic milk', 'fermented milk'],
    name: { en: 'Probiotic Milk (book recipe)', hi: 'Probiotic Milk' },
    category: 'dairy',
    servingSize: { en: '1 glass (~250ml)', hi: '1 गिलास (~250ml)' },
    calories: 320, protein: 15, carbs: 22, fats: 18,
    bookAligned: true, diabeticFriendly: false,
    tags: ['book_signature'],
  },
  {
    id: 'ghee', aliases: ['ghee', 'घी', 'clarified butter', 'nei'],
    name: { en: 'Ghee', hi: 'घी' },
    category: 'fat',
    servingSize: { en: '1 tsp (~5g)', hi: '1 छोटा चम्मच (~5g)' },
    calories: 45, protein: 0, carbs: 0, fats: 5,
    bookAligned: true, diabeticFriendly: true,
    tags: ['saturated_fat', 'cooking_fat'],
  },
  {
    id: 'butter', aliases: ['butter', 'makhan', 'मक्खन'],
    name: { en: 'Butter', hi: 'मक्खन' },
    category: 'fat',
    servingSize: { en: '1 tbsp (~14g)', hi: '1 बड़ा चम्मच (~14g)' },
    calories: 100, protein: 0, carbs: 0, fats: 11,
    bookAligned: true, diabeticFriendly: true,
  },

  // ─── VEGETABLES ─────────────────────────────────────────────────────────
  {
    id: 'salad', aliases: ['salad', 'सलाद', 'kachumber'],
    name: { en: 'Mixed Salad', hi: 'सलाद' },
    category: 'vegetable',
    servingSize: { en: '1 large bowl', hi: '1 बड़ी कटोरी' },
    calories: 50, protein: 2, carbs: 10, fats: 1,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'palak', aliases: ['palak', 'spinach', 'पालक', 'spinach curry', 'palak paneer'],
    name: { en: 'Spinach (Palak)', hi: 'पालक' },
    category: 'vegetable',
    servingSize: { en: '1 bowl cooked', hi: '1 कटोरी पकी' },
    calories: 60, protein: 4, carbs: 8, fats: 2,
    bookAligned: true, diabeticFriendly: true,
    tags: ['leafy_green'],
  },
  {
    id: 'bhindi', aliases: ['bhindi', 'okra', 'भिंडी', 'ladyfinger', 'bendakaya'],
    name: { en: 'Bhindi (Okra)', hi: 'भिंडी' },
    category: 'vegetable',
    servingSize: { en: '1 cup cooked', hi: '1 कप पकी' },
    calories: 80, protein: 2, carbs: 7, fats: 5,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'cauliflower', aliases: ['cauliflower', 'gobhi', 'गोभी', 'phool gobhi'],
    name: { en: 'Cauliflower', hi: 'फूलगोभी' },
    category: 'vegetable',
    servingSize: { en: '1 cup cooked', hi: '1 कप पकी' },
    calories: 50, protein: 2, carbs: 5, fats: 3,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'lauki', aliases: ['lauki', 'bottle gourd', 'लौकी', 'doodhi'],
    name: { en: 'Lauki (Bottle Gourd)', hi: 'लौकी' },
    category: 'vegetable',
    servingSize: { en: '1 cup cooked', hi: '1 कप पकी' },
    calories: 30, protein: 1, carbs: 5, fats: 1,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'methi', aliases: ['methi', 'fenugreek leaves', 'मेथी'],
    name: { en: 'Methi (Fenugreek)', hi: 'मेथी' },
    category: 'vegetable',
    servingSize: { en: '1 cup cooked', hi: '1 कप पकी' },
    calories: 50, protein: 4, carbs: 6, fats: 2,
    bookAligned: true, diabeticFriendly: true,
    tags: ['leafy_green', 'blood_sugar_friendly'],
  },
  {
    id: 'sabzi', aliases: ['sabzi', 'sabji', 'सब्जी', 'mixed vegetables', 'mix veg'],
    name: { en: 'Mixed Vegetables', hi: 'सब्ज़ी' },
    category: 'vegetable',
    servingSize: { en: '1 cup cooked', hi: '1 कप पकी' },
    calories: 90, protein: 3, carbs: 10, fats: 5,
    bookAligned: true, diabeticFriendly: true,
  },

  // ─── ROOT VEGETABLES (Jain-forbidden — Patch Round 8 ML-C1 fix, 2026-05-24) ──
  // Sir's directive: detect these in voice/chip/barcode meal logs so Jain
  // patients (रामकिशन) get violation warning instead of silent acceptance.
  {
    id: 'onion', aliases: ['onion', 'pyaaz', 'pyaz', 'प्याज़', 'प्याज', 'kanda', 'ullipaya', 'நீர்-ள்ளி'],
    name: { en: 'Onion', hi: 'प्याज़' },
    category: 'vegetable',
    servingSize: { en: '1 medium (~50g)', hi: '1 मध्यम (~50g)' },
    calories: 20, protein: 1, carbs: 5, fats: 0,
    bookAligned: true, diabeticFriendly: true,
    tags: ['root_vegetable', 'jain_forbidden', 'allium'],
  },
  {
    id: 'garlic', aliases: ['garlic', 'lahsun', 'lasun', 'लहसुन', 'velluli', 'వెల్లుల్లి', 'பூண்டு'],
    name: { en: 'Garlic', hi: 'लहसुन' },
    category: 'spice',
    servingSize: { en: '2 cloves (~6g)', hi: '2 कलियाँ (~6g)' },
    calories: 9, protein: 0, carbs: 2, fats: 0,
    bookAligned: true, diabeticFriendly: true,
    tags: ['root_vegetable', 'jain_forbidden', 'allium'],
  },
  {
    id: 'ginger', aliases: ['ginger', 'adrak', 'अदरक', 'allam', 'அல்லம்', 'inji'],
    name: { en: 'Ginger', hi: 'अदरक' },
    category: 'spice',
    servingSize: { en: '1 inch piece (~10g)', hi: '1 इंच (~10g)' },
    calories: 8, protein: 0, carbs: 2, fats: 0,
    bookAligned: true, diabeticFriendly: true,
    tags: ['root_vegetable', 'jain_forbidden'],
  },
  {
    id: 'potato', aliases: ['potato', 'aloo', 'alu', 'आलू', 'batata', 'बटाटा', 'urulai', 'bangaladumpa'],
    name: { en: 'Potato', hi: 'आलू' },
    category: 'vegetable',
    servingSize: { en: '1 medium (~150g)', hi: '1 मध्यम (~150g)' },
    calories: 130, protein: 3, carbs: 30, fats: 0,
    bookAligned: false, diabeticFriendly: false,
    tags: ['root_vegetable', 'jain_forbidden', 'high_glycemic', 'avoid_in_protocol'],
  },
  {
    id: 'carrot', aliases: ['carrot', 'gajar', 'गाजर', 'gajjari', 'கேரட்'],
    name: { en: 'Carrot', hi: 'गाजर' },
    category: 'vegetable',
    servingSize: { en: '1 medium (~60g)', hi: '1 मध्यम (~60g)' },
    calories: 25, protein: 1, carbs: 6, fats: 0,
    bookAligned: true, diabeticFriendly: true,
    tags: ['root_vegetable', 'jain_forbidden'],
  },
  {
    id: 'radish', aliases: ['radish', 'mooli', 'मूली', 'mullangi', 'முள்ளங்கி'],
    name: { en: 'Radish (Mooli)', hi: 'मूली' },
    category: 'vegetable',
    servingSize: { en: '1 medium (~100g)', hi: '1 मध्यम (~100g)' },
    calories: 18, protein: 1, carbs: 4, fats: 0,
    bookAligned: true, diabeticFriendly: true,
    tags: ['root_vegetable', 'jain_forbidden'],
  },
  {
    id: 'beetroot', aliases: ['beetroot', 'chukandar', 'चुकंदर', 'beet', 'beeturoot'],
    name: { en: 'Beetroot', hi: 'चुकंदर' },
    category: 'vegetable',
    servingSize: { en: '1 medium (~80g)', hi: '1 मध्यम (~80g)' },
    calories: 35, protein: 1, carbs: 8, fats: 0,
    bookAligned: true, diabeticFriendly: false,
    tags: ['root_vegetable', 'jain_forbidden'],
  },

  // ─── NUTS / SEEDS ───────────────────────────────────────────────────────
  {
    id: 'almonds', aliases: ['almonds', 'badam', 'बादाम'],
    name: { en: 'Almonds', hi: 'बादाम' },
    category: 'protein',
    servingSize: { en: '10 pieces', hi: '10 दाने' },
    calories: 70, protein: 3, carbs: 3, fats: 6,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'walnuts', aliases: ['walnuts', 'akhrot', 'अखरोट'],
    name: { en: 'Walnuts', hi: 'अखरोट' },
    category: 'protein',
    servingSize: { en: '5 halves', hi: '5 आधे' },
    calories: 80, protein: 2, carbs: 2, fats: 8,
    bookAligned: true, diabeticFriendly: true,
    tags: ['omega_fatty_acids'],
  },
  {
    id: 'peanuts', aliases: ['peanuts', 'moongfali', 'मूंगफली'],
    name: { en: 'Peanuts', hi: 'मूंगफली' },
    category: 'protein',
    servingSize: { en: '1 small handful (~30g)', hi: '1 छोटी मुट्ठी (~30g)' },
    calories: 165, protein: 7, carbs: 6, fats: 14,
    bookAligned: true, diabeticFriendly: true,
  },

  // ─── FRUITS ─────────────────────────────────────────────────────────────
  {
    id: 'apple', aliases: ['apple', 'seb', 'सेब', 'apl'],
    name: { en: 'Apple', hi: 'सेब' },
    category: 'fruit',
    servingSize: { en: '1 medium', hi: '1 मध्यम' },
    calories: 95, protein: 0, carbs: 25, fats: 0,
    bookAligned: true, diabeticFriendly: false,
  },
  {
    id: 'banana', aliases: ['banana', 'kela', 'केला'],
    name: { en: 'Banana', hi: 'केला' },
    category: 'fruit',
    servingSize: { en: '1 medium', hi: '1 मध्यम' },
    calories: 105, protein: 1, carbs: 27, fats: 0,
    bookAligned: false, diabeticFriendly: false,
    tags: ['high_starch'],
  },
  {
    id: 'orange', aliases: ['orange', 'santra', 'संतरा', 'mosambi', 'sweet lime'],
    name: { en: 'Orange / Mosambi', hi: 'संतरा / मोसम्बी' },
    category: 'fruit',
    servingSize: { en: '1 medium', hi: '1 मध्यम' },
    calories: 60, protein: 1, carbs: 15, fats: 0,
    bookAligned: true, diabeticFriendly: false,
    tags: ['vitamin_c'],
  },

  // ─── LIQUIDS ─────────────────────────────────────────────────────────────
  {
    id: 'coconut_water', aliases: ['coconut water', 'nariyal paani', 'नारियल पानी', 'kobbari neellu'],
    name: { en: 'Coconut Water', hi: 'नारियल पानी' },
    category: 'liquid',
    servingSize: { en: '1 glass (~200ml)', hi: '1 गिलास (~200ml)' },
    calories: 45, protein: 1, carbs: 9, fats: 0,
    bookAligned: true, diabeticFriendly: true,
    tags: ['electrolytes', 'liquid_phase'],
  },
  {
    id: 'lemon_water', aliases: ['lemon water', 'nimbu paani', 'नींबू पानी'],
    name: { en: 'Lemon Water', hi: 'नींबू पानी' },
    category: 'liquid',
    servingSize: { en: '1 glass', hi: '1 गिलास' },
    calories: 10, protein: 0, carbs: 3, fats: 0,
    bookAligned: true, diabeticFriendly: true,
    tags: ['liquid_phase', 'alkalizing'],
  },
  {
    id: 'green_tea', aliases: ['green tea', 'हरी चाय'],
    name: { en: 'Green Tea', hi: 'हरी चाय' },
    category: 'liquid',
    servingSize: { en: '1 cup', hi: '1 कप' },
    calories: 2, protein: 0, carbs: 0, fats: 0,
    bookAligned: true, diabeticFriendly: true,
  },
  {
    id: 'kashay', aliases: ['kashay', 'kashayam', 'काषाय', 'काढ़ा', 'kadha'],
    name: { en: 'Green Kashay', hi: 'काढ़ा / Kashay' },
    category: 'liquid',
    servingSize: { en: '1 cup', hi: '1 कप' },
    calories: 8, protein: 0, carbs: 1, fats: 0,
    bookAligned: true, diabeticFriendly: true,
    tags: ['book_signature', 'therapeutic'],
  },
  {
    id: 'tea', aliases: ['tea', 'chai', 'चाय'],
    name: { en: 'Tea (with milk + sugar)', hi: 'चाय' },
    category: 'liquid',
    servingSize: { en: '1 cup', hi: '1 कप' },
    calories: 60, protein: 2, carbs: 8, fats: 2,
    bookAligned: false, diabeticFriendly: false,
  },
  {
    id: 'coffee', aliases: ['coffee', 'कॉफ़ी'],
    name: { en: 'Coffee (with milk + sugar)', hi: 'कॉफ़ी' },
    category: 'liquid',
    servingSize: { en: '1 cup', hi: '1 कप' },
    calories: 75, protein: 2, carbs: 10, fats: 2,
    bookAligned: false, diabeticFriendly: false,
  },
  {
    id: 'black_coffee', aliases: ['black coffee', 'काली कॉफ़ी'],
    name: { en: 'Black Coffee (no sugar)', hi: 'काली कॉफ़ी' },
    category: 'liquid',
    servingSize: { en: '1 cup', hi: '1 कप' },
    calories: 5, protein: 0, carbs: 1, fats: 0,
    bookAligned: true, diabeticFriendly: true,
  },

  // ─── SWEETS / RED FLAGS ─────────────────────────────────────────────────
  {
    id: 'sugar', aliases: ['sugar', 'cheeni', 'चीनी', 'shakkar', 'jaggery', 'gud', 'गुड़'],
    name: { en: 'Sugar / Jaggery', hi: 'चीनी / गुड़' },
    category: 'sweet',
    servingSize: { en: '1 tsp (~5g)', hi: '1 छोटा चम्मच' },
    calories: 20, protein: 0, carbs: 5, fats: 0,
    bookAligned: false, diabeticFriendly: false,
    tags: ['avoid_in_protocol'],
  },
  {
    id: 'biscuits', aliases: ['biscuits', 'cookies', 'बिस्किट'],
    name: { en: 'Biscuits', hi: 'बिस्किट' },
    category: 'snack',
    servingSize: { en: '2 pieces', hi: '2 टुकड़े' },
    calories: 100, protein: 1, carbs: 14, fats: 4,
    bookAligned: false, diabeticFriendly: false,
    tags: ['avoid_in_protocol', 'refined_carb'],
  },
  {
    id: 'samosa', aliases: ['samosa', 'सामोसा'],
    name: { en: 'Samosa', hi: 'समोसा' },
    category: 'snack',
    servingSize: { en: '1 piece', hi: '1 टुकड़ा' },
    calories: 260, protein: 5, carbs: 24, fats: 17,
    bookAligned: false, diabeticFriendly: false,
    tags: ['avoid_in_protocol', 'fried'],
  },
];

// ─── Parser ─────────────────────────────────────────────────────────────────

export interface ParsedMealItem {
  food: FoodItem;
  quantity: number;  // multiplier on default serving (1.0 = standard)
  matched: string;   // the word in transcript that matched
}

// Parse a free-form transcript into recognized food items
export function parseTranscriptToFoods(transcript: string): ParsedMealItem[] {
  const lower = transcript.toLowerCase();
  const matches: ParsedMealItem[] = [];
  const seenIds = new Set<string>();

  // Number words for quantity extraction
  const numberWords: Record<string, number> = {
    'one': 1, 'ek': 1, 'एक': 1,
    'two': 2, 'do': 2, 'दो': 2, 'rendu': 2,
    'three': 3, 'teen': 3, 'तीन': 3,
    'four': 4, 'char': 4, 'चार': 4,
    'half': 0.5, 'aadha': 0.5, 'आधा': 0.5,
    'double': 2,
  };

  for (const food of INDIAN_FOOD_DB) {
    for (const alias of food.aliases) {
      const aliasLower = alias.toLowerCase();
      const idx = lower.indexOf(aliasLower);
      if (idx >= 0 && !seenIds.has(food.id)) {
        // Try to find a quantity word in the preceding 20 chars
        const prefix = lower.substring(Math.max(0, idx - 20), idx);
        let quantity = 1;
        for (const [word, num] of Object.entries(numberWords)) {
          if (prefix.includes(word)) {
            quantity = num;
            break;
          }
        }
        // Numeric quantity (e.g., "2 roti")
        const numMatch = prefix.match(/(\d+\.?\d*)\s*$/);
        if (numMatch) quantity = parseFloat(numMatch[1]);

        matches.push({ food, quantity, matched: alias });
        seenIds.add(food.id);
        break;
      }
    }
  }

  return matches;
}

export function totalsFromParsedItems(items: ParsedMealItem[]) {
  return items.reduce(
    (acc, item) => {
      const q = item.quantity;
      acc.calories += item.food.calories * q;
      acc.protein += item.food.protein * q;
      acc.carbs += item.food.carbs * q;
      acc.fats += item.food.fats * q;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );
}
