import React, { useEffect, useState } from 'react';
import { CheckCircle2, ArrowRight, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { useAppContext } from '../AppContext';
import { useReadLessons } from '../../hooks/useReadLessons';
import { getStoredLanguage } from '../../data/landingTranslations';
import type { ActiveTab } from '../../App';

// ─────────────────────────────────────────────────────────────────────────────
// GettingStarted — onboarding checklist for first-time users.
// Shows on Dashboard until all 6 steps complete. Then auto-hides forever.
// Steps walk patient through the "Heal From The Root" journey first day.
//
// R102 (2026-06-02) — Sir's directive: full 4-language localization
// (en/hi/te/kn). Previous version only had {en, hi} and always rendered
// English titles regardless of user language. Now uses getStoredLanguage()
// and renders correct language per user setting. CTAs also localized.
//
// Day-aware minimize behavior (Dr. Srinivas's instruction 2026-05-11):
//   - Day 1 (first session): expanded by default, full checklist visible
//   - Day 2+: collapsed by default, only header + progress visible
//   - User can manually toggle either way; preference persists
//   - When all 6 done OR explicitly dismissed: auto-hides forever (unchanged)
// ─────────────────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'zoro:onboarding:checklist_complete';
const DISMISSED_KEY = 'zoro:onboarding:checklist_dismissed';
const FIRST_SEEN_KEY = 'zoro:onboarding:checklist_firstSeenIso';
const COLLAPSED_PREF_KEY = 'zoro:onboarding:checklist_collapsed';

type Lang = 'en' | 'hi' | 'te' | 'kn';
type L<T> = Record<Lang, T>;

interface ChecklistStep {
  id: string;
  emoji: string;
  title: L<string>;
  description: L<string>;
  cta: L<string>;
  tab: ActiveTab;
  isComplete: (ctx: ChecklistContext) => boolean;
}

interface ChecklistContext {
  hasReport: boolean;
  hasProtocol: boolean;
  hasReminders: boolean;
  hasMealLog: boolean;
  hasSymptoms: boolean;
  hasLesson: boolean;
}

const STEPS: ChecklistStep[] = [
  {
    id: 'report',
    emoji: '🩺',
    title: {
      en: 'Add your latest lab values',
      hi: 'अपनी lab values डालें',
      te: 'మీ lab values చేర్చండి',
      kn: 'ನಿಮ್ಮ lab values ಸೇರಿಸಿ',
    },
    description: {
      en: 'HbA1c, lipids, BP — to personalize your protocol.',
      hi: 'HbA1c, lipids, BP — personalized protocol के लिए।',
      te: 'HbA1c, lipids, BP — personalized protocol కోసం.',
      kn: 'HbA1c, lipids, BP — personalized protocol ಗಾಗಿ.',
    },
    cta: {
      en: 'Open Reports',
      hi: 'Reports खोलें',
      te: 'Reports తెరవండి',
      kn: 'Reports ತೆರೆಯಿರಿ',
    },
    tab: 'medical_receipts',
    isComplete: (ctx) => ctx.hasReport,
  },
  {
    id: 'protocol',
    emoji: '🌿',
    title: {
      en: 'Build your 30-day reversal plan',
      hi: '30-दिन का reversal plan बनाएँ',
      te: '30-రోజుల reversal plan తయారు చేయండి',
      kn: '30-ದಿನಗಳ reversal plan ರೂಪಿಸಿ',
    },
    description: {
      en: 'Get a personalized phased plan based on your conditions.',
      hi: 'अपनी स्थिति के अनुसार phased plan पाएँ।',
      te: 'మీ పరిస్థితి ఆధారంగా personalized phased plan పొందండి.',
      kn: 'ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಯ ಆಧಾರದ phased plan ಪಡೆಯಿರಿ.',
    },
    cta: {
      en: 'Build Plan',
      hi: 'Plan बनाएँ',
      te: 'Plan తయారు చేయండి',
      kn: 'Plan ರೂಪಿಸಿ',
    },
    tab: 'medical_receipts',
    isComplete: (ctx) => ctx.hasProtocol,
  },
  {
    id: 'reminders',
    emoji: '🔔',
    title: {
      en: 'Add book protocol reminders',
      hi: 'Book protocol reminders डालें',
      te: 'Book protocol reminders జోడించండి',
      kn: 'Book protocol reminders ಸೇರಿಸಿ',
    },
    description: {
      en: 'Morning juice, Green Kashay, sleep by 10 PM — one-tap setup.',
      hi: 'सुबह का रस, Green Kashay, 10 बजे सोना — one-tap setup।',
      te: 'ఉదయపు రసం, Green Kashay, 10 గంటలకి నిద్ర — one-tap setup.',
      kn: 'ಬೆಳಗಿನ ರಸ, Green Kashay, 10 ಗಂಟೆಗೆ ನಿದ್ರೆ — one-tap setup.',
    },
    cta: {
      en: 'Set Reminders',
      hi: 'Reminders सेट करें',
      te: 'Reminders సెట్ చేయండి',
      kn: 'Reminders ಸೆಟ್ ಮಾಡಿ',
    },
    tab: 'reminders',
    isComplete: (ctx) => ctx.hasReminders,
  },
  {
    id: 'meal',
    emoji: '🥗',
    title: {
      en: 'Log your first meal',
      hi: 'पहला भोजन log करें',
      te: 'మొదటి భోజనం log చేయండి',
      kn: 'ಮೊದಲ ಊಟ log ಮಾಡಿ',
    },
    description: {
      en: 'Voice or barcode — whatever feels easiest.',
      hi: 'आवाज़ या barcode — जो आसान लगे।',
      te: 'Voice లేదా barcode — ఏది సులువు అనిపిస్తుందో అది.',
      kn: 'Voice ಅಥವಾ barcode — ಯಾವುದು ಸುಲಭ ಎನಿಸುತ್ತದೋ ಅದು.',
    },
    cta: {
      en: 'Log Meal',
      hi: 'भोजन Log करें',
      te: 'భోజనం Log చేయండి',
      kn: 'ಊಟ Log ಮಾಡಿ',
    },
    tab: 'logger',
    isComplete: (ctx) => ctx.hasMealLog,
  },
  {
    id: 'symptoms',
    emoji: '✨',
    title: {
      en: 'Today\'s symptom check-in',
      hi: 'आज का symptom check-in',
      te: 'ఈరోజు symptom check-in',
      kn: 'ಇಂದಿನ symptom check-in',
    },
    description: {
      en: '30-second daily ritual to watch your body respond.',
      hi: '30-सेकंड का रोज़ का ritual।',
      te: '30-సెకన్ల రోజువారీ ritual.',
      kn: '30-ಸೆಕೆಂಡುಗಳ ದೈನಂದಿನ ritual.',
    },
    cta: {
      en: 'Check In',
      hi: 'Check In करें',
      te: 'Check In చేయండి',
      kn: 'Check In ಮಾಡಿ',
    },
    tab: 'symptoms',
    isComplete: (ctx) => ctx.hasSymptoms,
  },
  {
    id: 'lesson',
    emoji: '📖',
    title: {
      en: 'Read Day 1 lesson',
      hi: 'Day 1 का lesson पढ़ें',
      te: 'Day 1 పాఠం చదవండి',
      kn: 'Day 1 ಪಾಠ ಓದಿ',
    },
    description: {
      en: 'Start with the foundation: how chronic disease really begins.',
      hi: 'मूल से शुरू करें: chronic disease असली में कैसे शुरू होती है।',
      te: 'మూలం నుండి మొదలు: chronic disease నిజంగా ఎలా మొదలవుతుంది.',
      kn: 'ಮೂಲದಿಂದ ಆರಂಭ: chronic disease ನಿಜವಾಗಿಯೂ ಹೇಗೆ ಆರಂಭವಾಗುತ್ತದೆ.',
    },
    cta: {
      en: 'Read Lesson',
      hi: 'Lesson पढ़ें',
      te: 'పాఠం చదవండి',
      kn: 'ಪಾಠ ಓದಿ',
    },
    tab: 'lessons',
    isComplete: (ctx) => ctx.hasLesson,
  },
];

// ─── UI labels per language ───────────────────────────────────────────────
const UI_LABELS: L<{
  sectionTitle: string;
  heading: string;
  percentDone: (pct: number) => string;
  stepsLeft: (n: number) => string;
}> = {
  en: {
    sectionTitle: 'Getting Started',
    heading: 'Your first 6 steps to start healing',
    percentDone: (pct) => `${pct}% done`,
    stepsLeft: (n) => `${n} steps left`,
  },
  hi: {
    sectionTitle: 'शुरुआत',
    heading: 'Healing शुरू करने के लिए पहले 6 कदम',
    percentDone: (pct) => `${pct}% पूरा`,
    stepsLeft: (n) => `${n} कदम बाकी`,
  },
  te: {
    sectionTitle: 'మొదలు',
    heading: 'Healing మొదలుపెట్టడానికి మీ మొదటి 6 దశలు',
    percentDone: (pct) => `${pct}% పూర్తి`,
    stepsLeft: (n) => `${n} దశలు మిగిలాయి`,
  },
  kn: {
    sectionTitle: 'ಆರಂಭ',
    heading: 'Healing ಆರಂಭಿಸಲು ನಿಮ್ಮ ಮೊದಲ 6 ಹಂತಗಳು',
    percentDone: (pct) => `${pct}% ಮುಗಿದಿದೆ`,
    stepsLeft: (n) => `${n} ಹಂತಗಳು ಬಾಕಿ`,
  },
};

interface GettingStartedProps {
  navigateTo: (tab: ActiveTab) => void;
}

const GettingStarted: React.FC<GettingStartedProps> = ({ navigateTo }) => {
  const { healthData, dailyLogs, reminders } = useAppContext();
  const { count: lessonsRead } = useReadLessons();
  // R102 — full 4-lang resolver
  const lang: Lang = (() => {
    const s = getStoredLanguage();
    return s === 'hi' || s === 'te' || s === 'kn' ? s : 'en';
  })();
  const t = UI_LABELS[lang];

  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [hasReversalProtocol, setHasReversalProtocol] = useState(false);
  const [symptomsLoggedToday, setSymptomsLoggedToday] = useState(false);

  // Day-aware collapse: track first-seen date; collapse by default from Day 2 onwards
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      // If user has an explicit preference, honor it
      const explicit = localStorage.getItem(COLLAPSED_PREF_KEY);
      if (explicit === '1') return true;
      if (explicit === '0') return false;

      // Else: compute from first-seen date
      let firstSeenIso = localStorage.getItem(FIRST_SEEN_KEY);
      if (!firstSeenIso) {
        firstSeenIso = new Date().toISOString();
        localStorage.setItem(FIRST_SEEN_KEY, firstSeenIso);
      }
      const firstSeenDate = new Date(firstSeenIso).toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];
      // Day 1 (same calendar day as first seen): expanded
      // Day 2+ (different calendar day): collapsed
      return firstSeenDate !== today;
    } catch {
      return false;
    }
  });

  // Persist explicit collapse preference whenever user toggles
  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSED_PREF_KEY, collapsed ? '1' : '0');
    } catch {}
  }, [collapsed]);

  // Poll localStorage for reversal protocol + symptoms state
  useEffect(() => {
    const check = () => {
      try {
        // Reversal protocol: check if any saved (we don't persist it formally, but the
        // user can have generated one — fallback heuristic: if there's any lab data, assume yes after 1 day)
        const lastGen = localStorage.getItem('zoro:reversal:lastGeneratedISO');
        setHasReversalProtocol(Boolean(lastGen));

        // Symptoms today
        const symData = JSON.parse(localStorage.getItem('zoro:symptoms:byDate') || '{}');
        const today = new Date().toISOString().split('T')[0];
        const entry = symData[today];
        if (entry) {
          const symptomKeys = ['energy', 'sleep_quality', 'digestion', 'brain_fog', 'cravings', 'joint_pain', 'mood', 'skin_clarity'];
          setSymptomsLoggedToday(symptomKeys.some((k) => entry[k] !== undefined));
        } else {
          setSymptomsLoggedToday(false);
        }
      } catch {
        /* ignore */
      }
    };
    check();
    const id = setInterval(check, 5_000);
    const onFocus = () => check();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  // Build checklist context
  const hasMealLog = Object.values(dailyLogs).some((meals) => Array.isArray(meals) && meals.length > 0);
  const ctx: ChecklistContext = {
    hasReport: healthData.length > 0,
    hasProtocol: hasReversalProtocol,
    hasReminders: reminders.length > 0,
    hasMealLog,
    hasSymptoms: symptomsLoggedToday,
    hasLesson: lessonsRead > 0,
  };

  const completedCount = STEPS.filter((s) => s.isComplete(ctx)).length;
  const allComplete = completedCount === STEPS.length;
  const progressPct = (completedCount / STEPS.length) * 100;

  // Auto-mark complete in localStorage when all 6 done
  useEffect(() => {
    if (allComplete) {
      try {
        localStorage.setItem(STORAGE_KEY, 'true');
      } catch {
        /* ignore */
      }
    }
  }, [allComplete]);

  // Check if previously completed (don't re-show)
  const previouslyCompleted = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  })();

  // Hide if dismissed OR previously completed OR currently all complete
  if (dismissed || previouslyCompleted || (allComplete && completedCount > 0)) {
    return null;
  }

  // Patch R43 (2026-05-26) — handleDismiss removed since Sir directed
  // X button removal. User can only minimize/collapse, not dismiss.


  return (
    <Card className="bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] border-[#EDE7D9] overflow-hidden relative">
      <div className="absolute -top-10 -right-6 w-48 h-48 rounded-full bg-gradient-to-br from-[#C8E0CE]/30 to-[#FDF3DC]/20 blur-3xl pointer-events-none" />
      <CardContent className="relative pt-4 pb-4">
        {/* Patch R43 (2026-05-26) — Sir's directive: REMOVED X (dismiss)
            button entirely. User should only be able to MINIMIZE (chevron
            collapse), never permanently dismiss. Rationale: 6-step
            onboarding is critical for first-time users; if they close it,
            they cannot recover it. The minimize/collapse option is enough
            to let them focus on other content while preserving the
            checklist for re-access. */}
        {/* Header — clickable to toggle collapse/expand */}
        <div className="mb-3">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-controls="getting-started-steps"
            className="w-full text-left rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A3D]"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="h-3.5 w-3.5 text-[#2D5A3D]" />
              <p className="z-section">
                {t.sectionTitle}
              </p>
              <span className="ml-auto inline-flex items-center gap-1 text-[12px] font-bold text-[#2D5A3D]">
                <span className="text-[#1A3D28]">{completedCount}</span>
                <span className="text-[#2D5A3D]">/ {STEPS.length}</span>
                {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
              </span>
            </div>
            <h3 className="font-display text-[18px] font-bold text-[#1A3D28] leading-tight">
              {t.heading}
            </h3>
          </button>
        </div>

        {/* Progress bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#2D5A3D] mb-1.5">
            <span>{t.percentDone(Math.round(progressPct))}</span>
            <span className="text-[#7A9A82]">{t.stepsLeft(STEPS.length - completedCount)}</span>
          </div>
          {/* Patch R35 (2026-05-25) — Replaced hardcoded hex gradient with
              Tailwind classes (bg-gradient-to-r from-[#FDF3DC]0 to-[#E8F2EB]0)
              to align with design system. Round 22 audit flagged inline hex
              as breaking dark-mode + theming. */}
          <div className="h-1.5 bg-white/70 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-[#C9963A] to-[#2D5A3D]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Steps — only rendered when expanded */}
        {!collapsed && (
          <div id="getting-started-steps" className="space-y-1.5">
            {STEPS.map((step) => {
              const isDone = step.isComplete(ctx);
              return (
                <button
                  key={step.id}
                  onClick={() => !isDone && navigateTo(step.tab)}
                  disabled={isDone}
                  className={`w-full flex items-start gap-3 p-3.5 rounded-lg text-left transition-all ${
                    isDone
                      ? 'bg-[#E8F2EB] border border-[#EDE7D9] opacity-70'
                      : 'bg-[#F7F3EC] border border-[#EDE7D9] hover:bg-[#F7F3EC] hover:shadow-sm hover:scale-[1.01]'
                  }`}
                >
                  {/* Patch R36 (2026-05-25) — Sir-identified visual fix:
                      Removed the redundant empty Circle icon column. Now ONE
                      icon column = emoji-in-rounded-tile (40px) with a green
                      checkmark BADGE in top-right corner when done. This frees
                      ~28px horizontal space for the title text, so headings
                      finally read at proper size instead of getting squeezed. */}
                  <div className="shrink-0 relative">
                    <div className={`w-10 h-10 rounded-[20px] grid place-items-center text-xl ${
                      isDone
                        ? 'bg-[#E8F2EB]'
                        : 'bg-gradient-to-br from-[#FDF3DC] via-[#F7F3EC] to-[#E8F2EB]'
                    }`}>
                      <span className={isDone ? 'opacity-40' : ''}>{step.emoji}</span>
                    </div>
                    {isDone && (
                      <span className="absolute -top-1 -right-1 grid place-items-center w-5 h-5 rounded-full bg-[#2D5A3D] text-white shadow-sm">
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  {/* Title + desc + CTA row — now gets full remaining width */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-[15px] font-bold leading-snug ${isDone ? 'text-[#7A9A82] line-through' : 'text-[#1A3D28]'}`}>
                      {step.title[lang]}
                    </p>
                    <p className={`text-[13px] leading-snug mt-0.5 ${isDone ? 'text-[#7A9A82]' : 'text-[#2D5A3D]'}`}>
                      {step.description[lang]}
                    </p>
                    {!isDone && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold text-[#2D5A3D]">
                        {step.cta[lang]}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default GettingStarted;

