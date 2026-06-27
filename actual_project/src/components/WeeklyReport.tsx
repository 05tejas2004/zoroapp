import React, { useMemo } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import type { ActiveTab } from '../App';
import { useAppContext } from './AppContext';
import { buildPatientProfile } from '../services/patientProfileBootstrap';
import { loadRecentLogs, summarizeRecent } from '../utils/dailyLogStorage';
import { loadActiveCorrections } from '../utils/correctionsStorage';
import TrendChart, { type TrendPoint } from './TrendChart';
import type { HealthMetric, HealthMetricType } from '../types';
import { CLINIC_CONFIG as clinicConfig } from '../data/clinicConfig';

// ─────────────────────────────────────────────────────────────────────────────
// WeeklyReport — A4-printable clinical progress report.
//
// Renders patient profile + last 7 days adherence + lab trends + active
// corrections in a single PDF-printable layout. Patient/Sir can browser-Print
// → Save as PDF → take to referring physician.
//
// Pure local · zero API · uses TrendChart + existing data.
// Print CSS hides app chrome (nav, FABs) for clean A4.
// ─────────────────────────────────────────────────────────────────────────────

interface WeeklyReportProps {
  navigateTo: (tab: ActiveTab) => void;
}

const _wrLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isHindiUser = _wrLang === 'hi';
const isTeluguUser = _wrLang === 'te';
const isKannadaUser = _wrLang === 'kn';

const WeeklyReport: React.FC<WeeklyReportProps> = ({ navigateTo }) => {
  const { userData, healthData } = useAppContext();
  const profile = useMemo(() => buildPatientProfile(userData, healthData, []), [userData, healthData]);
  const recentLogs = useMemo(() => loadRecentLogs(7), []);
  const summary = useMemo(() => summarizeRecent(7), []);
  const activeCorrections = useMemo(() => loadActiveCorrections(), []);

  // Lab trends
  const labTrends = useMemo(() => {
    const labels = (healthData || []) as HealthMetric[];
    const seriesFor = (type: HealthMetricType): TrendPoint[] => labels
      .filter((m) => m.type === type)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-10)
      .map((m) => ({ label: m.date.slice(5), value: parseFloat(m.value) || 0 }));
    return {
      hba1c:         seriesFor('hba1c'),
      weight:        seriesFor('weight'),
      glucose:       seriesFor('glucose'),
      triglycerides: seriesFor('triglycerides'),
    };
  }, [healthData]);

  // Log trends
  const logTrends = useMemo(() => {
    const sorted = [...recentLogs].sort((a, b) => a.date.localeCompare(b.date));
    const fmt = (d: string) => new Date(d).toLocaleDateString('en-US', { weekday: 'short' });
    return {
      mood:     sorted.map((l) => ({ label: fmt(l.date), value: l.mood })),
      sleep:    sorted.map((l) => ({ label: fmt(l.date), value: l.sleepHours })),
      water:    sorted.map((l) => ({ label: fmt(l.date), value: l.waterGlasses })),
      kcal:     sorted.filter((l) => l.macrosConsumed).map((l) => ({ label: fmt(l.date), value: l.macrosConsumed?.kcal || 0 })),
    };
  }, [recentLogs]);

  const todayLabel = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="weekly-report-page">
      {/* Print-specific CSS */}
      <style>{`
        @media print {
          @page { size: A4; margin: 14mm; }
          .no-print { display: none !important; }
          body { background: #fff !important; }
          .weekly-report-content { box-shadow: none !important; border: none !important; }
        }
        .weekly-report-content { font-family: 'Segoe UI', system-ui, sans-serif; }
      `}</style>

      {/* Screen-only header (hidden in print) */}
      <div className="no-print flex items-center gap-3 px-1 pt-2 pb-3">
        <button
          onClick={() => navigateTo('home')}
          className="h-10 w-10 grid place-items-center rounded-full bg-[#F7F3EC] border border-[#EDE7D9]"
        >
          <ArrowLeft className="h-5 w-5 text-[#2D5A3D]" />
        </button>
        <div className="flex-1">
          <h1 className="font-display text-xl font-bold leading-tight" style={{color: '#1A1A1A'
          }}>
            📤 Weekly Progress Report{isHindiUser ? ' · साप्ताहिक रिपोर्ट' : isTeluguUser ? ' · వారపు నివేదిక' : isKannadaUser ? ' · ವಾರದ ವರದಿ' : ''}
          </h1>
          <p className="text-[12px] text-[#7A9A82] mt-0.5">Print or save as PDF · share with referring physician</p>
        </div>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold text-white"
          style={{ background: '#2D5A3D' }}
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save PDF
        </button>
      </div>

      {/* Report body */}
      <div className="weekly-report-content mx-auto max-w-4xl bg-[#F7F3EC] p-6 sm:p-8 rounded-lg shadow-sm border border-[#EDE7D9]">

        {/* Brand header */}
        <div className="border-b-2 pb-3 mb-4" style={{ borderColor: '#2D5A3D' }}>
          <div className="flex justify-between items-start gap-4">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold" style={{ color: '#1A1A1A', letterSpacing: '-0.02em' }}>
                Zoro NutriDiet — <i style={{ color: '#2D5A3D' }}>Heal From The Root</i>
              </h1>
              <p className="text-xs text-[#7A9A82] mt-1">Weekly Progress Report · 90-Day Protocol</p>
            </div>
            <div className="text-right text-[12px] text-[#2D5A3D]">
              <p><b>Report Date:</b> {todayLabel}</p>
              <p><b>Patient:</b> {userData.name || 'Patient'}</p>
              <p><b>Coach:</b> Dr. Srinivas Patel Punyala</p>
            </div>
          </div>
        </div>

        {/* Patient summary */}
        <section className="mb-4 p-3 rounded-lg" style={{ background: '#E8F2EB', border: '1px solid #EDE7D9' }}>
          <h2 className="text-sm font-bold mb-1" style={{ color: '#2D5A3D' }}>Patient Profile</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[12px]">
            <Field label="Age" value={`${userData.age || '—'} yrs`} />
            <Field label="Gender" value={userData.gender || '—'} />
            <Field label="Diet" value={profile.diet} />
            <Field label="Phase" value={`${profile.phase} Day ${profile.phaseDay}`} />
            <Field label="Diabetic" value={profile.conditions.diabetic} />
            <Field label="Latest HbA1c" value={profile.labs.hba1c ? `${profile.labs.hba1c}%` : '—'} />
            <Field label="Weight" value={userData.weight ? `${userData.weight} kg` : '—'} />
            <Field label="Conditions" value={
              [
                profile.conditions.ckd && 'CKD',
                profile.conditions.thyroid_hypo && 'Hypothyroid',
                profile.conditions.pcod && 'PCOD',
                profile.conditions.gout && 'Gout',
                profile.conditions.fatty_liver && 'Fatty Liver',
                profile.conditions.hypertension && 'HTN',
              ].filter(Boolean).join(' · ') || 'None'
            } />
          </div>
        </section>

        {/* 7-day adherence summary */}
        <section className="mb-4">
          <h2 className="text-sm font-bold mb-2" style={{ color: '#1A1A1A' }}>📋 7-Day Adherence Summary</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[12px]">
            <Field label="Days Logged" value={`${summary.daysLogged} / 7`} />
            <Field label="Avg Mood" value={`${summary.avgMood}/10`} />
            <Field label="Avg Sleep" value={`${summary.avgSleep}h`} />
            <Field label="Avg Water" value={`${summary.avgWater} glasses`} />
            <Field label="Meals ✓" value={`${summary.mealsAdherence.yes}d`} />
            <Field label="Meals ⚠" value={`${summary.mealsAdherence.partial}d`} />
            <Field label="Meals ✗" value={`${summary.mealsAdherence.no}d`} />
            <Field label="Workouts" value={`${summary.workoutDays}d / 7`} />
          </div>
          {summary.cravingsHigh > 0 && (
            <p className="mt-2 text-[12px] text-[#C9963A] italic">
              ⚠️ {summary.cravingsHigh} day(s) reported strong cravings — review trigger foods + replacement options.
            </p>
          )}
        </section>

        {/* Lab Trends */}
        <section className="mb-4">
          <h2 className="text-sm font-bold mb-2" style={{ color: '#1A1A1A' }}>🧪 Lab Trends</h2>
          <div className="grid grid-cols-2 gap-3">
            <ReportChart title="HbA1c (%)"          data={labTrends.hba1c}         color="#C0392B" unit="%" targetBand={{ from: 4, to: 5.6, label: 'Normal' }} emptyMessage="No HbA1c yet" />
            <ReportChart title="Weight (kg)"        data={labTrends.weight}        color="#2D5A3D" unit="kg" emptyMessage="No weight data" />
            <ReportChart title="Fasting Glucose"    data={labTrends.glucose}       color="#C9963A" unit="" targetBand={{ from: 70, to: 100, label: 'Normal' }} emptyMessage="No glucose data" />
            <ReportChart title="Triglycerides"      data={labTrends.triglycerides} color="#2D5A3D" unit="" targetBand={{ from: 0, to: 150, label: '< 150' }} emptyMessage="No TG data" />
          </div>
        </section>

        {/* Daily Trends */}
        <section className="mb-4">
          <h2 className="text-sm font-bold mb-2" style={{ color: '#1A1A1A' }}>📈 Daily Trends (Last 7 Days)</h2>
          <div className="grid grid-cols-2 gap-3">
            <ReportChart title="Mood (1-10)"     data={logTrends.mood}  color="#2D5A3D" yMin={1} yMax={10}     emptyMessage="No logs yet" />
            <ReportChart title="Sleep (hours)"   data={logTrends.sleep} color="#2D5A3D" yMin={0} yMax={12}     unit="h" targetBand={{ from: 7, to: 9, label: 'Target' }} emptyMessage="No sleep data" />
            <ReportChart title="Water Glasses"   data={logTrends.water} color="#2D5A3D" yMin={0} yMax={15}     emptyMessage="No water data" />
            <ReportChart title="Calories Consumed" data={logTrends.kcal} color="#C9963A" unit=" kcal"          emptyMessage="No calorie data" />
          </div>
        </section>

        {/* Active corrections */}
        <section className="mb-4">
          <h2 className="text-sm font-bold mb-2" style={{ color: '#1A1A1A' }}>✏️ Active Coach Corrections</h2>
          {activeCorrections.length === 0 ? (
            <p className="text-[12px] text-[#7A9A82] italic">No active corrections this week.</p>
          ) : (
            <ul className="space-y-1.5">
              {activeCorrections.map((c) => (
                <li key={c.id} className="text-[12px] p-2 rounded border border-[#EDE7D9] bg-[#F7F3EC]">
                  <p className="font-bold" style={{ color: '#2D5A3D' }}>{c.note}</p>
                  <p className="text-[#7A9A82] mt-0.5">From {c.appliesFrom}{c.appliesUntil && ` till ${c.appliesUntil}`}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Footer — uses clinicConfig (not hardcoded — security audit 2026-05-16) */}
        <footer className="border-t pt-3 mt-4 text-[12px] text-[#7A9A82]" style={{ borderColor: '#EDE7D9' }}>
          <p>
            <b style={{ color: '#1A1A1A' }}>{clinicConfig.doctorName}</b> — {clinicConfig.doctorCredentials}
          </p>
          <p>
            {clinicConfig.phoneNumbers.length > 0 && `${clinicConfig.phoneNumbers.join(' · ')} · `}
            {[clinicConfig.clinicCity, clinicConfig.clinicState].filter(Boolean).join(', ')}
            {clinicConfig.bookAttribution && ` · 📖 ${clinicConfig.bookAttribution}`}
          </p>
          <p className="mt-2 italic">
            This report summarizes patient's 7-day protocol adherence + lab trends. Continue prescribed medication.
            Complete reversal = zero medication + 1 year + natural labs + no symptoms.
          </p>
        </footer>
      </div>

      <p className="no-print text-center text-[12px] text-[#7A9A82] italic mt-3 px-4">
        Print/Save dialog will appear · choose "Save as PDF" or print directly. Layout optimized for A4.
      </p>
    </div>
  );
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="px-2 py-1 rounded bg-[#F7F3EC] border border-[#EDE7D9]">
    <p className="text-[9.5px] font-bold uppercase tracking-[0.05em] text-[#7A9A82]">{label}</p>
    <p className="text-[12px] font-bold text-[#1A3D28] truncate">{value}</p>
  </div>
);

const ReportChart: React.FC<{
  title: string;
  data: TrendPoint[];
  color: string;
  unit?: string;
  yMin?: number;
  yMax?: number;
  targetBand?: { from: number; to: number; label?: string };
  emptyMessage?: string;
}> = ({ title, data, color, unit, yMin, yMax, targetBand, emptyMessage }) => (
  <div className="rounded-lg p-2 border border-[#EDE7D9]">
    <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#2D5A3D] mb-1">{title}</p>
    <TrendChart
      data={data}
      color={color}
      unit={unit}
      targetBand={targetBand}
      yMin={yMin}
      yMax={yMax}
      height={72}
      emptyMessage={emptyMessage}
    />
  </div>
);

export default WeeklyReport;
