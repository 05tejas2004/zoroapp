import React, { useState } from 'react';
import { Leaf, ArrowRight, User, Calendar, Scale, Ruler, Utensils } from 'lucide-react';
import type { UserData, UnitSystem } from '../types';
// Patch R49 (2026-05-26) — Round 27 S2-C1 XSS defense in depth
import { sanitizeUserInput } from '../utils/htmlSafety';
import {
  LANDING_T, getStoredLanguage,
  type SupportedLanguage,
} from '../data/landingTranslations';

// ─────────────────────────────────────────────────────────────────────────────
// QuickStart — Minimal monolingual profile setup for Telugu/Kannada users.
//
// Sir's directive (2026-05-21): Light v1 has no language mixing. The existing
// OnboardingFlow has 127+ Hindi-only lines (book's reflective questions PDF),
// which can't be quickly translated to Telugu/Kannada. So for those users we
// skip the long reflective flow and collect just the essentials: name, age,
// gender, weight, height, diet preference. ~30 seconds.
//
// Hindi/English users continue to see the full OnboardingFlow. Pro v2 will
// add full Telugu/Kannada translations of the reflective questions.
// ─────────────────────────────────────────────────────────────────────────────

interface QuickStartProps {
  language: SupportedLanguage;
  onComplete: (data: Partial<UserData>, unit: UnitSystem) => void;
}

const QuickStart: React.FC<QuickStartProps> = ({ language: propLang, onComplete }) => {
  const language = propLang || getStoredLanguage() || 'en';
  const t = LANDING_T[language];

  const fontClass: Record<SupportedLanguage, string> = {
    en: '',
    hi: 'font-hindi',
    kn: 'font-kannada',
    te: 'font-telugu',
  };
  const fc = fontClass[language];

  const [name, setName] = useState('');
  // R70 (2026-05-28) — Sir's audit finding: hardcoded defaults ('38'/'70'/'165')
  // meant every new patient appeared to be 38yo / 70kg / 165cm. Patients who
  // skimmed the form and clicked Get Started would generate a plan for the
  // wrong body — dangerous for BMR / TDEE / meal-size calcs. Empty defaults
  // force conscious entry; `isValid` (age≥1, weight≥20, height≥50) blocks
  // submission until real values are typed.
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<UserData['gender']>('female');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [dietType, setDietType] = useState<'veg' | 'eggetarian' | 'nonveg'>('veg');

  const handleSubmit = () => {
    const vegMode: UserData['vegetarianMode'] =
      dietType === 'veg' ? 'vegetarian' :
      dietType === 'eggetarian' ? 'eggetarian' :
      'non_vegetarian';
    onComplete({
      // Patch R49 (2026-05-26) — Round 27 S2-C1 XSS defense in depth:
      // sanitize name (strip HTML tags, javascript:, event handlers, cap 100 chars)
      // before persisting to localStorage. React JSX auto-escapes on render but
      // this prevents any future dangerouslySetInnerHTML refactor from executing
      // injected code that was stored in patient data.
      name: sanitizeUserInput(name, 100),
      age,
      gender,
      weight,
      height,
      vegetarianMode: vegMode,
      goal: 'maintain_weight',
    }, 'metric');
  };

  // Patch R45 (2026-05-26) — Round 25 audit: added radix 10 to parseInt for explicit base-10 parsing.
  // Patch R48 (2026-05-26) — Round 27 S2-H1: realistic upper bounds added.
  // Prevents unrealistic ages (150) / weights (1000kg) / heights (300cm) entering
  // the system silently. Also enforces minimum thresholds.
  const ageNum = parseInt(age, 10);
  const weightNum = parseFloat(weight);
  const heightNum = parseFloat(height);
  const isValid =
    name.trim().length > 0 &&
    ageNum >= 1 && ageNum <= 120 &&
    weightNum >= 20 && weightNum <= 300 &&
    heightNum >= 50 && heightNum <= 250;

  const dietOptions: { val: typeof dietType; emoji: string; label: string }[] = [
    { val: 'veg', emoji: '🥬', label: t.quickStartDietVeg },
    { val: 'eggetarian', emoji: '🥚', label: t.quickStartDietEgg },
    { val: 'nonveg', emoji: '🍗', label: t.quickStartDietNonveg },
  ];

  const genderOptions: { val: UserData['gender']; emoji: string; label: string }[] = [
    { val: 'female', emoji: '👩', label: t.quickStartGenderFemale },
    { val: 'male', emoji: '👨', label: t.quickStartGenderMale },
    { val: 'other', emoji: '🌟', label: t.quickStartGenderOther },
  ];

  return (
    <div className={`min-h-screen bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#FDF3DC] flex flex-col ${fc}`}>
      {/* Decorative glows */}
      <div className="fixed -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C8E0CE]/30 blur-3xl pointer-events-none" />
      <div className="fixed -bottom-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-gradient-to-br from-[#C8E0CE]/30 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />

      <div className="relative flex-1 flex flex-col px-5 py-8 max-w-md mx-auto w-full">
        {/* Brand mark */}
        <div className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-9 h-9 rounded-[20px] bg-gradient-to-br from-[#2D5A3D] to-[#1A3D28] flex items-center justify-center shadow-md">
            <Leaf className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div className="font-bold text-base bg-gradient-to-r from-[#1A3D28] to-[#C9963A] bg-clip-text text-transparent">
            Zoro NutriDiet
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2D5A3D] mb-2">
            {t.quickStartStepLabel}
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1A3D28] tracking-tight leading-snug">
            {t.quickStartTitle}
          </h1>
          <p className="text-sm text-[#2D5A3D] mt-2 leading-relaxed">
            {t.quickStartSubtitle}
          </p>
        </div>

        {/* Form */}
        <div className="space-y-4 mb-5">

          {/* Name */}
          <div className="bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-4 shadow-sm">
            <label className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-2">
              <User className="w-3.5 h-3.5" />
              {t.quickStartName}
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={t.quickStartNamePh}
              aria-label={t.quickStartName}
              autoComplete="given-name"
              className="w-full px-2 py-2 text-base font-medium border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none bg-transparent"
            />
          </div>

          {/* Age + Gender */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-4 shadow-sm">
              <label className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-2">
                <Calendar className="w-3.5 h-3.5" />
                {t.quickStartAge}
              </label>
              {/* Patch R53 (2026-05-27) — Round 29 D1-F4 fix:
                  step="1" + inputMode="numeric" + min/max prevents browsers from
                  accepting decimals like "40.5" which would NaN in parseInt below. */}
              <input
                type="number"
                value={age}
                onChange={e => setAge(e.target.value.replace(/\D/g, '').slice(0, 3))}
                step="1"
                min="1"
                max="120"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="e.g. 45"
                aria-label={t.quickStartAge}
                className="w-full px-2 py-2 text-xl sm:text-2xl font-bold border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none bg-transparent placeholder:text-[#C8E0CE] placeholder:text-base placeholder:font-medium"
              />
            </div>
            <div className="bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-4 shadow-sm">
              <label className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] block mb-2">
                {t.quickStartGender}
              </label>
              <div className="flex flex-col gap-1">
                {genderOptions.map(g => (
                  <button
                    key={g.val}
                    onClick={() => setGender(g.val)}
                    className={`text-left text-[12px] px-2 py-1 rounded transition-all ${
                      gender === g.val
                        ? 'bg-[#FDF3DC] text-[#2D5A3D] font-bold'
                        : 'text-[#2D5A3D] hover:bg-[#EDE7D9]'
                    }`}
                  >
                    {g.emoji} {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Weight + Height */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-4 shadow-sm">
              <label className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-2">
                <Scale className="w-3.5 h-3.5" />
                {t.quickStartWeight}
              </label>
              <input
                type="number"
                value={weight}
                onChange={e => setWeight(e.target.value)}
                min="20"
                max="300"
                step="0.1"
                inputMode="decimal"
                placeholder="e.g. 72"
                aria-label={t.quickStartWeight}
                className="w-full px-2 py-2 text-xl sm:text-2xl font-bold border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none bg-transparent placeholder:text-[#C8E0CE] placeholder:text-base placeholder:font-medium"
              />
            </div>
            <div className="bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-4 shadow-sm">
              <label className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-2">
                <Ruler className="w-3.5 h-3.5" />
                {t.quickStartHeight}
              </label>
              <input
                type="number"
                value={height}
                onChange={e => setHeight(e.target.value)}
                min="50"
                max="250"
                step="1"
                inputMode="numeric"
                placeholder="e.g. 168"
                aria-label={t.quickStartHeight}
                className="w-full px-2 py-2 text-xl sm:text-2xl font-bold border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none bg-transparent placeholder:text-[#C8E0CE] placeholder:text-base placeholder:font-medium"
              />
            </div>
          </div>

          {/* Diet preference */}
          <div className="bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-4 shadow-sm">
            <label className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-3">
              <Utensils className="w-3.5 h-3.5" />
              {t.quickStartDiet}
            </label>
            <div className="space-y-2">
              {dietOptions.map(d => (
                <button
                  key={d.val}
                  onClick={() => setDietType(d.val)}
                  className={`w-full p-3 rounded-[20px] border-2 text-left flex items-center gap-3 transition-all ${
                    dietType === d.val
                      ? 'border-[#2D5A3D] bg-[#E8F2EB] ring-1 ring-[#E8F2EB]'
                      : 'border-[#EDE7D9] bg-[#F7F3EC] hover:border-[#D5CCB8]'
                  }`}
                >
                  <div className="text-xl sm:text-2xl">{d.emoji}</div>
                  <div className="font-bold text-sm text-[#1A3D28] flex-1">{d.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Continue CTA */}
        <button
          onClick={handleSubmit}
          disabled={!isValid}
          className="group w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#2D5A3D] to-[#1A3D28] text-white font-bold shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] active:scale-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <span>{t.quickStartContinue}</span>
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
        </button>

        {/* Privacy line */}
        <p className="text-[12px] text-[#7A9A82] text-center mt-4 italic">
          {t.quickStartPrivacy}
        </p>
      </div>

      <style>{`
        .font-hindi {
          font-family: 'Tiro Devanagari Hindi', 'Noto Sans Devanagari', serif;
        }
        .font-kannada {
          font-family: 'Noto Sans Kannada', sans-serif;
        }
        .font-telugu {
          font-family: 'Noto Sans Telugu', sans-serif;
        }
      `}</style>
    </div>
  );
};

export default QuickStart;

