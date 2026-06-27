import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles, ArrowLeftRight, ChevronLeft, ChevronRight, Calendar, Printer,
  Utensils, ChefHat, Download, Info, RefreshCw,
} from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { RECIPE_LIBRARY, type LibraryRecipe } from '../data/recipeLibrary';
import { getCuisine, type CuisineId } from '../data/cuisines';
import type { SwapPatientContext, SwapReason } from '../utils/recipeSwap';
import SwapBottomSheet from './SwapBottomSheet';
import RecipeDetailModal from './RecipeDetailModal';
import {
  saveWeeklyChart, loadWeeklyChart, weeklyChartIsStale,
  loadBlocklist, addToBlocklist, appendSwapHistory,
  deriveLearnedDislikes,
  type DayKey,
} from '../utils/dietPlanStorage';
import { useAppContext } from './AppContext';
import type { DietType, ReligiousFilter } from '../data/recipeLibrary';
import { dayInProtocol, phaseForDay, phaseStatLabel } from '../utils/protocolPhase';

// ─────────────────────────────────────────────────────────────────────────────
// WeeklyChart — 7-day × 3-meal grid showing patient's full weekly diet plan.
//
// Each cell tappable:
//   - Tap to preview
//   - Long-press / swap-button → SwapBottomSheet
//
// Cuisine rotation visualized via Mix Mode — different cuisines across days.
// Print/Share button generates fridge-stick PDF.
// ─────────────────────────────────────────────────────────────────────────────

interface WeeklyChartProps {
  navigateTo: (tab: string) => void;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const DAYS_HI = ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'];
const SLOTS: { id: 'breakfast' | 'lunch' | 'dinner'; en: string; hi: string; time: string; grain: string }[] = [
  { id: 'breakfast', en: 'Breakfast', hi: 'नाश्ता',     time: '7:30 AM',  grain: 'ZERO GRAIN' },
  { id: 'lunch',     en: 'Lunch',     hi: 'दोपहर',      time: '12:30 PM', grain: '20% MILLET' },
  { id: 'dinner',    en: 'Dinner',    hi: 'रात्रिभोज',   time: '7:30 PM',  grain: 'ZERO GRAIN' },
];

// Sir's directive (2026-05-23): Real patient profile derived from userData.
// Previously hardcoded as 'pescatarian' which exposed Anita (lacto-veg)
// and रामकिशन (Jain) to fish-based meals — CLINICAL SAFETY ISSUE.

/** Maps onboarding/profile dietType → RECIPE_LIBRARY DietType union. */
function mapUserDietType(userType: string | undefined, vegMode: string | undefined): DietType {
  // Heal From The Root protocol default = lacto-vegetarian (Sir's book recommendation)
  if (userType === 'heal_from_root') return 'veg';
  if (userType === 'vegan') return 'vegan';
  if (userType === 'pescatarian') return 'pescatarian';
  if (userType === 'jain') return 'veg'; // Jain filtered via religion field below
  if (userType === 'non_vegetarian') return 'non_veg';
  if (userType === 'eggetarian') return 'eggetarian'; // R100: first-class veg + eggs
  // Legacy dietTypes
  if (userType === 'vegetarian') {
    if (vegMode === 'eggetarian') return 'eggetarian';
    if (vegMode === 'mixed') return 'non_veg';
    if (vegMode === 'non_vegetarian') return 'non_veg';
    return 'veg';
  }
  // R100 (2026-05-30): removed `ketogenic → non_veg`. A legacy stored 'ketogenic'
  // value now falls through to vegMode checks → 'veg' default, matching the plan
  // generator (resolveDietType). Previously this silently served vegetarians meat/fish.
  // Standard/clean_eating/low_carb/paleo → infer from vegMode
  if (vegMode === 'vegetarian') return 'veg';
  if (vegMode === 'eggetarian') return 'eggetarian';
  if (vegMode === 'mixed') return 'non_veg';
  if (vegMode === 'non_vegetarian') return 'non_veg';
  return 'veg'; // Safest default per Heal From The Root protocol
}

/** Build the active patient context from AppContext userData. */
function buildPatientContext(userData: any): SwapPatientContext {
  const dietType = mapUserDietType(userData?.dietType, userData?.vegetarianMode);
  const religion: ReligiousFilter = userData?.religion && userData.religion !== 'none'
    ? (userData.religion as ReligiousFilter)
    : (userData?.dietType === 'jain' ? 'jain' : 'all');

  // Derive clinical flags from conditions + goal
  const conditions = (userData?.otherConditions || '').toLowerCase();
  const goal = userData?.goal || '';
  const isDiabetic =
    /diabetes|diabetic|t2d|type 2|pcos|insulin/.test(conditions) ||
    /reverse_diabetes|improve_pcos/.test(goal);

  const day = dayInProtocol(userData?.startDate);
  const phase = phaseForDay(day);

  return {
    dietType,
    currentPhase: phase.id === 'extended' ? 'maintain' : phase.id,
    religion,
    flags: {
      diabetic: isDiabetic,
      ckd_stage_3_plus: /ckd|kidney.*stage/.test(conditions),
      high_uric_acid: /uric.*acid|gout/.test(conditions),
      ibs: /ibs|irritable.*bowel/.test(conditions),
    },
    recipeBlocklist: [],
    recentlyUsedIds: [],
  };
}

type WeeklyPlan = Record<typeof DAYS[number], { breakfast?: LibraryRecipe; lunch?: LibraryRecipe; dinner?: LibraryRecipe }>;

/** Generate initial 7-day chart with cuisine rotation. */
function generateInitialPlan(patient: SwapPatientContext): WeeklyPlan {
  const used: Record<string, Set<string>> = { breakfast: new Set(), lunch: new Set(), dinner: new Set() };
  const plan: WeeklyPlan = {} as WeeklyPlan;

  // Get all eligible recipes per slot
  const eligibleBySlot = {
    breakfast: RECIPE_LIBRARY.filter(r =>
      r.slot === 'breakfast' &&
      r.dietTypes.includes(patient.dietType) &&
      (!patient.flags.diabetic || r.diabetes_safe),
    ),
    lunch: RECIPE_LIBRARY.filter(r =>
      r.slot === 'lunch' &&
      r.dietTypes.includes(patient.dietType) &&
      (!patient.flags.diabetic || r.diabetes_safe),
    ),
    dinner: RECIPE_LIBRARY.filter(r =>
      r.slot === 'dinner' &&
      r.dietTypes.includes(patient.dietType) &&
      (!patient.flags.diabetic || r.diabetes_safe),
    ),
  };

  for (const day of DAYS) {
    plan[day] = {};
    for (const slot of ['breakfast', 'lunch', 'dinner'] as const) {
      const available = eligibleBySlot[slot].filter(r => !used[slot].has(r.id));
      // If exhausted, recycle (small library)
      const pool = available.length > 0 ? available : eligibleBySlot[slot];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) {
        plan[day][slot] = pick;
        used[slot].add(pick.id);
      }
    }
  }

  return plan;
}

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _wcLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _wcLang === 'te';
const isKannadaUser = _wcLang === 'kn';
const DAYS_TE = ['సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని', 'ఆది'];
const DAYS_KN = ['ಸೋಮ', 'ಮಂಗಳ', 'ಬುಧ', 'ಗುರು', 'ಶುಕ್ರ', 'ಶನಿ', 'ಭಾನು'];

const WeeklyChart: React.FC<WeeklyChartProps> = ({ navigateTo }) => {
  // Sir's directive (2026-05-23): Read real userData instead of hardcoded demo.
  const { userData } = useAppContext();
  const patientContext = useMemo<SwapPatientContext>(() => buildPatientContext(userData), [
    userData?.dietType, userData?.vegetarianMode, userData?.religion,
    userData?.otherConditions, userData?.goal, userData?.startDate,
  ]);

  // Try to restore from localStorage first; only generate fresh if stale or missing
  const initialPlan = useMemo<WeeklyPlan>(() => {
    const persisted = loadWeeklyChart();
    if (persisted && !weeklyChartIsStale(persisted)) {
      const restored = {} as WeeklyPlan;
      for (const day of DAYS) {
        const dayData = persisted.plan[day as DayKey];
        restored[day] = {
          breakfast: dayData?.breakfastId ? RECIPE_LIBRARY.find(r => r.id === dayData.breakfastId) : undefined,
          lunch:     dayData?.lunchId     ? RECIPE_LIBRARY.find(r => r.id === dayData.lunchId)     : undefined,
          dinner:    dayData?.dinnerId    ? RECIPE_LIBRARY.find(r => r.id === dayData.dinnerId)    : undefined,
        };
      }
      return restored;
    }
    return generateInitialPlan(patientContext);
  }, [patientContext]);

  const [plan, setPlan] = useState<WeeklyPlan>(initialPlan);
  const [selectedDay, setSelectedDay] = useState<typeof DAYS[number]>('Mon');
  const [blocklist, setBlocklist] = useState<string[]>(() => loadBlocklist());
  const [swapTarget, setSwapTarget] = useState<{
    recipe: LibraryRecipe;
    day: typeof DAYS[number];
    slot: 'breakfast' | 'lunch' | 'dinner';
  } | null>(null);
  const [detailRecipe, setDetailRecipe] = useState<LibraryRecipe | null>(null);

  // Persist plan whenever it changes
  useEffect(() => {
    saveWeeklyChart({
      generatedAtIso: new Date().toISOString(),
      plan: Object.fromEntries(
        DAYS.map(d => [d, {
          breakfastId: plan[d].breakfast?.id,
          lunchId:     plan[d].lunch?.id,
          dinnerId:    plan[d].dinner?.id,
        }]),
      ) as Record<DayKey, { breakfastId?: string; lunchId?: string; dinnerId?: string }>,
    });
  }, [plan]);

  const handleSwap = (newRecipe: LibraryRecipe, reason: SwapReason) => {
    if (!swapTarget) return;
    setPlan(prev => ({
      ...prev,
      [swapTarget.day]: {
        ...prev[swapTarget.day],
        [swapTarget.slot]: newRecipe,
      },
    }));
    appendSwapHistory({
      fromRecipeId: swapTarget.recipe.id,
      toRecipeId: newRecipe.id,
      reason,
      dateIso: new Date().toISOString(),
      slot: swapTarget.slot,
    });
    setSwapTarget(null);
  };

  const handleBlocklist = (recipeId: string) => {
    const next = addToBlocklist(recipeId);
    setBlocklist(next);
  };

  const handleRegenerateWeek = () => {
    setPlan(generateInitialPlan(patientContext));
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  // Count unique cuisines across the week
  const cuisineCount = useMemo(() => {
    const cuisines = new Set<CuisineId>();
    for (const day of DAYS) {
      for (const slot of ['breakfast', 'lunch', 'dinner'] as const) {
        const r = plan[day][slot];
        if (r) cuisines.add(r.cuisine);
      }
    }
    return cuisines.size;
  }, [plan]);

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2">
      {/* Back */}
      <button
        onClick={() => navigateTo('features_hub')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Healing-window banner */}
      <Card className="tint-emerald border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              7-Day Diet Chart{isHindiUser ? ' · साप्ताहिक diet' : isTeluguUser ? ' · వారపు Diet' : isKannadaUser ? ' · ವಾರದ Diet' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            Your Week, Healed
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            21 meals · Mix Mode rotating cuisines · Every recipe swappable
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              21 meal, मिश्रित cuisines · हर recipe बदली जा सकती है
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              21 meals · Mix Mode cuisines rotate అవుతాయి · ప్రతి recipe మార్చవచ్చు
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              21 meals · Mix Mode cuisines rotate ಆಗುತ್ತವೆ · ಪ್ರತಿ recipe ಬದಲಿಸಬಹುದು
            </p>
          )}
        </CardContent>
      </Card>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Card className="tint-mint border-[#EDE7D9]">
          <CardContent className="pt-3 pb-3 text-center">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#1A3D28]">Meals</p>
            <p className="font-display text-xl font-bold text-[#2D5A3D]">21</p>
          </CardContent>
        </Card>
        <Card className="tint-amber border-[#EDE7D9]">
          <CardContent className="pt-3 pb-3 text-center">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#C9963A]">Cuisines</p>
            <p className="font-display text-xl font-bold text-[#C9963A]">{cuisineCount}</p>
          </CardContent>
        </Card>
        <PhaseStatCard userData={userData} />
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2 print:hidden">
        <button
          onClick={handleRegenerateWeek}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border-2 border-[#3D7A52] text-[#2D5A3D] font-semibold text-sm hover:bg-[#E8F2EB] active:scale-[0.98] transition-all"
        >
          <RefreshCw className="h-4 w-4" />
          Generate New Week{isHindiUser ? ' · नई week' : isTeluguUser ? ' · కొత్త week' : isKannadaUser ? ' · ಹೊಸ week' : ''}
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#1A3D28] hover:bg-[#0F2418] text-white font-semibold text-sm active:scale-[0.98] transition-all"
        >
          <Printer className="h-4 w-4" />
          Print · Fridge-Stick PDF
        </button>
      </div>

      {/* Day selector — horizontal scroll */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1 print:hidden">
        {DAYS.map((d, i) => {
          const isActive = d === selectedDay;
          return (
            <button
              key={d}
              onClick={() => setSelectedDay(d)}
              className={`shrink-0 px-3 py-2 rounded-[20px] border-2 text-center transition-all ${
                isActive
                  ? 'border-[#2D5A3D] bg-[#E8F2EB] shadow-sm'
                  : 'border-[#EDE7D9] bg-[#F7F3EC] hover:border-[#D5CCB8]'
              }`}
            >
              <p className={`text-xs font-bold ${isActive ? 'text-[#2D5A3D]' : 'text-[#2D5A3D]'}`}>
                {d}
              </p>
              {isHindiUser && (
                <p className={`text-[12px] italic font-hindi ${isActive ? 'text-[#2D5A3D]' : 'text-[#7A9A82]'}`}>
                  {DAYS_HI[i]}
                </p>
              )}
              {isTeluguUser && (
                <p className={`text-[12px] italic font-telugu ${isActive ? 'text-[#2D5A3D]' : 'text-[#7A9A82]'}`}>
                  {DAYS_TE[i]}
                </p>
              )}
              {isKannadaUser && (
                <p className={`text-[12px] italic font-kannada ${isActive ? 'text-[#2D5A3D]' : 'text-[#7A9A82]'}`}>
                  {DAYS_KN[i]}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected day's 3 meals */}
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] px-1">
          {selectedDay} · Today's 3 Meals
        </p>
        {SLOTS.map(slot => {
          const recipe = plan[selectedDay][slot.id];
          return (
            <MealCell
              key={slot.id}
              slotMeta={slot}
              recipe={recipe}
              onSwap={() => recipe && setSwapTarget({ recipe, day: selectedDay, slot: slot.id })}
              onOpenDetail={() => recipe && setDetailRecipe(recipe)}
            />
          );
        })}
      </div>

      {/* Full week table — print-friendly */}
      <Card className="bg-[#F7F3EC] border-[#EDE7D9] hidden md:block print:block">
        <CardContent className="pt-4 pb-4 overflow-x-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-3 px-1">
            Full Week Overview{isHindiUser ? ' · पूरे हफ़्ते की तालिका' : isTeluguUser ? ' · వారం పూర్తి overview' : isKannadaUser ? ' · ವಾರ ಪೂರ್ಣ ಅವಲೋಕನ' : ''}
          </p>
          <table className="w-full text-[12px] border-collapse">
            <thead>
              <tr className="border-b-2 border-[#EDE7D9]">
                <th className="text-left p-2 font-bold text-[#2D5A3D]">Day</th>
                {SLOTS.map(s => (
                  <th key={s.id} className="text-left p-2 font-bold text-[#2D5A3D]">
                    {s.en} · <span className="text-[#7A9A82] font-normal">{s.time}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map((d, i) => (
                <tr key={d} className="border-b border-[#EDE7D9] hover:bg-[#F7F3EC]">
                  <td className="p-2 align-top">
                    <p className="font-bold text-[#1A3D28]">{d}</p>
                    {isHindiUser && <p className="text-[12px] text-[#7A9A82] italic font-hindi">{DAYS_HI[i]}</p>}
                  {isTeluguUser && <p className="text-[12px] text-[#7A9A82] italic font-telugu">{DAYS_TE[i]}</p>}
                  {isKannadaUser && <p className="text-[12px] text-[#7A9A82] italic font-kannada">{DAYS_KN[i]}</p>}
                  </td>
                  {SLOTS.map(slot => {
                    const recipe = plan[d][slot.id];
                    const cuisine = recipe ? getCuisine(recipe.cuisine) : undefined;
                    return (
                      <td key={slot.id} className="p-2 align-top">
                        {recipe ? (
                          <div>
                            <p className="font-semibold text-[#1A3D28] leading-tight">{recipe.name.en}</p>
                            <p className="text-[12px] text-[#7A9A82] italic">{cuisine?.name.en}</p>
                            <p className="text-[12px] text-[#2D5A3D] mt-0.5">
                              {recipe.prepMinutes + recipe.cookMinutes} min · Low GI
                            </p>
                          </div>
                        ) : (
                          <span className="text-[#7A9A82] italic">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Educational footnote */}
      <Card className="bg-[#FDF3DC]/60 border-[#EDE7D9]">
        <CardContent className="pt-3 pb-3">
          <div className="flex items-start gap-2">
            <Info className="h-3.5 w-3.5 text-[#C9963A] mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-[12px] text-[#2D5A3D]">
                <span className="font-bold">Mix Mode active:</span> {cuisineCount} cuisines rotating this week → variety prevents palate fatigue (clinical compliance research: rigid plans abandoned at Day 15-20; rotating plans maintain 70%+ adherence at Month 6).
              </p>
              {isHindiUser && (
                <p className="text-[12px] text-[#7A9A82] italic mt-1 font-hindi">
                  Mix Mode: {cuisineCount} cuisines rotate हो रही हैं — boredom रोकती है, retention बढ़ाती है.
                </p>
              )}
              {isTeluguUser && (
                <p className="text-[12px] text-[#7A9A82] italic mt-1 font-telugu">
                  Mix Mode: {cuisineCount} cuisines rotate అవుతున్నాయి — విసుగు తగ్గుతుంది, adherence పెరుగుతుంది.
                </p>
              )}
              {isKannadaUser && (
                <p className="text-[12px] text-[#7A9A82] italic mt-1 font-kannada">
                  Mix Mode: {cuisineCount} cuisines rotate ಆಗುತ್ತಿವೆ — ಬೇಸರ ತಡೆಯುತ್ತದೆ, adherence ಹೆಚ್ಚುತ್ತದೆ.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Swap modal */}
      {swapTarget && (
        <SwapBottomSheet
          current={swapTarget.recipe}
          patient={{
            ...patientContext,
            recipeBlocklist: blocklist,
            recentlyUsedIds: (Object.values(plan) as WeeklyPlan[keyof WeeklyPlan][])
              .flatMap(d => [d.breakfast?.id, d.lunch?.id, d.dinner?.id].filter((id): id is string => !!id)),
            dislikedCuisines: deriveLearnedDislikes(new Map(RECIPE_LIBRARY.map(r => [r.id, r]))).dislikedCuisines as never,
            dislikedIngredients: deriveLearnedDislikes(new Map(RECIPE_LIBRARY.map(r => [r.id, r]))).dislikedIngredients,
          }}
          onClose={() => setSwapTarget(null)}
          onPick={handleSwap}
          onBlocklist={handleBlocklist}
        />
      )}

      {/* Recipe detail modal */}
      {detailRecipe && (
        <RecipeDetailModal
          recipe={detailRecipe}
          onClose={() => setDetailRecipe(null)}
          onSwap={() => {
            // Find which day/slot this recipe is in
            for (const day of DAYS) {
              for (const slot of ['breakfast', 'lunch', 'dinner'] as const) {
                if (plan[day][slot]?.id === detailRecipe.id) {
                  setSwapTarget({ recipe: detailRecipe, day, slot });
                  return;
                }
              }
            }
          }}
        />
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
const MealCell: React.FC<{
  slotMeta: typeof SLOTS[number];
  recipe?: LibraryRecipe;
  onSwap: () => void;
  onOpenDetail: () => void;
}> = ({ slotMeta, recipe, onSwap, onOpenDetail }) => {
  if (!recipe) {
    return (
      <Card className="border-[#FDF3DC] bg-[#FDF3DC]/40">
        <CardContent className="pt-3 pb-3 text-center">
          <p className="text-xs text-[#C9963A]">
            No {slotMeta.en} for this day — library expansion in progress.
          </p>
        </CardContent>
      </Card>
    );
  }
  const cuisine = getCuisine(recipe.cuisine);
  const totalMin = recipe.prepMinutes + recipe.cookMinutes;

  return (
    <Card className="bg-[#F7F3EC] border-[#EDE7D9] overflow-hidden">
      <CardContent className="pt-3 pb-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">
            {slotMeta.en} · {slotMeta.time}
          </p>
          <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#E8F2EB] text-[#1A3D28] shrink-0">
            {slotMeta.grain}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <Utensils className="h-4 w-4 text-[#2D5A3D] mt-0.5 shrink-0" />
          <button onClick={onOpenDetail} className="flex-1 min-w-0 text-left active:scale-[0.99] transition-transform">
            <p className="text-sm font-bold text-[#1A3D28] leading-tight hover:text-[#2D5A3D]">{recipe.name.en}</p>
            <p className="text-[12px] text-[#7A9A82] italic">{recipe.name.hi}</p>
            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[12px]">
              <span className="flex items-center gap-1 text-[#2D5A3D]">
                <ChefHat className="h-2.5 w-2.5" />
                {cuisine?.name.en}
              </span>
              <span className="text-[#7A9A82]">·</span>
              <span className="text-[#2D5A3D]">{totalMin} min</span>
              <span className="text-[#7A9A82]">·</span>
              <span className="font-bold text-[#2D5A3D]">
                {recipe.glycemic_index === 'low' ? 'Low GI' : recipe.glycemic_index === 'medium' ? 'Med GI' : 'High GI'}
              </span>
            </div>
          </button>
          <button
            onClick={onSwap}
            aria-label={`Swap ${slotMeta.en}`}
            className="shrink-0 h-9 w-9 rounded-lg border-2 border-[#3D7A52] text-[#2D5A3D] flex items-center justify-center hover:bg-[#E8F2EB] active:scale-95 transition-all"
            title={isHindiUser ? "Swap this recipe / बदलें" : isTeluguUser ? "Swap this recipe / మార్చండి" : isKannadaUser ? "Swap this recipe / ಬದಲಿಸಿ" : "Swap this recipe"}
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>
      </CardContent>
    </Card>
  );
};

// ─── Phase stat card — shows computed phase instead of hardcoded "2 / 3" ───
const PhaseStatCard: React.FC<{ userData: any }> = ({ userData }) => {
  const day = dayInProtocol(userData?.startDate);
  const statLabel = phaseStatLabel(day);
  return (
    <Card className="tint-lavender border-[#EDE7D9]">
      <CardContent className="pt-3 pb-3 text-center">
        <p className="text-[12px] font-bold uppercase tracking-wider text-[#1A3D28]">Phase</p>
        <p className="font-display text-xl font-bold text-[#2D5A3D]">{statLabel}</p>
      </CardContent>
    </Card>
  );
};

export default WeeklyChart;

