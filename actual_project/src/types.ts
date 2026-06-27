

export type UnitSystem = 'metric' | 'imperial';
export type SubscriptionPlan = 'free' | 'premium' | 'pro';
export type Theme = 'light' | 'dark' | 'system';

export interface UserData {
  name?: string;
  age: string;
  gender: 'male' | 'female' | 'other';
  weight: string;
  height: string;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  // Sir's directive (2026-05-22): Goal expanded with Heal-From-The-Root protocol
  // healing-focused options. Generic fitness values kept as legacy for backward compat.
  goal:
    | 'reverse_diabetes' | 'reverse_fatty_liver' | 'improve_heart' | 'improve_pcos'
    | 'improve_thyroid' | 'reduce_inflammation' | 'healthy_weight' | 'general_healing'
    // Legacy values (still accepted but new users see healing-focused options)
    | 'lose_weight' | 'maintain_weight' | 'gain_muscle';
  preferences: string;
  allergies: string;
  otherConditions: string; // New: For PCOS, pains, etc.
  medications?: string; // For medications and supplements
  // Sir's directive (2026-05-22): dietType expanded — "heal_from_root" is now the
  // default, plus Jain + Pescatarian for India market. Legacy values preserved.
  // R100 (2026-05-30): 'eggetarian' added as a first-class diet type so the lean
  // protein/religion picker can offer it. The fad/marketing values (standard /
  // ketogenic / low_carb / clean_eating / paleo) and vegan are KEPT in the union so
  // existing stored profiles still typecheck (Rule 6) — they are simply no longer
  // offered in the picker (see DIET_TYPE_OPTIONS below).
  dietType:
    | 'heal_from_root' | 'jain' | 'pescatarian' | 'non_vegetarian' | 'eggetarian'
    | 'standard' | 'ketogenic' | 'vegetarian' | 'vegan' | 'low_carb' | 'clean_eating' | 'paleo';
  vegetarianMode: 'non_vegetarian' | 'vegetarian' | 'mixed' | 'eggetarian';
  cuisine:
    | 'none'
    | 'american_fusion'
    | 'ayurvedic'
    | 'brazilian'
    | 'chinese'
    | 'french'
    | 'greek'
    | 'indian'
    | 'italian'
    | 'japanese'
    | 'mediterranean'
    | 'mexican'
    | 'middle_eastern'
    | 'nordic'
    | 'russian'
    | 'spanish'
    | 'thai'
    | 'turkish'
    | 'uk'
    | 'us';
  language: 'english' | 'spanish' | 'french' | 'german' | 'chinese' | 'hindi' | 'canadian_english' | 'canadian_french' | 'tamil' | 'malay' | 'telugu' | 'bengali' | 'marathi' | 'kannada' | 'malayalam';
  startDate: string;
  targetCalories?: string;
  targetProtein?: string;
  targetCarbs?: string;
  targetFats?: string;
  macroDistribution?: string; // New: To store the name of the selected macro preset
  email?: string;
  phone?: string;
  isProfilePublic?: boolean;
  appearOnFlashboard?: boolean;
  shareMyRecipes?: boolean;
  shareMyWorkouts?: boolean;
  lastMedicalReportAnalysis?: string; // New: Stores the AI analysis summary of the last uploaded medical report
  religion?: 'hindu' | 'muslim' | 'sikh' | 'jain' | 'christian' | 'buddhist' | 'none';
  morningProteinChoice?: 'probiotic_milk' | 'zero_carb_morning';
}

/**
 * R100 (2026-05-30) — Sir-approved LEAN diet-type picker.
 *
 * The app is ONE protocol (Heal From The Root). A patient only chooses a
 * PROTEIN / RELIGION pattern — never a fad-diet macro. Carb intensity is a
 * clinical decision driven by the protocol + lab data, NOT a label the patient
 * picks. Fad/marketing types (ketogenic / paleo / standard / low_carb /
 * clean_eating) and vegan were removed from the picker:
 *   · 'ketogenic' / 'paleo' = Rule 4 forbidden product framing.
 *   · 'low_carb' / 'clean_eating' = redundant — HFTR already IS both.
 *   · 'standard' = misleading — there is no conventional plan; everyone gets HFTR.
 *   · 'vegan' = excluded per Sir (dairy/eggs out + legumes/soy Rule-4-banned).
 *
 * Every option below is honored end-to-end (plan generator + meal logger +
 * dashboard previews) — no false confidence (Rule 5). Both the onboarding
 * planner form and the Profile/Settings editor consume THIS list so they can
 * never drift apart again.
 */
export const DIET_TYPE_OPTIONS: { value: UserData['dietType']; label: string }[] = [
  { value: 'heal_from_root', label: '🌱 Heal From The Root Protocol' },
  { value: 'vegetarian',     label: 'Vegetarian (lacto)' },
  { value: 'eggetarian',     label: 'Eggetarian (veg + eggs)' },
  { value: 'non_vegetarian', label: 'Non-vegetarian' },
  { value: 'pescatarian',    label: 'Pescatarian (veg + fish)' },
  { value: 'jain',           label: 'Jain (no root vegetables)' },
];

// R100 (2026-05-30): the lean dietType list fully expresses the veg/egg/fish/meat
// spectrum, but several downstream readers (meal builders buildBreakfast/buildLunch,
// resolveDietTag/resolveDietType) still consult the legacy `vegetarianMode` field.
// To stop the two fields drifting into contradiction — which could serve an
// eggetarian patient meat — derive vegetarianMode from the chosen dietType whenever
// the patient picks one. Mirrors the QuickStart/OnboardingFlow derivation. Returns
// undefined for legacy fad values (standard/ketogenic/low_carb/clean_eating/paleo)
// so callers leave a returning user's existing vegetarianMode untouched.
export function vegModeForDietType(
  dietType: UserData['dietType'],
): UserData['vegetarianMode'] | undefined {
  switch (dietType) {
    case 'heal_from_root':
    case 'vegetarian':
    case 'jain':
    case 'vegan':
      return 'vegetarian';
    case 'eggetarian':
      return 'eggetarian';
    case 'pescatarian':
      return 'mixed';
    case 'non_vegetarian':
      return 'non_vegetarian';
    default:
      return undefined; // legacy fad value — leave vegetarianMode as-is
  }
}

export interface Meal {
  name: string;
  description: string;
  timing?: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
  instructions: string;
  reasoning?: string; // NEW: For "Why this?" feature
  // Patch R22 (2026-05-25): optional library recipe ID for Favorite/Blocklist
  // toggling. Populated by buildBreakfast/Lunch/Dinner/Snacks when scoredPick
  // drives meal content. Undefined for hardcoded-fallback meals (UI hides
  // the favorite/block buttons in that case).
  recipeId?: string;
  /**
   * Patch R55 (2026-05-27) — Round 31 B5 fix: surface scoring breakdown.
   * The scorer computes a per-factor breakdown ({base, bookAligned, diabeticSafe,
   * conditionFit, variety, favorite, giPenalty}) but it was never surfaced in
   * the UI. Now the meal carries this so MealCard can render "Why this recipe?"
   * with transparent algorithmic scoring — a unique trust signal no AI app offers.
   * Undefined for hardcoded-fallback meals.
   */
  scoreBreakdown?: {
    base: number;
    bookAligned: number;
    diabeticSafe: number;
    conditionFit: number;
    variety: number;
    favorite: number;
    giPenalty: number;
  };
  /** Total score (sum of breakdown values + phase weight). Used for sorting/display. */
  totalScore?: number;
  /** Patch R55 (2026-05-27) — Round 31 B1: clinical evidence basis. */
  bookEvidence?: string;
  /** Patch R55 — true if recipe has bookAligned: true (used for evidence pill). */
  bookAligned?: boolean;
  // New: Optional fields for secondary nutrient tracking
  saturatedFat?: number;
  transFat?: number;
  cholesterol?: number;
  sodium?: number;
  fiber?: number;
  sugar?: number;
  vitaminA?: number;
  vitaminC?: number;
  vitaminD?: number;
  calcium?: number;
  iron?: number;
  potassium?: number;
}

export type PrimaryNutrient = 'calories' | 'protein' | 'carbs' | 'fats';
export type SecondaryNutrient = 
  | 'none'
  | 'skinHealth'
  | 'hairHealth'
  | 'saturatedFat'
  | 'transFat'
  | 'cholesterol'
  | 'sodium'
  | 'fiber'
  | 'sugar'
  | 'vitaminA'
  | 'vitaminC'
  | 'vitaminD'
  | 'calcium'
  | 'iron'
  | 'potassium';


export interface DailyPlan {
  day: string;
  summary: string;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snacks: Meal;
  liquids: Meal;
  /**
   * 9 PM Night Tonic (Sir's locked rule 2026-05-24):
   * Citrus fruit juice + 30 ml extra virgin olive oil — supports overnight
   * liver repair. Per Sir's actual Diet Plan PDF (Dr. Srinivas Patel).
   * Optional for backwards-compat with older saved plans.
   */
  nightTonic?: Meal;
  /**
   * Patch R29 (2026-05-25) — Vegan Protein Bridge (Option D):
   * Auto-added 2nd seed snack for vegan plans to boost protein toward RDA.
   * Vegan path's protein density is naturally lower (no dairy/eggs/flesh +
   * foodRules.ts BANS soy/legumes-as-primary). This optional 4-5pm seed
   * pack adds ~9g extra plant protein. Undefined for non-vegan plans.
   */
  veganProteinBridge?: Meal;
  /**
   * Patch R52 (2026-05-27) — Round 28 C2 Clinical Edge Cases fix:
   * Pregnancy / Lactation calorie+nutrient boost meal.
   * Pregnancy: 2nd trimester +340 kcal, 3rd trimester +450 kcal (ACOG 2020).
   * Lactation: +500 kcal/day (WHO/ICMR-NIN 2020).
   * App can't know trimester precisely — uses conservative +300 kcal mid-pregnancy
   * snack with folate-rich + iron-rich + DHA-rich profile. Patient should still
   * consult OB/dietician for trimester-specific adjustment.
   * Undefined for non-pregnant non-lactating patients.
   */
  pregnancyBoost?: Meal;
  dailyTotals: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
}

export interface AiJuice {
  name: string;
  benefits: string;
}

export interface WeeklyDetoxDay {
  title: string;
  introduction: string;
  morningJuice: AiJuice;
  middayJuice: AiJuice;
  eveningJuice: AiJuice;
  unlimitedOptions: string[];
}

export interface DietPlan {
  planTitle: string;
  introduction: string;
  dailyPlans: DailyPlan[];
  notes?: string;
  weeklyDetoxDay?: WeeklyDetoxDay;
  intermittentFastingGuide?: IntermittentFastingGuide;
}

export interface SavedPlan {
  id: string;
  name: string;
  savedOn: string; // YYYY-MM-DD
  plan: DietPlan;
}

export interface ExerciseEstimate {
  exerciseName: string;
  caloriesBurned: number;
  summary: string;
}

export interface MainExercise {
  name: string;
  sets: string;
  reps: string;
  rest: string;
  notes?: string;
}

export interface TimedExercise {
  name: string;
  duration: string;
  notes?: string;
}

export interface AISuggestedWorkout {
  workoutTitle: string;
  description: string;
  duration: string;
  targetMuscles: string[];
  warmup: TimedExercise[];
  mainWorkout: MainExercise[];
  cooldown: TimedExercise[];
}

export interface Citation {
  uri: string;
  title: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  citations?: Citation[];
}

export type Mood = 'happy' | 'neutral' | 'energetic' | 'tired';

export interface JournalEntry {
  mood?: Mood;
  weight?: string;
  notes?: string;
  photo?: string; // base64 data URL
  waterIntake?: number;
  sleepDuration?: number; // hours
  sleepQuality?: 'poor' | 'fair' | 'good' | 'excellent';
}

export interface JournalEntries {
  [date: string]: JournalEntry; // Key is 'YYYY-MM-DD'
}

export interface Reminder {
  id: string;
  text: string;
  time: string; // "HH:mm" format
  completed: boolean;
}

export interface CustomRecipe {
  id: string;
  name: string;
  category: string;
  ingredients: string;
  instructions: string;
  imageData?: string; // base64 data URL
}

export interface DailyLogs {
  [date: string]: Meal[]; // Key is 'YYYY-MM-DD'
}

export type HealthMetricType =
  | 'glucose'
  | 'bilirubin'
  | 'alt'               // U/L — Alanine Aminotransferase (liver injury marker)
  | 'ast'               // U/L — Aspartate Aminotransferase (liver/cardiac marker)
  | 'creatinine'
  | 'hba1c'
  | 'hemoglobin'
  | 'iron'
  | 'vitamin_b12'
  | 'magnesium'
  | 'zinc'
  | 'tsh'
  | 'uricAcid'
  | 'fasting_insulin'
  | 'parathyroid_hormone'
  // Daily-tracked metrics (manually entered via Add FAB or Vitals form)
  | 'blood_pressure'
  | 'weight'
  | 'cholesterol'
  | 'ldl'
  | 'hdl'
  | 'triglycerides'
  | 'heart_rate'
  | 'temperature'
  | 'spo2'
  | 'waist'
  | 'bowel'
  // Phase 9.1 (2026-05-16) — Sir's supplement engine lab fields
  | 'vitamin_d'             // 25-OH-D ng/mL — drives D3 dose rule
  | 'ferritin'              // ng/mL — drives Iron pick
  | 'serum_zinc'            // μg/dL — triggers Zinc override
  | 'anti_tpo'              // IU/mL — triggers Hashimoto's Selenium
  | 'homocysteine'          // μmol/L — triggers Methyl-folate
  | 'selenium'              // μg/L
  | 'free_t3'               // pg/mL
  | 'free_t4'               // ng/dL
  | 'amh'                   // ng/mL — PCOS workup
  | 'homa_ir'               // — PCOS insulin resistance
  | 'microalbumin'          // mg/g creatinine — kidney early sign
  | 'egfr'                  // mL/min — kidney function
  | 'creatinine_serum'      // mg/dL — separate from creatinine for clarity
  // Patch R52 (2026-05-27) — Round 28 C5 electrolyte safety
  | 'potassium'             // mEq/L — EMERGENCY >6.0 (cardiac arrest risk on ACE+spironolactone)
  | 'sodium'                // mEq/L — Hyponatremia <135 / Hypernatremia >145
  // Patch R58 (2026-05-27) — BP1-Gap1C LADA autoantibody reflex
  | 'anti_gad'              // IU/mL — >10 = LADA / Type 1 autoantibody (GAD65)
  | 'anti_ia2';             // U/mL  — >5  = LADA / IA-2 autoantibody confirmation

export interface HealthMetric {
  id: string;
  date: string; // YYYY-MM-DD
  type: HealthMetricType;
  value: string;
}

export interface Workout {
  type: string;
  durationMinutes: number;
  caloriesBurned: number;
}

export interface WorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  workoutTitle: string;
  duration: string;
}

export interface FitnessData {
  date: string; // YYYY-MM-DD
  steps: number;
  activeCalories: number;
  restingHeartRate?: number;
  workouts: Workout[];
}

export interface CustomTracker {
  id: string;
  name: string;
  unit: string;
  color: string;
}

export interface CustomTrackerEntry {
  id: string;
  trackerId: string; // Corresponds to CustomTracker.id
  date: string; // YYYY-MM-DD
  value: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  achievedOn?: string; // YYYY-MM-DD
}

export type ChallengeType = 'logging' | 'steps' | 'water' | 'workout_minutes' | 'calorie_consistency';

export interface Challenge {
  id: string;
  name: string;
  description: string;
  goal: number;
  unit: string;
  durationDays: number;
  icon: string;
  type: ChallengeType;
}

export interface ChallengeProgress {
  [challengeId: string]: {
    currentValue: number;
    completed: boolean;
    startDate: string; // YYYY-MM-DD
  }
}

export interface HealthTopicDialogue {
    script: string;
    audioData: string; // base64 encoded audio data
    sources: Citation[];
}

export interface FoodSearchResult {
    text: string;
    sources: Citation[];
}

export interface RecommendedFat {
  name: string;
  amount: string;
  timing: string;
  benefits: string;
}

export interface IntermittentFastingGuide {
  introduction: string;
  protocol: {
    name: string;
    fastingWindow: string;
    eatingWindow: string;
  };
  howToStart: string[];
  frequency: string;
  duringFast: {
    allowedLiquids: string[];
    fatIntake: {
      guidance: string;
      recommendedFats: RecommendedFat[];
    };
  };
  howToBreakFast: {
    guidance: string;
    firstMealSuggestions: string[];
  };
  generalRules: string[];
  personalizationSummary: string;
}

export interface DailyBriefing {
  message: string;
  audioData: Uint8Array;
}

export interface AdvisorSuggestion {
    suggestion: string;
    reasoning: string;
}

export interface AdvisorReport {
    symptomAnalysis: string;
    dietarySuggestions: AdvisorSuggestion[];
    supplementRecommendations: AdvisorSuggestion[];
    lifestyleChanges: AdvisorSuggestion[];
    medicalDisclaimer: string;
    usedFallback?: boolean;
}

export interface MealFeedback {
  assessment: string;
  reasoning: string;
  suggestion?: string;
}

export interface Comment {
  id: string;
  authorName: string;
  text: string;
  timestamp: string; // ISO string
}

export interface GroupPost {
  id: string;
  authorId: string; // Corresponds to PublicProfile.userId
  authorName: string;
  authorPicture?: string | null;
  content: string;
  timestamp: string; // ISO string
  likes: number;
  comments: Comment[];
}

export interface CommunityGroup {
  id: string;
  name: string;
  description: string;
  icon: string;
  memberIds: string[];
  posts: GroupPost[];
}


export interface CommunityShort {
  id: string;
  creatorName: string;
  videoUrl: string; // For now, a placeholder
  caption: string;
  likes: number;
  dislikes: number;
  linkedRecipeId?: string;
  comments: Comment[];
  category: 'general' | 'recipe' | 'workout';
  isCommentingEnabled: boolean;
  isLikingEnabled: boolean;
}

export interface FeaturedShort {
  shortId: string;
  reason: string;
}

export type FlashboardType = 'overall' | 'consistency' | 'contribution' | 'community';

export interface FlashboardEntry {
  rank: number;
  userId: string;
  name: string;
  title: string;
  score: number;
  badges: string[];
}

export interface PublicProfile {
  userId: string;
  name: string;
  profilePicture?: string | null;
  shorts: CommunityShort[];
  recipes: CustomRecipe[];
  workouts: WorkoutLog[];
  dailyLogs?: DailyLogs;
  journalEntries?: JournalEntries;
  joinedGroupIds?: string[];
}

export interface WellnessReport {
  title: string;
  summary: string;
  achievements: string[];
  areasForImprovement: string[];
  actionableSteps: string[];
  reportDateRange: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: 'supplement' | 'protein' | 'herbal';
  description: string;
  imageUrl: string;
  links: {
    IN?: string;
    US?: string;
    UK?: string;
  };
}


// Fix for missing SpeechRecognition types in browsers that support it.
export interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}
export interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}
export interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}
export interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}
export interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}
export interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
    webkitAudioContext: typeof AudioContext;
  }
}
