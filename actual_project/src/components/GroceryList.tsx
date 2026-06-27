import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ShoppingBasket, Printer, CheckSquare, Square, AlertTriangle, RefreshCw } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { RECIPE_LIBRARY, type LibraryRecipe, type RecipeIngredient } from '../data/recipeLibrary';
import { loadWeeklyChart, weeklyChartIsStale, type DayKey } from '../utils/dietPlanStorage';

// ─────────────────────────────────────────────────────────────────────────────
// GroceryList — Auto-derived 7-day shopping list from the patient's weekly chart.
//
// Aggregates ingredients across all 21 meals (Mon-Sun × breakfast/lunch/dinner),
// groups by category, and provides:
//   - Tick-off as you shop (localStorage-persisted)
//   - Print-friendly view
//   - Regenerate from current weekly chart
//
// Family-cook friendly — gives one shopping list per week.
// ─────────────────────────────────────────────────────────────────────────────

interface GroceryListProps {
  navigateTo: (tab: string) => void;
}

const GROCERY_TICKED_KEY = 'zoro:diet:groceryTicked';

// Categorize ingredients for shopping convenience
function categorize(ingId: string): 'leafy' | 'vegetable' | 'protein' | 'nuts_seeds' | 'millets' | 'spices' | 'fats' | 'other' {
  // Leafy greens
  if (/palak|methi|sarson|bathua|chaulai|drumstick_leaves|dill|curry_leaves|mint|coriander|radish_leaves|spring_onion_greens|kale|arugula|lettuce|cabbage|red_cabbage|bok_choy|swiss_chard|basil_fresh|parsley|microgreens/.test(ingId)) return 'leafy';

  // Proteins
  if (/paneer|dahi|curd|probiotic_milk|buttermilk|eggs|cheese|chicken|fish|mutton|prawns|crab/.test(ingId)) return 'protein';

  // Nuts & seeds
  if (/almond|walnut|pistachio|cashew|hazelnut|pecan|brazil_nut|macadamia|pine_nut|flax|chia|pumpkin_seed|sunflower_seed|sesame|hemp|poppy|fenugreek_seed/.test(ingId)) return 'nuts_seeds';

  // Millets
  if (/millet|jowar|sorghum|bajra|finger_millet/.test(ingId)) return 'millets';

  // Spices
  if (/cumin|coriander_seed|mustard_seed|fennel_seed|nigella|asafoetida|turmeric|black_pepper|cardamom|cinnamon|cloves|star_anise|bay_leaf|kasuri_methi|red_chili|green_chili|long_pepper|amchur|kalonji|ajwain|rock_salt|sea_salt|saffron|rose_petals|oregano|rosemary|thyme|sumac|zaatar|paprika|panch_phoron|goda_masala|garam_masala/.test(ingId)) return 'spices';

  // Fats
  if (/ghee|coconut_oil|mustard_oil|sesame_oil|groundnut_oil|olive_oil|butter|a2_cow/.test(ingId)) return 'fats';

  // Vegetables (default for veggies)
  if (/cauliflower|broccoli|brussels_sprouts|lauki|tinda|parwal|karela|tori|bhindi|capsicum|tomato|brinjal|mushroom|cucumber|snake_gourd|ash_gourd|pumpkin|zucchini|green_beans|french_beans|cluster_beans|flat_beans|asparagus|artichoke|olives|celery|fennel_bulb|leek|kohlrabi|carrot|radish|onion|garlic|ginger/.test(ingId)) return 'vegetable';

  return 'other';
}

const CATEGORY_META: Record<ReturnType<typeof categorize>, { en: string; hi: string; te: string; kn: string; emoji: string; tint: string }> = {
  leafy:      { en: 'Leafy Greens',     hi: 'हरी पत्तेदार', te: 'ఆకు కూరలు',      kn: 'ಎಲೆ ತರಕಾರಿ',     emoji: '🥬', tint: 'tint-emerald' },
  vegetable:  { en: 'Vegetables',       hi: 'सब्जियाँ',     te: 'కూరగాయలు',        kn: 'ತರಕಾರಿಗಳು',      emoji: '🥦', tint: 'tint-mint'    },
  protein:    { en: 'Protein',          hi: 'प्रोटीन',      te: 'ప్రొటీన్',         kn: 'ಪ್ರೋಟೀನ್',        emoji: '🥛', tint: 'tint-sky'     },
  nuts_seeds: { en: 'Nuts & Seeds',     hi: 'मेवे और बीज',  te: 'గింజలు & విత్తనాలు', kn: 'ಬೀಜಗಳು & ನಟ್ಸ್', emoji: '🌰', tint: 'tint-amber'   },
  millets:    { en: 'Millets',          hi: 'मिलेट',       te: 'మిల్లెట్లు',       kn: 'ರಾಗಿ ಧಾನ್ಯಗಳು',   emoji: '🌾', tint: 'tint-amber'   },
  spices:     { en: 'Spices',           hi: 'मसाले',        te: 'మసాలాలు',          kn: 'ಮಸಾಲೆಗಳು',       emoji: '🌶️', tint: 'tint-rose'    },
  fats:       { en: 'Fats & Oils',      hi: 'तेल और घी',    te: 'నూనెలు & నెయ్యి',  kn: 'ಎಣ್ಣೆ & ತುಪ್ಪ',   emoji: '🫒', tint: 'tint-amber'   },
  other:      { en: 'Other',            hi: 'अन्य',         te: 'ఇతరాలు',           kn: 'ಇತರೆ',           emoji: '🧂', tint: 'tint-sepia'   },
};

function humanIngredient(id: string): string {
  return id
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .replace(/Homemade/g, '(homemade)')
    .replace(/Limited/g, '(limited)');
}

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _glLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _glLang === 'te';
const isKannadaUser = _glLang === 'kn';

const GroceryList: React.FC<GroceryListProps> = ({ navigateTo }) => {
  const [tickedIds, setTickedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(GROCERY_TICKED_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(GROCERY_TICKED_KEY, JSON.stringify(Array.from(tickedIds)));
    } catch {}
  }, [tickedIds]);

  const handleToggle = (ingId: string) => {
    setTickedIds(prev => {
      const next = new Set(prev);
      if (next.has(ingId)) next.delete(ingId);
      else next.add(ingId);
      return next;
    });
  };

  const handleClearAll = () => setTickedIds(new Set());
  const handlePrint = () => {
    if (typeof window !== 'undefined') window.print();
  };

  // Build the grocery list from the persisted weekly chart
  const { ingredients, hasChart, totalMeals, daysCovered } = useMemo(() => {
    const persisted = loadWeeklyChart();
    if (!persisted || weeklyChartIsStale(persisted)) {
      return { ingredients: new Map(), hasChart: false, totalMeals: 0, daysCovered: 0 };
    }
    const lookup = new Map(RECIPE_LIBRARY.map(r => [r.id, r]));
    const allIngredients = new Map<string, { occurrences: number; sampleAmount: string; sampleAmountHi: string }>();
    let mealCount = 0;
    let dayCount = 0;
    const days: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (const day of days) {
      const dayPlan = persisted.plan[day];
      if (!dayPlan) continue;
      let hadMeal = false;
      for (const slot of ['breakfastId', 'lunchId', 'dinnerId'] as const) {
        const id = dayPlan[slot];
        if (!id) continue;
        const recipe = lookup.get(id);
        if (!recipe) continue;
        mealCount++;
        hadMeal = true;
        for (const ing of recipe.ingredients as RecipeIngredient[]) {
          const existing = allIngredients.get(ing.id);
          if (existing) {
            existing.occurrences++;
          } else {
            allIngredients.set(ing.id, {
              occurrences: 1,
              sampleAmount: ing.amount.en,
              sampleAmountHi: ing.amount.hi,
            });
          }
        }
      }
      if (hadMeal) dayCount++;
    }
    return { ingredients: allIngredients, hasChart: true, totalMeals: mealCount, daysCovered: dayCount };
  }, []);

  // Group by category
  const grouped = useMemo(() => {
    const groups: Record<ReturnType<typeof categorize>, { id: string; meta: { occurrences: number; sampleAmount: string; sampleAmountHi: string } }[]> = {
      leafy: [], vegetable: [], protein: [], nuts_seeds: [], millets: [], spices: [], fats: [], other: [],
    };
    for (const [id, meta] of ingredients.entries()) {
      groups[categorize(id)].push({ id, meta });
    }
    // Sort within each group alphabetically
    for (const g of Object.keys(groups) as Array<keyof typeof groups>) {
      groups[g].sort((a, b) => humanIngredient(a.id).localeCompare(humanIngredient(b.id)));
    }
    return groups;
  }, [ingredients]);

  const totalItems = ingredients.size;
  const tickedCount = Array.from(ingredients.keys()).filter(id => tickedIds.has(id)).length;
  const progressPct = totalItems > 0 ? Math.round((tickedCount / totalItems) * 100) : 0;

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      <button
        onClick={() => navigateTo('features_hub')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28] print:hidden"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Healing-window banner */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC]">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingBasket className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              7-Day Grocery List{isHindiUser ? ' · साप्ताहिक खरीदारी' : isTeluguUser ? ' · వారపు కిరాణా జాబితా' : isKannadaUser ? ' · ವಾರದ ದಿನಸಿ ಪಟ್ಟಿ' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#2D5A3D] bg-clip-text text-transparent">
            Your Shopping List
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Auto-derived from your Weekly Chart · {totalItems} unique ingredients · {totalMeals} meals · {daysCovered} days
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              Weekly Chart से auto-derived · एक हफ़्ते की पूरी shopping एक जगह
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              Weekly Chart నుండి auto-derived · వారం పూర్తి shopping ఒక చోట
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              Weekly Chart ನಿಂದ auto-derived · ವಾರದ ಪೂರ್ಣ shopping ಒಂದೆಡೆ
            </p>
          )}
        </CardContent>
      </Card>

      {/* No chart state */}
      {!hasChart && (
        <Card className="bg-[#FDF3DC]/60 border-[#EDE7D9] border-dashed">
          <CardContent className="pt-8 pb-8 text-center">
            <AlertTriangle className="h-10 w-10 text-[#C9963A] mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#C9963A]">No weekly chart found</p>
            <p className="text-xs text-[#C9963A] italic mt-1">
              Generate a Weekly Chart first, then return here for your shopping list.
            </p>
            <button
              onClick={() => navigateTo('weekly_chart')}
              className="mt-5 px-4 py-2 rounded-lg bg-[#2D5A3D] text-white text-sm font-semibold hover:bg-[#1A3D28] active:scale-[0.98] transition-all"
            >
              Generate Weekly Chart →
            </button>
          </CardContent>
        </Card>
      )}

      {/* Progress + Actions */}
      {hasChart && totalItems > 0 && (
        <>
          <Card className="border-[#EDE7D9]">
            <CardContent className="pt-3 pb-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-[#2D5A3D]">
                  Progress · {tickedCount} of {totalItems} items
                </p>
                <p className="text-xs font-bold text-[#2D5A3D]">{progressPct}%</p>
              </div>
              <div className="h-1.5 bg-[#EDE7D9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#E8F2EB] to-[#2D5A3D] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-2 print:hidden">
            <button
              onClick={handleClearAll}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border-2 border-[#D5CCB8] text-[#2D5A3D] font-semibold text-sm hover:bg-[#F7F3EC] active:scale-[0.98] transition-all"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset List
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#1A3D28] hover:bg-[#0F2418] text-white font-semibold text-sm active:scale-[0.98] transition-all"
            >
              <Printer className="h-3.5 w-3.5" />
              Print List
            </button>
          </div>

          {/* Grouped items */}
          {(Object.keys(grouped) as Array<keyof typeof grouped>).map(catKey => {
            const items = grouped[catKey];
            if (items.length === 0) return null;
            const meta = CATEGORY_META[catKey];
            return (
              <Card key={catKey} className={`${meta.tint} border-[#EDE7D9]`}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base" aria-hidden>{meta.emoji}</span>
                      <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                        {meta.en}{isHindiUser && meta.hi !== meta.en ? <> · <span className="font-hindi">{meta.hi}</span></> : isTeluguUser && meta.te ? <> · <span className="font-telugu">{meta.te}</span></> : isKannadaUser && meta.kn ? <> · <span className="font-kannada">{meta.kn}</span></> : null}
                      </p>
                    </div>
                    <span className="text-[12px] text-[#7A9A82]">{items.length} items</span>
                  </div>
                  <ul className="space-y-1.5">
                    {items.map(({ id, meta: itemMeta }) => {
                      const isTicked = tickedIds.has(id);
                      return (
                        <li key={id}>
                          <button
                            onClick={() => handleToggle(id)}
                            className={`w-full flex items-start gap-2.5 text-left p-2 rounded-lg hover:bg-white/40 transition-colors ${isTicked ? 'opacity-50' : ''}`}
                          >
                            {isTicked ? (
                              <CheckSquare className="h-4 w-4 text-[#2D5A3D] mt-0.5 shrink-0" />
                            ) : (
                              <Square className="h-4 w-4 text-[#7A9A82] mt-0.5 shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className={`text-[13px] font-semibold ${isTicked ? 'line-through text-[#7A9A82]' : 'text-[#1A3D28]'}`}>
                                {humanIngredient(id)}
                                {itemMeta.occurrences > 1 && (
                                  <span className="ml-2 text-[12px] font-normal text-[#7A9A82]">
                                    × {itemMeta.occurrences} meals
                                  </span>
                                )}
                              </p>
                              <p className="text-[12px] text-[#7A9A82] italic">
                                {itemMeta.sampleAmount}
                                {isHindiUser && itemMeta.sampleAmountHi !== itemMeta.sampleAmount && (
                                  <span className="ml-1 text-[#7A9A82] font-hindi">· {itemMeta.sampleAmountHi}</span>
                                )}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            );
          })}

          {/* Footer */}
          <Card className="bg-[#F7F3EC] border-[#EDE7D9]">
            <CardContent className="pt-3 pb-3">
              <p className="text-[12px] text-[#2D5A3D] italic text-center">
                💡 Buy fresh from mandi this week — millets, fats, and spices can be stocked monthly.
              </p>
              {isTeluguUser && (
                <p className="text-[12px] text-[#7A9A82] italic text-center mt-1 font-telugu">
                  ఈ వారం mandi నుండి తాజాగా కొనండి. Millets, నూనెలు, మసాలాలు నెల స్టాక్ చేయవచ్చు.
                </p>
              )}
              {isKannadaUser && (
                <p className="text-[12px] text-[#7A9A82] italic text-center mt-1 font-kannada">
                  ಈ ವಾರ mandi ನಿಂದ ತಾಜಾ ಕೊಳ್ಳಿ. Millets, ಎಣ್ಣೆ, ಮಸಾಲೆ ತಿಂಗಳ stock ಮಾಡಬಹುದು.
                </p>
              )}
              {isHindiUser && (
                <p className="text-[12px] text-[#7A9A82] italic text-center mt-1 font-hindi">
                  इस हफ़्ते mandi से ताज़ा खरीदें. Millets, तेल और मसाले महीने भर के लिए stock कर लें.
                </p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default GroceryList;

