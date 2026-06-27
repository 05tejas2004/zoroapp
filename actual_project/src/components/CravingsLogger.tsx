import React, { useState } from 'react';
import { Sparkles, Plus, Trash2, Check, X, TrendingDown, TrendingUp, Clock, Brain, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import {
  useCravingsLogger,
  CRAVING_DEFS,
  type CravingType,
  type CravingEntry,
} from '../hooks/useCravingsLogger';

type SupportedLang = 'en' | 'hi' | 'te' | 'kn';
function getAppLang(): SupportedLang {
  if (typeof window === 'undefined') return 'en';
  const v = localStorage.getItem('zoro_language');
  if (v === 'hi' || v === 'te' || v === 'kn') return v;
  return 'en';
}

const CravingsLogger: React.FC = () => {
  const cravings = useCravingsLogger();
  const [showForm, setShowForm] = useState(false);
  const [selectedType, setSelectedType] = useState<CravingType | null>(null);
  const [intensity, setIntensity] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [actedNow, setActedNow] = useState(false);
  const [notes, setNotes] = useState('');
  const lang = getAppLang();
  const isHindiUser = lang === 'hi';
  const isTeluguUser = lang === 'te';
  const isKannadaUser = lang === 'kn';

  const handleLog = () => {
    if (!selectedType) return;
    cravings.log(selectedType, intensity, actedNow, notes || undefined);
    setSelectedType(null);
    setIntensity(3);
    setActedNow(false);
    setNotes('');
    setShowForm(false);
  };

  const selectedDef = CRAVING_DEFS.find((d) => d.type === selectedType);

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      {/* Header */}
      <Card className="tint-amber overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C9963A]/15 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-4 w-4 text-[#C9963A]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#7A5A20]">
              Cravings Logger
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            Catch the Pattern
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Tap when a craving hits — see the trigger time, the trend, the protocol-aligned alternative.
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              जब craving आए तो tap करें — कब आती है, क्यों, protocol का विकल्प देखें।
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              craving వచ్చినప్పుడు tap చేయండి — ఎప్పుడు వస్తుంది, ఎందుకు, protocol ప్రత్యామ్నాయం చూడండి.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              craving ಬಂದಾಗ tap ಮಾಡಿ — ಯಾವಾಗ ಬರುತ್ತದೆ, ಏಕೆ, protocol ಪರ್ಯಾಯ ನೋಡಿ.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Pattern analysis */}
      {cravings.analysis ? (
        <PatternAnalysisCard analysis={cravings.analysis} lang={lang} />
      ) : (
        <Card className="bg-[#FDF3DC] border-[#FDF3DC]">
          <CardContent className="pt-3 pb-3 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-[#C9963A] shrink-0 mt-0.5" />
            <p className="text-xs text-[#C9963A]">
              Log at least 3 cravings for the pattern analysis to appear. The more you log, the smarter the insights.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Quick log button */}
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="ui-button-primary w-full py-3 text-base flex items-center justify-center gap-2 shadow-md"
        >
          <Plus className="h-5 w-5" />
          Log a Craving Right Now
        </button>
      ) : (
        <Card className="bg-[#F7F3EC] border-[#EDE7D9]">
          <CardContent className="pt-4 pb-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1A3D28]">What are you craving?</h3>
              <button
                onClick={() => { setShowForm(false); setSelectedType(null); }}
                className="text-[#7A9A82] hover:text-[#2D5A3D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Type selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CRAVING_DEFS.map((def) => (
                <button
                  key={def.type}
                  onClick={() => setSelectedType(def.type)}
                  className={`p-3 rounded-[20px] border-2 transition-all text-center ${
                    selectedType === def.type
                      ? 'border-[#C9963A] bg-[#FDF3DC] scale-105'
                      : 'border-[#EDE7D9] bg-[#F7F3EC] hover:bg-[#FDF3DC]'
                  }`}
                >
                  <div className="text-xl sm:text-2xl mb-1">{def.emoji}</div>
                  <p className="text-[12px] font-bold text-[#1A3D28]">{def.label[lang]}</p>
                  {lang !== 'en' && <p className="text-[12px] text-[#7A9A82]">{def.label.en}</p>}
                </button>
              ))}
            </div>

            {selectedType && selectedDef && (
              <>
                {/* Examples + book counter */}
                <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg p-3">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#7A9A82] mb-1">
                    Examples
                  </p>
                  <p className="text-xs text-[#2D5A3D]">{selectedDef.examples[lang]}</p>
                  {lang !== 'en' && (
                    <p className="text-xs text-[#7A9A82] italic mt-0.5">{selectedDef.examples.en}</p>
                  )}
                </div>

                <div className="tint-emerald rounded-lg p-3 border border-[#E8F2EB]">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#1A3D28] mb-1">
                    Book-Aligned Alternative
                  </p>
                  <p className="text-xs text-[#1A3D28] font-semibold">{selectedDef.bookCounter[lang]}</p>
                  {lang !== 'en' && (
                    <p className="text-xs text-[#2D5A3D] italic mt-0.5">{selectedDef.bookCounter.en}</p>
                  )}
                </div>

                {/* Intensity */}
                <div>
                  <label id="craving-intensity-label" className="block text-xs font-bold text-[#2D5A3D] mb-2">
                    Intensity (1 = mild, 5 = overpowering){isHindiUser && <span className="text-[#7A9A82] font-normal font-hindi"> · तीव्रता</span>}{isTeluguUser && <span className="text-[#7A9A82] font-normal font-telugu"> · తీవ్రత</span>}{isKannadaUser && <span className="text-[#7A9A82] font-normal font-kannada"> · ತೀವ್ರತೆ</span>}
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {([1, 2, 3, 4, 5] as const).map((n) => (
                      <button
                        key={n}
                        onClick={() => setIntensity(n)}
                        className={`py-2 rounded-full text-sm font-bold transition-all ${
                          intensity === n
                            ? 'bg-[#C9963A] text-white shadow-sm scale-105'
                            : 'bg-[#EDE7D9] text-[#2D5A3D] hover:bg-[#FDF3DC]'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Acted? */}
                <div>
                  <label id="craving-acted-label" className="block text-xs font-bold text-[#2D5A3D] mb-2">
                    Did you give in to it?{isHindiUser && <span className="text-[#7A9A82] font-normal font-hindi"> · क्या आपने यह खा/पी लिया?</span>}{isTeluguUser && <span className="text-[#7A9A82] font-normal font-telugu"> · మీరు తిన్నారా/తాగారా?</span>}{isKannadaUser && <span className="text-[#7A9A82] font-normal font-kannada"> · ನೀವು ತಿಂದಿರಾ/ಕುಡಿದಿರಾ?</span>}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setActedNow(false)}
                      className={`py-2 rounded-md text-sm font-bold transition-all ${
                        !actedNow
                          ? 'bg-[#2D5A3D] text-white shadow-sm'
                          : 'bg-[#EDE7D9] text-[#2D5A3D]'
                      }`}
                    >
                      ✓ Resisted{isHindiUser ? ' / नहीं' : isTeluguUser ? ' / తట్టుకున్నాను' : isKannadaUser ? ' / ತಡೆದುಕೊಂಡೆ' : ''}
                    </button>
                    <button
                      onClick={() => setActedNow(true)}
                      className={`py-2 rounded-md text-sm font-bold transition-all ${
                        actedNow
                          ? 'bg-[#C9963A] text-white shadow-sm'
                          : 'bg-[#EDE7D9] text-[#2D5A3D]'
                      }`}
                    >
                      ☒ Gave in{isHindiUser ? ' / हाँ' : isTeluguUser ? ' / తిన్నాను' : isKannadaUser ? ' / ತಿಂದೆ' : ''}
                    </button>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label htmlFor="craving-notes" className="block text-xs font-bold text-[#2D5A3D] mb-1">
                    Notes (optional)
                  </label>
                  <input
                    id="craving-notes"
                    name="cravingNotes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What triggered it? Stress? Boredom? After a meal?"
                    className="ui-input w-full text-sm"
                  />
                </div>

                {/* Submit */}
                <button onClick={handleLog} className="ui-button-primary w-full">
                  Log This Craving
                </button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent entries */}
      <div>
        <h3 className="text-sm font-bold text-[#1A3D28] mb-2 flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Recent (last 30 days · {cravings.entries.length})
        </h3>
        {cravings.entries.length === 0 ? (
          <Card className="bg-[#F7F3EC]">
            <CardContent className="pt-4 pb-4 text-center">
              <p className="text-sm text-[#7A9A82]">No cravings logged yet.</p>
              <p className="text-xs text-[#7A9A82] italic mt-1">Catch the next one and tap "Log Craving" above.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-1.5">
            {cravings.entries.slice(0, 20).map((entry) => (
              <CravingEntryRow
                key={entry.id}
                entry={entry}
                lang={lang}
                onToggleActed={() => cravings.toggleActed(entry.id)}
                onDelete={() => cravings.remove(entry.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Pattern Analysis Card ─────────────────────────────────────────────────

const PatternAnalysisCard: React.FC<{ analysis: NonNullable<ReturnType<typeof useCravingsLogger>['analysis']>; lang: SupportedLang }> = ({ analysis, lang }) => {
  const topDef = analysis.topType ? CRAVING_DEFS.find((d) => d.type === analysis.topType) : null;
  const hourStr = analysis.topHour !== undefined
    ? `${analysis.topHour}:00${analysis.topHour < 12 ? ' AM' : analysis.topHour === 12 ? ' PM' : ` PM (${analysis.topHour - 12}:00 PM)`}`
    : null;
  const fewer = analysis.weekDelta < 0;
  const same = analysis.weekDelta === 0;

  return (
    <Card className="tint-lavender border-[#EDE7D9]">
      <CardContent className="pt-4 pb-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
            Pattern Detected
          </p>
        </div>

        {topDef && (
          <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg p-3">
            <div className="flex items-start gap-3">
              <span className="text-2xl sm:text-3xl">{topDef.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#1A3D28] uppercase">Most common craving</p>
                <p className="text-base font-bold text-[#1A3D28]">{topDef.label[lang]}</p>
                {lang !== 'en' && <p className="text-xs text-[#2D5A3D] italic">{topDef.label.en}</p>}
                {hourStr && (
                  <p className="text-xs text-[#2D5A3D] mt-1">
                    🕐 Most often at <span className="font-bold">{hourStr}</span>
                  </p>
                )}
                <div className="mt-2 pt-2 border-t border-[#EDE7D9]">
                  <p className="text-[12px] font-bold uppercase text-[#1A3D28]">Try instead:</p>
                  <p className="text-xs text-[#2D5A3D] font-semibold">{topDef.bookCounter[lang]}</p>
                  {lang !== 'en' && <p className="text-[12px] text-[#7A9A82] italic">{topDef.bookCounter.en}</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-2">
          <StatTile
            label="Last 7 days"
            value={analysis.lastWeek.toString()}
            sublabel="cravings logged"
          />
          <StatTile
            label={fewer ? '↓ fewer' : same ? 'same as' : '↑ more than'}
            value={`${Math.abs(analysis.weekDelta)}`}
            sublabel="vs prior 7"
            color={fewer ? 'emerald' : same ? 'slate' : 'rose'}
          />
          <StatTile
            label="Resisted"
            value={`${100 - analysis.actedRate}%`}
            sublabel={`of ${analysis.totalEntries}`}
            color="emerald"
          />
        </div>

        {/* Insight */}
        <div className="bg-[#E8F2EB] border border-[#E8F2EB] rounded-lg p-3 flex items-start gap-2">
          {fewer ? (
            <>
              <TrendingDown className="h-4 w-4 text-[#2D5A3D] shrink-0 mt-0.5" />
              <p className="text-xs text-[#1A3D28]">
                <span className="font-bold">Cravings dropping.</span> Your protocol is working —
                glucose stability + gut healing reduces sugar/carb urges. Keep going.
              </p>
            </>
          ) : same ? (
            <>
              <p className="text-xs text-[#2D5A3D]">
                <span className="font-bold">Holding steady.</span> Watch for emotional triggers
                (stress, boredom). The book's lessons on cortisol may help — check Lessons tab.
              </p>
            </>
          ) : (
            <>
              <TrendingUp className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
              <p className="text-xs text-[#2D5A3D]">
                <span className="font-bold">Cravings up this week.</span> Possible reasons:
                disrupted sleep, more refined carbs slipping in, increased stress. Check
                Symptom Tracker for correlation, and re-read Day 4 lesson on insulin/cravings cycle.
              </p>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const StatTile: React.FC<{ label: string; value: string; sublabel: string; color?: 'emerald' | 'rose' | 'slate' }> = ({ label, value, sublabel, color = 'slate' }) => {
  const colorClass = {
    emerald: 'text-[#2D5A3D]',
    rose: 'text-red-700',
    slate: 'text-[#2D5A3D]',
  }[color];
  return (
    <div className="bg-[#F7F3EC] rounded-lg p-2.5 text-center border border-[#EDE7D9]">
      <p className="text-[12px] font-bold uppercase tracking-wider text-[#7A9A82]">{label}</p>
      <p className={`text-lg font-bold tabular-nums ${colorClass}`}>{value}</p>
      <p className="text-[12px] text-[#7A9A82]">{sublabel}</p>
    </div>
  );
};

// ─── Entry row ──────────────────────────────────────────────────────────────

const CravingEntryRow: React.FC<{
  entry: CravingEntry;
  lang: SupportedLang;
  onToggleActed: () => void;
  onDelete: () => void;
}> = ({ entry, lang, onToggleActed, onDelete }) => {
  const def = CRAVING_DEFS.find((d) => d.type === entry.type);
  const date = new Date(entry.timestamp);
  const dateStr = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return (
    <div className={`flex items-center gap-2 p-2.5 rounded-lg border ${
      entry.acted ? 'bg-[#FDF3DC] border-[#FDF3DC]' : 'bg-[#E8F2EB] border-[#E8F2EB]'
    }`}>
      <span className="text-xl shrink-0">{def?.emoji || '🤔'}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-bold text-[#1A3D28] truncate">{def?.label[lang]}</p>
          <span className="text-[12px] font-bold text-[#2D5A3D] bg-[#F7F3EC] px-1.5 py-0.5 rounded">
            Lv {entry.intensity}/5
          </span>
        </div>
        <p className="text-[12px] text-[#7A9A82]">{dateStr} · {timeStr}</p>
        {entry.notes && <p className="text-[12px] text-[#2D5A3D] italic truncate">{entry.notes}</p>}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onToggleActed}
          className={`h-7 px-2 rounded text-[12px] font-bold ${
            entry.acted
              ? 'bg-[#FDF3DC] text-[#C9963A]'
              : 'bg-[#E8F2EB] text-[#1A3D28]'
          }`}
        >
          {entry.acted ? '☒ Acted' : '✓ Resisted'}
        </button>
        <button
          onClick={onDelete}
          className="h-7 w-7 rounded bg-[#F7F3EC] border border-[#EDE7D9] text-[#7A9A82] hover:text-red-600 flex items-center justify-center"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};

export default CravingsLogger;
