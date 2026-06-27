import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles, ArrowLeftRight, Clock, ChefHat, CheckCircle2, ChevronLeft, Utensils } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { RECIPE_LIBRARY, type LibraryRecipe } from '../data/recipeLibrary';
import { getCuisine } from '../data/cuisines';
import type { SwapPatientContext, SwapReason } from '../utils/recipeSwap';
import SwapBottomSheet from './SwapBottomSheet';
import RecipeDetailModal from './RecipeDetailModal';
import {
  saveTodaysChoices, loadTodaysChoices, todaysChoicesAreStale,
  loadBlocklist, addToBlocklist,
  appendSwapHistory, getRecentlyUsedRecipeIds,
  loadCookedSlots, saveCookedSlots, deriveLearnedDislikes,
} from '../utils/dietPlanStorage';
import { useAppContext } from './AppContext';
import type { DietType, ReligiousFilter } from '../data/recipeLibrary';
import { dayInProtocol, phaseForDay } from '../utils/protocolPhase';

// ─────────────────────────────────────────────────────────────────────────────
// TodaysDietPreview — Demo screen showing 3 meals (breakfast/lunch/dinner)
// from the new recipe library, each with prominent SWAP button.
//
// Demo patient: Diabetic vegetarian (Hindu) in Phase 2 Heal — Day 35.
// Picks one recipe per slot from library. Patient can swap any of them via
// SwapBottomSheet — rule-based alternatives are filtered + shown.
// ─────────────────────────────────────────────────────────────────────────────

interface TodaysDietPreviewProps {
  navigateTo: (tab: string) => void;
}

// Sir's directive (2026-05-23): Hardcoded DEMO_PATIENT removed — was exposing
// vegetarian/Jain patients to pescatarian meals (clinical safety bug). Component
// now derives patient context from real userData via buildPatientContext().

function mapUserDietType(userType: string | undefined, vegMode: string | undefined): DietType {
  if (userType === 'heal_from_root') return 'veg';
  if (userType === 'vegan') return 'vegan';
  if (userType === 'pescatarian') return 'pescatarian';
  if (userType === 'jain') return 'veg';
  if (userType === 'non_vegetarian') return 'non_veg';
  if (userType === 'eggetarian') return 'eggetarian'; // R100: first-class veg + eggs
  if (userType === 'vegetarian') {
    if (vegMode === 'eggetarian') return 'eggetarian';
    if (vegMode === 'mixed') return 'non_veg';
    if (vegMode === 'non_vegetarian') return 'non_veg';
    return 'veg';
  }
  // R100 (2026-05-30): removed `ketogenic → non_veg`. A legacy stored 'ketogenic'
  // value now falls through to vegMode checks → 'veg' default, matching the plan
  // generator (resolveDietType). Previously this silently served vegetarians meat/fish.
  if (vegMode === 'vegetarian') return 'veg';
  if (vegMode === 'eggetarian') return 'eggetarian';
  if (vegMode === 'mixed') return 'non_veg';
  if (vegMode === 'non_vegetarian') return 'non_veg';
  return 'veg'; // Heal From The Root protocol default
}

function buildPatientContext(userData: any): SwapPatientContext {
  const dietType = mapUserDietType(userData?.dietType, userData?.vegetarianMode);
  const religion: ReligiousFilter = userData?.religion && userData.religion !== 'none'
    ? (userData.religion as ReligiousFilter)
    : (userData?.dietType === 'jain' ? 'jain' : 'all');

  const conditions = (userData?.otherConditions || '').toLowerCase();
  const goal = userData?.goal || '';
  const isDiabetic =
    /diabetes|diabetic|t2d|type 2|pcos|insulin/.test(conditions) ||
    /reverse_diabetes|improve_pcos/.test(goal);

  return {
    dietType,
    currentPhase: 'heal',
    religion,
    flags: {
      diabetic: isDiabetic,
      ckd_stage_3_plus: /ckd|kidney.*stage/.test(conditions),
      high_uric_acid: /uric.*acid|gout/.test(conditions),
      ibs: /ibs|irritable.*bowel/.test(conditions),
    },
    recipeBlocklist: [],
    recentlyUsedIds: [],
    prepTimeCeiling: undefined,
  };
}

const TodaysDietPreview: React.FC<TodaysDietPreviewProps> = ({ navigateTo }) => {
  // Sir's directive (2026-05-21): Light v1 = no language mixing.
  // Show Hindi subtitles only when user's chosen language is Hindi.
  const isHindiUser: boolean = (() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('zoro_language') === 'hi';
  })();

  // Sir's directive (2026-05-23): Read real userData for patient context
  const { userData } = useAppContext();
  const patientContext = useMemo<SwapPatientContext>(() => buildPatientContext(userData), [
    userData?.dietType, userData?.vegetarianMode, userData?.religion,
    userData?.otherConditions, userData?.goal,
  ]);

  // Sir's directive (2026-05-23): Patient context labels for real-data card display.
  // Replaces hardcoded "🧪 Demo Patient · Pescatarian · Diabetic · Day 35 / Phase 2".
  const patientContextLabel = useMemo(() => {
    const dietLabelMap: Record<DietType, { en: string; hi: string }> = {
      veg:         { en: 'Vegetarian',  hi: 'शाकाहारी' },
      vegan:       { en: 'Vegan',       hi: 'Vegan' },
      eggetarian:  { en: 'Eggetarian',  hi: 'अंडे सहित' },
      pescatarian: { en: 'Pescatarian', hi: 'मछली सहित' },
      non_veg:     { en: 'Non-Veg',     hi: 'मांसाहारी' },
    };
    const dietLbl = dietLabelMap[patientContext.dietType] || { en: patientContext.dietType, hi: patientContext.dietType };
    const dayNum = dayInProtocol(userData?.startDate);
    const phase = phaseForDay(dayNum);
    // Strip "Phase N — " prefix; show just "Clean" / "Heal" / "Maintain" / "Beyond 90 Days"
    const phaseShort = {
      en: phase.name.en.includes('—') ? phase.name.en.split('—')[1].trim() : phase.name.en,
      hi: phase.name.hi.includes('—') ? phase.name.hi.split('—')[1].trim() : phase.name.hi,
    };
    const parts = {
      en: [
        dietLbl.en,
        patientContext.flags.diabetic ? 'Diabetic' : null,
        dayNum <= 90 ? `Day ${dayNum} of 90` : `Day ${dayNum}`,
        phaseShort.en,
      ].filter(Boolean).join(' · '),
      hi: [
        dietLbl.hi,
        patientContext.flags.diabetic ? 'मधुमेह' : null,
        dayNum <= 90 ? `दिन ${dayNum} / 90` : `दिन ${dayNum}`,
        phaseShort.hi,
      ].filter(Boolean).join(' · '),
    };
    return parts;
  }, [patientContext.dietType, patientContext.flags.diabetic, userData?.startDate]);

  // Pick initial recipes — load from localStorage if not stale, else freshly pick
  const initialChoices = useMemo(() => {
    const persisted = loadTodaysChoices();
    if (persisted && !todaysChoicesAreStale(persisted)) {
      return {
        breakfast: persisted.breakfastId ? RECIPE_LIBRARY.find(r => r.id === persisted.breakfastId) : undefined,
        lunch:     persisted.lunchId     ? RECIPE_LIBRARY.find(r => r.id === persisted.lunchId)     : undefined,
        dinner:    persisted.dinnerId    ? RECIPE_LIBRARY.find(r => r.id === persisted.dinnerId)    : undefined,
      };
    }
    // Fresh pick, respecting blocklist + patient's actual diet
    const blocklist = new Set(loadBlocklist());
    const pickFirst = (slot: 'breakfast' | 'lunch' | 'dinner') =>
      RECIPE_LIBRARY.find(r =>
        r.slot === slot &&
        (!patientContext.flags.diabetic || r.diabetes_safe) &&
        r.dietTypes.includes(patientContext.dietType) &&
        !blocklist.has(r.id),
      );
    return {
      breakfast: pickFirst('breakfast'),
      lunch: pickFirst('lunch'),
      dinner: pickFirst('dinner'),
    };
  }, []);

  const [choices, setChoices] = useState(initialChoices);
  const [swapTarget, setSwapTarget] = useState<{ recipe: LibraryRecipe; slot: 'breakfast' | 'lunch' | 'dinner' } | null>(null);
  const [detailTarget, setDetailTarget] = useState<{ recipe: LibraryRecipe; slot: 'breakfast' | 'lunch' | 'dinner' } | null>(null);
  const [cookedSlots, setCookedSlots] = useState<Set<string>>(() => new Set(loadCookedSlots().slots));
  const [blocklist, setBlocklist] = useState<string[]>(() => loadBlocklist());

  // Persist choices whenever they change
  useEffect(() => {
    saveTodaysChoices({
      breakfastId: choices.breakfast?.id,
      lunchId:     choices.lunch?.id,
      dinnerId:    choices.dinner?.id,
      setAtIso:    new Date().toISOString(),
    });
  }, [choices]);

  // Persist cooked slots
  useEffect(() => {
    saveCookedSlots(Array.from(cookedSlots));
  }, [cookedSlots]);

  const handleSwap = (newRecipe: LibraryRecipe, reason: SwapReason) => {
    if (!swapTarget) return;
    setChoices(prev => ({ ...prev, [swapTarget.slot]: newRecipe }));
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

  const recentlyUsedIds = useMemo(() => {
    const currentIds = (Object.values(choices) as (LibraryRecipe | undefined)[])
      .filter((r): r is LibraryRecipe => r !== undefined)
      .map(r => r.id);
    return [...currentIds, ...getRecentlyUsedRecipeIds()];
  }, [choices]);

  // Apply learning layer — auto-derive dislikes from swap history
  const learnedPrefs = useMemo(() => {
    const lookup = new Map(RECIPE_LIBRARY.map(r => [r.id, r]));
    return deriveLearnedDislikes(lookup);
  }, [swapTarget /* refreshes after swap completes */]);

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      {/* Back button */}        <button
          onClick={() => navigateTo('features_hub')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Browse Recipe Library + Liquids CTA — Sir's Blueprint+Library architecture */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => navigateTo('recipe_browser')}
          className="rounded-[20px] p-3 text-left border transition-all active:scale-[0.98]"
          style={{ background: '#E8F2EB', borderColor: '#D1E5D7' }}
        >
          <p className="text-[12px] font-bold uppercase tracking-[0.1em]" style={{ color: '#2D5A3D' }}>📚 Recipe Library</p>
          <p className="text-sm font-bold mt-0.5" style={{ color: '#1A1A1A' }}>Browse 30+ recipes</p>
          <p className="text-[12px] text-[#2D5A3D] mt-0.5">Salads · Veg · Proteins · Complete plates →</p>
        </button>
        <button
          onClick={() => navigateTo('liquids')}
          className="rounded-[20px] p-3 text-left border transition-all active:scale-[0.98]"
          style={{ background: '#E8F2EB', borderColor: '#EDE7D9' }}
        >
          <p className="text-[12px] font-bold uppercase tracking-[0.1em]" style={{ color: '#2D5A3D' }}>💧 Liquids Library</p>
          <p className="text-sm font-bold mt-0.5" style={{ color: '#1A1A1A' }}>24+ drinks · 5 categories</p>
          <p className="text-[12px] text-[#2D5A3D] mt-0.5">Detox · Liquid Phase · Antiox · Kashay →</p>
        </button>
      </div>

      {/* Healing-window banner */}
      <Card className="border-[#EDE7D9] overflow-hidden relative tint-forest">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#3D7A52]/40 to-[#C9963A]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Utensils className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              {isHindiUser ? "Today's Diet · आज का diet" : "Today's Diet"}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#2D5A3D] via-[#C9963A] to-[#2D5A3D] bg-clip-text text-transparent">
            Your Personalized Meals
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Pillar 1 of 4:            <strong className="text-[#2D5A3D]">🍽️ Food{isHindiUser ? ' · भोजन' : ''}</strong> — every meal book-aligned, rules-safe
          </p>
          <p className="text-xs text-foreground/60 mt-1">
            Tap <ArrowLeftRight className="inline h-3.5 w-3.5 mx-0.5" /> to swap any recipe{isHindiUser ? ' · पसंद न आए तो बदलें' : ''}
          </p>
        </CardContent>
      </Card>

      {/* Patient context summary — real userData (Sir's directive 2026-05-23: CB-01 fix) */}
      <Card className="bg-[#FDF3DC]/60 border-[#EDE7D9]">
        <CardContent className="pt-3 pb-3">
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#7A5A20] mb-1">
            🌿 Your Profile
          </p>
          <p className="text-[12px] text-[#4A4A4A]">
            {patientContextLabel.en}
          </p>
          {isHindiUser && (
            <p className="text-[12px] text-[#7A7A7A] italic mt-0.5">
              {patientContextLabel.hi}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Meals */}
      <MealCard
        slot="breakfast"
        timeLabel="🌅 7:30 AM · Morning Protein Window"
        zeroGrainLabel="ZERO GRAIN"
        recipe={choices.breakfast}
        isCooked={cookedSlots.has('breakfast')}
        isHindiUser={isHindiUser}
        onCook={() => setCookedSlots(prev => new Set(prev).add('breakfast'))}
        onSwap={() => choices.breakfast && setSwapTarget({ recipe: choices.breakfast, slot: 'breakfast' })}
        onOpenDetail={() => choices.breakfast && setDetailTarget({ recipe: choices.breakfast, slot: 'breakfast' })}
      />

      <MealCard
        slot="lunch"
        timeLabel="🍽️ 12:30 PM · Pitta Time (Peak Digestion)"
        zeroGrainLabel="20% MILLET"
        recipe={choices.lunch}
        isCooked={cookedSlots.has('lunch')}
        isHindiUser={isHindiUser}
        onCook={() => setCookedSlots(prev => new Set(prev).add('lunch'))}
        onSwap={() => choices.lunch && setSwapTarget({ recipe: choices.lunch, slot: 'lunch' })}
        onOpenDetail={() => choices.lunch && setDetailTarget({ recipe: choices.lunch, slot: 'lunch' })}
      />

      <MealCard
        slot="dinner"
        timeLabel="🌙 7:30 PM · Before Liver Repair Window"
        zeroGrainLabel="ZERO GRAIN"
        recipe={choices.dinner}
        isCooked={cookedSlots.has('dinner')}
        isHindiUser={isHindiUser}
        onCook={() => setCookedSlots(prev => new Set(prev).add('dinner'))}
        onSwap={() => choices.dinner && setSwapTarget({ recipe: choices.dinner, slot: 'dinner' })}
        onOpenDetail={() => choices.dinner && setDetailTarget({ recipe: choices.dinner, slot: 'dinner' })}
      />

      {/* Footer note */}
      <Card className="bg-[#F7F3EC] border-[#EDE7D9]">
        <CardContent className="pt-3 pb-3">
          <p className="text-[12px] text-[#4A4A4A] italic text-center">
            ✨ Every swap learns your preferences. After 3 swaps from same cuisine, app reduces it in rotation automatically.
          </p>
          {isHindiUser && (
            <p className="text-[12px] text-[#7A7A7A] italic text-center mt-1">
              हर swap आपकी preferences सीखता है. 3 बार किसी cuisine से swap करने पर वह कम होने लगती है.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Swap modal */}
      {swapTarget && (
        <SwapBottomSheet
          current={swapTarget.recipe}
          patient={{
            ...patientContext,
            recentlyUsedIds,
            recipeBlocklist: blocklist,
            dislikedCuisines: learnedPrefs.dislikedCuisines as never,
            dislikedIngredients: learnedPrefs.dislikedIngredients,
          }}
          onClose={() => setSwapTarget(null)}
          onPick={handleSwap}
          onBlocklist={handleBlocklist}
        />
      )}

      {/* Recipe detail modal */}
      {detailTarget && (
        <RecipeDetailModal
          recipe={detailTarget.recipe}
          onClose={() => setDetailTarget(null)}
          isCooked={cookedSlots.has(detailTarget.slot)}
          onCook={() => setCookedSlots(prev => new Set(prev).add(detailTarget.slot))}
          onSwap={() => setSwapTarget(detailTarget)}
        />
      )}

      {/* Rule 5 / launch checklist #7 — "Educational tool only" disclaimer footer.
          Rule 12: 4-language lockstep — reads both zoro:language (colon) and
          zoro_language (underscore) to handle both key formats in use. */}
      {(() => {
        const s = (() => { try { return localStorage.getItem('zoro:language') || localStorage.getItem('zoro_language') || ''; } catch { return ''; } })();
        const isHi = s === 'hindi' || s === 'hi';
        const isTe = s === 'telugu' || s === 'te';
        const isKn = s === 'kannada' || s === 'kn';
        const DISC = {
          en: 'Educational tool only — does not replace your treating physician. Always inform your doctor of dietary changes.',
          hi: 'केवल शैक्षिक उपकरण — यह आपके treating physician की जगह नहीं लेता। Dietary बदलाव के बारे में अपने doctor को अवश्य बताएँ।',
          te: 'కేవలం విద్యా సాధనం — ఇది మీ treating physician స్థానాన్ని భర్తీ చేయదు. Dietary మార్పుల గురించి మీ డాక్టర్ కు తప్పకుండా చెప్పండి.',
          kn: 'ಕೇವಲ ಶೈಕ್ಷಣಿಕ ಸಾಧನ — ಇದು ನಿಮ್ಮ treating physician ಸ್ಥಾನವನ್ನು ತೆಗೆದುಕೊಳ್ಳುವುದಿಲ್ಲ. Dietary ಬದಲಾವಣೆಗಳ ಬಗ್ಗೆ ನಿಮ್ಮ ವೈದ್ಯರಿಗೆ ತಿಳಿಸಿ.',
        };
        const disc = isHi ? DISC.hi : isTe ? DISC.te : isKn ? DISC.kn : DISC.en;
        return (
          <div className="pt-4 mt-2 border-t border-[#EDE7D9] text-center space-y-1 pb-2">
            <p className="text-[12px] text-[#7A9A82]">
              Heal From The Root protocol · {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
            <p className="text-[11px] text-[#A8A8A8] leading-snug px-2">{disc}</p>
          </div>
        );
      })()}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
const MealCard: React.FC<{
  slot: 'breakfast' | 'lunch' | 'dinner';
  timeLabel: string;
  zeroGrainLabel: string;
  recipe: LibraryRecipe | undefined;
  isCooked: boolean;
  isHindiUser: boolean;
  onCook: () => void;
  onSwap: () => void;
  onOpenDetail: () => void;
}> = ({ slot, timeLabel, zeroGrainLabel, recipe, isCooked, isHindiUser, onCook, onSwap, onOpenDetail }) => {
  if (!recipe) {
    return (
      <Card className="border-[#F0C96B] bg-[#FDF3DC]/40">
        <CardContent className="pt-4 pb-4 text-center">
          <p className="text-sm text-[#7A5A20]">
            No recipe available for {slot} yet — library expansion in progress.
          </p>
        </CardContent>
      </Card>
    );
  }
  const cuisine = getCuisine(recipe.cuisine);
  const totalMin = recipe.prepMinutes + recipe.cookMinutes;

  // Sir's UX (2026-05-21): Slot-aware premium gradient design.
  // Breakfast = amber dawn · Lunch = emerald midday · Dinner = violet evening.
  const slotTheme = {
    breakfast: {
      bg: 'from-[#FDF3DC] via-[#F7F3EC] to-[#FDF3DC]',
      border: 'border-[#F0C96B] hover:border-[#C9963A]',
      iconGrad: 'from-[#C9963A] to-[#C9963A]',
      chipBg: 'bg-[#FDF3DC] text-[#7A5A20]',
      cookBtnGrad: 'from-[#C9963A] to-[#C9963A] hover:from-[#A87A2E] hover:to-[#A87A2E]',
      swapBorder: 'border-[#C9963A] text-[#C9963A] hover:bg-[#FDF3DC]',
    },
    lunch: {
      bg: 'from-[#E8F2EB] via-[#F7F3EC] to-[#E8F2EB]',
      border: 'border-[#E8F2EB] hover:border-[#3D7A52]',
      iconGrad: 'from-[#3D7A52] to-[#3D7A52]',
      chipBg: 'bg-[#E8F2EB] text-[#2D5A3D]',
      cookBtnGrad: 'from-[#3D7A52] to-[#3D7A52] hover:from-[#2D5A3D] hover:to-[#2D5A3D]',
      swapBorder: 'border-[#3D7A52] text-[#3D7A52] hover:bg-[#E8F2EB]',
    },
    dinner: {
      bg: 'from-[#F7F3EC] via-[#F7F3EC] to-[#EDE7D9]',
      border: 'border-[#EDE7D9] hover:border-[#2D5A3D]',
      iconGrad: 'from-[#2D5A3D] to-[#2D5A3D]',
      chipBg: 'bg-[#E8F2EB] text-[#2D5A3D]',
      cookBtnGrad: 'from-[#2D5A3D] to-[#2D5A3D] hover:from-[#1A3D28] hover:to-[#1A3D28]',
      swapBorder: 'border-[#2D5A3D] text-[#2D5A3D] hover:bg-[#E8F2EB]',
    },
  }[slot];

  return (
    <div className={`group rounded-[20px] border bg-gradient-to-br ${slotTheme.bg} ${slotTheme.border} p-4 shadow-sm hover:shadow-md transition-all`}>
      {/* Time row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
          {timeLabel}
        </p>
        <span className={`text-[12px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${slotTheme.chipBg} shrink-0 shadow-sm`}>
          {zeroGrainLabel}
        </span>
      </div>

      {/* Recipe — tap to open full detail */}
      <button onClick={onOpenDetail} className="w-full text-left mb-3 active:scale-[0.99] transition-transform">
        <div className="flex items-start gap-3">
          {/* Premium gradient icon badge */}
          <div className={`shrink-0 w-10 h-10 rounded-[20px] bg-gradient-to-br ${slotTheme.iconGrad} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}>
            <Sparkles className="w-5 h-5 text-white" strokeWidth={2.2} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-base font-bold text-[#1A3D28] leading-tight">
              {recipe.name.en}
            </h3>
            {isHindiUser && (
              <p className="text-xs text-[#7A9A82] italic">{recipe.name.hi}</p>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[12px]">
              <span className="flex items-center gap-1 text-[#2D5A3D]">
                <Clock className="h-3 w-3" /> {totalMin} min
              </span>
              <span className="flex items-center gap-1 text-[#2D5A3D]">
                <ChefHat className="h-3 w-3" /> {cuisine?.name.en ?? recipe.cuisine}
              </span>
              <span className="font-bold text-[#2D5A3D] bg-[#E8F2EB] px-1.5 py-0.5 rounded-full">
                {recipe.glycemic_index === 'low' ? 'Low GI' : recipe.glycemic_index === 'medium' ? 'Med GI' : 'High GI'}
              </span>
              <span className="ml-auto text-[12px] font-bold text-[#2D5A3D] italic">tap for recipe →</span>
            </div>
          </div>
        </div>
        {/* Why this meal */}
        <p className="text-[12px] text-[#2D5A3D] leading-snug mt-3 line-clamp-3">
          {recipe.benefits.en}
        </p>
      </button>

      {/* Action buttons — SWAP outlined + COOK gradient-filled */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onSwap}
          className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-[20px] border-2 ${slotTheme.swapBorder} font-bold text-sm active:scale-[0.98] transition-all bg-white/50`}
        >
          <ArrowLeftRight className="h-4 w-4" />
          {isHindiUser ? 'Swap / बदलें' : 'Swap'}
        </button>
        <button
          onClick={onCook}
          disabled={isCooked}
          className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-[20px] font-bold text-sm transition-all shadow-sm ${
            isCooked
              ? 'bg-[#EDE7D9] text-[#2D5A3D] cursor-default'
              : `bg-gradient-to-r ${slotTheme.cookBtnGrad} text-white active:scale-[0.98] hover:shadow-md`
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isCooked ? 'Logged' : "I'll Cook This"}
        </button>
      </div>
    </div>
  );
};

export default TodaysDietPreview;

