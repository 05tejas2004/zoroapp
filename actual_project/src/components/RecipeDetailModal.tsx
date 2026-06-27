import React, { useState, useEffect } from 'react';
import {
  X, Clock, Users, ChefHat, BookOpen, ArrowLeftRight, CheckCircle2,
  Heart, Sparkles, Leaf, Info, Award,
} from 'lucide-react';
import type { LibraryRecipe } from '../data/recipeLibrary';
import { getCuisine } from '../data/cuisines';
import { INDIAN_FOOD_DB } from '../data/indianFoodDatabase';

// ─────────────────────────────────────────────────────────────────────────────
// RecipeDetailModal — Polished, magazine-quality recipe presentation.
//
// Inspired by Healthify Me / MyFitnessPal recipe detail screens.
// Our content + rules unchanged — just better visual presentation:
//   - Hero artwork section (large emoji + cuisine gradient backdrop)
//   - Nutrition gauge with circular % bars (per serving)
//   - Tag pills (Phase, GI, Diabetic-safe, Cuisine, Religious filters)
//   - Polished bilingual ingredients with substitutes
//   - Numbered directions with hover highlight
//   - Sticky bottom CTAs: "Cook This" + "Swap"
//   - Bookmark top-right (persists to localStorage)
// ─────────────────────────────────────────────────────────────────────────────

interface RecipeDetailModalProps {
  recipe: LibraryRecipe;
  onClose: () => void;
  onCook?: () => void;
  onSwap?: () => void;
  isCooked?: boolean;
}

const BOOKMARK_KEY = 'zoro:diet:favoriteRecipes';

function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function toggleBookmark(recipeId: string): { saved: boolean; list: string[] } {
  const current = loadBookmarks();
  const isSaved = current.includes(recipeId);
  const next = isSaved ? current.filter(id => id !== recipeId) : [...current, recipeId];
  try {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
  } catch {}
  return { saved: !isSaved, list: next };
}

// ─── Macro estimation helpers ───────────────────────────────────────────────

/**
 * Try to match a recipe ingredient ID to a food item in INDIAN_FOOD_DB.
 * Strips common suffixes like _homemade, _country, _freshwater, etc.
 * and tries base-name matching.
 */
function lookupIngredient(id: string) {
  // Try exact match first
  const exact = INDIAN_FOOD_DB.find((f) => f.id === id);
  if (exact) return exact;

  // Strip common suffixes and try again
  const baseId = id
    .replace(/_(homemade|country|freshwater|marine|green|black)$/, '')
    .replace(/^(cold_pressed_|extra_virgin_|a2_cow_)/, '');
  const base = INDIAN_FOOD_DB.find((f) => f.id === baseId);
  if (base) return base;

  // Try to see if any DB item's aliases contain the base ingredient name
  const baseName = id.replace(/_/g, ' ').toLowerCase();
  const parts = baseName.split(' ');
  for (const part of parts) {
    if (part.length < 3) continue;
    const found = INDIAN_FOOD_DB.find(
      (f) =>
        f.id === part ||
        f.aliases.some((a) => a.toLowerCase() === part || a.toLowerCase().includes(part)),
    );
    if (found) return found;
  }

  return undefined;
}

/**
 * Estimate macros for a recipe using real ingredient data when available.
 * Falls back to slot-based heuristics only when ingredients can't be matched.
 */
function estimateMacros(recipe: LibraryRecipe): {
  calories: number;
  carbsG: number;
  fatG: number;
  proteinG: number;
  isEstimated: boolean;
} {
  // If the recipe has stored macros, use them directly
  if (recipe.macros) {
    return { ...recipe.macros, isEstimated: false };
  }

  // Try to sum macros from matched ingredients
  let matchedCalories = 0;
  let matchedProtein = 0;
  let matchedCarbs = 0;
  let matchedFats = 0;
  let matchedCount = 0;

  for (const ing of recipe.ingredients) {
    const food = lookupIngredient(ing.id);
    if (food) {
      matchedCalories += food.calories;
      matchedProtein += food.protein;
      matchedCarbs += food.carbs;
      matchedFats += food.fats;
      matchedCount++;
    }
  }

  // If we matched at least some ingredients, use the sum with an estimate note
  if (matchedCount > 0) {
    // Scale down slightly because ingredient list represents a single serving's components
    const scale = Math.max(0.5, 1 - matchedCount * 0.04);
    return {
      calories: Math.round(matchedCalories * scale),
      carbsG: Math.round(matchedCarbs * scale),
      fatG: Math.round(matchedFats * scale),
      proteinG: Math.round(matchedProtein * scale),
      isEstimated: true,
    };
  }

  // Last resort: slot-based heuristics
  const baseBySlot: Record<string, { calories: number; carbsG: number; fatG: number; proteinG: number }> = {
    breakfast: { calories: 380, carbsG: 15, fatG: 25, proteinG: 28 },
    lunch:     { calories: 520, carbsG: 45, fatG: 22, proteinG: 32 },
    dinner:    { calories: 420, carbsG: 18, fatG: 26, proteinG: 30 },
    snack:     { calories: 180, carbsG: 8,  fatG: 12, proteinG: 10 },
    juice:     { calories: 80,  carbsG: 18, fatG: 0,  proteinG: 2  },
  };
  const fallback = baseBySlot[recipe.slot] ?? baseBySlot.lunch;
  return { ...fallback, isEstimated: true };
}

const _rdmLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _rdmLang === 'hi';
const isTeluguUser: boolean = _rdmLang === 'te';
const isKannadaUser: boolean = _rdmLang === 'kn';

const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  recipe,
  onClose,
  onCook,
  onSwap,
  isCooked,
}) => {
  const [bookmarked, setBookmarked] = useState<boolean>(() => loadBookmarks().includes(recipe.id));
  const [showFullNutrition, setShowFullNutrition] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleBookmark = () => {
    const { saved } = toggleBookmark(recipe.id);
    setBookmarked(saved);
  };

  const cuisine = getCuisine(recipe.cuisine);
  const macros = estimateMacros(recipe);
  const totalMin = recipe.prepMinutes + recipe.cookMinutes;
  const isLunch = recipe.slot === 'lunch';
  const showMacroDisclaimer = macros.isEstimated;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-modal-title"
    >
      <div
        className="bg-[#F7F3EC] rounded-t-[20px] sm:rounded-[20px] shadow-2xl w-full sm:max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden bg-[#F7F3EC] shrink-0">
          <div className="h-1.5 w-12 rounded-full bg-[#D5CCB8]" aria-hidden />
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto">
          {/* ─── HERO SECTION ─── */}
          <div
            className="relative p-6 pb-5"
            style={{
              background: `linear-gradient(135deg, ${getSlotGradient(recipe.slot)})`,
            }}
          >
            <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-white/30 blur-3xl pointer-events-none" aria-hidden />
            <div className="absolute -bottom-12 -left-8 w-32 h-32 rounded-full bg-white/20 blur-2xl pointer-events-none" aria-hidden />

            {/* Top controls */}
            <div className="relative flex items-center justify-between mb-4">
              <button
                onClick={onClose}
                aria-label="Close"
                className="h-9 w-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-[#F7F3EC] transition-colors"
              >
                <X className="h-4 w-4 text-[#2D5A3D]" />
              </button>
              <button
                onClick={handleBookmark}
                aria-label={bookmarked ? 'Remove from favorites' : 'Save to favorites'}
                className="h-9 w-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-[#F7F3EC] transition-colors"
              >
                <Heart className={`h-4 w-4 ${bookmarked ? 'fill-red-500 text-red-600' : 'text-[#2D5A3D]'}`} />
              </button>
            </div>

            {/* Cuisine label */}
            <div className="relative flex items-center gap-2 mb-2">
              <ChefHat className="h-3.5 w-3.5 text-[#2D5A3D]" />
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                {(() => {
                  const stored = (typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : 'en') as 'en' | 'hi' | 'te' | 'kn';
                  const lang: 'en' | 'hi' | 'te' | 'kn' = (stored === 'hi' || stored === 'te' || stored === 'kn') ? stored : 'en';
                  return cuisine?.name[lang] ?? recipe.cuisine;
                })()} · {recipe.slot.toUpperCase()}
              </p>
            </div>

            {/* Title */}
            <h2
              id="recipe-modal-title"
              className="relative font-display text-xl sm:text-2xl sm:text-3xl font-bold text-[#1A3D28] leading-tight"
            >
              {recipe.name.en}
            </h2>
            <p className="relative text-sm text-[#2D5A3D] italic mt-1">{recipe.name.hi}</p>

            {/* Meta row */}
            <div className="relative flex items-center gap-3 mt-4 text-xs text-[#2D5A3D]">
              <span className="flex items-center gap-1 font-semibold bg-white/70 backdrop-blur-sm px-2 py-1 rounded-full">
                <Clock className="h-3 w-3" /> {totalMin} min
              </span>
              <span className="flex items-center gap-1 font-semibold bg-white/70 backdrop-blur-sm px-2 py-1 rounded-full">
                <Users className="h-3 w-3" /> {recipe.servings} serving{recipe.servings > 1 ? 's' : ''}
              </span>
              <span className="font-bold bg-[#E8F2EB]/90 backdrop-blur-sm text-[#1A3D28] px-2 py-1 rounded-full">
                {macros.calories} kcal
              </span>
            </div>
          </div>

          {/* ─── NUTRITION GAUGE ─── */}
          <div className="px-6 py-5 border-b border-[#EDE7D9]">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                Nutrition Per Serving
              </p>
              <button
                onClick={() => setShowFullNutrition(s => !s)}
                className="text-[12px] font-semibold text-[#2D5A3D] hover:underline"
              >
                {showFullNutrition ? 'Hide details' : 'Show details'}
              </button>
            </div>

            <NutritionGauge macros={macros} />

            {showMacroDisclaimer && (
              <p className="text-[12px] text-[#C9963A] italic mt-2">
                ⚠ Approximate · based on standard servings
              </p>
            )}

            {showFullNutrition && (
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[12px]">
                <NutritionDetail label="Carbs"   value={`${macros.carbsG}g`}   color="#C9963A" />
                <NutritionDetail label="Fat"     value={`${macros.fatG}g`}     color="#3D7A52" />
                <NutritionDetail label="Protein" value={`${macros.proteinG}g`} color="#3D7A52" />
              </div>
            )}
          </div>

          {/* ─── TAG PILLS ─── */}
          <div className="px-6 py-4 border-b border-[#EDE7D9]">
            <div className="flex flex-wrap gap-1.5">
              {recipe.diabetes_safe && (
                <TagPill icon="🩸" label="Diabetic-safe" color="sky" />
              )}
              {recipe.ckd_safe && (
                <TagPill icon="🫘" label="Kidney-friendly" color="violet" />
              )}
              {recipe.uric_acid_safe && (
                <TagPill icon="✨" label="Low purine" color="emerald" />
              )}
              {recipe.ibs_safe && (
                <TagPill icon="🌿" label="Gut-gentle" color="amber" />
              )}
              <TagPill
                icon="📈"
                label={`${recipe.glycemic_index === 'low' ? 'Low' : recipe.glycemic_index === 'medium' ? 'Med' : 'High'} GI`}
                color={recipe.glycemic_index === 'low' ? 'emerald' : recipe.glycemic_index === 'medium' ? 'amber' : 'rose'}
              />
              {recipe.phase.includes('clean') && <TagPill icon="🌅" label="Phase 1 Clean" color="amber" />}
              {recipe.phase.includes('heal') && <TagPill icon="🌿" label="Phase 2 Heal" color="emerald" />}
              {recipe.phase.includes('maintain') && <TagPill icon="🌙" label="Phase 3 Maintain" color="violet" />}
              {isLunch && recipe.grainPortion && (
                <TagPill icon="🌾" label={`20% ${recipe.grainPortion.variety.replace('_', ' ')}`} color="sky" />
              )}
              {!isLunch && (
                <TagPill icon="🚫" label="ZERO GRAIN" color="violet" />
              )}
            </div>
          </div>

          {/* ─── DESCRIPTION ─── */}
          <div className="px-6 py-4 border-b border-[#EDE7D9]">
            <p className="text-sm text-[#2D5A3D] leading-relaxed">{recipe.description.en}</p>
            <p className="text-[12px] text-[#7A9A82] italic mt-1.5">{recipe.description.hi}</p>
          </div>

          {/* ─── INGREDIENTS ─── */}
          <div className="px-6 py-5 border-b border-[#EDE7D9]">
            <div className="flex items-center gap-2 mb-3">
              <Leaf className="h-4 w-4 text-[#2D5A3D]" />
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                Ingredients{isHindiUser ? ' · सामग्री' : isTeluguUser ? ' · పదార్థాలు' : isKannadaUser ? ' · ಪದಾರ್ಥಗಳು' : ''}
              </p>
              <span className="ml-auto text-[12px] text-[#7A9A82]">{recipe.ingredients.length} items</span>
            </div>
            <ul className="space-y-2">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="flex items-start gap-2 text-[13px]">
                  <span className="text-[#2D5A3D] mt-1 shrink-0">•</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-semibold text-[#1A3D28]">
                        {humanIngredient(ing.id)}
                      </span>
                      <span className="text-[#2D5A3D]">
                        — {ing.amount.en}
                      </span>
                    </div>
                    {isHindiUser && ing.amount.hi !== ing.amount.en && (
                      <p className="text-[12px] text-[#7A9A82] italic font-hindi">{ing.amount.hi}</p>
                    )}
                    {isTeluguUser && (ing.amount as Record<string, string>).te && (ing.amount as Record<string, string>).te !== ing.amount.en && (
                      <p className="text-[12px] text-[#7A9A82] italic font-telugu">{(ing.amount as Record<string, string>).te}</p>
                    )}
                    {isKannadaUser && (ing.amount as Record<string, string>).kn && (ing.amount as Record<string, string>).kn !== ing.amount.en && (
                      <p className="text-[12px] text-[#7A9A82] italic font-kannada">{(ing.amount as Record<string, string>).kn}</p>
                    )}
                    {ing.substitutes && ing.substitutes.length > 0 && (
                      <p className="text-[12px] text-[#C9963A] mt-0.5">
                        💱 Or: {ing.substitutes.map(humanIngredient).join(' / ')}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* ─── DIRECTIONS ─── */}
          <div className="px-6 py-5 border-b border-[#EDE7D9]">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="h-4 w-4 text-[#2D5A3D]" />
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                Directions{isHindiUser ? ' · विधि' : isTeluguUser ? ' · దిశలు' : isKannadaUser ? ' · ನಿರ್ದೇಶನಗಳು' : ''}
              </p>
              <span className="ml-auto text-[12px] text-[#7A9A82]">{recipe.steps.en.length} steps</span>
            </div>
            <ol className="space-y-3">
              {recipe.steps.en.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="shrink-0 h-6 w-6 rounded-full bg-[#E8F2EB] text-[#2D5A3D] font-bold text-[12px] flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-[#2D5A3D] leading-relaxed">{step}</p>
                    {isHindiUser && recipe.steps.hi[i] && recipe.steps.hi[i] !== step && (
                      <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-hindi">{recipe.steps.hi[i]}</p>
                    )}
                    {isTeluguUser && (recipe.steps as Record<string, string[]>).te && (recipe.steps as Record<string, string[]>).te[i] && (recipe.steps as Record<string, string[]>).te[i] !== step && (
                      <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-telugu">{(recipe.steps as Record<string, string[]>).te[i]}</p>
                    )}
                    {isKannadaUser && (recipe.steps as Record<string, string[]>).kn && (recipe.steps as Record<string, string[]>).kn[i] && (recipe.steps as Record<string, string[]>).kn[i] !== step && (
                      <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-kannada">{(recipe.steps as Record<string, string[]>).kn[i]}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* ─── BENEFITS ─── */}
          <div className="px-6 py-5 border-b border-[#EDE7D9] bg-[#E8F2EB]/40">
            <div className="flex items-center gap-2 mb-2">
              <Award className="h-4 w-4 text-[#2D5A3D]" />
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
                Why This Heals{isHindiUser ? ' · क्यों फायदा करता है' : isTeluguUser ? ' · ఎందుకు నయం చేస్తుంది' : isKannadaUser ? ' · ಏಕೆ ಗುಣಮಾಡುತ್ತದೆ' : ''}
              </p>
            </div>
            <p className="text-[13px] text-[#2D5A3D] leading-relaxed">{recipe.benefits.en}</p>
            {isHindiUser && recipe.benefits.hi !== recipe.benefits.en && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1.5 font-hindi">{recipe.benefits.hi}</p>
            )}
            {isTeluguUser && (recipe.benefits as Record<string, string>).te && (recipe.benefits as Record<string, string>).te !== recipe.benefits.en && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1.5 font-telugu">{(recipe.benefits as Record<string, string>).te}</p>
            )}
            {isKannadaUser && (recipe.benefits as Record<string, string>).kn && (recipe.benefits as Record<string, string>).kn !== recipe.benefits.en && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1.5 font-kannada">{(recipe.benefits as Record<string, string>).kn}</p>
            )}

            {recipe.bookEvidence && (
              <div className="mt-3 pt-3 border-t border-[#EDE7D9] flex items-start gap-2">
                <BookOpen className="h-3.5 w-3.5 text-[#2D5A3D] mt-0.5 shrink-0" />
                <p className="text-[12px] text-[#1A3D28] italic">{recipe.bookEvidence}</p>
              </div>
            )}
          </div>

          {/* Bottom padding so sticky buttons don't overlap content */}
          <div className="h-4" />
        </div>

        {/* ─── STICKY BOTTOM CTAs ─── */}
        {(onCook || onSwap) && (
          <div
            className="border-t border-[#EDE7D9] bg-[#F7F3EC] px-4 py-3 shrink-0"
            style={{ paddingBottom: `calc(0.75rem + env(safe-area-inset-bottom, 0px))` }}
          >
            <div className="grid grid-cols-2 gap-2">
              {onSwap && (
                <button
                  onClick={() => { onSwap(); onClose(); }}
                  className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-[20px] border-2 border-[#3D7A52] text-[#2D5A3D] font-bold text-sm hover:bg-[#E8F2EB] active:scale-[0.98] transition-all"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  Swap{isHindiUser ? ' / बदलें' : isTeluguUser ? ' / మార్చండి' : isKannadaUser ? ' / ಬದಲಾಯಿಸಿ' : ''}
                </button>
              )}
              {onCook && (
                <button
                  onClick={() => { onCook(); onClose(); }}
                  disabled={isCooked}
                  className={`flex items-center justify-center gap-1.5 px-3 py-3 rounded-[20px] font-bold text-sm transition-all ${
                    isCooked
                      ? 'bg-[#E8F2EB] text-[#2D5A3D] cursor-default'
                      : 'bg-[#2D5A3D] hover:bg-[#1A3D28] text-white active:scale-[0.98]'
                  } ${!onSwap ? 'col-span-2' : ''}`}
                >
                  {isCooked ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Logged
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> I'll Cook This
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Nutrition Gauge — circular SVG with carbs/fat/protein bars ───────────

const NutritionGauge: React.FC<{ macros: { calories: number; carbsG: number; fatG: number; proteinG: number } }> = ({ macros }) => {
  const totalG = macros.carbsG + macros.fatG + macros.proteinG;
  const carbsPct = Math.round((macros.carbsG / totalG) * 100);
  const fatPct = Math.round((macros.fatG / totalG) * 100);
  const proteinPct = 100 - carbsPct - fatPct;

  const size = 90;
  const cx = size / 2;
  const cy = size / 2;
  const r = 36;
  const circ = 2 * Math.PI * r;

  const carbsLen   = (carbsPct / 100)   * circ;
  const fatLen     = (fatPct / 100)     * circ;
  const proteinLen = (proteinPct / 100) * circ;

  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label="Macro nutrient breakdown">
        {/* Background ring */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#EDE7D9" strokeWidth={10} />
        {/* Carbs (gold) */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="#C9963A"
          strokeWidth={10}
          strokeDasharray={`${carbsLen} ${circ - carbsLen}`}
          strokeDashoffset={0}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {/* Fat (forest) */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="#3D7A52"
          strokeWidth={10}
          strokeDasharray={`${fatLen} ${circ - fatLen}`}
          strokeDashoffset={-carbsLen}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {/* Protein (forest) */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="#3D7A52"
          strokeWidth={10}
          strokeDasharray={`${proteinLen} ${circ - proteinLen}`}
          strokeDashoffset={-(carbsLen + fatLen)}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        <text x={cx} y={cy - 2} textAnchor="middle" fontSize="16" fontWeight="bold" fill="#1A1A1A">
          {macros.calories}
        </text>
        <text x={cx} y={cy + 13} textAnchor="middle" fontSize="9" fill="#7A7A7A">
          kcal
        </text>
      </svg>
      <div className="flex-1 space-y-1.5 text-[12px]">
        <MacroBar label="Carbs"   pct={carbsPct}   color="#C9963A" grams={macros.carbsG} />
        <MacroBar label="Fat"     pct={fatPct}     color="#3D7A52" grams={macros.fatG} />
        <MacroBar label="Protein" pct={proteinPct} color="#3D7A52" grams={macros.proteinG} />
      </div>
    </div>
  );
};

const MacroBar: React.FC<{ label: string; pct: number; color: string; grams: number }> = ({ label, pct, color, grams }) => (
  <div>
    <div className="flex justify-between mb-0.5">
      <span className="text-[#2D5A3D] font-semibold">{label}</span>
      <span className="text-[#7A9A82]">{pct}% · {grams}g</span>
    </div>
    <div className="h-1.5 bg-[#EDE7D9] rounded-full overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  </div>
);

const NutritionDetail: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg p-2">
    <p className="text-[12px] text-[#7A9A82] uppercase tracking-wider">{label}</p>
    <p className="font-bold text-[15px]" style={{ color }}>{value}</p>
  </div>
);

const TagPill: React.FC<{ icon: string; label: string; color: 'sky' | 'violet' | 'emerald' | 'amber' | 'rose' }> = ({ icon, label, color }) => {
  const colors = {
    sky:     'bg-[#FDF3DC] text-[#2D5A3D] border-[#FDF3DC]',
    violet:  'bg-[#FDF3DC] text-[#1A3D28] border-[#E8F2EB]',
    emerald: 'bg-[#E8F2EB] text-[#1A3D28] border-[#E8F2EB]',
    amber:   'bg-[#FDF3DC] text-[#C9963A] border-[#FDF3DC]',
    rose:    'bg-red-50 text-red-800 border-red-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 text-[12px] font-bold px-2 py-1 rounded-full border ${colors[color]}`}>
      <span aria-hidden>{icon}</span>
      {label}
    </span>
  );
};

// Slot-based gradient backdrop
function getSlotGradient(slot: string): string {
  switch (slot) {
    case 'breakfast': return '#FDF3DC, #FDF3DC, #FDF3DC';
    case 'lunch':     return '#E8F2EB, #E8F2EB, #E8F2EB';
    case 'dinner':    return '#E8F2EB, #E8F2EB, #E8F2EB';
    case 'snack':     return '#FDF3DC, #FDF3DC';
    case 'juice':     return '#E8F2EB, #E8F2EB';
    default:          return '#F7F3EC, #EDE7D9';
  }
}

// Convert ingredient ID to human-readable label
function humanIngredient(id: string): string {
  return id
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .replace(/Homemade/g, '(homemade)')
    .replace(/Limited/g, '(limited)');
}

export default RecipeDetailModal;
