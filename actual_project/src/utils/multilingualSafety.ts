// utils/multilingualSafety.ts
// R97-F (2026-05-28): centralized multilingual safety messaging.
// Previously duplicated in patientGuard.ts AND GuardBlockOverlay.tsx —
// drift risk for clinical safety language. Single source of truth here.
// R97-G (2026-05-28): phone number now sourced from CLINIC_CONFIG
// (data/clinicConfig.ts) instead of hardcoded literals. Changing the phone
// in CLINIC_CONFIG.phoneNumbers[0] updates ALL safety prefixes automatically.

import { CLINIC_CONFIG } from '../data/clinicConfig';

export type SupportedLang = 'en' | 'hi' | 'kn' | 'te';

/**
 * Reads the patient's chosen language from localStorage.
 * Falls back to English if unset, invalid, or localStorage throws (SSR / private mode).
 */
export function readPatientLanguage(): SupportedLang {
  try {
    if (typeof window === 'undefined') return 'en';
    const lang = localStorage.getItem('zoro_language');
    if (lang === 'hi' || lang === 'kn' || lang === 'te') return lang;
  } catch {
    // localStorage may throw in private mode / SSR — fall through to English
  }
  return 'en';
}

/**
 * Builds the multilingual safety prefix dictionary for a given clinic phone.
 * Exposed as a factory to allow tests + future deployments to inject custom phone.
 */
export function buildSafetyPrefix(phone: string): Record<SupportedLang, string> {
  return {
    en: '',
    hi: `⚠️ रुकें — यह protocol अभी आपके लिए safe नहीं है। नीचे का English text अपने doctor या family को दिखाएं। तुरंत clinic को call करें: ${phone}.\n\n`,
    kn: `⚠️ ನಿಲ್ಲಿಸಿ — ಈ protocol ಈಗ ನಿಮಗೆ safe ಅಲ್ಲ. ಕೆಳಗಿನ English text ಅನ್ನು ನಿಮ್ಮ doctor / family ಗೆ ತೋರಿಸಿ. ತಕ್ಷಣ clinic ಗೆ call ಮಾಡಿ: ${phone}.\n\n`,
    te: `⚠️ ఆగండి — ఈ protocol ఇప్పుడు మీకు safe కాదు. క్రింది English text ను మీ doctor / family కి చూపించండి. వెంటనే clinic కి call చేయండి: ${phone}.\n\n`,
  };
}

/** SAFETY_PREFIX with the production clinic phone (single source of truth). */
export const SAFETY_PREFIX: Record<SupportedLang, string> = buildSafetyPrefix(
  CLINIC_CONFIG.phoneNumbers[0]
);

/**
 * Wraps an archetype body with the multilingual safety prefix.
 * @param body   The English archetype body text.
 * @param lang   Optional — when provided, skips readPatientLanguage()
 *               (avoids redundant localStorage reads in tight loops).
 *               R97-H: language-injection perf optimization — callers that
 *               already read the patient language once can pass it directly.
 */
export function withMultilingualSafetyPrefix(body: string, lang?: SupportedLang): string {
  const resolved = lang ?? readPatientLanguage();
  return SAFETY_PREFIX[resolved] + body;
}
