// ─────────────────────────────────────────────────────────────────────────────
// protocolPhase.ts — Shared protocol phase computation.
//
// SINGLE SOURCE OF TRUTH for phase logic used by JourneyHero, WeeklyChart,
// and any other component that needs to know the patient's current phase.
//
// Phase ranges (Heal From The Root 90-day protocol):
//   Phase 1 — Clean:  Days  1–30
//   Phase 2 — Heal:   Days 31–75
//   Phase 3 — Maintain: Days 76–90
//   Extended (Beyond 90): Days 91–365
// ─────────────────────────────────────────────────────────────────────────────

// R104+ (2026-06-02) — Rule 12 retrofit: Phase localization upgraded from
// {en, hi} → all 4 langs (en, hi, te, kn) per Sir's directive. Per Rule 13,
// "Phase" is treated as a clinical concept-word; native langs use natural
// equivalents (दशा/దశ/ಹಂತ) and "Clean/Heal/Maintain" kept English where
// concept literal-translation distorts (per Rule 13 Tier 1).
type Lang = 'en' | 'hi' | 'te' | 'kn';

export interface Phase {
  id: 'clean' | 'heal' | 'maintain' | 'extended';
  range: [number, number];
  name: Record<Lang, string>;
  color: string;
  bgGradient: string;
  motivation: Record<Lang, string>;
}

export const PHASES: Phase[] = [
  {
    id: 'clean',
    range: [1, 30],
    name: {
      en: 'Phase 1 — Clean',
      hi: 'Phase 1 — Clean',
      te: 'Phase 1 — Clean',
      kn: 'Phase 1 — Clean',
    },
    color: '#C9963A',
    bgGradient: 'from-[#FDF3DC] via-[#F7F3EC] to-[#FDF3DC]',
    motivation: {
      en: 'Gut healing. Toxins clearing. Energy may dip — keep going.',
      hi: 'आँत ठीक हो रही। Toxins निकल रहे। ऊर्जा गिर सकती है — डटे रहें।',
      te: 'Gut healing. Toxins బయటకు వెళ్తున్నాయి. శక్తి తగ్గవచ్చు — కొనసాగండి.',
      kn: 'Gut healing. Toxins ಹೊರಬರುತ್ತಿವೆ. ಶಕ್ತಿ ಕಡಿಮೆಯಾಗಬಹುದು — ಮುಂದುವರಿಯಿರಿ.',
    },
  },
  {
    id: 'heal',
    range: [31, 75],
    name: {
      en: 'Phase 2 — Heal',
      hi: 'Phase 2 — Heal',
      te: 'Phase 2 — Heal',
      kn: 'Phase 2 — Heal',
    },
    color: '#3D7A52',
    bgGradient: 'from-[#E8F2EB] via-[#F7F3EC] to-[#E8F2EB]',
    motivation: {
      en: 'Insulin sensitivity returning. Fat-burning is your default fuel.',
      hi: 'Insulin sensitivity वापस आ रही। Fat-burning आपका default fuel है।',
      te: 'Insulin sensitivity తిరిగి వస్తోంది. Fat-burning మీ default fuel.',
      kn: 'Insulin sensitivity ಮರಳಿ ಬರುತ್ತಿದೆ. Fat-burning ನಿಮ್ಮ default fuel.',
    },
  },
  {
    id: 'maintain',
    range: [76, 90],
    name: {
      en: 'Phase 3 — Maintain',
      hi: 'Phase 3 — Maintain',
      te: 'Phase 3 — Maintain',
      kn: 'Phase 3 — Maintain',
    },
    color: '#2D5A3D',
    bgGradient: 'from-[#E8F2EB] via-[#FDF3DC] to-[#E8F2EB]',
    motivation: {
      en: 'Stabilize gains. Work with your physician on medication tapering.',
      hi: 'लाभ स्थिर करें। अपने physician के साथ medication tapering पर काम करें।',
      te: 'లాభాలను స్థిరపరచండి. Medication tapering గురించి మీ physician తో పనిచేయండి.',
      kn: 'ಲಾಭಗಳನ್ನು ಸ್ಥಿರಪಡಿಸಿ. Medication tapering ಬಗ್ಗೆ ನಿಮ್ಮ physician ಜೊತೆ ಕೆಲಸ ಮಾಡಿ.',
    },
  },
  {
    id: 'extended',
    range: [91, 365],
    name: {
      en: 'Beyond 90 Days',
      hi: '90 दिन के बाद',
      te: '90 రోజుల తరువాత',
      kn: '90 ದಿನಗಳ ನಂತರ',
    },
    color: '#7A7A7A',
    bgGradient: 'from-[#F7F3EC] via-[#EDE7D9] to-[#F7F3EC]',
    motivation: {
      en: 'Lifelong maintenance. Consider another 90-day cycle for deeper reversal.',
      hi: 'जीवन-भर maintenance. गहरी reversal के लिए अगला 90-दिन cycle विचार करें।',
      te: 'జీవితకాల maintenance. మరింత లోతైన reversal కోసం మరో 90-day cycle పరిగణించండి.',
      kn: 'ಜೀವನಪರ್ಯಂತ maintenance. ಆಳವಾದ reversal ಗಾಗಿ ಮತ್ತೊಂದು 90-day cycle ಪರಿಗಣಿಸಿ.',
    },
  },
];

/**
 * Compute the current day in the protocol (1-based).
 * Returns 1 if no start date is provided or the date is invalid.
 */
export function dayInProtocol(startISO?: string): number {
  if (!startISO) {
    return 1;
  }
  const start = new Date(startISO);
  if (isNaN(start.getTime())) return 1;
  const today = new Date();
  const ms = today.getTime() - start.getTime();
  const days = Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, days);
}

/**
 * Return the phase matching the given day.
 * Days beyond the last defined range fall through to the last phase (extended).
 */
export function phaseForDay(day: number): Phase {
  return PHASES.find((p) => day >= p.range[0] && day <= p.range[1]) || PHASES[PHASES.length - 1];
}

/**
 * Convenience: get the 0-based index of the current phase among the first 3 phases.
 *   -1 = extended (beyond day 90)
 *    0 = clean
 *    1 = heal
 *    2 = maintain
 */
export function phaseIndex(day: number): number {
  const phase = phaseForDay(day);
  if (phase.id === 'extended') return -1;
  return PHASES.findIndex((p) => p.id === phase.id);
}

/**
 * Convenience: compute phase display label for the stat card.
 * Returns "2 / 3" for heal, "Beyond 90" for extended, etc.
 */
export function phaseStatLabel(day: number): string {
  const idx = phaseIndex(day);
  if (idx === -1) return 'Beyond 90';
  return `${idx + 1} / 3`;
}
