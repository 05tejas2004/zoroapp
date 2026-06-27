import React, { useMemo } from 'react';
import { ArrowRight, ChefHat } from 'lucide-react';
import { RECIPE_LIBRARY, type DietType, type LibraryRecipe } from '../../data/recipeLibrary';
import { loadTodaysChoices, todaysChoicesAreStale, loadBlocklist } from '../../utils/dietPlanStorage';
import { useAppContext } from '../AppContext';
// Patch R25 (2026-05-25) — Round 15 finding A3.5: use centralized helper
// instead of inline PCOS/diabetic regex (DRY + PCOS-as-IR consistency).
import { isInsulinResistanceCondition } from '../../utils/healthConditions';

// ─────────────────────────────────────────────────────────────────────────────
// TodaysMealHero — Cloudy Design HTML mirror (.meal-hero class)
// Two-column white card: 120px gradient image plate + info column.
// Time-of-day chooses current/upcoming meal slot.
// ─────────────────────────────────────────────────────────────────────────────

interface TodaysMealHeroProps {
  navigateTo: (tab: string) => void;
}

// Sir's directive (2026-05-23): Map userData.dietType → recipe-library DietType.
// Previously hardcoded as 'pescatarian' which exposed Jain patients (no eggs)
// to "Egg Podimas" breakfast — clinical safety bug.
function mapUserDietType(userType: string | undefined, vegMode: string | undefined): DietType {
  if (userType === 'heal_from_root') return 'veg';
  if (userType === 'vegan') return 'vegan';
  if (userType === 'pescatarian') return 'pescatarian';
  if (userType === 'jain') return 'veg'; // Jain = lacto-veg with extra restrictions
  if (userType === 'non_vegetarian') return 'non_veg';
  if (userType === 'eggetarian') return 'eggetarian'; // R100: first-class veg + eggs
  if (userType === 'vegetarian') {
    if (vegMode === 'eggetarian') return 'eggetarian';
    if (vegMode === 'mixed') return 'non_veg';
    if (vegMode === 'non_vegetarian') return 'non_veg';
    return 'veg';
  }
  // R100 (2026-05-30): removed `ketogenic → non_veg`. A legacy stored 'ketogenic'
  // value now falls through to the vegMode checks → 'veg' default, matching the plan
  // generator (resolveDietType). Previously this silently served vegetarians meat/fish.
  if (vegMode === 'vegetarian') return 'veg';
  if (vegMode === 'eggetarian') return 'eggetarian';
  if (vegMode === 'mixed') return 'non_veg';
  if (vegMode === 'non_vegetarian') return 'non_veg';
  return 'veg'; // Heal From The Root default
}

type TMH_Lang = 'en' | 'hi' | 'te' | 'kn';

interface SlotMeta {
  slot: 'breakfast' | 'lunch' | 'dinner';
  labelEn: string; labelHi: string; labelTe: string; labelKn: string;
}

const SLOT_METAS: Record<'breakfast' | 'lunch' | 'dinner', SlotMeta> = {
  breakfast: { slot: 'breakfast', labelEn: 'Breakfast', labelHi: 'नाश्ता',     labelTe: 'అల్పాహారం',      labelKn: 'ಬೆಳಗಿನ ಉಪಾಹಾರ' },
  lunch:     { slot: 'lunch',     labelEn: 'Lunch',     labelHi: 'दोपहर',       labelTe: 'భోజనం',          labelKn: 'ಊಟ' },
  dinner:    { slot: 'dinner',    labelEn: 'Dinner',    labelHi: 'रात्रिभोज',   labelTe: 'రాత్రి భోజనం',   labelKn: 'ರಾತ್ರಿ ಊಟ' },
};

function getSlotLabel(meta: SlotMeta, lang: TMH_Lang): string {
  if (lang === 'hi') return meta.labelHi;
  if (lang === 'te') return meta.labelTe;
  if (lang === 'kn') return meta.labelKn;
  return meta.labelEn;
}

const TMH_T: Record<TMH_Lang, {
  nextMeal: string; viewDiet: string;
  emptyTitle: string; emptyHint: string;
  fontClass: string;
}> = {
  en: { nextMeal: 'Next Meal',           viewDiet: "View today's full diet",               emptyTitle: "Today's Meal — Set up your diet plan", emptyHint: 'tap to choose your first meal',                                  fontClass: '' },
  hi: { nextMeal: 'अगला भोजन',           viewDiet: 'आज का पूरा Diet देखें',                emptyTitle: 'आज का भोजन — Diet Plan सेट करें',     emptyHint: 'पहला भोजन चुनने के लिए tap करें',                              fontClass: 'font-hindi' },
  te: { nextMeal: 'తదుపరి భోజనం',        viewDiet: 'నేటి పూర్తి Diet చూడండి',              emptyTitle: 'నేటి భోజనం — Diet Plan సెట్ చేయండి', emptyHint: 'మొదటి భోజనం ఎంచుకోవడానికి tap చేయండి',                       fontClass: 'font-telugu' },
  kn: { nextMeal: 'ಮುಂದಿನ ಊಟ',           viewDiet: 'ಇಂದಿನ ಪೂರ್ಣ Diet ನೋಡಿ',             emptyTitle: 'ಇಂದಿನ ಊಟ — Diet Plan ಸೆಟ್ ಮಾಡಿ',  emptyHint: 'ಮೊದಲ ಊಟ ಆಯ್ಕೆ ಮಾಡಲು tap ಮಾಡಿ',                            fontClass: 'font-kannada' },
};

function getCurrentSlot(now: Date = new Date()): 'breakfast' | 'lunch' | 'dinner' {
  const hour = now.getHours();
  if (hour >= 5 && hour < 11)  return 'breakfast';
  if (hour >= 11 && hour < 16) return 'lunch';
  if (hour >= 16 && hour < 22) return 'dinner';
  return 'breakfast';
}

const TodaysMealHero: React.FC<TodaysMealHeroProps> = ({ navigateTo }) => {
  const lang: TMH_Lang = (() => {
    const s = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
    return (s === 'hi' || s === 'te' || s === 'kn') ? s : 'en';
  })();
  const t = TMH_T[lang];

  // Sir's directive (2026-05-23): Read real userData for diet filtering.
  const { userData } = useAppContext();
  const dietType: DietType = mapUserDietType(userData?.dietType, userData?.vegetarianMode);
  // Patch R25 (2026-05-25) — Round 15 A3.5 fix: use shared helper from
  // utils/healthConditions.ts (covers diabetes + PCOS + MASLD + NAFLD + IR).
  const isDiabetic = useMemo(() => {
    const conditions = userData?.otherConditions || '';
    const goal = userData?.goal || '';
    return isInsulinResistanceCondition(conditions) ||
           /reverse_diabetes|improve_pcos|reverse_fatty_liver/.test(goal);
  }, [userData?.otherConditions, userData?.goal]);

  const { recipe, slotMeta } = useMemo(() => {
    const currentSlot = getCurrentSlot();
    const slotMeta = SLOT_METAS[currentSlot];

    const persisted = loadTodaysChoices();
    const blocklist = new Set(loadBlocklist());

    let recipe: LibraryRecipe | undefined;

    if (persisted && !todaysChoicesAreStale(persisted)) {
      const persistedId =
        currentSlot === 'breakfast' ? persisted.breakfastId :
        currentSlot === 'lunch'     ? persisted.lunchId     :
                                       persisted.dinnerId;
      if (persistedId) {
        const found = RECIPE_LIBRARY.find(r => r.id === persistedId);
        // CRITICAL: Validate persisted recipe still matches current patient's diet.
        // Prevents stale persistence from showing wrong-diet meals after profile change.
        if (found && found.dietTypes.includes(dietType)) recipe = found;
      }
    }

    if (!recipe) {
      recipe = RECIPE_LIBRARY.find(r =>
        r.slot === currentSlot &&
        r.dietTypes.includes(dietType) &&
        (!isDiabetic || r.diabetes_safe) &&
        !blocklist.has(r.id),
      );
    }

    return { recipe, slotMeta };
  }, [dietType, isDiabetic]);

  if (!recipe) {
    return (
      <button
        onClick={() => navigateTo('todays_diet')}
        className="w-full text-left p-4 rounded-[20px] border-2 border-dashed border-[#C8E0CE] bg-[#E8F2EB]/50 hover:bg-[#E8F2EB] transition-colors"
      >
        <p className={`text-sm font-semibold text-[#1A3D28] ${t.fontClass}`}>{t.emptyTitle}</p>
        <p className={`text-[12px] text-[#2D5A3D] italic mt-0.5 ${t.fontClass}`}>{t.emptyHint}</p>
      </button>
    );
  }

  const MACRO_BY_SLOT: Record<string, { kcal: number; proteinG: number; carbsG: number }> = {
    breakfast: { kcal: 320, proteinG: 22, carbsG: 6 },
    lunch:     { kcal: 520, proteinG: 32, carbsG: 45 },
    dinner:    { kcal: 420, proteinG: 30, carbsG: 18 },
  };
  const m = MACRO_BY_SLOT[recipe.slot] ?? MACRO_BY_SLOT.lunch;
  const kcal = m.kcal;
  const proteinG = m.proteinG;
  const carbsG = m.carbsG;

  const imgStyle: React.CSSProperties = {
    width: 120,
    flexShrink: 0,
    position: 'relative',
    background: [
      'radial-gradient(circle at 30% 35%, #C9963A 0 22%, transparent 23%)',
      'radial-gradient(circle at 65% 40%, #3D7A52 0 18%, transparent 19%)',
      'radial-gradient(circle at 50% 72%, #A87A2E 0 26%, transparent 27%)',
      'linear-gradient(135deg, #FDF3DC, #F0C96B)',
    ].join(', '),
  };

  // Sir's UX direction (2026-05-21): Premium gradient design matching Lesson teaser.
  // Visual consistency across dashboard cards — feel premium, curiosity-driven.
  return (
    <button
      onClick={() => navigateTo('todays_diet')}
      aria-label={`${t.nextMeal} ${getSlotLabel(slotMeta, lang)}: ${recipe.name.en}. Tap to view full diet.`}
      className="group w-full text-left rounded-[20px] border border-[#E8F2EB] style={{ background: 'var(--cream)' }} p-4 shadow-sm hover:shadow-md hover:border-[#C8E0CE] transition-all active:scale-[0.99]"
    >
      <div className="flex items-start gap-3">
        {/* Icon badge — emerald-to-amber gradient (matches "Nutrition" category color) */}
        <div className="shrink-0 w-11 h-11 rounded-[20px] bg-[#2D5A3D] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
          <ChefHat className="w-5 h-5 text-white" strokeWidth={2.2} />
        </div>

        {/* Body */}
        <div className="flex-1 min-w-0">
          {/* Patch R35 (2026-05-25) — Typography bumps for readability:
              status chip 11→12px, title 14→16px, macros 11→12px,
              CTA 11→13px after MFP comparison showed mobile text too small. */}
          {/* Status chip */}
          <div className="flex items-center gap-1.5 mb-1">
            <span className={`inline-block text-xs font-bold uppercase tracking-wider text-[#2D5A3D] bg-[#E8F2EB] px-2 py-0.5 rounded ${t.fontClass}`}>
              {t.nextMeal} · {getSlotLabel(slotMeta, lang)}
            </span>
          </div>

          {/* Title — single line on mobile */}
          <h5 className="font-display text-base font-bold text-[#1A3D28] leading-snug line-clamp-2">
            {recipe.name.en}
          </h5>
          {lang === 'hi' && (
            <p className="font-hindi text-[12.5px] font-normal text-[#7A9A82] mt-0.5 leading-tight line-clamp-1">
              {recipe.name.hi}
            </p>
          )}

          {/* Macro chips — compact pills */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FDF3DC] text-[#C9963A] text-xs font-bold">
              🔥 {Math.round(kcal)} kcal
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-red-100 text-red-900 text-xs font-bold">
              🥚 {Math.round(proteinG)}g P
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#E8F2EB] text-[#1A3D28] text-xs font-bold">
              🌾 {Math.round(carbsG)}g C
            </span>
          </div>

          {/* CTA arrow */}
          <div className={`flex items-center gap-1 mt-2.5 text-[13px] font-bold text-[#2D5A3D] group-hover:text-[#1A3D28] ${t.fontClass}`}>
            {t.viewDiet}
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </button>
  );
};

export default TodaysMealHero;

