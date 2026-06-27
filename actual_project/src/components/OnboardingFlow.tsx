import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ChevronLeft, ChevronRight, Sparkles, Lock, Check, FastForward,
} from 'lucide-react';
import type { UserData, UnitSystem } from '../types';
import type { ReflectionAnswer, ReflectionAnswers } from '../types/patientProfile';
import { emptyReflectionAnswers } from '../types/patientProfile';
import { markReflectionComplete } from '../utils/reflectionAnswersStorage';
import { deriveInsights } from '../services/reflectionInsights';
import { CLINIC_CONFIG } from '../data/clinicConfig';
import {
  REFLECTIVE_QUESTIONS,
  HOOK_SCREEN,
  QUESTION_FOOTER,
  SKIP_CHECKPOINT,
  PROFILE_FORM,
  PRIVACY_SCREEN,
  PRIVACY_COMMITMENTS,
  REVEAL_SCREEN,
  FOOTER,
  t,
  type AppLang,
  type MultilingualQuestion,
  type AccentColor,
} from '../data/onboardingTranslations';

// ─────────────────────────────────────────────────────────────────────────────
// OnboardingFlow v3 — MULTILINGUAL (Hindi, English, Telugu)
//
// R99-α-1 (2026-05-29 night): Sir's directive — restore full reflective
// onboarding for Telugu/English users (previously routed to QuickStart).
// All strings now sourced from `data/onboardingTranslations.ts` with Sir's
// author-voice code-switching pattern (English technical terms kept, Telugu
// connective grammar in native script).
//
// FLOW (20 screens max · 16 if Q11-Q14 wisdom block skipped):
//
//   STAGE 1 · REFLECTION (Sir's 15 Qs from book PDF locked 2026-05-16)
//     1.  Hook + Sir's promise theme
//     2-11. Q1-Q10 (mandatory) — Self-Awareness + Daily Patterns
//     12. Skip checkpoint
//     13-16. Q11-Q14 (optional wisdom block)
//     17. Q15 (commitment moment) — always shown
//
//   STAGE 2 · QUICK PROFILE
//     18. Name + Age + Gender + Weight + Height + Diet
//
//   STAGE 3 · TRUST & HONEST REVEAL
//     19. Privacy promise (6 commitments)
//     20. Honest reveal — insights derived from reflection
//
// Tone: polite · no fear · no blame · no rule-breaking · multilingual
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  /** R99-α-1 — required language prop replaces internal localStorage lookup */
  language: AppLang;
  onComplete: (initialUserData: Partial<UserData>, unit: UnitSystem) => void;
}

const TOTAL_STEPS_FULL = 20;
const TOTAL_STEPS_SKIPPED = 16;

// ─── Accent colour map for question cards ──────────────────────────────────

/* ─────────────────────────────────────────────────────────────────────────────
   TIER 1 LOCKED ACCENT MAP — Only Forest family + Gold family allowed.
   Rule 3.3: NEVER blue, purple, red (decorative). Sky/violet/indigo/teal → Forest.
   Warm tones (amber/orange/rose/pink/yellow) → Gold.
   ───────────────────────────────────────────────────────────────────────────── */
const ACCENT_MAP: Record<AccentColor, { bg: string; bgSoft: string; border: string; text: string; chipRing: string }> = {
  // ── FOREST family (all cool/green/blue/purple tones → forest-pale) ──────
  sky:     { bg: 'bg-[#E8F2EB]', bgSoft: 'bg-[#F3F8F5]', border: 'border-[#D1E5D7]', text: 'text-[#2D5A3D]', chipRing: 'ring-[#3D7A52]' },
  emerald: { bg: 'bg-[#E8F2EB]', bgSoft: 'bg-[#F3F8F5]', border: 'border-[#D1E5D7]', text: 'text-[#2D5A3D]', chipRing: 'ring-[#2D5A3D]' },
  teal:    { bg: 'bg-[#E8F2EB]', bgSoft: 'bg-[#F3F8F5]', border: 'border-[#D1E5D7]', text: 'text-[#2D5A3D]', chipRing: 'ring-[#3D7A52]' },
  green:   { bg: 'bg-[#E8F2EB]', bgSoft: 'bg-[#F3F8F5]', border: 'border-[#D1E5D7]', text: 'text-[#2D5A3D]', chipRing: 'ring-[#2D5A3D]' },
  sage:    { bg: 'bg-[#E8F2EB]', bgSoft: 'bg-[#F3F8F5]', border: 'border-[#D1E5D7]', text: 'text-[#1A3D28]', chipRing: 'ring-[#2D5A3D]' },
  violet:  { bg: 'bg-[#E8F2EB]', bgSoft: 'bg-[#F3F8F5]', border: 'border-[#D1E5D7]', text: 'text-[#2D5A3D]', chipRing: 'ring-[#3D7A52]' },
  indigo:  { bg: 'bg-[#E8F2EB]', bgSoft: 'bg-[#F3F8F5]', border: 'border-[#D1E5D7]', text: 'text-[#2D5A3D]', chipRing: 'ring-[#3D7A52]' },
  slate:   { bg: 'bg-[#F7F3EC]', bgSoft: 'bg-[#F7F3EC]', border: 'border-[#EDE7D9]', text: 'text-[#4A4A4A]', chipRing: 'ring-[#EDE7D9]'  },
  // ── GOLD family (all warm tones → gold-pale) ─────────────────────────────
  amber:   { bg: 'bg-[#FDF3DC]', bgSoft: 'bg-[#FEF8EE]', border: 'border-[#F9E6B8]', text: 'text-[#7A5020]', chipRing: 'ring-[#C9963A]' },
  orange:  { bg: 'bg-[#FDF3DC]', bgSoft: 'bg-[#FEF8EE]', border: 'border-[#F9E6B8]', text: 'text-[#7A5020]', chipRing: 'ring-[#C9963A]' },
  yellow:  { bg: 'bg-[#FDF3DC]', bgSoft: 'bg-[#FEF8EE]', border: 'border-[#F9E6B8]', text: 'text-[#7A5020]', chipRing: 'ring-[#C9963A]' },
  rose:    { bg: 'bg-[#FDF3DC]', bgSoft: 'bg-[#FEF8EE]', border: 'border-[#F9E6B8]', text: 'text-[#7A5020]', chipRing: 'ring-[#C9963A]' },
  pink:    { bg: 'bg-[#FDF3DC]', bgSoft: 'bg-[#FEF8EE]', border: 'border-[#F9E6B8]', text: 'text-[#7A5020]', chipRing: 'ring-[#C9963A]' },
  brown:   { bg: 'bg-[#FDF3DC]', bgSoft: 'bg-[#FEF8EE]', border: 'border-[#F9E6B8]', text: 'text-[#7A5020]', chipRing: 'ring-[#C9963A]' },
  gold:    { bg: 'bg-[#FDF3DC]', bgSoft: 'bg-[#FEF8EE]', border: 'border-[#F0C96B]', text: 'text-[#7A5020]', chipRing: 'ring-[#C9963A]' },
};

/* Tier 1 Locked: forest chips for answers, gold chips for warmth, neutral for misc */
const CHIP_COLOR_MAP: Record<'green' | 'yellow' | 'gray', { selected: string; idle: string }> = {
  green:  { selected: 'border-[#2D5A3D] bg-[#E8F2EB] ring-2 ring-[#D1E5D7] text-[#2D5A3D]',  idle: 'border-[#D1E5D7] bg-[#F7F3EC] hover:bg-[#E8F2EB] text-[#2D5A3D]'  },
  yellow: { selected: 'border-[#C9963A] bg-[#FDF3DC] ring-2 ring-[#F9E6B8] text-[#7A5020]',  idle: 'border-[#F9E6B8] bg-[#F7F3EC] hover:bg-[#FDF3DC] text-[#7A5020]'  },
  gray:   { selected: 'border-[#4A4A4A] bg-[#F7F3EC] ring-2 ring-[#EDE7D9] text-[#4A4A4A]',  idle: 'border-[#EDE7D9] bg-[#EDE7D9] hover:bg-[#F7F3EC] text-[#4A4A4A]'  },
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════

const OnboardingFlow: React.FC<Props> = ({ language, onComplete }) => {
  const [step, setStep] = useState(1);
  const [skipWisdom, setSkipWisdom] = useState(false);
  const [answers, setAnswers] = useState<ReflectionAnswers>(emptyReflectionAnswers());
  const mainRef = useRef<HTMLDivElement | null>(null);

  // Quick-profile fields (collected on step 18)
  // R70 (2026-05-28) — empty defaults force conscious entry per safety audit
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<UserData['gender']>('female');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [dietType, setDietType] = useState<'veg' | 'eggetarian' | 'nonveg'>('veg');
  const [unit] = useState<UnitSystem>('metric');

  // Scroll to top whenever the visible step changes
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [step]);

  // Derived progress — collapses the skipped Q11-Q14 range from the bar
  const totalSteps = skipWisdom ? TOTAL_STEPS_SKIPPED : TOTAL_STEPS_FULL;
  const visibleStep = useMemo(() => {
    if (!skipWisdom) return step;
    if (step <= 12) return step;
    return step - 4; // 17 → 13, 18 → 14, 19 → 15, 20 → 16
  }, [step, skipWisdom]);

  // ── Step navigation ──────────────────────────────────────────────────────

  const handleBack = () => {
    if (skipWisdom && step === 17) {
      setStep(12);
      return;
    }
    setStep(s => Math.max(s - 1, 1));
  };

  const handleNext = () => {
    if (skipWisdom && step === 12) {
      setStep(17);
      return;
    }
    setStep(s => Math.min(s + 1, TOTAL_STEPS_FULL));
  };

  const handleAnswer = (key: keyof ReflectionAnswers, value: ReflectionAnswer) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleFinish = () => {
    markReflectionComplete(answers, skipWisdom);

    const vegMode = dietType === 'veg' ? 'vegetarian'
      : dietType === 'eggetarian' ? 'eggetarian'
      : 'non_vegetarian';

    onComplete({
      name,
      age,
      gender,
      weight,
      height,
      vegetarianMode: vegMode as UserData['vegetarianMode'],
      goal: 'maintain_weight',
    }, unit);
  };

  // ── Continue-button enable/disable ──────────────────────────────────────

  const isNextDisabled = (() => {
    if (step >= 2 && step <= 11) {
      const q = REFLECTIVE_QUESTIONS[step - 2];
      return answers[q.key as keyof ReflectionAnswers] === undefined;
    }
    if (step >= 13 && step <= 16) {
      const q = REFLECTIVE_QUESTIONS[step - 2];
      return answers[q.key as keyof ReflectionAnswers] === undefined;
    }
    if (step === 17) {
      return answers.q15_ready === undefined;
    }
    if (step === 18) {
      return !name.trim() || !age.trim() || !weight.trim() || !height.trim();
    }
    return false;
  })();

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    /* Tier 1: cream background, never gradient with off-brand hues */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'var(--cream)' }}
    >
      {/* Tier 1 Rule 8.C: card always has shadow OR border. Tier 1 Rule 5.B: --radius-lg 20px */}
      <div
        className="w-full max-w-lg h-[95vh] max-h-[860px] flex flex-col"
        style={{
          background: 'rgba(255,255,255,0.97)',
          backdropFilter: 'blur(12px)',
          borderRadius: '20px',
          boxShadow: 'var(--shadow-lg)',
          border: '1.5px solid var(--cream-dark)',
        }}
      >
        {/* Tier 2: progress bar — forest/gold gradient, cream track */}
        <header style={{ padding: '16px 20px 12px', flexShrink: 0 }} aria-label="Onboarding progress">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span
              style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--forest)', fontFamily: 'var(--font-body)' }}
              aria-label={`Onboarding step ${visibleStep} of ${totalSteps}`}
            >
              {t(FOOTER.stepCounter, language)} {visibleStep} {t(FOOTER.of, language)} {totalSteps}
            </span>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--gold)', fontFamily: 'var(--font-body)' }} aria-hidden="true">
              {Math.round((visibleStep / totalSteps) * 100)}%
            </span>
          </div>
          {/* Tier 1: progress fill — forest→gold gradient */}
          <div
            style={{ width: '100%', background: 'var(--cream-dark)', borderRadius: '999px', height: '6px', overflow: 'hidden' }}
            role="progressbar"
            aria-valuenow={visibleStep}
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-label={`Onboarding progress: ${visibleStep} of ${totalSteps} steps complete`}
          >
            <div
              style={{
                background: 'linear-gradient(90deg, var(--forest) 0%, var(--gold) 100%)',
                height: '100%',
                borderRadius: '999px',
                transition: 'width 0.5s cubic-bezier(.22,1,.36,1)',
                width: `${(visibleStep / totalSteps) * 100}%`,
              }}
            />
          </div>
        </header>

        {/* Main content */}
        <main ref={mainRef} className="flex-1 overflow-y-auto" style={{ padding: '20px 24px' }}>
          <StepRouter
            step={step}
            answers={answers}
            onAnswer={handleAnswer}
            profile={{ name, setName, age, setAge, gender, setGender, weight, setWeight, height, setHeight, dietType, setDietType }}
            onSkipNow={() => { setSkipWisdom(true); setStep(17); }}
            lang={language}
          />
        </main>

        {/* Tier 1 footer: cream bg, cream-dark border-top, forest back, forest pill continue */}
        <footer style={{ flexShrink: 0, padding: '12px 20px 16px', background: 'var(--cream)', borderTop: '1px solid var(--cream-dark)', borderRadius: '0 0 20px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            {/* Tier 1 outline button spec */}
            <button
              onClick={handleBack}
              disabled={step === 1}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: 600,
                fontFamily: 'var(--font-body)',
                color: 'var(--forest)',
                background: 'transparent',
                border: '2px solid var(--cream-dark)',
                borderRadius: '999px',
                cursor: step === 1 ? 'not-allowed' : 'pointer',
                opacity: step === 1 ? 0.3 : 1,
                transition: 'all 0.2s ease',
              }}
            >
              <ChevronLeft className="h-4 w-4 inline mr-1" /> {t(FOOTER.back, language)}
            </button>
            {step < TOTAL_STEPS_FULL ? (
              /* Tier 1 primary forest pill button */
              <button
                onClick={handleNext}
                disabled={isNextDisabled}
                style={{
                  flex: 1, maxWidth: '260px',
                  padding: '11px 24px',
                  fontSize: '15px',
                  fontWeight: 500,
                  fontFamily: 'var(--font-body)',
                  color: 'white',
                  background: isNextDisabled ? 'var(--text-pale)' : 'var(--forest)',
                  border: 'none',
                  borderRadius: '999px',
                  cursor: isNextDisabled ? 'not-allowed' : 'pointer',
                  boxShadow: isNextDisabled ? 'none' : 'var(--shadow-sm)',
                  transition: 'all 0.2s ease',
                }}
              >
                {t(FOOTER.continueLabel, language)} <ChevronRight className="h-4 w-4 inline ml-1" />
              </button>
            ) : (
              /* Tier 1 Gold CTA for final step */
              <button
                onClick={handleFinish}
                style={{
                  flex: 1, maxWidth: '260px',
                  padding: '11px 24px',
                  fontSize: '15px',
                  fontWeight: 500,
                  fontFamily: 'var(--font-body)',
                  color: 'white',
                  background: 'var(--gold)',
                  border: 'none',
                  borderRadius: '999px',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-gold)',
                  transition: 'all 0.2s ease',
                }}
              >
                {t(FOOTER.finalLabel, language)} <ChevronRight className="h-4 w-4 inline ml-1" />
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// STEP ROUTER
// ═════════════════════════════════════════════════════════════════════════════

interface ProfileBag {
  name: string; setName: (v: string) => void;
  age: string; setAge: (v: string) => void;
  gender: UserData['gender']; setGender: (v: UserData['gender']) => void;
  weight: string; setWeight: (v: string) => void;
  height: string; setHeight: (v: string) => void;
  dietType: 'veg' | 'eggetarian' | 'nonveg'; setDietType: (v: 'veg' | 'eggetarian' | 'nonveg') => void;
}

interface StepRouterProps {
  step: number;
  answers: ReflectionAnswers;
  onAnswer: (key: keyof ReflectionAnswers, value: ReflectionAnswer) => void;
  profile: ProfileBag;
  onSkipNow: () => void;
  lang: AppLang;
}

const StepRouter: React.FC<StepRouterProps> = ({ step, answers, onAnswer, profile, onSkipNow, lang }) => {
  if (step === 1) return <HookScreen lang={lang} />;
  if (step >= 2 && step <= 11) {
    const q = REFLECTIVE_QUESTIONS[step - 2];
    return <QuestionScreen q={q} value={answers[q.key as keyof ReflectionAnswers] as ReflectionAnswer | undefined} onChange={(v) => onAnswer(q.key as keyof ReflectionAnswers, v)} lang={lang} />;
  }
  if (step === 12) return <SkipCheckpointScreen onSkipNow={onSkipNow} lang={lang} />;
  if (step >= 13 && step <= 16) {
    const q = REFLECTIVE_QUESTIONS[step - 2];
    return <QuestionScreen q={q} value={answers[q.key as keyof ReflectionAnswers] as ReflectionAnswer | undefined} onChange={(v) => onAnswer(q.key as keyof ReflectionAnswers, v)} lang={lang} />;
  }
  if (step === 17) {
    const q15 = REFLECTIVE_QUESTIONS[14];
    return <QuestionScreen q={q15} value={answers.q15_ready} onChange={(v) => onAnswer('q15_ready', v)} lang={lang} />;
  }
  if (step === 18) return <ProfileFormScreen profile={profile} lang={lang} />;
  if (step === 19) return <PrivacyPromiseScreen lang={lang} />;
  if (step === 20) return <RevealScreen answers={answers} profile={profile} lang={lang} />;
  return null;
};

// ═════════════════════════════════════════════════════════════════════════════
// SCREENS
// ═════════════════════════════════════════════════════════════════════════════

// ── Screen 1: Hook ─────────────────────────────────────────────────────────
const HookScreen: React.FC<{ lang: AppLang }> = ({ lang }) => (
  <div className="space-y-5 text-center">
    <div className="relative rounded-[20px] overflow-hidden border border-[#D1E5D7] bg-[#E8F2EB] p-7">
      <div className="relative space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2D5A3D]">
          {t(HOOK_SCREEN.greeting, lang)}
        </p>
        <h1 className="font-display text-2xl sm:text-5xl font-bold tracking-tight leading-tight" style={{ color: 'var(--forest)' }}>
          Heal From The Root
        </h1>
        <p className="text-[#2D5A3D] text-base italic font-medium">
          {t(HOOK_SCREEN.subtitle, lang)}
        </p>
      </div>
    </div>

    <div className="bg-[#FDF3DC] border border-[#F9E6B8] rounded-[20px] p-5 text-center">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#7A5020] mb-2">
        {t(HOOK_SCREEN.promiseTag, lang)}
      </p>
      <p className="text-base font-semibold text-[#1A3D28] italic leading-relaxed whitespace-pre-line">
        {t(HOOK_SCREEN.promiseQuote, lang)}
      </p>
    </div>

    <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4 space-y-2">
      <p className="text-sm font-semibold text-[#1A3D28]">
        {t(HOOK_SCREEN.introHeading, lang)}
      </p>
      <p className="text-[12px] text-[#4A4A4A] italic">
        {t(HOOK_SCREEN.introSubtitle, lang)}
      </p>
      <div className="inline-block bg-[#E8F2EB] text-[#2D5A3D] px-3 py-1 rounded-full text-[12px] font-semibold border border-[#D1E5D7] mt-1">
        {t(HOOK_SCREEN.noJudgementBadge, lang)}
      </div>
    </div>

    <p className="text-[12px] text-[#7A7A7A] italic">
      {t(HOOK_SCREEN.authorLine, lang)}
    </p>
  </div>
);

// ── Question Screen (reusable for Q1-Q15) ──────────────────────────────────
const QuestionScreen: React.FC<{
  q: MultilingualQuestion;
  value: ReflectionAnswer | undefined;
  onChange: (v: ReflectionAnswer) => void;
  lang: AppLang;
}> = ({ q, value, onChange, lang }) => {
  const accent = ACCENT_MAP[q.accent];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className={`inline-flex items-center justify-center w-9 h-9 rounded-full ${accent.bg} ${accent.text} font-bold text-sm flex-shrink-0`}>
          {q.number}
        </div>
        <div className="text-2xl sm:text-3xl">{q.emoji}</div>
        <div className="flex-1">
          <div className={`text-[12px] font-bold uppercase tracking-wider ${accent.text}`}>
            {t(q.tag, lang)}
          </div>
        </div>
      </div>

      <div className={`${accent.bgSoft} border ${accent.border} rounded-[20px] p-5`}>
        <p className="text-base sm:text-lg font-semibold text-[#1A3D28] leading-relaxed">
          {t(q.question, lang)}
        </p>
      </div>

      <div className="space-y-2">
        {q.options.map((opt) => {
          const selected = value === opt.value;
          const palette = CHIP_COLOR_MAP[opt.color];
          return (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              className={`w-full p-3.5 rounded-[20px] border-2 text-left flex items-center gap-3 transition-all font-semibold text-sm ${
                selected ? palette.selected : palette.idle
              }`}
            >
              <span className="flex-1">{t(opt.label, lang)}</span>
              {selected && <Check className="h-5 w-5 text-[#2D5A3D] shrink-0" />}
            </button>
          );
        })}
      </div>

      <p className="text-[12px] text-center text-[#7A7A7A] italic">
        {t(QUESTION_FOOTER.noRightWrong, lang)}
      </p>
    </div>
  );
};

// ── Screen 12: Skip Checkpoint ─────────────────────────────────────────────
const SkipCheckpointScreen: React.FC<{ onSkipNow: () => void; lang: AppLang }> = ({ onSkipNow, lang }) => (
  <div className="space-y-5 text-center">
    <div className="relative rounded-[20px] overflow-hidden border border-[#D1E5D7] bg-[#E8F2EB] p-7">
      <div className="relative space-y-3">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#E8F2EB] shadow-md">
          <Sparkles className="h-8 w-8 text-[#2D5A3D]" />
        </div>
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#2D5A3D]">
          {t(SKIP_CHECKPOINT.wellDoneTag, lang)}
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1A3D28]">
          {t(SKIP_CHECKPOINT.heading, lang)}
        </h2>
        <p className="text-sm text-[#4A4A4A] italic">
          {t(SKIP_CHECKPOINT.body, lang)}
        </p>
      </div>
    </div>

    <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4 text-center space-y-3">
      <p className="text-sm text-[#4A4A4A] leading-relaxed">
        {t(SKIP_CHECKPOINT.wisdomBlockNote, lang)}
      </p>
      <p className="text-[12px] text-[#7A7A7A] italic">
        {t(SKIP_CHECKPOINT.wisdomTime, lang)}
      </p>
    </div>

    <div className="grid grid-cols-1 gap-2">
      <div className="p-4 rounded-[20px] border-2 border-[#D1E5D7] bg-[#E8F2EB] text-[#1A3D28]">
        <div className="flex items-center justify-center gap-2 font-bold text-sm">
          {t(SKIP_CHECKPOINT.recommendedContinue, lang)}
        </div>
        <p className="text-[12px] mt-1 italic text-center">{t(SKIP_CHECKPOINT.recommendedSub, lang)}</p>
      </div>
      <button
        onClick={onSkipNow}
        className="p-4 rounded-[20px] border-2 border-[#EDE7D9] bg-[#F7F3EC] text-[#4A4A4A] hover:bg-[#EDE7D9] transition-all"
      >
        <div className="flex items-center justify-center gap-2 font-bold text-sm">
          <FastForward className="h-4 w-4" /> {t(SKIP_CHECKPOINT.skipLabel, lang)}
        </div>
        <p className="text-[12px] mt-1 italic">{t(SKIP_CHECKPOINT.skipSub, lang)}</p>
      </button>
    </div>

    <p className="text-[12px] text-[#7A7A7A] italic">
      {t(SKIP_CHECKPOINT.laterNote, lang)}
    </p>
  </div>
);

// ── Screen 18: Quick Profile Form ──────────────────────────────────────────
const ProfileFormScreen: React.FC<{ profile: ProfileBag; lang: AppLang }> = ({ profile, lang }) => (
  <div className="space-y-5">
    <div className="text-center space-y-2">
      <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">
        {t(PROFILE_FORM.tag, lang)}
      </p>
      <h2 className="text-xl sm:text-2xl font-bold text-[#1A3D28]">
        {t(PROFILE_FORM.heading, lang)}
      </h2>
      <p className="text-sm text-[#4A4A4A] italic">
        {t(PROFILE_FORM.subtitle, lang)}
      </p>
    </div>

    {/* Name */}
    <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4">
      <label htmlFor="onboarding-name" className="text-[12px] font-bold uppercase tracking-wider text-[#4A4A4A] block mb-1.5">
        {t(PROFILE_FORM.nameLabel, lang)}
      </label>
      <input
        id="onboarding-name"
        type="text"
        value={profile.name}
        onChange={e => profile.setName(e.target.value)}
        autoFocus
        placeholder={t(PROFILE_FORM.namePlaceholder, lang)}
        aria-label={t(PROFILE_FORM.nameLabel, lang)}
        aria-describedby="onboarding-name-hint"
        className="w-full px-3 py-2.5 text-lg font-semibold border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none"
      />
      <p id="onboarding-name-hint" className="text-[12px] text-[#7A7A7A] italic mt-1">
        {t(PROFILE_FORM.nameHint, lang)}
      </p>
    </div>

    {/* Age + Gender */}
    <div className="grid grid-cols-2 gap-3">
      <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4">
        <label htmlFor="onboarding-age" className="text-[12px] font-bold uppercase tracking-wider text-[#4A4A4A] block mb-1.5">
          {t(PROFILE_FORM.ageLabel, lang)}
        </label>
        <div className="flex items-baseline gap-2">
          <input
            id="onboarding-age"
            type="number"
            value={profile.age}
            onChange={e => profile.setAge(e.target.value)}
            placeholder="38"
            inputMode="numeric"
            min={0}
            max={120}
            step={1}
            aria-label={t(PROFILE_FORM.ageLabel, lang)}
            className="w-full px-2 py-2 text-xl sm:text-2xl font-bold border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none"
          />
          <span className="text-xs text-[#7A7A7A]" aria-hidden="true">{t(PROFILE_FORM.yearsSuffix, lang)}</span>
        </div>
      </div>
      <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4">
        <label htmlFor="onboarding-gender" className="text-[12px] font-bold uppercase tracking-wider text-[#4A4A4A] block mb-1.5">
          {t(PROFILE_FORM.genderLabel, lang)}
        </label>
        <select
          id="onboarding-gender"
          value={profile.gender}
          onChange={e => profile.setGender(e.target.value as UserData['gender'])}
          aria-label={t(PROFILE_FORM.genderLabel, lang)}
          className="w-full px-2 py-2 text-sm font-semibold border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none bg-[#F7F3EC]"
        >
          <option value="female">{t(PROFILE_FORM.genderFemale, lang)}</option>
          <option value="male">{t(PROFILE_FORM.genderMale, lang)}</option>
          <option value="other">{t(PROFILE_FORM.genderOther, lang)}</option>
        </select>
      </div>
    </div>

    {/* Weight + Height */}
    <div className="grid grid-cols-2 gap-3">
      <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4">
        <label htmlFor="onboarding-weight" className="text-[12px] font-bold uppercase tracking-wider text-[#4A4A4A] block mb-1.5">
          {t(PROFILE_FORM.weightLabel, lang)}
        </label>
        <div className="flex items-baseline gap-2">
          <input
            id="onboarding-weight"
            type="number"
            value={profile.weight}
            onChange={e => profile.setWeight(e.target.value)}
            placeholder="70"
            inputMode="decimal"
            min={20}
            max={300}
            step={0.1}
            aria-label={t(PROFILE_FORM.weightLabel, lang)}
            className="w-full px-2 py-2 text-xl sm:text-2xl font-bold border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none"
          />
          <span className="text-xs text-[#7A7A7A]" aria-hidden="true">kg</span>
        </div>
      </div>
      <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4">
        <label htmlFor="onboarding-height" className="text-[12px] font-bold uppercase tracking-wider text-[#4A4A4A] block mb-1.5">
          {t(PROFILE_FORM.heightLabel, lang)}
        </label>
        <div className="flex items-baseline gap-2">
          <input
            id="onboarding-height"
            type="number"
            value={profile.height}
            onChange={e => profile.setHeight(e.target.value)}
            placeholder="165"
            inputMode="decimal"
            min={50}
            max={250}
            step={0.1}
            aria-label={t(PROFILE_FORM.heightLabel, lang)}
            className="w-full px-2 py-2 text-xl sm:text-2xl font-bold border-b-2 border-[#EDE7D9] focus:border-[#2D5A3D] outline-none"
          />
          <span className="text-xs text-[#7A7A7A]" aria-hidden="true">cm</span>
        </div>
      </div>
    </div>

    {/* Diet preference */}
    <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4 space-y-2">
      <label className="text-[12px] font-bold uppercase tracking-wider text-[#4A4A4A] block">
        {t(PROFILE_FORM.dietLabel, lang)}
      </label>
      <div className="space-y-2">
        {([
          { val: 'veg' as const,        emoji: '🥬', labelKey: PROFILE_FORM.dietVeg },
          { val: 'eggetarian' as const, emoji: '🥚', labelKey: PROFILE_FORM.dietEggetarian },
          { val: 'nonveg' as const,     emoji: '🍗', labelKey: PROFILE_FORM.dietNonveg },
        ]).map((d) => (
          <button
            key={d.val}
            onClick={() => profile.setDietType(d.val)}
            className={`w-full p-3 rounded-lg border-2 text-left flex items-center gap-3 transition-all ${
              profile.dietType === d.val
                ? 'border-[#2D5A3D] bg-[#E8F2EB] ring-1 ring-[#D1E5D7]'
                : 'border-[#EDE7D9] bg-[#F7F3EC] hover:border-[#D1E5D7]'
            }`}
          >
            <div className="text-xl sm:text-2xl">{d.emoji}</div>
            <div className="flex-1">
              <div className="font-bold text-sm text-[#1A3D28]">{t(d.labelKey, lang)}</div>
            </div>
            {profile.dietType === d.val && <Check className="h-5 w-5 text-[#2D5A3D]" />}
          </button>
        ))}
      </div>
      <p className="text-[12px] text-[#7A7A7A] italic text-center pt-1">
        {t(PROFILE_FORM.ownHealthNote, lang)}
      </p>
    </div>
  </div>
);

// ── Screen 19: Privacy Promise ─────────────────────────────────────────────
const PrivacyPromiseScreen: React.FC<{ lang: AppLang }> = ({ lang }) => (
  <div className="space-y-5">
    <div className="text-center space-y-2">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#E8F2EB] mb-2">
        <Lock className="h-8 w-8 text-[#2D5A3D]" />
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-[#1A3D28]">{t(PRIVACY_SCREEN.heading, lang)}</h2>
      <p className="text-sm text-[#4A4A4A] italic">{t(PRIVACY_SCREEN.subtitle, lang)}</p>
    </div>
    <div className="bg-[#F3F8F5] border border-[#D1E5D7] rounded-[20px] p-4 space-y-3">
      {PRIVACY_COMMITMENTS.map((item) => (
        <div key={item.emoji} className="flex items-center gap-3">
          <div className="text-xl">{item.emoji}</div>
          <div className="flex-1">
            <div className="font-semibold text-sm text-[#1A3D28]">{t(item.label, lang)}</div>
          </div>
          <Check className="h-5 w-5 text-[#2D5A3D]" />
        </div>
      ))}
    </div>
    <p className="text-[12px] text-center text-[#4A4A4A]">
      {t(PRIVACY_SCREEN.trustFooter, lang)}
    </p>
  </div>
);

// ── Screen 20: Honest Reveal with Insights ────────────────────────────────
const RevealScreen: React.FC<{ answers: ReflectionAnswers; profile: ProfileBag; lang: AppLang }> = ({ answers, profile, lang }) => {
  // Derive insights deterministically — no AI, no API
  const insights = useMemo(() => deriveInsights(answers), [answers]);

  return (
    <div className="space-y-4">
      {/* Hero */}
      <div className="relative rounded-[20px] overflow-hidden border border-[#D1E5D7] bg-[#E8F2EB] p-6 text-center">
          <div className="relative space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#E8F2EB] shadow-md">
            <Sparkles className="h-8 w-8 text-[#2D5A3D]" />
          </div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#2D5A3D]">
            {t(REVEAL_SCREEN.journeyTag, lang)}
          </p>
          <h2 className="font-display text-xl sm:text-3xl font-bold" style={{ color: 'var(--forest)' }}>
            {t(REVEAL_SCREEN.welcomePrefix, lang)} {profile.name || t(REVEAL_SCREEN.welcomeFallback, lang)}!
          </h2>
          <p className="text-sm text-[#4A4A4A] italic leading-relaxed whitespace-pre-line">
            {t(REVEAL_SCREEN.journeyQuote, lang)}
          </p>
        </div>
      </div>

      {/* 3 pillars */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[#F7F3EC] border border-[#D1E5D7] rounded-lg p-3 text-center">
          <div className="text-xl mb-1">🧭</div>
          <p className="text-[12px] font-bold text-[#2D5A3D]">{t(REVEAL_SCREEN.pillarAwareness, lang)}</p>
        </div>
        <div className="bg-[#F7F3EC] border border-[#F9E6B8] rounded-lg p-3 text-center">
          <div className="text-xl mb-1">💡</div>
          <p className="text-[12px] font-bold text-[#7A5020]">{t(REVEAL_SCREEN.pillarUnderstanding, lang)}</p>
        </div>
        <div className="bg-[#F7F3EC] border border-[#D1E5D7] rounded-lg p-3 text-center">
          <div className="text-xl mb-1">🌱</div>
          <p className="text-[12px] font-bold text-[#2D5A3D]">{t(REVEAL_SCREEN.pillarSustainable, lang)}</p>
        </div>
      </div>

      {/* Insights from reflection (deterministic) */}
      {insights.length > 0 && (
        <div className="space-y-2">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#4A4A4A] px-1">
            {t(REVEAL_SCREEN.insightsHeading, lang)}
          </p>
          {insights.slice(0, 3).map((insight) => (
            <div
              key={insight.id}
              className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-3 flex items-start gap-3"
            >
              <div className="text-xl sm:text-2xl shrink-0">{insight.emoji}</div>
              <div className="flex-1 min-w-0">
                {/* R99-α-2b — multilingual insight rendering via t() helper.
                    Single title in current language (was: titleHindi + title English subtitle). */}
                <p className="text-sm font-bold text-[#1A3D28]">{t(insight.title, lang)}</p>
                <p className="text-[12px] text-[#4A4A4A] leading-relaxed">{t(insight.description, lang)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* What's next (honest — no fake "building supplement plan") */}
      <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-[20px] p-4 space-y-2">
        <p className="text-sm font-bold text-[#1A3D28]">{t(REVEAL_SCREEN.nextStepsHeading, lang)}</p>
        <div className="space-y-1.5">
          {[
            { emoji: '🧪', labelKey: REVEAL_SCREEN.step1Label, subKey: REVEAL_SCREEN.step1Sub },
            { emoji: '🍽️', labelKey: REVEAL_SCREEN.step2Label, subKey: REVEAL_SCREEN.step2Sub },
            { emoji: '📖', labelKey: REVEAL_SCREEN.step3Label, subKey: REVEAL_SCREEN.step3Sub },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-[12px] text-[#4A4A4A]">
              <span className="text-base">{s.emoji}</span>
              <span className="flex-1"><strong>{t(s.labelKey, lang)}</strong> · <span className="italic text-[#7A7A7A]">{t(s.subKey, lang)}</span></span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[12px] text-center text-[#7A7A7A] italic">
        {t(REVEAL_SCREEN.authorLine, lang)}
      </p>
    </div>
  );
};

export default OnboardingFlow;
