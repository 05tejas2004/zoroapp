// ─────────────────────────────────────────────────────────────────────────────
// ShareProfileButton.tsx — Patch R62 (2026-05-27) — Round 36 H9 fix
//
// Caregiver / family share pathway for Indian context.
//
// CONTEXT: ~60% of Indian T2D patients are managed by family members — the
// spouse cooks the meals, the adult child takes them to appointments, the
// daughter-in-law checks their blood sugar. Without a share pathway, the
// patient is on their own to communicate the protocol to their family. Result:
// confused family, sabotaged meals at events, low adherence.
//
// BEHAVIOR:
//   1. Click → assemble plain-text summary (today's meals + Dr. Srinivas contact)
//   2. Try Web Share API (navigator.share) — opens native share sheet
//      (WhatsApp, SMS, Email, Telegram, etc.)
//   3. Fallback for browsers without Web Share API: WhatsApp wa.me intent
//      OR clipboard copy + toast
//
// PRIVACY:
//   • Only shares MEAL PLAN summary (food names, timings) — never lab values,
//     never HbA1c, never weight, never medications
//   • Patient name is OPTIONAL (asked once, cached)
//   • Dr. Srinivas contact included so family can call directly
//   • Zero analytics, zero tracking — Light v1 mandate
//
// LOCKED RULES:
//   • Brand string preserved
//   • Single-axis rule in copy ("Plan: more ghee + zero rice")
//   • No keto/paleo/mediterranean framing
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useCallback } from 'react';
import { Share2, Check, MessageCircle, Copy } from 'lucide-react';
import { CLINIC_CONFIG } from '../data/clinicConfig';
import type { DietPlan, DailyPlan, Meal } from '../types';

export interface ShareProfileButtonProps {
  /** Today's diet plan to share (only meal NAMES + timings — never labs) */
  dailyPlan?: DailyPlan;
  /** Patient first name (optional — used for "Ramesh's plan today" headline) */
  patientName?: string;
  /** Display language for share message */
  language?: 'en' | 'hi' | 'te' | 'kn';
  /** Optional className */
  className?: string;
  /** Compact variant — icon only */
  compact?: boolean;
}

const COPY = {
  en: {
    button: 'Share with family',
    buttonCompact: 'Share',
    copied: 'Copied — paste in WhatsApp',
    title: '{name}\'s Heal From The Root plan today',
    breakfast: 'Breakfast',
    liquids: 'Liquids (9 AM – 1 PM)',
    lunch: 'Lunch',
    snacks: 'Snacks',
    dinner: 'Dinner',
    nightTonic: 'Night tonic (9 PM)',
    // R63b: removed doctor personal-name from share line. Generic clinician
    // attribution + functional phone number. Family contacts the clinic, not the doctor by name.
    doctorLine: 'Plan from your clinician · Clinic: {phone}',
    familyAsk: 'Please support {pronoun} at meal times — no rice / chapati / sugar today.',
    fallbackWhatsApp: 'Open WhatsApp',
    aria: 'Share today\'s plan with family via WhatsApp or other apps',
  },
  hi: {
    button: 'परिवार के साथ शेयर करें',
    buttonCompact: 'शेयर',
    copied: 'कॉपी हो गया — WhatsApp में पेस्ट करें',
    title: '{name} जी का आज का Heal From The Root प्लान',
    breakfast: 'नाश्ता',
    liquids: 'तरल पदार्थ (9 AM – 1 PM)',
    lunch: 'दोपहर का खाना',
    snacks: 'स्नैक्स',
    dinner: 'रात का खाना',
    nightTonic: 'रात का टॉनिक (9 PM)',
    doctorLine: 'आपके क्लिनिशियन का प्लान · क्लिनिक: {phone}',
    familyAsk: 'खाने के समय {pronoun} का साथ दें — आज चावल / रोटी / चीनी नहीं।',
    fallbackWhatsApp: 'WhatsApp खोलें',
    aria: 'आज का प्लान परिवार के साथ शेयर करें',
  },
  te: {
    button: 'కుటుంబంతో పంచుకోండి',
    buttonCompact: 'పంచుకోండి',
    copied: 'కాపీ చేయబడింది — WhatsApp లో పేస్ట్ చేయండి',
    title: '{name} గారి ఈరోజు Heal From The Root ప్రణాళిక',
    breakfast: 'అల్పాహారం',
    liquids: 'ద్రవాలు (9 AM – 1 PM)',
    lunch: 'మధ్యాహ్న భోజనం',
    snacks: 'స్నాక్స్',
    dinner: 'రాత్రి భోజనం',
    nightTonic: 'రాత్రి టానిక్ (9 PM)',
    doctorLine: 'మీ క్లినిషియన్ ప్రణాళిక · క్లినిక్: {phone}',
    familyAsk: 'భోజన సమయాలలో {pronoun} మద్దతు ఇవ్వండి — ఈరోజు అన్నం / చపాతీ / చక్కెర లేదు.',
    fallbackWhatsApp: 'WhatsApp తెరవండి',
    aria: 'ఈరోజు ప్రణాళికను కుటుంబంతో పంచుకోండి',
  },
  kn: {
    button: 'ಕುಟುಂಬದೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಿ',
    buttonCompact: 'ಹಂಚಿಕೊಳ್ಳಿ',
    copied: 'ನಕಲಿಸಲಾಗಿದೆ — WhatsApp ನಲ್ಲಿ ಅಂಟಿಸಿ',
    title: '{name} ಅವರ ಇಂದಿನ Heal From The Root ಯೋಜನೆ',
    breakfast: 'ಬೆಳಗಿನ ಉಪಹಾರ',
    liquids: 'ದ್ರವಗಳು (9 AM – 1 PM)',
    lunch: 'ಮಧ್ಯಾಹ್ನದ ಊಟ',
    snacks: 'ತಿಂಡಿ',
    dinner: 'ರಾತ್ರಿ ಊಟ',
    nightTonic: 'ರಾತ್ರಿ ಟಾನಿಕ್ (9 PM)',
    doctorLine: 'ನಿಮ್ಮ ಕ್ಲಿನಿಷಿಯನ್ ಯೋಜನೆ · ಕ್ಲಿನಿಕ್: {phone}',
    familyAsk: 'ಊಟದ ಸಮಯದಲ್ಲಿ {pronoun} ಗೆ ಬೆಂಬಲ ನೀಡಿ — ಇಂದು ಅನ್ನ / ಚಪಾತಿ / ಸಕ್ಕರೆ ಬೇಡ.',
    fallbackWhatsApp: 'WhatsApp ತೆರೆಯಿರಿ',
    aria: 'ಇಂದಿನ ಯೋಜನೆಯನ್ನು ಕುಟುಂಬದೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಿ',
  },
};

function getCopy(lang: string) {
  if (lang === 'hi') return COPY.hi;
  if (lang === 'te') return COPY.te;
  if (lang === 'kn') return COPY.kn;
  return COPY.en;
}

function mealLine(meal: Meal | undefined, fallback: string): string {
  if (!meal) return '';
  // Compose a single-line meal summary — name + first item
  const name = meal.name?.trim() || fallback;
  return `${fallback}: ${name}`;
}

function buildShareText(
  dailyPlan: DailyPlan | undefined,
  patientName: string | undefined,
  lang: string,
): string {
  const copy = getCopy(lang);
  const name = patientName?.trim() || (lang === 'hi' ? 'मेरा' : 'My');
  const pronoun = lang === 'hi' ? 'इनका' : 'them';
  const lines: string[] = [];

  lines.push(`🌿 ${copy.title.replace('{name}', name)}`);
  lines.push('');

  if (dailyPlan) {
    const mealLines: string[] = [
      mealLine(dailyPlan.breakfast, copy.breakfast),
      mealLine(dailyPlan.liquids, copy.liquids),
      mealLine(dailyPlan.lunch, copy.lunch),
      mealLine(dailyPlan.snacks, copy.snacks),
      mealLine(dailyPlan.dinner, copy.dinner),
      dailyPlan.nightTonic ? mealLine(dailyPlan.nightTonic, copy.nightTonic) : '',
    ].filter(Boolean);
    lines.push(...mealLines);
    lines.push('');
  }

  lines.push(copy.familyAsk.replace('{pronoun}', pronoun));
  lines.push('');

  const phone = CLINIC_CONFIG.phoneNumbers[0] || '';
  // R63b: doctor name + city no longer interpolated — share text only references
  // generic "your clinician" + functional phone number.
  lines.push(copy.doctorLine.replace('{phone}', phone));

  // R64 H2: Cap share text at 1500 chars to stay within WhatsApp wa.me URL budget
  const fullText = lines.join('\n');
  const MAX_SHARE_CHARS = 1500;
  if (fullText.length > MAX_SHARE_CHARS) {
    const truncated = fullText.slice(0, MAX_SHARE_CHARS);
    const lastNewline = truncated.lastIndexOf('\n');
    return (lastNewline > 0 ? truncated.slice(0, lastNewline) : truncated) +
      '\n...\n[Full plan in app]';
  }
  return fullText;
}

export const ShareProfileButton: React.FC<ShareProfileButtonProps> = ({
  dailyPlan,
  patientName,
  language = 'en',
  className = '',
  compact = false,
}) => {
  // R64 M3: Localized status messages for aria-live announcements
  const statusMessages: Record<string, { shared: string; copied: string; failed: string }> = {
    en: { shared: 'Plan shared!', copied: 'Copied to clipboard!', failed: 'Could not share. Try again.' },
    hi: { shared: 'प्लान share हो गया!', copied: 'Clipboard में copy हो गया!', failed: 'Share नहीं हो सका। फिर कोशिश करें।' },
    kn: { shared: 'ಪ್ಲ್ಯಾನ್ ಶೇರ್ ಆಯಿತು!', copied: 'ಕ್ಲಿಪ್‌ಬೋರ್ಡ್‌ಗೆ ಕಾಪಿ ಆಯಿತು!', failed: 'ಶೇರ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' },
    te: { shared: 'ప్లాన్ షేర్ అయింది!', copied: 'క్లిప్‌బోర్డ్‌కు కాపీ అయింది!', failed: 'షేర్ కాలేదు. మళ్ళీ ప్రయత్నించండి.' },
  };
  const msgs = statusMessages[language ?? 'en'] ?? statusMessages['en'];

  const [status, setStatus] = useState<'idle' | 'copied' | 'shared'>('idle');
  const copy = getCopy(language);

  const handleShare = useCallback(async () => {
    const text = buildShareText(dailyPlan, patientName, language);
    const titleStr = copy.title.replace('{name}', patientName?.trim() || 'My');

    // Web Share API path — opens native share sheet (WhatsApp / SMS / Email)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: titleStr, text });
        setStatus('shared');
        setTimeout(() => setStatus('idle'), 2000);
        return;
      } catch (err: any) {
        // User cancelled — silent
        if (err?.name === 'AbortError') return;
        // Fall through to clipboard fallback on other errors
      }
    }

    // R64 M3: Localized failed status
    // Clipboard fallback + WhatsApp intent
    const encoded = encodeURIComponent(text);
    const waUrl = `https://wa.me/?text=${encoded}`;

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      setStatus('shared');
      // Open WhatsApp wa.me with the same text
      // Use noopener for safety
      const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
      // R63 F4.1: popup-blocker fallback — if window.open() returns null the
      // browser's popup blocker intercepted it. Fall through to anchor click.
      if (!win) throw new Error('popup-blocked');
      setTimeout(() => setStatus('idle'), 3000);
    } catch {
      // R63 F4.1: Anchor element click bypasses most popup blockers because it
      // originates from a user-gesture-trusted path (we are already inside a
      // click handler). This is the most reliable last-resort for WhatsApp share.
      try {
        const a = document.createElement('a');
        a.href = waUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch {
        // Absolute last resort: silently fail — clipboard copy (if it succeeded)
        // already gives the user the text to paste manually.
      }
    }
  }, [dailyPlan, patientName, language, copy.title]);

  const Icon = status === 'copied' || status === 'shared' ? Check : compact ? MessageCircle : Share2;
  const label =
    status === 'copied' ? copy.copied : status === 'shared' ? msgs.shared : compact ? copy.buttonCompact : copy.button;
  const ariaStatus = status === 'copied' ? msgs.copied : status === 'shared' ? msgs.shared : '';

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={copy.aria}
      aria-live="polite"
      aria-atomic="true"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#2D5A3D] text-white font-medium hover:bg-[#1A3D28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A3D] focus-visible:ring-offset-2 transition-colors min-h-[44px] ${
        compact ? 'px-3 py-2 text-[12px]' : 'px-4 py-2.5 text-[13px]'
      } ${className}`}
    >
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
};

export default ShareProfileButton;


