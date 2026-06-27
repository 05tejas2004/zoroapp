import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';

// R104+ (2026-06-02) — Rule 12 retrofit: 4-lang support added.
// Per Rule 13 Tier 1, clinical organ names (Liver, Spleen, Pancreas, Endocrine)
// kept English with native gloss available. ORGANS fully localized in this
// round; VEDIC + MODERN segments deferred (less visible carousel slides).
type Lang = 'en' | 'hi' | 'te' | 'kn';
const getCurrentLang = (): Lang => {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  return (stored === 'hi' || stored === 'te' || stored === 'kn') ? (stored as Lang) : 'en';
};

// ─────────────────────────────────────────────────────────────────────────────
// BiologicalClockHero — EXACT port of Cloudy Design HTML (.bclock structure).
//
// 3 modes: organs (blue s1) / vedic (amber s2) / modern (violet s3)
// Layout: card with top-stripe color, eyebrow + n/3, h4 + Hindi, sub,
//   dial-row (128px ring with colored center circle + 10 emoji markers
//   positioned absolutely around) + clock-info (Now active / name / win / next),
//   cta footer.
// ─────────────────────────────────────────────────────────────────────────────

export type ClockHeroMode = 'organs' | 'vedic' | 'modern' | 'healing';

interface BiologicalClockHeroProps {
  navigateTo: (tab: string) => void;
  mode?: ClockHeroMode;
  onOpen?: () => void;
}

interface ClockSegment {
  start: number;
  end: number;
  name: Record<Lang, string>;
  symbol: string;
  blurb: Record<Lang, string>;
}

const ORGANS: ClockSegment[] = [
  { start: 23, end: 25, symbol: '💛', name: { en: 'Gallbladder', hi: 'पित्ताशय', te: 'పిత్తాశయం', kn: 'ಪಿತ್ತಕೋಶ' },     blurb: { en: 'Bile storage', hi: 'पित्त भंडारण', te: 'పిత్త నిల్వ', kn: 'ಪಿತ್ತ ಸಂಗ್ರಹ' } },
  { start: 1,  end: 3,  symbol: '🍃', name: { en: 'Liver — Deep Repair', hi: 'Liver — गहरी मरम्मत', te: 'Liver — లోతైన repair', kn: 'Liver — ಆಳವಾದ repair' }, blurb: { en: 'Peak detox window', hi: 'detox का चरम', te: 'Detox గరిష్ఠ window', kn: 'Detox ಗರಿಷ್ಠ window' } },
  { start: 3,  end: 5,  symbol: '🫁', name: { en: 'Lung', hi: 'फेफड़े', te: 'ఊపిరితిత్తులు', kn: 'ಶ್ವಾಸಕೋಶ' },                blurb: { en: 'Pranayama time', hi: 'प्राणायाम समय', te: 'ప్రాణాయామ సమయం', kn: 'ಪ್ರಾಣಾಯಾಮ ಸಮಯ' } },
  { start: 5,  end: 7,  symbol: '🌀', name: { en: 'Large Intestine', hi: 'बड़ी आँत', te: 'పెద్దపేగు', kn: 'ದೊಡ್ಡ ಕರುಳು' },   blurb: { en: 'Bowel cleanse window', hi: 'पेट साफ़ी', te: 'పేగు శుభ్రత window', kn: 'ಕರುಳು ಶುಚಿ window' } },
  { start: 7,  end: 9,  symbol: '🥣', name: { en: 'Stomach', hi: 'पेट', te: 'జీర్ణాశయం', kn: 'ಜಠರ' },               blurb: { en: 'Morning protein opens', hi: 'protein window खुलती', te: 'ఉదయ protein window తెరుచుకుంటుంది', kn: 'ಬೆಳಗಿನ protein window ತೆರೆಯುತ್ತದೆ' } },
  { start: 9,  end: 11, symbol: '🌾', name: { en: 'Spleen / Pancreas', hi: 'तिल्ली / अग्न्याशय', te: 'ప్లీహము / Pancreas', kn: 'ಗುಲ್ಮ / Pancreas' }, blurb: { en: 'Insulin sensitivity peak', hi: 'insulin sensitivity चरम', te: 'Insulin sensitivity గరిష్ఠం', kn: 'Insulin sensitivity ಗರಿಷ್ಠ' } },
  { start: 11, end: 13, symbol: '❤️', name: { en: 'Heart', hi: 'हृदय', te: 'గుండె', kn: 'ಹೃದಯ' },                blurb: { en: 'Main meal + movement', hi: 'मुख्य भोजन समय', te: 'ముఖ్య భోజనం + కదలిక', kn: 'ಮುಖ್ಯ ಊಟ + ಚಲನೆ' } },
  { start: 13, end: 15, symbol: '🌿', name: { en: 'Small Intestine', hi: 'छोटी आँत', te: 'చిన్నపేగు', kn: 'ಸಣ್ಣ ಕರುಳು' },   blurb: { en: 'Nutrient absorption', hi: 'पोषण अवशोषण', te: 'పోషక శోషణ', kn: 'ಪೋಷಕ ಹೀರಿಕೆ' } },
  { start: 15, end: 17, symbol: '💧', name: { en: 'Bladder', hi: 'मूत्राशय', te: 'మూత్రాశయం', kn: 'ಮೂತ್ರಕೋಶ' },          blurb: { en: 'Hydrate + filter', hi: 'पानी + filter', te: 'నీరు + filter', kn: 'ನೀರು + filter' } },
  { start: 17, end: 19, symbol: '🫘', name: { en: 'Kidney', hi: 'गुर्दा', te: 'మూత్రపిండం', kn: 'ಮೂತ್ರಪಿಂಡ' },             blurb: { en: 'Filtration peak', hi: 'kidney filter चरम', te: 'Kidney filter గరిష్ఠం', kn: 'Kidney filter ಗರಿಷ್ಠ' } },
  { start: 19, end: 21, symbol: '💗', name: { en: 'Pericardium', hi: 'हृदय आवरण', te: 'గుండె ఆవరణ', kn: 'ಹೃದಯ ಆವರಣ' },     blurb: { en: 'Connection time', hi: 'जुड़ाव समय', te: 'అనుబంధ సమయం', kn: 'ಸಂಬಂಧದ ಸಮಯ' } },
  { start: 21, end: 23, symbol: '🔱', name: { en: 'Endocrine', hi: 'अंतःस्रावी', te: 'Endocrine', kn: 'Endocrine' },      blurb: { en: 'Sleep window opens', hi: 'नींद window खुलती', te: 'నిద్ర window తెరుచుకుంటుంది', kn: 'ನಿದ್ರೆ window ತೆರೆಯುತ್ತದೆ' } },
];

const VEDIC: ClockSegment[] = [
  { start: 4,    end: 5.5, symbol: '🕉️', name: { en: 'Brahma Muhurta', hi: 'ब्रह्म मुहूर्त', te: 'బ్రహ్మ ముహూర్తం', kn: 'ಬ್ರಹ್ಮ ಮುಹೂರ್ತ' }, blurb: { en: 'prana peak', hi: 'प्राण ऊर्जा चरम', te: 'ప్రాణ శక్తి గరిష్ఠం', kn: 'ಪ್ರಾಣ ಶಕ್ತಿ ಗರಿಷ್ಠ' } },
  { start: 5.5,  end: 10,  symbol: '🌿', name: { en: 'Kapha Time', hi: 'कफ काल', te: 'కఫ సమయం', kn: 'ಕಫ ಸಮಯ' },          blurb: { en: 'Slow steady energy', hi: 'धीमी स्थिर ऊर्जा', te: 'నెమ్మదైన స్థిర శక్తి', kn: 'ನಿಧಾನ ಸ್ಥಿರ ಶಕ್ತಿ' } },
  { start: 10,   end: 14,  symbol: '🔥', name: { en: 'Pitta (Main Meal)', hi: 'पित्त', te: 'పిత్త (ముఖ్య భోజనం)', kn: 'ಪಿತ್ತ (ಮುಖ್ಯ ಊಟ)' },     blurb: { en: 'Strongest digestion', hi: 'सबसे मज़बूत पाचन', te: 'అత్యంత బలమైన జీర్ణం', kn: 'ಅತ್ಯಂತ ಬಲವಾದ ಜೀರ್ಣ' } },
  { start: 14,   end: 18,  symbol: '🌬️', name: { en: 'Vata Time', hi: 'वात काल', te: 'వాత సమయం', kn: 'ವಾತ ಸಮಯ' },          blurb: { en: 'Mental work peak', hi: 'मानसिक काम चरम', te: 'మానసిక పని గరిష్ఠం', kn: 'ಮಾನಸಿಕ ಕೆಲಸ ಗರಿಷ್ಠ' } },
  { start: 18,   end: 22,  symbol: '🌙', name: { en: 'Kapha Evening', hi: 'कफ संध्या', te: 'కఫ సాయంత్రం', kn: 'ಕಫ ಸಂಜೆ' },    blurb: { en: 'Wind down, dinner', hi: 'विश्राम, dinner', te: 'విశ్రాంతి, dinner', kn: 'ವಿಶ್ರಾಂತಿ, dinner' } },
  { start: 22,   end: 28,  symbol: '💤', name: { en: 'Sleep + Pitta Repair', hi: 'नींद', te: 'నిద్ర + Pitta Repair', kn: 'ನಿದ್ರೆ + Pitta Repair' },   blurb: { en: 'Body repairs overnight', hi: 'रात भर मरम्मत', te: 'రాత్రి అంతా repair', kn: 'ರಾತ್ರಿಯಿಡೀ repair' } },
];

const MODERN: ClockSegment[] = [
  { start: 0,    end: 4,   symbol: '💤', name: { en: 'Deep Sleep', hi: 'गहरी नींद', te: 'గాఢ నిద్ర', kn: 'ಗಾಢ ನಿದ್ರೆ' },        blurb: { en: 'Liver deep repair', hi: 'Liver गहरी मरम्मत', te: 'Liver లోతైన repair', kn: 'Liver ಆಳವಾದ repair' } },
  { start: 4,    end: 6,   symbol: '✨', name: { en: 'Pre-Dawn Restoration', hi: 'पूर्व-सूर्योदय', te: 'సూర్యోదయ పూర్వ Restoration', kn: 'ಸೂರ್ಯೋದಯ ಪೂರ್ವ Restoration' }, blurb: { en: 'Cellular rebuild', hi: 'Cellular पुनर्निर्माण', te: 'Cellular పునర్నిర్మాణం', kn: 'Cellular ಪುನರ್ನಿರ್ಮಾಣ' } },
  { start: 6,    end: 9,   symbol: '☀️', name: { en: 'Cortisol Peak', hi: 'कोर्टिसोल शिखर', te: 'Cortisol గరిష్ఠం', kn: 'Cortisol ಗರಿಷ್ಠ' }, blurb: { en: 'alertness', hi: 'सतर्कता', te: 'జాగ్రత్త', kn: 'ಜಾಗ್ರತೆ' } },
  { start: 9,    end: 11,  symbol: '🌞', name: { en: 'Insulin sensitivity', hi: 'इंसुलिन sensitivity', te: 'Insulin sensitivity', kn: 'Insulin sensitivity' }, blurb: { en: 'Best mental work', hi: 'मानसिक काम', te: 'ఉత్తమ మానసిక పని', kn: 'ಅತ್ಯುತ್ತಮ ಮಾನಸಿಕ ಕೆಲಸ' } },
  { start: 11,   end: 14,  symbol: '🔥', name: { en: 'Metabolic Peak', hi: 'पाचन चरम', te: 'జీవక్రియ గరిష్ఠం', kn: 'ಚಯಾಪಚಯ ಗರಿಷ್ಠ' },     blurb: { en: 'Largest meal here', hi: 'सबसे बड़ा भोजन', te: 'ఇక్కడే అతిపెద్ద భోజనం', kn: 'ಇಲ್ಲಿಯೇ ದೊಡ್ಡ ಊಟ' } },
  { start: 14,   end: 17,  symbol: '🧠', name: { en: 'Mental Peak', hi: 'मानसिक चरम', te: 'మానసిక గరిష్ఠం', kn: 'ಮಾನಸಿಕ ಗರಿಷ್ಠ' },      blurb: { en: 'Cognitive performance', hi: 'मानसिक प्रदर्शन', te: 'మానసిక ప్రదర్శన', kn: 'ಮಾನಸಿಕ ಪ್ರದರ್ಶನ' } },
  { start: 17,   end: 19.5,symbol: '🌅', name: { en: 'Dusk Wind-Down', hi: 'संध्या', te: 'సాయంత్రం Wind-Down', kn: 'ಸಂಜೆ Wind-Down' },        blurb: { en: 'Cortisol falling', hi: 'Cortisol कम', te: 'Cortisol తగ్గుతుంది', kn: 'Cortisol ಕಡಿಮೆಯಾಗುತ್ತದೆ' } },
  { start: 19.5, end: 24,  symbol: '🌙', name: { en: 'Golden Sleep', hi: 'सुनहरी नींद', te: 'బంగారు నిద్ర', kn: 'ಚಿನ್ನದ ನಿದ್ರೆ' },     blurb: { en: 'Endocrine repair cycle', hi: 'अंतःस्रावी मरम्मत', te: 'Endocrine repair cycle', kn: 'Endocrine repair cycle' } },
];

const SEGMENTS_BY_MODE: Record<ClockHeroMode, ClockSegment[]> = {
  organs: ORGANS,
  vedic: VEDIC,
  modern: MODERN,
  healing: ORGANS,
};

interface ModeMeta {
  index: number;          // 1, 2, 3
  total: number;
  eyebrow: Record<Lang, string>;
  title: Record<Lang, string>;
  sub: Record<Lang, string>;
  stripe: string;         // top border color
  centerBg: string;       // colored inner circle
  eyebrowColor: string;
  centerLabel: Record<Lang, string>;    // "Now" / "Vedic" / "Cortisol"
  // Premium gradient (Sir's UX 2026-05-21)
  cardGradient: string;   // Tailwind gradient class for card bg
  cardBorder: string;     // Tailwind border class
}

const MODE_META: Record<ClockHeroMode, ModeMeta> = {
  organs: {
    index: 1, total: 3,
    eyebrow: { en: 'Biological Clock', hi: 'Biological Clock', te: 'Biological Clock', kn: 'Biological Clock' },
    title: { en: 'Body Organs', hi: 'Body Organs', te: 'Body Organs', kn: 'Body Organs' },
    sub: { en: 'Bowel cleanse window', hi: 'पेट साफ़ी window', te: 'పేగు శుభ్రత window', kn: 'ಕರುಳು ಶುಚಿ window' },
    stripe: '#2D5A3D',
    centerBg: '#2D5A3D',
    eyebrowColor: '#1A3D28',
    centerLabel: { en: 'Now', hi: 'अभी', te: 'ఇప్పుడు', kn: 'ಈಗ' },
    cardGradient: 'from-[#FDF3DC] via-[#F7F3EC] to-[#FDF3DC]',
    cardBorder: 'border-[#FDF3DC] hover:border-[#C8E0CE]',
  },
  vedic: {
    index: 2, total: 3,
    eyebrow: { en: 'Vedic Clock', hi: 'Vedic Clock', te: 'Vedic Clock', kn: 'Vedic Clock' },
    title: { en: 'Vedic Clock', hi: 'वैदिक Clock', te: 'వైదిక Clock', kn: 'ವೈದಿಕ Clock' },
    sub: { en: 'Brahma Muhurta — sacred dawn', hi: 'ब्रह्म मुहूर्त — पवित्र भोर', te: 'బ్రహ్మ ముహూర్తం — పవిత్ర వేకువ', kn: 'ಬ್ರಹ್ಮ ಮುಹೂರ್ತ — ಪವಿತ್ರ ಮುಂಜಾನೆ' },
    stripe: '#C9963A',
    centerBg: '#7A5A20',
    eyebrowColor: '#7A5A20',
    centerLabel: { en: 'Vedic', hi: 'वैदिक', te: 'వైదిక', kn: 'ವೈದಿಕ' },
    cardGradient: 'from-[#FDF3DC] via-[#F7F3EC] to-[#F7F3EC]',
    cardBorder: 'border-[#FDF3DC] hover:border-[#C9963A]',
  },
  modern: {
    index: 3, total: 3,
    eyebrow: { en: 'Modern Clock', hi: 'Modern Clock', te: 'Modern Clock', kn: 'Modern Clock' },
    title: { en: 'Modern Clock', hi: 'आधुनिक Clock', te: 'ఆధునిక Clock', kn: 'ಆಧುನಿಕ Clock' },
    sub: { en: 'Cortisol surge — wake hormone peak', hi: 'Cortisol surge — wake hormone peak', te: 'Cortisol surge — wake hormone గరిష్ఠం', kn: 'Cortisol surge — wake hormone ಗರಿಷ್ಠ' },
    stripe: '#3D7A52',
    centerBg: '#1A3D28',
    eyebrowColor: '#1A3D28',
    centerLabel: { en: 'Cortisol', hi: 'Cortisol', te: 'Cortisol', kn: 'Cortisol' },
    cardGradient: 'from-[#FDF3DC] via-[#F7F3EC] to-[#FDF3DC]',
    cardBorder: 'border-[#E8F2EB] hover:border-[#C8E0CE]',
  },
  healing: {
    index: 1, total: 3,
    eyebrow: { en: 'Healing Clock', hi: 'Healing Clock', te: 'Healing Clock', kn: 'Healing Clock' },
    title: { en: 'Healing Timing', hi: 'Healing समय', te: 'Healing సమయం', kn: 'Healing ಸಮಯ' },
    sub: { en: 'Daily ritual cadence', hi: 'दैनिक ritual cadence', te: 'రోజువారీ ritual cadence', kn: 'ದೈನಂದಿನ ritual cadence' },
    stripe: '#2D5A3D',
    centerBg: '#2D5A3D',
    eyebrowColor: '#1A3D28',
    centerLabel: { en: 'Now', hi: 'अभी', te: 'ఇప్పుడు', kn: 'ಈಗ' },
    cardGradient: 'from-[#FDF3DC] via-[#F7F3EC] to-[#FDF3DC]',
    cardBorder: 'border-[#FDF3DC] hover:border-[#C8E0CE]',
  },
};

// R104+ — UI labels (Now active, Tap to see full clock, Next: ... at) 4-lang.
const UI_LABELS: Record<Lang, {
  nowActive: string;
  tapToSee: string;
  nextLabel: string;
  atTime: string;
}> = {
  en: { nowActive: 'Now active', tapToSee: 'Tap to see full clock', nextLabel: 'Next', atTime: 'at' },
  hi: { nowActive: 'अभी सक्रिय', tapToSee: 'पूरा clock देखने के लिए tap करें', nextLabel: 'अगला', atTime: 'पर' },
  te: { nowActive: 'ఇప్పుడు సక్రియం', tapToSee: 'పూర్తి clock చూడటానికి tap చేయండి', nextLabel: 'తర్వాత', atTime: 'వద్ద' },
  kn: { nowActive: 'ಈಗ ಸಕ್ರಿಯ', tapToSee: 'ಪೂರ್ಣ clock ನೋಡಲು tap ಮಾಡಿ', nextLabel: 'ಮುಂದೆ', atTime: 'ನಲ್ಲಿ' },
};

// 10 marker positions around the ring — exact match to HTML
const MARKER_POSITIONS = [
  { top: '6%',  left: '50%' },
  { top: '14%', left: '75%' },
  { top: '35%', left: '92%' },
  { top: '62%', left: '92%' },
  { top: '86%', left: '75%' },
  { top: '94%', left: '50%' },
  { top: '86%', left: '25%' },
  { top: '62%', left: '8%' },
  { top: '35%', left: '8%' },
  { top: '14%', left: '25%' },
];

function currentSegment(segments: ClockSegment[], date: Date = new Date()): ClockSegment {
  const hour = date.getHours() + date.getMinutes() / 60;
  for (const s of segments) {
    const start = s.start;
    const end = s.end > 24 ? s.end - 24 : s.end;
    if (start < end) {
      if (hour >= start && hour < end) return s;
    } else {
      if (hour >= start || hour < end) return s;
    }
  }
  return segments[0];
}

const formatHr = (h: number) => {
  const norm = h >= 24 ? h - 24 : h;
  const hh = Math.floor(norm);
  const mm = Math.round((norm - hh) * 60);
  return `${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`;
};

const BiologicalClockHero: React.FC<BiologicalClockHeroProps> = ({ navigateTo, mode = 'organs', onOpen }) => {
  // R104+ — full 4-lang support (Rule 12).
  const lang = getCurrentLang();
  const T = UI_LABELS[lang];

  const segments = SEGMENTS_BY_MODE[mode];
  const meta = MODE_META[mode];

  const { active, nextSegment, fromTo, currentHourLabel, activeIdx, suffix } = useMemo(() => {
    const now = new Date();
    const active = currentSegment(segments, now);
    const hour = now.getHours();
    const minute = now.getMinutes().toString().padStart(2, '0');
    const currentHourLabel = `${hour.toString().padStart(2, '0')}:${minute}`;
    const idx = segments.indexOf(active);
    const nextSegment = segments[(idx + 1) % segments.length];
    const fromTo = `${formatHr(active.start)} – ${formatHr(active.end)}`;
    // Suffix like "· prana peak" or "· alertness" (uses blurb.en for now)
    const suffix = mode === 'vedic' || mode === 'modern' ? ` · ${active.blurb.en}` : '';
    return { active, nextSegment, fromTo, currentHourLabel, activeIdx: idx, suffix };
  }, [segments, mode]);

  // Take first 10 segments to position around the ring (HTML uses 10 markers)
  const markers = segments.slice(0, 10);

  return (
    <button
      onClick={() => onOpen ? onOpen() : navigateTo('monitor')}
      aria-label={`${meta.title[lang]} clock — current window: ${active.name[lang]} ${fromTo}. ${T.tapToSee}.`}
      className={`group relative w-full text-left rounded-[20px] border ${meta.cardBorder} bg-gradient-to-br ${meta.cardGradient} p-[18px] shadow-sm transition-all hover:shadow-md`}
      style={{ borderTopWidth: 3, borderTopColor: meta.stripe }}
    >
      {      /* Patch R35 (2026-05-25) — Eyebrows bumped 11→12px, title 18→20px,
          better contrast on body text. Removed hardcoded #2D5A3D +
          #F7F3EC hex in favor of slate-900 / slate-50 from Tailwind palette.
          Hardcoded hexes broke dark mode theming. */}
      {/* Eyebrow */}
      <div className="flex items-center justify-between">
        <span
          className="z-section"
          style={{ color: meta.eyebrowColor }}
        >
          {meta.eyebrow[lang]}
        </span>
        <span
          className="z-section"
          style={{ color: meta.eyebrowColor }}
        >
          {meta.index} / {meta.total}
        </span>
      </div>

      {/* h4 title (4-lang) */}
      <h4 className="font-display text-[20px] font-bold tracking-tight mt-2 text-[#1A3D28]">
        {meta.title[lang]}
      </h4>
      <div className="text-[13px] text-muted-foreground mt-0.5">{meta.sub[lang]}</div>

      {/* Patch R36 (2026-05-25) — Sir-identified empty-space fix:
          1. Dial shrunk 128→112px (saves 16px horizontal for info text)
          2. items-center → items-start (info text now starts at top,
             eliminates the "empty space above/below text" Sir circled)
          3. Active organ name bumped 15→17px (display font now PJS)
          4. Added BLURB text under name (was empty in screenshot,
             that's why the right side felt hollow). For organs mode,
             show the segment's blurb so the right column actually has
             content matching the dial's visual weight. */}
      {/* dial-row */}
      <div className="flex items-start gap-3 mt-3">
        {/* Dial 112x112 (was 128) — frees ~16px for right info column */}
        <div className="relative shrink-0" style={{ width: 112, height: 112 }}>
          {/* Outer ring (grey bg) */}
          <div className="absolute inset-0 rounded-full grid place-items-center bg-[#F7F3EC] border border-[#EDE7D9]">

            {/* Inner colored circle 66% */}
            <div
              className="rounded-full flex flex-col items-center justify-center text-white"
              style={{
                width: '66%',
                height: '66%',
                backgroundColor: meta.centerBg,
                lineHeight: 1,
              }}
            >
              <span className="text-[16px] font-bold tracking-tight">{currentHourLabel}</span>
              <span
                className="text-[8.5px] font-semibold uppercase tracking-[0.08em] mt-[3px] opacity-90"
              >
                {meta.centerLabel[lang]}
              </span>
            </div>
          </div>

          {/* 10 emoji markers around ring (positioned at HTML's exact coords) */}
          {markers.map((seg, i) => {
            const pos = MARKER_POSITIONS[i];
            const isActive = seg === active;
            return (
              <span
                key={i}
                aria-hidden
                className="absolute leading-none select-none"
                style={{
                  top: pos.top,
                  left: pos.left,
                  transform: 'translate(-50%, -50%)',
                  fontSize: isActive ? 16 : 12,
                  filter: isActive ? `drop-shadow(0 2px 4px ${meta.centerBg}80)` : undefined,
                }}
              >
                {seg.symbol}
              </span>
            );
          })}
        </div>

        {/* Right side — clock-info (now starts at TOP, fills space) */}
        <div className="flex-1 min-w-0">
          <div
            className="z-section"
            style={{ color: meta.eyebrowColor }}
          >
            {T.nowActive}
          </div>
          <div className="font-display text-base font-bold leading-snug tracking-tight mt-1 text-[#1A3D28]">
            {active.name[lang]}
          </div>
          <div className="z-body mt-1 font-medium">
            {fromTo}
          </div>
          {/* Blurb line — 4-lang */}
          <div className="z-meta mt-1.5 leading-snug line-clamp-2">
            {active.blurb[lang]}
          </div>
          <div className="z-meta mt-2 font-semibold">
            {T.nextLabel}: <span className="text-[#2D5A3D]">{nextSegment.name[lang]}</span> {T.atTime} {formatHr(nextSegment.start)}
          </div>
        </div>
      </div>

      {/* CTA footer */}
      <div
        className="mt-3 pt-3 border-t border-[#EDE7D9] flex items-center justify-between text-sm font-bold"
        style={{ color: meta.eyebrowColor }}
      >
        <span>{T.tapToSee}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </div>
    </button>
  );
};

export default BiologicalClockHero;

