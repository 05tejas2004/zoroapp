// ─────────────────────────────────────────────────────────────────────────────
// workoutRoutines.ts — Pre-built book-aligned workout routines.
//
// Inspired by Healthify Me's routine cards (Core Plus, Lower Body Mobility,
// Kettlebell 30, etc.) but built around Heal From The Root protocol:
//   - Morning Lung window pranayama (3-5 AM)
//   - Post-lunch glucose-dropping walk
//   - Pitta-balancing evening yoga
//   - Low-impact strength for chronic patients (T2D / HTN safe)
// ─────────────────────────────────────────────────────────────────────────────

export type RoutineCategory =
  | 'mobility'
  | 'breath'
  | 'walk'
  | 'yoga'
  | 'strength'
  | 'cardio';

export type RoutineIntensity = 'light' | 'moderate' | 'vigorous';

export interface WorkoutRoutine {
  id: string;
  name: { en: string; hi: string };
  category: RoutineCategory;
  intensity: RoutineIntensity;
  durationMin: number;
  estCaloriesBurned: number;
  bestTimeWindow: { en: string; hi: string };
  exercises: { en: string; hi: string }[];
  benefits: { en: string; hi: string };
  bookEvidence?: string;
  /** Patient-condition flags for filtering. */
  diabetes_friendly: boolean;
  hypertension_friendly: boolean;
  joint_safe: boolean;
  /** Suitable phases of the 90-day protocol. */
  phase: ('clean' | 'heal' | 'maintain')[];
  /** Tint for card styling. */
  tint: string;
  accentColor: string;
  emoji: string;
}

export const WORKOUT_ROUTINES: WorkoutRoutine[] = [
  // ─── 1. MORNING BREATH/MOBILITY ────────────────────────────────────────
  {
    id: 'morning_pranayama_mobility',
    name: { en: 'Morning Lung Window — Pranayama & Mobility', hi: 'सुबह फेफड़े window — प्राणायाम और गतिशीलता' },
    category: 'breath',
    intensity: 'light',
    durationMin: 15,
    estCaloriesBurned: 35,
    bestTimeWindow: { en: '5:00 – 7:00 AM (Lung healing window)', hi: '5:00 – 7:00 AM (फेफड़े healing window)' },
    exercises: [
      { en: 'Anulom Vilom (alternate nostril) — 5 min', hi: 'अनुलोम विलोम — 5 मिनट' },
      { en: 'Bhramari (humming bee breath) — 3 min', hi: 'भ्रामरी — 3 मिनट' },
      { en: 'Neck rolls — 1 min', hi: 'गर्दन rotation — 1 मिनट' },
      { en: 'Shoulder rolls — 1 min', hi: 'कंधे rotation — 1 मिनट' },
      { en: 'Cat-cow flow — 3 min', hi: 'मार्जारी आसन — 3 मिनट' },
      { en: 'Standing forward fold — 2 min', hi: 'उत्तानासन — 2 मिनट' },
    ],
    benefits: {
      en: 'Activates oxygen exchange at lung peak window. Lowers cortisol. Preps body for the day. Safe for all chronic patients.',
      hi: 'फेफड़े के peak window में oxygen exchange. Cortisol घटाता. दिन की तैयारी. सभी chronic patients के लिए safe.',
    },
    bookEvidence: 'Chapter 7 — Lung window 3-5 AM, Mobility 5-7 AM. Breathwork increases parasympathetic tone.',
    diabetes_friendly: true,
    hypertension_friendly: true,
    joint_safe: true,
    phase: ['clean', 'heal', 'maintain'],
    tint: 'tint-gold',
    accentColor: '#C9963A',
    emoji: '🌅',
  },

  // ─── 2. POST-LUNCH GLUCOSE WALK ────────────────────────────────────────
  {
    id: 'post_lunch_walk',
    name: { en: 'Post-Lunch Walk — Glucose Drop', hi: 'दोपहर के बाद walk — Glucose कम करना' },
    category: 'walk',
    intensity: 'light',
    durationMin: 15,
    estCaloriesBurned: 70,
    bestTimeWindow: { en: '1:30 – 2:00 PM (after lunch)', hi: '1:30 – 2:00 PM (दोपहर के बाद)' },
    exercises: [
      { en: 'Gentle walk — 15 min at conversational pace', hi: 'हल्की walk — 15 मिनट conversational गति में' },
      { en: 'Focus: posture upright, breathing steady', hi: 'Focus: मुद्रा सीधी, साँस स्थिर' },
      { en: 'Avoid hills if HTN', hi: 'अगर HTN है तो चढ़ाई avoid करें' },
    ],
    benefits: {
      en: 'Drops post-prandial glucose 20-30% (clinical data). Aids digestion. Non-negotiable in book protocol.',
      hi: 'खाने के बाद glucose 20-30% कम करता. पाचन में मदद. Book protocol में non-negotiable.',
    },
    bookEvidence: 'Chapter 9 — Post-lunch 15-min walk = single biggest behavioral lever for T2D reversal.',
    diabetes_friendly: true,
    hypertension_friendly: true,
    joint_safe: true,
    phase: ['clean', 'heal', 'maintain'],
    tint: 'tint-forest',
    accentColor: '#3D7A52',
    emoji: '🚶',
  },

  // ─── 3. EVENING PITTA YOGA ─────────────────────────────────────────────
  {
    id: 'evening_pitta_yoga',
    name: { en: 'Evening Yoga — Pitta-Balancing', hi: 'शाम का योग — पित्त शामक' },
    category: 'yoga',
    intensity: 'moderate',
    durationMin: 20,
    estCaloriesBurned: 95,
    bestTimeWindow: { en: '6:00 – 7:00 PM (post-tea, before dinner)', hi: '6:00 – 7:00 PM (दिनभर के बाद)' },
    exercises: [
      { en: 'Sukhasana grounding — 2 min', hi: 'सुखासन — 2 मिनट' },
      { en: 'Cat-cow — 3 min', hi: 'मार्जारी — 3 मिनट' },
      { en: 'Adho Mukha Svanasana (downward dog) — 2 min', hi: 'अधो मुख श्वानासन — 2 मिनट' },
      { en: 'Trikonasana (triangle) — 3 min each side', hi: 'त्रिकोणासन — हर side 3 मिनट' },
      { en: 'Setu Bandhasana (bridge) — 3 min', hi: 'सेतु बंधासन — 3 मिनट' },
      { en: 'Supta Baddha Konasana — 3 min', hi: 'सुप्त बद्ध कोणासन — 3 मिनट' },
      { en: 'Shavasana — 4 min cooling', hi: 'शवासन — 4 मिनट विश्राम' },
    ],
    benefits: {
      en: 'Cools pitta. Improves insulin sensitivity. Lowers evening blood pressure. Prepares body for golden sleep window.',
      hi: 'पित्त शांत. Insulin sensitivity बढ़ाता. शाम का BP कम. Golden sleep window की तैयारी.',
    },
    bookEvidence: 'Chapter 7 — Evening cooling yoga aligns with circadian wind-down.',
    diabetes_friendly: true,
    hypertension_friendly: true,
    joint_safe: true,
    phase: ['heal', 'maintain'],
    tint: 'tint-forest',
    accentColor: '#2D5A3D',
    emoji: '🧘',
  },

  // ─── 4. CORE STRENGTH (LOW-IMPACT) ─────────────────────────────────────
  {
    id: 'core_strength_low_impact',
    name: { en: 'Core Strength — Low Impact', hi: 'Core शक्ति — कम impact' },
    category: 'strength',
    intensity: 'moderate',
    durationMin: 20,
    estCaloriesBurned: 130,
    bestTimeWindow: { en: '11:00 AM – 1:00 PM (Heart window — peak strength)', hi: '11:00 AM – 1:00 PM (हृदय window — peak शक्ति)' },
    exercises: [
      { en: 'Plank — 30s × 3', hi: 'Plank — 30s × 3' },
      { en: 'Modified side plank (knee down) — 20s each side × 2', hi: 'Modified side plank — हर side 20s × 2' },
      { en: 'Glute bridges — 12 reps × 3', hi: 'Glute bridges — 12 reps × 3' },
      { en: 'Bird-dog (alternating arm-leg) — 10 reps × 3', hi: 'Bird-dog — 10 reps × 3' },
      { en: 'Dead bug — 10 reps × 3', hi: 'Dead bug — 10 reps × 3' },
      { en: 'Wall sit — 30s × 2', hi: 'Wall sit — 30s × 2' },
    ],
    benefits: {
      en: 'Builds spinal stability + core endurance. Improves posture. Reduces back pain. Safe for diabetic + HTN patients.',
      hi: 'रीढ़ की मजबूती + Core endurance. मुद्रा सुधार. पीठ दर्द कम. Diabetic + HTN के लिए safe.',
    },
    bookEvidence: 'Chapter 10 — Resistance training during Heart window aligns with peak strength capacity.',
    diabetes_friendly: true,
    hypertension_friendly: true,
    joint_safe: true,
    phase: ['heal', 'maintain'],
    tint: 'tint-forest',
    accentColor: '#2D5A3D',
    emoji: '💪',
  },

  // ─── 5. LOWER BODY MOBILITY ────────────────────────────────────────────
  {
    id: 'lower_body_mobility',
    name: { en: 'Lower Body Mobility — Hips & Knees', hi: 'पैरों की गतिशीलता — कूल्हे और घुटने' },
    category: 'mobility',
    intensity: 'light',
    durationMin: 18,
    estCaloriesBurned: 50,
    bestTimeWindow: { en: 'Any time (recovery-focused)', hi: 'कभी भी (recovery focus)' },
    exercises: [
      { en: 'Hip circles — 10 each direction', hi: 'कूल्हा circle — 10 हर direction' },
      { en: 'Leg swings (front-back) — 12 each side', hi: 'पैर swing आगे-पीछे — 12 हर side' },
      { en: 'Deep squat hold — 1 min', hi: 'गहरी squat hold — 1 मिनट' },
      { en: 'Pigeon pose — 2 min each side', hi: 'कबूतर आसन — 2 मिनट हर side' },
      { en: 'Calf stretch — 1 min each leg', hi: 'पिंडली खिंचाव — 1 मिनट हर पैर' },
      { en: 'Hamstring stretch — 1 min each leg', hi: 'Hamstring खिंचाव — 1 मिनट हर पैर' },
      { en: 'Ankle rotations — 10 each', hi: 'टखना rotation — 10 हर side' },
    ],
    benefits: {
      en: 'Restores hip mobility for desk-bound patients. Improves knee health. Joint-safe for arthritis.',
      hi: 'Desk-bound patients के लिए कूल्हे की गतिशीलता. घुटने की सेहत. Arthritis के लिए safe.',
    },
    diabetes_friendly: true,
    hypertension_friendly: true,
    joint_safe: true,
    phase: ['clean', 'heal', 'maintain'],
    tint: 'tint-forest',
    accentColor: '#3D7A52',
    emoji: '🦵',
  },

  // ─── 6. BRISK WALKING CARDIO ───────────────────────────────────────────
  {
    id: 'brisk_walk_cardio',
    name: { en: 'Brisk Walking — Cardiovascular', hi: 'तेज walk — हृदय व्यायाम' },
    category: 'cardio',
    intensity: 'moderate',
    durationMin: 30,
    estCaloriesBurned: 165,
    bestTimeWindow: { en: '6:00 – 8:00 AM OR 5:00 – 6:00 PM', hi: '6:00 – 8:00 AM या 5:00 – 6:00 PM' },
    exercises: [
      { en: 'Warm-up walk — 3 min', hi: 'गर्म walk — 3 मिनट' },
      { en: 'Brisk pace — 20 min (conversational but breathing heavier)', hi: 'तेज गति — 20 मिनट (बात कर सकें पर साँस भारी हो)' },
      { en: 'Optional: short intervals (1 min faster) × 4', hi: 'Optional: छोटे intervals (1 मिनट तेज) × 4' },
      { en: 'Cool-down walk — 5 min', hi: 'ठंडा walk — 5 मिनट' },
      { en: 'Light stretching — 2 min', hi: 'हल्का खिंचाव — 2 मिनट' },
    ],
    benefits: {
      en: 'Most book-aligned cardio. Improves HbA1c, BP, cholesterol simultaneously. Better than running for joints.',
      hi: 'Book-aligned सबसे अच्छा cardio. HbA1c, BP, cholesterol सब सुधार. दौड़ने से जोड़ों के लिए बेहतर.',
    },
    bookEvidence: 'Chapter 10 — Brisk walking shown to outperform running for chronic disease reversal in 35-65 age group.',
    diabetes_friendly: true,
    hypertension_friendly: true,
    joint_safe: true,
    phase: ['clean', 'heal', 'maintain'],
    tint: 'tint-forest',
    accentColor: '#3D7A52',
    emoji: '🚶‍♂️',
  },

  // ─── 7. RESISTANCE TRAINING ────────────────────────────────────────────
  {
    id: 'resistance_bodyweight',
    name: { en: 'Resistance — Bodyweight Strength', hi: 'शरीर वजन — strength' },
    category: 'strength',
    intensity: 'moderate',
    durationMin: 25,
    estCaloriesBurned: 170,
    bestTimeWindow: { en: '11:00 AM – 1:00 PM (Heart window)', hi: '11:00 AM – 1:00 PM (हृदय window)' },
    exercises: [
      { en: 'Bodyweight squats — 12 reps × 3', hi: 'Squats — 12 reps × 3' },
      { en: 'Push-ups (modified if needed) — 8 reps × 3', hi: 'Push-ups — 8 reps × 3' },
      { en: 'Lunges (each leg) — 10 reps × 3', hi: 'Lunges (हर पैर) — 10 reps × 3' },
      { en: 'Step-ups — 12 each leg × 2', hi: 'Step-ups — 12 हर पैर × 2' },
      { en: 'Doorway rows (use towel) — 10 reps × 3', hi: 'Doorway rows — 10 reps × 3' },
      { en: 'Plank → push-up walks — 5 reps × 2', hi: 'Plank → push-up walks — 5 reps × 2' },
    ],
    benefits: {
      en: 'Builds muscle mass = better insulin sensitivity + glucose disposal. Critical for T2D reversal.',
      hi: 'Muscle mass = Insulin sensitivity + glucose disposal. T2D reversal के लिए critical.',
    },
    bookEvidence: 'Chapter 10 — Muscle mass loss = insulin resistance. Resistance training reverses this in 12 weeks.',
    diabetes_friendly: true,
    hypertension_friendly: true,
    joint_safe: true,
    phase: ['heal', 'maintain'],
    tint: 'tint-forest',
    accentColor: '#2D5A3D',
    emoji: '🏋️',
  },

  // ─── 8. TRIDOSHIC PRANAYAMA SET ────────────────────────────────────────
  {
    id: 'tridoshic_pranayama',
    name: { en: 'Tridoshic Pranayama Set', hi: 'त्रिदोषिक प्राणायाम' },
    category: 'breath',
    intensity: 'light',
    durationMin: 10,
    estCaloriesBurned: 25,
    bestTimeWindow: { en: 'Any time (especially before sleep)', hi: 'कभी भी (खासकर सोने से पहले)' },
    exercises: [
      { en: 'Bhastrika (bellows) — 1 min (Kapha-reducing)', hi: 'भस्त्रिका — 1 मिनट (Kapha कम)' },
      { en: 'Anulom Vilom — 4 min (balancing all 3 doshas)', hi: 'अनुलोम विलोम — 4 मिनट (तीनों doshas balance)' },
      { en: 'Sheetali (cooling) — 2 min (Pitta-pacifying)', hi: 'शीतली — 2 मिनट (पित्त शामक)' },
      { en: 'Bhramari (humming) — 2 min (Vata-calming)', hi: 'भ्रामरी — 2 मिनट (वात शामक)' },
      { en: 'Silent breathing — 1 min', hi: 'मौन साँस — 1 मिनट' },
    ],
    benefits: {
      en: 'Activates parasympathetic. Improves HRV. Balances all 3 doshas. Lowers cortisol before sleep.',
      hi: 'Parasympathetic सक्रिय. HRV सुधार. तीनों doshas balance. सोने से पहले cortisol कम.',
    },
    bookEvidence: 'Chapter 7 (Ayurvedic foundations) + Chapter 14 — pranayama as cortisol regulator.',
    diabetes_friendly: true,
    hypertension_friendly: true,
    joint_safe: true,
    phase: ['clean', 'heal', 'maintain'],
    tint: 'tint-forest',
    accentColor: '#2D5A3D',
    emoji: '🌬️',
  },
];

export function getRoutineById(id: string): WorkoutRoutine | undefined {
  return WORKOUT_ROUTINES.find(r => r.id === id);
}

export function filterRoutines(filters: {
  category?: RoutineCategory;
  maxDuration?: number;
  diabetic?: boolean;
  hypertensive?: boolean;
  jointConcerns?: boolean;
  phase?: 'clean' | 'heal' | 'maintain';
}): WorkoutRoutine[] {
  return WORKOUT_ROUTINES.filter(r => {
    if (filters.category && r.category !== filters.category) return false;
    if (filters.maxDuration !== undefined && r.durationMin > filters.maxDuration) return false;
    if (filters.diabetic && !r.diabetes_friendly) return false;
    if (filters.hypertensive && !r.hypertension_friendly) return false;
    if (filters.jointConcerns && !r.joint_safe) return false;
    if (filters.phase && !r.phase.includes(filters.phase)) return false;
    return true;
  });
}
