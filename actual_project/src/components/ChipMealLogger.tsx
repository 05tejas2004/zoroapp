// ─────────────────────────────────────────────────────────────────────────────
// ChipMealLogger — Emoji-chip grid meal logger for low-literacy & quick-log
//
// Sprint 1 Priority 1 (2026-05-21): Visual food-chip grid that lets patients
// log meals by tapping emoji-labeled chips instead of voice/photo/typing.
// Closes the AI-photo-logging gap from Bundle G removal.
//
// Diet-type filtering + bilingual labels + book-alignment awareness.
// Pure client-side. Zero API calls.
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  Sparkles,
  X,
  Plus,
  Minus,
  Info,
  Check,
  Utensils,
  AlertTriangle,
} from 'lucide-react';
import type { Meal } from '../types';
import { INDIAN_FOOD_DB, type FoodItem } from '../data/indianFoodDatabase';
import { analyzeMeal } from '../services/mealAnalyzer';
// Patch R53 (2026-05-27) — Round 29 E7-F3: cross-check meal vs medications
import { checkMealMedInteractions } from '../utils/mealMedInteractions';
// Patch R61 (2026-05-27) — Round 36 C8: dual streak + I Slipped modal.
// When the analyzer returns qualityGrade==='needs_improvement', record a slip
// (resets perfectStreak but preserves learningStreak) and show the compassionate
// recovery modal — Wing 2010 + Fogg: -55% post-slip abandonment.
import { addSlipDay, calculateStreakFromLogs } from '../hooks/useStreak';
import SlipRecoveryModal from './SlipRecoveryModal';
import type { DailyLogs } from '../types';
import { Card, CardContent } from './ui/card';

// ─── Props ───────────────────────────────────────────────────────────────────

interface ChipMealLoggerProps {
  onMealLogged: (meal: Partial<Meal>) => void;
  /** Patient's dietary restriction — filters chip availability */
  dietType?: 'heal_from_root' | 'jain' | 'vegetarian' | 'eggetarian' | 'pescatarian' | 'vegan' | 'non_veg';
  /** Patient language preference for chip sub-labels */
  language?: 'en' | 'hi' | 'kn' | 'te';
  /** Optional slot context (breakfast/lunch/dinner) for better chip ordering */
  slot?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  /**
   * Patient's conditions for low-GI / cardiac safety checks.
   * Patch R12 HC-2 fix (2026-05-24): previously chip path passed conditions:[]
   * to analyzeMeal, so PCOS/diabetic/cardiac warnings never fired on chip log.
   * Now caller (MealLoggerHub) should pass derived conditions.
   */
  conditions?: string[];
  /**
   * Patient's current medications free-text. Patch R53 (2026-05-27) — Round 29
   * E7-F3 fix: chip logger cross-checks logged ingredients against meds and
   * shows a confirmation dialog if a high-risk interaction is detected
   * (warfarin × Vit K, statin × grapefruit).
   */
  medications?: string;
}

// Deep-audit fix S5 (2026-05-24): Cap chip selection at 12 items per meal to
// prevent tap-storm / accidental drag from logging 100+ chips at once.
const MAX_CHIPS_PER_MEAL = 12;

// ─── Emoji map ────────────────────────────────────────────────────────────────

const FOOD_EMOJI: Record<string, string> = {
  rice: '🍚',
  roti: '🥖',
  ragi_roti: '🌾',
  jowar_roti: '🌾',
  bajra_roti: '🌾',
  khichdi: '🥣',
  oats: '🥣',
  eggs: '🥚',
  chicken: '🍗',
  fish: '🐟',
  paneer: '🧀',
  // Patch R27 (2026-05-25) — Round 17 LOW fix: removed tofu chip (banned per
  // foodRules.ts:327 phytoestrogen ban). Kept emoji map entry commented for
  // historical reference; patient who logs tofu via voice path still gets
  // mealAnalyzer warning.
  dal: '🍲',
  moong: '🌱',
  chole: '🫘',
  rajma: '🫘',
  dahi: '🥛',
  buttermilk: '🥛',
  milk: '🥛',
  palak: '🥬',
  sabzi: '🥗',
  apple: '🍎',
  banana: '🍌',
  orange: '🍊',
  salad: '🥗',
  kashay: '🍵',
  coconut_water: '🥥',
  lemon_water: '🍋',
  almonds: '🥜',
  peanuts: '🌰',
};

// ─── Curated chip catalog (most commonly logged ~30 items) ────────────────────

const CHIP_CATALOG_IDS: string[] = [
  // Grains (7)
  'roti', 'rice', 'ragi_roti', 'jowar_roti', 'bajra_roti', 'khichdi', 'oats',
  // Protein (8) — Patch R27 (2026-05-25) Round 17 LOW fix: removed 'tofu' chip
  // (banned per foodRules.ts:327 phytoestrogen ban). dal/moong/chole/rajma kept
  // because patients DO eat legumes; mealAnalyzer flags them as off-protocol.
  'eggs', 'chicken', 'fish', 'paneer', 'dal', 'moong', 'chole', 'rajma',
  // Dairy (3)
  'dahi', 'buttermilk', 'milk',
  // Vegetables & Fruits (5)
  'palak', 'sabzi', 'apple', 'banana', 'orange',
  // Liquids (2)
  'kashay', 'coconut_water',
  // Nuts / Snacks (2)
  'almonds', 'peanuts',
];

// ─── Diet-type filter ────────────────────────────────────────────────────────

const DIET_HIDE_MAP: Record<string, Set<string>> = {
  vegetarian: new Set(['eggs', 'chicken', 'fish']),
  jain: new Set(['eggs', 'chicken', 'fish']),
  heal_from_root: new Set(['eggs', 'chicken', 'fish']),
  eggetarian: new Set(['chicken', 'fish']),
  // Deep-audit fix S3 (2026-05-24): pescatarian allows fish but NOT chicken/eggs.
  // Previously mapDietType folded pescatarian→non_veg, exposing chicken chips.
  pescatarian: new Set(['eggs', 'chicken']),
  vegan: new Set(['eggs', 'chicken', 'fish', 'paneer', 'dahi', 'buttermilk', 'milk']),
  non_veg: new Set(),
};

// Deep-audit fix S4 (2026-05-24): fail-CLOSED to most restrictive (Jain) when
// dietType is unknown — religious safety priority. Previously fail-open returned
// `true` for unknown dietType, exposing eggs/meat to mis-typed values.
const JAIN_HIDE_SET = DIET_HIDE_MAP.jain;

function isFoodAllowed(food: FoodItem, dietType: string): boolean {
  const hidden = DIET_HIDE_MAP[dietType];
  if (!hidden) {
    // Unknown dietType — apply most-restrictive default (Jain) to be safe.
    return !JAIN_HIDE_SET.has(food.id);
  }
  return !hidden.has(food.id);
}

function getDefaultEmoji(food: FoodItem): string {
  return FOOD_EMOJI[food.id] ?? '🍽️';
}

// ─── Chip card sub-component ──────────────────────────────────────────────────

interface ChipCardProps {
  food: FoodItem;
  emoji: string;
  selected: boolean;
  quantity: number;
  language: string;
  onTap: () => void;
  onLongPress: () => void;
}

const ChipCard: React.FC<ChipCardProps> = ({
  food,
  emoji,
  selected,
  quantity,
  language,
  onTap,
  onLongPress,
}) => {
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPressed = useRef(false);

  const isAvoid = food.tags?.includes('avoid_in_protocol') && !food.bookAligned;
  const isBookAligned = food.bookAligned;

  const handleMouseDown = useCallback(() => {
    isPressed.current = true;
    longPressTimer.current = setTimeout(() => {
      if (isPressed.current) {
        isPressed.current = false;
        onLongPress();
      }
    }, 600);
  }, [onLongPress]);

  const handleMouseUp = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (isPressed.current) {
      isPressed.current = false;
      onTap();
    }
  }, [onTap]);

  const handleMouseLeave = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    isPressed.current = false;
  }, []);

  return (
    <button
      type="button"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleMouseDown}
      onTouchEnd={(e) => {
        e.preventDefault();
        handleMouseUp();
      }}
      onTouchCancel={handleMouseLeave}
      className={`
        relative flex flex-col items-center justify-center gap-1
        rounded-[20px] border-2 p-2.5 transition-all duration-200 ease-out
        select-none cursor-pointer
        ${selected
          ? 'bg-[#E8F2EB] border-[#2D5A3D] scale-105 shadow-md'
          : isAvoid
            ? 'bg-[#FDF3DC]/40 border-[#EDE7D9] hover:border-[#C9963A] hover:bg-[#FDF3DC]/60'
            : isBookAligned
              ? 'bg-[#E8F2EB]/30 border-[#EDE7D9] hover:border-[#C8E0CE] hover:bg-[#E8F2EB]/50'
              : 'bg-[#F7F3EC] border-[#EDE7D9] hover:border-[#D5CCB8] hover:bg-[#F7F3EC]'
        }
      `}
      title={
        isAvoid
          ? 'Not book-aligned — track for awareness'
          : isBookAligned
            ? 'Book-aligned ✓'
            : food.name.en
      }
    >
      {/* Book-aligned indicator dot */}
      {isBookAligned && (
        <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#2D5A3D]" />
      )}

      {/* Avoid indicator */}
      {isAvoid && (
        <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#C9963A]" />
      )}

      {/* Emoji icon */}
      <span className="text-xl sm:text-2xl leading-none">{emoji}</span>

      {/* EN label */}
      <span className="text-[12px] font-semibold text-[#1A3D28] text-center leading-tight">
        {food.name.en}
      </span>

      {/* Sub-label in user's language (Rule 12 — all 4 langs) */}
      {language === 'hi' && food.name.hi && (
        <span className="text-[12px] text-[#7A9A82] leading-tight font-hindi">
          {food.name.hi}
        </span>
      )}
      {language === 'te' && food.name.te && (
        <span className="text-[12px] text-[#7A9A82] leading-tight font-telugu">
          {food.name.te}
        </span>
      )}
      {language === 'kn' && food.name.kn && (
        <span className="text-[12px] text-[#7A9A82] leading-tight font-kannada">
          {food.name.kn}
        </span>
      )}

      {/* Selected quantity badge */}
      {selected && quantity > 0 && (
        <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#2D5A3D] text-white text-[12px] font-bold flex items-center justify-center shadow-md">
          {quantity > 9 ? '9+' : quantity}
        </span>
      )}

      {/* Amber tooltip indicator */}
      {isAvoid && (
        <span className="text-[8px] text-[#C9963A] italic leading-none mt-0.5">awareness</span>
      )}
    </button>
  );
};

// ─── Selected item sub-component ──────────────────────────────────────────────

interface SelectedChipProps {
  food: FoodItem;
  emoji: string;
  quantity: number;
  language: string;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
}

const SelectedChip: React.FC<SelectedChipProps> = ({
  food,
  emoji,
  quantity,
  language,
  onIncrement,
  onDecrement,
  onRemove,
}) => (
  <div className="flex items-center gap-1.5 bg-[#E8F2EB] border border-[#E8F2EB] rounded-lg p-1.5 shrink-0 min-w-0">
    <span className="text-base leading-none">{emoji}</span>
    <span className="text-[12px] font-semibold text-[#1A3D28] whitespace-nowrap">
      {food.name.en}
    </span>
    <div className="flex items-center gap-0.5 ml-0.5">
      <button
        type="button"
        onClick={onDecrement}
        className="h-5 w-5 rounded-full bg-[#F7F3EC] border border-[#D5CCB8] hover:bg-[#EDE7D9] text-[#2D5A3D] flex items-center justify-center"
        aria-label="Decrease quantity"
      >
        <Minus className="h-2.5 w-2.5" />
      </button>
      <span className="text-[12px] font-bold text-[#2D5A3D] tabular-nums w-5 text-center">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        className="h-5 w-5 rounded-full bg-[#F7F3EC] border border-[#D5CCB8] hover:bg-[#EDE7D9] text-[#2D5A3D] flex items-center justify-center"
        aria-label="Increase quantity"
      >
        <Plus className="h-2.5 w-2.5" />
      </button>
    </div>
    <button
      type="button"
      onClick={onRemove}
      className="h-5 w-5 rounded-full bg-[#F7F3EC] border border-red-200 hover:bg-red-50 text-red-600 flex items-center justify-center ml-0.5"
      aria-label={`Remove ${food.name.en}`}
    >
      <X className="h-2.5 w-2.5" />
    </button>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

// Round 4 audit fix (2026-05-24): named non-optional union types so default-
// parameter destructure doesn't widen to `string`. Allows passing dietType to
// analyzeMeal without an `as` cast (TS catches future union drift).
type DietTypeProp = NonNullable<ChipMealLoggerProps['dietType']>;
type LanguageProp = NonNullable<ChipMealLoggerProps['language']>;

const ChipMealLogger: React.FC<ChipMealLoggerProps> = ({
  onMealLogged,
  dietType: dietTypeRaw,
  language: languageRaw,
  slot,
  conditions,
  medications,
}) => {
  const dietType: DietTypeProp = dietTypeRaw ?? 'vegetarian';
  const language: LanguageProp = languageRaw ?? 'en';
  // Selected items state — use Record instead of Map for better TS inference
  const [selectedMap, setSelectedMap] = useState<Record<string, { food: FoodItem; quantity: number }>>({});
  const [isLogging, setIsLogging] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  // Patch R61 (2026-05-27) — Round 36 C8: slip recovery modal state.
  // When non-compliant meal is logged we capture the learningStreak snapshot
  // (so the modal can display "your streak continues" with the live number).
  const [slipModalState, setSlipModalState] = useState<{ learningStreak: number } | null>(null);

  // Filter + curate chips by diet type
  const chips = useMemo(() => {
    const allowed = INDIAN_FOOD_DB.filter(
      (f) => CHIP_CATALOG_IDS.includes(f.id) && isFoodAllowed(f, dietType)
    );
    // Sort: book-aligned first, then by category order
    const categoryOrder: Record<string, number> = {
      grain: 0,
      protein: 1,
      dairy: 2,
      vegetable: 3,
      fruit: 4,
      liquid: 5,
      snack: 6,
    };
    return allowed.sort((a, b) => {
      const aCat = categoryOrder[a.category] ?? 99;
      const bCat = categoryOrder[b.category] ?? 99;
      if (aCat !== bCat) return aCat - bCat;
      if (a.bookAligned !== b.bookAligned) return a.bookAligned ? -1 : 1;
      return 0;
    });
  }, [dietType]);

  // Handler: tap chip → add/select or increment
  const handleChipTap = useCallback((food: FoodItem) => {
    setSelectedMap((prev) => {
      const existing = prev[food.id];
      if (existing) {
        // Increment quantity (1 → 2 → 3, then cycles to 1)
        const newQty = existing.quantity >= 3 ? 1 : existing.quantity + 1;
        return { ...prev, [food.id]: { food, quantity: newQty } };
      }
      // Deep-audit fix S5 (2026-05-24): cap at MAX_CHIPS_PER_MEAL items to
      // prevent runaway selection (8000-kcal nonsense meals).
      if (Object.keys(prev).length >= MAX_CHIPS_PER_MEAL) {
        return prev;
      }
      return { ...prev, [food.id]: { food, quantity: 1 } };
    });
  }, []);

  // Handler: long-press → remove from selection
  const handleLongPress = useCallback((food: FoodItem) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      delete next[food.id];
      return next;
    });
  }, []);

  // Patch R12 HC-5 fix (2026-05-24): cap per-chip quantity at 5 (was 9). With
  // 12 chips max × 5 servings = 60 max servings per meal (was 108). 5 servings
  // of one food is already a realistic upper bound for most foods.
  const MAX_QUANTITY_PER_CHIP = 5;

  // Quantity adjusters for selected strip
  const handleIncrement = useCallback((food: FoodItem) => {
    setSelectedMap((prev) => {
      const existing = prev[food.id];
      if (existing) {
        return {
          ...prev,
          [food.id]: { food, quantity: Math.min(existing.quantity + 1, MAX_QUANTITY_PER_CHIP) },
        };
      }
      return prev;
    });
  }, []);

  const handleDecrement = useCallback((food: FoodItem) => {
    setSelectedMap((prev) => {
      const existing = prev[food.id];
      if (existing) {
        if (existing.quantity <= 1) {
          const next = { ...prev };
          delete next[food.id];
          return next;
        }
        return { ...prev, [food.id]: { food, quantity: existing.quantity - 1 } };
      }
      return prev;
    });
  }, []);

  const handleRemove = useCallback((foodId: string) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      delete next[foodId];
      return next;
    });
  }, []);

  // Compute totals from selected items
  const selectedItems = useMemo(() => Object.values(selectedMap), [selectedMap]);
  const totalChips = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.quantity, 0),
    [selectedItems]
  );
  const hasSelection = totalChips > 0;

  // Log meal handler
  const handleLogMeal = useCallback(() => {
    if (!hasSelection) return;
    setLogError(null);
    setIsLogging(true);

    try {
      // Build description string in format "quantity alias, quantity alias, ..."
      const description = selectedItems
        .map((item) => `${item.quantity} ${item.food.aliases[0]}`)
        .join(', ');

      // Analyze through mealAnalyzer for full analysis
      const result = analyzeMeal(description, {
        // Round 4 audit fix (2026-05-24): removed type-cast — AnalyzeOptions.dietType
        // now includes 'pescatarian' so cast is unnecessary. Letting TS enforce
        // interface alignment surfaces future drifts at compile time.
        dietType,
        slot,
        language,
        // Patch R12 HC-2 fix (2026-05-24): use passed conditions array so
        // diabetic/PCOS/cardiac warnings fire on chip log (previously [] which
        // silently disabled all condition checks for chip path).
        conditions: conditions ?? [],
      });

      // Build Partial<Meal>
      const mealName = selectedItems
        .map((item) => item.food.name.en)
        .join(' + ');

      const ingredients = selectedItems
        .map((item) => `${item.quantity}× ${item.food.name.en} (${item.food.name.hi})`);

      // Patch R54 (2026-05-27) — Round 30 C5 fix: meal plausibility check.
      // Prevents 50,000-calorie meal logs from corrupting streaks / analytics
      // (child playing with parent's phone, tap-storm, voice mis-parse).
      // Single-meal cap: 5,000 kcal (large family-style meal upper bound).
      // Single-food quantity cap: 10 servings (10 rotis = absurdly large).
      const totalCal = Math.round(result.totalCalories);
      const maxItemQty = Math.max(...selectedItems.map(item => item.quantity));
      const isImplausibleMeal = totalCal > 5000 || maxItemQty > 10;
      if (isImplausibleMeal) {
        const proceed = window.confirm(
          `⚠️ This meal looks very large:\n\n` +
          `• Total calories: ${totalCal} kcal\n` +
          `• Largest item quantity: ${maxItemQty} servings\n\n` +
          `A typical adult meal is 400-800 kcal with 1-2 servings per item.\n\n` +
          `Did you mean to log this much?\n(Tap "Cancel" to fix the quantity.)`,
        );
        if (!proceed) {
          setIsLogging(false);
          return;
        }
      }

      const meal: Partial<Meal> = {
        name: mealName,
        description: `Logged via Chip Quick Pick: ${description}`,
        calories: totalCal,
        protein: Math.round(result.totalProtein * 10) / 10,
        carbs: Math.round(result.totalCarbs * 10) / 10,
        fats: Math.round(result.totalFats * 10) / 10,
        ingredients,
        instructions: `Quick Pick meal · ${dietType} · ${result.qualityGrade}`,
      };

      // Patch R53 (2026-05-27) — Round 29 E7-F3 fix:
      // Cross-check ingredient list against patient's medications. Surface
      // a confirm() dialog with the interaction warning so logging is not
      // silent for warfarin × leafy greens or statin × grapefruit.
      const interactionWarnings = checkMealMedInteractions(
        `${mealName} ${ingredients.join(' ')}`,
        medications ?? '',
      );
      if (interactionWarnings.length > 0) {
        const message = interactionWarnings
          .map(w => `⚠️ ${w.title}\n\n${w.body}`)
          .join('\n\n──────────\n\n');
        const proceed = window.confirm(
          `${message}\n\nLog this meal anyway?\n(Tap "Cancel" if you want to remove the interacting ingredient first.)`,
        );
        if (!proceed) {
          setIsLogging(false);
          return;
        }
      }

      onMealLogged(meal);

      // Patch R61 (2026-05-27) — Round 36 C8: detect slip + trigger compassionate
      // recovery modal. 'needs_improvement' grade = clinically off-protocol meal
      // (sugary / refined / grain-heavy / fried). Record slip date (resets
      // perfectStreak) and surface the modal so patient sees their learning
      // streak continues.
      if (result.qualityGrade === 'needs_improvement') {
        try {
          addSlipDay();
          // Snapshot today's learning streak from dailyLogs in localStorage.
          // ChipMealLogger doesn't have AppContext access, so read directly.
          const raw = localStorage.getItem('zoro:dailyLogs');
          let learningStreak = 0;
          if (raw && !raw.startsWith('ENC:')) {
            const parsed: DailyLogs = JSON.parse(raw);
            learningStreak = calculateStreakFromLogs(parsed);
          }
          setSlipModalState({ learningStreak: Math.max(1, learningStreak) });
        } catch {
          // fail-soft — slip tracking is non-critical, just don't crash log
        }
      }

      // Deep-audit fix S2 (2026-05-24): reset must use {} (Record), not new Map().
      // Previously `new Map()` corrupted state — subsequent logs would crash because
      // selectedMap.get(...) doesn't exist on Map either way (S1 fix), but state
      // type would mismatch.
      setSelectedMap({});
    } catch (err) {
      // Deep-audit fix A7 (2026-05-24): clear selection on error too — patient
      // shouldn't be stuck repeatedly tapping Log Meal with corrupt state.
      setSelectedMap({});
      setLogError('Could not analyze meal. Please try again.');
    } finally {
      setIsLogging(false);
    }
  }, [hasSelection, selectedItems, dietType, slot, language, onMealLogged, medications, conditions]);

  // Estimate calories for display
  const estimatedCalories = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + Math.round(item.food.calories * item.quantity),
        0
      ),
    [selectedItems]
  );

  const isHindi = language === 'hi';

  return (
    <Card className="tint-mint overflow-hidden relative border-[#EDE7D9]">
      <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
      <CardContent className="relative pt-5 pb-5">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
            Quick Pick{isHindi ? ' · Quick Pick' : ''}
          </p>
        </div>
        <h2 className="font-display text-lg font-bold text-[#1A3D28]">
          {isHindi ? 'अपना भोजन चुनें' : 'Tap chips to build your meal'}
        </h2>
        <p className="text-xs text-[#2D5A3D] mt-1 mb-4">
          {isHindi
            ? 'अपना भोजन बनाने के लिए chips tap करें'
            : 'Tap chips to add items. Tap again to increase quantity. Long-press to remove.'}
        </p>

        {/* Empty state */}
        {Object.keys(selectedMap).length === 0 && (
          <p className="text-[12px] text-[#7A9A82] italic mb-3 flex items-center gap-1">
            <Info className="h-3 w-3" />
            {isHindi
              ? 'अपना भोजन बनाने के लिए नीचे chips tap करें'
              : 'Tap chips below to start building your meal'}
          </p>
        )}

        {/* Chip grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2 mb-4">
          {chips.map((food) => {
            // Deep-audit fix S1 (2026-05-24): selectedMap is a Record, not Map.
            // Previously `selectedMap.get(food.id)` threw TypeError on render —
            // Quick Pick was shipped-broken for all 4 personas.
            const selected = selectedMap[food.id];
            return (
              <ChipCard
                key={food.id}
                food={food}
                emoji={getDefaultEmoji(food)}
                selected={!!selected}
                quantity={selected?.quantity ?? 0}
                language={language}
                onTap={() => handleChipTap(food)}
                onLongPress={() => handleLongPress(food)}
              />
            );
          })}
        </div>

        {/* Deep-audit fix S5 (2026-05-24): show cap notice when reached */}
        {Object.keys(selectedMap).length >= MAX_CHIPS_PER_MEAL && (
          <div className="mb-3 rounded-lg border border-[#FDF3DC] bg-[#FDF3DC] px-3 py-2">
            <p className="text-[12px] text-[#C9963A] font-medium">
              {isHindi
                ? `अधिकतम ${MAX_CHIPS_PER_MEAL} chips per meal. कुछ हटाएं और जोड़ें.`
                : `Maximum ${MAX_CHIPS_PER_MEAL} chips per meal. Remove some to add more.`}
            </p>
          </div>
        )}

        {/* Selected Items Strip */}
        {hasSelection && (
          <div className="space-y-2 mb-4">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">
              {isHindi ? 'चुने हुए item' : 'Selected items'}
              <span className="font-normal text-[#7A9A82] ml-1">
                ({totalChips} {isHindi ? 'कुल' : 'total'})
              </span>
            </p>
            <div
              ref={stripRef}
              className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-[#D5CCB8] scrollbar-track-transparent"
            >
              {selectedItems.map((item) => (
                <SelectedChip
                  key={item.food.id}
                  food={item.food}
                  emoji={getDefaultEmoji(item.food)}
                  quantity={item.quantity}
                  language={language}
                  onIncrement={() => handleIncrement(item.food)}
                  onDecrement={() => handleDecrement(item.food)}
                  onRemove={() => handleRemove(item.food.id)}
                />
              ))}
            </div>

            {/* Estimated totals */}
            <div className="bg-white/80 border border-[#EDE7D9] rounded-lg p-2.5 flex items-center justify-between">
              <span className="text-[12px] text-[#2D5A3D]">
                {isHindi ? 'अनुमानित कैलोरी' : 'Estimated calories'}
              </span>
              <span className="text-sm font-bold text-[#1A3D28] tabular-nums">
                ~{estimatedCalories} kcal
              </span>
            </div>
          </div>
        )}

        {/* Error */}
        {logError && (
          <div className="bg-red-50 border border-red-200 text-red-900 p-3 rounded-lg mb-3 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
            <p className="text-xs">{logError}</p>
          </div>
        )}

        {/* Log Meal Button */}
        <button
          type="button"
          onClick={handleLogMeal}
          disabled={!hasSelection || isLogging}
          className={`
            sticky bottom-0 w-full py-3 rounded-[20px] font-bold text-sm
            flex items-center justify-center gap-2
            transition-all duration-200
            ${hasSelection && !isLogging
              ? 'bg-[#2D5A3D] hover:bg-[#1A3D28] text-white shadow-lg shadow-[#C8E0CE]/40'
              : 'bg-[#EDE7D9] text-[#7A9A82] cursor-not-allowed'
            }
          `}
        >
          {isLogging ? (
            <>
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {isHindi ? 'विश्लेषण कर रहे हैं...' : 'Analyzing...'}
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />
              {hasSelection
                ? `${isHindi ? 'भोजन Log करें' : 'Log Meal'} (${totalChips} ${isHindi ? 'आइटम' : 'items'})`
                : isHindi
                  ? 'भोजन Log करने के लिए chips चुनें'
                  : 'Select chips to log meal'}
            </>
          )}
        </button>

        {/* Tips */}
        {!hasSelection && (
          <div className="mt-3 pt-3 border-t border-[#EDE7D9]">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">
              💡 {isHindi ? 'सुझाव' : 'Tips'}
            </p>
            <ul className="text-xs text-[#2D5A3D] space-y-1">
              <li>
                {isHindi
                  ? '🌾 हरी डॉट वाले item book-aligned हैं — प्रोटोकॉल में अनुशंसित'
                  : '🌾 Green-dot items are book-aligned — recommended by your protocol'}
              </li>
              <li>
                {isHindi
                  ? '🥨 पीले डॉट वाले item से बचें — जागरूकता के लिए ट्रैक करें'
                  : '🥨 Amber items marked "awareness" — not book-aligned'}
              </li>
              <li>
                {isHindi
                  ? '👆 एक item को बार-बार tap करें quantity बढ़ाने के लिए'
                  : '👆 Tap a chip to add. Tap again to increase quantity.'}
              </li>
            </ul>
          </div>
        )}
      </CardContent>
      {/* Patch R61 (2026-05-27) — Round 36 C8: slip recovery modal */}
      {slipModalState && (
        <SlipRecoveryModal
          learningStreak={slipModalState.learningStreak}
          language={language}
          onClose={() => setSlipModalState(null)}
        />
      )}
    </Card>
  );
};

export default ChipMealLogger;

