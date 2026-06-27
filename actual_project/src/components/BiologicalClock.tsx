import React, { useEffect, useState } from 'react';
import { Sparkles, Sun, Moon, Activity, Heart } from 'lucide-react';
import { Card, CardContent } from './ui/card';

export type ClockMode = 'modern' | 'vedic' | 'organs' | 'healing';

interface ClockWindow {
  start: number; // 0-24 hour
  end: number;
  color: string;
  name: { en: string; hi: string };
  symbol?: string;
  description?: { en: string; hi: string };
  bookRef?: string;
}

// ─── Modern Circadian Windows ───────────────────────────────────────────────
const MODERN_WINDOWS: ClockWindow[] = [
  { start: 19.5, end: 23.5, color: '#2D5A3D', symbol: '🌙', name: { en: 'Golden Sleep', hi: 'सुनहरी नींद' }, description: { en: 'Endocrine glands enter primary repair cycle. Sleep within this window for full healing.', hi: 'अंतःस्रावी ग्रंथियाँ मुख्य मरम्मत में। पूरा healing पाने के लिए इस window में सोएँ।' }, bookRef: 'Book Ch.8 — 8:30 PM–11:30 PM healing window' },
  { start: 0, end: 4, color: '#2D5A3D', symbol: '💤', name: { en: 'Deep Sleep', hi: 'गहरी नींद' }, description: { en: 'Liver deep repair, toxin processing, bile regeneration. Growth hormone surge.', hi: 'Liver गहरी मरम्मत, toxin सफाई, bile पुनर्जनन। Growth hormone का चरम।' }, bookRef: 'Book Ch.8 — Liver repair 10 PM–2 AM' },
  { start: 4, end: 6, color: '#3D7A52', symbol: '✨', name: { en: 'Pre-Dawn Restoration', hi: 'पूर्व-सूर्योदय पुनर्स्थापना' }, description: { en: 'Cellular rebuild, immune reset. Body finishes its overnight repair.', hi: 'Cellular पुनर्निर्माण, immune reset। शरीर रात की मरम्मत पूरी करता।' } },
  { start: 6, end: 9, color: '#C9963A', symbol: '☀️', name: { en: 'Cortisol Peak', hi: 'Cortisol चरम' }, description: { en: 'Natural wake hormone surge. Best time for morning sunlight + light movement.', hi: 'जागने वाला हार्मोन चरम पर। सुबह की धूप + हल्की गति के लिए सही समय।' } },
  { start: 11, end: 14, color: '#2D5A3D', symbol: '🔥', name: { en: 'Metabolic Peak', hi: 'पाचन चरम' }, description: { en: 'Digestion strongest — eat your largest meal during this window. Insulin sensitivity high.', hi: 'पाचन सबसे मज़बूत — सबसे बड़ा भोजन इसी समय। Insulin sensitivity अधिक।' } },
  { start: 14, end: 17, color: '#2D5A3D', symbol: '🧠', name: { en: 'Mental Peak', hi: 'मानसिक चरम' }, description: { en: 'Cognitive performance peaks. Best for focused work and decision-making.', hi: 'मानसिक प्रदर्शन का चरम। एकाग्र काम और निर्णय के लिए सर्वश्रेष्ठ।' } },
  { start: 17, end: 19.5, color: '#C9963A', symbol: '🌅', name: { en: 'Dusk Wind-Down', hi: 'संध्या विश्राम' }, description: { en: 'Cortisol falling, melatonin rising. Light dinner, dim screens, calm activities.', hi: 'Cortisol गिर रहा, melatonin बढ़ रहा। हल्का dinner, screen कम, शांत गतिविधि।' } },
];

// ─── Vedic Dinacharya ───────────────────────────────────────────────────────
const VEDIC_WINDOWS: ClockWindow[] = [
  { start: 4, end: 5.5, color: '#C9963A', symbol: '🕉️', name: { en: 'Brahma Muhurta', hi: 'ब्रह्म मुहूर्त' }, description: { en: 'Pre-dawn — ideal for meditation, yoga, prayer. Mind is clearest now.', hi: 'सूर्योदय से पहले — ध्यान, योग, प्रार्थना के लिए सर्वश्रेष्ठ। मन सबसे स्पष्ट।' } },
  { start: 6, end: 10, color: '#51936A', symbol: '🌿', name: { en: 'Kapha Time', hi: 'कफ काल' }, description: { en: 'Slow, steady morning energy. Light breakfast acceptable.', hi: 'धीमी, स्थिर सुबह की ऊर्जा। हल्का breakfast।' } },
  { start: 10, end: 14, color: '#C9963A', symbol: '🔥', name: { en: 'Pitta Time (Main Meal)', hi: 'पित्त काल (मुख्य भोजन)' }, description: { en: 'Strongest digestive fire — main meal of the day here.', hi: 'सबसे मज़बूत पाचक अग्नि — दिन का मुख्य भोजन यहाँ।' } },
  { start: 14, end: 18, color: '#51936A', symbol: '🌬️', name: { en: 'Vata Time', hi: 'वात काल' }, description: { en: 'Creative, social, light activity. Mental work peak.', hi: 'रचनात्मक, सामाजिक, हल्की गति। मानसिक काम का चरम।' } },
  { start: 18, end: 22, color: '#3D7A52', symbol: '🌙', name: { en: 'Kapha Evening (Sleep)', hi: 'कफ संध्या (निद्रा)' }, description: { en: 'Wind down. Light dinner before 8 PM. Prepare for sleep.', hi: 'विश्राम। 8 बजे से पहले हल्का dinner। सोने की तैयारी।' } },
];

// ─── Healing Timing Clock (Book Protocol Daily Rituals) ────────────────────
// The 4th clock — patient's daily healing rituals from Dr. Srinivas's protocol.
// Each window = a specific book-protocol moment in the day's healing rhythm.
export const HEALING_WINDOWS: ClockWindow[] = [
  { start: 0, end: 4, color: '#1A3D28', symbol: '💤', name: { en: 'Deep Sleep · Liver Repair', hi: 'गहरी नींद · Liver मरम्मत' }, description: { en: 'Liver peak detox 1–3 AM. Fatty liver reverses here — IF you sleep before 10 PM.', hi: 'Liver detox का चरम 1–3 AM. Fatty liver यहाँ reverse होता — अगर 10 बजे से पहले सोएँ.' }, bookRef: 'Book Ch.8' },
  { start: 4, end: 5.5, color: '#C9963A', symbol: '🕉️', name: { en: 'Brahma Muhurta', hi: 'ब्रह्म मुहूर्त' }, description: { en: 'Pre-dawn — meditation, pranayama, prayer. Mind clearest now.', hi: 'सूर्योदय से पहले — ध्यान, प्राणायाम, प्रार्थना. मन सबसे स्पष्ट.' } },
  { start: 5.5, end: 7, color: '#C9963A', symbol: '🌅', name: { en: 'Waking Window', hi: 'जागृति' }, description: { en: 'Ash gourd juice OR RO water with mineral drops on waking. Bowel cleanse window.', hi: 'राख कद्दू का रस / RO पानी + mineral drops उठते ही. पेट साफ़ी window.' }, bookRef: 'Book Ch.12' },
  { start: 7, end: 9, color: '#2D5A3D', symbol: '🥛', name: { en: 'Morning Protein Window', hi: 'सुबह protein window' }, description: { en: 'Probiotic milk OR zero-carb breakfast. Stomach is strongest now.', hi: 'Probiotic milk या Zero-Carb breakfast. पेट सबसे मज़बूत.' }, bookRef: 'Book Ch.12' },
  { start: 9, end: 10.5, color: '#C9963A', symbol: '☀️', name: { en: 'Sunlight + Movement', hi: 'धूप + गति' }, description: { en: '20–30 min direct sunlight for Vitamin D + cortisol reset. Light walk.', hi: '20–30 मिनट सूर्य रोशनी = Vitamin D + cortisol reset. हल्की walk.' } },
  { start: 10.5, end: 12, color: '#3D7A52', symbol: '🍋', name: { en: 'Liquid Phase', hi: 'द्रव चरण' }, description: { en: 'Buttermilk, lemon water, or mineral drops. Gut healing — no solid food for 4 hrs.', hi: 'छाछ, नींबू पानी, या mineral drops. आँत healing — 4 घंटे ठोस भोजन नहीं.' } },
  { start: 12, end: 14, color: '#C9963A', symbol: '🍽️', name: { en: 'Pitta Lunch Window', hi: 'पित्त लंच (मुख्य भोजन)' }, description: { en: 'Biggest meal of the day. 20% millet + 70% veg + protein. Digestion peak.', hi: 'दिन का सबसे बड़ा भोजन. 20% बाजरा + 70% सब्जी + प्रोटीन. पाचन चरम.' }, bookRef: 'Book Ch.9' },
  { start: 14, end: 15, color: '#2D5A3D', symbol: '🚶', name: { en: 'Post-Lunch Walk', hi: 'दोपहर के बाद walk' }, description: { en: '15 min gentle walk. Drops post-prandial glucose 20–30%.', hi: '15 मिनट हल्की walk. खाने के बाद glucose 20–30% कम होता.' }, bookRef: 'Book Ch.10' },
  { start: 15, end: 17, color: '#2D5A3D', symbol: '💧', name: { en: 'Hydration Window', hi: 'जल window' }, description: { en: 'Mineral drops + water generously. Kidney filtration peak coming.', hi: 'Mineral drops + पानी भरपूर. Kidney filter चरम आ रहा.' } },
  { start: 17, end: 18, color: '#2D5A3D', symbol: '🍵', name: { en: 'Green Kashay', hi: 'हरी कषाय' }, description: { en: 'Tulsi + mint + curry leaves + ginger + black pepper. Therapeutic phytonutrients.', hi: 'तुलसी + पुदीना + करी पत्ता + अदरक + काली मिर्च. Therapeutic phytonutrients.' }, bookRef: 'Book Ch.6' },
  { start: 18, end: 20, color: '#C9963A', symbol: '🍲', name: { en: 'Light Dinner (Zero-Grain)', hi: 'हल्का डिनर (no grain)' }, description: { en: 'Before 8 PM. Protein + steamed greens. Liver repair begins at 10 PM — clear before.', hi: '8 बजे से पहले. प्रोटीन + उबली पत्तेदार सब्जी. Liver repair 10 बजे — पहले पच जाए.' }, bookRef: 'Book Ch.9' },
  { start: 20, end: 22, color: '#2D5A3D', symbol: '📵', name: { en: 'Screen Wind-Down', hi: 'Screen विश्राम' }, description: { en: 'No screens 1 hour before bed. Read, journal, or sit in dim light.', hi: 'सोने से 1 घंटा पहले screen नहीं. पढ़ें, journal लिखें, या मद्धम light में बैठें.' } },
  { start: 22, end: 24, color: '#2D5A3D', symbol: '🌙', name: { en: 'Golden Sleep Window', hi: 'सुनहरी नींद window' }, description: { en: 'Sleep by 10 PM. Endocrine + liver enter their primary repair cycle.', hi: '10 बजे तक सोएँ. अंतःस्रावी + Liver मुख्य मरम्मत में.' }, bookRef: 'Book Ch.8' },
];

// ─── TCM Organ Clock + Book's Specific Repair Windows ───────────────────────
// 12 two-hour organ windows aligned with traditional Chinese medicine,
// cross-referenced with the book's stated repair times.
const ORGAN_WINDOWS: ClockWindow[] = [
  {
    start: 23, end: 25, color: '#C9963A',
    name: { en: 'Gallbladder', hi: 'पित्ताशय' },
    symbol: '💛',
    description: { en: 'Bile storage + fat-metabolism prep. Avoid late-night fatty meals.', hi: 'Bile भंडारण + वसा-metabolism तैयारी। देर रात तला भोजन न लें।' },
  },
  {
    start: 1, end: 3, color: '#2D5A3D',
    name: { en: 'Liver — Deep Repair', hi: 'Liver — गहरी मरम्मत' },
    symbol: '🍃',
    description: { en: 'Peak liver detox. Fatty liver reverses here ONLY if you sleep before 10 PM.', hi: 'Liver detox का चरम। 10 बजे से पहले सोने पर ही Fatty Liver reverse होता है।' },
    bookRef: 'Book Ch.8 — "Liver\'s deepest repair begins at 10 PM" (10 PM–2 AM)',
  },
  {
    start: 3, end: 5, color: '#3D7A52',
    name: { en: 'Lung', hi: 'फेफड़े' },
    symbol: '🫁',
    description: { en: 'Respiratory restoration, oxygen exchange peak. Best for breathwork on waking.', hi: 'श्वसन पुनर्स्थापना। उठने पर pranayama / breathwork सर्वोत्तम।' },
  },
  {
    start: 5, end: 7, color: '#C9963A',
    name: { en: 'Large Intestine', hi: 'बड़ी आँत' },
    symbol: '🌀',
    description: { en: 'Bowel movement window. Drink Ash Gourd juice or warm water to support.', hi: 'पेट साफ़ करने का समय। राख कद्दू रस / गुनगुना पानी मदद करता।' },
    bookRef: 'Book Ch.12 — first daily detox act',
  },
  {
    start: 7, end: 9, color: '#2D5A3D',
    name: { en: 'Stomach', hi: 'पेट' },
    symbol: '🥣',
    description: { en: 'Morning protein window opens. Probiotic Milk or Zero-Carb breakfast.', hi: 'सुबह protein window। Probiotic Milk या Zero-Carb नाश्ता।' },
    bookRef: 'Book Ch.12 — Morning protein',
  },{ start: 9, end: 11, color: '#C9963A',
    name: { en: 'Spleen / Pancreas', hi: 'तिल्ली / अग्न्याशय' },
    symbol: '🌾',
    description: { en: 'Insulin sensitivity peak. Body uses food efficiently. Avoid sugar/refined carbs here.', hi: 'Insulin sensitivity का चरम। शरीर भोजन कुशलता से उपयोग करता। यहाँ चीनी/refined carbs न लें।' },
  },{ start: 11, end: 13, color: '#C9963A',
    name: { en: 'Heart', hi: 'हृदय' },
    symbol: '❤️',
    description: { en: 'Peak cardiovascular function. Best window for moderate physical exertion + main meal.', hi: 'हृदय कार्य चरम। मध्यम व्यायाम + मुख्य भोजन।' },
  },
  {
    start: 13, end: 15, color: '#3D7A52',
    name: { en: 'Small Intestine', hi: 'छोटी आँत' },
    symbol: '🌿',
    description: { en: 'Nutrient absorption peak. Lunch eaten earlier is digested here.', hi: 'पोषण अवशोषण चरम। पहले खाया lunch यहाँ पचता।' },
  },
  {
    start: 15, end: 17, color: '#2D5A3D',
    name: { en: 'Bladder', hi: 'मूत्राशय' },
    symbol: '💧',
    description: { en: 'Fluid balance + toxin filtration. Drink water + mineral drops generously.', hi: 'तरल संतुलन + toxin filter। पानी + mineral drops भरपूर लें।' },
  },
  {
    start: 17, end: 19, color: '#C9963A',
    name: { en: 'Kidney', hi: 'गुर्दा' },
    symbol: '🫘',
    description: { en: 'Kidney filtration peak. Coconut water, potassium-rich juices ideal.', hi: 'Kidney filter चरम। नारियल पानी, potassium रस।' },
  },
  {
    start: 19, end: 21, color: '#F0C96B',
    name: { en: 'Pericardium', hi: 'हृदय आवरण' },
    symbol: '💗',
    description: { en: 'Heart\'s outer layer. Time for emotional connection, gratitude, gentle company.', hi: 'हृदय की बाहरी परत। भावनात्मक जुड़ाव, कृतज्ञता का समय।' },
  },{ start: 21, end: 23, color: '#2D5A3D',
    name: { en: 'Endocrine / Triple Heater', hi: 'अंतःस्रावी' },
    symbol: '🔱',
    description: { en: 'Hormone regulation + lymphatic flow. Sleep window opens — Golden Sleep activates.', hi: 'हार्मोन नियमन + lymphatic flow। नींद window खुलती — Golden Sleep सक्रिय।' },
    bookRef: 'Book Ch.8 — endocrine repair begins',
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────
const polarToCartesian = (cx: number, cy: number, radius: number, angleDeg: number) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
};

const arcPath = (cx: number, cy: number, rOuter: number, rInner: number, startHour: number, endHour: number) => {
  // Normalize end hours that wrap past 24
  const effectiveEnd = endHour > 24 ? endHour - 24 : endHour;
  let s = startHour;
  let e = effectiveEnd;
  // If end < start (wraps midnight), split into two arcs by drawing through 24
  if (e <= s) e = s + (24 - s) + e;

  const startAngle = (s / 24) * 360;
  const endAngle = (e / 24) * 360;
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  const o1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const o2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const i1 = polarToCartesian(cx, cy, rInner, endAngle);
  const i2 = polarToCartesian(cx, cy, rInner, startAngle);
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${o2.x} ${o2.y}`,
    `L ${i1.x} ${i1.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${i2.x} ${i2.y}`,
    'Z',
  ].join(' ');
};

const matchesActive = (w: ClockWindow, hours: number): boolean => {
  // Handle wrap-around (e.g., 23-25 = 23:00 → 01:00 next day)
  if (w.end > 24) {
    const end = w.end - 24;
    return hours >= w.start || hours < end;
  }
  if (w.start < w.end) return hours >= w.start && hours < w.end;
  return hours >= w.start || hours < w.end;
};

const formatTime = (h: number): string => {
  const hh = h >= 24 ? h - 24 : h;
  const hour = Math.floor(hh);
  const min = Math.round((hh - hour) * 60);
  return `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
};

// ─── Component ──────────────────────────────────────────────────────────────
interface BiologicalClockProps {
  /** Initial mode to display. Defaults to 'organs'. */
  initialMode?: ClockMode;
}

const BiologicalClock: React.FC<BiologicalClockProps> = ({ initialMode = 'organs' }) => {
  // Default to caller's choice (allows opening from a specific clock slide)
  const [mode, setMode] = useState<ClockMode>(initialMode);
  const [now, setNow] = useState(new Date());
  const [selectedOrgan, setSelectedOrgan] = useState<ClockWindow | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const cx = 175;
  const cy = 175;
  const rOuter = 155;
  const rInner = 100;
  const rSymbol = (rOuter + rInner) / 2; // Position of organ/symbol emoji

  const windows =
    mode === 'modern' ? MODERN_WINDOWS :
    mode === 'vedic'  ? VEDIC_WINDOWS  :
    mode === 'healing' ? HEALING_WINDOWS :
    ORGAN_WINDOWS;

  // Live time hand
  const hours = now.getHours() + now.getMinutes() / 60;
  const handAngle = (hours / 24) * 360;
  const handTip = polarToCartesian(cx, cy, rOuter - 10, handAngle);
  const timeLabel = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const activeWindow = windows.find((w) => matchesActive(w, hours));

  const _bcLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
  const bcIsTeluguUser = _bcLang === 'te';
  const bcIsKannadaUser = _bcLang === 'kn';

  // Title per mode
  const modeTitle = {
    modern: { en: 'Circadian Rhythm', hi: 'दिनचर्या', te: 'సర్కాడియన్ లయ', kn: 'ಸರ್ಕೇಡಿಯನ್ ಲಯ' },
    vedic: { en: 'Ayurvedic Dinacharya', hi: 'आयुर्वेदिक दिनचर्या', te: 'ఆయుర్వేదిక దినచర్య', kn: 'ಆಯುರ್ವೇದಿಕ ದಿನಚರ್ಯ' },
    organs: { en: 'Body Organ Clock', hi: 'अंग घड़ी', te: 'అంగ గడియారం', kn: 'ಅಂಗ ಗಡಿಯಾರ' },
    healing: { en: 'Healing Timing · Book Protocol', hi: 'Healing समय · पुस्तक प्रोटोकॉल', te: 'Healing సమయం · పుస్తక Protocol', kn: 'Healing ಸಮಯ · ಪುಸ್ತಕ Protocol' },
  }[mode];

  return (
    <Card className="style={{ background: 'var(--cream)' }} border-[#EDE7D9] overflow-hidden relative">
      {/* Decorative ambient glow */}
      <div className="absolute -top-10 -right-6 w-48 h-48 rounded-full bg-gradient-to-br from-[#E8F2EB]/60 to-[#FDF3DC]/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-8 w-56 h-56 rounded-full bg-gradient-to-br from-[#E8F2EB]/30 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />

      <CardContent className="relative pt-5 pb-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                {modeTitle.en}
              </p>
            </div>
            <h2 className="font-display text-lg font-bold text-[#1A3D28]">
              Body Clock{' '}
              <span className="text-xs text-[#2D5A3D] font-normal">
                · {bcIsTeluguUser ? <span className="font-telugu">{modeTitle.te}</span> : bcIsKannadaUser ? <span className="font-kannada">{modeTitle.kn}</span> : modeTitle.hi}
              </span>
            </h2>
          </div>
          {/* Mode toggle REMOVED per Sir's instruction —
              each slide locks to its own clock; patient swipes Dashboard slider to switch */}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Clock SVG */}
          <div className="relative shrink-0">
            <svg width="350" height="350" viewBox="0 0 350 350">
              <defs>
                {/* Gradient for active organ glow */}
                <radialGradient id="activeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={activeWindow?.color || '#2D5A3D'} stopOpacity="0.4" />
                  <stop offset="100%" stopColor={activeWindow?.color || '#2D5A3D'} stopOpacity="0" />
                </radialGradient>
                {/* Subtle face shading */}
                <radialGradient id="clockFace" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
                </radialGradient>
              </defs>

              {/* Soft face background */}
              <circle cx={cx} cy={cy} r={rOuter + 8} fill="url(#clockFace)" />

              {/* Ambient glow around active window */}
              {activeWindow && (
                <circle cx={cx} cy={cy} r={rOuter + 15} fill="url(#activeGlow)" />
              )}

              {/* Outer + inner rings */}
              <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="#EDE7D9" strokeWidth={1.5} />
              <circle cx={cx} cy={cy} r={rInner} fill="none" stroke="#EDE7D9" strokeWidth={1} />

              {/* Window arcs — clickable in all modes */}
              {windows.map((w, i) => {
                const isActive = activeWindow === w;
                return (
                  <path
                    key={i}
                    d={arcPath(cx, cy, rOuter, rInner, w.start, w.end)}
                    fill={w.color}
                    opacity={isActive ? 0.95 : 0.55}
                    stroke="white"
                    strokeWidth={2}
                    style={{
                      transition: 'opacity 0.5s ease',
                      cursor: 'pointer',
                      filter: isActive ? 'brightness(1.05) saturate(1.1)' : undefined,
                    }}
                    onClick={() => setSelectedOrgan(w)}
                  />
                );
              })}

              {/* Symbols inside arcs — for all modes that have symbols */}
              {windows.map((w, i) => {
                if (!w.symbol) return null;
                const startNorm = w.start;
                const endNorm = w.end > 24 ? w.end - 24 + 24 : w.end;
                const midHour = (startNorm + endNorm) / 2;
                const angle = (midHour / 24) * 360;
                const pos = polarToCartesian(cx, cy, rSymbol, angle);
                const isActive = activeWindow === w;
                return (
                  <g key={`sym-${i}`} style={{ pointerEvents: 'none' }}>
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isActive ? 17 : 14}
                      fill="white"
                      opacity={0.95}
                      style={{ transition: 'r 0.5s ease', filter: isActive ? `drop-shadow(0 0 6px ${w.color}88)` : undefined }}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 5}
                      textAnchor="middle"
                      fontSize={isActive ? 19 : 15}
                      style={{ transition: 'font-size 0.5s ease' }}
                    >
                      {w.symbol}
                    </text>
                  </g>
                );
              })}

              {/* Hour markers */}
              {Array.from({ length: 24 }).map((_, h) => {
                const angle = (h / 24) * 360;
                const inner = polarToCartesian(cx, cy, rOuter, angle);
                const outer = polarToCartesian(cx, cy, rOuter + 5, angle);
                const isMajor = h % 6 === 0;
                return (
                  <g key={h}>
                    <line
                      x1={inner.x}
                      y1={inner.y}
                      x2={outer.x}
                      y2={outer.y}
                      stroke={isMajor ? '#4A4A4A' : '#EDE7D9'}
                      strokeWidth={isMajor ? 2.5 : 1}
                    />
                    {isMajor && (() => {
                      const labelPos = polarToCartesian(cx, cy, rOuter + 16, angle);
                      return (
                        <text
                          x={labelPos.x}
                          y={labelPos.y + 4}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="bold"
                          fill="#4A4A4A"
                        >
                          {h === 0 ? '24' : h}
                        </text>
                      );
                    })()}
                  </g>
                );
              })}

              {/* Live time hand */}
              <line
                x1={cx}
                y1={cy}
                x2={handTip.x}
                y2={handTip.y}
                stroke="#C9963A"
                strokeWidth={3}
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 1px 2px rgba(201, 150, 58, 0.4))' }}
              />
              <circle cx={cx} cy={cy} r={7} fill="#C9963A" />
              <circle cx={cx} cy={cy} r={3} fill="#ffffff" />

              {/* Center label */}
              {(() => {
                const centerLabel =
                  mode === 'modern'  ? 'CIRCADIAN' :
                  mode === 'vedic'   ? 'दिनचर्या'    :
                  mode === 'healing' ? 'HEALING'   :
                  'ORGAN CLOCK';
                return (
                  <>
                    <text x={cx} y={cy - 40} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#7A7A7A" letterSpacing="2">
                      {centerLabel}
                    </text>
                    <text x={cx} y={cy + 42} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#4A4A4A">
                      {timeLabel}
                    </text>
                  </>
                );
              })()}
            </svg>
          </div>

          {/* Right side: Active window detail card + scrollable legend below */}
          <div className="flex-1 w-full space-y-2">
            {(selectedOrgan || activeWindow) && (
              <ActiveOrganCard organ={selectedOrgan || activeWindow!} isCurrentlyActive={!selectedOrgan} hours={hours} />
            )}

            <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] pt-1">
              {mode === 'organs' ? 'All 12 Organs' : mode === 'modern' ? 'All Windows' : 'All Periods'}
            </p>
            <div className={mode === 'organs' ? 'max-h-44 overflow-y-auto space-y-1 pr-1' : 'space-y-1'}>
              {windows.map((w, i) => {
                const isActive = activeWindow === w;
                const isSelected = selectedOrgan === w;
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedOrgan(w)}
                    className={`w-full flex items-center justify-between p-1.5 rounded-md transition-all text-left ${
                      isSelected
                        ? 'bg-[#F7F3EC] shadow-md border-2'
                        : isActive
                        ? 'bg-[#F7F3EC] shadow-sm border border-[#D5CCB8]'
                        : 'bg-white/40 hover:bg-white/70 border border-transparent'
                    }`}
                    style={isSelected ? { borderColor: w.color } : undefined}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {w.symbol && (
                        <span className="text-base shrink-0">{w.symbol}</span>
                      )}
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: w.color, opacity: isActive ? 1 : 0.7 }}
                      />
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[#1A3D28] truncate">{w.name.en}</p>
                      </div>
                    </div>
                    <div className="text-right ml-2 shrink-0">
                      <p className="text-[12px] font-mono text-[#2D5A3D]">
                        {formatTime(w.start)}–{formatTime(w.end)}
                      </p>
                      {isActive && (
                        <p className="text-[12px] font-bold uppercase" style={{ color: w.color }}>
                          ● now
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer caption — book-aligned wisdom per mode */}
        <div className="mt-3 pt-3 border-t border-[#EDE7D9]">
          <p className="text-[12px] text-center text-[#2D5A3D] italic">
            {mode === 'organs' && '✨ Every organ has its window. Tap any organ to see peak hours, healing focus, and book reference.'}
            {mode === 'vedic' && '🕉️ आयुर्वेदिक दिनचर्या — पित्त काल (10 AM–2 PM) में मुख्य भोजन। ब्रह्म मुहूर्त ध्यान के लिए श्रेष्ठ।'}
            {mode === 'modern' && '🌙 Modern circadian science — Golden Sleep window 7:30–11:30 PM is the body\'s prime hormonal repair time.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

// ─── Active Organ Card ──────────────────────────────────────────────────────
const ActiveOrganCard: React.FC<{ organ: ClockWindow; isCurrentlyActive: boolean; hours: number }> = ({ organ, isCurrentlyActive, hours }) => {
  // Compute mins left in this organ window
  const startNorm = organ.start;
  const endNorm = organ.end > 24 ? organ.end - 24 : organ.end;
  let minsRemaining = 0;
  if (matchesActive(organ, hours)) {
    let remainingHours: number;
    if (endNorm <= startNorm) {
      // wraps midnight
      remainingHours = hours < endNorm ? endNorm - hours : 24 - hours + endNorm;
    } else {
      remainingHours = endNorm - hours;
    }
    minsRemaining = Math.max(0, Math.round(remainingHours * 60));
  }

  // Sir's UX (2026-05-22): Premium gradient panel for the active/selected window.
  // Stronger vivid color band + gradient icon badge + glassmorphic info row.
  const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
  const _acLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
  const isTeluguUser = _acLang === 'te';
  const isKannadaUser = _acLang === 'kn';

  return (
    <div
      className="rounded-[20px] p-4 border shadow-md relative overflow-hidden"
      style={{
        borderColor: `${organ.color}55`,
        background: `linear-gradient(135deg, ${organ.color}22 0%, #ffffff 55%, ${organ.color}18 100%)`,
      }}
    >
      {/* Decorative blurred glow in corner */}
      <div
        className="absolute -top-8 -right-6 w-32 h-32 rounded-full blur-2xl pointer-events-none"
        style={{ background: `radial-gradient(circle, ${organ.color}40 0%, transparent 70%)` }}
      />
      {/* Large faint emoji */}
      <div className="absolute -top-2 -right-1 text-3xl sm:text-6xl opacity-15 select-none pointer-events-none">
        {organ.symbol}
      </div>
      <div className="relative">
        {/* Header row — gradient icon badge + status chip + name */}
        <div className="flex items-center gap-2.5 mb-2">
          {/* Premium gradient icon badge holding the symbol */}
          <div
            className="h-11 w-11 rounded-[20px] flex items-center justify-center shadow-sm shrink-0"
            style={{ background: `linear-gradient(135deg, ${organ.color}, ${organ.color}cc)` }}
          >
            <span className="text-xl sm:text-2xl drop-shadow-sm">{organ.symbol}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-white text-[12px] font-bold uppercase tracking-wider shadow-sm mb-0.5" style={{ background: organ.color }}>
              {isCurrentlyActive ? '✨ Active Now' : '👆 Selected'}
            </div>
            <h3 className="text-base font-bold text-[#1A3D28] leading-tight">{organ.name.en}</h3>
            {isHindiUser && (
              <p className="text-[12px] text-[#2D5A3D] italic font-hindi">{organ.name.hi}</p>
            )}
            {isTeluguUser && (organ.name as any).te && (
              <p className="text-[12px] text-[#2D5A3D] italic font-telugu">{(organ.name as any).te}</p>
            )}
            {isKannadaUser && (organ.name as any).kn && (
              <p className="text-[12px] text-[#2D5A3D] italic font-kannada">{(organ.name as any).kn}</p>
            )}
          </div>
        </div>

        {/* Time chip + remaining */}
        <div className="flex items-center justify-between gap-2 mt-3 mb-2">
          <span className="text-[12px] font-bold font-mono text-[#1A3D28] bg-white/90 px-2.5 py-1 rounded-lg border border-white shadow-sm">
            🕐 {formatTime(organ.start)} – {formatTime(organ.end)}
          </span>
          {isCurrentlyActive && minsRemaining > 0 && (
            <span className="text-[12px] font-bold px-2 py-1 rounded-full text-white shadow-sm" style={{ background: organ.color }}>
              {minsRemaining} min remaining
            </span>
          )}
        </div>

        {/* Description glass card */}
        {organ.description && (
          <div className="bg-white/85 backdrop-blur-sm rounded-[20px] p-2.5 border border-white shadow-sm mt-2">
            <p className="text-xs text-[#1A3D28] leading-snug">{organ.description.en}</p>
            {isHindiUser && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1 leading-snug font-hindi">{organ.description.hi}</p>
            )}
            {isTeluguUser && (organ.description as any).te && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1 leading-snug font-telugu">{(organ.description as any).te}</p>
            )}
            {isKannadaUser && (organ.description as any).kn && (
              <p className="text-[12px] text-[#2D5A3D] italic mt-1 leading-snug font-kannada">{(organ.description as any).kn}</p>
            )}
          </div>
        )}

        {/* Book reference chip */}
        {organ.bookRef && (
          <div className="inline-flex items-start gap-1.5 mt-2 text-[12px] text-[#1A3D28] bg-[#E8F2EB] px-2 py-1 rounded-md border border-[#EDE7D9]">
            <span className="shrink-0">📖</span>
            <span className="italic font-semibold">{organ.bookRef}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default BiologicalClock;
