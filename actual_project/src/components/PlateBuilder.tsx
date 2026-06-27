import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, RotateCcw, Beaker, Star, ChevronRight, X, Search } from 'lucide-react';
import { useAppContext } from './AppContext';
import { FOOD_COMPONENTS_LIBRARY } from '../data/foodComponentsLibrary';
import { STARTER_FOODS } from '../data/starterFoods';
import { VIT_C_FRUITS_LIBRARY } from '../data/vitCFruitsLibrary';
import type { LibraryRecipe, ComponentType } from '../data/recipeLibrary';
import { buildPatientProfile } from '../services/patientProfileBootstrap';
import { filterRecipesForComponent } from '../services/recipeFilter';
import { sumPlateMacros, type MacroBreakdown } from '../services/plateMacroEstimator';
import {
  loadTodaysPlate,
  updatePlateSlot,
  resetTodaysPlate,
  plateCompletion,
  type TodaysPlate,
  type PlateSlots,
} from '../utils/todaysPlateStorage';
import type { ActiveTab } from '../App';

// ─────────────────────────────────────────────────────────────────────────────
// PlateBuilder — Patient assembles 30-30-30-10 thali from filtered library.
//
// Sir's directive (2026-05-16): Blueprint + Recipe Library separation. Patient
// browses, picks one recipe per component, app saves the thali for the day.
// Visual 30-30-30-10 plate diagram updates live as picks fill slots.
//
// LUNCH plate: Salad (30%) + Cooked Veg (30%) + Grain (30% non-diabetic) + Protein (centerpiece)
// DINNER plate: Vit C Fruits (30%, replaces grain) + Salad (30%) + Cooked Veg (30%) + Protein
// ─────────────────────────────────────────────────────────────────────────────

interface PlateBuilderProps {
  navigateTo: (tab: ActiveTab) => void;
}

const PlateBuilder: React.FC<PlateBuilderProps> = ({ navigateTo }) => {
  const { userData, healthData } = useAppContext();
  const profile = useMemo(() => buildPatientProfile(userData, healthData, []), [userData, healthData]);
  const isDiabeticSevere = profile.conditions.diabetic === 'severe';
  const lunchNeedsGrain = !isDiabeticSevere; // severe diabetic = zero grain

  const [plate, setPlate] = useState<TodaysPlate>(() => loadTodaysPlate());
  const [activeMeal, setActiveMeal] = useState<'lunch' | 'dinner'>('lunch');
  const [pickerSlot, setPickerSlot] = useState<{ slot: keyof PlateSlots; component: ComponentType; label: string } | null>(null);

  const allFoods = useMemo(() => [...FOOD_COMPONENTS_LIBRARY, ...STARTER_FOODS, ...VIT_C_FRUITS_LIBRARY], []);

  const findRecipe = (id?: string) => id ? allFoods.find(r => r.id === id) : undefined;

  // Live macro computation for active meal
  const activeMealRecipes = useMemo(() => {
    const slots = plate[activeMeal];
    return [
      findRecipe(slots.saladId),
      findRecipe(slots.cookedVegId),
      findRecipe(slots.proteinId),
      findRecipe(slots.grainId),
      findRecipe(slots.vitCFruitId),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plate, activeMeal, allFoods]);

  const macros: MacroBreakdown = useMemo(
    () => sumPlateMacros(activeMealRecipes, { addCookingFat: activeMealRecipes.some(r => !!r) }),
    [activeMealRecipes],
  );

  const handlePick = (slot: keyof PlateSlots, recipeId: string) => {
    const next = updatePlateSlot(activeMeal, slot, recipeId);
    setPlate(next);
    setPickerSlot(null);
  };

  const handleClear = (slot: keyof PlateSlots) => {
    const next = updatePlateSlot(activeMeal, slot, undefined);
    setPlate(next);
  };

  const handleReset = () => {
    if (confirm('Reset today\'s plate? This will clear lunch + dinner picks.')) {
      setPlate(resetTodaysPlate());
    }
  };

  const completion = plateCompletion(plate, { lunchNeedsGrain });
  const currentMealPlate = plate[activeMeal];

  return (
    <div className="mx-auto max-w-4xl pb-6">
      {/* Header */}
      <div className="flex items-center gap-3 px-1 pt-2 pb-3">
        <button
          onClick={() => navigateTo('home')}
          className="h-10 w-10 grid place-items-center rounded-full bg-[#F7F3EC] border border-[#EDE7D9]"
        >
          <ArrowLeft className="h-5 w-5 text-[#2D5A3D]" />
        </button>
        <div className="flex-1">
          <h1 className="font-display text-xl font-bold leading-tight" style={{ color: '#1A1A1A' }}>
            🍽️ Today's Plate Builder
          </h1>
          <p className="text-[12px] text-[#7A9A82] mt-0.5">30-30-30-10 thali · auto-filtered for you</p>
        </div>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A9A82] hover:text-[#2D5A3D]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {/* Profile chip */}
      <div className="mx-1 mb-3 px-3 py-2 rounded-lg flex items-center gap-2 text-[12px]" style={{ background: '#E8F2EB', border: '1px solid #EDE7D9', color: '#1A3D28' }}>
        <Beaker className="h-3.5 w-3.5 shrink-0" />
        <span><b>Profile:</b> {profile.diet} · Phase {profile.phase} Day {profile.phaseDay} · Diabetic {profile.conditions.diabetic}{isDiabeticSevere && ' (zero-grain rule)'}</span>
      </div>

      {/* Lunch / Dinner toggle */}
      <div className="mx-1 mb-3 grid grid-cols-2 gap-2">
        <MealToggle
          active={activeMeal === 'lunch'}
          onClick={() => setActiveMeal('lunch')}
          emoji="🥗"
          label="Lunch"
          sub="1:00 PM · 30-30-30-10"
          pct={completion.lunchPct}
          accent="#2D5A3D"
        />
        <MealToggle
          active={activeMeal === 'dinner'}
          onClick={() => setActiveMeal('dinner')}
          emoji="🍽️"
          label="Dinner"
          sub="7:00 PM · zero-carb"
          pct={completion.dinnerPct}
          accent="#C9963A"
        />
      </div>

      {/* Plate visual + slots */}
      <div className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] shadow-sm overflow-hidden">
        {/* Visual plate */}
        <div className="p-4 flex flex-col sm:flex-row items-center gap-4" style={{ background: activeMeal === 'lunch' ? '#E8F2EB' : '#FDF3DC' }}>
          <PlateCircle meal={activeMeal} plate={currentMealPlate} />
          <div className="flex-1 text-center sm:text-left">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: activeMeal === 'lunch' ? '#2D5A3D' : '#C9963A' }}>
              {activeMeal === 'lunch' ? '🥗 LUNCH PLATE' : '🍽️ DINNER PLATE'}
            </p>
            <p className="font-display text-lg font-bold mt-1" style={{ color: '#1A1A1A' }}>
              {activeMeal === 'lunch' ? '30-30-30-10' : 'Zero-Carb + Vit C Fruits'}
            </p>
            <p className="text-xs text-[#2D5A3D] mt-1">
              {activeMeal === 'lunch'
                ? (isDiabeticSevere ? 'Salad + Veg + Protein (no grain — diabetic)' : 'Salad + Veg + Grain + Protein + Fat')
                : 'Salad + Veg + Protein + Vit C fruit + Fat'}
            </p>
            <div className="mt-2 inline-flex items-center gap-2">
              <span className="text-xs font-bold" style={{ color: '#1A1A1A' }}>{completion.overallPct}% complete</span>
              <div className="h-1.5 w-20 rounded-full bg-white/70 overflow-hidden">
                <div className="h-full transition-all" style={{ width: `${completion.overallPct}%`, background: activeMeal === 'lunch' ? '#2D5A3D' : '#C9963A' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Slot pickers */}
        <div className="p-4 space-y-2">
          <SlotRow
            label="Salad (30%)"
            emoji="🥗"
            color="#3D7A52"
            recipe={findRecipe(currentMealPlate.saladId)}
            onPick={() => setPickerSlot({ slot: 'saladId', component: 'salad', label: 'Pick a Salad' })}
            onClear={() => handleClear('saladId')}
          />
          <SlotRow
            label="Cooked Vegetables (30%)"
            emoji="🥦"
            color="#3D7A52"
            recipe={findRecipe(currentMealPlate.cookedVegId)}
            onPick={() => setPickerSlot({ slot: 'cookedVegId', component: 'cooked_veg', label: 'Pick Cooked Vegetables' })}
            onClear={() => handleClear('cookedVegId')}
          />
          <SlotRow
            label="Protein (centerpiece)"
            emoji="🍳"
            color="#C9963A"
            recipe={findRecipe(currentMealPlate.proteinId)}
            onPick={() => setPickerSlot({ slot: 'proteinId', component: 'protein', label: 'Pick a Protein' })}
            onClear={() => handleClear('proteinId')}
          />
          {activeMeal === 'lunch' && lunchNeedsGrain && (
            <SlotRow
              label="Low-GI Grain (30%)"
              emoji="🌾"
              color="#C9963A"
              recipe={findRecipe(currentMealPlate.grainId)}
              onPick={() => setPickerSlot({ slot: 'grainId', component: 'grain', label: 'Pick a Grain (non-diabetic only)' })}
              onClear={() => handleClear('grainId')}
            />
          )}
          {activeMeal === 'lunch' && isDiabeticSevere && (
            <div className="rounded-lg p-2 text-[12px]" style={{ background: '#FDF3DC', color: '#7A5A20' }}>
              ⚠ <b>Severe diabetic rule:</b> ZERO grain at lunch. Replace with extra leafy + protein.
            </div>
          )}
          {activeMeal === 'dinner' && (
            <SlotRow
              label="Vitamin C Fruit (30%, replaces grain)"
              emoji="🍎"
              color="#C9963A"
              recipe={findRecipe(currentMealPlate.vitCFruitId)}
              onPick={() => setPickerSlot({ slot: 'vitCFruitId', component: 'vit_c_fruit', label: 'Pick a Vit C Fruit' })}
              onClear={() => handleClear('vitCFruitId')}
            />
          )}
        </div>
      </div>

      {/* Nutrition Totals card */}
      <NutritionTotals macros={macros} meal={activeMeal} isDiabetic={profile.conditions.diabetic !== 'none'} />

      {/* Auto-save indicator */}
      <p className="text-center text-[12px] text-[#7A9A82] italic mt-3">
        <Check className="inline h-3 w-3 mr-1" />
        Auto-saved · resets each morning · book-aligned 30-30-30-10
      </p>

      {/* Picker modal */}
      {pickerSlot && (
        <RecipePickerModal
          title={pickerSlot.label}
          component={pickerSlot.component}
          library={allFoods}
          profile={profile}
          onPick={(id) => handlePick(pickerSlot.slot, id)}
          onClose={() => setPickerSlot(null)}
        />
      )}
    </div>
  );
};

// ─── MealToggle ──────────────────────────────────────────────────────────────

const MealToggle: React.FC<{
  active: boolean; onClick: () => void;
  emoji: string; label: string; sub: string; pct: number; accent: string;
}> = ({ active, onClick, emoji, label, sub, pct, accent }) => (
  <button
    onClick={onClick}
    className="text-left p-3 rounded-[20px] border transition-all active:scale-[0.99]"
    style={{
      background: active ? accent : '#fff',
      color: active ? '#fff' : '#1A1A1A',
      borderColor: active ? accent : '#EDE7D9',
      borderWidth: active ? 2 : 1,
    }}
  >
    <div className="flex items-center gap-2 mb-1">
      <span className="text-base">{emoji}</span>
      <span className="font-bold text-sm">{label}</span>
      <span className="ml-auto text-[12px] font-bold" style={{ opacity: active ? 0.9 : 0.6 }}>{pct}%</span>
    </div>
    <p className="text-[12px]" style={{ opacity: active ? 0.85 : 0.6 }}>{sub}</p>
  </button>
);

// ─── PlateCircle (SVG plate visual) ──────────────────────────────────────────

const PlateCircle: React.FC<{ meal: 'lunch' | 'dinner'; plate: PlateSlots }> = ({ meal, plate }) => {
  // 4-slice plate visual. Colors per component.
  const slices = meal === 'lunch'
    ? [
        { id: 'salad',  color: plate.saladId       ? '#3D7A52' : '#EDE7D9', label: '🥗' },
        { id: 'veg',    color: plate.cookedVegId   ? '#3D7A52' : '#EDE7D9', label: '🥦' },
        { id: 'grain',  color: plate.grainId       ? '#C9963A' : '#F7F3EC', label: '🌾' },
        { id: 'fat',    color: '#A87A2E', label: '🧈' }, // always present
      ]
    : [
        { id: 'fruit',  color: plate.vitCFruitId   ? '#C9963A' : '#EDE7D9', label: '🍎' },
        { id: 'salad',  color: plate.saladId       ? '#3D7A52' : '#EDE7D9', label: '🥗' },
        { id: 'veg',    color: plate.cookedVegId   ? '#3D7A52' : '#EDE7D9', label: '🥦' },
        { id: 'fat',    color: '#A87A2E', label: '🧈' },
      ];
  // 3 slices of 30% each + 1 slice of 10%
  const pct = [0.3, 0.3, 0.3, 0.1];
  let cum = 0;
  const gradStops = slices.map((s, i) => {
    const start = cum;
    cum += pct[i];
    return `${s.color} ${(start * 100).toFixed(2)}% ${(cum * 100).toFixed(2)}%`;
  }).join(', ');

  const proteinFilled = plate.proteinId;
  return (
    <div className="relative" style={{ width: 130, height: 130 }}>
      <div
        className="absolute inset-0 rounded-full border-2"
        style={{
          background: `conic-gradient(${gradStops})`,
          borderColor: '#1A1A1A',
        }}
      />
      {/* Protein center */}
      <div
        className="absolute rounded-full flex items-center justify-center text-lg font-bold border-2 border-white"
        style={{
          top: '30%', left: '30%', width: '40%', height: '40%',
          background: proteinFilled ? '#C9963A' : '#fff',
          color: proteinFilled ? '#fff' : '#A8A8A8',
        }}
      >
        {proteinFilled ? '🍳' : '?'}
      </div>
    </div>
  );
};

// ─── SlotRow ────────────────────────────────────────────────────────────────

const SlotRow: React.FC<{
  label: string; emoji: string; color: string;
  recipe?: LibraryRecipe;
  onPick: () => void;
  onClear: () => void;
  comingSoon?: boolean;
}> = ({ label, emoji, color, recipe, onPick, onClear, comingSoon }) => (
  <div className="flex items-center gap-2 p-2.5 rounded-lg border" style={{ borderLeft: `4px solid ${color}`, background: '#fff' }}>
    <span className="text-lg shrink-0" aria-hidden>{emoji}</span>
    <div className="flex-1 min-w-0">
      <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#7A9A82]">{label}</p>
      {recipe ? (
        <p className="text-sm font-bold text-[#1A3D28] truncate flex items-center gap-1.5">
          {recipe.name.en}
          {recipe.sirPick && <Star className="h-3 w-3 fill-[#C9963A] text-[#C9963A]" />}
        </p>
      ) : comingSoon ? (
        <p className="text-xs text-[#7A9A82] italic">Vit C fruit picker coming next</p>
      ) : (
        <p className="text-xs text-[#7A9A82] italic">Tap to pick from library</p>
      )}
    </div>
    {recipe ? (
      <>
        <button onClick={onPick} className="text-[12px] font-bold px-2 py-1 rounded-full" style={{ background: '#E8F2EB', color: '#1A3D28' }}>
          Change
        </button>
        <button onClick={onClear} className="text-[#7A9A82] hover:text-[#2D5A3D] p-1">
          <X className="h-3.5 w-3.5" />
        </button>
      </>
    ) : !comingSoon && (
      <button onClick={onPick} className="inline-flex items-center gap-1 text-[12px] font-bold px-2.5 py-1.5 rounded-full text-white" style={{ background: color }}>
        Pick <ChevronRight className="h-3 w-3" />
      </button>
    )}
  </div>
);

// ─── RecipePickerModal ──────────────────────────────────────────────────────

const RecipePickerModal: React.FC<{
  title: string;
  component: ComponentType;
  library: LibraryRecipe[];
  profile: ReturnType<typeof buildPatientProfile>;
  onPick: (id: string) => void;
  onClose: () => void;
}> = ({ title, component, library, profile, onPick, onClose }) => {
  const [search, setSearch] = useState('');
  const filtered = useMemo(
    () => filterRecipesForComponent(library, profile, component),
    [library, profile, component],
  );
  const searched = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return filtered;
    return filtered.filter(r =>
      r.name.en.toLowerCase().includes(q) ||
      r.name.hi.includes(q) ||
      r.description.en.toLowerCase().includes(q),
    );
  }, [filtered, search]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-[#F7F3EC] w-full max-w-4xl rounded-t-[20px] max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#F7F3EC] border-b border-[#EDE7D9] px-4 py-3 flex items-center gap-2 z-10">
          <h2 className="flex-1 font-display text-base font-bold text-[#1A3D28]">{title}</h2>
          <button onClick={onClose} className="text-[#7A9A82] hover:text-[#2D5A3D] text-sm font-bold px-2">✕</button>
        </div>

        <div className="p-3 sticky top-12 bg-[#F7F3EC] z-10 border-b border-[#F7F3EC]">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7A9A82]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${filtered.length} ${component.replace('_', ' ')} recipes...`}
              className="w-full pl-8 pr-3 py-2 rounded-full text-xs border border-[#EDE7D9] focus:outline-none focus:border-[#2D5A3D]"
            />
          </div>
        </div>

        <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {searched.length === 0 ? (
            <div className="col-span-full py-8 text-center text-sm text-[#7A9A82]">
              No recipes match — try a different search or check your profile filters.
            </div>
          ) : (
            searched.map((r) => (
              <button
                key={r.id}
                onClick={() => onPick(r.id)}
                className="text-left bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3 hover:border-[#D5CCB8] transition-all active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-sm font-bold text-[#1A3D28] leading-tight flex-1">{r.name.en}</p>
                  {r.sirPick && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[12px] font-bold shrink-0" style={{ background: '#FDF3DC', color: '#7A5A20' }}>
                      <Star className="h-2.5 w-2.5 fill-current" /> Sir
                    </span>
                  )}
                </div>
                <p className="text-[12px] font-hindi text-[#7A9A82] mb-1">{r.name.hi}</p>
                <p className="text-[12px] text-[#2D5A3D] line-clamp-2">{r.description.en}</p>
                <p className="text-[12px] text-[#7A9A82] mt-2">
                  {r.prepMinutes + r.cookMinutes} min · {r.cuisine.replace('_', ' ')}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ─── NutritionTotals card ───────────────────────────────────────────────────

const NutritionTotals: React.FC<{ macros: MacroBreakdown; meal: 'lunch' | 'dinner'; isDiabetic: boolean }> = ({ macros, meal, isDiabetic }) => {
  // Per-meal targets (book-derived heuristic)
  const targets = meal === 'lunch'
    ? { kcal: 620, proteinG: 38, carbsG: isDiabetic ? 25 : 45, fatG: 28 }
    : { kcal: 420, proteinG: 32, carbsG: isDiabetic ? 15 : 25, fatG: 22 };

  const empty = macros.kcal === 0;

  return (
    <div className="mx-1 mt-3 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] shadow-sm overflow-hidden">
      <div className="px-3 py-2.5 border-b border-[#EDE7D9] flex items-center gap-2" style={{ background: meal === 'lunch' ? '#E8F2EB' : '#FDF3DC' }}>
        <span className="text-base">📊</span>
        <p className="text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: meal === 'lunch' ? '#2D5A3D' : '#C9963A' }}>
          Nutrition Totals · {meal === 'lunch' ? 'Lunch' : 'Dinner'}
        </p>
        <span className="ml-auto text-[12px] text-[#7A9A82]">Live · auto-computed</span>
      </div>
      {empty ? (
        <p className="px-3 py-4 text-xs text-center text-[#7A9A82] italic">Pick components above — totals will compute automatically.</p>
      ) : (
        <div className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <MacroCell label="🔥 Calories" value={`${macros.kcal}`} unit="kcal" target={targets.kcal} actual={macros.kcal} color="#C9963A" />
          <MacroCell label="🥚 Protein" value={`${macros.proteinG}`} unit="g" target={targets.proteinG} actual={macros.proteinG} color="#3D7A52" />
          <MacroCell label="🌾 Carbs" value={`${macros.carbsG}`} unit="g" target={targets.carbsG} actual={macros.carbsG} color="#2D5A3D" />
          <MacroCell label="🧈 Fat" value={`${macros.fatG}`} unit="g" target={targets.fatG} actual={macros.fatG} color="#A87A2E" />
        </div>
      )}
      {!empty && (
        <div className="px-3 pb-3 text-[12px] text-[#2D5A3D] leading-relaxed">
          {macros.fiberG > 0 && <span>🌿 Fiber: <b>{macros.fiberG}g</b> · </span>}
          <span>Target: <b>{targets.kcal} kcal · {targets.proteinG}g P · {targets.carbsG}g C · {targets.fatG}g F</b>
            {isDiabetic && <span className="ml-1 inline-block px-1.5 py-0.5 rounded-full text-[12px] font-bold" style={{ background: '#FDF3DC', color: '#7A5A20' }}>⚠ Diabetic — carb cap lowered</span>}
          </span>
        </div>
      )}
    </div>
  );
};

const MacroCell: React.FC<{ label: string; value: string; unit: string; target: number; actual: number; color: string }> = ({ label, value, unit, target, actual, color }) => {
  const pct = target > 0 ? Math.min(100, Math.round((actual / target) * 100)) : 0;
  const status: 'low' | 'on' | 'high' = pct < 70 ? 'low' : pct > 130 ? 'high' : 'on';
  const statusColor = status === 'on' ? '#3D7A52' : status === 'high' ? '#C0392B' : '#A8A8A8';
  return (
    <div className="rounded-lg p-2 border border-[#EDE7D9] bg-[#F7F3EC]">
      <p className="text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#7A9A82]">{label}</p>
      <p className="text-base font-bold mt-0.5" style={{ color: '#1A1A1A' }}>
        {value}<span className="text-[12px] font-medium text-[#7A9A82] ml-0.5">{unit}</span>
      </p>
      <div className="h-1 rounded-full bg-[#EDE7D9] overflow-hidden mt-1">
        <div className="h-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <p className="text-[12px] mt-1 font-semibold" style={{ color: statusColor }}>
        {pct}% of target
      </p>
    </div>
  );
};

export default PlateBuilder;

