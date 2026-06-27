// ─────────────────────────────────────────────────────────────────────────────
// mealParser.ts — Intelligent meal description parser for Indian food
//
// Tokenizes natural language (English, Hindi, Hinglish, CSV), detects quantities,
// and fuzzy-matches against INDIAN_FOOD_DB aliases using Levenshtein distance.
// ─────────────────────────────────────────────────────────────────────────────

import { INDIAN_FOOD_DB, type FoodItem } from '../data/indianFoodDatabase';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ParsedFoodItem {
  food: FoodItem;
  quantity: number;       // number of servings
  matchedTerm: string;    // what we matched from input
  confidence: number;     // 0-100 (low if fuzzy match)
}

export interface ParserResult {
  items: ParsedFoodItem[];
  unmatched: string[];
}

// ─── Quantity detection ──────────────────────────────────────────────────────

const NUMBER_WORDS: Record<string, number> = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  // Hindi (romanized + devanagari)
  ek: 1, 'एक': 1,
  do: 2, 'दो': 2,
  teen: 3, 'तीन': 3,
  chaar: 4, 'चार': 4,
  paanch: 5, 'पाँच': 5,
  // Portion words
  half: 0.5, aadha: 0.5, 'आधा': 0.5, aadhi: 0.5, 'आधी': 0.5,
  quarter: 0.25, sava: 1.25,
  double: 2, doona: 2, 'दुगना': 2,
};

/** Units that map to roughly 1 standard serving (no adjustment needed) */
const SERVING_UNITS = new Set([
  'cup', 'cups', 'katori', 'katoris', 'कटोरी', 'bowl', 'bowls',
  'plate', 'plates', 'piece', 'pieces', 'medium', 'large',
]);

/** Units that indicate fractional servings */
const FRACTION_UNITS: Record<string, number> = {
  mutthi: 0.5, 'मुट्ठी': 0.5, 'handful': 0.5, 'spoonful': 0.1,
  tbsp: 0.25, tablespoon: 0.25, tsp: 0.1, teaspoon: 0.1,
};

/** Strip common filler words that are not food names */
const FILLER_WORDS = new Set([
  'and', 'or', 'with', 'for', 'the', 'a', 'an', 'in', 'of', 'is',
  'ate', 'had', 'ate', 'having', 'have', 'some', 'my', 'i', 'me',
  '&', '+', '-', 'and', 'aur', 'और', 'ke', 'के', 'saath', 'साथ',
  'main', 'मैं', 'ne', 'ने', 'khaaya', 'खाया', 'piya', 'पिया',
  'nashtha', 'नाश्ता', 'breakfast', 'lunch', 'dinner', 'snack',
  'mein', 'में', 'tha', 'था', 'the', 'थे', 'thi', 'थी',
  // Remove leftover noise tokens
  'liya', 'लिया', 'karke', 'करके', 'hua', 'हुआ',
]);

// ─── Levenshtein distance ────────────────────────────────────────────────────

function levenshtein(a: string, b: string): number {
  const la = a.length, lb = b.length;
  if (la === 0) return lb;
  if (lb === 0) return la;
  // Use two-row optimization for memory
  let prev = new Uint8Array(lb + 1);
  let curr = new Uint8Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,        // delete
        curr[j - 1] + 1,    // insert
        prev[j - 1] + cost, // substitute
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[lb];
}

// ─── Tokenization ────────────────────────────────────────────────────────────

/** Split meal description into meaningful tokens, preserving multi-word food names */
function tokenize(input: string): string[] {
  // Normalize
  let text = input.toLowerCase().trim();

  // Collapse punctuation that acts as delimiters
  text = text.replace(/[,،।;:،]+/g, ' , ');

  // Collapse conjunctions
  text = text.replace(/\b(?:and|&|with|\\+|aur|और)\b/g, ' , ');

  // Split by whitespace
  const raw = text.split(/\s+/).filter(Boolean);

  // Rebuild into tokens, coalescing adjacent quantity + unit pairs
  return raw;
}

// ─── Quantity extraction ─────────────────────────────────────────────────────

interface QuantityInfo {
  quantity: number;
  unitTokenCount: number; // how many tokens were consumed (e.g., "1 cup" = 2)
}

/** Try to extract a quantity from the tokens before or at a given position */
function extractQuantity(tokens: string[], idx: number): QuantityInfo | null {
  const checkPrev = (offset: number): QuantityInfo | null => {
    if (idx - offset < 0) return null;

    // Check for number-word at current position
    const token = tokens[idx - offset];
    if (NUMBER_WORDS[token] !== undefined) {
      // Look ahead for a unit
      if (idx - offset + 1 < tokens.length) {
        const next = tokens[idx - offset + 1];
        if (SERVING_UNITS.has(next)) {
          return { quantity: NUMBER_WORDS[token], unitTokenCount: offset + 2 };
        }
        if (FRACTION_UNITS[next] !== undefined) {
          return { quantity: NUMBER_WORDS[token] * FRACTION_UNITS[next], unitTokenCount: offset + 2 };
        }
      }
      return { quantity: NUMBER_WORDS[token], unitTokenCount: offset + 1 };
    }

    // Check for numeric value
    const num = parseNumeric(token);
    if (num !== null) {
      if (idx - offset + 1 < tokens.length) {
        const next = tokens[idx - offset + 1];
        if (SERVING_UNITS.has(next)) {
          return { quantity: num, unitTokenCount: offset + 2 };
        }
        if (FRACTION_UNITS[next] !== undefined) {
          return { quantity: num * FRACTION_UNITS[next], unitTokenCount: offset + 2 };
        }
      }
      return { quantity: num, unitTokenCount: offset + 1 };
    }

    // "half", "aadha" etc alone without number
    if (token === 'half' || token === 'aadha' || token === 'आधा' || token === 'aadhi' || token === 'आधी') {
      return { quantity: 0.5, unitTokenCount: offset + 1 };
    }

    return null;
  };

  // Check positions: -1, -2 (before food token), then 0 (at food token)
  return checkPrev(1) ?? checkPrev(2) ?? null;
}

/** Parse a numeric token like "2", "2.5", "1/2" */
function parseNumeric(token: string): number | null {
  // Simple decimal
  const decimal = parseFloat(token);
  if (!isNaN(decimal) && decimal > 0 && decimal < 1000) return decimal;

  // Fraction like "1/2"
  const frac = token.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    // Patch R45 (2026-05-26) — Round 25 audit: added radix 10 to parseInt for explicit base-10.
    const n = parseInt(frac[1], 10), d = parseInt(frac[2], 10);
    if (d !== 0) return n / d;
  }

  return null;
}

// ─── Fuzzy matching ──────────────────────────────────────────────────────────

interface MatchResult {
  food: FoodItem;
  matchedAlias: string;
  confidence: number;
  tokenLength: number; // how many input tokens this match consumed
}

/** Try to match a food name at the given token position */
function tryMatch(tokens: string[], startIdx: number): MatchResult | null {
  const MAX_WORDS = 3; // max words in a food name (e.g., "ragi roti", "green chutney")
  let best: MatchResult | null = null;    // Try multi-word matches first (greedy, longest first)
  for (let wordCount = MAX_WORDS; wordCount >= 1; wordCount--) {
    const endIdx = startIdx + wordCount;
    if (endIdx > tokens.length) continue;

    const phrase = tokens.slice(startIdx, endIdx).join(' ');

    // Try fuzzy matching on multi-word phrase
    for (const food of INDIAN_FOOD_DB) {
      for (const alias of food.aliases) {
        const aliasLower = alias.toLowerCase();
        const dist = levenshtein(phrase, aliasLower);

        if (dist === 0) {
          return { food, matchedAlias: alias, confidence: 100, tokenLength: wordCount };
        }
        // Tightened thresholds (2026-05-23): require minimum phrase + alias length
        if (dist === 1 && phrase.length >= 5 && aliasLower.length >= 5 &&
            (!best || best.confidence < 85)) {
          best = { food, matchedAlias: alias, confidence: 85, tokenLength: wordCount };
        }
        if (dist === 2 && phrase.length >= 7 && aliasLower.length >= 7 &&
            (!best || best.confidence < 70)) {
          best = { food, matchedAlias: alias, confidence: 70, tokenLength: wordCount };
        }
      }
    }
  }

  // Sir's directive (2026-05-23): Tightened fuzzy match thresholds to prevent
  // spurious matches like "milk" → fish (Levenshtein dist 2 was matching).
  // Rules:
  //   • Exact match (dist 0) — ALWAYS accept, any token length
  //   • Levenshtein 1 — only for tokens ≥ 5 chars (e.g., "carot" → "carrot")
  //   • Levenshtein 2 — only for tokens ≥ 7 chars (e.g., "tamatar" → "tomato")
  //   • Short tokens (< 5 chars) — exact match only, no fuzzy
  const token = tokens[startIdx];
  if (token.length >= 2) {
    for (const food of INDIAN_FOOD_DB) {
      for (const alias of food.aliases) {
        const aliasLower = alias.toLowerCase();
        const dist = levenshtein(token, aliasLower);

        if (dist === 0) {
          return { food, matchedAlias: alias, confidence: 100, tokenLength: 1 };
        }
        // Tightened: dist 1 needs token ≥ 5 chars AND alias ≥ 5 chars
        if (dist === 1 && token.length >= 5 && aliasLower.length >= 5 &&
            (!best || best.confidence < 85)) {
          best = { food, matchedAlias: alias, confidence: 85, tokenLength: 1 };
        }
        // Tightened: dist 2 needs token ≥ 7 chars AND alias ≥ 7 chars
        if (dist === 2 && token.length >= 7 && aliasLower.length >= 7 &&
            (!best || best.confidence < 70)) {
          best = { food, matchedAlias: alias, confidence: 70, tokenLength: 1 };
        }
      }
    }
  }

  return best;
}

// ─── Main parser ─────────────────────────────────────────────────────────────

/**
 * Parse a free-form meal description into recognized food items with quantities.
 *
 * Handles:
 * - "2 roti, dal, dahi" (CSV-style)
 * - "मैंने 2 रोटी और एक कटोरी दाल खाई" (Hindi natural)
 * - "1 cup rice + chicken curry + raita" (Hinglish mix)
 * - Typos via Levenshtein distance ≤ 2
 */
export function parseMealDescription(input: string): ParserResult {
  const tokens = tokenize(input);

  const items: ParsedFoodItem[] = [];
  const unmatched: string[] = [];
  const seenIds = new Set<string>();
  let idx = 0;

  while (idx < tokens.length) {
    const token = tokens[idx];

    // Skip filler words
    if (FILLER_WORDS.has(token) || token === ',') {
      idx++;
      continue;
    }

    // Skip standalone numbers (they belong to quantities, not food names)
    if (parseNumeric(token) !== null) {
      idx++;
      continue;
    }

    // Skip standalone unit words
    if (SERVING_UNITS.has(token) || FRACTION_UNITS[token] !== undefined) {
      idx++;
      continue;
    }

    // Try to match a food at this position
    const match = tryMatch(tokens, idx);

    if (match && !seenIds.has(match.food.id)) {
      // Extract quantity from preceding tokens
      const qty = extractQuantity(tokens, idx);
      const quantity = qty?.quantity ?? 1;

      seenIds.add(match.food.id);
      items.push({
        food: match.food,
        quantity,
        matchedTerm: match.matchedAlias,
        confidence: match.confidence,
      });

      idx += match.tokenLength;
    } else if (match && seenIds.has(match.food.id)) {
      // Duplicate — can happen with multi-word partial matches; skip quietly
      idx += match.tokenLength;
    } else {
      // Not matched — log as unmatched unless it's a stop-word
      if (token.length >= 2) {
        unmatched.push(token);
      }
      idx++;
    }
  }

  return { items, unmatched };
}

/**
 * Find substitution suggestions for a food item.
 * Returns book-aligned alternatives.
 */
export function findSubstitutions(foodId: string): FoodItem[] {
  const SWAP_MAP: Record<string, string[]> = {
    rice: ['ragi_roti', 'jowar_roti'],
    roti: ['ragi_roti', 'jowar_roti'],
    white_rice: ['ragi_roti', 'jowar_roti'],
    khichdi: ['ragi_roti', 'jowar_roti', 'moong'],
    samosa: ['peanuts', 'almonds'],
    biscuits: ['almonds', 'walnuts'],
    tea: ['green_tea', 'kashay'],
    coffee: ['green_tea', 'kashay'],
    sugar: ['kashay', 'lemon_water'],
    milk: ['buttermilk'],
    banana: ['apple', 'orange'],
    chole: ['moong', 'dal'],
    rajma: ['moong', 'dal'],
    dal: ['moong'],
  };

  const swapIds = SWAP_MAP[foodId] ?? [];
  return swapIds
    .map((id) => INDIAN_FOOD_DB.find((f) => f.id === id))
    .filter((f): f is FoodItem => !!f);
}
