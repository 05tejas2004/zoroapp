// ─────────────────────────────────────────────────────────────────────────────
// CaringModeDietHold.tsx — R99-δ (2026-05-30)
//
// Compact, warm placeholder shown IN PLACE OF an auto-generated diet surface
// (today's diet, 7-day chart, grocery list, saved plans, plate builder) while a
// pregnant / breastfeeding patient is held in "Caring Mode" on an uncleared device.
//
// WHY THIS EXISTS — Operating Rule 5 (patient safety is sacred):
// Dismissing the full Caring note returned the patient to the dashboard, from where
// the plan-derived tabs were still reachable — she could still open a full auto diet.
// Sir's locked decision is "log meals, no auto-targets" until Dr. Srinivas clears the
// device in person via the clinician PIN. So we HIDE the plan-derived surfaces (this
// card stands in their place) while KEEPING manual food logging, lessons and
// contact-doctor fully open.
//
// TRANSLATION SAFETY (Sir's "maximum native, single source" rule):
// This card owns NO clinical copy of its own. The headline + supportive lines are
// reused verbatim from the already-localised GuardResult (guard.title /
// guard.nextSteps), which patientGuard.ts emits in the patient's chosen language.
// One source of truth → no drift, no new translation surface to audit. The only
// string this file owns is a pure navigation label ("Back to Home").
//
// TONE: warm rose/amber, Sparkles icon — deliberately NOT red and NOT an error.
// This is care, not a block.
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';
import { Sparkles, ArrowLeft } from 'lucide-react';
import type { GuardResult } from '../utils/patientGuard';
import { readPatientLanguage } from '../utils/multilingualSafety';

// The ONLY string this component owns — a navigation label, so it is fully localised.
const HOME_LABEL: Record<string, string> = {
  en: 'Back to Home',
  hi: 'होम पर वापस जाएँ',
  te: 'హోమ్‌కు తిరిగి వెళ్లండి',
  kn: 'ಹೋಮ್‌ಗೆ ಹಿಂದಿರುಗಿ',
};

interface CaringModeDietHoldProps {
  /** The CARING_MODE GuardResult (already localised). Supplies title + supportive lines. */
  guard: GuardResult;
  /** Return the patient to the home dashboard (where logging + lessons stay open). */
  onHome: () => void;
}

const CaringModeDietHold: React.FC<CaringModeDietHoldProps> = ({ guard, onHome }) => {
  const lang = readPatientLanguage();
  const homeLabel = HOME_LABEL[lang] ?? HOME_LABEL.en;
  // nextSteps already carry the warm, supportive guidance in the patient's language.
  // Cap at 4 lines so this stays a compact placeholder — the FULL note (body + reasons)
  // lives in GuardBlockOverlay, which the patient already saw before she got here.
  const lines = (guard.nextSteps ?? []).filter(Boolean).slice(0, 4);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[20px] border border-red-100 bg-gradient-to-b from-red-50 to-[#FDF3DC] p-7 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/80 shadow-inner">
          <Sparkles className="h-7 w-7 text-red-400" aria-hidden="true" />
        </div>

        <h2 className="text-lg font-semibold text-red-900">{guard.title}</h2>

        {lines.length > 0 && (
          <ul className="mt-4 space-y-2 text-left">
            {lines.map((line, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm leading-relaxed text-red-800/90"
              >
                <span
                  className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-300"
                  aria-hidden="true"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onHome}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-red-500 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {homeLabel}
        </button>
      </div>
    </div>
  );
};

export default CaringModeDietHold;
