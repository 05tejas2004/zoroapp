import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, Heart, ChefHat, Clock, GlassWater } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { RECIPE_LIBRARY, type LibraryRecipe } from '../data/recipeLibrary';
import { ALL_RECIPE_CATEGORIES, type Recipe as JuiceRecipe } from '../data/recipes';
import { getCuisine } from '../data/cuisines';
import RecipeDetailModal from './RecipeDetailModal';

// ─────────────────────────────────────────────────────────────────────────────
// FavoritesScreen — Patient's bookmarked recipes (Meals + Juices in ONE place).
//
// Per Dr. Srinivas (2026-05-13): bookmarks were split across 2 keys —
//   - `zoro:diet:favoriteRecipes` (meals saved from RecipeDetailModal)
//   - `zoro:juices:favorites`    (juices saved from Recipes screen modal)
// User saw the heart icon, tapped it, but Favorites screen only showed
// one set. NOW: both surface here, tabbed (Meals · Juices · All).
// ─────────────────────────────────────────────────────────────────────────────

const MEALS_KEY = 'zoro:diet:favoriteRecipes';
const JUICES_KEY = 'zoro:juices:favorites';

type FavoritesTab = 'all' | 'meals' | 'juices';

interface FavoritesScreenProps {
  navigateTo: (tab: string) => void;
}

function loadIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveJuiceIds(ids: string[]): void {
  try {
    localStorage.setItem(JUICES_KEY, JSON.stringify(ids));
  } catch {}
}

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _fsLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _fsLang === 'te';
const isKannadaUser = _fsLang === 'kn';

const FavoritesScreen: React.FC<FavoritesScreenProps> = ({ navigateTo }) => {
  const [mealIds, setMealIds] = useState<string[]>(() => loadIds(MEALS_KEY));
  const [juiceIds, setJuiceIds] = useState<string[]>(() => loadIds(JUICES_KEY));
  const [selected, setSelected] = useState<LibraryRecipe | null>(null);
  const [activeTab, setActiveTab] = useState<FavoritesTab>('all');

  // Refresh bookmarks when modal closes (user might have un-saved inside)
  useEffect(() => {
    if (selected === null) {
      setMealIds(loadIds(MEALS_KEY));
      setJuiceIds(loadIds(JUICES_KEY));
    }
  }, [selected]);

  const mealRecipes = useMemo(() => {
    const lookup = new Map(RECIPE_LIBRARY.map(r => [r.id, r]));
    return mealIds
      .map(id => lookup.get(id))
      .filter((r): r is LibraryRecipe => r !== undefined);
  }, [mealIds]);

  const juiceRecipes = useMemo(() => {
    const lookup = new Map<string, JuiceRecipe>();
    for (const cat of ALL_RECIPE_CATEGORIES) {
      for (const r of cat.recipes) lookup.set(r.id, r);
    }
    return juiceIds
      .map(id => lookup.get(id))
      .filter((r): r is JuiceRecipe => r !== undefined);
  }, [juiceIds]);

  const totalCount = mealRecipes.length + juiceRecipes.length;

  const groupedBySlot = useMemo(() => {
    const groups: Record<'breakfast' | 'lunch' | 'dinner' | 'snack' | 'juice', LibraryRecipe[]> = {
      breakfast: [], lunch: [], dinner: [], snack: [], juice: [],
    };
    for (const r of mealRecipes) groups[r.slot].push(r);
    return groups;
  }, [mealRecipes]);

  const handleUnsaveJuice = (id: string) => {
    const next = juiceIds.filter(x => x !== id);
    saveJuiceIds(next);
    setJuiceIds(next);
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      <button
        onClick={() => navigateTo('features_hub')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Healing-window banner */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#F7F3EC] via-[#FDF3DC] to-[#FDF3DC]">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C9963A]/15 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="h-4 w-4 text-red-700 fill-red-500" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-red-800">
              Favorite Recipes{isHindiUser ? ' · पसंदीदा व्यंजन' : isTeluguUser ? ' · ఇష్టమైన వంటకాలు' : isKannadaUser ? ' · ಮೆಚ್ಚಿನ ಪಾಕವಿಧಿಗಳು' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            Your Saved Recipes
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            {totalCount === 0
              ? 'Tap the heart icon on any recipe to save it here.'
              : `${totalCount} saved · ${mealRecipes.length} meal${mealRecipes.length === 1 ? '' : 's'} · ${juiceRecipes.length} juice${juiceRecipes.length === 1 ? '' : 's'}`
            }
          </p>
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              ప్రతి recipe page లో ❤️ icon నొక్కి save చేయండి
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              ಪ್ರತಿ recipe page ನಲ್ಲಿ ❤️ icon ಒತ್ತಿ save ಮಾಡಿ
            </p>
          )}
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              हर recipe page पर ❤️ icon दबाकर save करें
            </p>
          )}
        </CardContent>
      </Card>

      {/* Tabs — All / Meals / Juices */}
      {totalCount > 0 && (
        <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#EDE7D9] rounded-[20px]" role="tablist" aria-label="Favorites filter">
          {([
            { id: 'all',    label: 'All',    hi: 'सभी',    te: 'అన్నీ',   kn: 'ಎಲ್ಲ',   count: totalCount,         icon: Heart },
            { id: 'meals',  label: 'Meals',  hi: 'भोजन',   te: 'వంటకాలు', kn: 'ಊಟ',     count: mealRecipes.length, icon: ChefHat },
            { id: 'juices', label: 'Juices', hi: 'रस',     te: 'రసాలు',   kn: 'ಜ್ಯೂಸ್',  count: juiceRecipes.length, icon: GlassWater },
          ] as const).map(t => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg transition-all ${
                  active ? 'bg-[#F7F3EC] shadow-sm text-red-700' : 'text-[#2D5A3D] hover:bg-white/60'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-red-600' : ''}`} />
                <span className="text-xs font-bold">{isHindiUser ? t.hi : isTeluguUser ? t.te : isKannadaUser ? t.kn : t.label}</span>
                <span className={`text-[12px] px-1.5 py-0.5 rounded-full ${active ? 'bg-red-100 text-red-700' : 'bg-[#EDE7D9] text-[#2D5A3D]'}`}>
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {totalCount === 0 && (
        <Card className="bg-[#F7F3EC] border-[#EDE7D9] border-dashed">
          <CardContent className="pt-8 pb-8 text-center">
            <Heart className="h-10 w-10 text-[#C8E0CE] mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#2D5A3D]">No favorites yet</p>
            <p className="text-xs text-[#7A9A82] italic mt-1">
              Browse recipes from "Today's Diet" or "Weekly Chart" and tap ❤️ to save here.
            </p>
            <div className="grid grid-cols-2 gap-2 mt-5 max-w-sm mx-auto">
              <button
                onClick={() => navigateTo('todays_diet')}
                className="px-3 py-2 rounded-lg bg-[#2D5A3D] text-white text-sm font-semibold hover:bg-[#1A3D28] active:scale-[0.98] transition-all"
              >
                Today's Diet
              </button>
              <button
                onClick={() => navigateTo('weekly_chart')}
                className="px-3 py-2 rounded-lg border-2 border-[#3D7A52] text-[#2D5A3D] text-sm font-semibold hover:bg-[#E8F2EB] active:scale-[0.98] transition-all"
              >
                Weekly Chart
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Meal favorites — grouped by slot (visible on All + Meals tabs) */}
      {(activeTab === 'all' || activeTab === 'meals') &&
       (['breakfast', 'lunch', 'dinner', 'snack', 'juice'] as const).map(slot => {
        const slotRecipes = groupedBySlot[slot];
        if (slotRecipes.length === 0) return null;
        const slotLabels: Record<typeof slot, { en: string; hi: string; te: string; kn: string; emoji: string }> = {
          breakfast: { en: 'Breakfast',  hi: 'नाश्ता',     te: 'అల్పాహారం',  kn: 'ತಿಂಡಿ',       emoji: '🌅' },
          lunch:     { en: 'Lunch',      hi: 'दोपहर',     te: 'భోజనం',       kn: 'ಊಟ',          emoji: '🍽️' },
          dinner:    { en: 'Dinner',     hi: 'रात्रिभोज',  te: 'రాత్రి భోజనం', kn: 'ರಾತ್ರಿ ಊಟ',  emoji: '🌙' },
          snack:     { en: 'Snack',      hi: 'नाश्ता',     te: 'అల్పాహారం',  kn: 'ತಿಂಡಿ',       emoji: '🥜' },
          juice:     { en: 'Juice',      hi: 'रस',        te: 'రసం',          kn: 'ಜ್ಯೂಸ್',      emoji: '🥤' },
        };
        const label = slotLabels[slot];
        return (
          <div key={slot} className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <span className="text-base" aria-hidden>{label.emoji}</span>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                {label.en}{isHindiUser && label.hi !== label.en ? <> · <span className="font-hindi">{label.hi}</span></> : isTeluguUser && label.te ? <> · <span className="font-telugu">{label.te}</span></> : isKannadaUser && label.kn ? <> · <span className="font-kannada">{label.kn}</span></> : null}
              </p>
              <span className="ml-auto text-[12px] text-[#7A9A82]">{slotRecipes.length} saved</span>
            </div>
            {slotRecipes.map(recipe => {
              const cuisine = getCuisine(recipe.cuisine);
              const totalMin = recipe.prepMinutes + recipe.cookMinutes;
              return (
                <button
                  key={recipe.id}
                  onClick={() => setSelected(recipe)}
                  className="w-full text-left bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-3 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] transition-all"
                >
                  <div className="flex items-start gap-3">
                    <Heart className="h-4 w-4 text-red-600 fill-red-500 mt-1 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-sm font-bold text-[#1A3D28] leading-tight">
                        {recipe.name.en}
                      </p>
                      {isHindiUser && recipe.name.hi !== recipe.name.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-hindi">{recipe.name.hi}</p>
                      )}
                      {isTeluguUser && (recipe.name as any).te && (recipe.name as any).te !== recipe.name.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-telugu">{(recipe.name as any).te}</p>
                      )}
                      {isKannadaUser && (recipe.name as any).kn && (recipe.name as any).kn !== recipe.name.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-kannada">{(recipe.name as any).kn}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[12px]">
                        <span className="flex items-center gap-1 text-[#2D5A3D]">
                          <Clock className="h-2.5 w-2.5" /> {totalMin} min
                        </span>
                        <span className="text-[#7A9A82]">·</span>
                        <span className="flex items-center gap-1 text-[#2D5A3D]">
                          <ChefHat className="h-2.5 w-2.5" /> {(() => {
                            const stored = (typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : 'en') as 'en' | 'hi' | 'te' | 'kn';
                            const lang: 'en' | 'hi' | 'te' | 'kn' = (stored === 'hi' || stored === 'te' || stored === 'kn') ? stored : 'en';
                            return cuisine?.name[lang] ?? recipe.cuisine;
                          })()}
                        </span>
                        <span className="text-[#7A9A82]">·</span>
                        <span className="font-bold text-[#2D5A3D]">
                          {recipe.glycemic_index === 'low' ? 'Low GI' : recipe.glycemic_index === 'medium' ? 'Med GI' : 'High GI'}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        );
      })}

      {/* Juice favorites — separate from RECIPE_LIBRARY meals (visible on All + Juices tabs) */}
      {(activeTab === 'all' || activeTab === 'juices') && juiceRecipes.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <span className="text-base" aria-hidden>🥤</span>
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
              Juices & Tonics{isHindiUser ? ' · रस और टॉनिक' : isTeluguUser ? ' · రసాలు & టానిక్స్' : isKannadaUser ? ' · ರಸಗಳು & ಟಾನಿಕ್‌ಗಳು' : ''}
            </p>
            <span className="ml-auto text-[12px] text-[#7A9A82]">{juiceRecipes.length} saved</span>
          </div>
          {juiceRecipes.map(juice => (
            <div
              key={juice.id}
              className="w-full text-left bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-3 hover:shadow-md transition-all relative group"
            >
              <button
                onClick={() => navigateTo('recipes')}
                className="absolute inset-0 w-full h-full z-[1]"
                aria-label={`Open ${juice.name.en} in Recipes library`}
              />
              <div className="flex items-start gap-3 relative z-[2] pointer-events-none">
                <Heart className="h-4 w-4 text-red-600 fill-red-500 mt-1 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-bold text-[#1A3D28] leading-tight">
                    {juice.name.en}
                  </p>
                  <p className="text-[12px] text-[#7A9A82] italic">{juice.name.hi}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-[12px]">
                    <span className="flex items-center gap-1 text-[#2D5A3D]">
                      <Clock className="h-2.5 w-2.5" /> {juice.prepTime}
                    </span>
                    <span className="text-[#7A9A82]">·</span>
                    <span className="text-[#2D5A3D]">{juice.calories} kcal</span>
                    {juice.bestFor && juice.bestFor.length > 0 && (
                      <>
                        <span className="text-[#7A9A82]">·</span>
                        <span className="font-semibold text-[#2D5A3D] capitalize">
                          {juice.bestFor[0].replace(/_/g, ' ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleUnsaveJuice(juice.id); }}
                aria-label={`Remove ${juice.name.en} from favorites`}
                className="absolute top-2 right-2 z-[3] h-7 w-7 rounded-full bg-[#F7F3EC] shadow-sm border border-red-200 flex items-center justify-center text-red-600 hover:bg-red-50 active:scale-95 transition-all opacity-0 group-hover:opacity-100"
              >
                <Heart className="h-3.5 w-3.5 fill-red-500" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <RecipeDetailModal
          recipe={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};

export default FavoritesScreen;

