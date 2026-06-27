import { useState, useEffect, useCallback, useMemo } from 'react';
import { toLocalDateString } from '../utils/dateUtils';

const STORAGE_KEY = 'zoro:symptoms:byDate';

export type SymptomKey =
  | 'energy'
  | 'sleep_quality'
  | 'digestion'
  | 'brain_fog'
  | 'cravings'
  | 'joint_pain'
  | 'mood'
  | 'skin_clarity';

export interface SymptomDef {
  key: SymptomKey;
  emoji: string;
  // Rule 12 (2026-06-07): all 4 languages required
  label: { en: string; hi: string; te: string; kn: string };
  description: { en: string; hi: string; te: string; kn: string };
  // 1 = worst, 5 = best — except cravings/joint_pain where lower is better (we'll invert in UI)
  scale: { 1: string; 2: string; 3: string; 4: string; 5: string };
  // If true, LOWER number = BETTER (cravings, joint_pain) — UI will show "1 = none, 5 = severe"
  inverted: boolean;
}

export const SYMPTOM_DEFS: SymptomDef[] = [
  {
    key: 'energy',
    emoji: '⚡',
    label: { en: 'Energy', hi: 'ऊर्जा', te: 'శక్తి', kn: 'ಶಕ್ತಿ' },
    description: { en: 'How energized you felt today (1=exhausted, 5=peak)', hi: 'आज कितनी ऊर्जा (1=थका, 5=चरम)', te: 'ఈరోజు శక్తి ఎంత (1=అలసిన, 5=గరిష్ఠం)', kn: 'ಇಂದು ಶಕ್ತಿ ಎಷ್ಟು (1=ದಣಿದ, 5=ಗರಿಷ್ಠ)' },
    scale: { 1: 'Exhausted', 2: 'Tired', 3: 'OK', 4: 'Good', 5: 'Peak' },
    inverted: false,
  },
  {
    key: 'sleep_quality',
    emoji: '🌙',
    label: { en: 'Sleep Quality', hi: 'नींद की quality', te: 'నిద్ర నాణ్యత', kn: 'ನಿದ್ರೆಯ ಗುಣಮಟ್ಟ' },
    description: { en: 'Last night\'s sleep (1=insomnia, 5=deep restful)', hi: 'पिछली रात की नींद (1=बेचैन, 5=गहरी)', te: 'నిన్న రాత్రి నిద్ర (1=నిద్రలేమి, 5=గాఢ నిద్ర)', kn: 'ನಿನ್ನೆ ರಾತ್ರಿ ನಿದ್ರೆ (1=ನಿದ್ರಾಹೀನತೆ, 5=ಗಾಢ ನಿದ್ರೆ)' },
    scale: { 1: 'Insomnia', 2: 'Broken', 3: 'OK', 4: 'Good', 5: 'Deep & restful' },
    inverted: false,
  },
  {
    key: 'digestion',
    emoji: '🫃',
    label: { en: 'Digestion', hi: 'पाचन', te: 'జీర్ణం', kn: 'ಜೀರ್ಣಕ್ರಿಯೆ' },
    description: { en: 'How your gut felt today (1=bloated/painful, 5=smooth)', hi: 'आज पेट कैसा था (1=भारी/दर्द, 5=साफ)', te: 'ఈరోజు పేగు ఎలా అనిపించింది (1=ఉబ్బరం/నొప్పి, 5=సజావు)', kn: 'ಇಂದು ಕರುಳು ಹೇಗೆ (1=ಉಬ್ಬರ/ನೋವು, 5=ಸರಾಗ)' },
    scale: { 1: 'Bloated', 2: 'Gassy', 3: 'OK', 4: 'Good', 5: 'Smooth' },
    inverted: false,
  },
  {
    key: 'brain_fog',
    emoji: '🧠',
    label: { en: 'Mental Clarity', hi: 'मानसिक स्पष्टता', te: 'మానసిక స్పష్టత', kn: 'ಮಾನಸಿಕ ಸ್ಪಷ್ಟತೆ' },
    description: { en: 'How clear your thinking was (1=heavy fog, 5=sharp)', hi: 'सोच कितनी साफ (1=धुंध, 5=तेज़)', te: 'ఆలోచన ఎంత స్పష్టంగా ఉంది (1=మంచు, 5=తీక్ష్ణం)', kn: 'ಆಲೋಚನೆ ಎಷ್ಟು ಸ್ಪಷ್ಟ (1=ಮಂಜು, 5=ತೀಕ್ಷ್ಣ)' },
    scale: { 1: 'Heavy fog', 2: 'Cloudy', 3: 'OK', 4: 'Clear', 5: 'Razor sharp' },
    inverted: false,
  },
  {
    key: 'cravings',
    emoji: '🍰',
    label: { en: 'Sugar/Carb Cravings', hi: 'मीठा/Carb की cravings', te: 'చక్కెర/Carb కోరికలు', kn: 'ಸಕ್ಕರೆ/Carb ಬಯಕೆ' },
    description: { en: 'Cravings intensity (1=none, 5=severe)', hi: 'Cravings कितनी (1=कोई नहीं, 5=तीव्र)', te: 'కోరికల తీవ్రత (1=లేదు, 5=తీవ్రం)', kn: 'ಬಯಕೆಯ ತೀವ್ರತೆ (1=ಇಲ್ಲ, 5=ತೀವ್ರ)' },
    scale: { 1: 'None', 2: 'Mild', 3: 'Moderate', 4: 'Strong', 5: 'Severe' },
    inverted: true,
  },
  {
    key: 'joint_pain',
    emoji: '🦴',
    label: { en: 'Joint/Body Pain', hi: 'जोड़ों/शरीर का दर्द', te: 'కీళ్ళ/శరీర నొప్పి', kn: 'ಕೀಲು/ದೇಹ ನೋವು' },
    description: { en: 'Pain level (1=none, 5=severe)', hi: 'दर्द कितना (1=कोई नहीं, 5=तीव्र)', te: 'నొప్పి స్థాయి (1=లేదు, 5=తీవ్రం)', kn: 'ನೋವಿನ ಮಟ್ಟ (1=ಇಲ್ಲ, 5=ತೀವ್ರ)' },
    scale: { 1: 'None', 2: 'Mild', 3: 'Moderate', 4: 'Strong', 5: 'Severe' },
    inverted: true,
  },
  {
    key: 'mood',
    emoji: '😊',
    label: { en: 'Mood', hi: 'मनोदशा', te: 'మనస్థితి', kn: 'ಮನಸ್ಸಿನ ಸ್ಥಿತಿ' },
    description: { en: 'Emotional state (1=low, 5=upbeat)', hi: 'मन कैसा (1=उदास, 5=खुश)', te: 'భావోద్వేగ స్థితి (1=తక్కువ, 5=ఉత్సాహం)', kn: 'ಭಾವನಾ ಸ್ಥಿತಿ (1=ತಗ್ಗು, 5=ಉತ್ಸಾಹ)' },
    scale: { 1: 'Low', 2: 'Down', 3: 'Neutral', 4: 'Good', 5: 'Upbeat' },
    inverted: false,
  },
  {
    key: 'skin_clarity',
    emoji: '✨',
    label: { en: 'Skin Clarity', hi: 'त्वचा', te: 'చర్మ స్పష్టత', kn: 'ಚರ್ಮ ಸ್ಪಷ್ಟತೆ' },
    description: { en: 'Skin appearance (1=breakouts, 5=glowing)', hi: 'त्वचा कैसी (1=मुहाँसे, 5=चमकदार)', te: 'చర్మ రూపం (1=మొటిమలు, 5=మెరుపు)', kn: 'ಚರ್ಮದ ನೋಟ (1=ಮೊಡವೆ, 5=ಹೊಳಪು)' },
    scale: { 1: 'Breakouts', 2: 'Dull', 3: 'OK', 4: 'Clear', 5: 'Glowing' },
    inverted: false,
  },
];

export type SymptomScore = 1 | 2 | 3 | 4 | 5;

export type SymptomEntry = Partial<Record<SymptomKey, SymptomScore>> & {
  notes?: string;
};

export type SymptomByDate = Record<string, SymptomEntry>;

const todayKey = () => toLocalDateString();  // R73 H10

function read(): SymptomByDate {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SymptomByDate) : {};
  } catch {
    return {};
  }
}

function write(data: SymptomByDate) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

export function useSymptomTracker() {
  const [byDate, setByDate] = useState<SymptomByDate>(() => read());

  useEffect(() => {
    write(byDate);
  }, [byDate]);

  const today = todayKey();
  const todayEntry: SymptomEntry = byDate[today] || {};

  const setSymptom = useCallback((key: SymptomKey, score: SymptomScore | undefined) => {
    setByDate((prev) => {
      const existing = prev[today] || {};
      const updated = { ...existing };
      if (score === undefined) {
        delete updated[key];
      } else {
        updated[key] = score;
      }
      return { ...prev, [today]: updated };
    });
  }, [today]);

  const setNotes = useCallback((notes: string) => {
    setByDate((prev) => {
      const existing = prev[today] || {};
      return { ...prev, [today]: { ...existing, notes } };
    });
  }, [today]);

  // Filled count today
  const filledCount = useMemo(() => {
    return SYMPTOM_DEFS.filter((d) => todayEntry[d.key] !== undefined).length;
  }, [todayEntry]);

  // Get last N days of entries (sorted asc)
  const getRecentEntries = useCallback((days: number): { date: string; entry: SymptomEntry }[] => {
    const result: { date: string; entry: SymptomEntry }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = toLocalDateString(d);  // R73 H10
      result.push({ date: dateKey, entry: byDate[dateKey] || {} });
    }
    return result;
  }, [byDate]);

  // Trend: average for last 7 vs prior 7 — returns delta per symptom
  const getTrend = useCallback((symptom: SymptomKey): { current: number; previous: number; delta: number; better: boolean } => {
    const recent = getRecentEntries(14);
    const recentScores = recent.slice(7).map((d) => d.entry[symptom]).filter((s): s is SymptomScore => s !== undefined);
    const priorScores = recent.slice(0, 7).map((d) => d.entry[symptom]).filter((s): s is SymptomScore => s !== undefined);
    const current = recentScores.length ? recentScores.reduce((a, b) => a + b, 0) / recentScores.length : 0;
    const previous = priorScores.length ? priorScores.reduce((a, b) => a + b, 0) / priorScores.length : 0;
    const delta = current - previous;
    const def = SYMPTOM_DEFS.find((d) => d.key === symptom);
    // For inverted symptoms (cravings, pain): lower is better, so negative delta = better
    const better = def?.inverted ? delta < 0 : delta > 0;
    return { current, previous, delta, better };
  }, [getRecentEntries]);

  return {
    byDate,
    todayEntry,
    filledCount,
    totalSymptoms: SYMPTOM_DEFS.length,
    setSymptom,
    setNotes,
    getRecentEntries,
    getTrend,
  };
}
