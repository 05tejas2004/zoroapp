import React, { useState } from 'react';
import { Leaf, ArrowRight, Check, Lock, PhoneOff, ShieldCheck } from 'lucide-react';
import {
  LANGUAGE_LABELS, setStoredLanguage,
  type SupportedLanguage, LANDING_T
} from '../data/landingTranslations';

// ─────────────────────────────────────────────────────────────────────────────
// LanguagePicker — First screen a new user sees.
//
// Sir's directive (2026-05-21): "Language choose karne ka option provide karo
// jaise client language choose karta hai, maximum app information uss language
// mein show ho. English, Hindi, Telugu, Kannada — sirf basic Indian languages."
//
// Flow: LanguagePicker → LandingPage → OnboardingFlow → Dashboard
// Once picked, language is saved to localStorage (`zoro_language`) and
// LandingPage + onboarding + dashboard all render in that language.
//
// No API calls. No external dependencies. Pure local + bundled translations.
// ─────────────────────────────────────────────────────────────────────────────

interface LanguagePickerProps {
  onSelect: (lang: SupportedLanguage) => void;
}

const LanguagePicker: React.FC<LanguagePickerProps> = ({ onSelect }) => {
  const [selected, setSelected] = useState<SupportedLanguage>('en');

  // Use the chosen language's strings for preview text on this screen itself —
  // so user sees the language before committing.
  const t = LANDING_T[selected];

  const handleContinue = () => {
    setStoredLanguage(selected);
    onSelect(selected);
  };

  // Greeting in each language (shown on its own card)
  const greetings: Record<SupportedLanguage, string> = {
    en: 'Welcome',
    hi: 'नमस्ते',
    kn: 'ನಮಸ್ಕಾರ',
    te: 'నమస్తే',
  };

  // Font class per language for proper rendering
  const fontClass: Record<SupportedLanguage, string> = {
    en: '',
    hi: 'lang-picker-script-hi',
    kn: 'lang-picker-script-kn',
    te: 'lang-picker-script-te',
  };

  const languages: SupportedLanguage[] = ['en', 'hi', 'kn', 'te'];

  return (
    <div className="min-h-screen bg-[#F7F3EC] flex flex-col">
      {/* Tier 1: cream background, no decorative blur glows */}

      <div className="relative flex-1 flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">

          {/* Brand mark — Tier 1 Rules 1.A/1.B/1.C/1.D/1.G */}
          <div className="flex flex-col items-center mb-8">
            {/* Tier 2 Step 1: Phosphor leaf icon on forest circle */}
            <div style={{
              width: '72px', height: '72px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--forest) 0%, var(--forest-light) 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 28px rgba(45,90,61,0.32)',
              marginBottom: '16px',
              border: '2px solid rgba(201,150,58,0.25)',
            }}>
              {/* Phosphor leaf icon */}
              <i className="ph-fill ph-leaf" style={{ fontSize: '32px', color: '#C9963A', lineHeight: 1 }} aria-hidden="true" />
            </div>
            {/* Tier 1 Rule 1.D: Cormorant Garamond 700 for wordmark */}
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 700, letterSpacing: '-0.3px', lineHeight: 1.15 }}>
              <span style={{ color: 'var(--forest)' }}>Zoro</span><span style={{ color: 'var(--gold)' }}>NutriDiet</span>
              {/* Rule 1.G: leaf glyph */}
              <span style={{ color: 'var(--gold)', fontSize: '16px', marginLeft: '3px' }}>🌿</span>
            </h1>
            {/* Rule 1.C: tagline ALWAYS Cormorant italic gold */}
            <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 600, fontSize: '14px', color: 'var(--gold)', marginTop: '3px', letterSpacing: '0' }}>
              Heal From The Root
            </p>
          </div>

          {/* HERO GREETING — selected language greeting in massive Cormorant italic gold.
              Key prop forces re-mount on language change → triggers fade-in animation. */}
          <div className="text-center mb-3">
            <p
              key={selected}
              className={`text-3xl sm:text-[44px] font-bold text-[#C9963A] leading-none lang-greeting-hero ${selected === 'en' ? 'font-display italic' : fontClass[selected]}`}
            >
              {greetings[selected]}
            </p>
          </div>

          {/* Step dots — 2-dot progress replacing STEP 1 OF 2 text label */}
          <div className="flex justify-center gap-2 mb-5" aria-label="Step 1 of 2">
            <div className="w-2 h-2 rounded-full bg-[#2D5A3D]" />
            <div className="w-2 h-2 rounded-full bg-[#EDE7D9]" />
          </div>

          {/* Title */}
          <div className="text-center mb-6">
            <h2 className={`text-xl font-bold text-[#1A3D28] leading-snug ${fontClass[selected]}`}>
              {t.pickerTitle}
            </h2>
            <p className={`text-sm text-[#4A4A4A] mt-2 leading-relaxed ${fontClass[selected]}`}>
              {t.pickerSubtitle}
            </p>
          </div>

          {/* Language buttons (2×2 grid on small screens · 1 col on extra small) */}
          <div className="grid grid-cols-2 gap-3 mb-7">
            {languages.map((lang) => {
              const isSelected = selected === lang;
              return (
                <button
                  key={lang}
                  onClick={() => setSelected(lang)}
                  className={`relative text-left active:scale-[0.98] transition-all lang-card-selected`}
                  style={{
                    padding: '16px',
                    /* Tier 1 --radius-lg: 20px for standard cards */
                    borderRadius: '20px',
                    border: isSelected ? '2px solid var(--forest)' : '1.5px solid var(--cream-dark)',
                    background: isSelected ? 'white' : 'rgba(255,255,255,0.75)',
                    /* Tier 1: always green-toned shadow */
                    boxShadow: isSelected ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                  }}
                  aria-pressed={isSelected}
                >
                  {/* Check mark when selected */}
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#2D5A3D] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" strokeWidth={3} />
                    </div>
                  )}

                  {/* Native script — enlarged for cleaner hierarchy */}
                  <div className={`text-2xl sm:text-[32px] font-bold text-[#1A3D28] leading-tight ${fontClass[lang]}`}>
                    {LANGUAGE_LABELS[lang].native}
                  </div>

                  {/* Latin name — refined caps, secondary in hierarchy */}
                  <div className="text-[11px] text-[#7A7A7A] mt-1.5 font-semibold uppercase tracking-wider">
                    {LANGUAGE_LABELS[lang].latin}
                  </div>
                  {/* Greeting removed from card — now appears as Hero above title */}
                </button>
              );
            })}
          </div>

          {/* Tier 1 Gold CTA pill button */}
          <button
            onClick={handleContinue}
            style={{
              width: '100%',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              padding: '14px 24px',
              borderRadius: '999px',
              background: 'var(--gold)',
              border: 'none',
              color: 'white',
              fontSize: '15px',
              fontWeight: 500,
              fontFamily: 'var(--font-body)',
              minHeight: '52px',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-gold)',
              transition: 'all 0.2s ease',
            }}
            className="active:scale-[0.98]"
          >
            <span className={fontClass[selected]}>{t.pickerContinue}</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Patch R38 (2026-05-25) — TIER C roadmap visibility: surface the
              planned-language list so multi-lingual Indian users know their
              language is on the roadmap (Tamil + 5 more languages tracked
              for full translation in Pro v2). Visual refresh: rendered as a
              soft cream-pale card with a gold left border, matching the
              citation-card pattern from the book lessons. */}
          <div className="mt-5 bg-[#FDF3DC]/40 border-l-[3px] border-[#C9963A] rounded-md px-3 py-2.5">
            <p className="text-[11px] text-[#7A5020] leading-snug">
              <span className="font-semibold">🌐 Coming in Pro v2:</span>{' '}
              <span className="font-semibold">தமிழ் · मराठी · ગુજરાતી · বাংলা · ਪੰਜਾਬੀ · മലയാളം</span>
            </p>
          </div>

          {/* Trust pill — three icon units in a single rounded pill */}
          <div className="mt-4 flex justify-center">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#EDE7D9] rounded-full">
              <span className="inline-flex items-center gap-1 text-[11px] text-[#4A4A4A] font-semibold">
                <Lock className="w-3 h-3" strokeWidth={2.5} />
                No signup
              </span>
              <span className="w-px h-3 bg-[#7A7A7A]/40 rounded-full" />
              <span className="inline-flex items-center gap-1 text-[11px] text-[#4A4A4A] font-semibold">
                <PhoneOff className="w-3 h-3" strokeWidth={2.5} />
                No phone
              </span>
              <span className="w-px h-3 bg-[#7A7A7A]/40 rounded-full" />
              <span className="inline-flex items-center gap-1 text-[11px] text-[#4A4A4A] font-semibold">
                <ShieldCheck className="w-3 h-3" strokeWidth={2.5} />
                100% private
              </span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .lang-picker-script-hi {
          font-family: 'Tiro Devanagari Hindi', 'Noto Sans Devanagari', serif;
        }
        .lang-picker-script-kn {
          font-family: 'Noto Sans Kannada', 'Tiro Kannada', sans-serif;
        }
        .lang-picker-script-te {
          font-family: 'Noto Sans Telugu', 'Tiro Telugu', sans-serif;
        }
        /* Hero greeting fade-in — re-triggered on language change via key prop */
        .lang-greeting-hero {
          animation: greetingFade 0.4s cubic-bezier(.22, 1, .36, 1) both;
        }
        @keyframes greetingFade {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        /* Selected language card — gentle scale + gold glow pulse on selection */
        .lang-card-selected {
          animation: cardSelectPulse 0.5s cubic-bezier(.22, 1, .36, 1) both;
        }
        @keyframes cardSelectPulse {
          0%   { transform: scale(1);    box-shadow: 0 2px 8px  rgba(45, 90, 61, 0.08); }
          40%  { transform: scale(1.04); box-shadow: 0 4px 24px rgba(201, 150, 58, 0.35); }
          100% { transform: scale(1);    box-shadow: 0 4px 12px rgba(45, 90, 61, 0.12); }
        }
        /* Honor prefers-reduced-motion (Tier 1 accessibility) */
        @media (prefers-reduced-motion: reduce) {
          .lang-greeting-hero,
          .lang-card-selected {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default LanguagePicker;
