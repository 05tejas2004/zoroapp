import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles, Calendar as CalendarIcon, BookOpen, Droplet, Check, Lock, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Sunrise, ArrowRight } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { useAppContext } from './AppContext';
import { useReadLessons } from '../hooks/useReadLessons';
import { LESSONS } from '../data/lessons';
import { findRecipe } from '../data/recipes';

interface ProtocolCalendarProps {
  navigateTo?: (tab: string) => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// 90-Day Protocol Calendar
// Visualizes the 3-phase "Heal From The Root" journey on a date grid.
// Reads start date from userData.startDate; defaults to today if not set.
// ─────────────────────────────────────────────────────────────────────────────

type PhaseId = 'clean' | 'heal' | 'maintain' | 'extended';

// R104+ (2026-06-02) — Rule 12 retrofit: PhaseDef + cleanses upgraded from
// {en, hi} 2-lang to all 4 langs. Per Rule 13 Tier 1, "Phase 1/2/3" + clinical
// names (Liver/Kidney Cleanse) kept English in all 4 langs.
type Lang = 'en' | 'hi' | 'te' | 'kn';
const getCurrentLang = (): Lang => {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  return (stored === 'hi' || stored === 'te' || stored === 'kn') ? (stored as Lang) : 'en';
};

interface PhaseDef {
  id: PhaseId;
  name: Record<Lang, string>;
  range: { start: number; end: number };
  color: string;
  bg: string;
  description: Record<Lang, string>;
}

const PHASES: PhaseDef[] = [
  {
    id: 'clean',
    name: {
      en: 'Phase 1 — Clean',
      hi: 'Phase 1 — Clean',
      te: 'Phase 1 — Clean',
      kn: 'Phase 1 — Clean',
    },
    range: { start: 1, end: 30 },
    color: '#C9963A',
    bg: 'bg-[#FDF3DC] border-[#C9963A]',
    description: {
      en: 'Gut reset, toxin clearance, gut bacteria develop, liver\'s first cleanse',
      hi: 'आँत reset, toxin सफाई, gut bacteria बनना, liver की पहली सफाई',
      te: 'Gut reset, toxin clearance, gut bacteria అభివృద్ధి, liver మొదటి cleanse',
      kn: 'Gut reset, toxin clearance, gut bacteria ಬೆಳವಣಿಗೆ, liver ಮೊದಲ cleanse',
    },
  },
  {
    id: 'heal',
    name: {
      en: 'Phase 2 — Heal',
      hi: 'Phase 2 — Heal',
      te: 'Phase 2 — Heal',
      kn: 'Phase 2 — Heal',
    },
    range: { start: 31, end: 75 },
    color: '#3D7A52',
    bg: 'bg-[#E8F2EB] border-[#C8E0CE]',
    description: {
      en: 'Nutrient absorption improves, organ repair accelerates, lab values shift',
      hi: 'पोषण absorb सुधार, अंगों की मरम्मत तेज़, lab values बदलती',
      te: 'పోషక శోషణ మెరుగుపడుతుంది, organ repair వేగవంతం, lab values మారతాయి',
      kn: 'ಪೋಷಕ ಹೀರಿಕೆ ಸುಧಾರಣೆ, organ repair ವೇಗ, lab values ಬದಲಾವಣೆ',
    },
  },
  {
    id: 'maintain',
    name: {
      en: 'Phase 3 — Maintain',
      hi: 'Phase 3 — Maintain',
      te: 'Phase 3 — Maintain',
      kn: 'Phase 3 — Maintain',
    },
    range: { start: 76, end: 90 },
    color: '#3D7A52',
    bg: 'bg-[#FDF3DC] border-[#C8E0CE]',
    description: {
      en: 'Stability, consolidation, medication reduction toward final progress',
      hi: 'स्थिरता, consolidation, दवा कम होकर अंतिम progress की ओर',
      te: 'స్థిరత్వం, consolidation, మందుల తగ్గింపుతో అంతిమ progress వైపు',
      kn: 'ಸ್ಥಿರತೆ, consolidation, ಔಷಧ ಕಡಿತದೊಂದಿಗೆ ಅಂತಿಮ progress ಕಡೆಗೆ',
    },
  },
  {
    id: 'extended',
    name: {
      en: 'Beyond Day 90',
      hi: 'Day 90 के बाद',
      te: 'Day 90 తరువాత',
      kn: 'Day 90 ನಂತರ',
    },
    range: { start: 91, end: 365 },
    color: '#7A7A7A',
    bg: 'bg-[#EDE7D9] border-[#D5CCB8]',
    description: {
      en: 'Lifelong maintenance. Optional next 90-day cycle for deeper reversal.',
      hi: 'जीवन-भर रखरखाव। गहरी reversal के लिए अगला 90-दिन cycle विकल्प।',
      te: 'జీవితకాల maintenance. మరింత లోతైన reversal కోసం తదుపరి 90-day cycle ఐచ్ఛికం.',
      kn: 'ಜೀವನಪರ್ಯಂತ maintenance. ಆಳವಾದ reversal ಗಾಗಿ ಮುಂದಿನ 90-day cycle ಐಚ್ಛಿಕ.',
    },
  },
];

// Supervised cleanse days per book Ch.12 — 4-lang per Rule 12
const SUPERVISED_CLEANSES: Record<number, Record<Lang, string>> = {
  25: {
    en: '1st Liver Cleanse (supervised)',
    hi: '1st Liver Cleanse (निगरानी में)',
    te: '1st Liver Cleanse (పర్యవేక్షణలో)',
    kn: '1st Liver Cleanse (ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ)',
  },
  32: {
    en: '1st Kidney Cleanse (supervised)',
    hi: '1st Kidney Cleanse (निगरानी में)',
    te: '1st Kidney Cleanse (పర్యవేక్షణలో)',
    kn: '1st Kidney Cleanse (ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ)',
  },
  50: {
    en: '2nd Liver Cleanse',
    hi: '2nd Liver Cleanse',
    te: '2nd Liver Cleanse',
    kn: '2nd Liver Cleanse',
  },
  60: {
    en: '2nd Kidney Cleanse',
    hi: '2nd Kidney Cleanse',
    te: '2nd Kidney Cleanse',
    kn: '2nd Kidney Cleanse',
  },
  75: {
    en: '3rd Liver Cleanse',
    hi: '3rd Liver Cleanse',
    te: '3rd Liver Cleanse',
    kn: '3rd Liver Cleanse',
  },
};

// Therapeutic juice rotation across 90 days (rough mapping)
const JUICE_ROTATION = [
  'kidney_flush', 'blood_builder', 'general_tonic', 'cleansing_energy', 'potassium_juice',
  'acne_fighter', 'skin_cleanser', 'arthritis_relief', 'allergy_cleanser', 'water_cleanser',
];

function getPhaseForDay(day: number): PhaseDef {
  return PHASES.find((p) => day >= p.range.start && day <= p.range.end) || PHASES[PHASES.length - 1];
}

// Patch R17 TS-C2 fix (2026-05-25): properly typed DayData shape.
// Matches the inline `selectedDayData` object built in ProtocolCalendar.
export interface DayData {
  day: number;
  date: Date;
  phase: PhaseDef;
  cleanse: { en: string; hi: string } | undefined;
  lesson: ReturnType<typeof LESSONS.find>;
  juice: ReturnType<typeof findRecipe>;
  isPast: boolean;
  isToday: boolean;
  isFuture: boolean;
}

function dateForDay(startDate: Date, day: number): Date {
  const d = new Date(startDate);
  d.setDate(d.getDate() + day - 1);
  return d;
}

function daysBetween(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

const GRID_COLLAPSED_KEY = 'zoro:journey:gridCollapsed';

// R104+ — replaced isHindiUser flag with full lang resolver (Rule 12)
const lang: Lang = getCurrentLang();
const isHindiUser: boolean = lang === 'hi';

const ProtocolCalendar: React.FC<ProtocolCalendarProps> = ({ navigateTo }) => {
  const { userData, dailyLogs } = useAppContext();
  const { isRead } = useReadLessons();
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [gridCollapsed, setGridCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(GRID_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(GRID_COLLAPSED_KEY, gridCollapsed ? '1' : '0');
    } catch {}
  }, [gridCollapsed]);

  // Compute Day 1 — use userData.startDate or fallback to 30 days ago for demo
  const protocolStartDate = useMemo(() => {
    if (userData.startDate) {
      const d = new Date(userData.startDate);
      if (!isNaN(d.getTime())) return d;
    }
    const fallback = new Date();
    fallback.setDate(fallback.getDate() - 30);
    return fallback;
  }, [userData.startDate]);

  const today = useMemo(() => new Date(), []);
  const currentDay = Math.max(1, daysBetween(protocolStartDate, today) + 1);
  const currentPhase = getPhaseForDay(currentDay);

  // Render 90-day grid
  const days = Array.from({ length: 90 }, (_, i) => i + 1);

  const selectedDayData = selectedDay
    ? {
        day: selectedDay,
        date: dateForDay(protocolStartDate, selectedDay),
        phase: getPhaseForDay(selectedDay),
        cleanse: SUPERVISED_CLEANSES[selectedDay],
        lesson: LESSONS.find((l) => l.day === selectedDay),
        juice: findRecipe(JUICE_ROTATION[(selectedDay - 1) % JUICE_ROTATION.length]),
        isPast: selectedDay < currentDay,
        isToday: selectedDay === currentDay,
        isFuture: selectedDay > currentDay,
      }
    : null;

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      {/* Header */}
      <Card className="tint-emerald border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <CalendarIcon className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              90-Day Protocol Journey
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#C9963A] via-[#2D5A3D] to-[#1A3D28] bg-clip-text text-transparent">
            Heal From The Root — Your Calendar
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Phase 1 Clean (Day 1–30) → Phase 2 Heal (Day 31–75) → Phase 3 Maintain (Day 76–90).
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              तीन चरण — सफाई, healing, स्थिरता।
            </p>
          )}
        </CardContent>
      </Card>

      {/* Today's status */}
      <Card className={`${currentPhase.bg} border-2`}>
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">
                Today is Day {currentDay} · {currentDay <= 90 ? currentPhase.name[lang] : 'Beyond Day 90'}
              </p>
              <p className="text-xs text-[#2D5A3D] mt-1">{currentPhase.description[lang]}</p>
              {false && (
                <p className="text-[12px] text-[#2D5A3D] italic font-hindi">{currentPhase.description[lang]}</p>
              )}
            </div>
            <div
              className="h-14 w-14 rounded-full flex items-center justify-center text-white font-bold text-xl shrink-0 shadow-sm"
              style={{ backgroundColor: currentPhase.color }}
            >
              {currentDay}
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#EDE7D9]">
            <p className="text-[12px] text-[#2D5A3D]">
              <span className="font-bold">Protocol started:</span>{' '}
              {protocolStartDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
              {!userData.startDate && <span className="text-[#C9963A] italic"> (defaulted to 30 days ago — set startDate in profile)</span>}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Phase legend */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PHASES.slice(0, 3).map((p) => (
          <div key={p.id} className={`${p.bg} border rounded-lg p-2 text-center`}>
            <p className="text-[12px] font-bold text-[#1A3D28]">{p.name[lang]}</p>
            <p className="text-[12px] text-[#2D5A3D]">Day {p.range.start}–{p.range.end}</p>
          </div>
        ))}
        <div className="bg-red-100 border border-red-300 rounded-lg p-2 text-center">
          <p className="text-[12px] font-bold text-red-900">🩺 Cleanse Days</p>
          <p className="text-[12px] text-red-700">25, 32, 50, 60, 75</p>
        </div>
      </div>

      {/* 90-day grid (collapsible) */}
      <Card>
        <CardContent className="pt-4 pb-4">
          {/* Collapsible header */}
          <button
            type="button"
            onClick={() => setGridCollapsed((v) => !v)}
            aria-expanded={!gridCollapsed}
            aria-controls="protocol-day-grid"
            className="w-full flex items-center justify-between gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A3D] rounded-md -mx-1 px-1 py-1"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CalendarIcon className="h-4 w-4 text-[#2D5A3D] shrink-0" />
              <div className="text-left min-w-0">
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
                  90-Day Grid · {gridCollapsed ? 'tap to expand' : 'tap to collapse'}
                </p>
                {isHindiUser && (
                  <p className="text-[12px] text-[#7A9A82] italic truncate font-hindi">
                    पूरे 90 दिन एक नज़र में — {gridCollapsed ? 'खोलें' : 'बंद करें'}
                  </p>
                )}
              </div>
            </div>
            <span className="shrink-0 h-7 w-7 rounded-full bg-[#E8F2EB] border border-[#E8F2EB] flex items-center justify-center text-[#2D5A3D] group-hover:bg-[#E8F2EB] transition-colors">
              {gridCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </span>
          </button>

          {gridCollapsed && (
            <div className="mt-3 pt-3 border-t border-[#EDE7D9] flex items-center gap-2 text-[12px] text-[#2D5A3D]">
              <span className="font-bold text-[#1A3D28]">Day {currentDay} / 90</span>
              <span className="text-[#7A9A82]">·</span>
              <span>{currentPhase.name[lang]}</span>
              <span className="ml-auto text-[12px] text-[#7A9A82] italic">grid hidden</span>
            </div>
          )}

          {!gridCollapsed && (<>
          <div id="protocol-day-grid" className="grid grid-cols-10 gap-1.5 mt-3">
            {days.map((day) => {
              const phase = getPhaseForDay(day);
              const isCleanse = day in SUPERVISED_CLEANSES;
              const date = dateForDay(protocolStartDate, day);
              const dateKey = date.toISOString().split('T')[0];
              const hasLog = (dailyLogs[dateKey]?.length ?? 0) > 0;
              const lessonRead = isRead(day);
              const isToday = day === currentDay;
              const isPast = day < currentDay;
              const isFuture = day > currentDay;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`relative aspect-square rounded-md border-2 flex flex-col items-center justify-center text-[12px] font-bold transition-all hover:scale-110 hover:shadow-md ${
                    isToday
                      ? 'ring-2 ring-[#1A3D28] ring-offset-1 z-10'
                      : ''
                  } ${
                    isFuture
                      ? 'opacity-50 bg-[#F7F3EC] border-[#EDE7D9] text-[#7A9A82]'
                      : `${phase.bg} border-current`
                  }`}
                  style={{
                    color: isFuture ? undefined : phase.color,
                  }}
                  title={`Day ${day} — ${date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`}
                >
                  {day}
                  {isCleanse && (
                    <span className="absolute -top-1 -right-1 text-[8px]" title="Supervised cleanse day">🩺</span>
                  )}
                  {hasLog && isPast && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#2D5A3D] border border-white" title="Meal logged" />
                  )}
                  {lessonRead && (
                    <span className="absolute -bottom-0.5 -left-0.5 h-2 w-2 rounded-full bg-[#C9963A] border border-white" title="Lesson read" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-[#EDE7D9] flex items-center gap-3 flex-wrap text-[12px] text-[#2D5A3D]">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#2D5A3D]" /> Meal logged
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#C9963A]" /> Lesson read
            </span>
            <span>🩺 Supervised cleanse day</span>
            <span className="border-l border-[#D5CCB8] pl-3">Tap any day for details</span>
          </div>
          </>)}
        </CardContent>
      </Card>

      {/* Day detail modal */}
      {selectedDayData && (
        <DayDetailModal
          data={selectedDayData}
          onClose={() => setSelectedDay(null)}
          navigateTo={navigateTo}
        />
      )}
    </div>
  );
};

// ─── Day Detail Modal ──────────────────────────────────────────────────────

const DayDetailModal: React.FC<{
  data: DayData;
  onClose: () => void;
  navigateTo?: (tab: string) => void;
}> = ({ data, onClose, navigateTo }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F3EC] rounded-[20px] shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-5 ${data.phase.bg} border-b-2 rounded-t-2xl`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
                {data.phase.name[lang]}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A3D28]">Day {data.day}</h2>
              <p className="text-xs text-[#2D5A3D] mt-0.5">
                {data.date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', weekday: 'long' })}
              </p>
              <div className="flex items-center gap-2 mt-2">
                {data.isToday && (
                  <span className="text-[12px] font-bold bg-[#1A3D28] text-white px-2 py-0.5 rounded">TODAY</span>
                )}
                {data.isPast && (
                  <span className="text-[12px] font-bold bg-[#EDE7D9] text-[#2D5A3D] px-2 py-0.5 rounded">Past</span>
                )}
                {data.isFuture && (
                  <span className="text-[12px] font-bold bg-[#FDF3DC] text-[#C9963A] px-2 py-0.5 rounded flex items-center gap-1">
                    <Lock className="h-2.5 w-2.5" />
                    Future
                  </span>
                )}
              </div>
            </div>
            <button onClick={onClose} className="text-[#7A9A82] hover:text-[#2D5A3D] text-xl leading-none">×</button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-3">
          {/* Cleanse warning */}
          {data.cleanse && (
            <div className="bg-red-50 border-2 border-red-300 rounded-lg p-3">
              <p className="text-xs font-bold text-red-900 mb-1">🩺 SUPERVISED CLEANSE DAY</p>
              <p className="text-xs text-[#1A3D28]">{data.cleanse[lang]}</p>
              <p className="text-[12px] text-red-700 mt-2 font-bold">
                ⚠ Do NOT self-administer. Coordinate with Dr. Srinivas or a qualified physician.
              </p>
              {navigateTo && (
                <button
                  onClick={() => { onClose(); navigateTo('cleanse_education'); }}
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 active:scale-[0.98] transition-all"
                >
                  Learn about supervised cleanses
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {/* Lesson */}
          {data.lesson && (
            <div className="bg-[#FDF3DC] border border-[#E8F2EB] rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="h-4 w-4 text-[#2D5A3D]" />
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#1A3D28]">
                  Day {data.day} Lesson
                </p>
              </div>
              <p className="text-sm font-bold text-[#1A3D28]">{data.lesson.title}</p>
              <p className="text-[12px] text-[#2D5A3D] italic mt-1">{data.lesson.themeTag}</p>
              <p className="text-xs text-[#2D5A3D] mt-2">
                <span className="font-bold text-red-700">Myth:</span> {data.lesson.commonBelief}
              </p>
            </div>
          )}

          {/* Juice */}
          {data.juice && (
            <div className="bg-[#E8F2EB] border border-[#E8F2EB] rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Droplet className="h-4 w-4 text-[#2D5A3D]" />
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#1A3D28]">
                  Recommended Juice Today
                </p>
              </div>
              <p className="text-sm font-bold text-[#1A3D28]">{data.juice.name.en}</p>
              {isHindiUser && data.juice.name.hi !== data.juice.name.en && (
                <p className="text-[12px] text-[#2D5A3D] italic font-hindi">{data.juice.name.hi}</p>
              )}
              <p className="text-xs text-[#2D5A3D] mt-2">{data.juice.benefits.en}</p>
            </div>
          )}

          {/* Phase context */}
          <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg p-3">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">
              Phase Focus
            </p>
            <p className="text-xs text-[#2D5A3D]">{data.phase.description[lang]}</p>
          </div>

          {data.isFuture && (
            <div className="bg-[#FDF3DC] border border-[#FDF3DC] rounded-lg p-3 flex items-start gap-2">
              <Sunrise className="h-4 w-4 text-[#C9963A] shrink-0 mt-0.5" />
              <p className="text-xs text-[#2D5A3D]">
                This day is in the future. Tap on past or today's day to see logged data.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#EDE7D9] bg-[#F7F3EC] rounded-b-2xl">
          <button onClick={onClose} className="ui-button-primary w-full">Close</button>
        </div>
      </div>
    </div>
  );
};

// Patch R17 TS-C2 fix (2026-05-25): removed `null as any` stub. Real shape
// is built inline in ProtocolCalendar via selectedDayData; we extract it
// into a proper exported interface so DayDetailModal can type its prop.
//
// Was: `function getDayData() { return null as any; }` →
// hidden any cascade through DayDetailModal data prop.
export default ProtocolCalendar;

