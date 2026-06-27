import React, { useState } from 'react';
import { Sparkles, Timer, Utensils, RotateCcw, Clock, ChevronRight } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { useAppContext } from './AppContext';
import { useFastingWindow, FAST_STAGES, type FastStage } from '../hooks/useFastingWindow';

// ─── 4-lang strings (Rule 12 — 2026-06-08) ───────────────────────────────────
type FTLang = 'en' | 'hi' | 'te' | 'kn';

function readFTLang(): FTLang {
  const s = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
  return (s === 'hi' || s === 'te' || s === 'kn') ? s : 'en';
}

const FT_T: Record<FTLang, {
  fastingWindow: string;
  activeFast: string;
  noActiveFast: string;
  fastSubtitle: string;
  breakFast: string;
  reset: string;
  showStages: string;
  hideStages: string;
  allStages: string;
  timeFasting: string;
  now: string;
  ofStage: string;
  next: string;
  inHr: string;
  whatsHappening: string;
  noFastYet: string;
  logMealTip: string;
  startCounter: string;
}> = {
  en: {
    fastingWindow: 'Fasting Window',
    activeFast: 'Active Fast',
    noActiveFast: 'No Active Fast',
    fastSubtitle: '',
    breakFast: 'Break Fast',
    reset: 'Reset',
    showStages: 'Show',
    hideStages: 'Hide',
    allStages: 'all 8 stages',
    timeFasting: 'Time fasting',
    now: 'Now',
    ofStage: '% of stage',
    next: 'Next:',
    inHr: 'in',
    whatsHappening: "What's happening now",
    noFastYet: 'No fast tracked yet',
    logMealTip: 'Log a meal to start tracking your fasting window automatically.',
    startCounter: 'I just ate — start fast counter',
  },
  hi: {
    fastingWindow: 'Fasting Window',
    activeFast: 'Active Fast · उपवास चल रहा',
    noActiveFast: 'No Active Fast · उपवास नहीं',
    fastSubtitle: '· उपवास Window',
    breakFast: 'Break Fast / भोजन शुरू',
    reset: 'Reset',
    showStages: 'दिखाएँ',
    hideStages: 'छुपाएँ',
    allStages: '8 सभी stages',
    timeFasting: 'उपवास का समय',
    now: 'अभी',
    ofStage: '% stage में',
    next: 'अगला:',
    inHr: 'घंटे में',
    whatsHappening: 'अभी शरीर में क्या हो रहा है',
    noFastYet: 'अभी कोई fast track नहीं',
    logMealTip: 'भोजन log करें — उपवास window automatic track होगा।',
    startCounter: 'मैंने अभी खाया — fast counter शुरू करें',
  },
  te: {
    fastingWindow: 'Fasting Window',
    activeFast: 'Active Fast · ఉపవాసం జరుగుతోంది',
    noActiveFast: 'No Active Fast · ఉపవాసం లేదు',
    fastSubtitle: '· ఉపవాస Window',
    breakFast: 'Break Fast / భోజనం ప్రారంభ',
    reset: 'Reset',
    showStages: 'చూపించండి',
    hideStages: 'దాచండి',
    allStages: '8 stages అన్నీ',
    timeFasting: 'ఉపవాస సమయం',
    now: 'ఇప్పుడు',
    ofStage: '% stage లో',
    next: 'తర్వాత:',
    inHr: 'గంటల్లో',
    whatsHappening: 'ఇప్పుడు శరీరంలో ఏమి జరుగుతోంది',
    noFastYet: 'ఇంకా fast track చేయలేదు',
    logMealTip: 'భోజనం log చేయండి — ఉపవాస window automatic track అవుతుంది.',
    startCounter: 'నేను ఇప్పుడే తిన్నాను — fast counter మొదలుపెట్టు',
  },
  kn: {
    fastingWindow: 'Fasting Window',
    activeFast: 'Active Fast · ಉಪವಾಸ ನಡೆಯುತ್ತಿದೆ',
    noActiveFast: 'No Active Fast · ಉಪವಾಸ ಇಲ್ಲ',
    fastSubtitle: '· ಉಪವಾಸ Window',
    breakFast: 'Break Fast / ಊಟ ಪ್ರಾರಂಭ',
    reset: 'Reset',
    showStages: 'ತೋರಿಸಿ',
    hideStages: 'ಮರೆಮಾಡಿ',
    allStages: '8 stages ಎಲ್ಲಾ',
    timeFasting: 'ಉಪವಾಸ ಸಮಯ',
    now: 'ಈಗ',
    ofStage: '% stage ನಲ್ಲಿ',
    next: 'ಮುಂದೆ:',
    inHr: 'ಗಂಟೆಯಲ್ಲಿ',
    whatsHappening: 'ಈಗ ದೇಹದಲ್ಲಿ ಏನಾಗುತ್ತಿದೆ',
    noFastYet: 'ಇನ್ನೂ fast track ಮಾಡಿಲ್ಲ',
    logMealTip: 'ಊಟ log ಮಾಡಿ — ಉಪವಾಸ window automatic track ಆಗುತ್ತದೆ.',
    startCounter: 'ನಾನು ಈಗಷ್ಟೇ ತಿಂದೆ — fast counter ಆರಂಭಿಸಿ',
  },
};

const FastingTracker: React.FC = () => {
  const { dailyLogs } = useAppContext();
  const fast = useFastingWindow(dailyLogs);
  const [showAllStages, setShowAllStages] = useState(false);
  const lang = readFTLang();
  const T = FT_T[lang];

  return (
    <Card className={`${fast.stage.bgClass} border-[#EDE7D9] overflow-hidden relative`}>
      <div
        className="absolute -top-10 -right-6 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-30"
        style={{ background: `radial-gradient(circle, ${fast.stage.color}, transparent)` }}
      />
      <CardContent className="relative pt-5 pb-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-[#2D5A3D]" />
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                {T.fastingWindow}
              </p>
            </div>
            <h2 className="font-display text-lg font-bold text-[#1A3D28]">
              {fast.isActive ? T.activeFast : T.noActiveFast}
            </h2>
          </div>
        </div>

        {fast.isActive ? (
          <>
            <ActiveFastView fast={fast} lang={lang} T={T} />

            <div className="grid grid-cols-2 gap-2 mt-4">
              <button
                onClick={fast.markMealNow}
                className="ui-button-primary text-sm py-2 flex items-center justify-center gap-1.5"
              >
                <Utensils className="h-3.5 w-3.5" />
                {T.breakFast}
              </button>
              <button
                onClick={fast.clearFast}
                className="ui-button-secondary text-sm py-2 flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {T.reset}
              </button>
            </div>
          </>
        ) : (
          <NoFastView onStart={fast.markMealNow} lang={lang} T={T} />
        )}

        {/* Stages legend */}
        <div className="mt-4 pt-3 border-t border-[#EDE7D9]">
          <button
            onClick={() => setShowAllStages((s) => !s)}
            className="flex items-center gap-1 text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] hover:text-[#1A3D28] mb-2"
          >
            <Sparkles className="h-3 w-3" />
            {showAllStages ? T.hideStages : T.showStages} {T.allStages}
            <ChevronRight className={`h-3 w-3 transition-transform ${showAllStages ? 'rotate-90' : ''}`} />
          </button>
          {showAllStages && (
            <div className="space-y-1.5">
              {FAST_STAGES.map((s) => {
                const isCurrent = fast.stage.id === s.id && fast.isActive;
                return (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between gap-2 p-2 rounded-md transition-all ${
                      isCurrent ? 'bg-[#F7F3EC] shadow-sm border border-[#D5CCB8]' : 'bg-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.color, opacity: isCurrent ? 1 : 0.6 }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1A3D28] truncate">{s.name[lang]}</p>
                        <p className="text-[12px] text-[#7A9A82] truncate">{s.name.en}</p>
                      </div>
                    </div>
                    <div className="text-right ml-2 shrink-0">
                      <p className="text-[12px] font-mono text-[#2D5A3D]">
                        {s.minHours}–{s.maxHours === 999 ? '∞' : s.maxHours}h
                      </p>
                      {isCurrent && (
                        <p className="text-[12px] font-bold uppercase" style={{ color: s.color }}>
                          {T.now}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// ─── Sub-views ──────────────────────────────────────────────────────────────

const ActiveFastView: React.FC<{
  fast: ReturnType<typeof useFastingWindow>;
  lang: FTLang;
  T: typeof FT_T['en'];
}> = ({ fast, lang, T }) => {
  const stage = fast.stage;
  return (
    <div className="space-y-3">
      {/* Big counter */}
      <div className="flex items-center justify-center bg-white/60 rounded-[20px] py-4 px-3 border border-[#EDE7D9]">
        <div className="text-center">
          <p className="text-[12px] font-bold uppercase tracking-widest text-[#7A9A82] mb-1">
            {T.timeFasting}
          </p>
          <div className="flex items-baseline justify-center gap-1">
            <span className="font-display text-2xl sm:text-5xl font-bold tabular-nums" style={{ color: stage.color }}>
              {fast.hoursWhole}
            </span>
            <span className="text-lg text-[#2D5A3D] font-bold">h</span>
            <span className="font-display text-2xl sm:text-4xl font-bold tabular-nums ml-2" style={{ color: stage.color }}>
              {fast.minutes.toString().padStart(2, '0')}
            </span>
            <span className="text-base text-[#2D5A3D] font-bold">m</span>
          </div>
          {fast.startedAt && (
            <p className="text-[12px] text-[#7A9A82] mt-1 flex items-center justify-center gap-1">
              <Clock className="h-3 w-3" />
              Started at {fast.startedAt.toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex items-center justify-between text-[12px] text-[#2D5A3D] mb-1.5">
          <span className="font-bold">{stage.name[lang]}</span>
          <span className="font-mono">{Math.round(fast.progressInStage * 100)}{T.ofStage}</span>
        </div>
        <div className="h-3 w-full bg-white/60 rounded-full overflow-hidden border border-[#EDE7D9]">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${fast.progressInStage * 100}%`, backgroundColor: stage.color }}
          />
        </div>
        {fast.nextStage && (
          <p className="text-[12px] text-[#7A9A82] mt-1.5">
            {T.next} <span className="font-semibold text-[#2D5A3D]">{fast.nextStage.name[lang]}</span> {T.inHr}{' '}
            {fast.hoursUntilNextStage.toFixed(1)}h
          </p>
        )}
      </div>

      {/* Current stage benefit */}
      <div className="bg-white/70 rounded-lg p-3 border border-[#EDE7D9]">
        <p className="text-xs font-bold text-[#1A3D28] mb-1 flex items-center gap-1.5">
          <span className="text-base">{stage.icon}</span>
          {T.whatsHappening}
        </p>
        <p className="text-xs text-[#2D5A3D]">{stage.benefit[lang]}</p>
        {lang !== 'en' && (
          <p className="text-xs text-[#7A9A82] italic mt-1">{stage.benefit.en}</p>
        )}
      </div>
    </div>
  );
};

const NoFastView: React.FC<{
  onStart: () => void;
  lang: FTLang;
  T: typeof FT_T['en'];
}> = ({ onStart, T }) => (
  <div className="space-y-3">
    <div className="bg-white/60 rounded-[20px] py-6 px-4 border border-[#EDE7D9] text-center">
      <Timer className="h-10 w-10 text-[#7A9A82] mx-auto mb-2" />
      <p className="text-sm text-[#2D5A3D] font-semibold">{T.noFastYet}</p>
      <p className="text-xs text-[#7A9A82] mt-1">{T.logMealTip}</p>
    </div>
    <button
      onClick={onStart}
      className="ui-button-secondary w-full text-sm py-2 flex items-center justify-center gap-1.5"
    >
      <Utensils className="h-3.5 w-3.5" />
      {T.startCounter}
    </button>
  </div>
);

export default FastingTracker;
