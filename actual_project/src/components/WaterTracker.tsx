import React, { useEffect, useRef, useState } from 'react';
import { Droplets, Plus, Minus, Check, Sparkles, Sunrise, Beaker } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
// Patch R51 (2026-05-27) — Round 27 S3-H1: safe localStorage with auto-retry
import { safeSetItem } from '../utils/storageQuota';

// ─── 4-Language translations (Rule 12 lockstep) ───────────────────────────
type WT_Lang = 'en' | 'hi' | 'te' | 'kn';
const WT_T: Record<WT_Lang, {
  title: string; goalReached: string;
  ritualLabel: string; ritualDose: string;
  ritualDesc: string; ritualWisdom: string; ritualWisdomSub: string;
  glasses: string; litres: string;
  mineralLabel: string; mineralSub: string;
  noDrops: string; allDrops: string; moreToMin: (n: number) => string;
  bookNote: string;
  // Rule 12 — a11y aria-label for glass visualisation (2026-06-09)
  glassLabel: (n: number, filled: boolean) => string;
}> = {
  en: {
    title: 'Water', goalReached: 'Goal reached',
    ritualLabel: 'Morning Hydration Ritual',
    ritualDose: '500 ml · within 30 min of waking',
    ritualDesc: 'Warm water on an empty stomach activates the lymphatic system and supports gentle detox — long before breakfast.',
    ritualWisdom: "Water is the body's first medicine",
    ritualWisdomSub: ' — sip slowly, sip often.',
    glasses: 'glasses', litres: 'litres today',
    mineralLabel: 'Mineral Drops', mineralSub: '· mineral drops',
    noDrops: 'No drops yet today',
    allDrops: '✓ All glasses with drops!',
    moreToMin: (n) => `${n} more to mineralise`,
    bookNote: 'Book protocol: 5–10 drops per glass to restore trace minerals lost from RO water.',
    glassLabel: (n, f) => `Glass ${n} ${f ? 'filled' : 'empty'}`,
  },
  hi: {
    title: 'पानी', goalReached: 'लक्ष्य पूरा',
    ritualLabel: 'सुबह का जलपान',
    ritualDose: '500 ml · उठने के 30 मिनट के भीतर',
    ritualDesc: 'खाली पेट गर्म पानी lymphatic system को सक्रिय करता है और नाश्ते से पहले gentle detox में सहायता करता है।',
    ritualWisdom: 'पानी शरीर की पहली दवा है',
    ritualWisdomSub: ' — धीरे-धीरे पिएं, बार-बार पिएं।',
    glasses: 'गिलास', litres: 'लीटर आज',
    mineralLabel: 'Mineral Drops', mineralSub: '· खनिज drops',
    noDrops: 'आज अभी drops नहीं', allDrops: '✓ सभी गिलासों में drops!',
    moreToMin: (n) => `${n} गिलास और बाकी`,
    bookNote: 'Book protocol: RO water से खोए trace minerals वापस लाने के लिए प्रति गिलास 5–10 drops।',
    glassLabel: (n, f) => `गिलास ${n} ${f ? 'भरा हुआ' : 'खाली'}`,
  },
  te: {
    title: 'నీరు', goalReached: 'లక్ష్యం సాధించారు',
    ritualLabel: 'ఉదయం నీటి అలవాటు',
    ritualDose: '500 ml · నిద్రలేచిన 30 నిమిషాల్లో',
    ritualDesc: 'ఖాళీ కడుపుతో వెచ్చని నీరు lymphatic system ని చురుకుపరుస్తుంది మరియు అల్పాహారానికి ముందు gentle detox కు తోడ్పడుతుంది.',
    ritualWisdom: 'నీరు శరీరానికి మొదటి దవా',
    ritualWisdomSub: ' — నెమ్మదిగా, తరచుగా తాగండి.',
    glasses: 'గ్లాసులు', litres: 'లీటర్లు ఈ రోజు',
    mineralLabel: 'Mineral Drops', mineralSub: '· ఖనిజ drops',
    noDrops: 'ఈ రోజు ఇంకా drops వేయలేదు', allDrops: '✓ అన్ని గ్లాసులలో drops!',
    moreToMin: (n) => `${n} ఇంకా బాకీ`,
    bookNote: 'Book protocol: RO water వల్ల పోయిన trace minerals తిరిగి తేవడానికి ప్రతి గ్లాసుకు 5–10 drops.',
    glassLabel: (n, f) => `గ్లాసు ${n} ${f ? 'నిండింది' : 'ఖాళీ'}`,
  },
  kn: {
    title: 'ನೀರು', goalReached: 'ಗುರಿ ತಲುಪಿದೆ',
    ritualLabel: 'ಬೆಳಗಿನ ನೀರು ಕ್ರಮ',
    ritualDose: '500 ml · ಏಳುವ 30 ನಿಮಿಷದೊಳಗೆ',
    ritualDesc: 'ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ ಬಿಸಿ ನೀರು lymphatic system ಅನ್ನು ಸಕ್ರಿಯಗೊಳಿಸುತ್ತದೆ ಮತ್ತು ಉಪಾಹಾರಕ್ಕೂ ಮೊದಲು gentle detox ಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
    ritualWisdom: 'ನೀರು ದೇಹದ ಮೊದಲ ಔಷಧ',
    ritualWisdomSub: ' — ನಿಧಾನವಾಗಿ, ಆಗಾಗ ಕುಡಿಯಿರಿ.',
    glasses: 'ಲೋಟ', litres: 'ಲೀಟರ್ ಇಂದು',
    mineralLabel: 'Mineral Drops', mineralSub: '· ಖನಿಜ drops',
    noDrops: 'ಇಂದು ಇನ್ನು drops ಹಾಕಿಲ್ಲ', allDrops: '✓ ಎಲ್ಲ ಲೋಟಗಳಿಗೂ drops!',
    moreToMin: (n) => `${n} ಇನ್ನು ಬಾಕಿ`,
    bookNote: 'Book protocol: RO water ನಿಂದ ಕಳೆದ trace minerals ಮರಳಿ ತರಲು ಪ್ರತಿ ಲೋಟಕ್ಕೆ 5–10 drops.',
    glassLabel: (n, f) => `ಲೋಟ ${n} ${f ? 'ತುಂಬಿದೆ' : 'ಖಾಲಿ'}`,
  },
};

const STORAGE_KEY = 'zoro:water:byDate';
const MINERAL_STORAGE_KEY = 'zoro:mineral_drops:byDate';
const DEFAULT_GOAL = 8; // 8 glasses (~2 litres)

const todayKey = () => new Date().toISOString().split('T')[0];

type WaterByDate = Record<string, number>;

const WaterTracker: React.FC<{ goal?: number; language?: WT_Lang }> = ({ goal = DEFAULT_GOAL, language = 'en' }) => {
  const w = WT_T[language] ?? WT_T.en;
  const [byDate, setByDate] = useState<WaterByDate>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as WaterByDate) : {};
    } catch {
      return {};
    }
  });

  const [mineralByDate, setMineralByDate] = useState<WaterByDate>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(MINERAL_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as WaterByDate) : {};
    } catch {
      return {};
    }
  });

  const today = todayKey();
  const glasses = byDate[today] ?? 0;
  const mineralGlasses = mineralByDate[today] ?? 0;
  const pct = Math.min(100, (glasses / goal) * 100);
  const mineralPct = glasses > 0 ? Math.min(100, (mineralGlasses / glasses) * 100) : 0;
  const reachedGoal = glasses >= goal;

  // Patch R51 (2026-05-27) — Round 27 S3-H1 fix: debounced localStorage
  // persistence to avoid 20× writes on rapid +1 tap. Coalesces multiple
  // state changes within 250ms into a single write. Also uses safeSetItem
  // which auto-retries with cleanup on QuotaExceededError.
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const persistMineralTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    persistTimerRef.current = setTimeout(() => {
      safeSetItem(STORAGE_KEY, JSON.stringify(byDate));
    }, 250);
    return () => {
      if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    };
  }, [byDate]);

  useEffect(() => {
    if (persistMineralTimerRef.current) clearTimeout(persistMineralTimerRef.current);
    persistMineralTimerRef.current = setTimeout(() => {
      safeSetItem(MINERAL_STORAGE_KEY, JSON.stringify(mineralByDate));
    }, 250);
    return () => {
      if (persistMineralTimerRef.current) clearTimeout(persistMineralTimerRef.current);
    };
  }, [mineralByDate]);

  const adjust = (delta: number) => {
    setByDate(prev => ({
      ...prev,
      [today]: Math.max(0, Math.min(20, (prev[today] ?? 0) + delta)),
    }));
  };

  const adjustMineral = (delta: number) => {
    setMineralByDate(prev => ({
      ...prev,
      [today]: Math.max(0, Math.min(glasses, (prev[today] ?? 0) + delta)),
    }));
  };

  // Cap mineral count to total glasses
  useEffect(() => {
    if (mineralGlasses > glasses) {
      setMineralByDate(prev => ({ ...prev, [today]: glasses }));
    }
  }, [glasses, mineralGlasses, today]);

  return (
    <Card className="tint-sky">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplets className="h-5 w-5 text-[#C9963A]" />
            <CardTitle className="text-lg">{w.title}</CardTitle>
          </div>
          {reachedGoal && (
            <span className="flex items-center gap-1 text-[12px] font-semibold text-[#2D5A3D] bg-[#E8F2EB] px-2 py-1 rounded-full">
              <Check className="h-3 w-3" />
              {w.goalReached}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* ✨ Hydration Window — book wisdom note */}
        <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-[#F7F3EC] p-4">
          {/* Decorative dawn/water glow */}
          <div className="absolute -top-6 -right-4 w-24 h-24 rounded-full bg-gradient-to-br from-[#FDF3DC]/40 to-[#C8E0CE]/30 blur-2xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="h-3.5 w-3.5 text-[#2D5A3D]" />
              <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
                {w.ritualLabel}
              </span>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <Sunrise className="h-5 w-5 text-[#C9963A] self-center" />
              <p className="font-display text-xl sm:text-2xl font-bold leading-none tracking-tight text-[#2D5A3D]">
                {w.ritualDose}
              </p>
            </div>
            <p className="text-[12.5px] text-foreground/80 leading-snug italic">
              {w.ritualDesc}
            </p>
            <div className="mt-2.5 flex items-center gap-1.5">
              <Droplets className="h-3 w-3 text-[#2D5A3D]" />
              <p className="text-[12px] font-semibold text-[#1A3D28]">
                {w.ritualWisdom}
                <span className="font-normal text-muted-foreground">{w.ritualWisdomSub}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Glass row visualisation */}
        <div className="flex items-center justify-between gap-1">
          {Array.from({ length: goal }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-10 rounded-md border-2 transition-all ${
                i < glasses
                  ? 'bg-[#C9963A] border-[#2D5A3D]'
                  : 'bg-[#EDE7D9]/60 border-[#FDF3DC]'
              }`}
              aria-label={w.glassLabel(i + 1, i < glasses)}
            />
          ))}
        </div>

        {/* Counter + buttons */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-xl sm:text-2xl font-bold leading-none">
              {glasses}
              <span className="text-sm font-medium text-muted-foreground ml-1">
                / {goal} {w.glasses}
              </span>
            </p>
            <p className="text-[12px] text-muted-foreground mt-1">
              ~ {(glasses * 0.25).toFixed(2)} {w.litres}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => adjust(-1)}
              disabled={glasses === 0}
              className="h-9 w-9 bg-[#F7F3EC]"
              aria-label="Remove a glass"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              onClick={() => adjust(1)}
              className="h-9 w-9 bg-[#C9963A] hover:bg-[#A07830]"
              aria-label="Add a glass"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDE7D9]/60">
          <div
            className="h-full rounded-full bg-[#C9963A] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* ─── Mineral Drops Tracker ─── */}
        <div className="mt-3 pt-3 border-t border-[#EDE7D9]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <Beaker className="h-4 w-4 text-[#2D5A3D]" />
              <span className="text-xs font-bold text-[#2D5A3D]">{w.mineralLabel}</span>
              <span className="text-[12px] text-[#7A9A82] italic">{w.mineralSub}</span>
            </div>
            <span className={`text-[12px] font-bold px-2 py-0.5 rounded-full ${
              mineralGlasses === glasses && glasses > 0
                ? 'bg-[#FDF3DC] text-[#1A3D28]'
                : 'bg-[#EDE7D9] text-[#2D5A3D]'
            }`}>
              {mineralGlasses} / {glasses}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#2D5A3D]">
              {mineralGlasses === 0 ? w.noDrops : mineralGlasses === glasses ? w.allDrops : w.moreToMin(glasses - mineralGlasses)}
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                onClick={() => adjustMineral(-1)}
                disabled={mineralGlasses === 0}
                className="h-7 w-7 bg-[#F7F3EC]"
                aria-label="Remove a mineral-drop glass"
              >
                <Minus className="h-3 w-3" />
              </Button>
              <Button
                size="icon"
                onClick={() => adjustMineral(1)}
                disabled={mineralGlasses >= glasses}
                className="h-7 w-7 bg-[#C9963A] hover:bg-[#2D5A3D]"
                aria-label="Add a mineral-drop glass"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-[#EDE7D9]/60 mt-2">
            <div
              className="h-full rounded-full bg-[#C9963A] transition-all duration-500"
              style={{ width: `${mineralPct}%` }}
            />
          </div>
          <p className="text-[12px] text-[#7A9A82] italic mt-1.5">
            {w.bookNote}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default WaterTracker;


