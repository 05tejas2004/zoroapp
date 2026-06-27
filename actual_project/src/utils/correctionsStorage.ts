import { toLocalDateString } from './dateUtils';

// ─────────────────────────────────────────────────────────────────────────────
// correctionsStorage.ts — Sir's corrections that override the filter engine
// for the next day(s).
//
// Sir's directive (2026-05-16): patient logs → Sir reviews → corrections feed
// back into next day's chart automatically.
//
// Each correction = a deterministic rule that adjusts what recipes/items the
// filter engine surfaces. NO AI · pure data + TS logic.
// ─────────────────────────────────────────────────────────────────────────────

export type CorrectionType =
  | 'remove_grain'           // skip grain slot at lunch for this period
  | 'remove_dairy'           // hide all dairy-based recipes
  | 'limit_fruits'           // dinner Vit C only, no daytime fruit
  | 'add_extra_protein'      // force protein component visible first
  | 'enforce_zero_carb_dinner' // already book-rule but explicit
  | 'increase_water_target'  // bump water glasses goal
  | 'add_reminder'           // add a reminder for specific time/text
  | 'restrict_recipe_ids'    // block specific recipe IDs
  | 'whitelist_recipe_ids'   // ONLY allow specific IDs (rare, strict mode)
  | 'note_only';             // just a note from Sir, no rule

export interface Correction {
  id: string;
  createdAt: string;        // ISO timestamp
  appliesFrom: string;      // 'YYYY-MM-DD'
  appliesUntil?: string;    // 'YYYY-MM-DD' (null = open-ended)
  type: CorrectionType;
  /** Optional structured payload — schema depends on type. */
  payload?: {
    waterGlasses?: number;
    reminderText?: string;
    reminderTime?: string;        // 'HH:mm'
    blockedRecipeIds?: string[];
    allowedRecipeIds?: string[];
  };
  note: string;             // Sir's reasoning · shown to patient
  acknowledged?: boolean;   // patient saw the correction
}

const STORAGE_KEY = 'zoro:corrections';

function todayStr(): string {
  return toLocalDateString(); // R97-C: IST-aware local date
}

function readAll(): Correction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(list: Correction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch { /* ignore */ }
}

function makeId(): string {
  return 'corr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function loadAllCorrections(): Correction[] {
  return readAll();
}

export function loadActiveCorrections(now: Date = new Date()): Correction[] {
  const today = toLocalDateString(now); // R97-C: IST-aware local date
  return readAll().filter((c) => {
    const fromOk = c.appliesFrom <= today;
    const untilOk = !c.appliesUntil || c.appliesUntil >= today;
    return fromOk && untilOk;
  });
}

export function addCorrection(c: Omit<Correction, 'id' | 'createdAt'>): Correction {
  const all = readAll();
  const full: Correction = {
    ...c,
    id: makeId(),
    createdAt: new Date().toISOString(),
  };
  all.unshift(full);
  writeAll(all);
  return full;
}

export function acknowledgeCorrection(id: string): void {
  const all = readAll();
  const idx = all.findIndex((c) => c.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], acknowledged: true };
    writeAll(all);
  }
}

export function removeCorrection(id: string): void {
  writeAll(readAll().filter((c) => c.id !== id));
}

// ─── Filter integration helpers ──────────────────────────────────────────────

/**
 * Derive the set of blocked recipe IDs from currently active corrections.
 * Filter engine calls this and excludes any recipe in the set.
 */
export function getBlockedRecipeIds(now: Date = new Date()): Set<string> {
  const active = loadActiveCorrections(now);
  const blocked = new Set<string>();
  for (const c of active) {
    if (c.type === 'restrict_recipe_ids' && c.payload?.blockedRecipeIds) {
      for (const id of c.payload.blockedRecipeIds) blocked.add(id);
    }
  }
  return blocked;
}

/**
 * Derive flags that affect filter behavior.
 */
export interface CorrectionFlags {
  blockGrainAtLunch: boolean;
  blockDairy: boolean;
  limitFruitsToDinner: boolean;
  proteinFirst: boolean;
  enforceZeroCarbDinner: boolean;
}

export function getCorrectionFlags(now: Date = new Date()): CorrectionFlags {
  const active = loadActiveCorrections(now);
  return {
    blockGrainAtLunch:     active.some((c) => c.type === 'remove_grain'),
    blockDairy:            active.some((c) => c.type === 'remove_dairy'),
    limitFruitsToDinner:   active.some((c) => c.type === 'limit_fruits'),
    proteinFirst:          active.some((c) => c.type === 'add_extra_protein'),
    enforceZeroCarbDinner: active.some((c) => c.type === 'enforce_zero_carb_dinner'),
  };
}

/**
 * Convenience: corrections newer than 24 hours that the patient hasn't acknowledged.
 * These appear as morning notification: "Sir made changes overnight".
 */
export function getUnacknowledgedRecent(): Correction[] {
  const all = readAll();
  const since = Date.now() - 24 * 60 * 60 * 1000;
  return all.filter((c) => !c.acknowledged && new Date(c.createdAt).getTime() > since);
}

/**
 * Predefined correction templates — for Sir's "common fixes" buttons.
 */
export const CORRECTION_TEMPLATES: Array<{ label: string; build: (now: Date) => Omit<Correction, 'id' | 'createdAt'> }> = [
  {
    label: 'Remove millet from lunch this week',
    build: (now) => ({
      appliesFrom: todayStr(),
      appliesUntil: toLocalDateString(new Date(now.getTime() + 7 * 86400000)), // R97-C: IST-aware local date
      type: 'remove_grain',
      note: 'Carbs trending slightly high — zero-grain trial for 7 days.',
    }),
  },
  {
    label: 'Limit fruits to dinner only (1 week)',
    build: (now) => ({
      appliesFrom: todayStr(),
      appliesUntil: toLocalDateString(new Date(now.getTime() + 7 * 86400000)), // R97-C: IST-aware local date
      type: 'limit_fruits',
      note: 'Sugar craving high — restrict fruit to dinner slot only.',
    }),
  },
  {
    label: 'Increase water target to 10 glasses',
    build: () => ({
      appliesFrom: todayStr(),
      type: 'increase_water_target',
      payload: { waterGlasses: 10 },
      note: 'Hydration low — bumped to 10 glasses/day.',
    }),
  },
  {
    label: 'Block dairy this week',
    build: (now) => ({
      appliesFrom: todayStr(),
      appliesUntil: toLocalDateString(new Date(now.getTime() + 7 * 86400000)), // R97-C: IST-aware local date
      type: 'remove_dairy',
      note: 'Trial dairy-free week — observe bloating.',
    }),
  },
  {
    label: 'Add 6 PM evening walk reminder',
    build: () => ({
      appliesFrom: todayStr(),
      type: 'add_reminder',
      payload: { reminderText: '🚶 Evening walk — 5,000 steps', reminderTime: '18:00' },
      note: 'Evening steps consistently below 5k — adding reminder.',
    }),
  },
];
