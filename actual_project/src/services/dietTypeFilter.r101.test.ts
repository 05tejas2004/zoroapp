// R101 (2026-05-30) — Diet-type cross-check regression tests (Sir's Request 3).
//
// Sir's demand: "if a vegetarian/eggetarian/pescatarian gets the wrong food in
// their plan, that is unacceptable — cross-check every diet type follows the rules."
//
// These tests exercise the SAME code path the live daily-plan generator uses:
//   localDietService.buildDailyPlan -> pickScoredRecipeFull -> scoreRecipes -> passesHardFilter
// scoreRecipes() runs the real hard filter against the real RECIPE_LIBRARY, so a
// regression in any recipe's dietTypes / Jain tagging will fail here.
//
// Guarantees locked:
//   1. No vegetarian is ever offered egg, fish, or meat.
//   2. No eggetarian is ever offered fish or meat (egg is allowed).
//   3. No pescatarian is ever offered chicken or mutton (fish + egg allowed).
//   4. No Jain is ever offered a root-vegetable recipe (R101: onion/garlic/ginger).

import { describe, it, expect } from 'vitest';
import { scoreRecipes, type ScoringContext } from './dietPlanScorer';
import { RECIPE_LIBRARY, type DietType, type ReligiousFilter, type LibraryRecipe } from '../data/recipeLibrary';

const SLOTS = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

// ── Food classification by canonical proteinSource (+ name as backstop) ──────
const FLESH_KEYWORDS = ['chicken', 'mutton', 'goat', 'lamb', 'keema'];
const FISH_KEYWORDS = ['fish', 'maach', 'pomfret', 'surmai', 'rohu', 'prawn', 'salmon'];

const hay = (r: LibraryRecipe) => `${r.proteinSource} ${r.name.en}`.toLowerCase();
const isFlesh = (r: LibraryRecipe) => FLESH_KEYWORDS.some(k => hay(r).includes(k));
const isFish = (r: LibraryRecipe) => !isFlesh(r) && FISH_KEYWORDS.some(k => hay(r).includes(k));
const isEgg = (r: LibraryRecipe) => r.proteinCategory === 'egg';

function ctx(dietType: DietType, slot: ScoringContext['slot'], religion?: ReligiousFilter): ScoringContext {
  return {
    dietType,
    religion,
    isDiabetic: false,
    dayInProtocol: 1,
    currentPhase: 'clean',
    slot,
    recentlyUsedIds: [],
    seed: 1,
  };
}

const eligibleFor = (dietType: DietType, slot: ScoringContext['slot'], religion?: ReligiousFilter): LibraryRecipe[] =>
  scoreRecipes(RECIPE_LIBRARY.filter(r => r.slot === slot), ctx(dietType, slot, religion)).map(s => s.recipe);

// ─────────────────────────────────────────────────────────────────────────────
describe('R101 — recipe library diet-type data integrity', () => {
  it('there ARE chicken/mutton and fish and egg recipes (test fixtures are meaningful)', () => {
    expect(RECIPE_LIBRARY.filter(isFlesh).length).toBeGreaterThan(0);
    expect(RECIPE_LIBRARY.filter(isFish).length).toBeGreaterThan(0);
    expect(RECIPE_LIBRARY.filter(isEgg).length).toBeGreaterThan(0);
  });

  it('every chicken/mutton recipe excludes veg, eggetarian, pescatarian, and vegan', () => {
    RECIPE_LIBRARY.filter(isFlesh).forEach(r => {
      expect(r.dietTypes, `${r.id} must not be veg`).not.toContain('veg');
      expect(r.dietTypes, `${r.id} must not be eggetarian`).not.toContain('eggetarian');
      expect(r.dietTypes, `${r.id} must not be pescatarian`).not.toContain('pescatarian');
      expect(r.dietTypes, `${r.id} must not be vegan`).not.toContain('vegan');
      expect(r.dietTypes, `${r.id} must be non_veg`).toContain('non_veg');
    });
  });

  it('every fish/prawn recipe is pescatarian-allowed but excludes veg and eggetarian', () => {
    RECIPE_LIBRARY.filter(isFish).forEach(r => {
      expect(r.dietTypes, `${r.id} must be pescatarian`).toContain('pescatarian');
      expect(r.dietTypes, `${r.id} must not be veg`).not.toContain('veg');
      expect(r.dietTypes, `${r.id} must not be eggetarian`).not.toContain('eggetarian');
      expect(r.dietTypes, `${r.id} must not be vegan`).not.toContain('vegan');
    });
  });

  it('every egg recipe excludes the pure-veg and vegan diet types', () => {
    RECIPE_LIBRARY.filter(isEgg).forEach(r => {
      expect(r.dietTypes, `${r.id} must not be veg`).not.toContain('veg');
      expect(r.dietTypes, `${r.id} must not be vegan`).not.toContain('vegan');
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('R101 — hard filter never serves disallowed food', () => {
  it('vegetarian is NEVER offered egg, fish, or meat (any slot)', () => {
    SLOTS.forEach(slot => {
      eligibleFor('veg', slot).forEach(r => {
        expect(isFlesh(r), `veg ${slot} got flesh: ${r.id}`).toBe(false);
        expect(isFish(r), `veg ${slot} got fish: ${r.id}`).toBe(false);
        expect(isEgg(r), `veg ${slot} got egg: ${r.id}`).toBe(false);
      });
    });
  });

  it('eggetarian is NEVER offered fish or meat (egg allowed)', () => {
    SLOTS.forEach(slot => {
      eligibleFor('eggetarian', slot).forEach(r => {
        expect(isFlesh(r), `eggetarian ${slot} got flesh: ${r.id}`).toBe(false);
        expect(isFish(r), `eggetarian ${slot} got fish: ${r.id}`).toBe(false);
      });
    });
  });

  it('pescatarian is NEVER offered chicken or mutton (fish + egg allowed)', () => {
    SLOTS.forEach(slot => {
      eligibleFor('pescatarian', slot).forEach(r => {
        expect(isFlesh(r), `pescatarian ${slot} got flesh: ${r.id}`).toBe(false);
      });
    });
  });

  it('pescatarian DOES still get fish somewhere across the day (pool not degenerate)', () => {
    const all = SLOTS.flatMap(slot => eligibleFor('pescatarian', slot));
    expect(all.some(isFish)).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('R101 — Jain root-vegetable exclusion', () => {
  // The 4 veg recipes tagged in R101 for onion / garlic / fresh-ginger content.
  const NEWLY_TAGGED = [
    'breakfast_paneer_bhurji_capsicum',
    'breakfast_gujarati_dudhi_paneer_sabzi',
    'dinner_palak_paneer_hftr',
    'dinner_ayurvedic_moong_soup_ghee_veg',
  ];

  it('the 4 R101 recipes exist and carry the contains_root_veg tag', () => {
    NEWLY_TAGGED.forEach(id => {
      const r = RECIPE_LIBRARY.find(x => x.id === id);
      expect(r, `recipe ${id} should exist`).toBeTruthy();
      expect(r!.tags ?? [], `${id} should be tagged contains_root_veg`).toContain('contains_root_veg');
    });
  });

  it('a Jain patient is never served ANY contains_root_veg recipe (any slot)', () => {
    SLOTS.forEach(slot => {
      eligibleFor('veg', slot, 'jain').forEach(r => {
        expect(r.tags ?? [], `Jain ${slot} got root-veg recipe: ${r.id}`).not.toContain('contains_root_veg');
      });
    });
  });

  it('each R101 recipe is excluded for a Jain patient but still available to a non-Jain vegetarian', () => {
    NEWLY_TAGGED.forEach(id => {
      const r = RECIPE_LIBRARY.find(x => x.id === id)!;
      // All 4 R101 recipes are breakfast/dinner. Narrow the recipe's wide MealSlot to a
      // plan slot via SLOTS so this stays type-safe AND fails loudly if a non-plan recipe
      // (e.g. a 'juice') is ever added to NEWLY_TAGGED.
      const slot = SLOTS.find(s => s === r.slot);
      expect(slot, `${id} should sit in a plan slot`).toBeTruthy();
      const jainIds = eligibleFor('veg', slot!, 'jain').map(x => x.id);
      const vegIds = eligibleFor('veg', slot!).map(x => x.id);
      expect(jainIds, `Jain must not get ${id}`).not.toContain(id);
      expect(vegIds, `non-Jain veg should still get ${id}`).toContain(id);
    });
  });
});
