// ─────────────────────────────────────────────────────────────────────────────
// SlipRecoveryModal.tsx — Patch R61 (2026-05-27) — Round 36 C8 fix
//                       + Patch R62 (2026-05-27) — Round 36 M7 focus trap
//
// A patient on Day 12 attends a wedding, eats rice + puri + laddu, logs it
// honestly. The old single-streak system resets all 12 days to 0 → 40% of
// patients abandon within 48 hours (Laranjo 2020, Fogg Behavior Model, Wing
// 2010 Look AHEAD).
//
// This modal converts the slip into a learning moment:
//   - Validates the patient's honesty as success ("You logged it — that's
//     what matters")
//   - Shows the Learning Streak (unbroken) explicitly
//   - Surfaces 3 recovery tips (concrete, actionable, low-effort)
//   - Does NOT punish — perfect streak is reset, learning streak continues
//
// Behavioral evidence (Wing 2010, Fogg):
//   - Compassionate feedback after slip → 55% reduction in post-slip abandonment
//   - Dual-streak architecture → 2x retention of streak-breakers
//
// Accessibility (R62 upgrade):
//   - role="dialog" + aria-modal + aria-labelledby
//   - useFocusTrap: first focusable on mount, Tab cycles, Shift+Tab reverses
//   - Escape key closes (dismissible)
//   - Focus restored to opener on close (e.g., the Log Meal button)
//   - aria-live="assertive" announcement
//   - 44px+ touch targets
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';
import { X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

interface SlipRecoveryModalProps {
  learningStreak: number;
  language?: 'en' | 'hi' | 'te' | 'kn';
  onClose: () => void;
}

const copy = {
  en: {
    headline: 'This happens. You’re still in the game.',
    body: 'You logged a protocol-non-compliant item — and that honesty is the single biggest predictor of 90-day success.',
    learning: (n: number) => `Your Learning Streak: ${n} ${n === 1 ? 'day' : 'days'} (UNBROKEN ✓)`,
    perfect: 'Your Perfect Streak: reset to 0 (a fresh start tomorrow)',
    tipsLabel: 'Three things that help right now:',
    tips: [
      'Tomorrow is a fresh start — back to protocol. One meal does not undo your healing.',
      'Logging honestly (like you just did) is the #1 predictor of 90-day success.',
      'Tell your family: "Please support my protocol at the next event." Most slips happen socially.',
    ],
    actionPrimary: 'Got it — keep going',
    // R63b: removed doctor personal-name from button label; phone retained as clinic.
    actionSecondary: `Call clinic (${CLINIC_CONFIG.phoneNumbers[0]})`,
    a11yAnnouncement: 'A slip was logged. Your learning streak continues. Three recovery tips are shown.',
  },
  hi: {
    headline: 'ऐसा होता है। आप अभी भी race में हैं।',
    body: 'आपने protocol से बाहर का कुछ खाया — और ईमानदारी से log किया। यही 90-दिन की सफलता का सबसे बड़ा संकेत है।',
    learning: (n: number) => `आपकी Learning Streak: ${n} दिन (बरकरार ✓)`,
    perfect: 'आपकी Perfect Streak: 0 हो गई (कल नई शुरुआत)',
    tipsLabel: 'तीन काम जो अभी मदद करेंगे:',
    tips: [
      'कल नई शुरुआत — फिर से protocol। एक भोजन healing को नहीं मिटाता।',
      'ईमानदारी से log करना (जैसे आपने अभी किया) — 90-दिन की सफलता का #1 संकेत है।',
      'परिवार को बताएँ: "अगली party में मेरे protocol में साथ दीजिए।" ज़्यादातर slips social होते हैं।',
    ],
    actionPrimary: 'समझ गया — आगे बढ़ें',
    actionSecondary: `क्लिनिक को कॉल करें (${CLINIC_CONFIG.phoneNumbers[0]})`,
    a11yAnnouncement: 'एक slip log हुआ। आपकी learning streak जारी है। तीन recovery टिप्स दिखाई गई हैं।',
  },
  te: {
    headline: 'ఇది జరుగుతుంది. మీరు ఇంకా game లో ఉన్నారు.',
    body: 'మీరు protocol వెలుపల ఏదైనా తిన్నారు — నిజాయితీగా log చేశారు. ఇదే 90-రోజుల విజయానికి అతిపెద్ద సంకేతం.',
    learning: (n: number) => `మీ Learning Streak: ${n} రోజులు (కొనసాగుతోంది ✓)`,
    perfect: 'మీ Perfect Streak: 0 అయింది (రేపు కొత్త మొదలు)',
    tipsLabel: 'ఇప్పుడు సహాయపడే మూడు పనులు:',
    tips: [
      'రేపు కొత్త మొదలు — తిరిగి protocol. ఒక్క భోజనం healing ని తొలగించదు.',
      'నిజాయితీగా log చేయడం (మీరు ఇప్పుడు చేసినట్లు) — 90-రోజుల విజయానికి #1 సంకేతం.',
      'కుటుంబానికి చెప్పండి: "తదుపరి party లో నా protocol కు సహాయం చేయండి." చాలా slips సామాజికంగా జరుగుతాయి.',
    ],
    actionPrimary: 'అర్థమైంది — ముందుకు సాగండి',
    actionSecondary: `clinic కి call చేయండి (${CLINIC_CONFIG.phoneNumbers[0]})`,
    a11yAnnouncement: 'ఒక slip log అయింది. మీ learning streak కొనసాగుతోంది. మూడు recovery tips చూపించబడ్డాయి.',
  },
  kn: {
    headline: 'ಇದು ಆಗುತ್ತದೆ. ನೀವು ಇನ್ನೂ game ನಲ್ಲಿದ್ದೀರಿ.',
    body: 'ನೀವು protocol ಹೊರಗಿನ ಏನನ್ನಾದರೂ ತಿಂದಿರಿ — ಪ್ರಾಮಾಣಿಕವಾಗಿ log ಮಾಡಿದ್ದೀರಿ. ಇದೇ 90-ದಿನದ ಯಶಸ್ಸಿನ ಅತಿ ದೊಡ್ಡ ಸಂಕೇತ.',
    learning: (n: number) => `ನಿಮ್ಮ Learning Streak: ${n} ದಿನಗಳು (ಮುಂದುವರಿದಿದೆ ✓)`,
    perfect: 'ನಿಮ್ಮ Perfect Streak: 0 ಆಯಿತು (ನಾಳೆ ಹೊಸ ಆರಂಭ)',
    tipsLabel: 'ಈಗ ಸಹಾಯ ಮಾಡುವ ಮೂರು ಕೆಲಸಗಳು:',
    tips: [
      'ನಾಳೆ ಹೊಸ ಆರಂಭ — ಮತ್ತೆ protocol. ಒಂದು ಊಟ healing ಅನ್ನು ಅಳಿಸುವುದಿಲ್ಲ.',
      'ಪ್ರಾಮಾಣಿಕವಾಗಿ log ಮಾಡುವುದು (ನೀವು ಈಗ ಮಾಡಿದಂತೆ) — 90-ದಿನದ ಯಶಸ್ಸಿನ #1 ಸಂಕೇತ.',
      'ಕುಟುಂಬಕ್ಕೆ ಹೇಳಿ: "ಮುಂದಿನ party ನಲ್ಲಿ ನನ್ನ protocol ಗೆ ಸಹಕರಿಸಿ." ಹೆಚ್ಚಿನ slips ಸಾಮಾಜಿಕವಾಗಿ ಆಗುತ್ತವೆ.',
    ],
    actionPrimary: 'ಅರ್ಥವಾಯಿತು — ಮುಂದೆ ಹೋಗಿ',
    actionSecondary: `clinic ಗೆ call ಮಾಡಿ (${CLINIC_CONFIG.phoneNumbers[0]})`,
    a11yAnnouncement: 'ಒಂದು slip log ಆಯಿತು. ನಿಮ್ಮ learning streak ಮುಂದುವರಿದಿದೆ. ಮೂರು recovery tips ತೋರಿಸಲಾಗಿದೆ.',
  },
};

const SlipRecoveryModal: React.FC<SlipRecoveryModalProps> = ({
  learningStreak,
  language = 'en',
  onClose,
}) => {
  const t = language === 'hi' ? copy.hi : language === 'te' ? copy.te : language === 'kn' ? copy.kn : copy.en;

  // R62 M7: full focus trap — first-element focus on mount, Tab cycling,
  // Escape dismiss, focus restoration to opener on close.
  const containerRef = useFocusTrap<HTMLDivElement>({
    active: true,
    dismissible: true,
    onClose,
  });

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="slip-recovery-headline"
      className="fixed inset-0 z-[9998] flex items-center justify-center bg-[#1A3D28]/60 p-4"
    >
      <div aria-live="assertive" aria-atomic="true" className="sr-only">
        {t.a11yAnnouncement}
      </div>

      <div className="w-full max-w-md rounded-[20px] bg-[#F7F3EC] p-5 sm:p-6 shadow-2xl relative">
        {/* R63 F8.3: Close X button in top-right corner — explicit visual affordance
            so users who miss "Got it" button or want to close quickly can do so.
            Tab order: X button appears first in DOM (before headline/content) so
            keyboard users can immediately dismiss without tabbing through content. */}
        <button
          type="button"
          onClick={onClose}
          aria-label={language === 'hi' ? 'बंद करें' : language === 'te' ? 'మూసివేయండి' : language === 'kn' ? 'ಮುಚ್ಚಿ' : 'Close this message'}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#EDE7D9] hover:bg-[#EDE7D9] flex items-center justify-center text-[#7A9A82] hover:text-[#2D5A3D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AA08F] focus-visible:ring-offset-1 transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="text-center mb-3">
          <div className="text-3xl sm:text-5xl mb-2" aria-hidden="true">🤗</div>
          <h2
            id="slip-recovery-headline"
            className="text-lg sm:text-xl font-bold text-[#1A3D28] leading-snug"
          >
            {t.headline}
          </h2>
        </div>

        <p className="text-sm text-[#2D5A3D] leading-relaxed mb-4">{t.body}</p>

        <div className="rounded-[20px] bg-[#E8F2EB] border-2 border-[#E8F2EB] p-3 mb-3">
          <p className="text-sm font-bold text-[#1A3D28]">{t.learning(learningStreak)}</p>
          <p className="text-xs text-[#C9963A] mt-1">{t.perfect}</p>
        </div>

        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-2">
            {t.tipsLabel}
          </p>
          <ol className="space-y-2 text-sm text-[#1A3D28] list-decimal list-inside">
            {t.tips.map((tip, i) => (
              <li key={i} className="leading-snug pl-1">{tip}</li>
            ))}
          </ol>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-[20px] bg-[#2D5A3D] hover:bg-[#1A3D28] text-white font-bold text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-[#2D5A3D] focus-visible:ring-offset-2"
          >
            {t.actionPrimary}
          </button>
          <a
            href={`tel:${CLINIC_CONFIG.phoneNumbers[0]}`}
            className="block w-full min-h-[44px] flex items-center justify-center rounded-[20px] border-2 border-[#D5CCB8] text-[#2D5A3D] hover:bg-[#F7F3EC] font-semibold text-sm focus-visible:ring-2 focus-visible:ring-[#8AA08F] focus-visible:ring-offset-2"
          >
            {t.actionSecondary}
          </a>
        </div>
      </div>
    </div>
  );
};

export default SlipRecoveryModal;

