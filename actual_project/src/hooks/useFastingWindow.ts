import { useState, useEffect, useMemo, useCallback } from 'react';
import type { DailyLogs } from '../types';

const STORAGE_KEY = 'zoro:fasting:lastMealTime';
const CLEARED_KEY = 'zoro:fasting:clearedAt';        // Tombstone — set by clearFast(), prevents auto-resurrect from dailyLogs
const LEGACY_STORAGE_KEY = 'zoro_last_meal_time'; // Pre-PWA key, kept for one-time migration

// One-time migration on module load: copy legacy key into new namespaced key, then drop legacy.
if (typeof window !== 'undefined') {
  try {
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy && !localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, legacy);
    }
    if (legacy) localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export interface FastStage {
  id: string;
  minHours: number;
  maxHours: number;
  name: { en: string; hi: string; te: string; kn: string };
  benefit: { en: string; hi: string; te: string; kn: string };
  color: string;       // hex
  bgClass: string;     // tailwind tint class
  icon: string;        // emoji used as fallback / accent
}

// Stages from book / IF science — aligned with "Heal From The Root" metabolic windows
export const FAST_STAGES: FastStage[] = [
  {
    id: 'digesting',
    minHours: 0,
    maxHours: 3,
    name: { en: 'Digesting', hi: 'पाचन चरण', te: 'జీర్ణం అవుతోంది', kn: 'ಜೀರ್ಣಕ್ರಿಯೆ' },
    benefit: {
      en: 'Body is processing the last meal. Blood glucose elevated; insulin active.',
      hi: 'शरीर पिछले भोजन को process कर रहा है। Blood glucose ऊँचा; insulin सक्रिय।',
      te: 'శరీరం చివరి భోజనాన్ని జీర్ణిస్తోంది. Blood glucose ఎక్కువగా ఉంది; insulin సక్రియంగా ఉంది.',
      kn: 'ದೇಹ ಕೊನೆಯ ಊಟವನ್ನು ಜೀರ್ಣಿಸುತ್ತಿದೆ. Blood glucose ಹೆಚ್ಚಿದೆ; insulin ಸಕ್ರಿಯ.',
    },
    color: '#2D5A3D',
    bgClass: 'tint-forest',
    icon: '🍽️',
  },
  {
    id: 'insulin_dropping',
    minHours: 3,
    maxHours: 8,
    name: { en: 'Insulin Dropping', hi: 'Insulin गिर रहा', te: 'Insulin తగ్గుతోంది', kn: 'Insulin ಇಳಿಯುತ್ತಿದೆ' },
    benefit: {
      en: 'Insulin levels falling. Body switching from storage to maintenance mode.',
      hi: 'Insulin गिर रहा है। शरीर storage से maintenance mode में जा रहा है।',
      te: 'Insulin స్థాయులు తగ్గుతున్నాయి. శరీరం storage నుండి maintenance mode కి మారుతోంది.',
      kn: 'Insulin ಮಟ್ಟ ಇಳಿಯುತ್ತಿದೆ. ದೇಹ storage ನಿಂದ maintenance mode ಗೆ ಬದಲಾಗುತ್ತಿದೆ.',
    },
    color: '#3D7A52',
    bgClass: 'tint-forest',
    icon: '⏳',
  },
  {
    id: 'glycogen_depleting',
    minHours: 8,
    maxHours: 12,
    name: { en: 'Glycogen Depleting', hi: 'Glycogen खत्म हो रहा', te: 'Glycogen అయిపోతోంది', kn: 'Glycogen ಖರ್ಚಾಗುತ್ತಿದೆ' },
    benefit: {
      en: 'Liver glycogen stores running low. Body preparing to switch to fat for fuel.',
      hi: 'Liver का glycogen कम हो रहा। शरीर वसा को ईंधन बनाने की तैयारी में।',
      te: 'Liver glycogen నిల్వలు తగ్గుతున్నాయి. శరీరం కొవ్వును ఇంధనంగా వాడటానికి సిద్ధమవుతోంది.',
      kn: 'Liver glycogen ಸಂಗ್ರಹ ಕಡಿಮೆಯಾಗುತ್ತಿದೆ. ದೇಹ ಕೊಬ್ಬನ್ನು ಇಂಧನವಾಗಿ ಬಳಸಲು ಸಿದ್ಧವಾಗುತ್ತಿದೆ.',
    },
    color: '#3D7A52',
    bgClass: 'tint-forest',
    icon: '🔋',
  },
  {
    id: 'fat_burning',
    minHours: 12,
    maxHours: 14,
    name: { en: 'Fat Burning Active', hi: 'वसा जलना शुरू', te: 'కొవ్వు దహనం', kn: 'ಕೊಬ್ಬು ದಹನ' },
    benefit: {
      en: 'Body now using stored fat as primary fuel. Ketone production starting.',
      hi: 'अब शरीर जमा हुई वसा को प्रमुख ईंधन बना रहा है। Ketones बनने शुरू।',
      te: 'శరీరం ఇప్పుడు నిల్వ ఉన్న కొవ్వును ప్రధాన ఇంధనంగా వాడుతోంది. Ketone ఉత్పత్తి మొదలైంది.',
      kn: 'ದೇಹ ಈಗ ಸಂಗ್ರಹಿತ ಕೊಬ್ಬನ್ನು ಪ್ರಧಾನ ಇಂಧನವಾಗಿ ಬಳಸುತ್ತಿದೆ. Ketone ಉತ್ಪಾದನೆ ಆರಂಭ.',
    },
    color: '#27AE60',
    bgClass: 'tint-success',
    icon: '🔥',
  },
  {
    id: 'autophagy_starting',
    minHours: 14,
    maxHours: 16,
    name: { en: 'Autophagy Starting', hi: 'Autophagy शुरू', te: 'Autophagy మొదలైంది', kn: 'Autophagy ಆರಂಭ' },
    benefit: {
      en: 'Cellular cleanup begins. Damaged proteins and organelles being recycled. This is the book\'s key healing window.',
      hi: 'Cellular सफाई शुरू। टूटे प्रोटीन और organelles recycle हो रहे। यह book का key healing window है।',
      te: 'Cellular శుభ్రత మొదలైంది. దెబ్బతిన్న proteins మరియు organelles recycle అవుతున్నాయి. ఇది book యొక్క key healing window.',
      kn: 'Cellular ಶುದ್ಧೀಕರಣ ಆರಂಭ. ಹಾನಿಗೊಳಗಾದ proteins ಮತ್ತು organelles recycle ಆಗುತ್ತಿದೆ. ಇದು book ನ key healing window.',
    },
    color: '#C9963A',
    bgClass: 'tint-gold',
    icon: '✨',
  },
  {
    id: 'deep_autophagy',
    minHours: 16,
    maxHours: 18,
    name: { en: 'Deep Autophagy', hi: 'गहरी Autophagy', te: 'లోతైన Autophagy', kn: 'ಆಳ Autophagy' },
    benefit: {
      en: 'Peak autophagy. Liver detox accelerated. Insulin resistance reversing.',
      hi: 'चरम Autophagy। Liver detox तेज़। Insulin resistance ठीक हो रही।',
      te: 'గరిష్ఠ Autophagy. Liver detox వేగంగా జరుగుతోంది. Insulin resistance తగ్గుతోంది.',
      kn: 'ಗರಿಷ್ಠ Autophagy. Liver detox ವೇಗವಾಗಿ ಆಗುತ್ತಿದೆ. Insulin resistance ಕಡಿಮೆಯಾಗುತ್ತಿದೆ.',
    },
    color: '#E67E22',
    bgClass: 'tint-warning',
    icon: '🌟',
  },
  {
    id: 'gh_surge',
    minHours: 18,
    maxHours: 24,
    name: { en: 'Growth Hormone Surge', hi: 'Growth Hormone का चरम', te: 'Growth Hormone స్రావం', kn: 'Growth Hormone ಏರಿಕೆ' },
    benefit: {
      en: 'Growth hormone rises 5x. Muscle preservation while fat burning. Brain BDNF up.',
      hi: 'Growth hormone 5× बढ़ता है। वसा जलते हुए मांसपेशी सुरक्षित। मस्तिष्क BDNF बढ़ा।',
      te: 'Growth hormone 5× పెరుగుతుంది. కొవ్వు దహనంతో కండరాలు సురక్షితంగా ఉంటాయి. Brain BDNF పెరిగింది.',
      kn: 'Growth hormone 5× ಹೆಚ್ಚಾಗುತ್ತದೆ. ಕೊಬ್ಬು ಸುಡುವಾಗ ಸ್ನಾಯು ಸಂರಕ್ಷಿಸಲ್ಪಡುತ್ತದೆ. Brain BDNF ಹೆಚ್ಚಿದೆ.',
    },
    color: '#C0392B',
    bgClass: 'tint-danger',
    icon: '💪',
  },
  {
    id: 'extended',
    minHours: 24,
    maxHours: 999,
    name: { en: 'Extended Fast', hi: 'विस्तारित उपवास', te: 'విస్తారిత ఉపవాసం', kn: 'ದೀರ್ಘ ಉಪವಾಸ' },
    benefit: {
      en: 'Stem cell regeneration. Deep immune reset. Stop only under physician supervision.',
      hi: 'Stem cell पुनर्जनन। गहरा immune reset। डॉक्टर की निगरानी में ही रोकें।',
      te: 'Stem cell పునరుత్పత్తి. Immune system reset. వైద్యుని పర్యవేక్షణలో మాత్రమే ఆపండి.',
      kn: 'Stem cell ಪುನರುತ್ಪಾದನೆ. Immune reset. ವೈದ್ಯರ ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ ಮಾತ್ರ ನಿಲ್ಲಿಸಿ.',
    },
    color: '#2D5A3D',
    bgClass: 'tint-forest',
    icon: '🌌',
  },
];

export interface FastingState {
  hours: number;                      // total hours since last meal (decimal)
  hoursWhole: number;                 // whole hours
  minutes: number;                    // minutes within current hour
  stage: FastStage;
  nextStage: FastStage | null;
  hoursUntilNextStage: number;        // hours until next milestone
  progressInStage: number;            // 0-1 within current stage
  isActive: boolean;                  // false if no fast started
  startedAt: Date | null;
}

function readLastMealTime(): Date | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const d = new Date(stored);
    return isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
}

function writeLastMealTime(d: Date | null) {
  try {
    if (d) localStorage.setItem(STORAGE_KEY, d.toISOString());
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function readClearedAt(): Date | null {
  try {
    const s = localStorage.getItem(CLEARED_KEY);
    if (!s) return null;
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
}

function writeClearedAt(d: Date | null) {
  try {
    if (d) localStorage.setItem(CLEARED_KEY, d.toISOString());
    else localStorage.removeItem(CLEARED_KEY);
  } catch {
    /* ignore */
  }
}

// Find most recent log timestamp from dailyLogs (if user hasn't manually marked)
function findMostRecentLogTime(dailyLogs: DailyLogs): Date | null {
  const dates = Object.keys(dailyLogs).sort().reverse();
  for (const d of dates) {
    const meals = dailyLogs[d];
    if (meals && meals.length > 0) {
      // We don't have per-meal timestamps in the existing model — use end-of-day
      // as conservative estimate (better than nothing)
      const date = new Date(`${d}T20:00:00`); // assume 8 PM
      if (!isNaN(date.getTime())) return date;
    }
  }
  return null;
}

function getStage(hours: number): FastStage {
  return FAST_STAGES.find((s) => hours >= s.minHours && hours < s.maxHours) || FAST_STAGES[FAST_STAGES.length - 1];
}

export function useFastingWindow(dailyLogs: DailyLogs): FastingState & {
  markMealNow: () => void;
  clearFast: () => void;
  setMealTime: (d: Date) => void;
} {
  const [lastMealTime, setLastMealTime] = useState<Date | null>(() => {
    // Priority: manual override (localStorage) > most recent log (skipped if cleared tombstone is newer)
    const manual = readLastMealTime();
    if (manual) return manual;
    const fromLogs = findMostRecentLogTime(dailyLogs);
    if (!fromLogs) return null;
    const clearedAt = readClearedAt();
    return clearedAt && clearedAt.getTime() > fromLogs.getTime() ? null : fromLogs;
  });
  const [now, setNow] = useState(new Date());

  // Update "now" every 30 seconds for live counter
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  // Sync if dailyLogs change (new meal logged elsewhere) — but only if:
  //  (a) no manual override stored, and
  //  (b) the candidate log is NEWER than any clearFast() tombstone.
  // Without (b), pressing Reset would immediately re-resurrect the fast from old logs.
  useEffect(() => {
    const stored = readLastMealTime();
    if (stored) return;
    const fromLogs = findMostRecentLogTime(dailyLogs);
    if (!fromLogs) return;
    const clearedAt = readClearedAt();
    if (clearedAt && clearedAt.getTime() >= fromLogs.getTime()) return;
    if (!lastMealTime || fromLogs.getTime() !== lastMealTime.getTime()) {
      setLastMealTime(fromLogs);
    }
  }, [dailyLogs, lastMealTime]);

  const state = useMemo<FastingState>(() => {
    if (!lastMealTime) {
      return {
        hours: 0,
        hoursWhole: 0,
        minutes: 0,
        stage: FAST_STAGES[0],
        nextStage: FAST_STAGES[1],
        hoursUntilNextStage: 0,
        progressInStage: 0,
        isActive: false,
        startedAt: null,
      };
    }

    const diffMs = now.getTime() - lastMealTime.getTime();
    const hours = Math.max(0, diffMs / (1000 * 60 * 60));
    const hoursWhole = Math.floor(hours);
    const minutes = Math.floor((hours - hoursWhole) * 60);
    const stage = getStage(hours);
    const stageIdx = FAST_STAGES.indexOf(stage);
    const nextStage = stageIdx >= 0 && stageIdx < FAST_STAGES.length - 1 ? FAST_STAGES[stageIdx + 1] : null;
    const hoursUntilNextStage = nextStage ? nextStage.minHours - hours : 0;
    const stageSpan = stage.maxHours - stage.minHours;
    const progressInStage = stageSpan > 0 ? Math.min(1, (hours - stage.minHours) / stageSpan) : 0;

    return {
      hours,
      hoursWhole,
      minutes,
      stage,
      nextStage,
      hoursUntilNextStage,
      progressInStage,
      isActive: hours > 0,
      startedAt: lastMealTime,
    };
  }, [lastMealTime, now]);

  const markMealNow = useCallback(() => {
    const d = new Date();
    writeLastMealTime(d);
    writeClearedAt(null); // a new meal supersedes any prior reset
    setLastMealTime(d);
  }, []);

  const clearFast = useCallback(() => {
    writeLastMealTime(null);
    writeClearedAt(new Date()); // tombstone — prevents dailyLogs re-resurrection
    setLastMealTime(null);
  }, []);

  const setMealTime = useCallback((d: Date) => {
    writeLastMealTime(d);
    writeClearedAt(null);
    setLastMealTime(d);
  }, []);

  return { ...state, markMealNow, clearFast, setMealTime };
}
