import React, { useState, useMemo } from 'react';
import { X, ArrowLeftRight, Clock, ChefHat, Ban, Sparkles } from 'lucide-react';
import { findSwapCandidates, type SwapReason, type SwapPatientContext } from '../utils/recipeSwap';
import type { LibraryRecipe } from '../data/recipeLibrary';
import { getCuisine } from '../data/cuisines';

// ─────────────────────────────────────────────────────────────────────────────
// SwapBottomSheet — Bilingual recipe swap UI.
//
// Flow:
//   1. Header shows current recipe (the one being swapped away from)
//   2. Reason picker (5 options, can skip)
//   3. Alternatives carousel (5 clinically-safe candidates)
//   4. Power options: blocklist add, never show again
// ─────────────────────────────────────────────────────────────────────────────

interface SwapBottomSheetProps {
  current: LibraryRecipe;
  patient: SwapPatientContext;
  onClose: () => void;
  onPick: (newRecipe: LibraryRecipe, reason: SwapReason) => void;
  onBlocklist?: (recipeId: string) => void;
}

const REASON_OPTIONS: { id: SwapReason; en: string; hi: string; te: string; kn: string; icon: string }[] = [
  { id: 'taste_dislike',       en: "Don't like taste",        hi: 'Taste नहीं पसंद',        te: 'రుచి నచ్చలేదు',          kn: 'ರುಚಿ ಇಷ್ಟವಿಲ್ಲ',           icon: '😋' },
  { id: 'ingredient_missing',  en: 'Ingredient unavailable',  hi: 'सामग्री नहीं मिल रही',     te: 'పదార్థం దొరకడం లేదు',    kn: 'ಪದಾರ್ಥ ಸಿಗುತ್ತಿಲ್ಲ',         icon: '🛒' },
  { id: 'want_variety',        en: 'Want variety today',      hi: 'आज कुछ और try करना है',    te: 'ఈరోజు వేరేది ప్రయత్నించాలి', kn: 'ಇಂದು ಬೇರೆ ಬೇಕು',         icon: '🌈' },
  { id: 'too_time_consuming',  en: 'Need quicker option',      hi: 'जल्दी बनने वाली चाहिए',    te: 'త్వరగా చేయగలిగేది కావాలి', kn: 'ಬೇಗ ಮಾಡುವಂಥದ್ದು ಬೇಕು',   icon: '⏱' },
  { id: 'allergy',             en: 'Allergy / sensitivity',   hi: 'एलर्जी / sensitivity',     te: 'అలెర్జీ / sensitivity',  kn: 'ಅಲರ್ಜಿ / sensitivity',    icon: '⚠' },
];

const _sbsLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _sbsLang === 'hi';
const isTeluguUser: boolean = _sbsLang === 'te';
const isKannadaUser: boolean = _sbsLang === 'kn';

export const SwapBottomSheet: React.FC<SwapBottomSheetProps> = ({
  current,
  patient,
  onClose,
  onPick,
  onBlocklist,
}) => {
  const [step, setStep] = useState<'reason' | 'alternatives'>('reason');
  const [reason, setReason] = useState<SwapReason>('unspecified');

  const { candidates, warnings } = useMemo(
    () =>
      step === 'alternatives'
        ? findSwapCandidates({ current, reason, patient, limit: 5 })
        : { candidates: [], warnings: [] },
    [step, reason, current, patient],
  );

  const handlePickReason = (r: SwapReason) => {
    setReason(r);
    setStep('alternatives');
  };

  const handleSkipReason = () => {
    setReason('unspecified');
    setStep('alternatives');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="swap-sheet-title"
    >
      <div
        className="bg-[#F7F3EC] rounded-t-[20px] sm:rounded-[20px] shadow-2xl w-full sm:max-w-lg max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="h-1.5 w-12 rounded-full bg-[#D5CCB8]" aria-hidden />
        </div>

        {/* Header */}
        <div className="px-5 pt-3 pb-4 border-b border-[#EDE7D9] relative">
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-[#EDE7D9]"
          >
            <X className="h-5 w-5 text-[#7A9A82]" />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <ArrowLeftRight className="h-4 w-4 text-[#2D5A3D]" />
            <p
              id="swap-sheet-title"
              className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]"
            >
              Swap This Recipe{isHindiUser ? ' · बदलें' : isTeluguUser ? ' · మార్చండి' : isKannadaUser ? ' · ಬದಲಾಯಿಸಿ' : ''}
            </p>
          </div>
          <h2 className="font-display text-lg font-bold text-[#1A3D28] truncate">
            {current.name.en}
          </h2>
          {isHindiUser && current.name.hi !== current.name.en && (
            <p className="text-xs text-[#7A9A82] italic truncate font-hindi">{current.name.hi}</p>
          )}
          {isTeluguUser && (current.name as Record<string, string>).te && (current.name as Record<string, string>).te !== current.name.en && (
            <p className="text-xs text-[#7A9A82] italic truncate font-telugu">{(current.name as Record<string, string>).te}</p>
          )}
          {isKannadaUser && (current.name as Record<string, string>).kn && (current.name as Record<string, string>).kn !== current.name.en && (
            <p className="text-xs text-[#7A9A82] italic truncate font-kannada">{(current.name as Record<string, string>).kn}</p>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {step === 'reason' && (
            <>
              <p className="text-sm font-semibold text-[#2D5A3D] mb-1">
                {isHindiUser ? 'क्यों swap करना चाहते हो?' : isTeluguUser ? 'ఎందుకు మార్చాలనుకుంటున్నారు?' : isKannadaUser ? 'ಏಕೆ ಬದಲಾಯಿಸಬೇಕು?' : 'Why do you want to swap?'}
              </p>
              <p className="text-xs text-[#7A9A82] italic mb-4">
                {isHindiUser ? 'Optional — skip करना चाहो तो "Show alternatives" tap करो' : isTeluguUser ? 'Optional — "Show alternatives" tap చేయండి' : isKannadaUser ? 'Optional — "Show alternatives" tap ಮಾಡಿ' : 'Optional — tap "Show alternatives" to skip'}
              </p>
              <div className="space-y-2">
                {REASON_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handlePickReason(opt.id)}
                    className="w-full text-left flex items-center gap-3 p-3 rounded-[20px] border border-[#EDE7D9] hover:bg-[#E8F2EB] hover:border-[#C8E0CE] transition-colors"
                  >
                    <span className="text-xl" aria-hidden>{opt.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#1A3D28]">{opt.en}</p>
                      {isHindiUser && opt.hi !== opt.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-hindi">{opt.hi}</p>
                      )}
                      {isTeluguUser && opt.te !== opt.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-telugu">{opt.te}</p>
                      )}
                      {isKannadaUser && opt.kn !== opt.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-kannada">{opt.kn}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={handleSkipReason}
                className="w-full mt-4 py-2.5 text-sm font-semibold text-[#2D5A3D] hover:bg-[#E8F2EB] rounded-lg transition-colors"
              >
                Skip · {isHindiUser ? 'सब options दिखाओ →' : isTeluguUser ? 'అన్ని options చూపించు →' : isKannadaUser ? 'ಎಲ್ಲಾ options ತೋರಿಸಿ →' : 'Show all options →'}
              </button>
            </>
          )}

          {step === 'alternatives' && (
            <>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-[#2D5A3D]">
                  {isHindiUser ? 'आपके लिए alternatives:' : isTeluguUser ? 'మీకు alternatives:' : isKannadaUser ? 'ನಿಮಗಾಗಿ alternatives:' : 'Alternatives for you:'}
                </p>
                <button
                  onClick={() => setStep('reason')}
                  className="text-[12px] font-semibold text-[#2D5A3D] hover:underline"
                >
                  {isHindiUser ? '← Reason बदलो' : isTeluguUser ? '← Reason మార్చండి' : isKannadaUser ? '← Reason ಬದಲಾಯಿಸಿ' : '← Change reason'}
                </button>
              </div>

              {warnings.length > 0 && (
                <div className="mb-3 p-2 rounded-lg bg-[#FDF3DC] border border-[#FDF3DC] text-[12px] text-[#C9963A]">
                  {warnings.map((w, i) => (
                    <p key={i}>⚠ {w}</p>
                  ))}
                </div>
              )}

              {candidates.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <Ban className="h-10 w-10 text-[#C8E0CE] mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#2D5A3D] mb-1">
                    No alternatives available
                  </p>
                  <p className="text-xs text-[#7A9A82] italic mb-4">
                    {isHindiUser
                      ? 'इस slot की सभी recipes आप इस week में देख चुके हो, या वे आपकी clinical profile के लिए suitable नहीं हैं.'
                      : isTeluguUser
                      ? 'ఈ slot లోని అన్ని recipes మీరు ఈ వారం చూశారు, లేదా మీ clinical profile కి suitable కాదు.'
                      : isKannadaUser
                      ? 'ಈ slot ನ ಎಲ್ಲಾ recipes ನೀವು ಈ ವಾರ ನೋಡಿದ್ದೀರಿ, ಅಥವಾ ಯಾವುದೂ ನಿಮ್ಮ clinical profile ಗೆ ಸೂಕ್ತವಲ್ಲ.'
                      : 'You\'ve seen all recipes in this slot this week, or none are suitable for your clinical profile.'}
                  </p>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-semibold bg-[#EDE7D9] hover:bg-[#EDE7D9] rounded-lg"
                  >
                    Cancel · Keep current
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {candidates.map((alt) => (
                    <SwapCandidateCard
                      key={alt.id}
                      recipe={alt}
                      onPick={() => onPick(alt, reason)}
                    />
                  ))}
                </div>
              )}

              {onBlocklist && (
                <div className="mt-5 pt-4 border-t border-[#EDE7D9]">
                  <button
                    onClick={() => {
                      onBlocklist(current.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 text-[12px] font-semibold text-red-700 hover:bg-red-50 rounded-lg"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Never show "{current.name.en.slice(0, 30)}..." again
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Single candidate card
// ─────────────────────────────────────────────────────────────────────────────
const SwapCandidateCard: React.FC<{ recipe: LibraryRecipe; onPick: () => void }> = ({
  recipe,
  onPick,
}) => {
  const cuisine = getCuisine(recipe.cuisine);
  const totalMin = recipe.prepMinutes + recipe.cookMinutes;

  return (
    <button
      onClick={onPick}
      className="w-full text-left p-3 rounded-[20px] border-2 border-[#EDE7D9] hover:border-[#3D7A52] hover:bg-[#E8F2EB] active:scale-[0.99] transition-all"
    >
      <div className="flex items-start gap-2 mb-1.5">
        <Sparkles className="h-4 w-4 text-[#2D5A3D] mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-[#1A3D28] line-clamp-2 leading-tight">
            {recipe.name.en}
          </p>
          <p className="text-[12px] text-[#7A9A82] italic line-clamp-1">
            {recipe.name.hi}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[12px] mt-1.5">
        <span className="flex items-center gap-1 text-[#2D5A3D]">
          <Clock className="h-3 w-3" />
          {totalMin} min
        </span>
        <span className="flex items-center gap-1 text-[#2D5A3D]">
          <ChefHat className="h-3 w-3" />
          {cuisine?.name.en ?? recipe.cuisine}
        </span>
        <span className="font-bold text-[#2D5A3D] bg-[#E8F2EB] px-1.5 py-0.5 rounded-full">
          {recipe.glycemic_index === 'low' ? 'Low GI' :
           recipe.glycemic_index === 'medium' ? 'Med GI' : 'High GI'}
        </span>
        {recipe.diabetes_safe && (
          <span className="text-[12px] text-[#2D5A3D] bg-[#FDF3DC] px-1.5 py-0.5 rounded-full border border-[#FDF3DC]">
            🩸 Diabetic-safe
          </span>
        )}
      </div>
    </button>
  );
};

export default SwapBottomSheet;

