import React, { useState } from 'react';
import {
  Activity,
  Sparkles,
  Watch,
  Heart,
  Footprints,
  Flame,
  Plus,
  X,
  Loader2,
  ClipboardList,
  CheckCircle2,
  Search,
  Target,
  TrendingUp,
  ScanHeart,
  Smartphone,
  FileText,
  ArrowRight,
} from 'lucide-react';
import type {
  HealthMetric,
  FitnessData,
  CustomTracker,
  CustomTrackerEntry,
  JournalEntries,
  DailyLogs,
  UserData,
  WellnessReport,
} from '../types';
import { useAppContext } from './AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface HealthMonitorProps {
  data: HealthMetric[];
  onAddMetric: (metric: Omit<HealthMetric, 'id'>) => void;
  onDeleteMetric: (id: string) => void;
  connectedTrackers: string[];
  onConnectTracker: (trackerName: string) => void;
  onDisconnectTracker: (trackerName: string) => void;
  fitnessData: FitnessData | null;
  customTrackers: CustomTracker[];
  customTrackerEntries: CustomTrackerEntry[];
  onAddCustomTracker: (tracker: Omit<CustomTracker, 'id'>) => void;
  onDeleteCustomTracker: (id: string) => void;
  onAddCustomTrackerEntry: (entry: Omit<CustomTrackerEntry, 'id'>) => void;
  onDeleteCustomTrackerEntry: (id: string) => void;
  journalEntries: JournalEntries;
  dailyLogs: DailyLogs;
  userData: UserData;
  navigateTo?: (tab: string) => void;
}

// Lab-test metric types — these come from Reports/MedicalReceipts AI extraction,
// not manual entry. Per Dr. Srinivas (2026-05-13).
const LAB_TEST_TYPES = new Set([
  'hba1c',
  'cholesterol',
  'ldl',
  'hdl',
  'triglycerides',
  'creatinine',
  'bilirubin',
  'hemoglobin',
  'iron',
  'vitamin_b12',
  'magnesium',
  'zinc',
  'tsh',
  'uricAcid',
  'fasting_insulin',
  'parathyroid_hormone',
]);

const LAB_TEST_LABELS: Record<string, string> = {
  hba1c: 'HbA1c',
  cholesterol: 'Total Cholesterol',
  ldl: 'LDL',
  hdl: 'HDL',
  triglycerides: 'Triglycerides',
  creatinine: 'Creatinine',
  bilirubin: 'Bilirubin',
  hemoglobin: 'Hemoglobin',
  iron: 'Iron',
  vitamin_b12: 'Vitamin B12',
  magnesium: 'Magnesium',
  zinc: 'Zinc',
  tsh: 'TSH',
  uricAcid: 'Uric Acid',
  fasting_insulin: 'Fasting Insulin',
  parathyroid_hormone: 'Parathyroid (PTH)',
};

// ─────────────────────────────────────────────────────────
// FITNESS TRACKER INTEGRATION
// ─────────────────────────────────────────────────────────
const TRACKERS = [
  { id: 'apple',     name: 'Apple Health',    icon: Heart,       description: 'Syncs steps, heart rate, and workouts.' },
  { id: 'google',    name: 'Google Fit',      icon: Activity,    description: 'Syncs activity, sleep, and weight data.' },
  { id: 'fitbit',    name: 'Fitbit',          icon: Footprints,  description: 'Syncs steps, active minutes, and sleep.' },
  { id: 'samsung',   name: 'Samsung Health',  icon: Watch,       description: 'Syncs Galaxy Watch sensors and body comp.' },
  { id: 'smart_ring',name: 'Smart Ring',      icon: ScanHeart,   description: 'Syncs sleep, activity, readiness score.' },
];

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _hmLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _hmLang === 'te';
const isKannadaUser = _hmLang === 'kn';

export const FitnessTrackerIntegration: React.FC<{
  connectedTrackers: string[];
  onConnect: (trackerName: string) => void;
  onDisconnect: (trackerName: string) => void;
}> = ({ connectedTrackers, onConnect, onDisconnect }) => (
  <Card className="tint-mint">
    <CardHeader>
      <div className="flex items-center gap-2">
        <Smartphone className="h-5 w-5 text-[#2D5A3D]" />
        <CardTitle className="text-lg">Today's Fitness{isHindiUser ? ' · आज की Fitness' : isTeluguUser ? ' · ఈరోజు Fitness' : isKannadaUser ? ' · ಇಂದಿನ Fitness' : ''}</CardTitle>
      </div>
      <CardDescription>
        Device sync coming in Pro v2. For now, use Exercise tab to log workouts and Today's Log to track steps.
        <span className="block italic mt-0.5">
          For workout sessions (yoga / gym / walk), use Exercise tab instead.
        </span>
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {TRACKERS.map(tracker => {
          const Icon = tracker.icon;
          const isConnected = connectedTrackers.includes(tracker.id);
          return (
            <div
              key={tracker.id}
              className={`p-4 rounded-lg flex flex-col text-center border-2 transition ${
                isConnected
                  ? 'bg-[#E8F2EB]/80 border-[#C8E0CE]'
                  : 'bg-[#F7F3EC] border-[#E8F2EB]'
              }`}
            >
              <div
                className={`mx-auto w-10 h-10 rounded-full grid place-items-center mb-2 ${
                  isConnected ? 'bg-[#2D5A3D] text-white' : 'bg-[#E8F2EB] text-[#2D5A3D]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h4 className="font-semibold text-[13px]">{tracker.name}</h4>
              <p className="text-[12px] text-muted-foreground flex-grow mt-1">{tracker.description}</p>
              {isConnected ? (
                <>
                  <p className="text-[11.5px] text-[#2D5A3D] font-semibold my-2 flex items-center justify-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-[#2D5A3D] rounded-full" />
                    Connected
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDisconnect(tracker.id)}
                    className="text-[12px] text-red-600 hover:text-red-700 h-7"
                  >
                    Disconnect
                  </Button>
                </>
              ) : (
                <div className="mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FDF3DC] text-[#C9963A] text-[12px] font-semibold">
                  <span>🔒</span> Coming in Pro v2
                </div>
              )}
            </div>
          );
        })}
      </div>
    </CardContent>
  </Card>
);

// ─────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────
// Manual entry only for daily-tracked vitals.
// Lab tests (HbA1c, cholesterol, lipid panel, creatinine, TSH, etc.) come from
// MedicalReceipts → AI extraction. Per Dr. Srinivas (2026-05-13): "HbA1c वग़ैरह
// Reports से आ सकता है — manual entry में नहीं चाहिए."
const METRIC_OPTIONS = [
  { value: 'glucose',        label: 'Blood Glucose (random / fasting)', placeholder: 'e.g., 95 mg/dL' },
  { value: 'blood_pressure', label: 'Blood Pressure',                   placeholder: 'e.g., 120/80' },
  { value: 'weight',         label: 'Weight',                            placeholder: 'e.g., 72 kg' },
  { value: 'heart_rate',     label: 'Heart Rate',                        placeholder: 'e.g., 72 bpm' },
  { value: 'temperature',    label: 'Body Temperature',                  placeholder: 'e.g., 98.6 °F' },
  { value: 'spo2',           label: 'Oxygen Saturation (SpO2)',         placeholder: 'e.g., 98%' },
  { value: 'waist',          label: 'Waist Circumference',               placeholder: 'e.g., 85 cm' },
];

const HealthMonitor: React.FC<HealthMonitorProps> = (props) => {
  const {
    data,
    onAddMetric,
    onDeleteMetric,
    connectedTrackers,
    onConnectTracker,
    onDisconnectTracker,
    fitnessData,
  } = props;

  const { workoutLogs } = useAppContext();
  const [newMetricType, setNewMetricType] = useState('glucose');
  const [newMetricValue, setNewMetricValue] = useState('');
  // Sir's directive (2026-05-23): AI Weekly Report state removed — Light v1 = no API.
  // Local-computed Weekly Snapshot replaces it (see SECTION 1 below).

  const currentOption = METRIC_OPTIONS.find(o => o.value === newMetricType) ?? METRIC_OPTIONS[0];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMetricValue.trim()) {
      onAddMetric({
        date: new Date().toISOString().split('T')[0],
        type: newMetricType as HealthMetric['type'],
        value: newMetricValue.trim(),
      });
      setNewMetricValue('');
    }
  };

  // Sir's directive (2026-05-23): handleGenerateReport removed (called Gemini API).
  // Local Weekly Snapshot replaces it — see inline computation in SECTION 1 below.

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Track Your Body</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Vitals · Fitness · Lab Reports{isHindiUser ? ' — एक जगह' : isTeluguUser ? ' — ఒకే చోట' : isKannadaUser ? ' — ಒಂದೇ ಕಡೆ' : ''}
        </p>
      </div>

      {/* ✨ Healing-Window banner — Vitals philosophy */}
      <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#FDF3DC] p-5">
        <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C8E0CE]/30 blur-2xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles className="h-3.5 w-3.5 text-[#2D5A3D]" />
            <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
              Track Your Body · Vitals + Fitness + Lab Reports
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <TrendingUp className="h-5 w-5 text-red-600 self-center" />
            <p className="font-display text-xl sm:text-2xl font-bold leading-none tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#2D5A3D] to-[#C9963A] bg-clip-text text-transparent">
              Numbers <span className="text-[#C9963A] mx-0.5">·</span> without judgment
            </p>
          </div>
          <p className="text-[12.5px] text-foreground/80 leading-snug italic">
            Your blood sugar, weight, BP — these are not grades. They are
            conversations your body has with you. Track them gently, like
            notes from a friend.
          </p>
          <div className="mt-2.5 flex items-center gap-1.5">
            <Target className="h-3 w-3 text-[#2D5A3D]" />
            <p className="text-[12px] font-semibold text-[#1A3D28]">
              What we measure, we can change
              <span className="font-normal text-muted-foreground"> — kindly.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Sir's directive (2026-05-23): "AI Weekly Wellness Report" REPLACED with
          local-computation Weekly Snapshot. Light v1 = no API/AI, so we compute
          stats from localStorage logs (weight, water, sleep, journal, symptoms)
          directly. Real value without API dependency. Pro v2 will add AI narrative. */}
      <Card className="tint-lavender">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#2D5A3D]" />
            <CardTitle className="text-lg">This Week's Snapshot</CardTitle>
          </div>
          <CardDescription>
            Your last 7 days — what you've logged, counted from your local data. No cloud, no AI, no waiting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(() => {
            // Compute from logs available in props
            const today = new Date();
            const sevenDaysAgo = new Date(today);
            sevenDaysAgo.setDate(today.getDate() - 7);
            const sevenDaysAgoISO = sevenDaysAgo.toISOString().split('T')[0];

            // Count journal entries in last 7 days
            const journalDays = Object.keys(props.journalEntries || {}).filter(
              date => date >= sevenDaysAgoISO,
            ).length;

            // Count daily log days in last 7 days
            const dailyLogDays = Object.keys(props.dailyLogs || {}).filter(
              date => date >= sevenDaysAgoISO,
            ).length;

            // Sum water glasses + meals logged in last 7 days
            let waterGlasses = 0;
            let mealsLogged = 0;
            let totalSleepHours = 0;
            let sleepNights = 0;
            for (const [date, log] of Object.entries(props.dailyLogs || {})) {
              if (date < sevenDaysAgoISO) continue;
              const l: any = log;
              if (l?.water) waterGlasses += l.water;
              if (Array.isArray(l?.meals)) mealsLogged += l.meals.length;
              if (l?.sleep?.hours) {
                totalSleepHours += l.sleep.hours;
                sleepNights++;
              }
            }
            const avgSleep = sleepNights > 0 ? (totalSleepHours / sleepNights).toFixed(1) : null;

            // Count workouts in last 7 days
            const workoutsThisWeek = (workoutLogs || []).filter(
              (w: any) => w.date >= sevenDaysAgoISO,
            ).length;

            const stats = [
              { label: 'Days journaled', value: journalDays, max: 7, emoji: '✍️' },
              { label: 'Days tracked', value: dailyLogDays, max: 7, emoji: '📊' },
              { label: 'Meals logged', value: mealsLogged, suffix: '', emoji: '🍽️' },
              { label: 'Water glasses', value: waterGlasses, suffix: '', emoji: '💧' },
              { label: 'Workouts done', value: workoutsThisWeek, suffix: '', emoji: '🏃' },
              avgSleep ? { label: 'Avg sleep', value: avgSleep, suffix: 'h', emoji: '🌙' } : null,
            ].filter(Boolean);

            if (journalDays === 0 && dailyLogDays === 0 && mealsLogged === 0 && waterGlasses === 0) {
              return (
                <div className="text-center py-4">
                  <div className="text-2xl sm:text-3xl mb-2">📊</div>
                  <p className="text-sm text-[#2D5A3D] font-semibold">Start logging this week</p>
                  <p className="text-xs text-[#2D5A3D] mt-1 italic">
                    Log a meal, log water, journal — your snapshot fills up automatically.
                  </p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {/* Patch R25 (2026-05-25) — Round 15 D1.7 fix: typed `stats` array. */}
                {(stats as Array<{ emoji: string; label: string; value: number | string; max?: number; suffix?: string }>).map((s, i) => (
                  <div key={i} className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-2.5">
                    <div className="text-lg mb-0.5">{s.emoji}</div>
                    <div className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">{s.label}</div>
                    <div className="font-display text-xl font-bold text-[#1A3D28] mt-0.5">
                      {s.value}{s.max ? <span className="text-sm text-[#7A9A82] font-normal"> / {s.max}</span> : ''}
                      {s.suffix ? <span className="text-sm text-[#7A9A82] font-normal">{s.suffix}</span> : ''}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
          <p className="mt-3 text-[12px] text-[#7A9A82] italic">
            💡 Personalised narrative summary coming in Pro v2.
          </p>
        </CardContent>
      </Card>

      {/* SECTION 2 — Today's Fitness (mint, from connected device) */}
      <FitnessTrackerIntegration
        connectedTrackers={connectedTrackers}
        onConnect={onConnectTracker}
        onDisconnect={onDisconnectTracker}
      />

      {/* SECTION 2.5 — From Lab Reports (sky) — populated by manually-entered lab values */}
      <Card className="tint-sky">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#2D5A3D]" />
              <CardTitle className="text-lg">From Lab Reports · Lab values</CardTitle>
            </div>
            {props.navigateTo && (
              <button
                onClick={() => props.navigateTo?.('medical_receipts')}
                className="text-[12px] font-semibold text-[#2D5A3D] hover:text-[#1A3D28] flex items-center gap-1"
              >
                Add <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
          <CardDescription>
            HbA1c, cholesterol, creatinine, TSH — enter values from your lab report manually.
            {isHindiUser && <span className="italic font-hindi"> अपनी lab report के values manually enter करें।</span>}
            {isTeluguUser && <span className="italic font-telugu"> మీ lab report నుండి values manually enter చేయండి.</span>}
            {isKannadaUser && <span className="italic font-kannada"> ನಿಮ್ಮ lab report ನಿಂದ values manually enter ಮಾಡಿ.</span>}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(() => {
            // Show latest reading for each lab-test type
            const latestByType = new Map<string, HealthMetric>();
            for (const m of data) {
              if (!LAB_TEST_TYPES.has(m.type)) continue;
              const prev = latestByType.get(m.type);
              if (!prev || new Date(m.date).getTime() > new Date(prev.date).getTime()) {
                latestByType.set(m.type, m);
              }
            }
            const labMetrics = Array.from(latestByType.values()).sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
            );
            if (labMetrics.length === 0) {
              return (
                <div className="text-center py-6">
                  <FileText className="h-10 w-10 text-[#3D7A52] mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#2D5A3D]">No lab values yet</p>
                  <p className="text-xs text-[#7A9A82] italic mt-1">
                    Open Medical Reports → enter your lab values manually (HbA1c, cholesterol, etc.).
                    {isHindiUser && <span className="block mt-0.5 font-hindi">कोई lab values अभी नहीं — Medical Reports में manually भरें.</span>}
                    {isTeluguUser && <span className="block mt-0.5 font-telugu">lab values ఏమీ లేవు — Medical Reports లో manually నమోదు చేయండి.</span>}
                    {isKannadaUser && <span className="block mt-0.5 font-kannada">lab values ಏನೂ ಇಲ್ಲ — Medical Reports ನಲ್ಲಿ manually ನಮೂದಿಸಿ.</span>}
                  </p>
                  {props.navigateTo && (
                    <button
                      onClick={() => props.navigateTo?.('medical_receipts')}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9963A] text-white text-xs font-bold hover:bg-[#2D5A3D]"
                    >
                      Open Medical Reports
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            }
            return (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {labMetrics.map(m => (
                  <div key={m.id} className="bg-[#F7F3EC] border border-[#FDF3DC] rounded-lg p-2.5">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">
                      {LAB_TEST_LABELS[m.type] ?? m.type}
                    </p>
                    <p className="font-bold text-[#1A3D28] text-sm leading-tight mt-0.5">{m.value}</p>
                    <p className="text-[12px] text-[#7A9A82] font-mono mt-0.5">{m.date}</p>
                  </div>
                ))}
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* SECTION 3 — Manual Health Entry (amber) */}
      <Card className="tint-amber">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-[#C9963A]" />
            <CardTitle className="text-lg">Add a Daily Reading{isHindiUser ? ' · रोज़ की reading' : isTeluguUser ? ' · రోజువారీ reading' : isKannadaUser ? ' · ದೈನಂದಿನ reading' : ''}</CardTitle>
          </div>
          <CardDescription>
            Manual entry for daily vitals — BP, blood sugar, weight, heart rate, SpO2, temperature, waist.
            <span className="block italic mt-0.5">
              {isHindiUser ? 'Lab tests (HbA1c, cholesterol) Reports से auto-extract होते हैं — यहाँ नहीं.' : isTeluguUser ? 'Lab tests (HbA1c, cholesterol) Reports నుండి auto-extract అవుతాయి — ఇక్కడ కాదు.' : isKannadaUser ? 'Lab tests (HbA1c, cholesterol) Reports ನಿಂದ auto-extract ಆಗುತ್ತವೆ — ಇಲ್ಲಿ ಅಲ್ಲ.' : 'Lab tests (HbA1c, cholesterol) auto-extract from Reports — not here.'}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="health-metric-type" className="sr-only">Metric type</label>
            <select
              id="health-metric-type"
              name="metricType"
              value={newMetricType}
              onChange={e => setNewMetricType(e.target.value)}
              className="flex h-10 rounded-md border border-input bg-[#F7F3EC] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0 sm:max-w-[200px]"
            >
              {METRIC_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <label htmlFor="health-metric-value" className="sr-only">Metric value</label>
            <Input
              id="health-metric-value"
              name="metricValue"
              type="text"
              value={newMetricValue}
              onChange={e => setNewMetricValue(e.target.value)}
              placeholder={currentOption.placeholder}
              required
              className="bg-[#F7F3EC]"
            />
            <Button
              type="submit"
              className="bg-[#C9963A] hover:bg-[#A07830] text-white shrink-0"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Entry
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* SECTION 4 — Recent Health Metrics (sepia) */}
      <Card className="tint-sepia">
        <CardHeader>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#C9963A]" />
            <CardTitle className="text-lg">Recent Health Metrics</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {data.length > 0 ? (
            <div className="space-y-2">
              {data
                .slice()
                .reverse()
                .map(metric => (
                  <div
                    key={metric.id}
                    className="flex justify-between items-center p-3 bg-[#F7F3EC] rounded-lg border border-[#EDE7D9]"
                  >
                    <div>
                      <span className="font-semibold capitalize">
                        {metric.type.replace('_', ' ')}
                      </span>
                      <span className="mx-2 text-muted-foreground">|</span>
                      <span className="font-bold text-[#2D5A3D]">{metric.value}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[12px] text-muted-foreground font-mono">
                        {metric.date}
                      </span>
                      <button
                        onClick={() => onDeleteMetric(metric.id)}
                        className="text-red-600 hover:text-red-700 transition"
                        aria-label={`Delete ${metric.type} entry`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <ClipboardList className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-[13px] text-muted-foreground">
                No metrics recorded yet. Add your first entry above.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SECTION 5 — Today's Fitness Stats (sky) — only when fitnessData exists */}
      {fitnessData && (
        <Card className="tint-sky">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#2D5A3D]" />
              <CardTitle className="text-lg">Today's Fitness Stats</CardTitle>
            </div>
            <CardDescription>Live data synced from your connected tracker.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              <StatTile
                icon={<Footprints className="h-5 w-5 text-[#2D5A3D]" />}
                value={fitnessData.steps.toLocaleString()}
                label="Steps"
              />
              <StatTile
                icon={<Flame className="h-5 w-5 text-[#C9963A]" />}
                value={fitnessData.activeCalories}
                label="Active Kcal"
              />
              <StatTile
                icon={<Heart className="h-5 w-5 text-red-600" />}
                value={fitnessData.restingHeartRate || '—'}
                label="Resting HR"
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Inline stat tile helper
const StatTile: React.FC<{
  icon: React.ReactNode;
  value: string | number;
  label: string;
}> = ({ icon, value, label }) => (
  <div className="rounded-lg bg-[#F7F3EC] border border-[#FDF3DC] p-3 text-center">
    <div className="grid place-items-center mb-1">{icon}</div>
    <p className="font-display text-xl font-bold leading-none">{value}</p>
    <p className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mt-1">
      {label}
    </p>
  </div>
);

export default HealthMonitor;
