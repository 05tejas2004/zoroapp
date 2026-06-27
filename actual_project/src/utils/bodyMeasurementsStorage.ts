// ─────────────────────────────────────────────────────────────────────────────
// bodyMeasurementsStorage.ts — Local storage for body measurements + sleep + mood.
//
// All data stored in localStorage under keyed namespaces.
// No API calls. No external services.
// ─────────────────────────────────────────────────────────────────────────────

const STORAGE_KEYS = {
  bodyMeasurements: 'zoro:body_measurements_v1',
  sleepLogs: 'zoro:sleep_logs_v1',
  moodLogs: 'zoro:mood_logs_v1',
};

// ─── BODY MEASUREMENTS ────────────────────────────────────────────────

export interface BodyMeasurementEntry {
  id: string;
  date: string; // YYYY-MM-DD
  /** All measurements in centimeters (or kg for weight). */
  weight?: number;     // kg
  waist?: number;      // cm
  hip?: number;        // cm
  chest?: number;      // cm
  neck?: number;       // cm
  bicep?: number;      // cm
  thigh?: number;      // cm
  calf?: number;       // cm
  bodyFatPercent?: number;
  notes?: string;
}

export function loadBodyMeasurements(): BodyMeasurementEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.bodyMeasurements);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBodyMeasurement(entry: Omit<BodyMeasurementEntry, 'id'>): BodyMeasurementEntry {
  const all = loadBodyMeasurements();
  const id = `bm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const newEntry: BodyMeasurementEntry = { ...entry, id };
  all.push(newEntry);
  // Sort by date descending
  all.sort((a, b) => b.date.localeCompare(a.date));
  localStorage.setItem(STORAGE_KEYS.bodyMeasurements, JSON.stringify(all));
  return newEntry;
}

export function deleteBodyMeasurement(id: string): void {
  const all = loadBodyMeasurements().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.bodyMeasurements, JSON.stringify(all));
}

// ─── SLEEP LOGS ───────────────────────────────────────────────────────

export interface SleepLogEntry {
  id: string;
  date: string;        // YYYY-MM-DD (date of waking)
  bedtime?: string;    // HH:mm — previous night
  wakeTime?: string;   // HH:mm — this morning
  hoursSlept?: number; // computed or manually entered
  quality: 1 | 2 | 3 | 4 | 5; // 1=very poor, 5=excellent
  /** Did patient wake during night? */
  wakeUps?: number;
  /** Sleep aid used? */
  aid?: string;
  notes?: string;
}

export function loadSleepLogs(): SleepLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.sleepLogs);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSleepLog(entry: Omit<SleepLogEntry, 'id'>): SleepLogEntry {
  const all = loadSleepLogs();
  const id = `sleep-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const newEntry: SleepLogEntry = { ...entry, id };
  all.push(newEntry);
  all.sort((a, b) => b.date.localeCompare(a.date));
  localStorage.setItem(STORAGE_KEYS.sleepLogs, JSON.stringify(all));
  return newEntry;
}

export function deleteSleepLog(id: string): void {
  const all = loadSleepLogs().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.sleepLogs, JSON.stringify(all));
}

// ─── MOOD LOGS ────────────────────────────────────────────────────────

export type MoodValue = 'excellent' | 'good' | 'neutral' | 'low' | 'very_low';

export const MOOD_OPTIONS: { value: MoodValue; label: string; emoji: string; color: string }[] = [
  { value: 'excellent', label: 'Excellent', emoji: '😄', color: '#27AE60' },
  { value: 'good', label: 'Good', emoji: '🙂', color: '#3D7A52' },
  { value: 'neutral', label: 'Neutral', emoji: '😐', color: '#C9963A' },
  { value: 'low', label: 'Low', emoji: '😕', color: '#E67E22' },
  { value: 'very_low', label: 'Very Low', emoji: '😢', color: '#C0392B' },
];

export interface MoodLogEntry {
  id: string;
  date: string;       // YYYY-MM-DD
  mood: MoodValue;
  energy: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  triggers?: string[]; // optional tags: 'stress', 'argument', 'good sleep', etc.
}

export function loadMoodLogs(): MoodLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.moodLogs);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveMoodLog(entry: Omit<MoodLogEntry, 'id'>): MoodLogEntry {
  const all = loadMoodLogs();
  const id = `mood-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const newEntry: MoodLogEntry = { ...entry, id };
  all.push(newEntry);
  all.sort((a, b) => b.date.localeCompare(a.date));
  localStorage.setItem(STORAGE_KEYS.moodLogs, JSON.stringify(all));
  return newEntry;
}

export function deleteMoodLog(id: string): void {
  const all = loadMoodLogs().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.moodLogs, JSON.stringify(all));
}

/**
 * Get mood log for a specific date (or undefined if no log).
 */
export function getMoodForDate(date: string): MoodLogEntry | undefined {
  return loadMoodLogs().find((e) => e.date === date);
}
