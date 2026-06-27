import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Trash2, Check, AlertTriangle, Volume2, Sparkles, X } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { useSpeechRecognition, SUPPORTED_LANGS, type SpeechLang } from '../hooks/useSpeechRecognition';
// Sir's directive (2026-05-23): Upgraded to Freebuff-built mealAnalyzer v2.
// Replaces simple parseTranscriptToFoods with rich analyzeMeal returning:
//   • Per-item breakdown with confidence + quantity
//   • Glycemic load + level (critical for diabetics)
//   • Book-protocol alignment score
//   • Diabetic safety flag
//   • Bilingual insights + swap suggestions
import { analyzeMeal, type ParsedFoodItem as ParsedMealItem, type MealAnalysis } from '../services/mealAnalyzer';
import { useAppContext } from './AppContext';
import type { Meal } from '../types';

interface VoiceMealLoggerProps {
  onMealLogged: (meal: Partial<Meal>) => void;
}

const VoiceMealLogger: React.FC<VoiceMealLoggerProps> = ({ onMealLogged }) => {
  const speech = useSpeechRecognition('hi-IN');
  const [parsed, setParsed] = useState<ParsedMealItem[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [analysis, setAnalysis] = useState<MealAnalysis | null>(null);

  // Sir's directive (2026-05-23): Read userData for patient-aware analysis
  const { userData } = useAppContext();
  const isHindi = (typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'hi');

  // Parse + analyze whenever transcript changes and listening stops
  useEffect(() => {
    if (!speech.isListening && speech.transcript.trim()) {
      // Derive patient conditions for the analyzer
      const conditions: string[] = [];
      const condStr = (userData?.otherConditions || '').toLowerCase();
      const goal = userData?.goal || '';
      if (/diabetes|diabetic|t2d|pcos|insulin/.test(condStr) || /reverse_diabetes|improve_pcos/.test(goal)) {
        conditions.push('diabetes');
      }
      if (/fatty liver|masld|nafld/.test(condStr) || /reverse_fatty_liver/.test(goal)) {
        conditions.push('fatty_liver');
      }
      if (/pcos|pcod/.test(condStr) || /improve_pcos/.test(goal)) {
        conditions.push('pcos');
      }
      if (/heart|cardiac|cad/.test(condStr) || /improve_heart/.test(goal)) {
        conditions.push('heart');
      }

      // CB-AUDIT-FIX 2026-05-23 + Round 4 audit fix 2026-05-24:
      // dietType mapping. Pescatarian now returns its OWN type (not folded to
      // non_veg) so the chip filter + analyzeMeal can correctly hide chicken/eggs
      // while allowing fish. Previously this voice path let a pescatarian patient
      // log chicken without a diet-compliance warning — Round 4 external audit caught.
      const mapDietType = (): 'heal_from_root' | 'jain' | 'vegetarian' | 'eggetarian' | 'pescatarian' | 'vegan' | 'non_veg' => {
        const t = userData?.dietType;
        const v = userData?.vegetarianMode;
        // dietType primary, most-restrictive first
        if (t === 'jain') return 'jain';
        if (t === 'vegan') return 'vegan';
        if (t === 'heal_from_root') return 'heal_from_root';
        if (t === 'pescatarian') return 'pescatarian';
        if (t === 'vegetarian') {
          if (v === 'eggetarian') return 'eggetarian';
          return 'vegetarian';
        }
        if (t === 'eggetarian') return 'eggetarian';
        if (t === 'non_vegetarian') return 'non_veg';
        if (v === 'eggetarian') return 'eggetarian';
        if (v === 'mixed' || v === 'non_vegetarian') return 'non_veg';
        return 'vegetarian'; // safe default (no eggs/flesh)
      };
      const result = analyzeMeal(speech.transcript, {
        conditions,
        language: isHindi ? 'hi' : 'en',
        dietType: mapDietType(),
      });
      setAnalysis(result);
      setParsed(result.items);
      setShowResults(true);
    }
  }, [speech.isListening, speech.transcript, userData, isHindi]);

  // Backward-compat totals used by handleConfirm below
  const totals = analysis
    ? {
        calories: analysis.totalCalories,
        protein: analysis.totalProtein,
        carbs: analysis.totalCarbs,
        fats: analysis.totalFats,
      }
    : { calories: 0, protein: 0, carbs: 0, fats: 0 };

  const handleConfirm = () => {
    if (parsed.length === 0) return;

    const mealName = parsed.map((p) => p.food.name.en).join(' + ');
    const ingredients = parsed.map((p) => `${p.quantity}× ${p.food.name.en} (${p.food.name.hi})`);

    const meal: Partial<Meal> = {
      name: mealName,
      description: `Logged via voice: "${speech.transcript.trim()}"`,
      calories: Math.round(totals.calories),
      protein: Math.round(totals.protein * 10) / 10,
      carbs: Math.round(totals.carbs * 10) / 10,
      fats: Math.round(totals.fats * 10) / 10,
      ingredients,
      instructions: '',
    };

    onMealLogged(meal);

    // Reset
    speech.reset();
    setParsed([]);
    setShowResults(false);
  };

  const handleCancel = () => {
    speech.reset();
    setParsed([]);
    setShowResults(false);
  };

  const removeItem = (idx: number) => {
    setParsed((prev) => prev.filter((_, i) => i !== idx));
  };

  const adjustQuantity = (idx: number, delta: number) => {
    setParsed((prev) =>
      prev.map((item, i) =>
        i === idx
          ? { ...item, quantity: Math.max(0.25, Math.round((item.quantity + delta) * 4) / 4) }
          : item
      )
    );
  };

  if (!speech.isSupported) {
    return (
      <Card className="tint-rose border-red-200">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-red-900">Voice recognition not supported</p>
              <p className="text-xs text-[#2D5A3D] mt-1">
                Your browser doesn't support voice meal logging. Try Chrome or Edge for the best experience.
              </p>
              <p className="text-xs text-[#2D5A3D] italic mt-1 font-hindi">
                इस browser में voice logging available नहीं है। Chrome या Edge इस्तेमाल करें।
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="tint-lavender border-[#EDE7D9] overflow-hidden relative">
      <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#FDF3DC]/40 to-[#C9963A]/15 blur-3xl pointer-events-none" />
      <CardContent className="relative pt-5 pb-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
            Voice Meal Logger
          </p>
        </div>
        <h2 className="font-display text-lg font-bold text-[#1A3D28]">
          {(typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'hi')
            ? 'Speak Your Meal · बोलकर भोजन Log करें'
            : (typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'te')
            ? 'Speak Your Meal · మాట్లాడి భోజనం Log చేయండి'
            : (typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'kn')
            ? 'Speak Your Meal · ಮಾತನಾಡಿ ಊಟ Log ಮಾಡಿ'
            : 'Speak Your Meal'}
        </h2>
        <p className="text-xs text-[#2D5A3D] mt-1 mb-3">
          {(typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'hi')
            ? 'Mic tap करें और जो खाया वो बोलें। Hindi, English, Telugu या Kannada में बोल सकते हैं।'
            : (typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'te')
            ? 'Mic నొక్కి మీరు తిన్నది చెప్పండి. Telugu, Hindi, English లేదా Kannada లో మాట్లాడవచ్చు.'
            : (typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'kn')
            ? 'Mic ಒತ್ತಿ ತಿಂದದ್ದನ್ನು ಹೇಳಿ. Telugu, Hindi, English ಅಥವಾ Kannada ನಲ್ಲಿ ಮಾತನಾಡಬಹುದು.'
            : 'Tap mic and say what you ate. Speak in Hindi, English, Telugu, or Kannada.'}
        </p>

        {/* Language selector */}
        <div className="mb-3">
          <label htmlFor="voice-lang-select" className="block text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">
            Language{(typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'hi') ? ' / भाषा' : ''}
          </label>
          <select
            id="voice-lang-select"
            name="voiceLang"
            value={speech.lang}
            onChange={(e) => speech.changeLang(e.target.value as SpeechLang)}
            disabled={speech.isListening}
            className="ui-input w-full text-sm"
          >
            {SUPPORTED_LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label} ({l.native})
              </option>
            ))}
          </select>
        </div>

        {/* Mic button */}
        <div className="flex flex-col items-center my-4">
          <button
            onClick={() => {
              // Patch R51 (2026-05-27) — Round 27 S1-H2 offline detection:
              // Browser SpeechRecognition for Hindi/regional Indian languages
              // requires cloud connectivity. Offline → silent failure.
              // Check navigator.onLine BEFORE starting, alert patient.
              if (!speech.isListening && typeof navigator !== 'undefined' && navigator.onLine === false) {
                const msg = (typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'hi')
                  ? 'इंटरनेट नहीं है — voice काम नहीं करेगा. कृपया meal type करें.'
                  : 'No internet — voice not available. Please type your meal instead.';
                alert(msg);
                return;
              }
              speech.isListening ? speech.stop() : speech.start();
            }}
            className={`relative h-20 w-20 rounded-full flex items-center justify-center transition-all duration-300 ${
              speech.isListening
                ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-300/50 scale-110'
                : 'bg-[#2D5A3D] hover:bg-[#1A3D28] shadow-md'
            }`}
          >
            {speech.isListening && (
              <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-30" />
            )}
            {speech.isListening ? (
              <MicOff className="h-9 w-9 text-white relative" />
            ) : (
              <Mic className="h-9 w-9 text-white relative" />
            )}
          </button>
          <p className="text-xs font-semibold text-[#2D5A3D] mt-2">
            {speech.isListening
              ? 'Listening… (tap to stop)'
              : ((typeof window !== 'undefined' && localStorage.getItem('zoro_language') === 'hi')
                  ? 'Tap to speak / बोलें'
                  : 'Tap to speak')}
          </p>
        </div>

        {/* Error */}
        {speech.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
            <p className="text-xs text-red-900">{speech.error}</p>
          </div>
        )}

        {/* Live transcript */}
        {(speech.transcript || speech.interim) && (
          <div className="bg-white/70 border border-[#EDE7D9] rounded-lg p-3 mb-3">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#7A9A82] mb-1 flex items-center gap-1">
              <Volume2 className="h-3 w-3" />
              Transcript
            </p>
            <p className="text-sm text-[#1A3D28]">{speech.transcript}</p>
            {speech.interim && (
              <p className="text-sm text-[#7A9A82] italic">{speech.interim}…</p>
            )}
          </div>
        )}

        {/* Parsed results */}
        {showResults && !speech.isListening && (
          <div className="space-y-3">
            {parsed.length === 0 ? (
              <div className="bg-[#FDF3DC] border border-[#FDF3DC] rounded-lg p-3 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-[#C9963A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#C9963A]">No foods recognized</p>
                  <p className="text-xs text-[#2D5A3D] mt-1">
                    Try again with names like "rice", "dal", "roti", "chicken", "paneer", "salad", "dahi", or in Hindi: चावल, दाल, रोटी, चिकन, पनीर, सलाद, दही।
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  {parsed.map((item, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between p-2.5 rounded-lg border ${
                        item.food.bookAligned
                          ? 'bg-[#E8F2EB] border-[#E8F2EB]'
                          : 'bg-[#FDF3DC] border-[#FDF3DC]'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#1A3D28] truncate">
                          {item.food.name.en}
                          {!item.food.bookAligned && (
                            <span className="ml-1.5 text-[12px] font-bold text-[#C9963A] bg-[#FDF3DC] px-1.5 py-0.5 rounded">
                              not book-aligned
                            </span>
                          )}
                        </p>
                        <p className="text-[12px] text-[#7A9A82]">{item.food.name.hi} · {item.food.servingSize.en}</p>
                        <p className="text-[12px] text-[#7A9A82] mt-0.5">
                          {Math.round(item.food.calories * item.quantity)} kcal ·
                          {' '}{Math.round(item.food.protein * item.quantity * 10) / 10}g P ·
                          {' '}{Math.round(item.food.carbs * item.quantity * 10) / 10}g C ·
                          {' '}{Math.round(item.food.fats * item.quantity * 10) / 10}g F
                        </p>
                      </div>
                      <div className="flex items-center gap-1 ml-2 shrink-0">
                        <button
                          onClick={() => adjustQuantity(idx, -0.25)}
                          className="h-7 w-7 rounded-full bg-[#F7F3EC] border border-[#D5CCB8] hover:bg-[#F7F3EC] text-[#2D5A3D] font-bold"
                        >
                          −
                        </button>
                        <span className="text-xs font-bold text-[#2D5A3D] tabular-nums w-10 text-center">
                          ×{item.quantity}
                        </span>
                        <button
                          onClick={() => adjustQuantity(idx, 0.25)}
                          className="h-7 w-7 rounded-full bg-[#F7F3EC] border border-[#D5CCB8] hover:bg-[#F7F3EC] text-[#2D5A3D] font-bold"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeItem(idx)}
                          className="h-7 w-7 rounded-full bg-[#F7F3EC] border border-red-200 hover:bg-red-50 text-red-600 flex items-center justify-center ml-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="bg-white/80 border border-[#EDE7D9] rounded-lg p-3 grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="text-[12px] font-bold uppercase text-[#7A9A82]">Cal</p>
                    <p className="text-base font-bold text-[#1A3D28] tabular-nums">{Math.round(totals.calories)}</p>
                  </div>
                  <div>
                    <p className="text-[12px] font-bold uppercase text-[#7A9A82]">Protein</p>
                    <p className="text-base font-bold text-[#2D5A3D] tabular-nums">{Math.round(totals.protein)}g</p>
                  </div>
                  <div>
                    <p className="text-[12px] font-bold uppercase text-[#7A9A82]">Carbs</p>
                    <p className="text-base font-bold text-[#C9963A] tabular-nums">{Math.round(totals.carbs)}g</p>
                  </div>
                  <div>
                    <p className="text-[12px] font-bold uppercase text-[#7A9A82]">Fats</p>
                    <p className="text-base font-bold text-[#2D5A3D] tabular-nums">{Math.round(totals.fats)}g</p>
                  </div>
                </div>

                {/* Sir's directive (2026-05-23): Freebuff-powered rich meal analysis */}
                {analysis && (
                  <div className="space-y-2">
                    {/* Quality badges row */}
                    <div className="flex flex-wrap gap-1.5">
                      <span className={`text-[12px] font-bold px-2 py-1 rounded-full border ${
                        analysis.glycemicLevel === 'low' ? 'bg-[#E8F2EB] text-[#2D5A3D] border-[#E8F2EB]'
                        : analysis.glycemicLevel === 'medium' ? 'bg-[#FDF3DC] text-[#C9963A] border-[#FDF3DC]'
                        : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        GL {analysis.glycemicLoad} · {analysis.glycemicLevel}
                      </span>
                      <span className={`text-[12px] font-bold px-2 py-1 rounded-full border ${
                        analysis.bookAlignmentScore >= 70 ? 'bg-[#E8F2EB] text-[#2D5A3D] border-[#E8F2EB]'
                        : analysis.bookAlignmentScore >= 40 ? 'bg-[#FDF3DC] text-[#C9963A] border-[#FDF3DC]'
                        : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        📖 Book {analysis.bookAlignmentScore}/100
                      </span>
                      {!analysis.isDiabeticSafe && (
                        <span className="text-[12px] font-bold px-2 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
                          ⚠️ Not diabetic-safe
                        </span>
                      )}
                      {/* CB-AUDIT-FIX 2026-05-23: Surface dietViolations prominently for Jain/veg/vegan patients */}
                      {analysis.dietViolations && analysis.dietViolations.length > 0 && (
                        <span className="text-[12px] font-bold px-2 py-1 rounded-full bg-red-100 text-red-800 border border-red-300">
                          🚨 Diet conflict
                        </span>
                      )}
                      <span className={`text-[12px] font-bold px-2 py-1 rounded-full border ${
                        analysis.qualityGrade === 'excellent' ? 'bg-[#E8F2EB] text-[#2D5A3D] border-[#E8F2EB]'
                        : analysis.qualityGrade === 'good' ? 'bg-[#E8F2EB] text-[#2D5A3D] border-[#E8F2EB]'
                        : analysis.qualityGrade === 'okay' ? 'bg-[#FDF3DC] text-[#C9963A] border-[#FDF3DC]'
                        : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        Grade: {analysis.qualityGrade.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Insight (natural-language feedback) */}
                    {analysis.insights?.en && (
                      <div className="bg-[#FDF3DC] border border-[#EDE7D9] rounded-lg p-2.5">
                        <p className="text-xs text-[#1A3D28] leading-snug">
                          💡 {isHindi && analysis.insights.hi ? analysis.insights.hi : analysis.insights.en}
                        </p>
                      </div>
                    )}

                    {/* Suggestions (book-protocol swaps) */}
                    {analysis.suggestions && analysis.suggestions.length > 0 && (
                      <div className="bg-[#E8F2EB] border border-[#EDE7D9] rounded-lg p-2.5">
                        <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-1.5">
                          🌿 Better alternatives
                        </p>
                        <ul className="space-y-1">
                          {analysis.suggestions.slice(0, 3).map((s, i) => (
                            <li key={i} className="text-[12px] text-[#1A3D28] leading-snug">
                              <span className="font-semibold">{s.from}</span> → <span className="font-semibold">{s.to}</span>
                              <span className="block text-[#2D5A3D]/80 italic">{s.reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleConfirm}
                    className="ui-button-primary text-sm py-2 flex items-center justify-center gap-1.5"
                  >
                    <Check className="h-4 w-4" />
                    Log this meal
                  </button>
                  <button
                    onClick={handleCancel}
                    className="ui-button-secondary text-sm py-2 flex items-center justify-center gap-1.5"
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tips */}
        {!speech.transcript && !speech.isListening && (
          <div className="mt-3 pt-3 border-t border-[#EDE7D9]">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">
              💡 Examples to say
            </p>
            <ul className="text-xs text-[#2D5A3D] space-y-1">
              <li>"मैंने दो रोटी, दाल और सब्ज़ी खाई"</li>
              <li>"I had paneer with salad and dahi"</li>
              <li>"Two eggs and lemon water"</li>
              <li>"नारियल पानी और बादाम"</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VoiceMealLogger;
