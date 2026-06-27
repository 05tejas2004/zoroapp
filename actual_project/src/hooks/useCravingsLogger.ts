import { useState, useEffect, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'zoro:cravings:log';

export type CravingType = 'sugar' | 'carb' | 'salt' | 'fried' | 'caffeine' | 'alcohol' | 'other';

export interface CravingEntry {
  id: string;
  timestamp: number;       // ms since epoch
  type: CravingType;
  intensity: 1 | 2 | 3 | 4 | 5;
  acted: boolean;          // did user give in?
  notes?: string;
}

export interface CravingTypeDef {
  type: CravingType;
  emoji: string;
  // Rule 12 (2026-06-07): all 4 languages required
  label: { en: string; hi: string; te: string; kn: string };
  examples: { en: string; hi: string; te: string; kn: string };
  bookCounter: { en: string; hi: string; te: string; kn: string }; // protocol-aligned replacement
}

export const CRAVING_DEFS: CravingTypeDef[] = [
  {
    type: 'sugar',
    emoji: '🍰',
    label: { en: 'Sugar / Sweet', hi: 'मीठा / Sugar', te: 'చక్కెర / తీపి', kn: 'ಸಕ್ಕರೆ / ಸಿಹಿ' },
    examples: { en: 'Cake, chocolate, sweets, jaggery, ice cream', hi: 'मिठाई, chocolate, गुड़, ice cream', te: 'కేకు, చాకొలేట్, మిఠాయి, బెల్లం, ఐస్ క్రీమ్', kn: 'ಕೇಕ್, ಚಾಕೊಲೇಟ್, ಮಿಠಾಯಿ, ಬೆಲ್ಲ, ಐಸ್ ಕ್ರೀಮ್' },
    bookCounter: { en: 'Try: 5 almonds + cinnamon water', hi: 'विकल्प: 5 बादाम + दालचीनी पानी', te: 'ప్రయత్నించండి: 5 బాదంపప్పు + దాల్చిన చెక్క నీరు', kn: 'ಪ್ರಯತ್ನಿಸಿ: 5 ಬಾದಾಮಿ + ದಾಲ್ಚಿನ್ನಿ ನೀರು' },
  },
  {
    type: 'carb',
    emoji: '🍞',
    label: { en: 'Carbs / Grains', hi: 'Carbs / अनाज', te: 'కార్బ్స్ / ధాన్యాలు', kn: 'ಕಾರ್ಬ್ಸ್ / ಧಾನ್ಯ' },
    examples: { en: 'Rice, roti, bread, biscuits, pasta', hi: 'चावल, रोटी, ब्रेड, बिस्किट, pasta', te: 'అన్నం, రొట్టె, బ్రెడ్, బిస్కట్లు, పాస్తా', kn: 'ಅನ್ನ, ರೊಟ್ಟಿ, ಬ್ರೆಡ್, ಬಿಸ್ಕತ್ತು, ಪಾಸ್ತಾ' },
    bookCounter: { en: 'Try: paneer cubes or roasted seeds (pumpkin / sunflower)', hi: 'विकल्प: पनीर cubes या भुने बीज (कद्दू / सूरजमुखी)', te: 'ప్రయత్నించండి: పనీర్ముక్కలు లేదా వేయించిన గింజలు (గుమ్మడి / పొద్దుతిరుగుడు)', kn: 'ಪ್ರಯತ್ನಿಸಿ: ಪನೀರ್ ತುಂಡುಗಳು ಅಥವಾ ಹುರಿದ ಬೀಜಗಳು (ಕುಂಬಳ / ಸೂರ್ಯಕಾಂತಿ)' },
  },
  {
    type: 'salt',
    emoji: '🧂',
    label: { en: 'Salty / Crunchy', hi: 'नमकीन / कुरकुरा', te: 'ఉప్పు / క్రంచీ', kn: 'ಉಪ್ಪು / ಕ್ರಂಚಿ' },
    examples: { en: 'Chips, namkeen, popcorn, fried snacks', hi: 'चिप्स, नमकीन, popcorn, तले snacks', te: 'చిప్స్, నమ్కీన్, పాప్ కార్న్, వేయించిన స్నాక్స్', kn: 'ಚಿಪ್ಸ್, ನಮ್ಕೀನ್, ಪಾಪ್‌ಕಾರ್ನ್, ಹುರಿದ ತಿಂಡಿ' },
    bookCounter: { en: 'Try: cucumber + rock salt + lemon', hi: 'विकल्प: खीरा + सेंधा नमक + नींबू', te: 'ప్రయత్నించండి: దోసకాయ + రాతి ఉప్పు + నిమ్మకాయ', kn: 'ಪ್ರಯತ್ನಿಸಿ: ಸೌತೆಕಾಯಿ + ಕಲ್ಲುಪ್ಪು + ನಿಂಬೆ' },
  },
  {
    type: 'fried',
    emoji: '🍟',
    label: { en: 'Fried / Oily', hi: 'तला / तेल वाला', te: 'వేయించిన / నూనెతో', kn: 'ಕರಿದ / ಎಣ್ಣೆ' },
    examples: { en: 'Samosa, pakoda, French fries, kachori', hi: 'समोसा, पकोड़ा, French fries, कचौड़ी', te: 'సమోసా, పకోడీ, ఫ్రెంచ్ ఫ్రైస్, కచోరీ', kn: 'ಸಮೋಸಾ, ಪಕೋಡ, ಫ್ರೆಂಚ್ ಫ್ರೈಸ್, ಕಚೋರಿ' },
    bookCounter: { en: 'Try: roasted makhana with ghee + spices', hi: 'विकल्प: घी में भुना मखाना + मसाले', te: 'ప్రయత్నించండి: నెయ్యిలో వేయించిన మఖానా + మసాలాలు', kn: 'ಪ್ರಯತ್ನಿಸಿ: ತುಪ್ಪದಲ್ಲಿ ಹುರಿದ ಮಖಾನ + ಮಸಾಲೆ' },
  },
  {
    type: 'caffeine',
    emoji: '☕',
    label: { en: 'Caffeine / Stimulant', hi: 'Caffeine / उत्तेजक', te: 'కెఫీన్ / ఉత్తేజకం', kn: 'ಕೆಫೀನ್ / ಉತ್ತೇಜಕ' },
    examples: { en: 'Tea, coffee with sugar, energy drinks', hi: 'चाय, चीनी वाली coffee, energy drinks', te: 'చాయ్, చక్కెర వేసిన కాఫీ, ఎనర్జీ డ్రింక్స్', kn: 'ಚಹಾ, ಸಕ್ಕರೆ ಕಾಫಿ, ಎನರ್ಜಿ ಡ್ರಿಂಕ್ಸ್' },
    bookCounter: { en: 'Try: black coffee (no sugar) or Green Kashay', hi: 'विकल्प: काली coffee (बिना चीनी) या Green Kashay', te: 'ప్రయత్నించండి: బ్లాక్ కాఫీ (చక్కెర లేకుండా) లేదా గ్రీన్ కాషాయ్', kn: 'ಪ್ರಯತ್ನಿಸಿ: ಬ್ಲ್ಯಾಕ್ ಕಾಫಿ (ಸಕ್ಕರೆ ಇಲ್ಲದೆ) ಅಥವಾ ಗ್ರೀನ್ ಕಾಷಾಯ' },
  },
  {
    type: 'alcohol',
    emoji: '🍷',
    label: { en: 'Alcohol', hi: 'शराब', te: 'మద్యం', kn: 'ಮದ್ಯ' },
    examples: { en: 'Wine, beer, spirits', hi: 'वाइन, बियर, spirits', te: 'వైన్, బీర్, స్పిరిట్స్', kn: 'ವೈನ್, ಬಿಯರ್, ಸ್ಪಿರಿಟ್ಸ್' },
    bookCounter: { en: 'Try: lemon-mint-cucumber sparkling water', hi: 'विकल्प: नींबू-पुदीना-खीरा वाला soda water', te: 'ప్రయత్నించండి: నిమ్మ-పుదీనా-దోసకాయ స్పార్కిలింగ్ వాటర్', kn: 'ಪ್ರಯತ್ನಿಸಿ: ನಿಂಬೆ-ಪುದೀನ-ಸೌತೆ ಸ್ಪಾರ್ಕ್ಲಿಂಗ್ ವಾಟರ್' },
  },
  {
    type: 'other',
    emoji: '🤔',
    label: { en: 'Other', hi: 'अन्य', te: 'ఇతర', kn: 'ಇತರ' },
    examples: { en: 'Specific food cravings, emotional eating', hi: 'किसी खास भोजन की, emotional eating', te: 'నిర్దిష్ట ఆహార కోరికలు, భావోద్వేగ తినడం', kn: 'ನಿರ್ದಿಷ್ಟ ಆಹಾರ ಬಯಕೆ, ಭಾವನಾತ್ಮಕ ತಿನ್ನುವಿಕೆ' },
    bookCounter: { en: 'Drink 1 glass water + wait 10 min before deciding', hi: '1 गिलास पानी पिएँ + 10 मिनट रुकें', te: '1 గ్లాసు నీరు తాగండి + నిర్ణయించే ముందు 10 నిమి వేచి ఉండండి', kn: '1 ಲೋಟ ನೀರು ಕುಡಿಯಿರಿ + ನಿರ್ಧರಿಸುವ ಮೊದಲು 10 ನಿಮಿ ಕಾಯಿರಿ' },
  },
];

function read(): CravingEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CravingEntry[]) : [];
  } catch {
    return [];
  }
}

function write(data: CravingEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

export function useCravingsLogger() {
  const [entries, setEntries] = useState<CravingEntry[]>(() => read());

  useEffect(() => {
    write(entries);
  }, [entries]);

  const log = useCallback((type: CravingType, intensity: 1 | 2 | 3 | 4 | 5, acted: boolean = false, notes?: string) => {
    const entry: CravingEntry = {
      id: `crv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      type,
      intensity,
      acted,
      notes,
    };
    setEntries((prev) => [entry, ...prev]);
    return entry;
  }, []);

  const remove = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const toggleActed = useCallback((id: string) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, acted: !e.acted } : e)));
  }, []);

  const recentEntries = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return entries.filter((e) => e.timestamp > cutoff);
  }, [entries]);

  // Pattern analysis: most common type + most common hour-of-day
  const analysis = useMemo(() => {
    if (recentEntries.length < 3) {
      return null;
    }

    // Count by type
    const typeCounts: Partial<Record<CravingType, number>> = {};
    for (const e of recentEntries) {
      typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
    }
    const topType = Object.entries(typeCounts).sort((a, b) => b[1]! - a[1]!)[0]?.[0] as CravingType | undefined;

    // Count by hour of day
    const hourCounts: Record<number, number> = {};
    for (const e of recentEntries) {
      const hour = new Date(e.timestamp).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    }
    const sortedHours = Object.entries(hourCounts).sort((a, b) => b[1] - a[1]);
    // Patch R45 (2026-05-26) — Round 25 audit: added radix 10 to parseInt for explicit base-10.
    const topHour = sortedHours[0]?.[0] ? parseInt(sortedHours[0][0], 10) : undefined;

    // Acted-on rate
    const actedCount = recentEntries.filter((e) => e.acted).length;
    const actedRate = Math.round((actedCount / recentEntries.length) * 100);

    // Average intensity
    const avgIntensity = recentEntries.reduce((sum, e) => sum + e.intensity, 0) / recentEntries.length;

    // Last 7 vs prior 7
    const now = Date.now();
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    const lastWeek = recentEntries.filter((e) => e.timestamp > now - sevenDays).length;
    const priorWeek = recentEntries.filter(
      (e) => e.timestamp > now - 2 * sevenDays && e.timestamp <= now - sevenDays
    ).length;
    const weekDelta = lastWeek - priorWeek;

    return {
      topType,
      topHour,
      actedRate,
      avgIntensity: Math.round(avgIntensity * 10) / 10,
      lastWeek,
      priorWeek,
      weekDelta,
      totalEntries: recentEntries.length,
    };
  }, [recentEntries]);

  return {
    entries: recentEntries,
    allEntries: entries,
    log,
    remove,
    toggleActed,
    analysis,
  };
}
