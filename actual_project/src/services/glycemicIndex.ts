// ─────────────────────────────────────────────────────────────────────────────
// glycemicIndex.ts — Glycemic index values for Indian food categories
//
// Assigns approximate GI values by food category, then computes glycemic load
// (GL = GI × carbs_g / 100). No external API — pure deterministic lookup.
// ─────────────────────────────────────────────────────────────────────────────

import { INDIAN_FOOD_DB, type FoodItem } from '../data/indianFoodDatabase';

/**
 * Approximate Glycemic Index by food category.
 * Sources: University of Sydney GI database, CFTRI Mysore, published Indian studies.
 * Values are conservative midpoints — safe for diabetic self-management.
 */
const GI_BY_CATEGORY: Record<string, number> = {
  // Low GI (≤ 55)
  vegetable: 20,   // non-starchy vegetables — negligible glycemic effect
  dairy:     25,   // dahi, buttermilk — lactose has low GI
  fat:       0,    // ghee, butter — no carbs
  protein:   0,    // eggs, meat, fish — negligible carbs
  spice:     10,   // negligible
  liquid:    15,   // green tea, lemon water, kashay
  // Medium GI (56-69)
  fruit:     50,   // varies widely, use conservative mid-range
  // High GI (≥ 70)
  grain:     70,   // roti, rice — refined grains are high
  sweet:     80,   // sugar, jaggery
  snack:     65,   // varies
};

/**
 * Per-food GI overrides for items that deviate from their category baseline.
 * Keyed by food.id.
 */
const GI_OVERRIDES: Record<string, number> = {
  // Millet rotis have lower GI than refined wheat
  ragi_roti: 50,
  jowar_roti: 50,
  bajra_roti: 50,
  // Oats porridge is medium GI
  oats: 55,
  // White rice is high GI per spec
  rice: 80,
  // Dal (lentils) — low GI per spec
  dal: 20,
  moong: 20,
  // Fruits with actual low GI
  apple: 38,
  orange: 42,
};

// High-GI foods (≥ 70) for quick checking
const HIGH_GI_IDS = new Set([
  'rice', 'roti', 'khichdi', 'sugar', 'biscuits', 'samosa',
  'banana',
]);

/**
 * Get the approximate Glycemic Index for a food item.
 */
export function getGlycemicIndex(food: FoodItem): number {
  // Check per-food override first
  if (GI_OVERRIDES[food.id] !== undefined) return GI_OVERRIDES[food.id];
  // Fall back to category baseline
  return GI_BY_CATEGORY[food.category] ?? 50;
}

/**
 * Compute glycemic load for a single food item.
 * GL = (GI × carbs_g) / 100
 */
export function computeGlycemicLoad(food: FoodItem, quantity: number): number {
  const gi = getGlycemicIndex(food);
  const carbsG = food.carbs * quantity;
  return (gi * carbsG) / 100;
}

/**
 * Estimate total glycemic load for a meal.
 */
export function computeTotalGlycemicLoad(
  items: Array<{ food: FoodItem; quantity: number }>
): number {
  let total = 0;
  for (const item of items) {
    total += computeGlycemicLoad(item.food, item.quantity);
  }
  return Math.round(total * 10) / 10;
}

/**
 * Categorize glycemic load level.
 * Low: < 10, Medium: 10-20, High: > 20
 */
export function classifyGlycemicLevel(gl: number): 'low' | 'medium' | 'high' {
  if (gl < 10) return 'low';
  if (gl <= 20) return 'medium';
  return 'high';
}

/**
 * Check if a food is considered high-GI (≥ 70).
 */
export function isHighGI(food: FoodItem): boolean {
  return HIGH_GI_IDS.has(food.id) || getGlycemicIndex(food) >= 70;
}
