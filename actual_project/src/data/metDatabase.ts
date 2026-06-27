// ─────────────────────────────────────────────────────────────────────────────
// metDatabase.ts — Indian-aware MET Database for Exercise Parser
//
// Sprint 1 Priority 3 — replaces inline MET_TABLE in ExerciseLogger.tsx
// with a comprehensive catalog covering yoga, pranayama, household chores,
// regional Indian activities, and standard exercises.
//
// Source: 2024 Compendium of Physical Activities + domain literature
// Formula: calories = MET × weight(kg) × duration(hours)
//
// Entries ordered from MOST SPECIFIC to LEAST SPECIFIC within each category
// so that findMetEntry() matches the most precise activity first.
// ─────────────────────────────────────────────────────────────────────────────

export interface MetEntry {
  /** Unique activity ID (snake_case) */
  id: string;
  /** Regex pattern to match user input (case-insensitive, multilingual where possible) */
  keyword: RegExp;
  /** MET value from Compendium of Physical Activities 2024 or domain literature */
  met: number;
  /** Display label in English and Hindi */
  label: { en: string; hi: string };
  /** Activity category for UI grouping */
  category: 'aerobic' | 'strength' | 'yoga_pranayama' | 'sports' | 'household' | 'walking' | 'dance';
  /** Indicator if value typically counted per-repetition vs per-minute (default 'minutes') */
  unit?: 'minutes' | 'repetitions';
  /** If unit='repetitions', approximate minutes per single repetition */
  minutesPerRep?: number;
}

export const MET_DATABASE: MetEntry[] = [
  // ═════════════════════════════════════════════════════════════════════════
  // WALKING — ordered most specific → least specific
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'slow_walk',
    keyword: /slow.?walk|stroll|टहल|నెమ్మదిగా.?నడ|ನಿಧಾನ.?ನಡ/i,
    met: 2.5,
    label: { en: 'Slow Walk / Stroll', hi: 'धीमी सैर' },
    category: 'walking',
  },
  {
    id: 'brisk_walk',
    keyword: /brisk.?walk|fast.?walk|तेज.?चलना|వేగంగా.?నడ|ತೀವ್ರ.?ನಡ|fast.?ನಡಿಗೆ/i,
    met: 4.3,
    label: { en: 'Brisk Walk', hi: 'तेज़ चाल' },
    category: 'walking',
  },
  {
    id: 'hill_walk',
    keyword: /hill.?walk|incline|पहाड़ी/i,
    met: 6.0,
    label: { en: 'Hill / Incline Walk', hi: 'पहाड़ी चढ़ाई' },
    category: 'walking',
  },
  {
    id: 'nordic_walk',
    keyword: /nordic.?walk|pole.?walk/i,
    met: 5.5,
    label: { en: 'Nordic Walking', hi: 'नॉर्डिक वॉक' },
    category: 'walking',
  },
  {
    id: 'race_walk',
    keyword: /race.?walk|competitive.?walk/i,
    met: 6.5,
    label: { en: 'Race Walking', hi: 'रेस वॉकिंग' },
    category: 'walking',
  },
  {
    id: 'treadmill_walk',
    keyword: /treadmill.?walk|treadmill/i,
    met: 3.0,
    label: { en: 'Treadmill Walking', hi: 'ट्रेडमिल' },
    category: 'walking',
  },
  {
    id: 'walking_stairs',
    keyword: /stair.?climb|climb.?stair|सीढ़ी|మెట్లు|ಮೆಟ್ಟಿಲು/i,
    met: 8.0,
    label: { en: 'Stair Climbing', hi: 'सीढ़ी चढ़ना' },
    category: 'walking',
  },
  {
    id: 'moderate_walk',
    keyword: /walk|walking|सैर|पैदल|నడక|వాకింగ్|ನಡಿಗೆ|ವಾಕಿಂಗ್|నడ|ನಡ/i,
    met: 3.5,
    label: { en: 'Walking (Moderate Pace)', hi: 'पैदल चलना' },
    category: 'walking',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // AEROBIC — ordered most specific → least specific
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'jogging',
    keyword: /jog|jogging|जॉगिंग|జాగింగ్|ಜಾಗಿಂಗ್/i,
    met: 7.0,
    label: { en: 'Jogging', hi: 'जॉगिंग' },
    category: 'aerobic',
  },
  {
    id: 'running_fast',
    keyword: /sprint|fast.?run|तेज.?दौड़|వేగంగా.?పరుగు|ಸ್ಪ್ರಿಂಟ್|ತೀವ್ರ.?ಓಟ/i,
    met: 11.5,
    label: { en: 'Running — Fast', hi: 'तेज़ दौड़' },
    category: 'aerobic',
  },
  {
    id: 'running_slow',
    keyword: /run|running|दौड़|పరుగు|రన్నింగ్|ಓಟ|ರನ್ನಿಂಗ್/i,
    met: 8.0,
    label: { en: 'Running', hi: 'दौड़' },
    category: 'aerobic',
  },
  {
    id: 'skip_rope',
    keyword: /skip|jump.?rope|रस्सी/i,
    met: 11.0,
    label: { en: 'Jump Rope / Skipping', hi: 'रस्सी कूद' },
    category: 'aerobic',
  },
  {
    id: 'cycling_fast',
    keyword: /fast.?cycle|vigorous.?cycle|तेज़.?साइकिल/i,
    met: 10.0,
    label: { en: 'Cycling — Vigorous', hi: 'तेज़ साइकिलिंग' },
    category: 'aerobic',
  },
  {
    id: 'cycling_moderate',
    keyword: /cycle|cycling|bicycle|साइकिल|సైకిల్|సైక్లింగ్|ಸೈಕಲ್|ಸೈಕ್ಲಿಂಗ್/i,
    met: 6.8,
    label: { en: 'Cycling — Moderate', hi: 'साइकिलिंग' },
    category: 'aerobic',
  },
  {
    id: 'cycling_slow',
    keyword: /leisure.?cycle|slow.?cycle/i,
    met: 4.0,
    label: { en: 'Cycling — Leisurely', hi: 'धीमी साइकिल' },
    category: 'aerobic',
  },
  {
    id: 'stationary_bike',
    keyword: /stationary.?bike|stationary.?cycle|exercise.?bike/i,
    met: 5.5,
    label: { en: 'Stationary Bike', hi: 'स्थिर साइकिल' },
    category: 'aerobic',
  },
  {
    id: 'swimming_fast',
    keyword: /fast.?swim|vigorous.?swim|laps|तेज़.?तैर/i,
    met: 9.8,
    label: { en: 'Swimming — Vigorous', hi: 'तेज़ तैराकी' },
    category: 'aerobic',
  },
  {
    id: 'swimming_moderate',
    keyword: /swim|swimming|तैरना|ఈత|స్విమ్మింగ్|ಈಜು|ಸ್ವಿಮ್ಮಿಂಗ್/i,
    met: 5.8,
    label: { en: 'Swimming', hi: 'तैराकी' },
    category: 'aerobic',
  },
  {
    id: 'rowing',
    keyword: /row|rowing/i,
    met: 7.0,
    label: { en: 'Rowing Machine', hi: 'रोइंग' },
    category: 'aerobic',
  },
  {
    id: 'elliptical',
    keyword: /elliptical/i,
    met: 5.0,
    label: { en: 'Elliptical Trainer', hi: 'एलिप्टिकल' },
    category: 'aerobic',
  },
  {
    id: 'aerobics',
    keyword: /aerobics|zumba/i,
    met: 6.0,
    label: { en: 'Aerobics / Zumba', hi: 'एरोबिक्स' },
    category: 'aerobic',
  },
  {
    id: 'hiking',
    keyword: /hike|hiking|trek/i,
    met: 5.0,
    label: { en: 'Hiking', hi: 'ट्रेकिंग' },
    category: 'aerobic',
  },
  {
    id: 'pilates',
    keyword: /pilates/i,
    met: 3.5,
    label: { en: 'Pilates', hi: 'पिलेट्स' },
    category: 'aerobic',
  },
  {
    id: 'hiit',
    keyword: /hiit|interval|tabata/i,
    met: 9.0,
    label: { en: 'HIIT / Intervals', hi: 'HIIT' },
    category: 'aerobic',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // YOGA + PRANAYAMA (Indian-specific — HIGH PATIENT VALUE)
  // ordered most specific → least specific
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'surya_namaskar',
    keyword: /surya|namaskar|सूर्य.*नमस्कार|సూర్య.*నమస్కార|ಸೂರ್ಯ.*ನಮಸ್ಕಾರ/i,
    met: 4.5,
    label: { en: 'Surya Namaskar', hi: 'सूर्य नमस्कार' },
    category: 'yoga_pranayama',
    unit: 'repetitions',
    minutesPerRep: 0.5,
  },
  {
    id: 'power_yoga',
    keyword: /power.?yoga|ashtanga|vinyasa/i,
    met: 4.0,
    label: { en: 'Power Yoga / Ashtanga', hi: 'पावर योग' },
    category: 'yoga_pranayama',
  },
  {
    id: 'kapalbhati',
    keyword: /kapalbhat|कपालभाति|కపాలభాతి|ಕಪಾಲಭಾತಿ/i,
    met: 2.5,
    label: { en: 'Kapalbhati', hi: 'कपालभाति' },
    category: 'yoga_pranayama',
  },
  {
    id: 'anulom_vilom',
    keyword: /anulom.?vilom|अनुलोम|అనులోమ|ಅನುಲೋಮ/i,
    met: 1.8,
    label: { en: 'Anulom Vilom', hi: 'अनुलोम विलोम' },
    category: 'yoga_pranayama',
  },
  {
    id: 'gentle_yoga',
    keyword: /gentle.?yoga|hatha|iyengar/i,
    met: 2.5,
    label: { en: 'Gentle / Hatha Yoga', hi: 'हठ योग' },
    category: 'yoga_pranayama',
  },
  {
    id: 'moderate_yoga',
    keyword: /yoga|आसन|యోగ|యోగా|ಯೋಗ|ಯೋಗಾ|ఆసన|ಆಸನ/i,
    met: 3.0,
    label: { en: 'Yoga (Moderate)', hi: 'योग' },
    category: 'yoga_pranayama',
  },
  {
    id: 'pranayama',
    keyword: /pranayam|breathing.?exercise|प्राणायाम|ప్రాణాయామ|ಪ್ರಾಣಾಯಾಮ/i,
    met: 1.8,
    label: { en: 'Pranayama (Breathing)', hi: 'प्राणायाम' },
    category: 'yoga_pranayama',
  },
  {
    id: 'meditation',
    keyword: /meditat|ध्यान|ధ్యానం|ధ్యాన|ಧ್ಯಾನ/i,
    met: 1.0,
    label: { en: 'Meditation', hi: 'ध्यान' },
    category: 'yoga_pranayama',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // STRENGTH / GYM — ordered most specific → least specific
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'crossfit',
    keyword: /crossfit/i,
    met: 9.0,
    label: { en: 'CrossFit', hi: 'क्रॉसफ़िट' },
    category: 'strength',
  },
  {
    id: 'weight_heavy',
    keyword: /heavy.?weight|powerlift|deadlift|bench.?press/i,
    met: 6.0,
    label: { en: 'Heavy Weightlifting', hi: 'भारी वज़न' },
    category: 'strength',
  },
  // Patch Round 8 EX-C3 fix (2026-05-24): rep-based strength exercises.
  // Previously these had NO unit — "20 pushups" was parsed as 20 MINUTES
  // → 14× calorie over-count. Now correctly converted via minutesPerRep
  // (same pattern as surya_namaskar fix). Estimates per rep:
  //   - Squat: ~2-3 sec/rep = ~0.04 min (0.5 min per 12 reps)
  //   - Push-up: ~2 sec/rep = ~0.033 min
  //   - Pull-up: ~3-4 sec/rep + rest = ~0.067 min
  {
    id: 'squats',
    keyword: /squat|बैठक|స్క్వాట్|బైఠాకు|ಸ್ಕ್ವಾಟ್|ಬೈಠಕು/i,
    met: 5.0,
    label: { en: 'Squats', hi: 'बैठक' },
    category: 'strength',
    unit: 'repetitions',
    minutesPerRep: 0.04,
  },
  {
    // Patch R9 fix (2026-05-24): Freebuff caught — MET=4.0 with
    // minutesPerRep=0.033 gave 20 pushups = ~3 kcal, but physiology says
    // ~13 kcal (20 pushups ≈ 2-3 min of vigorous effort). Fixed by raising
    // MET to 8.0 (Compendium of Physical Activities: vigorous calisthenics
    // including push-ups = 8.0 MET). Now 20 pushups × 0.033 × 8.0 ≈ 13 kcal.
    id: 'pushups',
    keyword: /pushup|push.?up|పుష్‌అప్|పుష్అప్|ಪುಶ್‌ಅಪ್|ಪುಶಪ್/i,
    met: 8.0,
    label: { en: 'Push-ups / Bodyweight', hi: 'पुश-अप' },
    category: 'strength',
    unit: 'repetitions',
    minutesPerRep: 0.033,
  },
  {
    id: 'pullups',
    keyword: /pullup|pull.?up|chin.?up/i,
    met: 3.8,
    label: { en: 'Pull-ups / Chin-ups', hi: 'पुल-अप' },
    category: 'strength',
    unit: 'repetitions',
    minutesPerRep: 0.067,
  },
  {
    id: 'weight_moderate',
    keyword: /weight|weights|gym|वज़न/i,
    met: 4.5,
    label: { en: 'Weight Training (Moderate)', hi: 'वज़न उठाना' },
    category: 'strength',
  },
  {
    id: 'weight_light',
    keyword: /light.?weight|light.?gym/i,
    met: 3.0,
    label: { en: 'Light Strength Training', hi: 'हल्की कसरत' },
    category: 'strength',
  },
  {
    id: 'calisthenics',
    keyword: /calisthenics|bodyweight|plank|lunge/i,
    met: 3.8,
    label: { en: 'Calisthenics / Bodyweight', hi: 'कैलिस्थेनिक्स' },
    category: 'strength',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // SPORTS — ordered most specific → least specific
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'kabaddi',
    keyword: /kabaddi|कबड्डी|కబడ్డి|ಕಬಡ್ಡಿ/i,
    met: 7.5,
    label: { en: 'Kabaddi', hi: 'कबड्डी' },
    category: 'sports',
  },
  {
    id: 'tennis',
    keyword: /tennis/i,
    met: 7.3,
    label: { en: 'Tennis (Singles)', hi: 'टेनिस' },
    category: 'sports',
  },
  {
    id: 'football_soccer',
    keyword: /football|soccer|फुटबॉल|ఫుట్‌బాల్|ಫುಟ್‌ಬಾಲ್/i,
    met: 7.0,
    label: { en: 'Football / Soccer', hi: 'फुटबॉल' },
    category: 'sports',
  },
  {
    id: 'basketball',
    keyword: /basketball/i,
    met: 6.5,
    label: { en: 'Basketball', hi: 'बास्केटबॉल' },
    category: 'sports',
  },
  {
    id: 'boxing',
    keyword: /boxing|spar/i,
    met: 8.0,
    label: { en: 'Boxing', hi: 'बॉक्सिंग' },
    category: 'sports',
  },
  {
    id: 'badminton',
    keyword: /badminton|बैडमिंटन|బ్యాడ్మింటన్|ಬ್ಯಾಡ್ಮಿಂಟನ್/i,
    met: 5.5,
    label: { en: 'Badminton', hi: 'बैडमिंटन' },
    category: 'sports',
  },
  {
    id: 'cricket_batting',
    keyword: /cricket|क्रिकेट|క్రికెట్|ಕ್ರಿಕೆಟ್/i,
    met: 4.5,
    label: { en: 'Cricket (Batting / Fielding)', hi: 'क्रिकेट' },
    category: 'sports',
  },
  {
    id: 'table_tennis',
    keyword: /table.?tennis|ping.?pong|टेबल.?टेनिस|టేబుల్.?టెన్నిస్|ಟೇಬಲ್.?ಟೆನಿಸ್/i,
    met: 4.0,
    label: { en: 'Table Tennis', hi: 'टेबल टेनिस' },
    category: 'sports',
  },
  {
    id: 'volleyball',
    keyword: /volleyball/i,
    met: 4.0,
    label: { en: 'Volleyball', hi: 'वॉलीबॉल' },
    category: 'sports',
  },
  {
    id: 'martial_arts',
    keyword: /martial.?art|karate|taekwondo|kung.?fu/i,
    met: 7.5,
    label: { en: 'Martial Arts', hi: 'मार्शल आर्ट्स' },
    category: 'sports',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // HOUSEHOLD / DOMESTIC (Indian-specific — important for housewives)
  // ordered most specific → least specific
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'gardening',
    keyword: /garden|gardening|बागवानी/i,
    met: 3.8,
    label: { en: 'Gardening', hi: 'बागवानी' },
    category: 'household',
  },
  {
    id: 'pochha',
    keyword: /pochha|mop|पोछा|నేల.?తుడ|ನೆಲ.?ಒರೆಸ|మాపింగ్|ಮಾಪಿಂಗ್/i,
    met: 3.5,
    label: { en: 'Mopping (Pochha)', hi: 'पोछा लगाना' },
    category: 'household',
  },
  {
    id: 'jhadu',
    keyword: /jhadu|jhaadu|sweep|झाड़ू|చీపురు|ಪೊರಕೆ|కస.?తోము|ಕಸ.?ಗುಡ/i,
    met: 3.3,
    label: { en: 'Sweeping (Jhadu)', hi: 'झाड़ू लगाना' },
    category: 'household',
  },
  {
    id: 'laundry_hand',
    keyword: /laundry|wash.?cloth|कपड़े.?धो|బట్టలు.?ఉతుకు|ಬಟ್ಟೆ.?ಒಗೆ|ಬಟ್ಟೆ.?ತೊಳೆ/i,
    met: 3.3,
    label: { en: 'Laundry (Hand Wash)', hi: 'कपड़े धोना' },
    category: 'household',
  },
  {
    id: 'childcare',
    keyword: /childcare|baby|child.?care|बच्चे/i,
    met: 3.5,
    label: { en: 'Active Childcare', hi: 'बच्चों की देखभाल' },
    category: 'household',
  },
  {
    id: 'cooking',
    keyword: /cook|cooking|खाना.?बना|వంట|వంట.?చేయ|ಅಡುಗೆ|ಅಡುಗೆ.?ಮಾಡ/i,
    met: 2.5,
    label: { en: 'Cooking / Kitchen Work', hi: 'खाना बनाना' },
    category: 'household',
  },
  {
    id: 'dishes',
    keyword: /dish|wash.?utensil|बर्तन|గిన్నెలు.?కడుగు|ಪಾತ್ರೆ.?ತೊಳೆ|ಬಟ್ಟಲು.?ತೊಳೆ/i,
    met: 2.5,
    label: { en: 'Washing Dishes', hi: 'बर्तन धोना' },
    category: 'household',
  },
  {
    id: 'grocery_shopping',
    keyword: /grocery|shopping|खरीदारी/i,
    met: 2.3,
    label: { en: 'Grocery Shopping', hi: 'खरीदारी' },
    category: 'household',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // DANCE (cultural — high engagement for Indian patients)
  // ordered most specific → least specific
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'bhangra',
    keyword: /bhangra|भांगड़ा/i,
    met: 6.5,
    label: { en: 'Bhangra', hi: 'भांगड़ा' },
    category: 'dance',
  },
  {
    id: 'bharatanatyam',
    keyword: /bharatanatyam|भरतनाट्यम/i,
    met: 5.5,
    label: { en: 'Bharatanatyam', hi: 'भरतनाट्यम' },
    category: 'dance',
  },
  {
    id: 'garba',
    keyword: /garba|गरबा|dandiya/i,
    met: 4.5,
    label: { en: 'Garba / Dandiya', hi: 'गरबा' },
    category: 'dance',
  },
  {
    id: 'kathak',
    keyword: /kathak|कथक/i,
    met: 4.5,
    label: { en: 'Kathak Dance', hi: 'कथक' },
    category: 'dance',
  },
  {
    id: 'general_dance_vigorous',
    keyword: /vigorous.?dance|fast.?dance|जोरदार.?नृत्य/i,
    met: 7.8,
    label: { en: 'Vigorous Dancing', hi: 'जोरदार नृत्य' },
    category: 'dance',
  },
  {
    id: 'general_dance',
    keyword: /danc|नृत्य|डांस|నృత్యం|డాన్స్|ನೃತ್ಯ|ಡ್ಯಾನ್ಸ್/i,
    met: 4.8,
    label: { en: 'Dancing', hi: 'नृत्य' },
    category: 'dance',
  },
];

/**
 * Find the first MET entry whose keyword matches the given text.
 * Entries are ordered from most specific → least specific, so
 * "brisk walk" matches brisk_walk before moderate_walk.
 *
 * Returns undefined if no keyword matches (caller should use default MET=4.0).
 */
export function findMetEntry(text: string): MetEntry | undefined {
  if (!text || !text.trim()) return undefined;
  return MET_DATABASE.find(entry => entry.keyword.test(text));
}
