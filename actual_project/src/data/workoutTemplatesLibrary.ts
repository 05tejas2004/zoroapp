// ─────────────────────────────────────────────────────────────────────────────
// workoutTemplatesLibrary.ts — Static workout templates per Sir's book
// (replaces AI workout suggester — no API needed)
//
// Sir's directive (2026-05-16): All clinical decisions deterministic. Workout
// programs come from book templates filtered by patient profile.
//
// Structure:
//   • Each template has: duration, difficulty, target conditions
//   • Filtered by: gym vs home · phase · diabetic tier · age · fitness level
//   • Patient picks → gets full workout with reps/sets/timing
// ─────────────────────────────────────────────────────────────────────────────

export type WorkoutCategory =
  | 'morning_yoga_family'   // Sir's "Morning yoga family" mandate
  | 'evening_strength'      // Sir's "Evening strength family" mandate
  | 'walking_routine'       // 5k+5k = 10k daily mandate
  | 'pranayama'             // Breathing exercises
  | 'gym_session'           // For gym-going patients
  | 'recovery'              // Rest day / injury recovery
  | 'wind_down';            // Night ritual for sleep prep

export type WorkoutLocation = 'home' | 'gym' | 'outdoor' | 'anywhere';
export type WorkoutDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type WorkoutDuration = 5 | 10 | 15 | 20 | 30 | 45 | 60; // minutes

export interface WorkoutExercise {
  name: string;
  hindiName?: string;
  /** Sets x reps OR duration string */
  prescription: string;
  /** Brief technique cue. */
  cue?: string;
  /** Maps to a MET entry for calorie calculation. */
  metId?: string;
  emoji?: string;
}

export interface WorkoutTemplate {
  id: string;
  category: WorkoutCategory;
  name: string;
  hindiName?: string;
  emoji: string;
  difficulty: WorkoutDifficulty;
  durationMinutes: WorkoutDuration;
  location: WorkoutLocation;
  /** Conditions for which this is contraindicated. */
  contraindications?: string[];
  /** Best fit conditions/profiles. */
  bestFor?: string[];
  /** Estimated calories for 70kg patient (illustrative). */
  estimatedKcal70kg: number;
  /** The exercises in order. */
  exercises: WorkoutExercise[];
  /** Important note shown to patient. */
  note?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 🌅 MORNING YOGA FAMILY (Sir's mandatory morning routine)
// ─────────────────────────────────────────────────────────────────────────────

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'morning_full_30',
    category: 'morning_yoga_family',
    name: 'Sir\'s Full Morning Routine',
    hindiName: 'सुबह का पूरा प्रोटोकॉल',
    emoji: '☀️',
    difficulty: 'beginner',
    durationMinutes: 30,
    location: 'home',
    estimatedKcal70kg: 110,
    bestFor: ['All patients · Day 1 baseline'],
    exercises: [
      { name: 'Anulom-Vilom', hindiName: 'अनुलोम विलोम', prescription: '5 min', cue: 'Alternate nostril, slow', metId: 'pranayama', emoji: '🌬️' },
      { name: 'Bhramari', hindiName: 'भ्रामरी', prescription: '3 min', cue: 'Humming bee, mouth closed', metId: 'pranayama', emoji: '🐝' },
      { name: 'Kapalbhati', hindiName: 'कपालभाति', prescription: '2 min', cue: 'Forceful exhale only', metId: 'pranayama', emoji: '💨' },
      { name: 'Surya Namaskar', hindiName: 'सूर्य नमस्कार', prescription: '5 rounds', cue: '12 poses per round', metId: 'surya_namaskar', emoji: '☀️' },
      { name: 'Hatha Yoga Flow', prescription: '10 min', cue: 'Hold each pose 30s', metId: 'yoga_hatha', emoji: '🧘' },
      { name: 'Walking + Sunlight', hindiName: 'सूरज में चलना', prescription: '20-30 min · target 5,000 steps', metId: 'walking_brisk', emoji: '🚶‍♂️' },
    ],
    note: 'Per Sir\'s protocol — complete by 7:30 AM for optimal cortisol pattern.',
  },
  {
    id: 'morning_quick_15',
    category: 'morning_yoga_family',
    name: 'Quick Morning Energizer (15 min)',
    hindiName: '15 मिनट जल्दी रूटीन',
    emoji: '⚡',
    difficulty: 'beginner',
    durationMinutes: 15,
    location: 'home',
    estimatedKcal70kg: 55,
    bestFor: ['Busy mornings · time-crunched patients'],
    exercises: [
      { name: 'Pranayama', prescription: '5 min', cue: 'Mix Anulom-Vilom + Bhramari', metId: 'pranayama', emoji: '🌬️' },
      { name: 'Surya Namaskar', prescription: '3 rounds', metId: 'surya_namaskar', emoji: '☀️' },
      { name: 'Brisk walk', prescription: '7-8 min', cue: 'Outdoor or in-place', metId: 'walking_brisk', emoji: '🚶' },
    ],
  },
  {
    id: 'pranayama_only',
    category: 'pranayama',
    name: 'Pure Pranayama Session',
    hindiName: 'सिर्फ़ प्राणायाम',
    emoji: '🌬️',
    difficulty: 'beginner',
    durationMinutes: 15,
    location: 'anywhere',
    estimatedKcal70kg: 25,
    bestFor: ['Stress relief · fatigue day · rest day'],
    exercises: [
      { name: 'Box breathing', prescription: '4 min', cue: '4-4-4-4 count', metId: 'pranayama', emoji: '🟦' },
      { name: 'Anulom-Vilom', prescription: '5 min', metId: 'pranayama', emoji: '🌬️' },
      { name: 'Bhramari', prescription: '3 min', metId: 'pranayama', emoji: '🐝' },
      { name: 'Kapalbhati', prescription: '3 min', metId: 'pranayama', emoji: '💨' },
    ],
  },

  // ─── 🌇 EVENING STRENGTH FAMILY ─────────────────────────────────────
  {
    id: 'home_strength_30',
    category: 'evening_strength',
    name: 'Sir\'s Home Strength Workout',
    hindiName: 'घर पर ताक़त वाली कसरत',
    emoji: '💪',
    difficulty: 'beginner',
    durationMinutes: 30,
    location: 'home',
    estimatedKcal70kg: 175,
    bestFor: ['All patients · Phase 1 baseline'],
    exercises: [
      { name: 'Warm-up walk', prescription: '5 min', cue: 'In-place if no space', metId: 'walking_moderate', emoji: '🚶' },
      { name: 'Bodyweight Squats', prescription: '3 sets × 12', cue: 'Knees behind toes', metId: 'squats', emoji: '🦵' },
      { name: 'Push-ups (knee version OK)', prescription: '3 sets × 8', cue: 'Elbows close to body', metId: 'pushups', emoji: '💪' },
      { name: 'Plank', prescription: '3 sets × 30 sec', cue: 'Straight line shoulder-heel', metId: 'plank', emoji: '🪵' },
      { name: 'Lunges', prescription: '3 sets × 10 each leg', metId: 'lunges', emoji: '🦵' },
      { name: 'Cool-down walk', prescription: '5 min', metId: 'walking_moderate', emoji: '🧊' },
    ],
    note: 'Beginners: do all exercises 1 set first week, build to 3 sets by week 3.',
  },
  {
    id: 'home_strength_beginner_15',
    category: 'evening_strength',
    name: 'Beginner Home Workout (15 min)',
    hindiName: 'शुरुआती कसरत',
    emoji: '🌱',
    difficulty: 'beginner',
    durationMinutes: 15,
    location: 'home',
    estimatedKcal70kg: 85,
    bestFor: ['New to exercise · elderly · post-injury'],
    exercises: [
      { name: 'Squats (chair-assisted)', prescription: '2 sets × 8', cue: 'Sit-stand pattern', metId: 'squats', emoji: '🪑' },
      { name: 'Wall push-ups', prescription: '2 sets × 8', cue: 'Push off wall', metId: 'pushups', emoji: '🧱' },
      { name: 'Plank (knee version)', prescription: '2 sets × 20 sec', metId: 'plank', emoji: '🪵' },
      { name: 'Standing march', prescription: '2 sets × 1 min', cue: 'High knees in place', metId: 'walking_moderate', emoji: '🚶' },
    ],
  },
  {
    id: 'gym_strength_45',
    category: 'gym_session',
    name: 'Gym Strength Session',
    hindiName: 'जिम कसरत',
    emoji: '🏋️',
    difficulty: 'intermediate',
    durationMinutes: 45,
    location: 'gym',
    estimatedKcal70kg: 290,
    bestFor: ['Patients with gym access · Phase 2+'],
    exercises: [
      { name: 'Treadmill warm-up', prescription: '8 min · 5-6 km/h', metId: 'walking_brisk', emoji: '🏃' },
      { name: 'Lat pulldown', prescription: '3 sets × 12', cue: 'Squeeze shoulder blades', metId: 'strength_moderate', emoji: '⬇️' },
      { name: 'Leg press', prescription: '3 sets × 12', cue: 'Don\'t lock knees', metId: 'strength_moderate', emoji: '🦵' },
      { name: 'Chest press machine', prescription: '3 sets × 10', metId: 'strength_moderate', emoji: '💪' },
      { name: 'Seated row', prescription: '3 sets × 12', metId: 'strength_moderate', emoji: '🚣' },
      { name: 'Plank', prescription: '3 sets × 45 sec', metId: 'plank', emoji: '🪵' },
      { name: 'Cool-down walk', prescription: '5 min', metId: 'walking_moderate', emoji: '🧊' },
    ],
    contraindications: ['severe hypertension · uncontrolled diabetes · recent surgery'],
  },

  // ─── 🚶 WALKING ROUTINES ────────────────────────────────────────────
  {
    id: 'walking_5k_morning',
    category: 'walking_routine',
    name: 'Morning Walk · 5,000 steps',
    hindiName: 'सुबह 5,000 कदम',
    emoji: '🌅',
    difficulty: 'beginner',
    durationMinutes: 45,
    location: 'outdoor',
    estimatedKcal70kg: 230,
    bestFor: ['Sir\'s mandatory morning'],
    exercises: [
      { name: 'Brisk walk', prescription: '5,000 steps · ~45 min', cue: 'Get 20-30 min direct sunlight', metId: 'walking_brisk', emoji: '🚶‍♂️' },
    ],
    note: 'Sir\'s rule: morning walk in sunlight = circadian reset + Vit D synthesis.',
  },
  {
    id: 'walking_5k_evening',
    category: 'walking_routine',
    name: 'Evening Walk · 5,000 steps',
    hindiName: 'शाम 5,000 कदम',
    emoji: '🌇',
    difficulty: 'beginner',
    durationMinutes: 45,
    location: 'outdoor',
    estimatedKcal70kg: 230,
    bestFor: ['Post-Kashay (glucose disposal)'],
    exercises: [
      { name: 'Post-meal walk', prescription: '5,000 steps · ~45 min', cue: 'Best 30-60 min after dinner', metId: 'walking_brisk', emoji: '🚶‍♂️' },
    ],
    note: 'Walking after meals lowers post-prandial blood sugar by 20-30%.',
  },

  // ─── 🌙 WIND-DOWN ───────────────────────────────────────────────────
  {
    id: 'wind_down_5',
    category: 'wind_down',
    name: 'Night Wind-down Ritual',
    hindiName: 'नींद की तैयारी',
    emoji: '🌙',
    difficulty: 'beginner',
    durationMinutes: 5,
    location: 'anywhere',
    estimatedKcal70kg: 10,
    bestFor: ['Pre-sleep · 8:30 PM ritual'],
    exercises: [
      { name: 'Slow nasal breathing', prescription: '3 min · 4-7-8 pattern', cue: 'Inhale 4 sec, hold 7, exhale 8', metId: 'meditation', emoji: '🌬️' },
      { name: 'Body scan', prescription: '2 min', cue: 'Relax head to toe', metId: 'meditation', emoji: '🛌' },
    ],
    note: 'Drops cortisol · activates parasympathetic nervous system · prepares for sleep window at 9:00 PM.',
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────

export const WORKOUT_CATEGORIES: { id: WorkoutCategory; label: string; emoji: string; description: string }[] = [
  { id: 'morning_yoga_family', label: 'Morning Yoga Family', emoji: '☀️', description: 'Pranayama + Yoga + Walking · Sir\'s morning mandate' },
  { id: 'walking_routine', label: 'Walking Routines', emoji: '🚶', description: '5,000 + 5,000 = 10,000 steps daily target' },
  { id: 'evening_strength', label: 'Evening Strength', emoji: '💪', description: 'Home or gym strength training' },
  { id: 'pranayama', label: 'Pranayama', emoji: '🌬️', description: 'Breathing-only sessions · stress days' },
  { id: 'gym_session', label: 'Gym Sessions', emoji: '🏋️', description: 'For patients with gym access' },
  { id: 'wind_down', label: 'Wind-down', emoji: '🌙', description: 'Night ritual · sleep prep' },
  { id: 'recovery', label: 'Recovery / Rest', emoji: '🧊', description: 'Light movement · injury day' },
];

export function filterWorkoutsByProfile(opts: {
  location?: WorkoutLocation;
  difficulty?: WorkoutDifficulty;
  maxDuration?: number;
  category?: WorkoutCategory;
}): WorkoutTemplate[] {
  return WORKOUT_TEMPLATES.filter((w) => {
    if (opts.location && opts.location !== 'anywhere' && w.location !== opts.location && w.location !== 'anywhere') return false;
    if (opts.difficulty && w.difficulty !== opts.difficulty) return false;
    if (opts.maxDuration && w.durationMinutes > opts.maxDuration) return false;
    if (opts.category && w.category !== opts.category) return false;
    return true;
  });
}
