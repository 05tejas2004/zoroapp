// ─────────────────────────────────────────────────────────────────────────────
// quickAddRegistry.ts — Master list of all quick-add items the Add FAB can show.
//
// Per Dr. Srinivas (2026-05-12): "Add button should be customizable favorites —
// user pins their daily-repeated tasks (BP, sugar, water, supplements, sleep)."
//
// Each item has a field schema. The universal QuickAddModal renders based on it.
// User's pinned items live in localStorage `zoro:quickAdd:favorites`.
// ─────────────────────────────────────────────────────────────────────────────

import type { ActiveTab } from '../App';
import type { HealthMetricType } from '../types';

export type QuickAddCategory = 'meal' | 'vital' | 'symptom' | 'protocol' | 'movement' | 'sleep' | 'reflect';

export interface QuickAddField {
  id: string;
  label: string;
  type: 'number' | 'text' | 'select' | 'time';
  placeholder?: string;
  unit?: string;
  options?: { value: string; label: string }[];
  defaultValue?: string | number;
}

export interface QuickAddItem {
  id: string;
  emoji: string;
  label: { en: string; hi: string };
  category: QuickAddCategory;
  accentColor: string;
  tint: string;
  /** If set, tapping this item navigates instead of opening a modal */
  navigateTo?: ActiveTab;
  /** Modal fields if no navigateTo */
  fields?: QuickAddField[];
  /** Storage key (where to save when modal saves). Use only for non-vital data. */
  storageKey?: string;
  /** If set, save through AppContext.handleAddHealthMetric — unifies storage with Vitals + Reports. */
  metricType?: HealthMetricType;
  /** Optional formatter: combines multi-field values into a single display string (e.g. "120/80") */
  formatMetricValue?: (values: Record<string, string>) => string;
  /** Display order priority (lower = higher up in list) */
  defaultPriority: number;
  /** True if pinned by default in the FAB favorites */
  defaultPinned: boolean;
}

export const QUICK_ADD_REGISTRY: QuickAddItem[] = [
  // ─── Default-pinned (high frequency) ────────────────────────────────────
  {
    id: 'meal',
    emoji: '🍽️',
    label: { en: 'Log a Meal', hi: 'भोजन Log करें' },
    category: 'meal',
    accentColor: '#C9963A',
    tint: 'tint-gold',
    navigateTo: 'logger', // Goes to Log tab where Voice/Photo/Barcode live
    defaultPriority: 1,
    defaultPinned: true,
  },
  {
    id: 'water',
    emoji: '💧',
    label: { en: 'Water +1 Glass', hi: 'पानी +1 गिलास' },
    category: 'vital',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    storageKey: 'zoro:water:byDate',
    defaultPriority: 2,
    defaultPinned: true,
  },
  {
    id: 'weight',
    emoji: '⚖️',
    label: { en: 'Log Weight', hi: 'वज़न Log' },
    category: 'vital',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    fields: [
      { id: 'kg', label: 'Weight', type: 'number', placeholder: '72.5', unit: 'kg' },
    ],
    metricType: 'weight',
    formatMetricValue: (v) => `${v.kg} kg`,
    defaultPriority: 3,
    defaultPinned: true,
  },
  {
    id: 'bp',
    emoji: '🩸',
    label: { en: 'BP Reading', hi: 'BP रीडिंग' },
    category: 'vital',
    accentColor: '#C0392B',
    tint: 'tint-danger',
    fields: [
      { id: 'systolic', label: 'Systolic', type: 'number', placeholder: '120', unit: 'mmHg' },
      { id: 'diastolic', label: 'Diastolic', type: 'number', placeholder: '80', unit: 'mmHg' },
    ],
    metricType: 'blood_pressure',
    formatMetricValue: (v) => `${v.systolic}/${v.diastolic} mmHg`,
    defaultPriority: 4,
    defaultPinned: true,
  },
  {
    id: 'sugar',
    emoji: '🍬',
    label: { en: 'Blood Sugar', hi: 'Blood Sugar' },
    category: 'vital',
    accentColor: '#C0392B',
    tint: 'tint-danger',
    fields: [
      {
        id: 'kind', label: 'Reading type', type: 'select',
        options: [
          { value: 'fasting', label: 'Fasting (FBS)' },
          { value: 'post_meal', label: 'Post-meal (PPBS)' },
          { value: 'random', label: 'Random (RBS)' },
        ],
        defaultValue: 'fasting',
      },
      { id: 'value', label: 'Value', type: 'number', placeholder: '95', unit: 'mg/dL' },
    ],
    metricType: 'glucose',
    formatMetricValue: (v) => `${v.kind === 'fasting' ? 'FBS' : v.kind === 'post_meal' ? 'PPBS' : 'RBS'}: ${v.value} mg/dL`,
    defaultPriority: 5,
    defaultPinned: true,
  },
  {
    id: 'sleep',
    emoji: '😴',
    label: { en: 'Log Sleep', hi: 'नींद Log' },
    category: 'sleep',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    fields: [
      { id: 'hours', label: 'Hours slept', type: 'number', placeholder: '7.5', unit: 'hrs' },
      { id: 'bedtime', label: 'Bedtime', type: 'time', defaultValue: '22:00' },
    ],
    storageKey: 'zoro:sleep:byDate',
    defaultPriority: 6,
    defaultPinned: true,
  },
  {
    id: 'symptom',
    emoji: '✨',
    label: { en: 'Symptom Check-in', hi: 'लक्षण Check-in' },
    category: 'symptom',
    accentColor: '#C0392B',
    tint: 'tint-danger',
    navigateTo: 'symptoms',
    defaultPriority: 7,
    defaultPinned: true,
  },
  {
    id: 'exercise',
    emoji: '🏃',
    label: { en: 'Log Exercise', hi: 'व्यायाम Log' },
    category: 'movement',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    navigateTo: 'exercise',
    defaultPriority: 8,
    defaultPinned: true,
  },
  {
    id: 'journal',
    emoji: '✍️',
    label: { en: 'Journal Entry', hi: 'Journal' },
    category: 'reflect',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    navigateTo: 'journal',
    defaultPriority: 9,
    defaultPinned: true,
  },

  // ─── Available to pin (not default) ──────────────────────────────────────
  {
    id: 'supplement',
    emoji: '💊',
    label: { en: 'Supplement Taken', hi: 'Supplement लिया' },
    category: 'protocol',
    accentColor: '#3D7A52',
    tint: 'tint-forest',
    fields: [
      { id: 'name', label: 'Supplement', type: 'text', placeholder: 'Vitamin D, Magnesium, etc.' },
      { id: 'dose', label: 'Dose', type: 'text', placeholder: '500 mg' },
    ],
    storageKey: 'zoro:supplements:log',
    defaultPriority: 10,
    defaultPinned: false,
  },
  {
    id: 'craving',
    emoji: '🍰',
    label: { en: 'Craving Log', hi: 'Craving' },
    category: 'symptom',
    accentColor: '#C9963A',
    tint: 'tint-gold',
    navigateTo: 'cravings',
    defaultPriority: 11,
    defaultPinned: false,
  },
  {
    id: 'lab_report',
    emoji: '📋',
    label: { en: 'Upload Lab Report', hi: 'Lab Report Upload' },
    category: 'vital',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    navigateTo: 'medical_receipts',
    defaultPriority: 12,
    defaultPinned: false,
  },
  {
    id: 'progress_photo',
    emoji: '📷',
    label: { en: 'Progress Photo', hi: 'Progress Photo' },
    category: 'vital',
    accentColor: '#3D7A52',
    tint: 'tint-forest',
    navigateTo: 'progress',
    defaultPriority: 13,
    defaultPinned: false,
  },
  {
    id: 'kashay',
    emoji: '🍵',
    label: { en: 'Green Kashay', hi: 'Green Kashay' },
    category: 'protocol',
    accentColor: '#3D7A52',
    tint: 'tint-forest',
    storageKey: 'zoro:protocol:kashay',
    defaultPriority: 14,
    defaultPinned: false,
  },
  {
    id: 'ash_gourd',
    emoji: '🌅',
    label: { en: 'Ash Gourd Juice', hi: 'राख कद्दू रस' },
    category: 'protocol',
    accentColor: '#C9963A',
    tint: 'tint-gold',
    storageKey: 'zoro:protocol:ashGourd',
    defaultPriority: 15,
    defaultPinned: false,
  },
  {
    id: 'probiotic_milk',
    emoji: '🥛',
    label: { en: 'Probiotic Milk', hi: 'Probiotic Milk' },
    category: 'protocol',
    accentColor: '#C0392B',
    tint: 'tint-danger',
    storageKey: 'zoro:protocol:probioticMilk',
    defaultPriority: 16,
    defaultPinned: false,
  },
  {
    id: 'walk',
    emoji: '🚶',
    label: { en: 'Walk Done', hi: 'Walk हो गई' },
    category: 'movement',
    accentColor: '#3D7A52',
    tint: 'tint-forest',
    fields: [
      { id: 'minutes', label: 'Duration (min)', type: 'number', placeholder: '15', unit: 'min' },
    ],
    storageKey: 'zoro:protocol:walk',
    defaultPriority: 17,
    defaultPinned: false,
  },
  {
    id: 'pranayama',
    emoji: '🧘',
    label: { en: 'Pranayama Done', hi: 'प्राणायाम हो गया' },
    category: 'movement',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    fields: [
      { id: 'minutes', label: 'Duration (min)', type: 'number', placeholder: '10', unit: 'min' },
    ],
    storageKey: 'zoro:protocol:pranayama',
    defaultPriority: 18,
    defaultPinned: false,
  },

  // ─── Daily-tracked metrics (manual entry — available to pin) ─────────────
  {
    id: 'heart_rate',
    emoji: '❤️',
    label: { en: 'Heart Rate', hi: 'दिल की धड़कन' },
    category: 'vital',
    accentColor: '#C0392B',
    tint: 'tint-danger',
    fields: [
      { id: 'bpm', label: 'Heart Rate', type: 'number', placeholder: '72', unit: 'bpm' },
    ],
    metricType: 'heart_rate',
    formatMetricValue: (v) => `${v.bpm} bpm`,
    defaultPriority: 19,
    defaultPinned: false,
  },
  {
    id: 'temperature',
    emoji: '🌡️',
    label: { en: 'Body Temperature', hi: 'शरीर का तापमान' },
    category: 'vital',
    accentColor: '#C9963A',
    tint: 'tint-gold',
    fields: [
      {
        id: 'unit', label: 'Unit', type: 'select',
        options: [
          { value: 'F', label: '°F (Fahrenheit)' },
          { value: 'C', label: '°C (Celsius)' },
        ],
        defaultValue: 'F',
      },
      { id: 'value', label: 'Temperature', type: 'number', placeholder: '98.6' },
    ],
    metricType: 'temperature',
    formatMetricValue: (v) => `${v.value} °${v.unit}`,
    defaultPriority: 20,
    defaultPinned: false,
  },
  {
    id: 'spo2',
    emoji: '🫁',
    label: { en: 'Oxygen (SpO2)', hi: 'ऑक्सीजन (SpO2)' },
    category: 'vital',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    fields: [
      { id: 'pct', label: 'SpO2', type: 'number', placeholder: '98', unit: '%' },
    ],
    metricType: 'spo2',
    formatMetricValue: (v) => `${v.pct}%`,
    defaultPriority: 21,
    defaultPinned: false,
  },
  {
    id: 'waist',
    emoji: '📏',
    label: { en: 'Waist Circumference', hi: 'कमर का माप' },
    category: 'vital',
    accentColor: '#2D5A3D',
    tint: 'tint-forest',
    fields: [
      {
        id: 'unit', label: 'Unit', type: 'select',
        options: [
          { value: 'cm', label: 'cm' },
          { value: 'in', label: 'inches' },
        ],
        defaultValue: 'cm',
      },
      { id: 'value', label: 'Waist', type: 'number', placeholder: '85' },
    ],
    metricType: 'waist',
    formatMetricValue: (v) => `${v.value} ${v.unit}`,
    defaultPriority: 22,
    defaultPinned: false,
  },
  {
    id: 'bowel',
    emoji: '💩',
    label: { en: 'Bowel Movement', hi: 'मल त्याग' },
    category: 'vital',
    accentColor: '#7A5A20',
    tint: 'tint-gold-dark',
    fields: [
      {
        id: 'type', label: 'Type (Bristol Scale)', type: 'select',
        options: [
          { value: '1', label: 'Type 1 — hard lumps (constipated)' },
          { value: '2', label: 'Type 2 — lumpy sausage' },
          { value: '3', label: 'Type 3 — cracked sausage' },
          { value: '4', label: 'Type 4 — smooth sausage (ideal)' },
          { value: '5', label: 'Type 5 — soft blobs' },
          { value: '6', label: 'Type 6 — mushy' },
          { value: '7', label: 'Type 7 — liquid (diarrhea)' },
        ],
        defaultValue: '4',
      },
      { id: 'count', label: 'Times today', type: 'number', placeholder: '1' },
    ],
    metricType: 'bowel',
    formatMetricValue: (v) => `Type ${v.type} · ${v.count}x`,
    defaultPriority: 23,
    defaultPinned: false,
  },
];

export const STORAGE_KEY_FAVORITES = 'zoro:quickAdd:favorites';

export function loadPinnedFavorites(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FAVORITES);
    if (raw) return JSON.parse(raw);
  } catch {}
  // Default to all items where defaultPinned === true
  return QUICK_ADD_REGISTRY.filter(i => i.defaultPinned).map(i => i.id);
}

export function savePinnedFavorites(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(ids));
  } catch {}
}

export function getItem(id: string): QuickAddItem | undefined {
  return QUICK_ADD_REGISTRY.find(i => i.id === id);
}
