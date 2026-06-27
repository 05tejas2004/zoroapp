// ─────────────────────────────────────────────────────────────────────────────
// Common Questions — Book-aligned Q&A patient might ask Dr. Srinivas.
//
// Per Dr. Srinivas (2026-05-13): "FAQ का syllabus daily lessons में add करो."
// 30 questions covering most-asked patient queries, every answer grounded in the
// book "Heal From The Root". Each Q optionally links to a full daily lesson.
//
// Generic AHA/WHO-style FAQ data was NOT imported (would contradict book).
// ─────────────────────────────────────────────────────────────────────────────

export type QuestionCategory =
  | 'diet_basics'
  | 'banned_foods'
  | 'protocol'
  | 'conditions'
  | 'sleep'
  | 'exercise'
  | 'fats_oils'
  | 'fasting';

export interface CommonQuestion {
  id: string;
  category: QuestionCategory;
  q: { en: string; hi: string };
  a: { en: string; hi: string };
  /** Optional — link to daily lesson day number for deep dive */
  linkedLessonDay?: number;
}

export const COMMON_QUESTIONS: CommonQuestion[] = [
  // ─── DIET BASICS ────────────────────────────────────────────────────────
  {
    id: 'q_balanced_diet',
    category: 'diet_basics',
    q: { en: 'What is a "balanced diet" according to the book?', hi: 'किताब के अनुसार balanced diet क्या है?' },
    a: {
      en: '70% colorful vegetables + leafy greens, 1 quality protein every meal (eggs/fish/chicken/dal as per diet type), good fats (ghee/butter/coconut oil), and ZERO rice/wheat/maida/sugar. Mineral-rich water throughout the day.',
      hi: '70% रंग-बिरंगी सब्जियाँ + पत्तेदार साग, हर meal में 1 quality protein, अच्छे fats (घी/मक्खन/नारियल तेल), और चावल/गेहूँ/मैदा/चीनी बिल्कुल नहीं. दिन भर mineral-rich पानी.',
    },
  },
  {
    id: 'q_how_much_water',
    category: 'diet_basics',
    q: { en: 'How much water should I drink daily?', hi: 'रोज़ कितना पानी पिएं?' },
    a: {
      en: 'About 2-3 litres for most adults, with mineral drops added. Modern RO water has lost its minerals — plain water alone is not enough. Sip throughout the day; do not gulp during meals.',
      hi: '2-3 लिटर, mineral drops डालकर. RO के पानी में minerals नहीं रहे — सिर्फ़ पानी काफ़ी नहीं. दिन भर sip करें, खाने के साथ एक साथ न पिएं.',
    },
  },
  {
    id: 'q_carbs_bad',
    category: 'diet_basics',
    q: { en: 'Are all carbohydrates bad?', hi: 'क्या सारे carbohydrates खराब हैं?' },
    a: {
      en: 'No — vegetables and leafy greens are carbs and these are essential. The book bans only refined carbs (rice, wheat, maida) and added sugars. For non-diabetics, small portions of millets/ragi/jowar/oats are allowed; diabetics avoid all grains.',
      hi: 'नहीं — सब्जियाँ और साग भी carbs ही हैं, ये ज़रूरी हैं. किताब सिर्फ़ refined carbs (चावल, गेहूँ, मैदा) और added sugar ban करती है. Non-diabetic को millets/रागी/ज्वार/oats थोड़ा allowed; diabetic को कोई अनाज नहीं.',
    },
    linkedLessonDay: 47,
  },
  {
    id: 'q_breakfast_important',
    category: 'diet_basics',
    q: { en: 'Is breakfast really the most important meal?', hi: 'क्या नाश्ता सबसे ज़रूरी meal है?' },
    a: {
      en: 'The TIMING matters more than the meal. The book recommends a morning "Protein Window" — Probiotic Milk OR Zero-Carb Morning (steamed veg + protein). Skipping breakfast is OK if you eat a protein-rich lunch. NO bread, cereal, poha, upma, or porridge — these spike sugar.',
      hi: 'समय meal से ज़्यादा ज़रूरी है. किताब का morning "Protein Window" — Probiotic Milk या Zero-Carb सुबह (उबली सब्जी + protein). नाश्ता skip कर सकते हैं अगर lunch में अच्छा protein हो. ब्रेड, cereal, पोहा, उपमा, दलिया — कोई नहीं, ये sugar बढ़ाते हैं.',
    },
  },

  // ─── BANNED FOODS — most-asked "why?" questions ──────────────────────────
  {
    id: 'q_why_no_rice',
    category: 'banned_foods',
    q: { en: 'Why is rice banned?', hi: 'चावल क्यों banned है?' },
    a: {
      en: 'Rice is almost pure refined starch — it spikes blood sugar very quickly, drives insulin up, and fuels fatty liver. Even brown rice has high GI. Vegetables provide all the carbs you need without the spike.',
      hi: 'चावल लगभग शुद्ध refined starch है — blood sugar तेज़ी से बढ़ाता है, insulin spike करता है, और fatty liver को feed करता है. Brown rice भी high GI है. सब्जियाँ बिना spike के सारे carbs देती हैं.',
    },
  },
  {
    id: 'q_why_no_honey',
    category: 'banned_foods',
    q: { en: 'Honey is natural — why is it banned?', hi: 'शहद तो natural है — फिर ban क्यों?' },
    a: {
      en: 'Honey is 80%+ fructose-glucose mix — your liver and pancreas cannot tell it apart from sugar. It spikes blood sugar same as table sugar. Use date paste in small amounts where sweetness is essential.',
      hi: 'शहद में 80%+ fructose-glucose है — liver और pancreas इसे चीनी से अलग नहीं देख पाते. Blood sugar उतना ही बढ़ाता है. ज़रूरी हो तो खजूर पेस्ट थोड़ा use करें.',
    },
  },
  {
    id: 'q_why_no_peanut',
    category: 'banned_foods',
    q: { en: 'Why no peanuts?', hi: 'मूँगफली क्यों नहीं?' },
    a: {
      en: 'Peanuts are technically legumes (not nuts), highest in carbs among "nuts", high in inflammatory omega-6, and a common allergen. Almonds, walnuts, and pumpkin seeds are the book\'s preferred choices.',
      hi: 'मूँगफली असल में दाल जैसा legume है, "nuts" में सबसे ज़्यादा carbs, inflammatory omega-6, और एक common allergen. बादाम, अखरोट, और कद्दू के बीज book का preferred विकल्प हैं.',
    },
  },
  {
    id: 'q_why_no_sprouts',
    category: 'banned_foods',
    q: { en: 'Sprouts are considered super-healthy. Why ban them?', hi: 'अंकुरित दाल healthy मानी जाती है — ban क्यों?' },
    a: {
      en: 'Sprouts (moong/chana/etc.) carry significant lectins and anti-nutrients that irritate the gut. Microgreens (alfalfa, broccoli, fenugreek microgreens) deliver the same nutrient density without the gut irritation.',
      hi: 'मूँग/चना sprouts में lectins और anti-nutrients होते हैं जो आँत को irritate करते हैं. Microgreens (alfalfa, broccoli, मेथी के microgreens) उतना ही पोषण देते हैं, बिना gut irritation के.',
    },
  },
  {
    id: 'q_why_no_soy',
    category: 'banned_foods',
    q: { en: 'Why are tofu and soy banned, especially for women?', hi: 'Tofu और soy क्यों ban — खासकर महिलाओं के लिए?' },
    a: {
      en: 'Soy contains phytoestrogens (plant compounds that mimic estrogen). For women with PCOS, hormonal imbalance, or thyroid issues, this can worsen symptoms. The book replaces soy protein with eggs/fish/chicken or paneer for vegetarians.',
      hi: 'Soy में phytoestrogens होते हैं (पौधे के compounds जो estrogen की नकल करते हैं). PCOS, hormonal imbalance, या thyroid वाली महिलाओं के लिए हानिकारक. Book इसके बजाय अंडे/मछली/chicken या paneer suggest करती है.',
    },
  },
  {
    id: 'q_root_vegetables',
    category: 'banned_foods',
    q: { en: 'What about potatoes, sweet potatoes, beetroot?', hi: 'आलू, शकरकंद, चुकंदर — क्या ये ठीक हैं?' },
    a: {
      en: 'Most starchy root vegetables (potato, sweet potato, yam, beetroot) are banned — they spike sugar. ONLY carrot, radish, onion, garlic, and ginger are allowed roots in the protocol.',
      hi: 'ज़्यादातर starchy roots (आलू, शकरकंद, सूरन, चुकंदर) banned — sugar बढ़ाते हैं. सिर्फ़ गाजर, मूली, प्याज़, लहसुन और अदरक ये roots allowed हैं.',
    },
  },
  {
    id: 'q_fruits_banned',
    category: 'banned_foods',
    q: { en: 'Which fruits are banned? Are oranges and apples OK?', hi: 'कौन से फल banned हैं? संतरा और सेब ठीक हैं?' },
    a: {
      en: 'Banned: banana, mango, custard apple, sapota/chikoo — all high sugar. ALLOWED in moderation: vitamin-C citrus (orange, mosambi, amla, lemon, kiwi) and apples (green/red). Eat whole, never juice — juice strips fiber and spikes sugar.',
      hi: 'Banned: केला, आम, सीताफल, चीकू — सब high sugar. Allowed (moderate): citrus (संतरा, मौसम्बी, आँवला, नींबू, kiwi) और सेब. साबुत खाएँ — juice न बनाएँ, fiber निकल जाता है sugar spike होता है.',
    },
  },

  // ─── PROTOCOL ESSENTIALS ────────────────────────────────────────────────
  {
    id: 'q_probiotic_milk',
    category: 'protocol',
    q: { en: 'What is Probiotic Milk and why is it important?', hi: 'Probiotic Milk क्या है, क्यों ज़रूरी है?' },
    a: {
      en: 'Probiotic Milk = Gir Desi Cow A2 milk + soaked almonds + walnuts + dry dates + figs, fermented overnight. One glass = complete morning nutrition. It seeds gut bacteria, gives 8-10g protein, healthy fats, and slow-release energy — without spiking sugar.',
      hi: 'Probiotic Milk = Gir Desi Cow A2 दूध + भीगे बादाम + अखरोट + सूखे खजूर + अंजीर, रात भर fermented. एक glass = पूरा सुबह का पोषण. Gut bacteria बनाता है, 8-10g protein, अच्छे fats, slow-release energy — बिना sugar spike.',
    },
  },
  {
    id: 'q_zero_carb_morning',
    category: 'protocol',
    q: { en: 'What is "Zero-Carb Morning" and who needs it?', hi: 'Zero-Carb Morning क्या है, किसे चाहिए?' },
    a: {
      en: 'Steamed/boiled above-ground vegetables + protein (2 eggs OR 100g fish/chicken) + mixed salad. Replaces Probiotic Milk for diabetics (mandatory) and anyone wanting a low-carb start. Available to all.',
      hi: 'उबली ऊपर उगने वाली सब्जियाँ + protein (2 अंडे या 100g मछली/chicken) + mixed salad. Probiotic Milk की जगह — Diabetic के लिए mandatory, बाकी सबके लिए optional. सब कर सकते हैं.',
    },
  },
  {
    id: 'q_green_kashay',
    category: 'protocol',
    q: { en: 'What goes in Green Kashay and when do I drink it?', hi: 'Green Kashay में क्या-क्या डाले, कब पिएँ?' },
    a: {
      en: 'Tulsi + mint + curry leaves (8-10 each) + coriander + ½ tsp jeera + ½ tsp ajwain + ½ tsp saunf + cinnamon + 1-2 bay leaves. Boil in 2 glasses water, strain, drink warm. Evening (before dinner), no sugar, no milk.',
      hi: 'तुलसी + पुदीना + करी पत्ता (8-10 हर एक) + धनिया + ½ चम्मच जीरा + ½ अजवायन + ½ सौंफ + दालचीनी + 1-2 तेज पत्ता. 2 glass पानी में उबालो, छान लो, गर्म पिएँ. शाम को (खाने से पहले), बिना चीनी और दूध.',
    },
  },
  {
    id: 'q_liquid_phase',
    category: 'protocol',
    q: { en: 'What is the 6-hour Liquid Phase?', hi: '6 घंटे का Liquid Phase क्या है?' },
    a: {
      en: 'After morning protein, drink ONLY liquids for the next 6 hours: lemon water + rock salt, buttermilk (no spices), diluted mosambi/amla juice, coconut water + mineral drops, RO water + mineral drops. NO packaged juice, tea, coffee, milk during this window.',
      hi: 'सुबह protein के बाद, अगले 6 घंटे सिर्फ़ liquid: नींबू पानी + सेंधा नमक, छाछ (बिना मसाला), diluted मौसम्बी/आँवला रस, नारियल पानी + mineral drops, RO पानी + drops. इस window में packaged juice, चाय, coffee, दूध नहीं.',
    },
  },
  {
    id: 'q_dinner_time',
    category: 'protocol',
    q: { en: 'Why must dinner be before 8 PM?', hi: 'रात्रिभोज 8 बजे से पहले क्यों?' },
    a: {
      en: 'Liver\'s detox window starts at 10 PM. Eating after 8 PM means food is still being digested when liver needs to detox — you sleep, but body works. Result: poor sleep, high morning sugar, fatty liver progression. Light dinner, no grains, no dal at dinner.',
      hi: 'Liver की detox window 10 बजे शुरू होती है. 8 बजे के बाद खाना पाचन में रहता है जब liver को detox करना है — आप सोते हैं पर शरीर काम करता है. नतीजा: नींद खराब, सुबह sugar high, fatty liver बढ़ता. हल्का dinner — अनाज और दाल नहीं.',
    },
  },

  // ─── CONDITIONS ─────────────────────────────────────────────────────────
  {
    id: 'q_diabetes_reversal',
    category: 'conditions',
    q: { en: 'Can diabetes really be reversed?', hi: 'क्या डायबिटीज़ सच में reverse हो सकता है?' },
    a: {
      en: 'Type 2 diabetes is largely insulin resistance + fatty liver. When you remove grain/sugar and heal the liver with the 90-day protocol, insulin sensitivity returns. Many patients reduce medications under physician supervision. Type 1 (autoimmune) is different — protocol helps glycemic control but does not "cure" it.',
      hi: 'Type 2 डायबिटीज़ काफ़ी हद तक insulin resistance + fatty liver है. 90-दिन protocol से अनाज/चीनी हटाकर liver heal करें — insulin sensitivity वापस आती है. कई मरीज़ डॉक्टर की निगरानी में दवा कम कर लेते हैं. Type 1 (autoimmune) अलग है — protocol से control होता है, "cure" नहीं.',
    },
    linkedLessonDay: 1,
  },
  {
    id: 'q_high_bp',
    category: 'conditions',
    q: { en: 'What about high blood pressure? Should I stop salt?', hi: 'BP high है — नमक बंद करूँ?' },
    a: {
      en: 'Don\'t stop natural salt. Use Himalayan rock salt + adequate mineral drops. The real BP triggers: refined carbs, chronic stress, poor sleep, magnesium deficiency. The 90-day protocol addresses all four. Many patients normalise BP and reduce meds under supervision.',
      hi: 'Natural नमक बंद न करें. सेंधा नमक + mineral drops use करें. असली BP triggers: refined carbs, chronic stress, खराब नींद, magnesium की कमी. 90-दिन protocol चारों को address करता है. कई मरीज़ doctor की निगरानी में BP normal कर लेते हैं.',
    },
  },
  {
    id: 'q_high_cholesterol',
    category: 'conditions',
    q: { en: 'High cholesterol — should I stop eggs and ghee?', hi: 'Cholesterol high है — अंडे और घी बंद करूँ?' },
    a: {
      en: '80% of your cholesterol is made by your liver, not eaten in food. Eggs are nature\'s multivitamin — keep them. Ghee bypasses the liver and helps. The cholesterol problem is sugar + refined carbs causing liver inflammation, NOT dietary fat. The 1977 guidelines were never proved.',
      hi: 'आपका 80% cholesterol खाने से नहीं — liver खुद बनाता है. अंडा nature का multivitamin है, बंद न करें. घी liver bypass करता है और मदद करता है. असली problem: चीनी + refined carbs जो liver inflammation करते हैं. 1977 की guidelines कभी prove नहीं हुईं.',
    },
    linkedLessonDay: 4,
  },
  {
    id: 'q_pcos',
    category: 'conditions',
    q: { en: 'I have PCOS — what should I do first?', hi: 'मुझे PCOS है — पहले क्या करूँ?' },
    a: {
      en: 'PCOS is primarily insulin resistance + inflammation + hormonal imbalance. Start: zero grains/sugar, daily walking, sleep before 10 PM. Add myo-inositol (book details specific lesson) and vitamin D + magnesium. Cycle often normalises in 2-3 months.',
      hi: 'PCOS मुख्यतः insulin resistance + inflammation + hormonal imbalance है. शुरुआत: अनाज/चीनी ज़ीरो, रोज़ walk, 10 बजे से पहले सोना. Myo-inositol (विशेष lesson में detail) + Vitamin D + magnesium add करें. आम तौर पर 2-3 महीने में चक्र normal होता है.',
    },
    linkedLessonDay: 30,
  },
  {
    id: 'q_fatty_liver',
    category: 'conditions',
    q: { en: 'Fatty liver — how long to reverse?', hi: 'Fatty liver — कितने दिन में ठीक होगा?' },
    a: {
      en: 'Most cases reverse in 6 months of strict low-carb protocol — confirmed on imaging. The third supervised liver cleanse (Day 75) usually shows the reversal. Avoid alcohol, fructose, and refined carbs absolutely.',
      hi: 'ज़्यादातर मामलों में strict low-carb protocol के 6 महीने में reverse होता है — imaging पर confirm. तीसरी supervised liver cleanse (दिन 75) में reversal दिखता है. Alcohol, fructose, refined carbs बिल्कुल नहीं.',
    },
    linkedLessonDay: 41,
  },

  // ─── SLEEP & CIRCADIAN ──────────────────────────────────────────────────
  {
    id: 'q_sleep_window',
    category: 'sleep',
    q: { en: 'Why must I sleep before 10 PM?', hi: '10 बजे से पहले सोना क्यों ज़रूरी?' },
    a: {
      en: 'The hormonal repair window is 8:30 PM – 11:30 PM. Growth hormone (cell repair), melatonin (antioxidant), and liver detox all peak here. Missing this = aging fast. One week of bad sleep = ten years of aging.',
      hi: 'Hormonal मरम्मत की window 8:30 - 11:30 PM है. Growth hormone (कोशिका मरम्मत), melatonin (antioxidant), liver detox सब यहीं चरम पर होते हैं. Miss करना = तेज़ी से बूढ़ा होना. एक हफ़्ता खराब नींद = 10 साल बूढ़ापा.',
    },
    linkedLessonDay: 8,
  },
  {
    id: 'q_night_shift',
    category: 'sleep',
    q: { en: 'I work night shifts — what do I do?', hi: 'मैं night shift करता हूँ — क्या करूँ?' },
    a: {
      en: 'Night shifts disrupt every healing rhythm — they raise blood sugar, BP, and cancer risk. If unavoidable, eat 12+ hour window aligned with light exposure (not the clock), supplement Vitamin D, and rotate to day shift wherever possible.',
      hi: 'Night shift हर healing rhythm बिगाड़ती है — sugar, BP, cancer risk बढ़ाती है. ज़रूरी हो तो 12+ घंटे की window में खाएँ जब रोशनी हो (clock से नहीं), Vitamin D लें, और जहाँ संभव हो day shift पर शिफ्ट हों.',
    },
    linkedLessonDay: 27,
  },

  // ─── EXERCISE ──────────────────────────────────────────────────────────
  {
    id: 'q_walking_enough',
    category: 'exercise',
    q: { en: 'Is walking alone enough?', hi: 'क्या सिर्फ़ चलना काफ़ी है?' },
    a: {
      en: 'Walking is necessary but not sufficient for reversal. You also need: 10-15 min resistance/bodyweight (muscle = glucose sink), 10 min stretching/yoga (flexibility), and pranayama (breath). Total 1 hour daily — non-negotiable.',
      hi: 'चलना ज़रूरी है पर reversal के लिए काफ़ी नहीं. साथ चाहिए: 10-15 मिनट resistance/bodyweight (muscle = glucose sink), 10 मिनट stretching/yoga (lचक), और प्राणायाम. कुल 1 घंटा रोज़ — non-negotiable.',
    },
    linkedLessonDay: 29,
  },
  {
    id: 'q_post_lunch_walk',
    category: 'exercise',
    q: { en: 'Why is a post-lunch walk important?', hi: 'दोपहर के बाद walk क्यों ज़रूरी?' },
    a: {
      en: 'Muscle takes in glucose WITHOUT insulin during exercise. A 15-minute walk after lunch (1:30-2 PM) can drop post-meal sugar 20-30%. This is one of the most powerful single habits for diabetics.',
      hi: 'व्यायाम के दौरान muscle बिना insulin के glucose लेती है. Lunch के बाद 15 मिनट walk (1:30-2 PM) post-meal sugar 20-30% कम कर सकती है. यह diabetic के लिए सबसे powerful एक आदत है.',
    },
    linkedLessonDay: 28,
  },

  // ─── FATS & OILS ───────────────────────────────────────────────────────
  {
    id: 'q_ghee_vs_olive_oil',
    category: 'fats_oils',
    q: { en: 'Ghee or olive oil — which is better?', hi: 'घी या जैतून का तेल — कौन सा बेहतर?' },
    a: {
      en: 'Both are good, used differently. Ghee for cooking (high smoke point, bypasses liver). Extra-virgin olive oil RAW only in salads (heat destroys its benefits). Coconut oil is also approved. Avoid all refined oils (sunflower, soy, canola) — these drive inflammation.',
      hi: 'दोनों अच्छे हैं, अलग use. घी पकाने में (high smoke point, liver bypass). Extra-virgin olive oil सिर्फ़ कच्चा salad में (गर्म करने से फायदे खत्म). नारियल तेल भी approved. Refined oils (सूरजमुखी, soy, canola) — कोई नहीं, ये inflammation करते हैं.',
    },
    linkedLessonDay: 22,
  },
  {
    id: 'q_total_fat',
    category: 'fats_oils',
    q: { en: 'How much fat per day?', hi: 'दिन में कितना fat?' },
    a: {
      en: 'General adult: 1 g per kg body weight. Active: 1.5 g/kg. Athlete: 1.8-2 g/kg. This is TOTAL fat (cooking + natural in food combined), NOT cooking-oil-only PLUS extras. Cooking medium = saturated fats only (ghee/butter/coconut).',
      hi: 'सामान्य वयस्क: 1 g प्रति kg वज़न. Active: 1.5 g/kg. एथलीट: 1.8-2 g/kg. यह कुल fat है (पकाने + natural foods combined), सिर्फ़ cooking oil ऊपर से नहीं. पकाने का माध्यम = सिर्फ़ saturated fats (घी/मक्खन/नारियल).',
    },
  },

  // ─── FASTING ───────────────────────────────────────────────────────────
  {
    id: 'q_intermittent_fasting',
    category: 'fasting',
    q: { en: 'Should I do intermittent fasting?', hi: 'क्या intermittent fasting करूँ?' },
    a: {
      en: 'A 12-14 hour overnight fast is built into the protocol (dinner before 8 PM, breakfast after 8 AM). Longer fasts (16+ hours) unlock autophagy — cellular cleanup. NOT for pregnant/lactating women, children, or elderly without supervision.',
      hi: '12-14 घंटे की रात की fasting protocol में पहले से है (dinner 8 बजे से पहले, नाश्ता 8 बजे के बाद). 16+ घंटे = autophagy unlock (कोशिका सफाई). गर्भवती/स्तनपान कराने वालियों, बच्चों, या बुज़ुर्गों के लिए बिना supervision नहीं.',
    },
  },
  {
    id: 'q_autophagy',
    category: 'fasting',
    q: { en: 'What is autophagy and when does it start?', hi: 'Autophagy क्या है, कब शुरू होती है?' },
    a: {
      en: 'Autophagy = body recycles damaged cells, removes misfolded proteins, cleans up. Starts around hour 14 of fasting, peaks at hour 16-18. The Fasting Tracker on Dashboard shows the metabolic stage you\'re in.',
      hi: 'Autophagy = शरीर खराब cells recycle करता है, misfolded proteins हटाता है, सफाई करता है. Fasting के 14 घंटे के आसपास शुरू, 16-18 घंटे पर peak. Dashboard पर Fasting Tracker आपकी metabolic stage दिखाता है.',
    },
  },
];

export const QUESTION_CATEGORIES: { id: QuestionCategory; en: string; hi: string; emoji: string }[] = [
  { id: 'diet_basics',   en: 'Diet Basics',     hi: 'आहार के मूल',    emoji: '🥗' },
  { id: 'banned_foods',  en: 'Banned Foods',    hi: 'मना खाने',       emoji: '🚫' },
  { id: 'protocol',      en: 'Protocol',        hi: 'प्रोटोकॉल',      emoji: '🌿' },
  { id: 'conditions',    en: 'Conditions',      hi: 'रोग',            emoji: '🩺' },
  { id: 'sleep',         en: 'Sleep',           hi: 'नींद',           emoji: '🌙' },
  { id: 'exercise',      en: 'Exercise',        hi: 'व्यायाम',        emoji: '💪' },
  { id: 'fats_oils',     en: 'Fats & Oils',     hi: 'वसा और तेल',     emoji: '🧈' },
  { id: 'fasting',       en: 'Fasting',         hi: 'उपवास',          emoji: '⏱️' },
];
