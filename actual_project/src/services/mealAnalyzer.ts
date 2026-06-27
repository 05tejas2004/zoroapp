// ─────────────────────────────────────────────────────────────────────────────
// mealAnalyzer.ts — Intelligent Meal Analysis + Calorie Counter
//
// Takes a meal description (voice transcript / text / barcode result) and
// returns detailed analysis: calories, macros, glycemic load, book-protocol
// alignment, diabetic safety, and natural-language insights.
//
// HARD CONSTRAINT: No cloud API. Pure client-side. <50ms per analysis.
// ─────────────────────────────────────────────────────────────────────────────

import { parseMealDescription, findSubstitutions } from './mealParser';
import {
  getGlycemicIndex,
  computeTotalGlycemicLoad,
  classifyGlycemicLevel,
  isHighGI,
} from './glycemicIndex';
import type { ParsedFoodItem as ParsedFoodItemType } from './mealParser';
// Patch R18 (2026-05-25) — Round 11 audit finding 7.4 DRY fix:
// extracted insulin-resistance detection to shared utility.
import { isInsulinResistanceCondition } from '../utils/healthConditions';

// Re-export types so consumers only need to import from './mealAnalyzer'
export type ParsedFoodItem = ParsedFoodItemType;

// ─── Public types ────────────────────────────────────────────────────────────

export interface MealAnalysis {
  /** Total meal totals */
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  /** Glycemic load estimate */
  glycemicLoad: number;
  glycemicLevel: 'low' | 'medium' | 'high';
  /** Book-alignment score 0-100 */
  bookAlignmentScore: number;
  /** Diabetic safety */
  isDiabeticSafe: boolean;
  /** Per-item breakdown */
  items: ParsedFoodItem[];
  /** Items that couldn't be matched */
  unmatched: string[];
  /** Natural-language insights (template-based, no AI) */
  insights: { en: string; hi: string };
  /** Suggestions for improvement (book-aligned swaps) */
  suggestions: Array<{ from: string; to: string; reason: string }>;
  /** Overall meal quality */
  qualityGrade: 'excellent' | 'good' | 'okay' | 'needs_improvement';
  /** Items that violate the patient's declared dietType (Jain/veg/vegan etc.) */
  dietViolations: ParsedFoodItem[];
}

export interface AnalyzeOptions {
  conditions?: string[];
  /** Patient's dietary restriction. Required for diet-compliance check. */
  // Round 4 audit fix (2026-05-24): pescatarian added so VoiceMealLogger /
  // ChipMealLogger can correctly enforce diet compliance for pescatarian patients.
  // Previously these consumers folded pescatarian → non_veg, allowing chicken
  // logs without warning — religious-safety-grade regression.
  dietType?: 'heal_from_root' | 'jain' | 'vegetarian' | 'eggetarian' | 'pescatarian' | 'vegan' | 'non_veg';
  slot?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  language?: 'en' | 'hi' | 'kn' | 'te';
}

// ─── Diet compliance check (CB-AUDIT-01 fix, 2026-05-23) ─────────────────────
// Food IDs that violate specific dietary restrictions.
// Source of truth: indianFoodDatabase.ts food item ids.
const ANIMAL_FLESH_IDS = new Set(['chicken', 'fish', 'mutton', 'prawn', 'shrimp', 'crab', 'lamb', 'beef', 'pork']);
const EGG_IDS = new Set(['eggs', 'egg_whites', 'omelette']);
const DAIRY_IDS = new Set(['milk', 'dahi', 'paneer', 'butter', 'ghee', 'cheese', 'cream', 'curd', 'lassi', 'buttermilk']);

// Patch Round 8 (2026-05-24) ML-C1 fix: Jain-forbidden root vegetables &
// allium family. Previously DIET_HIDE_MAP.jain only hid eggs/chicken/fish —
// रामकिशन could say "मैंने प्याज़ खाया" and get silently logged with NO
// violation warning. Now detected via this set + fallback by 'jain_forbidden'
// tag on the food item itself (added in Patch R8 to indianFoodDatabase.ts).
const JAIN_FORBIDDEN_ROOT_VEG_IDS = new Set([
  'onion', 'garlic', 'ginger', 'potato', 'carrot', 'radish', 'beetroot',
]);

function checkDietViolations(
  items: ParsedFoodItem[],
  dietType?: AnalyzeOptions['dietType']
): ParsedFoodItem[] {
  if (!dietType || dietType === 'non_veg') return [];

  const violations: ParsedFoodItem[] = [];
  for (const item of items) {
    const id = item.food.id;
    const isFlesh = ANIMAL_FLESH_IDS.has(id);
    const isEgg = EGG_IDS.has(id);
    const isDairy = DAIRY_IDS.has(id);
    // Patch R8 ML-C1: detect Jain-forbidden via id OR tag (defense in depth).
    const isJainForbidden =
      JAIN_FORBIDDEN_ROOT_VEG_IDS.has(id) ||
      (item.food.tags?.includes('jain_forbidden') ?? false);

    // Jain: STRICTEST — no flesh, no eggs, no root vegetables / onion / garlic / ginger
    if (dietType === 'jain' && (isFlesh || isEgg || isJainForbidden)) {
      violations.push(item);
      continue;
    }
    // Strict vegetarian + heal_from_root: no flesh, no eggs (root veg OK)
    if ((dietType === 'vegetarian' || dietType === 'heal_from_root') && (isFlesh || isEgg)) {
      violations.push(item);
      continue;
    }
    // Eggetarian: no flesh (eggs OK)
    if (dietType === 'eggetarian' && isFlesh) {
      violations.push(item);
      continue;
    }
    // Round 4 audit fix (2026-05-24): Pescatarian — allows fish, but flags
    // chicken/mutton/other animal flesh AND eggs. Previously this branch was
    // missing entirely (consumer folded pescatarian→non_veg), exposing pescatarian
    // patients to chicken/mutton without warning.
    if (dietType === 'pescatarian' && (isFleshNonFish(id) || isEgg)) {
      violations.push(item);
      continue;
    }
    // Vegan: no flesh, no eggs, no dairy
    if (dietType === 'vegan' && (isFlesh || isEgg || isDairy)) {
      violations.push(item);
      continue;
    }
  }
  return violations;
}

// Round 4 audit helper (2026-05-24): pescatarian-aware flesh check —
// returns true for chicken/mutton/beef/pork/lamb/etc, false for fish/seafood.
function isFleshNonFish(id: string): boolean {
  const FISH_IDS = new Set(['fish', 'prawn', 'shrimp', 'crab']);
  return ANIMAL_FLESH_IDS.has(id) && !FISH_IDS.has(id);
}

function dietLabelFor(dietType: AnalyzeOptions['dietType']): { en: string; hi: string } {
  switch (dietType) {
    case 'jain':           return { en: 'Jain',           hi: 'जैन' };
    case 'vegetarian':     return { en: 'vegetarian',     hi: 'शाकाहारी' };
    case 'eggetarian':     return { en: 'eggetarian',     hi: 'अंडे-शाकाहारी' };
    case 'pescatarian':    return { en: 'pescatarian',    hi: 'मछली-शाकाहारी' };
    case 'vegan':          return { en: 'vegan',          hi: 'vegan' };
    case 'heal_from_root': return { en: 'protocol',       hi: 'protocol' };
    default:               return { en: 'your',           hi: 'आपके' };
  }
}

// ─── Meal slot labels ───────────────────────────────────────────────────────

const SLOT_LABEL: Record<string, { en: string; hi: string }> = {
  breakfast: { en: 'breakfast', hi: 'नाश्ता' },
  lunch:     { en: 'lunch',     hi: 'दोपहर का भोजन' },
  dinner:    { en: 'dinner',    hi: 'रात का खाना' },
  snack:     { en: 'snack',     hi: 'नाश्ता' },
};

// ─── Substitution reasons ────────────────────────────────────────────────────

const SUBSTITUTION_REASONS: Record<string, { en: string; hi: string }> = {
  rice:      { en: 'White rice spikes blood sugar. Replace with millet roti.', hi: 'सफ़ेद चावल blood sugar बढ़ाता है। मिलेट रोटी से बदलें।' },
  roti:      { en: 'Wheat roti is not in the protocol. Use ragi/jowar instead.', hi: 'गेहूं की रोटी प्रोटोकॉल में नहीं है। रागी/ज्वार लें।' },
  samosa:    { en: 'Fried snack — high calories, low nutrition. Try roasted chana.', hi: 'तला हुआ — उच्च कैलोरी। भुना चना खाएं।' },
  biscuits:  { en: 'Refined carbs with trans fats. Try almonds instead.', hi: 'Refined carbs + trans fat. बादाम खाएं।' },
  tea:       { en: 'Milk tea with sugar has high GI. Try green kashay.', hi: 'चीनी वाली चाय high GI। ग्रीन काषाय लें।' },
  coffee:    { en: 'Coffee with milk + sugar spikes insulin. Try green tea.', hi: 'दूध-चीनी वाली कॉफ़ी insulin बढ़ाती है। ग्रीन टी लें।' },
  sugar:     { en: 'Refined sugar is inflammatory. Replace with kashay.', hi: 'चीनी inflammatory है। काषाय से बदलें।' },
  milk:      { en: 'Dairy milk is not in the protocol. Try buttermilk.', hi: 'दूध प्रोटोकॉल में नहीं। छाछ लें।' },
  banana:    { en: 'Banana is high-sugar fruit. Try apple or orange.', hi: 'केला high-sugar फल। सेब या संतरा खाएं।' },
  khichdi:   { en: 'Khichdi has high glycemic load. Try moong dal soup.', hi: 'खिचड़ी glycemic load high। मूंग दाल सूप लें।' },
  // Note (2026-05-23 audit): Previous 'rice__khichdi' key was unreachable —
  // findSubstitutions(item.food.id) is called with single id, not joined pair.
  // Renamed to 'khichdi' so the message actually fires for khichdi food items.
};

// ─── Book alignment helpers ──────────────────────────────────────────────────

function computeBookAlignmentScore(items: ParsedFoodItem[]): number {
  if (items.length === 0) return 0;

  let score = 0;
  for (const item of items) {
    if (item.food.bookAligned) score += 1;
    if (item.food.tags?.includes('avoid_in_protocol')) score -= 1;
  }

  // Normalize to 0-100
  const maxScore = items.length; // max possible: all items aligned
  const minScore = -items.length; // min possible: all items avoid
  const range = maxScore - minScore;
  const normalized = ((score - minScore) / range) * 100;

  return Math.round(Math.max(0, Math.min(100, normalized)));
}

// Patch R18 (2026-05-25) — Round 11 audit finding 7.4:
// isInsulinResistanceCondition() extracted to utils/healthConditions.ts.
// (Original PCOS-as-IR logic from Patch Round 8 ML-C4 fix, 2026-05-24.)

function checkIsDiabeticSafe(
  items: ParsedFoodItem[],
  conditions?: string[]
): boolean {
  // ML-C4 fix: PCOS / MASLD / metabolic-syndrome patients need same
  // diabetic-safe check (shared insulin-resistance pathway per book).
  if (!isInsulinResistanceCondition(conditions)) return true;
  return items.every((item) => item.food.diabeticFriendly);
}

function computeQualityGrade(
  bookScore: number,
  glycemicLevel: string,
  diabeticSafe: boolean,
  conditions?: string[],
  itemCount?: number,
): MealAnalysis['qualityGrade'] {
  // Empty meal — nothing to grade
  if (!itemCount || itemCount === 0) return 'needs_improvement';

  // Patch R8 ML-C4: treat PCOS / MASLD / metabolic-syndrome same as diabetic.
  const needsLowGI = isInsulinResistanceCondition(conditions);

  // For insulin-resistance patients (diabetes / PCOS / MASLD), safety is paramount
  if (needsLowGI && !diabeticSafe) return 'needs_improvement';

  if (bookScore >= 80 && glycemicLevel !== 'high' && diabeticSafe) return 'excellent';
  if (bookScore >= 50) return 'good';
  if (glycemicLevel === 'low' && bookScore >= 30) return 'good';
  if (bookScore >= 20) return 'okay';
  return 'needs_improvement';
}

// ─── Template-based insight generation (no AI) ──────────────────────────────

function generateInsights(
  analysis: {
    items: ParsedFoodItem[];
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFats: number;
    glycemicLoad: number;
    glycemicLevel: string;
    bookAlignmentScore: number;
    isDiabeticSafe: boolean;
    dietViolations: ParsedFoodItem[];
  },
  options?: AnalyzeOptions
): { en: string; hi: string } {
  const { items, totalCalories, totalProtein, totalCarbs, totalFats, glycemicLoad, glycemicLevel, bookAlignmentScore, isDiabeticSafe, dietViolations } = analysis;
  const slot = options?.slot ?? 'meal';
  const slotEn = SLOT_LABEL[slot]?.en ?? 'meal';
  const slotHi = SLOT_LABEL[slot]?.hi ?? 'भोजन';
  // Patch R8 ML-C4: treat PCOS / MASLD / metabolic-syndrome as insulin-resistance
  // for warning purposes (same low-GI requirement as diabetes per book).
  const isDiabetic = isInsulinResistanceCondition(options?.conditions);

  const partsEn: string[] = [];
  const partsHi: string[] = [];

  // PRIORITY: Diet violation warning (Jain safety — CB-AUDIT-01 fix)
  if (dietViolations.length > 0 && options?.dietType) {
    const violNames = dietViolations.map(v => v.food.name.en).join(', ');
    const violNamesHi = dietViolations.map(v => v.food.name.hi).join(', ');
    const dietLbl = dietLabelFor(options.dietType);
    partsEn.push(`🚨 ${violNames} is NOT ${dietLbl.en === 'your' ? '' : dietLbl.en + '-'}compliant — please review your meal.`);
    partsHi.push(`🚨 ${violNamesHi} आपके ${dietLbl.hi} आहार के अनुरूप नहीं है — कृपया meal को review करें।`);
  }

  // Total calorie statement
  partsEn.push(`This ${slotEn} is ${Math.round(totalCalories)} kcal with ${Math.round(totalProtein * 10) / 10}g protein, ${Math.round(totalCarbs * 10) / 10}g carbs, and ${Math.round(totalFats * 10) / 10}g fats.`);
  partsHi.push(`यह ${slotHi} ${Math.round(totalCalories)} kcal, ${Math.round(totalProtein * 10) / 10}g प्रोटीन, ${Math.round(totalCarbs * 10) / 10}g कार्ब्स, ${Math.round(totalFats * 10) / 10}g वसा है।`);

  // Glycemic load statement
  const glLevelEn = glycemicLevel === 'low' ? 'low' : glycemicLevel === 'medium' ? 'moderate' : 'high';
  const glLevelHi = glycemicLevel === 'low' ? 'कम' : glycemicLevel === 'medium' ? 'मध्यम' : 'उच्च';

  if (glycemicLevel === 'low') {
    partsEn.push(`Glycemic load ${glycemicLoad} is ${glLevelEn} — good for stable blood sugar.`);
    partsHi.push(`Glycemic load ${glycemicLoad} ${glLevelHi} है — blood sugar stable रहेगा।`);
  } else if (glycemicLevel === 'high') {
    partsEn.push(`Glycemic load ${glycemicLoad} is ${glLevelEn} — may spike blood sugar.`);
    partsHi.push(`Glycemic load ${glycemicLoad} ${glLevelHi} है — blood sugar बढ़ सकता है।`);
  } else {
    partsEn.push(`Glycemic load ${glycemicLoad} is ${glLevelEn} — moderate, portion-aware.`);
    partsHi.push(`Glycemic load ${glycemicLoad} ${glLevelHi} है — सावधानी से लें।`);
  }

  // Book alignment praise
  const alignedCount = items.filter((i) => i.food.bookAligned).length;
  if (alignedCount === items.length && items.length > 0) {
    partsEn.push(`Excellent choice! All ${items.length} items are Heal-From-The-Root aligned.`);
    partsHi.push(`बहुत अच्छा! सभी ${items.length} आइटम Heal-From-The-Root aligned हैं।`);
  } else if (alignedCount > 0) {
    partsEn.push(`${alignedCount} of ${items.length} items are book-aligned (${bookAlignmentScore}/100).`);
    partsHi.push(`${items.length} में से ${alignedCount} आइटम book-aligned हैं (${bookAlignmentScore}/100).`);
  }    // Diabetic warning
  if (isDiabetic) {
    const badItems = items.filter((i) => !i.food.diabeticFriendly);
    if (badItems.length > 0) {
      const badNames = badItems.map((i) => i.food.name.en).join(', ');
      const badNamesHi = badItems.map((i) => i.food.name.hi).join(', ');
      const swapHints = badItems.map((i) => {
        const subs = findSubstitutions(i.food.id);
        return subs.length > 0 ? `${i.food.name.en} → ${subs[0].name.en}` : null;
      }).filter(Boolean).join('; ');
      const swapHintsHi = badItems.map((i) => {
        const subs = findSubstitutions(i.food.id);
        return subs.length > 0 ? `${i.food.name.hi} → ${subs[0].name.hi}` : null;
      }).filter(Boolean).join('; ');
      const enReplacement = swapHints ? ` Try: ${swapHints}.` : '';
      const hiReplacement = swapHintsHi ? ` कोशिश करें: ${swapHintsHi}.` : '';
      partsEn.push(`⚠️ Contains ${badNames}, not ideal for diabetes.${enReplacement}`);
      partsHi.push(`⚠️ इसमें ${badNamesHi} है, diabetes में सावधानी।${hiReplacement}`);
    } else if (isDiabeticSafe) {
      partsEn.push(`✅ All items are diabetic-friendly. Safe for blood sugar management.`);
      partsHi.push(`✅ सभी आइटम diabetic-friendly हैं। Blood sugar management के लिए सुरक्षित।`);
    }
  }

  // Protein quality note
  if (totalProtein < 15) {
    partsEn.push(`💡 This meal is low in protein (${Math.round(totalProtein)}g). Add eggs, paneer, dal, or chicken for satiety.`);
    partsHi.push(`💡 इस भोजन में प्रोटीन कम है (${Math.round(totalProtein)}g). अंडे, पनीर, दाल या चिकन डालें।`);
  } else if (totalProtein > 30) {
    partsEn.push(`💪 Good protein content (${Math.round(totalProtein)}g) — supports muscle maintenance.`);
    partsHi.push(`💪 अच्छा प्रोटीन (${Math.round(totalProtein)}g) — muscle maintenance में सहायक।`);
  }

  return { en: partsEn.join(' '), hi: partsHi.join(' ') };
}

// ─── Suggestions generation ──────────────────────────────────────────────────

function generateSuggestions(items: ParsedFoodItem[]): Array<{ from: string; to: string; reason: string }> {
  const suggestions: Array<{ from: string; to: string; reason: string }> = [];

  for (const item of items) {
    if (item.food.bookAligned) continue; // Already aligned — no suggestion needed

    const subs = findSubstitutions(item.food.id);
    if (subs.length > 0) {
      const bestSub = subs[0];
      const reason = SUBSTITUTION_REASONS[item.food.id]?.en ?? `Replace ${item.food.name.en} with ${bestSub.name.en} for better protocol alignment.`;
      suggestions.push({
        from: item.food.name.en,
        to: bestSub.name.en,
        reason,
      });
    }
  }

  return suggestions;
}

// ─── Main analyzer ───────────────────────────────────────────────────────────

/**
 * Analyze a meal description and return detailed nutritional analysis.
 *
 * @param mealDescription - Free-form text describing the meal
 * @param options - Optional context (conditions, diet type, meal slot, language)
 * @returns MealAnalysis with totals, glycemic load, insights, and suggestions
 *
 * @example
 * ```ts
 * const result = analyzeMeal('2 roti, dal, dahi, sabzi', {
 *   conditions: ['diabetes'],
 *   slot: 'lunch',
 * });
 * ```
 */
export function analyzeMeal(
  mealDescription: string,
  options?: AnalyzeOptions,
): MealAnalysis {
  // 1. Parse the meal description
  const { items, unmatched } = parseMealDescription(mealDescription);

  // 2. Compute totals
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFats = 0;

  for (const item of items) {
    totalCalories += item.food.calories * item.quantity;
    totalProtein += item.food.protein * item.quantity;
    totalCarbs += item.food.carbs * item.quantity;
    totalFats += item.food.fats * item.quantity;
  }

  // Round for cleanliness
  totalCalories = Math.round(totalCalories * 10) / 10;
  totalProtein = Math.round(totalProtein * 10) / 10;
  totalCarbs = Math.round(totalCarbs * 10) / 10;
  totalFats = Math.round(totalFats * 10) / 10;

  // 3. Glycemic load
  const glycemicLoad = computeTotalGlycemicLoad(items);
  const glycemicLevel = classifyGlycemicLevel(glycemicLoad);

  // 4. Book alignment
  const bookAlignmentScore = computeBookAlignmentScore(items);

  // 5. Diabetic safety
  const isDiabeticSafe = checkIsDiabeticSafe(items, options?.conditions);

  // 5b. Diet compliance (CB-AUDIT-01 fix — Jain/veg/vegan safety)
  const dietViolations = checkDietViolations(items, options?.dietType);

  // 6. Insights
  const insights = generateInsights({
    items,
    totalCalories,
    totalProtein,
    totalCarbs,
    totalFats,
    glycemicLoad,
    glycemicLevel,
    bookAlignmentScore,
    isDiabeticSafe,
    dietViolations,
  }, options);

  // 7. Suggestions
  const suggestions = generateSuggestions(items);

  // 8. Quality grade — diet violations force needs_improvement
  let qualityGrade = computeQualityGrade(
    bookAlignmentScore,
    glycemicLevel,
    isDiabeticSafe,
    options?.conditions,
    items.length,
  );
  if (dietViolations.length > 0) {
    qualityGrade = 'needs_improvement';
  }

  return {
    totalCalories,
    totalProtein,
    totalCarbs,
    totalFats,
    glycemicLoad,
    glycemicLevel,
    bookAlignmentScore,
    isDiabeticSafe,
    items,
    unmatched,
    insights,
    suggestions,
    qualityGrade,
    dietViolations,
  };
}
