import React, { useEffect, useMemo, useState } from 'react';
import { Moon, Plus, Minus, Check, Sparkles, Sunset, Calendar, ChevronUp, ChevronDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// ─── Custom Bedtime Stepper (Dr. Srinivas: type-entry was hard, need +/- clock picker) ──
// Rule 12 — 4-language lockstep: en/hi/te/kn all filled in same batch.
type ST_Lang = 'en' | 'hi' | 'te' | 'kn';
const ST_T: Record<ST_Lang, {
  title: string; loggedToday: string; lastNight: string; healthyRange: string; aimHrs: string;
  quality: string; qualityLabels: Record<string,string>;
  bedtimeLabel: string; withinWindow: string; lateOk: string; outsideWindow: string;
  goldenHint: string; saveTonight: string; updateTonight: string;
  sleepWindowTitle: string; adherenceLabel: string;
  inWindow: string; lateOkLabel: string; outsideLabel: string; notLogged: string;
  last7: string; quickPick: string; fontClass: string;
  // Rule 12 — Healing Window education box (2026-06-08)
  healingWindowLabel: string; healingWindowDesc: string; healingWindowTagline: string;
}> = {
  en: {
    title: 'Sleep', loggedToday: 'Logged today', lastNight: 'Last night',
    healthyRange: 'Healthy range', aimHrs: 'Aim for 7-9 hrs',
    quality: 'Quality', qualityLabels: { poor: 'Poor', ok: 'OK', good: 'Good' },
    bedtimeLabel: 'Bedtime', withinWindow: '✓ Within window', lateOk: 'Late OK', outsideWindow: 'Outside window',
    goldenHint: 'Golden Sleep window = 8:30 PM – 11:30 PM. ⭐ marks ideal bedtime.',
    saveTonight: 'Save tonight', updateTonight: 'Update tonight',
    sleepWindowTitle: '30-Day Sleep Window', adherenceLabel: '% adherence',
    inWindow: 'In window', lateOkLabel: 'Late OK', outsideLabel: 'Outside', notLogged: 'Not logged',
    last7: 'Last 7 days', quickPick: 'Quick Pick', fontClass: '',
    healingWindowLabel: 'Glands Healing Window',
    healingWindowDesc: 'Your endocrine glands enter their primary repair cycle in this window. Sleep within this rhythm to receive the full 3-hour healing.',
    healingWindowTagline: "Early to bed, early to wake — your body's natural rhythm.",
  },
  hi: {
    title: 'नींद', loggedToday: 'आज logged', lastNight: 'कल रात',
    healthyRange: 'स्वस्थ अवधि', aimHrs: '7-9 घंटे लक्ष्य रखें',
    quality: 'गुणवत्ता', qualityLabels: { poor: 'खराब', ok: 'ठीक', good: 'अच्छी' },
    bedtimeLabel: 'सोने का समय', withinWindow: '✓ Window में', lateOk: 'थोड़ा देर', outsideWindow: 'Window के बाहर',
    goldenHint: 'Golden Sleep window = रात 8:30 – 11:30. ⭐ आदर्श समय.',
    saveTonight: 'आज रात save करें', updateTonight: 'आज रात update करें',
    sleepWindowTitle: '30-दिन Sleep Window', adherenceLabel: '% अनुपालन',
    inWindow: 'Window में', lateOkLabel: 'थोड़ा देर', outsideLabel: 'बाहर', notLogged: 'Log नहीं',
    last7: 'पिछले 7 दिन', quickPick: 'सीधे चुनें', fontClass: 'font-hindi',
    healingWindowLabel: 'ग्रंथियों का Healing Window',
    healingWindowDesc: 'इस समय आपकी endocrine ग्रंथियां अपनी मुख्य repair cycle में प्रवेश करती हैं। इस rhythm में सोएं — पूरा 3-घंटे का healing पाएं।',
    healingWindowTagline: 'जल्दी सोएं, जल्दी उठें — शरीर की प्राकृतिक लय।',
  },
  te: {
    title: 'నిద్ర', loggedToday: 'ఈరోజు Log చేశారు', lastNight: 'నిన్న రాత్రి',
    healthyRange: 'ఆరోగ్యకరమైన వ్యవధి', aimHrs: '7-9 గంటలు లక్ష్యంగా పెట్టుకోండి',
    quality: 'నాణ్యత', qualityLabels: { poor: 'పేద', ok: 'సరే', good: 'మంచి' },
    bedtimeLabel: 'నిద్రపోయే సమయం', withinWindow: '✓ Window లో', lateOk: 'కొంచెం ఆలస్యం', outsideWindow: 'Window వెలుపల',
    goldenHint: 'Golden Sleep window = రాత్రి 8:30 – 11:30. ⭐ ideal సమయం.',
    saveTonight: 'ఈరాత్రి save చేయండి', updateTonight: 'ఈరాత్రి update చేయండి',
    sleepWindowTitle: '30-రోజుల నిద్ర Window', adherenceLabel: '% అనుగుణత',
    inWindow: 'Window లో', lateOkLabel: 'కొంచెం ఆలస్యం', outsideLabel: 'వెలుపల', notLogged: 'Log చేయలేదు',
    last7: 'గత 7 రోజులు', quickPick: 'వేగంగా ఎంచుకోండి', fontClass: 'font-telugu',
    healingWindowLabel: 'గ్రంధుల Healing Window',
    healingWindowDesc: 'ఈ సమయంలో మీ endocrine గ్రంధులు వాటి ప్రాథమిక repair cycle లోకి ప్రవేశిస్తాయి. ఈ rhythm లో నిద్రపోయి — పూర్తి 3-గంటల healing పొందండి.',
    healingWindowTagline: 'త్వరగా పడుకోండి, త్వరగా లేవండి — శరీరపు సహజ లయ.',
  },
  kn: {
    title: 'ನಿದ್ರೆ', loggedToday: 'ಇಂದು Log ಮಾಡಲಾಗಿದೆ', lastNight: 'ನಿನ್ನೆ ರಾತ್ರಿ',
    healthyRange: 'ಆರೋಗ್ಯಕರ ಅವಧಿ', aimHrs: '7-9 ಗಂಟೆ ಗುರಿ ಇಡಿ',
    quality: 'ಗುಣಮಟ್ಟ', qualityLabels: { poor: 'ಕಳಪೆ', ok: 'ಸರಿ', good: 'ಒಳ್ಳೆಯದು' },
    bedtimeLabel: 'ನಿದ್ರಿಸುವ ಸಮಯ', withinWindow: '✓ Window ನಲ್ಲಿ', lateOk: 'ಸ್ವಲ್ಪ ತಡ', outsideWindow: 'Window ಹೊರಗೆ',
    goldenHint: 'Golden Sleep window = ರಾತ್ರಿ 8:30 – 11:30. ⭐ ideal ಸಮಯ.',
    saveTonight: 'ಈ ರಾತ್ರಿ save ಮಾಡಿ', updateTonight: 'ಈ ರಾತ್ರಿ update ಮಾಡಿ',
    sleepWindowTitle: '30-ದಿನದ ನಿದ್ರೆ Window', adherenceLabel: '% ಅನುಸರಣೆ',
    inWindow: 'Window ನಲ್ಲಿ', lateOkLabel: 'ಸ್ವಲ್ಪ ತಡ', outsideLabel: 'ಹೊರಗೆ', notLogged: 'Log ಮಾಡಿಲ್ಲ',
    last7: 'ಕಳೆದ 7 ದಿನಗಳು', quickPick: 'ತ್ವರಿತ ಆಯ್ಕೆ', fontClass: 'font-kannada',
    healingWindowLabel: 'ಗ್ರಂಥಿಗಳ Healing Window',
    healingWindowDesc: 'ಈ ಸಮಯದಲ್ಲಿ ನಿಮ್ಮ endocrine ಗ್ರಂಥಿಗಳು ಅವುಗಳ ಪ್ರಾಥಮಿಕ repair cycle ಪ್ರವೇಶಿಸುತ್ತವೆ. ಈ rhythm ನಲ್ಲಿ ನಿದ್ರಿಸಿ — ಪೂರ್ಣ 3-ಗಂಟೆ healing ಪಡೆಯಿರಿ.',
    healingWindowTagline: 'ಬೇಗ ಮಲಗಿ, ಬೇಗ ಎದ್ದೇಳಿ — ದೇಹದ ನೈಸರ್ಗಿಕ ಲಯ.',
  },
};

const BedtimeStepper: React.FC<{ value: string; onChange: (v: string) => void; lang: ST_Lang }> = ({ value, onChange, lang }) => {
  // Parse "HH:mm" 24h string → 12h display
  const parse = (v: string) => {
    const [h24Str, mStr] = (v || '22:00').split(':');
    const h24 = parseInt(h24Str, 10);
    const m = parseInt(mStr, 10);
    const ampm: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return { h12, m, ampm };
  };
  const format = (h12: number, m: number, ampm: 'AM' | 'PM') => {
    let h24 = h12 % 12;
    if (ampm === 'PM') h24 += 12;
    return `${h24.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  const { h12, m, ampm } = parse(value);

  const stepHour = (delta: number) => {
    let next = h12 + delta;
    if (next > 12) next = 1;
    if (next < 1) next = 12;
    onChange(format(next, m, ampm));
  };
  const stepMinute = (delta: number) => {
    let next = m + delta * 15;
    if (next >= 60) next = 0;
    if (next < 0) next = 45;
    onChange(format(h12, next, ampm));
  };
  const toggleAmpm = () => onChange(format(h12, m, ampm === 'AM' ? 'PM' : 'AM'));

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-[20px] border border-[#EDE7D9] p-3">
      <div className="flex items-center justify-center gap-3">
        {/* Hour stepper */}
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => stepHour(1)}
            aria-label="Increase hour"
            className="h-8 w-12 rounded-lg hover:bg-[#EDE7D9] active:scale-95 transition-all flex items-center justify-center"
          >
            <ChevronUp className="h-4 w-4 text-[#7A9A82]" />
          </button>
          <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#1A3D28] w-12 text-center py-1">
            {h12.toString().padStart(2, '0')}
          </div>
          <button
            type="button"
            onClick={() => stepHour(-1)}
            aria-label="Decrease hour"
            className="h-8 w-12 rounded-lg hover:bg-[#EDE7D9] active:scale-95 transition-all flex items-center justify-center"
          >
            <ChevronDown className="h-4 w-4 text-[#7A9A82]" />
          </button>
        </div>

        {/* Colon separator */}
        <span className="font-display text-2xl sm:text-3xl font-bold text-[#7A9A82] -mt-2">:</span>

        {/* Minute stepper */}
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => stepMinute(1)}
            aria-label="Increase minute"
            className="h-8 w-12 rounded-lg hover:bg-[#EDE7D9] active:scale-95 transition-all flex items-center justify-center"
          >
            <ChevronUp className="h-4 w-4 text-[#7A9A82]" />
          </button>
          <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#1A3D28] w-12 text-center py-1">
            {m.toString().padStart(2, '0')}
          </div>
          <button
            type="button"
            onClick={() => stepMinute(-1)}
            aria-label="Decrease minute"
            className="h-8 w-12 rounded-lg hover:bg-[#EDE7D9] active:scale-95 transition-all flex items-center justify-center"
          >
            <ChevronDown className="h-4 w-4 text-[#7A9A82]" />
          </button>
        </div>

        {/* AM/PM toggle */}
        <button
          type="button"
          onClick={toggleAmpm}
          aria-label="Toggle AM PM"
          className={`ml-2 h-10 px-3 rounded-lg font-bold text-sm transition-all active:scale-95 ${
            ampm === 'PM' ? 'bg-[#FDF3DC] text-[#1A3D28] border-2 border-[#C8E0CE]' : 'bg-[#FDF3DC] text-[#C9963A] border-2 border-[#FDF3DC]'
          }`}
        >
          {ampm}
        </button>
      </div>

      {/* Quick-suggestion chips */}
      <div className="mt-3 pt-3 border-t border-[#EDE7D9]">
        <p className={`text-[12px] font-bold uppercase tracking-wider text-[#7A9A82] text-center mb-2 ${ST_T[lang].fontClass}`}>
          {ST_T[lang].quickPick}
        </p>
        <div className="flex gap-1.5 flex-wrap justify-center">
          {[
            { label: '9:00 PM', v: '21:00' },
            { label: '9:30 PM', v: '21:30' },
            { label: '10:00 PM', v: '22:00', ideal: true },
            { label: '10:30 PM', v: '22:30' },
            { label: '11:00 PM', v: '23:00' },
            { label: '11:30 PM', v: '23:30' },
          ].map((chip) => {
            const active = value === chip.v;
            return (
              <button
                key={chip.v}
                type="button"
                onClick={() => onChange(chip.v)}
                className={`text-[12px] font-bold px-2.5 py-1.5 rounded-full border-2 transition-all active:scale-95 ${
                  active
                    ? 'bg-[#2D5A3D] text-white border-[#2D5A3D]'
                    : chip.ideal
                    ? 'bg-[#E8F2EB] text-[#1A3D28] border-[#C8E0CE] hover:bg-[#E8F2EB]'
                    : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#EDE7D9] hover:border-[#D5CCB8]'
                }`}
              >
                {chip.ideal && !active && <span className="mr-1">⭐</span>}
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const STORAGE_KEY = 'zoro:sleep:byDate';

type SleepQuality = 'poor' | 'ok' | 'good';

interface SleepEntry {
  hours: number;
  quality: SleepQuality;
  bedtime?: string; // "HH:mm" — for window adherence tracking
}

type SleepByDate = Record<string, SleepEntry>;

// Parse "HH:mm" to minutes-after-midnight (special handling: late-night = small number)
function bedtimeAdherence(bedtime?: string): 'within' | 'late_ok' | 'late_bad' | 'unknown' {
  if (!bedtime) return 'unknown';
  const [hStr, mStr] = bedtime.split(':');
  // Patch R45 (2026-05-26) — Round 25 audit: added radix 10 to prevent octal misparse on leading-zero minutes (e.g. "09").
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (isNaN(h) || isNaN(m)) return 'unknown';
  // Bedtime times: evening (20:30 = 8:30 PM) up to next-day 02:00
  // 20:30 (1230 min) to 22:00 (1320 min) = within Golden Sleep window start
  // 22:00 to 23:30 = late but acceptable (Golden Sleep ends 11:30 PM)
  // After 23:30 OR before 04:00 = bad
  const totalMins = h * 60 + m;
  if (totalMins >= 20 * 60 + 30 && totalMins <= 22 * 60) return 'within';     // 8:30 PM - 10:00 PM
  if (totalMins > 22 * 60 && totalMins <= 23 * 60 + 30) return 'late_ok';     // 10-11:30 PM
  if (totalMins > 23 * 60 + 30 || totalMins < 4 * 60) return 'late_bad';      // after 11:30 PM
  return 'late_bad'; // morning logged = irregular sleep
}

const todayKey = () => new Date().toISOString().split('T')[0];

const SleepTracker: React.FC = () => {
  const lang: ST_Lang = (() => {
    const s = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
    return (s === 'hi' || s === 'te' || s === 'kn') ? s : 'en';
  })();
  const t = ST_T[lang];

  const [byDate, setByDate] = useState<SleepByDate>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SleepByDate) : {};
    } catch {
      return {};
    }
  });

  const today = todayKey();
  const todayEntry = byDate[today];

  const [hours, setHours] = useState<number>(todayEntry?.hours ?? 7);
  const [quality, setQuality] = useState<SleepQuality>(todayEntry?.quality ?? 'ok');
  const [bedtime, setBedtime] = useState<string>(todayEntry?.bedtime ?? '22:00');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(byDate));
    } catch {
      // ignore
    }
  }, [byDate]);

  const save = () => {
    setByDate(prev => ({ ...prev, [today]: { hours, quality, bedtime } }));
  };

  // Last 30 days for heatmap
  const heatmap30 = useMemo(() => {
    const days: { date: string; entry?: SleepEntry; adherence: ReturnType<typeof bedtimeAdherence> }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const entry = byDate[key];
      days.push({ date: key, entry, adherence: bedtimeAdherence(entry?.bedtime) });
    }
    return days;
  }, [byDate]);

  const adherenceCounts = useMemo(() => {
    return heatmap30.reduce(
      (acc, d) => {
        acc[d.adherence]++;
        return acc;
      },
      { within: 0, late_ok: 0, late_bad: 0, unknown: 0 },
    );
  }, [heatmap30]);

  const loggedDays = 30 - adherenceCounts.unknown;
  const adherencePct = loggedDays > 0 ? Math.round((adherenceCounts.within / loggedDays) * 100) : 0;

  const adjustHours = (delta: number) => {
    setHours(h => Math.max(0, Math.min(12, +(h + delta).toFixed(1))));
  };

  const isHealthyDuration = hours >= 7 && hours <= 9;

  // Last 7 days history (most recent first)
  const history = useMemo(() => {
    const days: { date: string; entry?: SleepEntry }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      days.push({ date: key, entry: byDate[key] });
    }
    return days;
  }, [byDate]);

  const qualityStyles: Record<SleepQuality, string> = {
    poor: 'bg-[#F9E6B8] text-[#7A5020] border-[#E8D5A0]',
    ok: 'bg-[#FDF3DC] text-[#C9963A] border-[#FDF3DC]',
    good: 'bg-[#E8F2EB] text-[#1A3D28] border-[#E8F2EB]',
  };

  return (
    <Card className="tint-lavender">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="h-5 w-5 text-[#2D5A3D]" />
            <CardTitle className={`text-lg ${t.fontClass}`}>{t.title}</CardTitle>
          </div>
          {todayEntry && (
            <span className={`flex items-center gap-1 text-[12px] font-semibold text-[#2D5A3D] bg-[#E8F2EB] px-2 py-1 rounded-full ${t.fontClass}`}>
              <Check className="h-3 w-3" />
              {t.loggedToday}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* ✨ Glands Healing Window — natural rhythm note */}
        <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#FDF3DC] p-4">
          {/* Decorative dusk/moon glow */}
          <div className="absolute -top-6 -right-4 w-24 h-24 rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C8E0CE]/30 blur-2xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="h-3.5 w-3.5 text-[#2D5A3D]" />
              <span className={`text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D] ${t.fontClass}`}>
                {t.healingWindowLabel}
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <Sunset className="h-5 w-5 text-[#C9963A] self-center" />
              <p className="font-display text-xl sm:text-2xl font-bold leading-none tracking-tight text-[#1A3D28]">
                8:30 PM <span className="text-[#C9963A] mx-0.5">—</span> 11:30 PM
              </p>
            </div>

            <p className={`text-[12.5px] text-foreground/80 leading-snug italic ${t.fontClass}`}>
              {t.healingWindowDesc}
            </p>

            <div className="mt-2.5 flex items-center gap-1.5">
              <Moon className="h-3 w-3 text-[#2D5A3D]" />
              <p className={`text-[12px] font-semibold text-[#1A3D28] ${t.fontClass}`}>
                {t.healingWindowTagline}
              </p>
            </div>
          </div>
        </div>

        {/* Hours slider with +/- */}
        <div className="rounded-lg bg-white/60 p-3 border border-[#EDE7D9]">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[12px] font-semibold uppercase tracking-wider text-muted-foreground ${t.fontClass}`}>
              {t.lastNight}
            </span>
            <span
              className={`text-[12px] font-semibold px-2 py-0.5 rounded-full ${t.fontClass} ${
                isHealthyDuration
                  ? 'bg-[#E8F2EB] text-[#2D5A3D]'
                  : 'bg-[#FDF3DC] text-[#C9963A]'
              }`}
            >
              {isHealthyDuration ? t.healthyRange : t.aimHrs}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={() => adjustHours(-0.5)}
              disabled={hours <= 0}
              className="h-9 w-9 bg-white/70"
              aria-label="Decrease hours"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <div className="text-center">
              <p className="font-display text-2xl sm:text-3xl font-bold leading-none">
                {hours.toFixed(1)}
                <span className="text-base font-medium text-muted-foreground ml-1">
                  hrs
                </span>
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => adjustHours(0.5)}
              disabled={hours >= 12}
              className="h-9 w-9 bg-white/70"
              aria-label="Increase hours"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Quality picker */}
        <div>
          <p className={`text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 ${t.fontClass}`}>
            {t.quality}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(['poor', 'ok', 'good'] as const).map(q => (
              <button
                key={q}
                onClick={() => setQuality(q)}
                className={`px-3 py-2 rounded-md border text-[12px] font-semibold capitalize transition-all ${t.fontClass} ${
                  quality === q
                    ? qualityStyles[q] + ' shadow-sm'
                    : 'bg-white/60 text-muted-foreground border-transparent hover:bg-[#F7F3EC]'
                }`}
              >
                {t.qualityLabels[q] ?? q}
              </button>
            ))}
          </div>
        </div>

        {/* Bedtime — custom +/- stepper + quick chips (replaces fiddly type="time" input) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className={`text-[12px] font-semibold uppercase tracking-wider text-muted-foreground ${t.fontClass}`}>
              {t.bedtimeLabel}
            </p>
            <span className={`text-[12px] font-bold px-2 py-1 rounded-full whitespace-nowrap ${t.fontClass} ${
              bedtimeAdherence(bedtime) === 'within'
                ? 'bg-[#E8F2EB] text-[#1A3D28]'
                : bedtimeAdherence(bedtime) === 'late_ok'
                ? 'bg-[#FDF3DC] text-[#C9963A]'
                : 'bg-[#F9E6B8] text-[#7A5020]'
            }`}>
              {bedtimeAdherence(bedtime) === 'within' ? t.withinWindow : bedtimeAdherence(bedtime) === 'late_ok' ? t.lateOk : t.outsideWindow}
            </span>
          </div>
          <BedtimeStepper value={bedtime} onChange={setBedtime} lang={lang} />
          <p className={`text-[12px] text-[#7A9A82] italic mt-2 text-center ${t.fontClass}`}>
            {t.goldenHint}
          </p>
        </div>

        {/* Save button */}
        <Button
          onClick={save}
          className="w-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white"
          size="sm"
        >
          <span className={t.fontClass}>{todayEntry ? t.updateTonight : t.saveTonight}</span>
        </Button>

        {/* 30-day Sleep Window Heatmap */}
        <div className="rounded-lg bg-white/60 p-3 border border-[#EDE7D9]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#2D5A3D]" />
              <span className={`text-[12px] font-bold uppercase tracking-wider text-[#1A3D28] ${t.fontClass}`}>
                {t.sleepWindowTitle}
              </span>
            </div>
            <span className={`text-[12px] font-bold px-2 py-0.5 rounded-full ${
              adherencePct >= 70
                ? 'bg-[#E8F2EB] text-[#1A3D28]'
                : adherencePct >= 40
                ? 'bg-[#FDF3DC] text-[#C9963A]'
                : 'bg-[#F9E6B8] text-[#7A5020]'
            }`}>
              <span className={t.fontClass}>{adherencePct}{t.adherenceLabel}</span>
            </span>
          </div>
          <div className="grid grid-cols-10 gap-1">
            {heatmap30.map((d) => {
              const dateNum = new Date(d.date).getDate();
              const colorClass = d.adherence === 'within'
                ? 'bg-[#2D5A3D]'
                : d.adherence === 'late_ok'
                ? 'bg-[#C9963A]'
                : d.adherence === 'late_bad'
                ? 'bg-[#C9631A]'
                : 'bg-[#EDE7D9]';
              return (
                <div
                  key={d.date}
                  className={`aspect-square rounded ${colorClass} flex items-center justify-center text-[12px] font-bold text-white shadow-sm`}
                  title={`${d.date}: ${d.entry?.bedtime ? `Bedtime ${d.entry.bedtime}` : 'Not logged'}`}
                >
                  {dateNum}
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-4 gap-1 mt-2 text-[12px]">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-[#2D5A3D]" />
              <span className={`text-[#2D5A3D] ${t.fontClass}`}>{t.inWindow} ({adherenceCounts.within})</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-[#C9963A]" />
              <span className={`text-[#2D5A3D] ${t.fontClass}`}>{t.lateOkLabel} ({adherenceCounts.late_ok})</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-[#C9631A]" />
              <span className={`text-[#2D5A3D] ${t.fontClass}`}>{t.outsideLabel} ({adherenceCounts.late_bad})</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-[#EDE7D9]" />
              <span className={`text-[#2D5A3D] ${t.fontClass}`}>{t.notLogged} ({adherenceCounts.unknown})</span>
            </div>
          </div>
        </div>

        {/* 7-day mini history */}
        <div>
          <p className={`text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 ${t.fontClass}`}>
            {t.last7}
          </p>
          <div className="flex items-end justify-between gap-1.5 h-16">
            {history.reverse().map(d => {
              const dayLabel = new Date(d.date).toLocaleDateString('en-US', {
                weekday: 'narrow',
              });
              const heightPct = d.entry ? Math.min(100, (d.entry.hours / 12) * 100) : 0;
              const barColor = !d.entry
                ? 'bg-white/40'
                : d.entry.hours >= 7 && d.entry.hours <= 9
                ? 'bg-[#3D7A52]'
                : 'bg-[#C9963A]';
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                  <div className="flex-1 flex items-end w-full">
                    <div
                      className={`w-full rounded-t ${barColor} transition-all`}
                      style={{ height: `${heightPct}%`, minHeight: d.entry ? '8%' : '4%' }}
                      title={d.entry ? `${d.entry.hours} hrs · ${d.entry.quality}` : 'Not logged'}
                    />
                  </div>
                  <span className="text-[12px] text-muted-foreground font-medium">
                    {dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SleepTracker;
