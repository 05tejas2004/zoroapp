import React, { useMemo, useState } from 'react';
import { ArrowLeft, AlertCircle, Trash2, Plus, CheckCircle2 } from 'lucide-react';
import type { ActiveTab } from '../App';
import { useAppContext } from './AppContext';
import { buildPatientProfile } from '../services/patientProfileBootstrap';
import {
  loadTodaysLog,
  loadRecentLogs,
  summarizeRecent,
} from '../utils/dailyLogStorage';
import TrendChart, { type TrendPoint } from './TrendChart';
import type { HealthMetric, HealthMetricType } from '../types';
import {
  loadAllCorrections,
  addCorrection,
  removeCorrection,
  CORRECTION_TEMPLATES,
  type Correction,
  type CorrectionType,
} from '../utils/correctionsStorage';

// ─────────────────────────────────────────────────────────────────────────────
// CoachDashboard — Sir's review screen (single-patient mode for prototype).
//
// Reads today's log + 7-day summary · shows trends · lets Sir add corrections
// via templates or custom note. Corrections flow into filter engine and patient
// sees them next morning.
//
// Pure local · no API. Sir's deterministic-architecture directive honored.
// ─────────────────────────────────────────────────────────────────────────────

interface CoachDashboardProps {
  navigateTo: (tab: ActiveTab) => void;
}

const CoachDashboard: React.FC<CoachDashboardProps> = ({ navigateTo }) => {
  const { userData, healthData } = useAppContext();
  const profile = useMemo(() => buildPatientProfile(userData, healthData, []), [userData, healthData]);
  const todaysLog = useMemo(() => loadTodaysLog(), []);
  const recentLogs = useMemo(() => loadRecentLogs(7), []);
  const summary = useMemo(() => summarizeRecent(7), []);

  // Lab trends from healthData
  const labTrends = useMemo(() => {
    const labels = (healthData || []) as HealthMetric[];
    const seriesFor = (type: HealthMetricType): TrendPoint[] => {
      return labels
        .filter((m) => m.type === type)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-10) // last 10 readings
        .map((m) => ({ label: m.date.slice(5), value: parseFloat(m.value) || 0 }));
    };
    return {
      hba1c:        seriesFor('hba1c'),
      weight:       seriesFor('weight'),
      glucose:      seriesFor('glucose'),
      ldl:          seriesFor('ldl'),
      hdl:          seriesFor('hdl'),
      triglycerides:seriesFor('triglycerides'),
    };
  }, [healthData]);

  // Daily log trends (last 7 days)
  const logTrends = useMemo(() => {
    const sorted = [...recentLogs].sort((a, b) => a.date.localeCompare(b.date));
    const fmt = (d: string) => {
      const dt = new Date(d);
      return dt.toLocaleDateString('en-US', { weekday: 'short' });
    };
    return {
      mood:     sorted.map((l) => ({ label: fmt(l.date), value: l.mood })),
      sleep:    sorted.map((l) => ({ label: fmt(l.date), value: l.sleepHours })),
      water:    sorted.map((l) => ({ label: fmt(l.date), value: l.waterGlasses })),
      adherence: sorted.map((l) => ({
        label: fmt(l.date),
        value: l.mealsAsPlanned === 'yes' ? 100 : l.mealsAsPlanned === 'partial' ? 50 : 0,
        color: l.mealsAsPlanned === 'yes' ? '#2D5A3D' : l.mealsAsPlanned === 'partial' ? '#C9963A' : '#C0392B',
      })),
      kcal: sorted.filter((l) => l.macrosConsumed).map((l) => ({ label: fmt(l.date), value: l.macrosConsumed?.kcal || 0 })),
    };
  }, [recentLogs]);
  const [corrections, setCorrections] = useState<Correction[]>(() => loadAllCorrections());
  const [customNote, setCustomNote] = useState('');

  const handleTemplateClick = (idx: number) => {
    const template = CORRECTION_TEMPLATES[idx];
    const built = template.build(new Date());
    const created = addCorrection(built);
    setCorrections([created, ...corrections]);
  };

  const handleCustomAdd = () => {
    if (!customNote.trim()) return;
    const today = new Date().toISOString().split('T')[0];
    const created = addCorrection({
      appliesFrom: today,
      type: 'note_only',
      note: customNote.trim(),
    });
    setCorrections([created, ...corrections]);
    setCustomNote('');
  };

  const handleRemove = (id: string) => {
    removeCorrection(id);
    setCorrections(corrections.filter((c) => c.id !== id));
  };

  return (
    <div className="mx-auto max-w-3xl pb-6 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-3 px-1 pt-2 pb-1">
        <button
          onClick={() => navigateTo('home')}
          className="h-10 w-10 grid place-items-center rounded-full bg-[#F7F3EC] border border-[#EDE7D9]"
        >
          <ArrowLeft className="h-5 w-5 text-[#2D5A3D]" />
        </button>
        <div className="flex-1">
          <h1 className="font-display text-xl font-bold leading-tight" style={{ color: '#1A1A1A' }}>
            👨‍⚕️ Coach Dashboard
          </h1>
          <p className="text-[12px] text-[#7A9A82] mt-0.5">Dr. Srinivas's view · review patient day + send corrections</p>
        </div>
      </div>

      {/* Patient header */}
      <div className="mx-1 px-3 py-3 rounded-[20px]" style={{ background: 'linear-gradient(135deg, #2D5A3D, #1A3D28)' }}>
        <p className="text-[12px] text-white/80 font-bold uppercase tracking-[0.14em]">Patient</p>
        <h2 className="text-white font-display text-lg font-bold mt-0.5">{userData.name || 'Demo Patient'}</h2>
        <p className="text-white/85 text-xs mt-1">
          {profile.diet} · Phase {profile.phase} Day {profile.phaseDay} · Diabetic {profile.conditions.diabetic}
          {profile.conditions.ckd && <> · CKD</>}
          {profile.conditions.thyroid_hypo && <> · Hypothyroid</>}
          {profile.conditions.pcod && <> · PCOD</>}
        </p>
      </div>

      {/* Today's log snapshot */}
      <section className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3">
        <h2 className="text-sm font-bold text-[#1A3D28] mb-2">📔 Today's Log</h2>
        {todaysLog ? (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2 text-[12px]">
              <Stat label="Meals adherence" value={
                todaysLog.mealsAsPlanned === 'yes' ? '✅ Yes' :
                todaysLog.mealsAsPlanned === 'partial' ? '⚠️ Partial' : '❌ No'
              } />
              <Stat label="Mood" value={`${todaysLog.mood}/10`} />
              <Stat label="Water" value={`${todaysLog.waterGlasses} glasses`} />
              <Stat label="Sleep" value={`${todaysLog.sleepHours}h · bed ${todaysLog.bedtime || '—'}`} />
              <Stat label="Workout" value={todaysLog.workoutDone} />
              <Stat label="Cravings" value={todaysLog.cravings} />
            </div>
            {todaysLog.symptoms.length > 0 && (
              <div className="text-[12px]">
                <span className="text-[#7A9A82] font-bold uppercase tracking-wide">Symptoms:</span>{' '}
                <span className="text-[#2D5A3D]">{todaysLog.symptoms.join(', ')}</span>
              </div>
            )}
            {todaysLog.macrosConsumed && (
              <div className="text-[12px] bg-[#F7F3EC] rounded-lg p-2 font-mono">
                🔥 {todaysLog.macrosConsumed.kcal} kcal · 🥚 {todaysLog.macrosConsumed.proteinG}g P · 🌾 {todaysLog.macrosConsumed.carbsG}g C · 🧈 {todaysLog.macrosConsumed.fatG}g F
              </div>
            )}
            {todaysLog.noteToCoach && (
              <div className="text-[12px] bg-[#FDF3DC] border border-[#FDF3DC] rounded-lg p-2 italic text-[#C9963A]">
                "📝 {todaysLog.noteToCoach}"
              </div>
            )}
          </div>
        ) : (
          <div className="py-4 text-center">
            <p className="text-xs text-[#7A9A82] italic">Patient hasn't filed today's log yet.</p>
            <button
              onClick={() => navigateTo('daily_log')}
              className="mt-2 text-xs font-bold text-[#2D5A3D] underline"
            >
              Open patient's log →
            </button>
          </div>
        )}
      </section>

      {/* 7-day summary */}
      <section className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3">
        <h2 className="text-sm font-bold text-[#1A3D28] mb-2">📈 7-Day Adherence</h2>
        <div className="grid grid-cols-2 gap-2 text-[12px]">
          <Stat label="Days logged" value={`${summary.daysLogged} / ${summary.daysTracked}`} />
          <Stat label="Avg mood" value={`${summary.avgMood}/10`} />
          <Stat label="Meals ✓" value={`${summary.mealsAdherence.yes}d`} />
          <Stat label="Meals ⚠" value={`${summary.mealsAdherence.partial}d`} />
          <Stat label="Avg water" value={`${summary.avgWater} glasses`} />
          <Stat label="Avg sleep" value={`${summary.avgSleep}h`} />
          <Stat label="Workout days" value={`${summary.workoutDays}d`} />
          <Stat label="Strong cravings" value={`${summary.cravingsHigh}d`} />
        </div>
        {summary.daysLogged === 0 && (
          <p className="mt-2 text-[12px] text-center text-[#7A9A82] italic">No logs yet · summary populates as patient files daily.</p>
        )}
      </section>

      {/* Lab Trends */}
      <section className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3">
        <h2 className="text-sm font-bold text-[#1A3D28] mb-3 flex items-center gap-2">
          🧪 Lab Trends
          <span className="text-[12px] font-medium text-[#7A9A82]">(from health metrics)</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ChartCard
            title="HbA1c (%)"
            data={labTrends.hba1c}
            color="#C0392B"
            unit="%"
            targetBand={{ from: 4, to: 5.6, label: 'Normal' }}
            emptyMessage="Upload HbA1c lab results in Vitals"
          />
          <ChartCard
            title="Weight (kg)"
            data={labTrends.weight}
            color="#2D5A3D"
            unit="kg"
            emptyMessage="No weight logs yet"
          />
          <ChartCard
            title="Fasting Glucose (mg/dL)"
            data={labTrends.glucose}
            color="#C9963A"
            unit=""
            targetBand={{ from: 70, to: 100, label: 'Normal' }}
            emptyMessage="Log fasting glucose"
          />
          <ChartCard
            title="Triglycerides"
            data={labTrends.triglycerides}
            color="#2D5A3D"
            unit=""
            targetBand={{ from: 0, to: 150, label: '< 150' }}
            emptyMessage="Log triglycerides"
          />
        </div>
      </section>

      {/* Daily Log Trends */}
      <section className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3">
        <h2 className="text-sm font-bold text-[#1A3D28] mb-3 flex items-center gap-2">
          📈 Last 7 Days · Adherence
          <span className="text-[12px] font-medium text-[#7A9A82]">(from daily logs)</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ChartCard
            title="Mood (1-10)"
            data={logTrends.mood}
            color="#2D5A3D"
            yMin={1} yMax={10}
            emptyMessage="File daily logs to see mood trend"
          />
          <ChartCard
            title="Sleep (hours)"
            data={logTrends.sleep}
            color="#2D5A3D"
            yMin={0} yMax={12}
            targetBand={{ from: 7, to: 9, label: 'Target 7-9h' }}
            unit="h"
            emptyMessage="No sleep logs"
          />
          <ChartCard
            title="Meals Adherence"
            data={logTrends.adherence}
            color="#2D5A3D"
            variant="bar"
            yMin={0} yMax={100}
            unit="%"
            emptyMessage="No adherence data"
          />
          <ChartCard
            title="Calories Consumed"
            data={logTrends.kcal}
            color="#C9963A"
            unit=" kcal"
            emptyMessage="Build plate + file log to see kcal"
          />
        </div>
      </section>

      {/* Quick correction templates */}
      <section className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3">
        <h2 className="text-sm font-bold text-[#1A3D28] mb-2 flex items-center gap-2">
          ✏️ Add Correction
          <span className="text-[12px] font-medium text-[#7A9A82]">(applies to patient's next-day chart)</span>
        </h2>
        <div className="space-y-1.5 mb-3">
          {CORRECTION_TEMPLATES.map((t, i) => (
            <button
              key={i}
              onClick={() => handleTemplateClick(i)}
              className="w-full text-left flex items-center justify-between p-2 rounded-lg border border-[#EDE7D9] hover:border-[#C8E0CE] hover:bg-[#E8F2EB] transition-colors"
            >
              <span className="text-xs text-[#2D5A3D]">{t.label}</span>
              <Plus className="h-3.5 w-3.5 text-[#2D5A3D]" />
            </button>
          ))}
        </div>
        <div className="border-t border-[#EDE7D9] pt-2">
          <label className="text-[12px] font-bold text-[#2D5A3D] uppercase tracking-wide">Or custom note</label>
          <div className="flex gap-2 mt-1">
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="e.g. Try eggs at breakfast for 5 days..."
              className="flex-1 px-3 py-2 rounded-lg border border-[#EDE7D9] text-xs"
            />
            <button
              onClick={handleCustomAdd}
              disabled={!customNote.trim()}
              className="px-3 py-2 rounded-lg text-xs font-bold text-white disabled:opacity-40"
              style={{ background: '#2D5A3D' }}
            >
              Add
            </button>
          </div>
        </div>
      </section>

      {/* Active corrections list */}
      <section className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3">
        <h2 className="text-sm font-bold text-[#1A3D28] mb-2">📋 All Corrections</h2>
        {corrections.length === 0 ? (
          <p className="text-[12px] text-[#7A9A82] italic py-2 text-center">No corrections yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {corrections.map((c) => (
              <li key={c.id} className="p-2 rounded-lg border border-[#EDE7D9] flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: '#2D5A3D' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#1A3D28] font-semibold">{labelForType(c.type)}</p>
                  <p className="text-[12px] text-[#2D5A3D] mt-0.5">{c.note}</p>
                  <p className="text-[12px] text-[#7A9A82] mt-1">
                    From {c.appliesFrom}
                    {c.appliesUntil && <> till {c.appliesUntil}</>}
                    {c.acknowledged && <> · <CheckCircle2 className="inline h-3 w-3 text-[#2D5A3D]" /> patient saw</>}
                  </p>
                </div>
                <button
                  onClick={() => handleRemove(c.id)}
                  className="text-[#7A9A82] hover:text-red-600 p-1"
                  aria-label="Remove correction"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-center text-[12px] text-[#7A9A82] italic px-4">
        Corrections take effect immediately · filter engine reads them on every patient app session.
      </p>
    </div>
  );
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const ChartCard: React.FC<{
  title: string;
  data: TrendPoint[];
  color: string;
  unit?: string;
  targetBand?: { from: number; to: number; label?: string };
  yMin?: number;
  yMax?: number;
  variant?: 'line' | 'bar';
  emptyMessage?: string;
}> = ({ title, data, color, unit, targetBand, yMin, yMax, variant, emptyMessage }) => (
  <div className="bg-[#F7F3EC] rounded-lg p-2.5 border border-[#EDE7D9]">
    <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#2D5A3D] mb-1">{title}</p>
    <TrendChart
      data={data}
      color={color}
      unit={unit}
      targetBand={targetBand}
      yMin={yMin}
      yMax={yMax}
      variant={variant ?? 'line'}
      height={80}
      emptyMessage={emptyMessage}
    />
  </div>
);

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="px-2.5 py-1.5 rounded-lg bg-[#F7F3EC] border border-[#EDE7D9]">
    <p className="text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#7A9A82]">{label}</p>
    <p className="text-xs font-bold text-[#1A3D28] mt-0.5 truncate">{value}</p>
  </div>
);

function labelForType(t: CorrectionType): string {
  switch (t) {
    case 'remove_grain':            return '🌾 Remove grain (lunch)';
    case 'remove_dairy':            return '🥛 Block dairy';
    case 'limit_fruits':            return '🍎 Limit fruits to dinner';
    case 'add_extra_protein':       return '🍳 Protein-first';
    case 'enforce_zero_carb_dinner':return '🍽️ Enforce zero-carb dinner';
    case 'increase_water_target':   return '💧 Increase water target';
    case 'add_reminder':            return '🔔 Add reminder';
    case 'restrict_recipe_ids':     return '🚫 Block specific recipes';
    case 'whitelist_recipe_ids':    return '✅ Strict allow-list';
    case 'note_only':               return '📝 Coach note';
    default:                         return '✏️ Correction';
  }
}

export default CoachDashboard;


