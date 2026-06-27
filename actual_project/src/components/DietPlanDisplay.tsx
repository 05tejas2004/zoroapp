

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { DietPlan, DailyPlan, Meal, UserData, HealthMetric, SecondaryNutrient, IntermittentFastingGuide, DailyLogs, FitnessData, WeeklyDetoxDay, AiJuice } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { useAppContext } from './AppContext';
import { safeMarkdownToHTML } from '../utils/htmlSafety';
// Patch R22 (2026-05-25) — Favorite/Blocklist UI closes Sprint 2 R14+R18 loop.
// Storage was wired in R14, scorer reads it via R18 buildBreakfast/Lunch/Dinner,
// recipeId now propagated to Meal — patient can finally toggle preferences.
import {
  loadFavoriteIds, addFavorite, removeFavorite,
  loadBlocklist, addToBlocklist, removeFromBlocklist,
} from '../utils/dietPlanStorage';
// Patch R26 (2026-05-25) — Round 16 Fix 4-6: safety-warning detection.
// Patch R52 (2026-05-27) — Round 28 C1 Drug-Diet Interaction detectors.
// Patch R61 (2026-05-27) — Round 36 C1-C4: 5 more medication classes.
import {
  isPregnantCondition, isLactatingCondition, isPostBariatricCondition,
  hasSulfonylurea, hasInsulin, hasMetformin, hasWarfarin, hasStatin,
  hasPotassiumRetainingDrug, hasSGLT2,
} from '../utils/healthConditions';
import { CLINIC_CONFIG } from '../data/clinicConfig';
import { getMedicationWarnings } from '../utils/mealMedInteractions';
// Patch R54 (2026-05-27) — Round 30 T9: climate-aware fluid advisory
import { getClimateAdvisory } from '../utils/climateAdvisory';
// Patch R27 (2026-05-25) — Round 17 HIGH fix: wire dead helpers from R26.
// Previously isSarcopeniaRiskAge / isPediatricAge were exported but never imported.
// Now used inside the warning-banner condition checks (single source of truth).
import { isSarcopeniaRiskAge, isPediatricAge } from '../data/coreDietaryRules';
// R63b (2026-05-27) — DoctorCredentialBanner removed per Sir's directive.
// Author credentials + bio + specializations move to the book (external CTA on LandingPage).
// App plan footer keeps only a minimal "Heal From The Root protocol" attribution.

// ─── 4-Language translations (Rule 12 lockstep) ───────────────────────────
type DP_Lang = 'en' | 'hi' | 'te' | 'kn';
const DP_T: Record<DP_Lang, {
  // RecipeDetails
  ingredients: string; instructions: string;
  // MacroPill labels
  calories: string; protein: string; carbs: string; fats: string;
  totalCalories: string;
  // MealCard
  rationale: string; viewRecipe: string; hideRecipe: string;
  // DailyPlanCard meal tabs
  mealBreakfast: string; meal11AM: string; mealLiquids: string;
  mealLunch: string; mealSnacks: string; meal5PM: string;
  mealDinner: string; meal9PM: string; noData: string;
  // DietPlanDisplay buttons
  btnDetox: string; btnIF: string; btnGrocery: string;
  btnSave: string; btnPrint: string;
  groceryTitle: string; btnDownload: string;
  // Error state
  incompletePlan: string; incompletePlanMsg: string;
  // Clinical disclosure header (bodies stay EN for safety)
  clinicalDisclosure: string;
}> = {
  en: {
    ingredients: 'Ingredients', instructions: 'Instructions',
    calories: 'Calories', protein: 'Protein', carbs: 'Carbs', fats: 'Fats',
    totalCalories: 'Total Calories',
    rationale: 'Rationale', viewRecipe: 'View Recipe', hideRecipe: 'Hide Recipe',
    mealBreakfast: 'Breakfast', meal11AM: '11 AM Boost', mealLiquids: 'Liquids',
    mealLunch: 'Lunch', mealSnacks: 'Snacks', meal5PM: '5 PM Bridge',
    mealDinner: 'Dinner', meal9PM: '9 PM', noData: 'No data for this day.',
    btnDetox: 'View Weekly Detox Plan', btnIF: 'View Intermittent Fasting Guide',
    btnGrocery: 'Generate Grocery List', btnSave: 'Save Plan', btnPrint: 'Print Plan',
    groceryTitle: 'Your Grocery List', btnDownload: 'Download List',
    incompletePlan: 'Incomplete Plan',
    incompletePlanMsg: "The plan's daily schedule is missing. Please try regenerating.",
    clinicalDisclosure: 'Clinical Safety Disclosure',
  },
  hi: {
    ingredients: 'सामग्री', instructions: 'विधि',
    calories: 'कैलोरी', protein: 'प्रोटीन', carbs: 'कार्ब्स', fats: 'वसा',
    totalCalories: 'कुल कैलोरी',
    rationale: 'कारण', viewRecipe: 'Recipe देखें', hideRecipe: 'Recipe छुपाएँ',
    mealBreakfast: 'नाश्ता', meal11AM: '11 बजे', mealLiquids: 'तरल पदार्थ',
    mealLunch: 'दोपहर भोजन', mealSnacks: 'स्नैक्स', meal5PM: 'शाम 5 बजे',
    mealDinner: 'रात का भोजन', meal9PM: 'रात 9 बजे', noData: 'इस दिन का डेटा नहीं।',
    btnDetox: 'Weekly Detox Plan देखें', btnIF: 'Intermittent Fasting Guide देखें',
    btnGrocery: 'Grocery List बनाएँ', btnSave: 'Plan सहेजें', btnPrint: 'Print करें',
    groceryTitle: 'आपकी Grocery List', btnDownload: 'List Download करें',
    incompletePlan: 'अधूरी योजना',
    incompletePlanMsg: 'इस योजना का दैनिक विवरण नहीं मिला। कृपया दोबारा generate करें।',
    clinicalDisclosure: 'Clinical Safety Disclosure',
  },
  te: {
    ingredients: 'పదార్థాలు', instructions: 'వంట విధానం',
    calories: 'కేలరీలు', protein: 'ప్రోటీన్', carbs: 'కార్బ్స్', fats: 'కొవ్వులు',
    totalCalories: 'మొత్తం కేలరీలు',
    rationale: 'కారణం', viewRecipe: 'Recipe చూడండి', hideRecipe: 'Recipe దాచండి',
    mealBreakfast: 'అల్పాహారం', meal11AM: '11 గంటలు', mealLiquids: 'పానీయాలు',
    mealLunch: 'భోజనం', mealSnacks: 'స్నాక్', meal5PM: 'సాయంత్రం 5',
    mealDinner: 'రాత్రి భోజనం', meal9PM: 'రాత్రి 9', noData: 'ఈ రోజుకు డేటా లేదు.',
    btnDetox: 'Weekly Detox Plan చూడండి', btnIF: 'Intermittent Fasting Guide చూడండి',
    btnGrocery: 'Grocery List తయారు చేయండి', btnSave: 'Plan సేవ్ చేయండి', btnPrint: 'Print చేయండి',
    groceryTitle: 'మీ Grocery List', btnDownload: 'List Download చేయండి',
    incompletePlan: 'అసంపూర్ణ ప్రణాళిక',
    incompletePlanMsg: 'ఈ ప్రణాళిక రోజువారీ వివరాలు లేవు. దయచేసి మళ్ళీ generate చేయండి.',
    clinicalDisclosure: 'Clinical Safety Disclosure',
  },
  kn: {
    ingredients: 'ಪದಾರ್ಥಗಳು', instructions: 'ಅಡುಗೆ ವಿಧಾನ',
    calories: 'ಕ್ಯಾಲರಿ', protein: 'ಪ್ರೋಟೀನ್', carbs: 'ಕಾರ್ಬ್ಸ್', fats: 'ಕೊಬ್ಬು',
    totalCalories: 'ಒಟ್ಟು ಕ್ಯಾಲರಿ',
    rationale: 'ಕಾರಣ', viewRecipe: 'Recipe ನೋಡಿ', hideRecipe: 'Recipe ಮರೆಮಾಡಿ',
    mealBreakfast: 'ಬೆಳಗಿನ ಉಪಾಹಾರ', meal11AM: '11 ಗಂಟೆ', mealLiquids: 'ದ್ರವ ಆಹಾರ',
    mealLunch: 'ಊಟ', mealSnacks: 'ಸ್ನ್ಯಾಕ್', meal5PM: 'ಸಾಯಂಕಾಲ 5',
    mealDinner: 'ರಾತ್ರಿ ಊಟ', meal9PM: 'ರಾತ್ರಿ 9', noData: 'ಈ ದಿನದ ಡೇಟಾ ಇಲ್ಲ.',
    btnDetox: 'Weekly Detox Plan ನೋಡಿ', btnIF: 'Intermittent Fasting Guide ನೋಡಿ',
    btnGrocery: 'Grocery List ತಯಾರಿಸಿ', btnSave: 'Plan ಉಳಿಸಿ', btnPrint: 'Print ಮಾಡಿ',
    groceryTitle: 'ನಿಮ್ಮ Grocery List', btnDownload: 'List Download ಮಾಡಿ',
    incompletePlan: 'ಅಪೂರ್ಣ ಯೋಜನೆ',
    incompletePlanMsg: 'ಈ ಯೋಜನೆಯ ದಿನವಾರು ವಿವರಗಳಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ generate ಮಾಡಿ.',
    clinicalDisclosure: 'Clinical Safety Disclosure',
  },
};

/** Read language from localStorage — used by each sub-component in this file */
function getDP_T(): typeof DP_T[DP_Lang] {
  try {
    const lang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
    return DP_T[(lang as DP_Lang) in DP_T ? (lang as DP_Lang) : 'en'] ?? DP_T.en;
  } catch {
    return DP_T.en;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Local grocery list extractor (Light v1 — no AI).
// Scans every meal's ingredients/name/description, de-duplicates, groups alphabetically.
// Patch R25 (2026-05-25) — Round 15 D1.4 fix: typed slot accessor instead
// of `as any`. DailyPlan has typed slots; explicit lookup via keyof.
type SlotKey = 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'liquids';

function buildLocalGroceryList(plan: DietPlan): string {
  const items = new Set<string>();
  const stopwords = new Set(['and', 'the', 'with', 'of', 'a', 'an', 'or', 'in', 'on', 'for', 'to']);
  (plan.dailyPlans || []).forEach(dp => {
    (['breakfast', 'lunch', 'dinner', 'snacks', 'liquids'] as const).forEach((slot: SlotKey) => {
      const meal = (dp as Partial<Record<SlotKey, Meal>>)?.[slot];
      if (!meal) return;
      // Prefer explicit ingredients (Meal.ingredients is already string[] but
      // historical plans may have stored objects — handle defensively)
      const explicit = meal.ingredients as unknown;
      if (Array.isArray(explicit)) {
        explicit.forEach((i: unknown) => {
          const s = typeof i === 'string' ? i : ((i as { name?: string })?.name || '');
          if (s && s.length > 1) items.add(s.trim());
        });
        return;
      }
      // Fallback: extract nouns from name + description
      const text = `${meal.name || ''} ${meal.description || ''}`.toLowerCase();
      text.split(/[,\.;:()\/]|\s+with\s+|\s+and\s+/g).forEach(part => {
        const cleaned = part.replace(/[^a-z\s]/g, '').trim();
        if (cleaned.length > 2 && !stopwords.has(cleaned) && !/\d/.test(cleaned)) {
          items.add(cleaned);
        }
      });
    });
  });
  const sorted = Array.from(items).sort();
  if (sorted.length === 0) return '# Grocery List\n\n_No ingredients could be extracted from this plan._';
  return `# Grocery List\n\n${sorted.map(i => `- ${i}`).join('\n')}\n\n_Generated locally from your meal plan._`;
}

interface DietPlanDisplayProps {
  plan: DietPlan;
  onSavePlan: (plan: DietPlan, name: string) => void;
}

const WeeklyDetoxDayModal: React.FC<{
    plan: WeeklyDetoxDay;
    onClose: () => void;
}> = ({ plan, onClose }) => {

    const JuiceCard: React.FC<{ title: string; juice: AiJuice; icon: string }> = ({ title, juice, icon }) => (
        <div className="ui-card p-4 flex-1">
            <h4 className="font-bold text-[#1A3D28] text-lg flex items-center gap-2">{icon} {title}</h4>
            <p className="mt-2 font-semibold text-[#2D5A3D]">{juice?.name}</p>
            <p className="text-sm text-[#2D5A3D] mt-1">{juice?.benefits}</p>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-[#F7F3EC] w-full max-w-3xl h-[90vh] rounded-[20px] shadow-2xl flex flex-col animate-slide-up" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-[#1A3D28] flex justify-between items-center bg-[#F7F3EC] rounded-t-2xl flex-shrink-0">
                    <h2 className="text-xl font-bold text-white">{plan?.title}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                </header>
                <main className="flex-1 overflow-y-auto p-6 space-y-6">
                    <p className="text-[#2D5A3D] bg-[#E8F2EB] p-4 rounded-lg border border-[#E8F2EB]">{plan?.introduction}</p>
                    
                    <div>
                        <h3 className="text-xl font-bold text-[#1A3D28] mb-4">Curated Juices</h3>
                        <div className="flex flex-col md:flex-row gap-4">
                            {plan?.morningJuice && <JuiceCard title="Morning" juice={plan.morningJuice} icon="🌅" />}
                            {plan?.middayJuice && <JuiceCard title="Midday" juice={plan.middayJuice} icon="☀️" />}
                            {plan?.eveningJuice && <JuiceCard title="Evening" juice={plan.eveningJuice} icon="🌙" />}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-[#1A3D28] mb-4">Unlimited Hydration</h3>
                        <div className="ui-card p-4">
                             <p className="text-sm text-[#2D5A3D] mb-3">During your detox day, you can consume any of the following drinks in unlimited quantities to stay hydrated and energized.</p>
                            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                                {plan?.unlimitedOptions?.map((option, index) => (
                                    <li key={index} className="flex items-center gap-2">
                                        <span className="text-[#2D5A3D]">✓</span>
                                        <span className="text-[#2D5A3D]">{option}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

const IntermittentFastingModal: React.FC<{
    guide: IntermittentFastingGuide;
    onClose: () => void;
}> = ({ guide, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-[#F7F3EC] w-full max-w-3xl h-[90vh] rounded-[20px] shadow-2xl flex flex-col animate-slide-up" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-[#1A3D28] flex justify-between items-center bg-[#F7F3EC] rounded-t-2xl flex-shrink-0">
                    <h2 className="text-xl font-bold text-white">Your Personalized Intermittent Fasting Guide</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10" aria-label="Close">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </header>
                <main className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div className="p-4 bg-[#E8F2EB] rounded-lg border border-[#E8F2EB]">
                         <h3 className="font-bold text-lg text-[#1A3D28]">Intermittent Fasting Protocol</h3>
                         <p className="mt-2 text-[#1A3D28]">{guide?.introduction}</p>
                    </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
                        <div className="p-4 bg-[#F7F3EC] rounded-lg border">
                            <p className="text-sm font-semibold text-[#7A9A82]">Protocol</p>
                            <p className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{guide?.protocol?.name}</p>
                        </div>
                         <div className="p-4 bg-[#F7F3EC] rounded-lg border">
                            <p className="text-sm font-semibold text-[#7A9A82]">Frequency</p>
                            <p className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{guide?.frequency}</p>
                        </div>
                         <div className="p-4 bg-[#F7F3EC] rounded-lg border">
                            <p className="text-sm font-semibold text-[#7A9A82]">Fasting Window</p>
                            <p className="text-lg font-bold text-[#1A3D28]">{guide?.protocol?.fastingWindow}</p>
                        </div>
                         <div className="p-4 bg-[#F7F3EC] rounded-lg border">
                            <p className="text-sm font-semibold text-[#7A9A82]">Eating Window</p>
                            <p className="text-lg font-bold text-[#1A3D28]">{guide?.protocol?.eatingWindow}</p>
                        </div>
                    </div>
                    
                    <div className="p-4 bg-[#F7F3EC] rounded-lg border">
                         <h3 className="font-bold text-lg text-[#1A3D28] mb-2">How to Start</h3>
                         <ul className="list-decimal list-inside space-y-1 text-[#2D5A3D]">
                             {guide?.howToStart?.map((step, i) => <li key={i}>{step}</li>)}
                         </ul>
                    </div>

                    <div className="p-4 bg-[#F7F3EC] rounded-lg border">
                         <h3 className="font-bold text-lg text-[#1A3D28] mb-2">During Your Fast</h3>
                         <p className="text-sm font-semibold text-[#2D5A3D]">Allowed Liquids:</p>
                         <p className="text-sm text-[#2D5A3D] mb-3">{guide?.duringFast?.allowedLiquids?.join(', ')}</p>
                         <p className="text-sm font-semibold text-[#2D5A3D]">Fat Intake:</p>
                         <p className="text-sm text-[#2D5A3D] mb-3">{guide?.duringFast?.fatIntake?.guidance}</p>
                         <div className="space-y-2">
                            {guide?.duringFast?.fatIntake?.recommendedFats?.map((fat, i) => (
                                <div key={i} className="p-2 bg-[#F7F3EC] rounded-md text-xs">
                                    <strong className="text-[#1A3D28]">{fat.name} ({fat.amount})</strong> - {fat.timing}. <em>{fat.benefits}</em>
                                </div>
                            ))}
                         </div>
                    </div>
                     <div className="p-4 bg-[#F7F3EC] rounded-lg border">
                         <h3 className="font-bold text-lg text-[#1A3D28] mb-2">How to Break Your Fast</h3>
                         <p className="text-sm text-[#2D5A3D] mb-2">{guide?.howToBreakFast?.guidance}</p>
                         <p className="text-sm font-semibold text-[#2D5A3D]">First Meal Suggestions:</p>
                         <ul className="list-disc list-inside text-sm text-[#2D5A3D]">
                             {guide?.howToBreakFast?.firstMealSuggestions?.map((item, i) => <li key={i}>{item}</li>)}
                         </ul>
                    </div>

                    <div className="p-4 bg-[#FDF3DC] rounded-lg border border-[#FDF3DC]">
                         <h3 className="font-bold text-lg text-[#C9963A]">Personalization Summary</h3>
                         <p className="mt-2 text-[#C9963A]">{guide?.personalizationSummary}</p>
                    </div>

                </main>
            </div>
        </div>
    );
};


const SpeakerIcon: React.FC<{isLoading: boolean, isPlaying: boolean}> = ({ isLoading, isPlaying }) => {
    if (isLoading) {
        return <div className="h-5 w-5 border-2 border-[#8AA08F] border-t-[#2D5A3D] rounded-full animate-spin"></div>;
    }
    if (isPlaying) {
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 3.25a.75.75 0 01.75.75v12a.75.75 0 01-1.5 0V4A.75.75 0 0110 3.25zM6.25 6a.75.75 0 01.75.75v6.5a.75.75 0 01-1.5 0V6.75A.75.75 0 016.25 6zM13.75 6a.75.75 0 01.75.75v6.5a.75.75 0 01-1.5 0V6.75A.75.75 0 0113.75 6z" /></svg>;
    }
    return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9.25 4.25a.75.75 0 00-1.5 0v11.5a.75.75 0 001.5 0V4.25zM12.25 7.25a.75.75 0 00-1.5 0v5.5a.75.75 0 001.5 0v-5.5zM6.25 7.25a.75.75 0 00-1.5 0v5.5a.75.75 0 001.5 0v-5.5zM15.25 9.25a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5z" /></svg>;
};

const RecipeDetails: React.FC<{meal: Meal}> = ({ meal }) => {
  const w = getDP_T();
  return (
    <div className="mt-4 text-sm text-[#2D5A3D] dark:text-slate-200 space-y-4 pt-4 border-t border-[#EDE7D9] dark:border-slate-600/50 animate-fade-in-slow">
        <div>
          <h5 className="font-bold text-[#1A3D28] dark:text-slate-100 mb-2">{w.ingredients}</h5>
          <ul className="list-disc list-inside space-y-1 pl-2">
            {meal.ingredients.map((ingredient, index) => (
              <li key={index}>{ingredient}</li>
            ))}
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-[#1A3D28] dark:text-slate-100 mb-2">{w.instructions}</h5>
          <p className="pl-2">{meal.instructions}</p>
        </div>
    </div>
  );
};

const MealCard: React.FC<{
  meal: Meal;
  mealType: string;
}> = ({ meal, mealType }) => {
  const w = getDP_T();
  const [isRecipeVisible, setIsRecipeVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const isLoading = false;

  // Patch R22 (2026-05-25): Favorite/Blocklist UI state. Only shown when
  // meal.recipeId is present (i.e., when scoredPick drove this meal —
  // hardcoded fallback meals have no recipeId so the buttons hide).
  const [isFavorited, setIsFavorited] = useState<boolean>(
    () => meal.recipeId ? loadFavoriteIds().includes(meal.recipeId) : false
  );
  const [isBlocked, setIsBlocked] = useState<boolean>(
    () => meal.recipeId ? loadBlocklist().includes(meal.recipeId) : false
  );

  const toggleFavorite = useCallback(() => {
    if (!meal.recipeId) return;
    if (isFavorited) {
      removeFavorite(meal.recipeId);
      setIsFavorited(false);
    } else {
      addFavorite(meal.recipeId);
      setIsFavorited(true);
      // If user favorites a blocked recipe, un-block it
      if (isBlocked) {
        removeFromBlocklist(meal.recipeId);
        setIsBlocked(false);
      }
    }
  }, [meal.recipeId, isFavorited, isBlocked]);

  const toggleBlock = useCallback(() => {
    if (!meal.recipeId) return;
    if (isBlocked) {
      removeFromBlocklist(meal.recipeId);
      setIsBlocked(false);
    } else {
      // Confirm before blocking
      if (typeof window !== 'undefined' && !window.confirm(`Block "${meal.name}" — recipe will not appear in future plans. Continue?`)) {
        return;
      }
      addToBlocklist(meal.recipeId);
      setIsBlocked(true);
      // If user blocks a favorited recipe, un-favorite it
      if (isFavorited) {
        removeFavorite(meal.recipeId);
        setIsFavorited(false);
      }
    }
  }, [meal.recipeId, isBlocked, isFavorited, meal.name]);

  // Local TTS via Web Speech API (Light v1 — no API).
  const handlePlayTTS = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(`${meal.name}. ${meal.description}`);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  }, [isPlaying, meal.name, meal.description]);

  const mealIcons: Record<string, React.ReactNode> = {
    Breakfast: <span>🥞</span>, Lunch: <span>🥗</span>, Dinner: <span>🍲</span>, Snacks: <span>🍎</span>, Liquids: <span>💧</span>,
  };
  const MacroPill: React.FC<{label: string, value: number, unit: string, color: string}> = ({label, value, unit, color}) => (
    <div className="flex items-center gap-2 bg-[#EDE7D9] dark:bg-slate-700/50 rounded-full px-3 py-1 text-sm">
        <span className={`w-2.5 h-2.5 rounded-full ${color}`}></span>
        <span className="font-semibold text-[#2D5A3D] dark:text-slate-200">{label}:</span>
        <span className="text-[#2D5A3D] dark:text-slate-300">{value}{unit}</span>
    </div>
  );
  return (
    <div className="soft-ui-card p-4">
      <div className="flex justify-between items-start gap-4">
        <div className="flex items-start gap-3">
          <div className="text-xl sm:text-2xl mt-1">{mealIcons[mealType]}</div>
          <div>
            <h4 className="font-bold text-lg text-[#1A3D28] dark:text-slate-100">{meal.name}</h4>
            <p className="text-sm text-[#2D5A3D] dark:text-slate-300 mt-1">{meal.description}</p>
          </div>
        </div>
         <div className="flex items-center gap-1 flex-shrink-0">
          {/* Patch R22 (2026-05-25): Favorite/Block buttons — only when recipeId present */}
          {meal.recipeId && (
            <>
              <button
                onClick={toggleFavorite}
                aria-label={isFavorited ? 'Remove from favorites' : 'Mark as favorite'}
                title={isFavorited ? 'Favorited — click to remove' : 'Favorite this recipe (+100 boost in future picks)'}
                className={`p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#C9963A] ${
                  isFavorited
                    ? 'bg-[#FDF3DC] text-[#C9963A] hover:bg-[#EDE7D9]'
                    : 'text-[#7A9A82] hover:bg-[#EDE7D9]/70 hover:text-[#C9963A]'
                }`}
              >
                <svg className="w-4 h-4" fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </button>
              <button
                onClick={toggleBlock}
                aria-label={isBlocked ? 'Unblock this recipe' : 'Block this recipe'}
                title={isBlocked ? 'Blocked — click to unblock' : 'Never show this again'}
                className={`p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-400 ${
                  isBlocked
                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                    : 'text-[#7A9A82] hover:bg-[#EDE7D9]/70 hover:text-red-600'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              </button>
            </>
          )}
          <button onClick={handlePlayTTS} disabled={isLoading} aria-label="Read meal details aloud" className="p-2 rounded-full text-[#7A9A82] dark:text-slate-500 hover:bg-[#EDE7D9]/70 dark:hover:bg-slate-600/50 hover:text-[#2D5A3D] dark:hover:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2D5A3D] disabled:opacity-50">
            <SpeakerIcon isLoading={isLoading} isPlaying={isPlaying} />
          </button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <MacroPill label={w.calories} value={meal.calories} unit="kcal" color="bg-[#C9963A]" />
        <MacroPill label={w.protein} value={meal.protein} unit="g" color="bg-[#C9963A]" />
        <MacroPill label={w.carbs} value={meal.carbs} unit="g" color="bg-[#3D7A52]" />
        <MacroPill label={w.fats} value={meal.fats} unit="g" color="bg-[#3D7A52]" />
      </div>
      
      {meal.reasoning && (
          <div className="mt-4 p-3 bg-[#FDF3DC] dark:bg-sky-900/30 border-l-4 border-[#C9963A] rounded-r-lg animate-fade-in-slow">
              <h5 className="font-bold text-[#2D5A3D] dark:text-sky-200 text-sm mb-1">{w.rationale}</h5>
              <p className="text-sm text-[#2D5A3D] dark:text-sky-200">{meal.reasoning}</p>
          </div>
      )}

      <div className="mt-4">
        <button onClick={() => setIsRecipeVisible(!isRecipeVisible)} className="flex items-center gap-1 text-sm font-semibold text-[#2D5A3D] dark:text-emerald-400 hover:text-[#2D5A3D] dark:hover:text-emerald-300 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] rounded" aria-expanded={isRecipeVisible}>{isRecipeVisible ? w.hideRecipe : w.viewRecipe}<svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${isRecipeVisible ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg></button>
      </div>
      
      {isRecipeVisible && <RecipeDetails meal={meal} />}
    </div>
  );
};

const generatePlanAsHtml = (plan: DietPlan, patientName?: string): string => {
    const mealToHtml = (meal: Meal, mealType: string) => {
        if (!meal || !meal.name) return '';
        return `
            <div class="meal">
                <h4>${mealType}: ${meal.name}${meal.timing ? ` <span class="timing">(${meal.timing})</span>` : ''}</h4>
                ${meal.description ? `<p class="description">${meal.description}</p>` : ''}
                <div class="macros">
                    <span><strong>Calories:</strong> ${meal.calories} kcal</span>
                    <span><strong>Protein:</strong> ${meal.protein}g</span>
                    <span><strong>Carbs:</strong> ${meal.carbs}g</span>
                    <span><strong>Fats:</strong> ${meal.fats}g</span>
                </div>
                <div class="details">
                    <div class="ingredients">
                        <h5>Ingredients</h5>
                        <ul>${meal.ingredients.map(i => `<li>${i}</li>`).join('')}</ul>
                    </div>
                    <div class="instructions">
                        <h5>Method</h5>
                        <p>${(meal.instructions || '').replace(/\n/g, '<br/>')}</p>
                    </div>
                </div>
                ${meal.reasoning ? `<p class="reasoning"><em>Why this:</em> ${meal.reasoning}</p>` : ''}
            </div>
        `;
    };

    const dayToHtml = (day: DailyPlan) => `
        <div class="day-plan">
            <div class="day-header">
                <h2>${day.day}</h2>
                <p class="day-summary">${day.summary}</p>
            </div>
            ${mealToHtml(day.breakfast, 'Morning Meal (Probiotic Milk + Zero-Carb Plate)')}
            ${day.pregnancyBoost ? mealToHtml(day.pregnancyBoost, '11 AM Pregnancy/Lactation Nutrient Boost') : ''}
            ${mealToHtml(day.liquids, 'Liquids & Green Soup')}
            ${mealToHtml(day.lunch, 'Lunch')}
            ${mealToHtml(day.snacks, 'Between Meals')}
            ${day.veganProteinBridge ? mealToHtml(day.veganProteinBridge, '5 PM Vegan Protein Bridge (Seed Pack)') : ''}
            ${mealToHtml(day.dinner, 'Dinner (Raw Veg + Vit C Fruits)')}
            ${day.nightTonic ? mealToHtml(day.nightTonic, '9 PM Night Tonic (Citrus + EVOO)') : ''}
            <div class="daily-totals">
                <strong>Daily Totals:</strong>
                <span>${day.dailyTotals?.calories} kcal</span> ·
                <span>${day.dailyTotals?.protein}g protein</span> ·
                <span>${day.dailyTotals?.carbs}g carbs</span> ·
                <span>${day.dailyTotals?.fats}g fats</span>
            </div>
        </div>
    `;

    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

    const styles = `
        <style>
            @page { size: A4; margin: 14mm; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; line-height: 1.5; color: #4A4A4A; font-size: 11pt; }
            .container { max-width: 800px; margin: auto; }
            .header { border-bottom: 2px solid #2D5A3D; padding-bottom: 1rem; margin-bottom: 1.5rem; }
            .header h1 { color: #2D5A3D; margin: 0 0 0.25rem 0; font-size: 22pt; }
            .header .subtitle { color: #7A7A7A; font-size: 10pt; margin: 0; }
            .header .meta { display: flex; justify-content: space-between; gap: 1rem; margin-top: 0.5rem; font-size: 9pt; color: #4A4A4A; }
            .intro { background: #E8F2EB; border-left: 4px solid #2D5A3D; padding: 0.75rem 1rem; margin-bottom: 1.5rem; font-size: 10pt; white-space: pre-wrap; }
            h2 { color: #2D5A3D; font-size: 14pt; margin: 1rem 0 0.25rem 0; }
            h4 { color: #2D5A3D; font-size: 11pt; margin: 0.75rem 0 0.25rem 0; }
            h5 { color: #4A4A4A; font-size: 9pt; margin: 0.25rem 0; text-transform: uppercase; letter-spacing: 0.05em; }
            .day-plan { page-break-inside: avoid; border-bottom: 1px dashed #EDE7D9; padding: 0.5rem 0 1rem 0; margin-bottom: 1rem; }
            .day-header { border-bottom: 1px solid #EDE7D9; padding-bottom: 0.5rem; }
            .day-summary { color: #7A7A7A; font-size: 9pt; margin: 0.25rem 0 0.5rem 0; font-style: italic; }
            .meal { border: 1px solid #EDE7D9; border-radius: 6px; padding: 0.6rem 0.75rem; margin-bottom: 0.5rem; background: #F7F3EC; page-break-inside: avoid; }
            .timing { color: #A8A8A8; font-size: 9pt; font-weight: normal; }
            .description { color: #4A4A4A; font-size: 9pt; margin: 0.25rem 0; }
            .macros { font-size: 9pt; color: #7A7A7A; margin: 0.4rem 0; }
            .macros span { margin-right: 1rem; }
            .details { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 0.5rem; font-size: 9pt; }
            .ingredients ul { margin: 0.25rem 0; padding-left: 1.2rem; }
            .ingredients li { margin: 0.1rem 0; }
            .instructions p { margin: 0.25rem 0; }
            .reasoning { font-size: 8.5pt; color: #2D5A3D; margin-top: 0.5rem; border-top: 1px dashed #EDE7D9; padding-top: 0.4rem; }
            .daily-totals { margin-top: 0.5rem; padding: 0.4rem 0.6rem; background: #F7F3EC; border-radius: 4px; font-size: 9pt; }
            .notes { background: #FDF3DC; border: 1px solid #F0C96B; border-radius: 6px; padding: 0.75rem 1rem; margin-top: 2rem; font-size: 9pt; white-space: pre-wrap; page-break-inside: avoid; }
            .notes h3 { color: #1A1A1A; margin: 0 0 0.5rem 0; font-size: 10pt; }
            .footer { margin-top: 2rem; padding-top: 0.75rem; border-top: 1px solid #EDE7D9; font-size: 8pt; color: #A8A8A8; text-align: center; }
        </style>
    `;

    const htmlBody = `
        <div class="container">
            <div class="header">
                <h1>${plan.planTitle}</h1>
                <p class="subtitle">Zoro NutriDiet · Heal From The Root · Dr. Srinivas Patel Punyala</p>
                <div class="meta">
                    <span><strong>Patient:</strong> ${patientName || 'Patient'}</span>
                    <span><strong>Generated:</strong> ${today}</span>
                </div>
            </div>
            ${plan.introduction ? `<div class="intro">${plan.introduction}</div>` : ''}
            ${(plan.dailyPlans || []).map(dayToHtml).join('')}
            ${plan.notes ? `<div class="notes"><h3>⚠ Important Notes</h3>${plan.notes}</div>` : ''}
            <div class="footer">Generated by Zoro NutriDiet · ${today} · This plan is educational and does not replace medical advice.</div>
        </div>
    `;

    return `<!DOCTYPE html><html><head><title>${plan.planTitle}</title>${styles}</head><body>${htmlBody}</body></html>`;
};

// Patch R30 (2026-05-25) — Round 19 CRITICAL fix: added 'veganProteinBridge'
// to MealType so DailyPlanCard can render the auto-added 5 PM vegan bridge
// meal. Without this, the meal was counted in dailyTotals but invisible to
// the patient — "Integration ≠ Existence" pattern lesson re-confirmed.
// Patch R52 (2026-05-27) — Round 28 C2 fix: added 'pregnancyBoost' so pregnant
// or lactating patients see the 11 AM nutrient-dense snack tab.
type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'liquids' | 'nightTonic' | 'veganProteinBridge' | 'pregnancyBoost';

const DailyPlanCard: React.FC<{ dailyPlan: DailyPlan }> = ({ dailyPlan }) => {
  const w = getDP_T();
  const [activeMeal, setActiveMeal] = useState<MealType>('breakfast');

  // Patch R30: conditional tab — only show vegan bridge when present.
  // Patch R33 (2026-05-25) — Round 21 LOW perf fix: useMemo prevents new
  // mealTypes array reference each render (which triggered wasteful useEffect
  // re-runs). Now only rebuilds when dailyPlan.veganProteinBridge changes.
  const mealTypes = useMemo<{ id: MealType; name: string; icon: React.ReactNode }[]>(() => [
    { id: 'breakfast', name: w.mealBreakfast, icon: <span>🥛</span> },
    ...(dailyPlan?.pregnancyBoost ? [{ id: 'pregnancyBoost' as MealType, name: w.meal11AM, icon: <span>🤰</span> }] : []),
    { id: 'liquids', name: w.mealLiquids, icon: <span>💧</span> },
    { id: 'lunch', name: w.mealLunch, icon: <span>🥗</span> },
    { id: 'snacks', name: w.mealSnacks, icon: <span>🍎</span> },
    ...(dailyPlan?.veganProteinBridge ? [{ id: 'veganProteinBridge' as MealType, name: w.meal5PM, icon: <span>🌱</span> }] : []),
    { id: 'dinner', name: w.mealDinner, icon: <span>🥬</span> },
    { id: 'nightTonic', name: w.meal9PM, icon: <span>🫒</span> },
  ], [dailyPlan?.veganProteinBridge, dailyPlan?.pregnancyBoost, w]);

  // Patch R31 (2026-05-25) — Round 20 HIGH H1 fix: useEffect guard to reset
  // activeMeal if the currently-active tab disappears (e.g., patient changes
  // diet from vegan→non-vegan mid-session, bridge tab disappears, but
  // activeMeal still points to it → mealTypes.find(...)?.name would render
  // empty string per defense-in-depth fix below).
  useEffect(() => {
    const isActiveStillValid = mealTypes.some(m => m.id === activeMeal);
    if (!isActiveStillValid) {
      setActiveMeal('breakfast');
    }
  }, [activeMeal, mealTypes]);
  
  // Safety check in case dailyPlan is malformed
  if (!dailyPlan) return <div className="p-4 text-center text-[#7A9A82]">{w.noData}</div>;

  const currentMeal = dailyPlan[activeMeal];

  return (
    <div className="soft-ui-card overflow-hidden">
      <div className="p-4">
        <h3 className="font-bold text-lg text-[#2D5A3D] dark:text-emerald-400">{dailyPlan.day}</h3>
        <p className="text-sm text-[#2D5A3D] dark:text-slate-300 mt-1">{dailyPlan.summary}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center bg-[#EDE7D9] dark:bg-slate-700/50 p-2">
          <div><p className="text-xs text-[#7A9A82] dark:text-slate-500">{w.totalCalories}</p><p className="font-bold text-[#1A3D28] dark:text-slate-100">{dailyPlan.dailyTotals?.calories} kcal</p></div>
          <div><p className="text-xs text-[#7A9A82] dark:text-slate-500">{w.protein}</p><p className="font-bold text-[#1A3D28] dark:text-slate-100">{dailyPlan.dailyTotals?.protein}g</p></div>
          <div><p className="text-xs text-[#7A9A82] dark:text-slate-500">{w.carbs}</p><p className="font-bold text-[#1A3D28] dark:text-slate-100">{dailyPlan.dailyTotals?.carbs}g</p></div>
          <div><p className="text-xs text-[#7A9A82] dark:text-slate-500">{w.fats}</p><p className="font-bold text-[#1A3D28] dark:text-slate-100">{dailyPlan.dailyTotals?.fats}g</p></div>
      </div>
      <div className="flex flex-wrap gap-1 border-b border-[#EDE7D9] dark:border-slate-600 p-2">
        {mealTypes.map(({ id, name, icon }) => ( <button key={id} onClick={() => setActiveMeal(id)} className={`flex-grow flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold rounded-md transition-colors ${activeMeal === id ? 'bg-[#E8F2EB]/80 dark:bg-emerald-900/50 text-[#2D5A3D] dark:text-emerald-400' : 'text-[#7A9A82] dark:text-slate-500 hover:bg-[#EDE7D9]/50 dark:hover:bg-slate-700/30'}`}>{icon}{name}</button>))}
      </div>
      {/* Patch R33 (2026-05-25) — Round 21 LOW defense-in-depth: replaced
          `!.name` non-null assertion with `?.name ?? ''` for safe rendering
          if activeMeal transiently mismatches mealTypes during state reset. */}
      <div key={activeMeal} className="animate-fade-in-fast p-4">{currentMeal && <MealCard meal={currentMeal} mealType={mealTypes.find(m => m.id === activeMeal)?.name ?? ''} />}</div>
    </div>
  );
};


const DietPlanDisplay: React.FC<DietPlanDisplayProps> = ({ plan, onSavePlan }) => {
  const w = getDP_T();
  const { userData, healthData, secondaryNutrients } = useAppContext();
  const [activeDay, setActiveDay] = useState(0);
  const [isDetoxModalOpen, setIsDetoxModalOpen] = useState(false);
  const [isIFModalOpen, setIsIFModalOpen] = useState(false);
  const [groceryListMarkdown, setGroceryListMarkdown] = useState<string | null>(null);

  // Light v1: build grocery list locally from displayed meals — no AI.
  const handleGenerateGroceryList = () => {
    setGroceryListMarkdown(buildLocalGroceryList(plan));
  };

  const handleDownloadGroceryList = () => {
      if (!groceryListMarkdown) return;
      const blob = new Blob([groceryListMarkdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'grocery-list.md';
      a.click();
      URL.revokeObjectURL(url);
  };
  
  const handleSave = () => {
    const planName = prompt("Enter a name for this plan:", plan.planTitle || "My Diet Plan");
    if (planName) {
      onSavePlan(plan, planName);
    }
  };

  // Patch R15 (2026-05-24): Sir reported blank print/download. Root cause:
  // window.open("", "Print") + document.write was being blocked by popup
  // blockers OR rendering blank due to document.write timing on modern Chrome.
  // Fix: 3-tier approach —
  //   1. Try iframe-print (most reliable, no popup)
  //   2. Fallback to Blob download (user opens file manually)
  //   3. Show clear error if all fails
  const handlePrint = () => {
    const htmlContent = generatePlanAsHtml(plan, userData.name);
    const fileName = `${(plan.planTitle || 'Diet-Plan').replace(/[^a-zA-Z0-9-_]/g, '-')}.html`;

    // TIER 1: Try hidden iframe + print (no popup, most reliable)
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = 'none';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(htmlContent);
        iframeDoc.close();

        // Patch R50 (2026-05-26) — Round 27 F7 fix: increased timeout
        // 500ms → 1000ms to handle slow mobile devices and complex 7-day plans.
        // Prevents intermittent print failures on low-end Indian phones.
        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            // Cleanup iframe after print dialog closes (5 sec buffer)
            setTimeout(() => {
              if (iframe.parentNode) {
                iframe.parentNode.removeChild(iframe);
              }
            }, 5000);
          } catch (printErr) {
            // Print failed → fall through to download
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            triggerDownload();
          }
        }, 1000); // R50 F7: 500ms → 1000ms for slow mobile rendering
        return;
      }
    } catch {
      // Fall through to download
    }

    // TIER 2: Blob download (user opens file manually, browser auto-shows print button)
    triggerDownload();

    function triggerDownload() {
      try {
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (dlErr) {
        // TIER 3: Show user-facing error
        alert(
          'Print/download failed. Please try again, or check if your browser is blocking popups/downloads.'
        );
      }
    }
  };

  const dayTabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const activeTab = dayTabsRef.current?.querySelector(`[data-day-index="${activeDay}"]`);
    activeTab?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activeDay]);
  
  // Safety check for empty dailyPlans
  if (!plan.dailyPlans || plan.dailyPlans.length === 0) {
      return (
          <div className="soft-ui-card p-8 text-center text-red-500">
              <h3 className="text-lg font-bold">{w.incompletePlan}</h3>
              <p>{w.incompletePlanMsg}</p>
          </div>
      );
  }

  // Patch R26 (2026-05-25) — Round 16 Fix 4-6: clinical-state safety warnings.
  // Non-blocking banners shown when patient state indicates pregnancy /
  // lactation / post-bariatric / pediatric / frail-elderly — because our
  // deterministic engine doesn't yet have full clinical modules for these.
  // Better disclosure than silent generic-adult protocol application.
  const conditions = userData?.otherConditions || '';
  const age = userData?.age ? parseInt(String(userData.age), 10) : undefined;
  const isPregnant = isPregnantCondition(conditions);
  const isLactating = isLactatingCondition(conditions);
  const isPostBariatric = isPostBariatricCondition(conditions);
  // Patch R27 (2026-05-25): use exported helpers (no longer dead code).
  const isTeen = isPediatricAge(age);
  const isElderly = isSarcopeniaRiskAge(age);
  // Patch R29 (2026-05-25): vegan path protein-gap detection (Sir's A+B+C+D).
  const isVeganPath = userData?.dietType === 'vegan';
  // Patch R52 (2026-05-27) — Round 28 C1: Drug-diet interaction detection.
  const meds = userData?.medications || '';
  const onSulfonylurea = hasSulfonylurea(meds);
  const onInsulin = hasInsulin(meds);
  const onMetformin = hasMetformin(meds);
  const onWarfarin = hasWarfarin(meds);
  const onStatin = hasStatin(meds);
  const onACEorARBorKSparing = hasPotassiumRetainingDrug(meds);
  // Clinical Safety: SGLT2 inhibitors (Forxiga/Jardiance/Invokana) + very low carb
  // = euglycemic DKA — normal glucose masks life-threatening acidosis (Rosenstock 2015).
  // Minimum 80g carbs/day required. Warn loudly in the plan display.
  const onSGLT2 = hasSGLT2(meds);
  const hasDrugInteraction = onSulfonylurea || onInsulin || onMetformin || onWarfarin || onStatin || onACEorARBorKSparing;

  // Patch R61 (2026-05-27) — Round 36 C1-C4: 5 additional medication-class warnings
  // (Lithium, Methotrexate, NSAIDs+HTN, Beta-blocker+hypo-meds, ACE/ARB+K+ foods).
  // Each returns a {severity, title, body} object; rendered as banner list items.
  const r61MedWarnings = getMedicationWarnings(meds, conditions);

  // Patch R53 (2026-05-27) — Round 29 E7-F1 fix: Combined hypoglycemia risk.
  // HbA1c >= 10% (severely uncontrolled) + insulin OR sulfonylurea + this
  // protocol's 9 AM – 1 PM liquid-only phase = significant hypoglycemia risk
  // (also DKA risk on the high side if patient is type 1 unaware). Needs
  // a louder warning than the generic drug-interaction item.
  const hasHighHbA1c = (() => {
    if (!healthData) return false;
    const latest = healthData
      .filter(m => m.type === 'hba1c')
      .map(m => ({ ms: new Date(m.date).getTime(), v: parseFloat(m.value) }))
      .filter(m => !Number.isNaN(m.v) && !Number.isNaN(m.ms))
      .sort((a, b) => b.ms - a.ms)[0];
    return latest && latest.v >= 10;
  })();
  const combinedHypoRisk = hasHighHbA1c && (onInsulin || onSulfonylurea);

  // Patch R56 (2026-05-27) — Round 32 BP4-Gap4D fix:
  // Glucose >400 mg/dL = DKA threshold. Patient must NOT follow fasting protocol.
  // BP4-Gap4A/B fix: HbA1c <5.0% may indicate hemolytic anemia or over-treatment.
  // BP4-Gap4E fix: K+ 5.5-6.0 with K-retaining drug = pre-emergency state.
  const latestGlucose = (() => {
    if (!healthData) return null;
    const found = healthData
      .filter(m => m.type === 'glucose')
      .map(m => ({ ms: new Date(m.date).getTime(), v: parseFloat(m.value) }))
      .filter(m => !Number.isNaN(m.v) && !Number.isNaN(m.ms))
      .sort((a, b) => b.ms - a.ms)[0];
    return found ?? null;
  })();
  const dkaRisk = latestGlucose && latestGlucose.v > 400;

  const lowHba1c = (() => {
    if (!healthData) return null;
    const found = healthData
      .filter(m => m.type === 'hba1c')
      .map(m => parseFloat(m.value))
      .filter(v => !Number.isNaN(v))
      .sort()[0];
    return (found != null && found < 5.0) ? found : null;
  })();

  const latestK = (() => {
    if (!healthData) return null;
    const found = healthData
      .filter(m => m.type === 'potassium')
      .map(m => ({ ms: new Date(m.date).getTime(), v: parseFloat(m.value) }))
      .filter(m => !Number.isNaN(m.v) && !Number.isNaN(m.ms))
      .sort((a, b) => b.ms - a.ms)[0];
    return found ?? null;
  })();
  const kIntermediateRisk = latestK && latestK.v >= 5.5 && latestK.v <= 6.0 && onACEorARBorKSparing;

  // Patch R54 (2026-05-27) — Round 30 T9 fix: climate-aware fluid advisory.
  // Reads patient's city (if disclosed in profile) and current month → if peak
  // summer in desert/plains-north zone, advise modified liquid phase + ORS.
  const cityForClimate = (userData as { city?: string; hometownCity?: string })?.city
    ?? (userData as { city?: string; hometownCity?: string })?.hometownCity
    ?? '';
  const climate = getClimateAdvisory(cityForClimate);
  const showClimateAdvisory = climate.message.length > 0;

  const showAnyWarning = isPregnant || isLactating || isPostBariatric || isTeen || isElderly || isVeganPath || hasDrugInteraction || combinedHypoRisk || showClimateAdvisory || dkaRisk || lowHba1c !== null || kIntermediateRisk || r61MedWarnings.length > 0 || onSGLT2;

  return (
    <div className="soft-ui-card p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in">
      <div className="text-center">
        <h2 className="heading-2">{plan.planTitle}</h2>
        <p className="mt-2 text-[#2D5A3D] dark:text-slate-300 whitespace-pre-line max-w-3xl mx-auto">
            {plan.introduction}
        </p>
      </div>

      {/* Patch R26 (2026-05-25): Clinical-state safety warning banners */}
      {/* Patch R27 (2026-05-25): added role/aria-label per R17 accessibility note */}
      {showAnyWarning && (
        <div className="rounded-[20px] border-2 border-[#C9963A] bg-[#FDF3DC] p-4 space-y-2" role="alert" aria-live="polite">
          <div className="flex items-start gap-2">
            <span className="text-xl shrink-0" role="img" aria-label="Warning">⚠️</span>
            <div className="flex-1">
              <p className="font-bold text-[#C9963A] text-sm uppercase tracking-wider">
                {w.clinicalDisclosure}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#C9963A]">
                {/* SGLT2 + low-carb = euglycemic DKA warning (Rosenstock 2015).
                    Normal glucose hides the acidosis — patient must keep ≥80g carbs/day. */}
                {onSGLT2 && (
                  <li className="bg-amber-50 border-l-4 border-amber-500 pl-3 py-2 -ml-1 rounded-r">
                    ⚠️ <strong className="text-amber-900">SGLT2 inhibitor detected (Forxiga / Jardiance / Invokana):</strong>{' '}
                    SGLT2 medications carry a risk of <strong>euglycemic DKA</strong> — a dangerous acidosis that occurs even when blood glucose appears normal. Very low carb diets (below 80g/day) dramatically increase this risk.{' '}
                    <strong className="block mt-1 text-amber-900">
                      Minimum safe carbohydrate intake on this protocol: 80g/day.
                    </strong>
                    Do NOT follow a zero-grain or ketogenic sub-protocol while on this medication without explicit physician guidance. Symptoms of euglycemic DKA: nausea, vomiting, abdominal pain, rapid breathing, weakness — can occur even when blood sugar is 100–180 mg/dL.{' '}
                    <strong>If you experience these symptoms, go to the emergency room immediately.</strong>
                  </li>
                )}
                {/* Patch R56 (2026-05-27) — Round 32 BP4-Gap4D fix: DKA emergency alert */}
                {dkaRisk && (
                  <li className="bg-red-100 border-l-4 border-red-700 pl-3 py-2 -ml-1 rounded-r">
                    🚨 <strong className="text-red-900 uppercase">CRITICAL — Possible diabetic ketoacidosis:</strong>{' '}
                    Your latest glucose reading is <strong>{Math.round(latestGlucose!.v)} mg/dL</strong> (above 400 = DKA threshold). DKA is a medical emergency — symptoms include nausea, vomiting, deep rapid breathing, fruity breath, confusion.{' '}
                    <strong className="block mt-1 text-red-900">Go to the emergency room NOW.</strong> Do NOT follow this protocol's fasting window. Call 108 (ambulance) or the clinic at {CLINIC_CONFIG.phoneNumbers[0]}.
                  </li>
                )}
                {/* Patch R56 (2026-05-27) — Round 32 BP4-Gap4A fix: HbA1c <5.0 alert */}
                {lowHba1c !== null && (
                  <li>
                    🩸 <strong>Unusually low HbA1c ({lowHba1c.toFixed(1)}%):</strong>{' '}
                    Values below 5.0% may indicate hemolytic anemia, recent blood transfusion, hemoglobinopathy, or over-treatment of diabetes. This is not a normal result for the general population.{' '}
                    <strong>Consult your physician to investigate the cause.</strong>
                  </li>
                )}
                {/* Patch R56 (2026-05-27) — Round 32 BP4-Gap4E fix: K+ 5.5-6.0 + K-retaining drug */}
                {kIntermediateRisk && (
                  <li className="bg-[#FDF3DC] border-l-4 border-[#C9963A] pl-3 py-2 -ml-1 rounded-r">
                    🫘 <strong className="text-[#C9963A]">Potassium pre-emergency ({latestK!.v.toFixed(1)} mEq/L):</strong>{' '}
                    You are on a potassium-retaining medication (ACE inhibitor, ARB, or K-sparing diuretic) AND your serum K+ is between 5.5 and 6.0. The protocol's coconut water + leafy greens can push K+ above 6.0 within days.{' '}
                    <strong>Action:</strong> Reduce coconut water to 1 glass/day, recheck K+ within 7 days, contact your physician if K+ rises further. If K+ ≥ 6.0: EMERGENCY — go to ER.
                  </li>
                )}
                {/* Patch R54 (2026-05-27) — Round 30 T9: climate-aware fluid advisory */}
                {showClimateAdvisory && (
                  <li className={`${climate.shouldShortenFasting ? 'bg-[#FDF3DC] border-l-4 border-[#C9963A]' : ''} pl-3 py-2 -ml-1 rounded-r`}>
                    {climate.shouldShortenFasting ? '🌡️' : '☀️'} <strong>
                      {climate.shouldShortenFasting ? 'Extreme heat advisory' : 'Summer hydration'}:
                    </strong>{' '}
                    {climate.message}
                  </li>
                )}
                {/* Patch R53 (2026-05-27) — Round 29 E7-F1 fix: combined hypoglycemia risk */}
                {combinedHypoRisk && (
                  <li className="bg-red-100 border-l-4 border-red-600 pl-3 py-2 -ml-1 rounded-r">
                    🚨 <strong className="text-red-900 uppercase">Severe hypoglycemia risk detected:</strong>{' '}
                    Your latest HbA1c is ≥10% AND you are on {onInsulin ? 'insulin' : ''}{onInsulin && onSulfonylurea ? ' + ' : ''}{onSulfonylurea ? 'sulfonylurea' : ''}.{' '}
                    This protocol's 9 AM – 1 PM liquid-only phase combined with high baseline glycemic instability can cause <strong>dangerous low blood sugar (≤55 mg/dL) within hours</strong> — risk of seizure, fall, or loss of consciousness.{' '}
                    <strong className="block mt-1 text-red-900">DO NOT start this protocol without your physician adjusting your medication dose first.</strong>{' '}
                    Monitor glucose every 1–2 hours during the liquid phase. Carry quick-acting carb (glucose tablet, fruit juice) at all times. If glucose &lt;70 mg/dL: STOP fasting immediately and consume 15g carb.
                  </li>
                )}
                {isPregnant && (
                  <li>
                    🤰 <strong>Pregnancy detected:</strong> This protocol is NOT pregnancy-validated.
                    Avoid aggressive fasting. Increase folate / iron / B12. Skip raw juices in 1st trimester.
                    Avoid high-mercury fish. <strong>Consult your OB-GYN before following this plan.</strong>
                  </li>
                )}
                {isLactating && (
                  <li>
                    🤱 <strong>Lactation detected:</strong> WHO/ICMR-NIN 2020 recommends
                    +500 kcal/day during 0-6 months exclusive breastfeeding.{' '}
                    <strong>The auto-added 11 AM Boost provides ~300 kcal — you still need ~200 kcal more</strong>{' '}
                    distributed across breakfast, lunch, and dinner (e.g., 1 extra tbsp ghee + 5 extra almonds + 100ml extra A2 milk).
                    Prioritize protein (1.3g/kg), iron, calcium, folate. Stay hydrated (3-3.5L/day).
                    No aggressive fasting until weaning. <strong>Consult lactation consultant.</strong>
                  </li>
                )}
                {isPostBariatric && (
                  <li>
                    🩺 <strong>Post-bariatric surgery detected:</strong> Reduce all portion sizes
                    to your surgeon's specification (typically 50-100ml per meal). Protein first,
                    sip water 30 min before/after meals — NOT during. <strong>Follow your bariatric
                    nutritionist's plan; this app does not yet have post-surgical portion logic.</strong>
                  </li>
                )}
                {isTeen && (
                  <li>
                    🧑 <strong>Adolescent patient ({age}y):</strong> Growth phase — NO calorie
                    restriction, NO aggressive fasting, NO supervised cleanses. Macro targets
                    auto-adjusted to 0.85× adult baseline. <strong>Pediatrician supervision recommended.</strong>
                  </li>
                )}
                {isElderly && (
                  <li>
                    👴 <strong>Elderly patient ({age}y):</strong> Sarcopenia prevention — aim for
                    1.2–1.5g protein/kg (above baseline). Smaller portions, easier-to-digest foods.
                    Supervised cleanses ONLY. <strong>Geriatrician consultation advised.</strong>
                  </li>
                )}
                {isVeganPath && (
                  <li>
                    🌱 <strong>Vegan path detected:</strong> Daily protein naturally lower (~37g)
                    due to protocol's soy + legume-as-primary restrictions. Adult RDA is ~48g
                    (female) / ~56g (male). <strong>Three options — discuss with your dietician:</strong>
                    <ul className="mt-1.5 ml-4 list-disc space-y-0.5 text-xs">
                      <li>
                        <strong>Auto-added bridge snack ✓</strong>: A "Vegan Protein Bridge" seed pack
                        (5 PM, ~9g extra protein) is automatically included in today's plan.
                      </li>
                      <li>
                        <strong>Supplement option (B)</strong>: If your dietician approves,
                        a plant-based pea/rice protein powder (1 scoop ~20g) can bridge the gap.
                        Whey/casein are dairy-derived (not strictly vegan) — discuss tradeoffs.
                      </li>
                      <li>
                        <strong>Legume exception (C)</strong>: Sir's protocol bans legumes as
                        primary protein due to carb load. <strong>Under dietician supervision only</strong>,
                        a small (½ cup) portion of moong dal or lentils 2-3×/week may be acceptable
                        for vegan adults — but glucose response must be monitored.
                      </li>
                    </ul>
                  </li>
                )}
                {/* Patch R52 (2026-05-27) — Round 28 C1 Drug-Diet Interaction warnings */}
                {(onSulfonylurea || onInsulin) && (
                  <li>
                    💉 <strong>Hypoglycemia risk — {onSulfonylurea ? 'Sulfonylurea' : ''}{onSulfonylurea && onInsulin ? ' + ' : ''}{onInsulin ? 'Insulin' : ''} detected:</strong>{' '}
                    This protocol's 9 AM – 1 PM liquid phase + any intermittent fasting can cause
                    dangerous low blood sugar when combined with these medications.{' '}
                    <strong>Action:</strong> Monitor glucose every 2-3 hours during liquid phase.
                    Carry glucose tablets / fruit juice. Inform your physician — dose adjustment
                    is usually required when starting this protocol. <strong>Do NOT skip meals
                    without prior dose reduction by your doctor.</strong>
                  </li>
                )}
                {onMetformin && (
                  <li>
                    💊 <strong>Metformin detected:</strong> Long-term metformin (≥6 months)
                    depletes Vitamin B12 (~30% of users develop deficiency). Symptoms: numbness,
                    fatigue, anemia. <strong>Action:</strong> Annual B12 lab + B12 supplement
                    (1000 mcg methylcobalamin) per physician's guidance. Take metformin WITH meals
                    to reduce GI side effects.
                  </li>
                )}
                {onWarfarin && (
                  <li>
                    🩸 <strong>Warfarin / Acenocoumarol detected:</strong> Vitamin K in leafy greens
                    (spinach, kale, palak, methi, coriander) directly affects INR. This protocol
                    relies on daily leafy greens. <strong>Action:</strong> Keep daily leafy-green
                    intake CONSISTENT (don't binge then skip). Inform physician you're on a green-heavy
                    diet — they will calibrate INR target accordingly. Check INR weekly for first 4 weeks.
                  </li>
                )}
                {onStatin && (
                  <li>
                    💊 <strong>Statin detected:</strong> Statins block CoQ10 synthesis (muscle
                    aches, fatigue). Protocol's high-fat profile is generally well-tolerated, but
                    grapefruit juice INTERACTS with most statins. <strong>Action:</strong> No
                    grapefruit / pomelo. Consider CoQ10 supplement (100-200 mg/day) per physician.
                    Report any unexplained muscle pain immediately.
                  </li>
                )}
                {onACEorARBorKSparing && (
                  <li>
                    🫘 <strong>ACE-inhibitor / ARB / K-sparing diuretic detected:</strong> These
                    meds RAISE serum potassium. Coconut water + lemon water + leafy greens are
                    all K+ rich. Combined risk: hyperkalemia (cardiac arrhythmia, even arrest).{' '}
                    <strong>Action:</strong> Check serum K+ within 2 weeks of starting protocol.
                    If K+ {`>`} 5.0 mEq/L: reduce coconut water to 1 glass/day. If K+ {`>`} 5.5:
                    STOP protocol and contact physician. If K+ {`>`} 6.0: <strong>EMERGENCY — go to ER.</strong>
                  </li>
                )}
                {/* Patch R61 (2026-05-27) — Round 36 C1-C4: 5 new medication-class warnings */}
                {r61MedWarnings.map((w, idx) => (
                  <li
                    key={`r61-med-${idx}`}
                    className={
                      w.severity === 'high'
                        ? 'bg-red-100 border-l-4 border-red-600 pl-3 py-2 -ml-1 rounded-r'
                        : 'bg-[#FDF3DC] border-l-4 border-[#C9963A] pl-3 py-2 -ml-1 rounded-r'
                    }
                  >
                    {w.severity === 'high' ? '🚨' : '⚠️'}{' '}
                    <strong className={w.severity === 'high' ? 'text-red-900' : 'text-[#C9963A]'}>
                      {w.title}:
                    </strong>{' '}
                    {w.body}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        {plan.weeklyDetoxDay && <button onClick={() => setIsDetoxModalOpen(true)} className="ui-button-secondary">{w.btnDetox}</button>}
        {plan.intermittentFastingGuide && <button onClick={() => setIsIFModalOpen(true)} className="ui-button-secondary">{w.btnIF}</button>}
        <button onClick={handleGenerateGroceryList} className="ui-button-secondary">{w.btnGrocery}</button>
        <button onClick={handleSave} className="ui-button-secondary">{w.btnSave}</button>
        <button onClick={handlePrint} className="ui-button-secondary">{w.btnPrint}</button>
      </div>
      
       {groceryListMarkdown && (
        <div className="p-4 bg-[#F7F3EC] rounded-lg border animate-fade-in-slow">
            <h3 className="font-bold text-lg text-[#1A3D28]">{w.groceryTitle}</h3>
            {/* Patch R47 (2026-05-26) — Round 26 F2 CRITICAL fix: Replaced
                dangerouslySetInnerHTML XSS vector with safe <pre> rendering.
                groceryListMarkdown is built from recipe ingredient names which
                could theoretically propagate user-influenced content (recipe
                custom names, saved plan names). Using <pre whitespace-pre-wrap>
                preserves line breaks AND escapes all HTML automatically —
                zero XSS surface. */}
            <pre className="font-sans text-sm text-[#2D5A3D] mt-2 max-h-60 overflow-y-auto whitespace-pre-wrap leading-relaxed">
              {groceryListMarkdown}
            </pre>
             <div className="mt-4 text-right">
                <button onClick={handleDownloadGroceryList} className="ui-button-primary">{w.btnDownload}</button>
            </div>
        </div>
      )}

      <div>
        <div ref={dayTabsRef} className="flex items-center gap-2 overflow-x-auto pb-2 -mb-2 hide-scrollbar border-b border-[#EDE7D9] dark:border-slate-600">
          {plan.dailyPlans.map((dp, index) => (
            <button key={dp.day} data-day-index={index} onClick={() => setActiveDay(index)} className={`flex-shrink-0 px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${activeDay === index ? 'border-[#2D5A3D] text-[#2D5A3D] dark:text-emerald-400' : 'border-transparent text-[#7A9A82] dark:text-slate-500 hover:text-[#2D5A3D] dark:hover:text-slate-200'}`}>{dp.day.split(',')[0]}</button>
          ))}
        </div>
        <div className="mt-4">
          <DailyPlanCard dailyPlan={plan.dailyPlans[activeDay]} />
        </div>
      </div>
      
      {plan.weeklyDetoxDay && isDetoxModalOpen && <WeeklyDetoxDayModal plan={plan.weeklyDetoxDay} onClose={() => setIsDetoxModalOpen(false)} />}
      {plan.intermittentFastingGuide && isIFModalOpen && <IntermittentFastingModal guide={plan.intermittentFastingGuide} onClose={() => setIsIFModalOpen(false)} />}

      {/* R63b — minimal protocol attribution footer + Rule 5 / Rule 7 disclaimer.
          "Educational tool only" must be visible on every plan page per launch checklist.
          Rule 12: 4-language lockstep — disclaimer reads localStorage for language. */}
      {(() => {
        type DLang = 'en' | 'hi' | 'te' | 'kn';
        const dlang = ((): DLang => {
          try {
            const s = localStorage.getItem('zoro:language');
            if (s === 'hindi') return 'hi';
            if (s === 'telugu') return 'te';
            if (s === 'kannada') return 'kn';
          } catch { /* ignore */ }
          return 'en';
        })();
        const DISCLAIMER: Record<DLang, string> = {
          en: 'Educational tool only — does not replace your treating physician. Always inform your doctor of dietary changes.',
          hi: 'केवल शैक्षिक उपकरण — यह आपके treating physician की जगह नहीं लेता। Dietary बदलाव के बारे में अपने doctor को अवश्य बताएँ।',
          te: 'కేవలం విద్యా సాధనం — ఇది మీ treating physician స్థానాన్ని భర్తీ చేయదు. Dietary మార్పుల గురించి మీ డాక్టర్ కు తప్పకుండా చెప్పండి.',
          kn: 'ಕೇವಲ ಶೈಕ್ಷಣಿಕ ಸಾಧನ — ಇದು ನಿಮ್ಮ treating physician ಸ್ಥಾನವನ್ನು ತೆಗೆದುಕೊಳ್ಳುವುದಿಲ್ಲ. Dietary ಬದಲಾವಣೆಗಳ ಬಗ್ಗೆ ನಿಮ್ಮ ವೈದ್ಯರಿಗೆ ತಿಳಿಸಿ.',
        };
        return (
          <div className="pt-4 mt-4 border-t border-[#EDE7D9] text-center space-y-1">
            <p className="text-[12px] text-[#7A9A82]">
              Heal From The Root protocol · {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
            <p className="text-[11px] text-[#A8A8A8] leading-snug px-2">
              {DISCLAIMER[dlang]}
            </p>
          </div>
        );
      })()}
    </div>
  );
};

export default DietPlanDisplay;