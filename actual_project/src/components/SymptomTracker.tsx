import React, { useState } from 'react';
import { Sparkles, TrendingUp, TrendingDown, Minus, BarChart3, CheckCircle2, ChevronRight } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import {
  useSymptomTracker,
  SYMPTOM_DEFS,
  type SymptomKey,
  type SymptomScore,
} from '../hooks/useSymptomTracker';

type SupportedLang = 'en' | 'hi' | 'te' | 'kn';
function getAppLang(): SupportedLang {
  if (typeof window === 'undefined') return 'en';
  const v = localStorage.getItem('zoro_language');
  if (v === 'hi' || v === 'te' || v === 'kn') return v;
  return 'en';
}
const ST_T: Record<SupportedLang, {
  heading: string;
  tabToday: string;
  tab14Day: string;
  logToday: string;
  noDataYet: string;
  seeChange: string;
  lowerBetter: string;
}> = {
  en: { heading: 'How are you feeling today?', tabToday: "Today's Check-In", tab14Day: '14-Day Trends', logToday: 'Log today', noDataYet: 'No trend data yet', seeChange: 'Log symptoms daily to see your progress.', lowerBetter: 'lower = better' },
  hi: { heading: 'आज आप कैसा महसूस कर रहे हैं?', tabToday: 'आज का Check-In', tab14Day: '14 दिन के Trends', logToday: 'आज log करें', noDataYet: 'अभी trend data नहीं है', seeChange: 'रोज़ symptoms log करें — progress दिखेगी।', lowerBetter: 'कम = बेहतर' },
  te: { heading: 'ఈరోజు మీరు ఎలా అనుభవిస్తున్నారు?', tabToday: 'ఈరోజు Check-In', tab14Day: '14-రోజుల Trends', logToday: 'ఈరోజు log చేయండి', noDataYet: 'ఇంకా trend data లేదు', seeChange: 'రోజూ symptoms log చేయండి — పురోగతి కనిపిస్తుంది.', lowerBetter: 'తక్కువ = మంచిది' },
  kn: { heading: 'ಇಂದು ನೀವು ಹೇಗೆ ಅನುಭವಿಸುತ್ತಿದ್ದೀರಿ?', tabToday: 'ಇಂದಿನ Check-In', tab14Day: '14-ದಿನ Trends', logToday: 'ಇಂದು log ಮಾಡಿ', noDataYet: 'ಇನ್ನೂ trend data ಇಲ್ಲ', seeChange: 'ಪ್ರತಿದಿನ symptoms log ಮಾಡಿ — ಪ್ರಗತಿ ಕಾಣಿಸುತ್ತದೆ.', lowerBetter: 'ಕಡಿಮೆ = ಉತ್ತಮ' },
};

const SymptomTracker: React.FC = () => {
  const tracker = useSymptomTracker();
  const [view, setView] = useState<'today' | '14day'>('today');
  const lang = getAppLang();
  const isHindiUser = lang === 'hi';
  const isTeluguUser = lang === 'te';
  const isKannadaUser = lang === 'kn';
  const T = ST_T[lang];

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      {/* Healing-window banner */}
      <Card className="tint-emerald border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              Symptom Tracker
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            {T.heading}
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            30-second daily check-in. Watch your protocol work — symptoms shift before labs do.
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              रोज़ 30-सेकंड का check-in। Lab बदलने से पहले लक्षण बदलते हैं।
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              రోజూ 30-సెకండ్ల check-in. Lab మారడానికి ముందే లక్షణాలు మారతాయి.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              ರೋಜು 30-ಸೆಕೆಂಡ್ check-in. Lab ಬದಲಾಗುವ ಮೊದಲೇ ಲಕ್ಷಣಗಳು ಬದಲಾಗುತ್ತವೆ.
            </p>
          )}
        </CardContent>
      </Card>

      {/* View toggle */}
      <div className="grid grid-cols-2 bg-[#EDE7D9] rounded-[20px] p-1 gap-1">
        <button
          onClick={() => setView('today')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-[20px] text-sm font-semibold transition-all ${
            view === 'today' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {T.tabToday} ({tracker.filledCount}/{tracker.totalSymptoms})
        </button>
        <button
          onClick={() => setView('14day')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-[20px] text-sm font-semibold transition-all ${
            view === '14day' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D]'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          {T.tab14Day}
        </button>
      </div>

      {view === 'today' ? <TodayInputView tracker={tracker} lang={lang} /> : <TrendsView tracker={tracker} lang={lang} onLogToday={() => setView('today')} />}
    </div>
  );
};

// ─── Today's Input View ─────────────────────────────────────────────────────

const TodayInputView: React.FC<{ tracker: ReturnType<typeof useSymptomTracker>; lang: SupportedLang }> = ({ tracker, lang }) => {
  const isHindiUser = lang === 'hi';
  const isTeluguUser = lang === 'te';
  const isKannadaUser = lang === 'kn';
  const T = ST_T[lang];
  return (
  <div className="space-y-2">
    {SYMPTOM_DEFS.map((def) => {
      const score = tracker.todayEntry[def.key];
      // Primary label = user's language; subtitle = English only for non-English users
      const primaryLabel = def.label[lang];
      const subtitleLabel = lang !== 'en' ? def.label.en : null;
      return (
        <Card key={def.key} className="bg-[#F7F3EC] border-[#EDE7D9]">
          <CardContent className="pt-3 pb-3">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-start gap-2 min-w-0">
                <span className="text-xl sm:text-2xl shrink-0">{def.emoji}</span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#1A3D28]">
                    {primaryLabel}
                    {def.inverted && (
                      <span className="ml-1.5 text-[12px] font-bold text-[#C9963A] bg-[#FDF3DC] px-1.5 py-0.5 rounded">
                        {T.lowerBetter}
                      </span>
                    )}
                  </p>
                  {subtitleLabel && <p className="text-[12px] text-[#7A9A82]">{subtitleLabel}</p>}
                </div>
              </div>
              {score !== undefined && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  scoreColor(score, def.inverted)
                }`}>
                  {score}: {def.scale[score]}
                </span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {([1, 2, 3, 4, 5] as SymptomScore[]).map((n) => {
                const isSelected = score === n;
                return (
                  <button
                    key={n}
                    onClick={() => tracker.setSymptom(def.key, isSelected ? undefined : n)}
                    className={`relative py-2 rounded-[20px] text-xs font-bold transition-all ${
                      isSelected
                        ? `${scoreBg(n, def.inverted)} text-white shadow-sm scale-105`
                        : 'bg-[#EDE7D9] text-[#2D5A3D] hover:bg-[#EDE7D9]'
                    }`}
                  >
                    {n}
                    <span className="block text-[10px] leading-tight truncate px-0.5 font-normal mt-0.5 opacity-80">
                      {def.scale[n]}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      );
    })}

    {/* Notes */}
    <Card className="bg-[#F7F3EC]">
      <CardContent className="pt-3 pb-3">
        <label className="block text-xs font-bold text-[#2D5A3D] mb-1.5">
          Notes (optional){isHindiUser && <span className="text-[#7A9A82] font-normal font-hindi"> · नोट्स (वैकल्पिक)</span>}{isTeluguUser && <span className="text-[#7A9A82] font-normal font-telugu"> · నోట్స్ (ఐచ్ఛికం)</span>}{isKannadaUser && <span className="text-[#7A9A82] font-normal font-kannada"> · ಟಿಪ್ಪಣಿಗಳು (ಐಚ್ಛಿಕ)</span>}
        </label>
        <textarea
          value={tracker.todayEntry.notes || ''}
          onChange={(e) => tracker.setNotes(e.target.value)}
          placeholder={isHindiUser ? "Anything else worth noting today? / आज कुछ और notable था?" : isTeluguUser ? "ఈరోజు ఏదైనా గమనించారా?" : isKannadaUser ? "ಇಂದು ಇನ್ನೇನಾದರೂ ಗಮನಿಸಿದ್ದೀರಾ?" : "Anything else worth noting today?"}
          className="ui-input w-full text-sm min-h-[60px] resize-y"
        />
      </CardContent>
    </Card>

    {/* Progress summary */}
    {tracker.filledCount > 0 && (
      <Card className="tint-emerald">
        <CardContent className="pt-3 pb-3 text-center">
          <p className="text-sm font-bold text-[#1A3D28]">
            ✓ {tracker.filledCount} of {tracker.totalSymptoms} symptoms logged today
          </p>
          <p className="text-xs text-[#2D5A3D] mt-0.5">
            {tracker.filledCount === tracker.totalSymptoms
              ? 'Full check-in complete! Come back tomorrow.'
              : 'Log a few more for richer trend data.'}
          </p>
        </CardContent>
      </Card>
    )}
  </div>
  );
};

// ─── 14-Day Trends View ─────────────────────────────────────────────────────

const TrendsView: React.FC<{ tracker: ReturnType<typeof useSymptomTracker>; lang: SupportedLang; onLogToday: () => void }> = ({ tracker, lang, onLogToday }) => {
  const entries = tracker.getRecentEntries(14);

  return (
    <div className="space-y-3">
      {/* CTA — tap to log today's symptoms */}
      <button
        onClick={onLogToday}
        className="w-full flex items-center justify-between px-4 py-3 rounded-[20px] bg-[#2D5A3D] text-white text-sm font-semibold active:scale-[0.98] transition-transform"
      >
        <span>Log Today's Symptoms</span>
        <ChevronRight className="h-4 w-4" />
      </button>
      <Card>
        <CardContent className="pt-3 pb-3">
          <p className="text-xs text-[#2D5A3D] mb-3">
            Last 14 days · each row shows daily scores. Tap the green button above to log today.
          </p>
          <div className="space-y-2.5">
            {SYMPTOM_DEFS.map((def) => {
              const trend = tracker.getTrend(def.key);
              return (
                <div key={def.key} className="border-b border-[#EDE7D9] pb-2 last:border-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-base shrink-0">{def.emoji}</span>
                      <p className="text-xs font-bold text-[#1A3D28] truncate">{def.label[lang]}</p>
                    </div>
                    <TrendIndicator trend={trend} />
                  </div>
                  <div className="flex items-center gap-1">
                    {entries.map(({ date, entry }) => {
                      const score = entry[def.key];
                      const isToday = date === new Date().toISOString().split('T')[0];
                      return isToday ? (
                        <button
                          key={date}
                          onClick={onLogToday}
                          title="Tap to log today"
                          className={`flex-1 h-6 rounded ring-2 ring-[#1A3D28] active:scale-95 transition-transform ${score ? scoreBg(score, def.inverted) : 'bg-[#EDE7D9]'}`}
                        >
                          {score ? (
                            <p className="text-[12px] text-white font-bold text-center leading-6">{score}</p>
                          ) : (
                            <p className="text-[10px] text-[#2D5A3D] font-bold text-center leading-6">+</p>
                          )}
                        </button>
                      ) : (
                        <div
                          key={date}
                          title={`${date}: ${score ?? '—'}`}
                          className={`flex-1 h-6 rounded ${score ? scoreBg(score, def.inverted) : 'bg-[#EDE7D9]'}`}
                        >
                          {score && (
                            <p className="text-[12px] text-white font-bold text-center leading-6">{score}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card className="bg-[#F7F3EC]">
        <CardContent className="pt-3 pb-3 text-xs">
          <p className="font-bold text-[#2D5A3D] mb-1.5">Color Legend</p>
          <div className="grid grid-cols-5 gap-1 text-[12px]">
            <div className="text-center">
              <div className="h-4 rounded bg-red-500" />
              <p className="text-[#2D5A3D] mt-0.5">1 worst</p>
            </div>
            <div className="text-center">
              <div className="h-4 rounded bg-orange-400" />
              <p className="text-[#2D5A3D] mt-0.5">2</p>
            </div>
            <div className="text-center">
              <div className="h-4 rounded bg-amber-400" />
              <p className="text-[#2D5A3D] mt-0.5">3 mid</p>
            </div>
            <div className="text-center">
              <div className="h-4 rounded bg-lime-500" />
              <p className="text-[#2D5A3D] mt-0.5">4</p>
            </div>
            <div className="text-center">
              <div className="h-4 rounded bg-[#2D5A3D]" />
              <p className="text-[#2D5A3D] mt-0.5">5 best</p>
            </div>
          </div>
          <p className="text-[12px] text-[#7A9A82] italic mt-2">
            For "lower-is-better" symptoms (cravings, pain), colors are inverted — green means low/good.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

// ─── Helpers ────────────────────────────────────────────────────────────────

const TrendIndicator: React.FC<{ trend: { delta: number; better: boolean; current: number; previous: number } }> = ({ trend }) => {
  if (Math.abs(trend.delta) < 0.2 || trend.current === 0 || trend.previous === 0) {
    return (
      <div className="flex items-center gap-1 text-[12px] text-[#7A9A82]">
        <Minus className="h-3 w-3" />
        <span>—</span>
      </div>
    );
  }
  return (
    <div className={`flex items-center gap-1 text-[12px] font-bold ${trend.better ? 'text-[#2D5A3D]' : 'text-red-600'}`}>
      {trend.better ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      <span>{trend.better ? 'Improving' : 'Worsening'}</span>
    </div>
  );
};

function scoreColor(score: SymptomScore, inverted: boolean): string {
  const effective = inverted ? (6 - score) as SymptomScore : score;
  return {
    1: 'bg-red-100 text-red-800',
    2: 'bg-[#FDF3DC] text-orange-800',
    3: 'bg-[#FDF3DC] text-[#C9963A]',
    4: 'bg-lime-100 text-lime-800',
    5: 'bg-[#E8F2EB] text-[#1A3D28]',
  }[effective] || 'bg-[#EDE7D9] text-[#2D5A3D]';
}

function scoreBg(score: SymptomScore, inverted: boolean): string {
  const effective = inverted ? (6 - score) as SymptomScore : score;
  return {
    1: 'bg-red-500',
    2: 'bg-orange-400',
    3: 'bg-amber-400',
    4: 'bg-lime-500',
    5: 'bg-[#2D5A3D]',
  }[effective] || 'bg-[#8AA08F]';
}

export default SymptomTracker;

