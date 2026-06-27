// ─────────────────────────────────────────────────────────────────────────────
// dailyLogStorage.ts — Persist patient's evening daily log.
//
// Sir's directive (2026-05-16): foundation for the daily corrections loop.
// Patient logs once at 8 PM · Sir sees on coach dashboard · corrections feed
// back into next day's filter engine.
//
// All local · zero API · deterministic.
// ─────────────────────────────────────────────────────────────────────────────

import type { TodaysPlate } from './todaysPlateStorage';
import type { MacroBreakdown } from '../services/plateMacroEstimator';
import { toLocalDateString } from './dateUtils';

export type AdherenceLevel = 'yes' | 'partial' | 'no';
export type CravingsLevel = 'none' | 'mild' | 'strong';
export type WorkoutDone = 'morning' | 'evening' | 'both' | 'none';

export interface DailyLogEntry {
  date: string;                      // 'YYYY-MM-DD'
  mealsAsPlanned: AdherenceLevel;
  mood: number;                       // 1-10
  symptoms: string[];                 // canonical symptom IDs (⚡, 😴, 🌀, etc.)
  waterGlasses: number;
  sleepHours: number;
  bedtime?: string;                   // 'HH:mm'
  steps?: number;                     // optional — autofill from fitness data when available
  workoutDone: WorkoutDone;
  cravings: CravingsLevel;
  noteToCoach: string;
  plateSnapshot?: TodaysPlate;        // copy of TodaysPlate at log time
  macrosConsumed?: MacroBreakdown;    // computed once at log time
  savedAt: string;                    // ISO timestamp
}

const STORAGE_KEY = 'zoro:dailyLogs';

function todayStr(): string {
  // Patch R73 (H10): use IST/local date — daily logs are anchored to the
  // user's perceived "today", not UTC's "today".
  return toLocalDateString();
}

function readAll(): Record<string, DailyLogEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAll(logs: Record<string, DailyLogEntry>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  } catch { /* ignore */ }
}

/**
 * Load today's log (if filed), else returns undefined.
 */
export function loadTodaysLog(): DailyLogEntry | undefined {
  return readAll()[todayStr()];
}

/**
 * Load log for a specific date.
 */
export function loadLogForDate(date: string): DailyLogEntry | undefined {
  return readAll()[date];
}

/**
 * Save (or overwrite) today's log.
 */
export function saveTodaysLog(entry: Omit<DailyLogEntry, 'date' | 'savedAt'>): DailyLogEntry {
  const all = readAll();
  const full: DailyLogEntry = {
    ...entry,
    date: todayStr(),
    savedAt: new Date().toISOString(),
  };
  all[full.date] = full;
  writeAll(all);
  return full;
}

/**
 * Load last N days of logs (newest first).
 */
export function loadRecentLogs(daysBack: number = 7): DailyLogEntry[] {
  const all = readAll();
  const today = new Date();
  const out: DailyLogEntry[] = [];
  for (let i = 0; i < daysBack; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    // Patch R73 (H10): IST/local-aware date string
    const dateStr = toLocalDateString(d);
    if (all[dateStr]) out.push(all[dateStr]);
  }
  return out;
}

/**
 * Adherence summary for last N days.
 * Returns counts + average mood, water, sleep.
 */
export interface AdherenceSummary {
  daysLogged: number;
  daysTracked: number;
  mealsAdherence: { yes: number; partial: number; no: number };
  avgMood: number;
  avgWater: number;
  avgSleep: number;
  cravingsHigh: number;          // days with 'strong' cravings
  workoutDays: number;           // days with any workout
  symptomsByEmoji: Record<string, number>;
}

export function summarizeRecent(daysBack: number = 7): AdherenceSummary {
  const logs = loadRecentLogs(daysBack);
  const sum: AdherenceSummary = {
    daysLogged: logs.length,
    daysTracked: daysBack,
    mealsAdherence: { yes: 0, partial: 0, no: 0 },
    avgMood: 0,
    avgWater: 0,
    avgSleep: 0,
    cravingsHigh: 0,
    workoutDays: 0,
    symptomsByEmoji: {},
  };
  if (logs.length === 0) return sum;

  let totMood = 0, totWater = 0, totSleep = 0;
  for (const l of logs) {
    sum.mealsAdherence[l.mealsAsPlanned] += 1;
    totMood += l.mood;
    totWater += l.waterGlasses;
    totSleep += l.sleepHours;
    if (l.cravings === 'strong') sum.cravingsHigh += 1;
    if (l.workoutDone !== 'none') sum.workoutDays += 1;
    for (const sym of l.symptoms) {
      sum.symptomsByEmoji[sym] = (sum.symptomsByEmoji[sym] || 0) + 1;
    }
  }
  sum.avgMood  = +(totMood  / logs.length).toFixed(1);
  sum.avgWater = +(totWater / logs.length).toFixed(1);
  sum.avgSleep = +(totSleep / logs.length).toFixed(1);
  return sum;
}
