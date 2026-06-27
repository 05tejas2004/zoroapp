import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ActiveTab } from '../../App';

// ─────────────────────────────────────────────────────────────────────────────
// TodaysAction — Cloudy Design HTML mirror (.action class)
// White card with 54×54 amber-soft emoji plate + body + blue pill CTA.
// Time-of-day logic chooses which protocol window's action to surface.
//
// R104+ (2026-06-02) — Rule 12 retrofit: full 4-lang support added.
// Per Rule 13 Tier 1: clinical/concept terms (Ash Gourd, Probiotic Milk,
// Kashay, Pitta, melatonin, Liver) kept English in all 4 langs.
// ─────────────────────────────────────────────────────────────────────────────

type Lang = 'en' | 'hi' | 'te' | 'kn';
const getCurrentLang = (): Lang => {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  return (stored === 'hi' || stored === 'te' || stored === 'kn') ? (stored as Lang) : 'en';
};

type SheetKey = 'water' | 'sleep' | 'fasting' | 'organ' | 'nutrition';

interface TodaysActionProps {
  navigateTo: (tab: ActiveTab) => void;
  openSheet?: (sheet: SheetKey) => void;
}

interface ActionWindow {
  start: number;
  end: number;
  emoji: string;
  eyebrow: Record<Lang, string>;
  title: Record<Lang, string>;
  body: Record<Lang, string>;
  cta: Record<Lang, string>;
  ctaTab: ActiveTab;
  ctaSheet?: SheetKey;
}

const eyebrowAll: Record<Lang, string> = {
  en: 'Right Now',
  hi: 'अभी',
  te: 'ఇప్పుడు',
  kn: 'ಈಗ',
};

const WINDOWS: ActionWindow[] = [
  { start: 5, end: 7, emoji: '🌅', eyebrow: eyebrowAll,
    title: {
      en: 'Waking Window — Ash Gourd Time',
      hi: 'Waking window — Ash Gourd का समय',
      te: 'మేల్కొనే window — Ash Gourd సమయం',
      kn: 'ಎಚ್ಚರ window — Ash Gourd ಸಮಯ',
    },
    body: {
      en: 'Drink 200 ml fresh Ash Gourd juice (or RO water + mineral drops). First detox act of the day.',
      hi: '200 ml ताज़ा Ash Gourd juice पिएं (या RO पानी + mineral drops)। दिन का पहला detox।',
      te: '200 ml తాజా Ash Gourd juice తాగండి (లేదా RO water + mineral drops). రోజులో మొదటి detox.',
      kn: '200 ml ತಾಜಾ Ash Gourd juice ಕುಡಿಯಿರಿ (ಅಥವಾ RO water + mineral drops). ದಿನದ ಮೊದಲ detox.',
    },
    cta: { en: 'Log liquid', hi: 'Liquid log करें', te: 'Liquid log చేయండి', kn: 'Liquid log ಮಾಡಿ' },
    ctaTab: 'logger' },
  { start: 7, end: 9, emoji: '🌅', eyebrow: eyebrowAll,
    title: {
      en: 'Morning Protein Window',
      hi: 'Morning Protein Window',
      te: 'ఉదయ Protein Window',
      kn: 'ಬೆಳಗಿನ Protein Window',
    },
    body: {
      en: 'Drink your Probiotic Milk or have a Zero-Carb Morning.',
      hi: 'Probiotic Milk पिएं या Zero-Carb Morning लें।',
      te: 'Probiotic Milk తాగండి లేదా Zero-Carb Morning తీసుకోండి.',
      kn: 'Probiotic Milk ಕುಡಿಯಿರಿ ಅಥವಾ Zero-Carb Morning ತೆಗೆದುಕೊಳ್ಳಿ.',
    },
    cta: { en: 'Log it', hi: 'Log करें', te: 'Log చేయండి', kn: 'Log ಮಾಡಿ' },
    ctaTab: 'logger' },
  { start: 9, end: 12, emoji: '🍋', eyebrow: eyebrowAll,
    title: {
      en: 'Liquid Phase — Gut Healing Window',
      hi: 'Liquid Phase — Gut Healing Window',
      te: 'Liquid Phase — Gut Healing Window',
      kn: 'Liquid Phase — Gut Healing Window',
    },
    body: {
      en: 'No solid food. Lemon-rock-salt water, buttermilk, diluted juices, coconut water.',
      hi: 'कोई solid food नहीं। नींबू-सेंधा नमक पानी, छाछ, diluted juices, नारियल पानी।',
      te: 'Solid food వద్దు. నిమ్మ-సైంధవ లవణం నీరు, మజ్జిగ, diluted juices, కొబ్బరి నీరు.',
      kn: 'Solid food ಬೇಡ. ನಿಂಬೆ-ಸೈಂಧವ ಲವಣ ನೀರು, ಮಜ್ಜಿಗೆ, diluted juices, ಕೊಬ್ಬರಿ ನೀರು.',
    },
    cta: { en: 'Log liquid', hi: 'Liquid log करें', te: 'Liquid log చేయండి', kn: 'Liquid log ಮಾಡಿ' },
    ctaTab: 'logger' },
  { start: 12, end: 14, emoji: '🥗', eyebrow: eyebrowAll,
    title: {
      en: 'Pitta Time — Biggest Meal',
      hi: 'Pitta Time — सबसे बड़ा भोजन',
      te: 'Pitta సమయం — అతిపెద్ద భోజనం',
      kn: 'Pitta ಸಮಯ — ದೊಡ್ಡ ಊಟ',
    },
    body: {
      en: 'Salad first. Then 70% vegetables + protein + nuts + 1 tsp ghee. Eat slowly.',
      hi: 'पहले salad. फिर 70% सब्ज़ी + protein + nuts + 1 tsp घी। धीरे-धीरे खाएं।',
      te: 'మొదట salad. తరువాత 70% కూరగాయలు + protein + nuts + 1 tsp నెయ్యి. నెమ్మదిగా తినండి.',
      kn: 'ಮೊದಲು salad. ನಂತರ 70% ತರಕಾರಿಗಳು + protein + nuts + 1 tsp ತುಪ್ಪ. ನಿಧಾನವಾಗಿ ತಿನ್ನಿ.',
    },
    cta: { en: 'Log lunch', hi: 'Lunch log करें', te: 'Lunch log చేయండి', kn: 'Lunch log ಮಾಡಿ' },
    ctaTab: 'logger' },
  { start: 14, end: 16, emoji: '🚶', eyebrow: eyebrowAll,
    title: {
      en: 'Post-Lunch Walk',
      hi: 'Post-Lunch Walk',
      te: 'Post-Lunch Walk',
      kn: 'Post-Lunch Walk',
    },
    body: {
      en: '15–30 min walk drops post-prandial glucose dramatically. Even slow steps count.',
      hi: '15–30 min चलना post-prandial glucose तेज़ी से गिराता है। धीमे steps भी count।',
      te: '15–30 నిమి నడక post-prandial glucose వేగంగా తగ్గిస్తుంది. నెమ్మది steps కూడా count.',
      kn: '15–30 ನಿಮಿ ನಡಿಗೆ post-prandial glucose ವೇಗವಾಗಿ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ. ನಿಧಾನ steps ಸಹ count.',
    },
    cta: { en: 'Log exercise', hi: 'Exercise log करें', te: 'Exercise log చేయండి', kn: 'Exercise log ಮಾಡಿ' },
    ctaTab: 'exercise' },
  { start: 16, end: 18, emoji: '🍵', eyebrow: eyebrowAll,
    title: {
      en: 'Green Kashay Time',
      hi: 'Green Kashay का समय',
      te: 'Green Kashay సమయం',
      kn: 'Green Kashay ಸಮಯ',
    },
    body: {
      en: 'Boil tulsi + mint + curry leaves + jeera + ajwain + saunf + cinnamon. Therapeutic herbal infusion.',
      hi: 'तुलसी + पुदीना + करी पत्ता + जीरा + अजवाइन + सौंफ़ + दालचीनी उबालें। Therapeutic herbal infusion।',
      te: 'తులసి + పుదీనా + కరివేపాకు + జీలకర్ర + ఓమ + సోంపు + దాల్చిన చెక్క మరిగించండి. Therapeutic herbal infusion.',
      kn: 'ತುಳಸಿ + ಪುದೀನಾ + ಕರಿಬೇವಿನ ಎಲೆ + ಜೀರಿಗೆ + ಓಮ + ಸೋಂಪು + ದಾಲ್ಚಿನ್ನಿ ಕುದಿಸಿ. Therapeutic herbal infusion.',
    },
    cta: { en: 'Log Kashay', hi: 'Kashay log करें', te: 'Kashay log చేయండి', kn: 'Kashay log ಮಾಡಿ' },
    ctaTab: 'logger' },
  { start: 18, end: 20, emoji: '🍽️', eyebrow: eyebrowAll,
    title: {
      en: 'Dinner Window — Before 8 PM',
      hi: 'Dinner Window — 8 PM से पहले',
      te: 'Dinner Window — 8 PM కంటే ముందు',
      kn: 'Dinner Window — 8 PM ಮೊದಲು',
    },
    body: {
      en: 'Zero-carb dinner: protein + steamed vegetables + small salad. No grains, no dal.',
      hi: 'Zero-carb dinner: protein + steamed सब्ज़ी + छोटा salad। अनाज नहीं, दाल नहीं।',
      te: 'Zero-carb dinner: protein + steamed కూరగాయలు + చిన్న salad. ధాన్యాలు లేవు, పప్పు లేదు.',
      kn: 'Zero-carb dinner: protein + steamed ತರಕಾರಿಗಳು + ಸಣ್ಣ salad. ಧಾನ್ಯಗಳಿಲ್ಲ, ಬೇಳೆ ಇಲ್ಲ.',
    },
    cta: { en: 'Log dinner', hi: 'Dinner log करें', te: 'Dinner log చేయండి', kn: 'Dinner log ಮಾಡಿ' },
    ctaTab: 'logger' },
  { start: 20, end: 22, emoji: '📱', eyebrow: eyebrowAll,
    title: {
      en: 'Wind-Down — Screens Off Soon',
      hi: 'Wind-Down — Screens जल्द बंद',
      te: 'Wind-Down — Screens త్వరగా off',
      kn: 'Wind-Down — Screens ಬೇಗ off',
    },
    body: {
      en: 'Blue light disrupts melatonin. No screens 1 hour before bed. Read or journal.',
      hi: 'Blue light melatonin बिगाड़ती है। सोने से 1 घंटा पहले कोई screen नहीं। पढ़ें या journal करें।',
      te: 'Blue light melatonin ను భంగపరుస్తుంది. నిద్రకు 1 గంట ముందు screens లేవు. చదవండి లేదా journal చేయండి.',
      kn: 'Blue light melatonin ಭಂಗಗೊಳಿಸುತ್ತದೆ. ನಿದ್ರೆಗೆ 1 ಗಂಟೆ ಮೊದಲು screens ಇಲ್ಲ. ಓದಿ ಅಥವಾ journal ಮಾಡಿ.',
    },
    cta: { en: 'Open journal', hi: 'Journal खोलें', te: 'Journal తెరవండి', kn: 'Journal ತೆರೆಯಿರಿ' },
    ctaTab: 'journal' },
  { start: 22, end: 24, emoji: '🌙', eyebrow: eyebrowAll,
    title: {
      en: 'Sleep By 10 PM — Non-Negotiable',
      hi: '10 PM तक सोएं — Non-Negotiable',
      te: '10 PM లోపు నిద్ర — Non-Negotiable',
      kn: '10 PM ಒಳಗೆ ನಿದ್ರೆ — Non-Negotiable',
    },
    body: {
      en: "Liver's deepest repair begins at 10 PM. Missed windows cannot be made up.",
      hi: 'Liver की सबसे गहरी मरम्मत 10 PM पर शुरू होती है। छूटी windows recover नहीं हो सकतीं।',
      te: 'Liver లోతైన repair రాత్రి 10 PM కి మొదలవుతుంది. తప్పిన windows తిరిగి పొందలేరు.',
      kn: 'Liver ಆಳವಾದ repair ರಾತ್ರಿ 10 PM ಗೆ ಆರಂಭವಾಗುತ್ತದೆ. ತಪ್ಪಿದ windows ಮರಳಿ ಪಡೆಯಲಾಗದು.',
    },
    cta: { en: 'Log bedtime', hi: 'Bedtime log करें', te: 'Bedtime log చేయండి', kn: 'Bedtime log ಮಾಡಿ' },
    ctaTab: 'home', ctaSheet: 'sleep' },
  { start: 0, end: 5, emoji: '😴', eyebrow: eyebrowAll,
    title: {
      en: 'Deep Sleep — Liver Repair Active',
      hi: 'गहरी नींद — Liver Repair Active',
      te: 'గాఢ నిద్ర — Liver Repair Active',
      kn: 'ಗಾಢ ನಿದ್ರೆ — Liver Repair Active',
    },
    body: {
      en: 'Your liver is processing toxins, growth hormone releasing, cells rebuilding. Stay asleep.',
      hi: 'आपका Liver toxins process कर रहा है, growth hormone निकल रहा, cells फिर बन रहीं। सोते रहें।',
      te: 'మీ Liver toxins process చేస్తోంది, growth hormone విడుదల అవుతోంది, cells తిరిగి నిర్మిస్తున్నాయి. నిద్రలో ఉండండి.',
      kn: 'ನಿಮ್ಮ Liver toxins process ಮಾಡುತ್ತಿದೆ, growth hormone ಬಿಡುಗಡೆಯಾಗುತ್ತಿದೆ, cells ಮರಳಿ ನಿರ್ಮಾಣವಾಗುತ್ತಿವೆ. ನಿದ್ರೆಯಲ್ಲಿರಿ.',
    },
    cta: { en: 'View body clock', hi: 'Body clock देखें', te: 'Body clock చూడండి', kn: 'Body clock ನೋಡಿ' },
    ctaTab: 'home', ctaSheet: 'organ' },
];

function findWindow(): ActionWindow {
  const hour = new Date().getHours() + new Date().getMinutes() / 60;
  for (const w of WINDOWS) if (hour >= w.start && hour < w.end) return w;
  return WINDOWS[WINDOWS.length - 1];
}

const TodaysAction: React.FC<TodaysActionProps> = ({ navigateTo, openSheet }) => {
  // R104+ — full 4-lang support (Rule 12).
  const lang = getCurrentLang();

  const [w, setW] = useState<ActionWindow>(() => findWindow());
  useEffect(() => {
    const id = setInterval(() => setW(findWindow()), 60 * 1000);
    return () => clearInterval(id);
  }, []);
  const handleCta = () => {
    if (w.ctaSheet && openSheet) openSheet(w.ctaSheet);
    else navigateTo(w.ctaTab);
  };

  return (
    <button
      onClick={handleCta}
      className="group w-full text-left rounded-[20px] border border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#F7F3EC] to-[#F7F3EC] p-4 shadow-[0_2px_8px_rgba(45,90,61,0.08)] hover:shadow-[0_4px_16px_rgba(45,90,61,0.12)] hover:border-[#C9963A] transition-all active:scale-[0.99]"
    >
      <div className="flex items-start gap-3">
        {/* Icon badge */}
        <div className="shrink-0 w-11 h-11 rounded-[20px] bg-[#C9963A] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform text-xl">
          {w.emoji}
        </div>

        {/* Body */}
        <div className="flex-1 min-w-0">
          {/* Time chip */}
          <div className="flex items-center gap-1.5 mb-1">
            <span className="z-gold-eye">
              {w.eyebrow[lang]}
            </span>
          </div>

          {/* Title — 4-lang */}
          <h5 className="font-display text-base font-bold text-[#1A3D28] leading-snug">
            {w.title[lang]}
          </h5>

          {/* Body — capped to 2 lines, 4-lang */}
          <p className="z-body mt-0.5 leading-snug line-clamp-2">
            {w.body[lang]}
          </p>

          {/* CTA arrow — 4-lang */}
          <div className="flex items-center gap-1 mt-2.5 text-sm font-bold text-[#C9963A] group-hover:text-[#C9963A]">
            {w.cta[lang]}
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </button>
  );
};

export default TodaysAction;

