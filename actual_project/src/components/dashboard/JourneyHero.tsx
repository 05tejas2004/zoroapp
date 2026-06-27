import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import type { ActiveTab } from '../../App';
import { PHASES, dayInProtocol, phaseForDay, type Phase } from '../../utils/protocolPhase';

// ─────────────────────────────────────────────────────────────────────────────
// JourneyHero — orients the patient in their 90-day "Heal From The Root"
// protocol. Shows current day, phase, progress bar, and a phase-specific
// motivational line. Tap to open the full Protocol Calendar.
// ─────────────────────────────────────────────────────────────────────────────

interface JourneyHeroProps {
  /** Protocol start date (ISO string). Defaults to 30 days ago if not provided. */
  startDate?: string;
  navigateTo: (tab: ActiveTab) => void;
}

type Lang = 'en' | 'hi' | 'te' | 'kn';
const getCurrentLang = (): Lang => {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  return (stored === 'hi' || stored === 'te' || stored === 'kn') ? (stored as Lang) : 'en';
};

// R104+ (2026-06-02) — Rule 12 retrofit: JourneyHero upgraded from {en, hi}
// 2-lang to all 4 langs. Per Rule 13 Tier 1, brand+concept words kept English
// (Heal From The Root, Phase 1/2/3, Clean/Heal/Maintain). Per Rule 14, no
// genitive between English words; respectful 2nd person.
const UI_LABELS: Record<Lang, {
  chip: string;
  dayOfNinety: (n: number) => string;
  progress: string;
  overall: string;
  viewCalendar: string;
}> = {
  en: {
    chip: '✨ Your 90-Day Journey',
    dayOfNinety: (n) => `Day ${n} of 90`,
    progress: 'Progress',
    overall: 'Overall',
    viewCalendar: 'View 90-day calendar',
  },
  hi: {
    chip: '✨ आपका 90-दिन का Heal From The Root सफर',
    dayOfNinety: (n) => `दिन ${n} / 90`,
    progress: 'Progress',
    overall: 'कुल मिलाकर',
    viewCalendar: '90-दिन calendar देखें',
  },
  te: {
    chip: '✨ మీ 90-రోజుల Heal From The Root ప్రయాణం',
    dayOfNinety: (n) => `రోజు ${n} / 90`,
    progress: 'Progress',
    overall: 'మొత్తం',
    viewCalendar: '90-రోజుల calendar చూడండి',
  },
  kn: {
    chip: '✨ ನಿಮ್ಮ 90-ದಿನಗಳ Heal From The Root ಪ್ರಯಾಣ',
    dayOfNinety: (n) => `ದಿನ ${n} / 90`,
    progress: 'Progress',
    overall: 'ಒಟ್ಟು',
    viewCalendar: '90-ದಿನಗಳ calendar ನೋಡಿ',
  },
};

const JourneyHero: React.FC<JourneyHeroProps> = ({ startDate, navigateTo }) => {
  // R104+ — full 4-lang support (Rule 12).
  const lang = getCurrentLang();
  const T = UI_LABELS[lang];

  const day = dayInProtocol(startDate);
  const phase = phaseForDay(day);

  // Progress within phase (for in-phase progress) AND overall 0-90 progress
  const phaseLength = phase.range[1] - phase.range[0] + 1;
  const phaseElapsed = Math.min(phaseLength, day - phase.range[0] + 1);
  const phasePct = Math.round((phaseElapsed / phaseLength) * 100);
  const overallPct = Math.min(100, Math.round((day / 90) * 100));

  const isFirstCycleOnly = day <= 90;

  // Sir's UX (2026-05-21): Premium gradient design matching other Dashboard cards.
  // Phase-aware color: Phase 1 Clean = emerald/teal, Phase 2 Heal = violet/rose, Phase 3 Maintain = amber/orange
  const phaseColor = phase.name.en.includes('Clean') ? 'from-[#2D5A3D] via-[#2D5A3D] to-[#1A3D28]'
    : phase.name.en.includes('Heal') ? 'from-[#1A3D28] via-[#2D5A3D] to-[#C9963A]'
    : 'from-[#C9963A] via-[#A07830] to-[#7A5C20]';
  const phaseGlow = phase.name.en.includes('Clean') ? 'from-[#C8E0CE]/40 to-[#E8F2EB]/30'
    : phase.name.en.includes('Heal') ? 'from-[#C8E0CE]/40 to-[#C9963A]/20'
    : 'from-[#C9963A]/30 to-[#C9963A]/20';

  return (
    <button
      onClick={() => navigateTo('journey')}
      className="w-full text-left group"
      aria-label="Open protocol journey calendar"
    >
      <div className={`relative rounded-[20px] overflow-hidden text-white p-5 shadow-md transition-all group-hover:shadow-lg group-hover:-translate-y-0.5 bg-gradient-to-br ${phaseColor}`}>
        {/* Decorative radial glow */}
        <div className={`absolute -top-12 -right-12 w-48 h-48 rounded-full pointer-events-none bg-gradient-to-br ${phaseGlow} blur-2xl`} />
        <div className="absolute -bottom-16 -left-12 w-48 h-48 rounded-full pointer-events-none bg-white/5 blur-3xl" />

        {/* Patch R43 (2026-05-26) — Sir's directive: match TodaysMealHero
            typography pattern exactly. Increase chip + body + CTA contrast
            (white/95 → white) so it reads with the same authority as the
            Nutrition next-meal hero. */}
        {/* Premium chip — matches TodaysMealHero status chip */}
        <div className="relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm mb-2">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-white">
            {T.chip}
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight relative">
          {T.dayOfNinety(day)}
        </h2>
        <p className="text-base text-white mt-1 relative font-bold">
          {phase.name[lang]}
        </p>
        <p className="text-sm text-white/95 mt-2.5 leading-snug relative">
          {phase.motivation[lang]}
        </p>

        {/* Progress bars (white fill on translucent white track) */}
        <div className="mt-4 space-y-3 relative">
          <div>
            <div className="flex items-center justify-between text-[13px] font-bold uppercase tracking-wider text-white mb-1">
              <span>{phase.name[lang]} {T.progress}</span>
              <span>{phaseElapsed} / {phaseLength}</span>
            </div>
            <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out bg-[#F7F3EC]"
                style={{ width: `${phasePct}%` }}
              />
            </div>
          </div>
          {isFirstCycleOnly && (
            <div>
              <div className="flex items-center justify-between text-[13px] font-bold uppercase tracking-wider text-white mb-1">
                <span>{T.overall}</span>
                <span>{day} / 90</span>
              </div>
              <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out bg-[#F7F3EC]"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* CTA footer — matches TodaysMealHero CTA pattern */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/25 text-[13px] font-bold relative text-white">
          <span>{T.viewCalendar}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </button>
  );
};

export default JourneyHero;


