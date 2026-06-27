import React, { useMemo, useState } from 'react';
import { ArrowLeft, Save, Check, Beaker } from 'lucide-react';
import { useAppContext } from './AppContext';
import { buildPatientProfile } from '../services/patientProfileBootstrap';
import type { DietPreference, DiabeticTier, WorkoutMode } from '../types/patientProfile';
import type { ActiveTab } from '../App';

// ─────────────────────────────────────────────────────────────────────────────
// PatientProfileEditor — Manual override screen for PatientProfile.
//
// The bootstrap derives most fields automatically from UserData + lab reports.
// This screen lets the patient/Sir manually override:
//   • Diet preference (3 options — no religion)
//   • Diabetic tier (lab-derived but overridable)
//   • Medical condition toggles
//   • Workout mode (Home / Gym Morning / Gym Evening / None)
//
// Changes persist to localStorage as overrides applied on top of the bootstrap.
// ─────────────────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'zoro:patientProfile:overrides';

interface ProfileOverrides {
  diet?: DietPreference;
  diabetic?: DiabeticTier;
  conditions?: Partial<{
    ckd: boolean;
    thyroid_hypo: boolean;
    pcod: boolean;
    gout: boolean;
    fatty_liver: boolean;
    hypertension: boolean;
    ibs: boolean;
  }>;
  workoutMode?: WorkoutMode;
}

function loadOverrides(): ProfileOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveOverrides(overrides: ProfileOverrides) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch { /* ignore */ }
}

interface PatientProfileEditorProps {
  navigateTo: (tab: ActiveTab) => void;
}

const PatientProfileEditor: React.FC<PatientProfileEditorProps> = ({ navigateTo }) => {
  const { userData, healthData } = useAppContext();
  const derivedProfile = useMemo(() => buildPatientProfile(userData, healthData, []), [userData, healthData]);

  const [overrides, setOverrides] = useState<ProfileOverrides>(() => loadOverrides());
  const [saved, setSaved] = useState(false);

  // Effective values (override > derived)
  const effective = {
    diet: overrides.diet ?? derivedProfile.diet,
    diabetic: overrides.diabetic ?? derivedProfile.conditions.diabetic,
    workoutMode: overrides.workoutMode ?? derivedProfile.workoutMode,
    conditions: {
      ckd: overrides.conditions?.ckd ?? derivedProfile.conditions.ckd,
      thyroid_hypo: overrides.conditions?.thyroid_hypo ?? derivedProfile.conditions.thyroid_hypo,
      pcod: overrides.conditions?.pcod ?? derivedProfile.conditions.pcod,
      gout: overrides.conditions?.gout ?? derivedProfile.conditions.gout,
      fatty_liver: overrides.conditions?.fatty_liver ?? derivedProfile.conditions.fatty_liver,
      hypertension: overrides.conditions?.hypertension ?? derivedProfile.conditions.hypertension,
      ibs: overrides.conditions?.ibs ?? derivedProfile.conditions.ibs,
    },
  };

  const setDiet = (d: DietPreference) => setOverrides((o) => ({ ...o, diet: d }));
  const setDiabetic = (d: DiabeticTier) => setOverrides((o) => ({ ...o, diabetic: d }));
  const setWorkout = (w: WorkoutMode) => setOverrides((o) => ({ ...o, workoutMode: w }));
  const toggleCondition = (key: keyof typeof effective.conditions) =>
    setOverrides((o) => ({ ...o, conditions: { ...o.conditions, [key]: !effective.conditions[key] } }));

  const handleSave = () => {
    saveOverrides(overrides);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    setOverrides({});
    saveOverrides({});
  };

  return (
    <div className="mx-auto max-w-4xl pb-6 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-3 px-1 pt-2 pb-1">
        <button
          onClick={() => navigateTo('home')}
          className="h-10 w-10 grid place-items-center rounded-full bg-[#F7F3EC] border border-[#EDE7D9]"
        >
          <ArrowLeft className="h-5 w-5 text-[#2D5A3D]" />
        </button>
        <div className="flex-1">
          <h1 className="font-display text-xl font-bold leading-tight" style={{ color: '#1A3D28' }}>
            👤 Patient Profile
          </h1>
          <p className="text-[12px] text-[#7A9A82] mt-0.5">Manual overrides for the deterministic filter engine</p>
        </div>
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold text-white"
          style={{ background: saved ? '#3D7A52' : '#2D5A3D' }}
        >
          {saved ? <><Check className="h-3.5 w-3.5" /> Saved</> : <><Save className="h-3.5 w-3.5" /> Save</>}
        </button>
      </div>

      {/* Derived chip */}
      <div className="mx-1 px-3 py-2 rounded-lg flex items-center gap-2 text-[12px]" style={{ background: '#E8F2EB', border: '1px solid #EDE7D9', color: '#1A3D28' }}>
        <Beaker className="h-3.5 w-3.5 shrink-0" />
        <span><b>Derived from your data:</b> {derivedProfile.diet} · Phase {derivedProfile.phase} Day {derivedProfile.phaseDay} · Diabetic {derivedProfile.conditions.diabetic}</span>
      </div>

      {/* Diet preference */}
      <Section title="🥬 Diet Preference" sub="Sir's rule: 3 types only · NO religion question">
        <RadioRow
          options={[
            { value: 'vegetarian', label: '🥦 Vegetarian', desc: 'Paneer + dal + dairy · no eggs · no meat' },
            { value: 'eggetarian', label: '🥚 Eggetarian', desc: 'Includes eggs · no meat · no fish' },
            { value: 'non_vegetarian', label: '🍗 Non-vegetarian', desc: 'All allowed (beef/pork absent from DB)' },
          ]}
          value={effective.diet}
          onChange={(v) => setDiet(v as DietPreference)}
        />
      </Section>

      {/* Diabetic tier */}
      <Section title="🩺 Diabetic Status" sub="Lab-derived from latest HbA1c · override if needed">
        <RadioRow
          options={[
            { value: 'none',     label: '✓ None',     desc: 'HbA1c < 6.5%' },
            { value: 'mild',     label: '⚠ Mild',     desc: 'HbA1c 6.5 – 7%' },
            { value: 'moderate', label: '⚠⚠ Moderate', desc: 'HbA1c 7 – 9%' },
            { value: 'severe',   label: '🚨 Severe',  desc: 'HbA1c > 9% · zero grains, no Probiotic Milk' },
          ]}
          value={effective.diabetic}
          onChange={(v) => setDiabetic(v as DiabeticTier)}
        />
      </Section>

      {/* Conditions */}
      <Section title="🏥 Medical Conditions" sub="Each condition adjusts the recipe filter engine">
        <div className="grid grid-cols-2 gap-2">
          <ToggleChip label="CKD (Kidney)"      active={effective.conditions.ckd}          onClick={() => toggleCondition('ckd')} />
          <ToggleChip label="Hypothyroid"       active={effective.conditions.thyroid_hypo} onClick={() => toggleCondition('thyroid_hypo')} />
          <ToggleChip label="PCOD"              active={effective.conditions.pcod}         onClick={() => toggleCondition('pcod')} />
          <ToggleChip label="Gout / Uric acid"  active={effective.conditions.gout}         onClick={() => toggleCondition('gout')} />
          <ToggleChip label="Fatty Liver"       active={effective.conditions.fatty_liver}  onClick={() => toggleCondition('fatty_liver')} />
          <ToggleChip label="Hypertension"      active={effective.conditions.hypertension} onClick={() => toggleCondition('hypertension')} />
          <ToggleChip label="IBS"               active={effective.conditions.ibs}          onClick={() => toggleCondition('ibs')} />
        </div>
      </Section>

      {/* Workout mode */}
      <Section title="🏋️ Workout Mode" sub="Affects diet chart timing around exercise">
        <RadioRow
          options={[
            { value: 'home',          label: '🏠 Home only',       desc: 'Pranayama + Yoga + home strength + walking' },
            { value: 'gym_morning',   label: '🌅 Gym morning',     desc: 'Pranayama AM · Gym 6-8 AM · short walk PM' },
            { value: 'gym_evening',   label: '🌇 Gym evening',     desc: 'Full home AM · Gym 5-8 PM' },
            { value: 'gym_both',      label: '🏋️ Gym both AM+PM', desc: 'Athletic profile only' },
            { value: 'none',          label: '❌ No exercise yet', desc: 'Walking-only start · build up' },
          ]}
          value={effective.workoutMode}
          onChange={(v) => setWorkout(v as WorkoutMode)}
        />
      </Section>

      {/* Footer actions */}
      <div className="mx-1 flex items-center justify-between pt-2">
        <button
          onClick={handleReset}
          className="text-xs font-semibold text-[#7A9A82] hover:text-[#2D5A3D] underline"
        >
          Reset to auto-derived
        </button>
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-white"
          style={{ background: '#2D5A3D' }}
        >
          <Save className="h-4 w-4" />
          Save changes
        </button>
      </div>

      <p className="text-[12px] text-[#7A9A82] italic text-center px-4">
        Overrides apply on top of lab-derived values. Filter engine re-runs deterministically with your settings.
      </p>
    </div>
  );
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const Section: React.FC<{ title: string; sub: string; children: React.ReactNode }> = ({ title, sub, children }) => (
  <section className="mx-1 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3">
    <h2 className="text-sm font-bold text-[#1A3D28]">{title}</h2>
    <p className="text-[12px] text-[#7A9A82] mt-0.5 mb-2">{sub}</p>
    {children}
  </section>
);

const RadioRow: React.FC<{
  options: { value: string; label: string; desc: string }[];
  value: string;
  onChange: (v: string) => void;
}> = ({ options, value, onChange }) => (
  <div className="space-y-1.5">
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className="w-full text-left p-2.5 rounded-lg border transition-all active:scale-[0.99]"
          style={{
            background: active ? '#E8F2EB' : '#fff',
            borderColor: active ? '#2D5A3D' : '#EDE7D9',
            borderWidth: active ? 2 : 1,
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center"
              style={{ borderColor: active ? '#2D5A3D' : '#EDE7D9' }}
            >
              {active && <span className="h-2 w-2 rounded-full" style={{ background: '#2D5A3D' }} />}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#1A3D28]">{opt.label}</p>
              <p className="text-[12px] text-[#2D5A3D] mt-0.5">{opt.desc}</p>
            </div>
          </div>
        </button>
      );
    })}
  </div>
);

const ToggleChip: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className="px-3 py-2 rounded-lg border text-xs font-semibold transition-all active:scale-95"
    style={{background: active ? '#2D5A3D' : '#fff',
              color: active ? '#fff' : '#4A4A4A',
              borderColor: active ? '#2D5A3D' : '#EDE7D9',
    }}
  >
    {active && '✓ '}
    {label}
  </button>
);

export default PatientProfileEditor;
