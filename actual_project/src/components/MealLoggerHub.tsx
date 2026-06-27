import React, { useState, useEffect } from 'react';
import { Mic, ScanBarcode, Sparkles, Info } from 'lucide-react';
import type { Meal } from '../types';
import VoiceMealLogger from './VoiceMealLogger';
import BarcodeScanner from './BarcodeScanner';
import { Card, CardContent } from './ui/card';
import { useAppContext } from './AppContext';
import ProtocolFoodGuide from './ProtocolFoodGuide';
// PhotoMealLogger permanently removed (2026-05-21 Cat A) — needed Gemini Vision API. Pro v2 returns it.

// ─────────────────────────────────────────────────────────────────────────────
// MealLoggerHub — Tabbed wrapper around Voice / Photo / Barcode meal loggers.
//
// Per Dr. Srinivas (2026-05-13): "FoodLogger में 4 methods एक साथ दिखते हैं —
// patient को decision fatigue होती है. एक method दिखाओ, बाकी tab में रखो."
//
// User's last-used method is remembered in localStorage so the most-used
// flow is the default landing experience.
// ─────────────────────────────────────────────────────────────────────────────

type LogMethod = 'voice' | 'barcode';
type MLH_Lang = 'en' | 'hi' | 'te' | 'kn';

const LAST_METHOD_KEY = 'zoro:log:lastMethod';

const MLH_T: Record<MLH_Lang, {
  logHeader: string; bannerTitle: string; bannerSub: string;
  errorTitle: string; fontClass: string;
}> = {
  en: {
    logHeader: 'Log Your Meal',
    bannerTitle: 'Pick the fastest method for this meal',
    bannerSub: 'Choose your easiest method. Switch anytime — your last used method is remembered.',
    errorTitle: 'Logging issue', fontClass: '',
  },
  hi: {
    logHeader: 'Log Your Meal · खाना Log करें',
    bannerTitle: 'इस meal के लिए सबसे तेज़ method चुनें',
    bannerSub: 'सबसे आसान method चुनें. कभी भी switch करें — last used याद रहेगा.',
    errorTitle: 'Logging में समस्या', fontClass: 'font-hindi',
  },
  te: {
    logHeader: 'Log Your Meal · భోజనం Log చేయండి',
    bannerTitle: 'ఈ meal కి అత్యంత వేగమైన method ఎంచుకోండి',
    bannerSub: 'సులభమైన method ఎంచుకోండి. ఎప్పుడైనా switch చేయవచ్చు — last used గుర్తుంటుంది.',
    errorTitle: 'Logging సమస్య', fontClass: 'font-telugu',
  },
  kn: {
    logHeader: 'Log Your Meal · ಊಟ Log ಮಾಡಿ',
    bannerTitle: 'ಈ meal ಗಾಗಿ ಅತ್ಯಂತ ವೇಗದ method ಆಯ್ಕೆ ಮಾಡಿ',
    bannerSub: 'ಸುಲಭ method ಆಯ್ಕೆ ಮಾಡಿ. ಯಾವಾಗಲಾದರೂ switch ಮಾಡಬಹುದು — last used ನೆನಪಿರುತ್ತದೆ.',
    errorTitle: 'Logging ಸಮಸ್ಯೆ', fontClass: 'font-kannada',
  },
};

const METHODS: {
  id: LogMethod;
  icon: React.ComponentType<{ className?: string }>;
  label: { en: string; hi: string; te: string; kn: string };
  hint:  { en: string; hi: string; te: string; kn: string };
  accentColor: string;
}[] = [
  {
    id: 'voice',
    icon: Mic,
    label: { en: 'Voice',      hi: 'आवाज़',     te: 'వాయిస్',   kn: 'ಧ್ವನಿ' },
    hint:  { en: 'Fastest — speak any food name', hi: 'सबसे तेज़ — खाने का नाम बोलें', te: 'అతి వేగం — ఆహార పేరు చెప్పండి', kn: 'ಅತ್ಯಂತ ವೇಗ — ಆಹಾರ ಹೆಸರು ಹೇಳಿ' },
    accentColor: '#2D5A3D',
  },
  {
    id: 'barcode',
    icon: ScanBarcode,
    label: { en: 'Barcode',    hi: 'Barcode',   te: 'Barcode',  kn: 'Barcode' },
    hint:  { en: 'For packaged foods with labels', hi: 'पैकेट वाले food के labels', te: 'Package చేసిన foods కోసం', kn: 'Package ಮಾಡಿದ foods ಗಾಗಿ' },
    accentColor: '#2D5A3D',
  },
];

interface Props {
  onMealLogged: (meal: Partial<Meal>) => void;
  isAnalysing: boolean;
  error: string | null;
}

const MealLoggerHub: React.FC<Props> = ({ onMealLogged, isAnalysing, error }) => {
  const lang: MLH_Lang = (() => {
    const s = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
    return (s === 'hi' || s === 'te' || s === 'kn') ? s : 'en';
  })();
  const t = MLH_T[lang];

  // Read userData for diet-aware chip filtering
  const { userData } = useAppContext();

  // CB-AUDIT-FIX 2026-05-23 + Deep-audit S3+A6 fix 2026-05-24:
  // dietType mapping. Pescatarian now returns its OWN type (not folded to
  // non_veg) so chip filter correctly hides chicken/eggs while allowing fish.
  // Most-restrictive wins for collisions.
  const mapDietType = (): 'heal_from_root' | 'jain' | 'vegetarian' | 'eggetarian' | 'pescatarian' | 'vegan' | 'non_veg' => {
    const t = userData?.dietType;
    const v = userData?.vegetarianMode;
    // dietType primary, most-restrictive first
    if (t === 'jain') return 'jain';
    if (t === 'vegan') return 'vegan';
    if (t === 'heal_from_root') return 'heal_from_root';
    if (t === 'pescatarian') return 'pescatarian';
    if (t === 'vegetarian') {
      // Honor vegetarianMode for strict-veg patients who optionally allow eggs
      if (v === 'eggetarian') return 'eggetarian';
      return 'vegetarian';
    }
    if (t === 'eggetarian') return 'eggetarian';
    if (t === 'non_vegetarian') return 'non_veg';
    // Fallback to vegetarianMode if dietType absent
    if (v === 'eggetarian') return 'eggetarian';
    if (v === 'mixed' || v === 'non_vegetarian') return 'non_veg';
    return 'vegetarian'; // safe default (strict veg)
  };
  const derivedDietType = mapDietType();

  const [activeMethod, setActiveMethod] = useState<LogMethod>(() => {
    try {
      const saved = localStorage.getItem(LAST_METHOD_KEY) as LogMethod | null;
      if (saved && ['voice', 'barcode'].includes(saved)) return saved;
    } catch {}
    return 'voice';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LAST_METHOD_KEY, activeMethod);
    } catch {}
  }, [activeMethod]);

  const activeMeta = METHODS.find(m => m.id === activeMethod)!;

  return (
    <div className="space-y-4 max-w-3xl mx-auto px-1">
      {/* Hero banner */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#FDF3DC]">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C9963A]/20 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-5 pb-5">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="h-4 w-4 text-[#C9963A]" />
            <p className={`text-[12px] font-bold uppercase tracking-[0.14em] text-[#C9963A] ${t.fontClass}`}>
              {t.logHeader}
            </p>
          </div>
          <h1 className={`font-display text-xl sm:text-2xl font-bold tracking-tight text-[#C9963A] ${t.fontClass}`}>
            {t.bannerTitle}
          </h1>
          <p className={`text-[12px] text-foreground/70 italic mt-1 ${t.fontClass}`}>
            {t.bannerSub}
          </p>
        </CardContent>
      </Card>

      {/* Segmented control — 3 methods */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#EDE7D9] rounded-[20px]" role="tablist" aria-label="Meal logging method">
        {METHODS.map(m => {
          const Icon = m.icon;
          const active = activeMethod === m.id;
          return (
            <button
              key={m.id}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveMethod(m.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-[20px] transition-all ${
                active
                  ? 'bg-[#F7F3EC] shadow-md scale-[1.02]'
                  : 'text-[#2D5A3D] hover:bg-white/60'
              }`}
              style={active ? { color: m.accentColor } : undefined}
            >
              <Icon className="h-5 w-5" />
              <div className="leading-tight text-center">
                <p className={`text-xs font-bold ${active ? '' : 'text-[#2D5A3D]'} ${t.fontClass}`}>{m.label[lang]}</p>
                {lang !== 'en' && m.label[lang] !== m.label.en && (
                  <p className="text-[11px] italic opacity-50 mt-0.5">{m.label.en}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active method's helper hint */}
      <div className="flex items-start gap-2 px-2">
        <Info className="h-3.5 w-3.5 text-[#7A9A82] mt-0.5 shrink-0" />
        <p className="text-[12px] text-[#2D5A3D] leading-snug">
          <span className={`font-semibold ${t.fontClass}`}>{activeMeta.hint[lang]}</span>
          {lang !== 'en' && activeMeta.hint[lang] !== activeMeta.hint.en && (
            <span className="block italic text-[11px] text-[#7A9A82] mt-0.5">{activeMeta.hint.en}</span>
          )}
        </p>
      </div>

      {/* Active method content */}
      <div role="tabpanel" aria-label={`${activeMeta.label.en} meal logger`}>
        {activeMethod === 'voice' && <VoiceMealLogger onMealLogged={onMealLogged} />}
        {/* Patch R8 ML-C3 fix: pass dietType so Jain/veg/vegan dieters get
            ingredient-violation warning before logging packaged products. */}
        {activeMethod === 'barcode' && <BarcodeScanner onMealLogged={onMealLogged} dietType={derivedDietType} />}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-900 p-3 rounded-lg">
          <p className={`font-semibold text-[13px] ${t.fontClass}`}>{t.errorTitle}</p>
          <p className="text-[12px] mt-0.5">{error}</p>
        </div>
      )}

      {/* Protocol Food Guide — zero API, reads userData, replaces Quick Pick */}
      <div className="pt-2">
        <ProtocolFoodGuide />
      </div>
    </div>
  );
};

export default MealLoggerHub;
