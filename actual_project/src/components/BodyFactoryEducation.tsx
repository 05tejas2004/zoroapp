import React from 'react';
import { ChevronRight, FastForward, Lightbulb, ArrowRight } from 'lucide-react';
import { CLINIC_CONFIG } from '../data/clinicConfig';
import {
  BODY_FACTORY_HERO,
  BODY_FACTORY_CLOSING,
  BODY_FACTORY_ORGANS,
  ORGAN_COLOR_PALETTE,
  type OrganNutrient,
} from '../data/bodyFactoryData';
import { t, type AppLang } from '../data/onboardingTranslations';
import { ORGAN_ICONS } from './OrganIcons';

// ─────────────────────────────────────────────────────────────────────────────
// BodyFactoryEducation — Sir's R99-α-5 page that REPLACES CommitmentContract.
//
// Sir's directive (2026-05-29 night):
//   "CommitmentContract premature है — patient को अभी पता नहीं protocol क्या है,
//    फिर भी 6 AM ash gourd commit करवा रहे हैं. यह Rule 5 false-confidence है.
//    Delete commitment, put body-factory education here instead — book Ch 2
//    organ-nutrient map. Patient sees body's needs BEFORE protocol commitment."
//
// Pattern: Sir's revised translation rule —
//   Telugu maximum for conceptual/connective words
//   English for: specific medical/scientific names (vitamins, minerals, organs
//   when relevant)
//
// Composition:
//   1. Hero — "Your body is a factory" with book Ch 2 quote
//   2. 12 organ cards — each with name, function, nutrient "salary", consequence
//   3. Insight closing — "skin/hair are mirrors not problems"
//   4. Bridge — "next your baseline lab test will reveal which worker missing salary"
//   5. Continue / Skip buttons
//
// All localStorage-flagged so existing users don't re-see it (Rule 6).
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  language: AppLang;
  onContinue: () => void;
  onSkip?: () => void;
}

const STORAGE_KEY = 'zoro_body_factory_education_seen';

export function markBodyFactoryEducationSeen(): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(STORAGE_KEY, 'true'); } catch {}
}

export function hasSeenBodyFactoryEducation(): boolean {
  if (typeof window === 'undefined') return false;
  try { return localStorage.getItem(STORAGE_KEY) === 'true'; } catch { return false; }
}

const BodyFactoryEducation: React.FC<Props> = ({ language, onContinue, onSkip }) => {
  const handleContinue = () => {
    markBodyFactoryEducationSeen();
    onContinue();
  };

  const handleSkip = () => {
    markBodyFactoryEducationSeen();
    if (onSkip) onSkip();
    else onContinue();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: 'var(--cream)',
      }}
    >
      <div className="w-full max-w-lg bg-white/95 backdrop-blur-md h-[95vh] max-h-[860px] flex flex-col" style={{ borderRadius: '20px', boxShadow: 'var(--shadow-lg)', border: '1.5px solid var(--cream-dark)' }}>

        {/* Main scrollable content */}
        <main className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">

          {/* ── HERO ──────────────────────────────────────────────────── */}
          <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#FDF3DC] p-6 text-center">
            <div className="absolute -top-10 -right-8 w-48 h-48 rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C9963A]/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-8 w-48 h-48 rounded-full bg-gradient-to-br from-[#FDF3DC]/30 to-[#C9963A]/15 blur-3xl pointer-events-none" />
            <div className="relative space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C9963A]">
                {t(BODY_FACTORY_HERO.tag, language)}
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#C9963A] leading-tight">
                {t(BODY_FACTORY_HERO.heading, language)}
              </h1>
              <p className="text-sm text-[#2D5A3D] italic font-medium">
                {t(BODY_FACTORY_HERO.subtitle, language)}
              </p>
            </div>
          </div>

          {/* ── BOOK QUOTE ────────────────────────────────────────────── */}
          <div className="bg-[#F7F3EC] border border-dashed border-[#C9963A] rounded-[20px] p-4 text-center">
            <p className="text-sm font-semibold text-[#1A3D28] italic leading-relaxed">
              {t(BODY_FACTORY_HERO.bookQuote, language)}
            </p>
            <p className="text-[12px] text-[#C9963A] font-bold mt-2">
              {t(BODY_FACTORY_HERO.bookCitation, language)}
            </p>
          </div>

          {/* ── 12 ORGAN CARDS ────────────────────────────────────────── */}
          <div className="space-y-3">
            {BODY_FACTORY_ORGANS.map((organ) => (
              <OrganCard key={organ.id} organ={organ} lang={language} />
            ))}
          </div>

          {/* ── INSIGHT (skin/hair = mirrors) ─────────────────────────── */}
          <div className="bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#F7F3EC] border border-[#E8F2EB] rounded-[20px] p-5">
            <div className="flex items-start gap-3">
              <Lightbulb className="h-6 w-6 text-[#2D5A3D] shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#2D5A3D]">
                  {t(BODY_FACTORY_CLOSING.insightTag, language)}
                </p>
                <p className="text-sm text-[#2D5A3D] leading-relaxed">
                  {t(BODY_FACTORY_CLOSING.insightText, language)}
                </p>
              </div>
            </div>
          </div>

          {/* ── BRIDGE (to lab test) ──────────────────────────────────── */}
          <div className="bg-[#E8F2EB] border border-[#E8F2EB] rounded-[20px] p-5">
            <div className="flex items-start gap-3">
              <ArrowRight className="h-6 w-6 text-[#2D5A3D] shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#2D5A3D]">
                  {t(BODY_FACTORY_CLOSING.bridgeTag, language)}
                </p>
                <p className="text-sm text-[#2D5A3D] leading-relaxed">
                  {t(BODY_FACTORY_CLOSING.bridgeText, language)}
                </p>
              </div>
            </div>
          </div>

          {/* ── AUTHOR ATTRIBUTION ────────────────────────────────────── */}
          <p className="text-[12px] text-center text-[#7A9A82] italic pt-1">
            {t(BODY_FACTORY_CLOSING.authorLine, language)}
          </p>

        </main>

        {/* Footer — Continue + Skip */}
        <footer className="flex-shrink-0 p-4" style={{ background: 'var(--cream)', borderTop: '1px solid var(--cream-dark)', borderBottomLeftRadius: '20px', borderBottomRightRadius: '20px' }}>
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handleSkip}
              className="px-4 py-2 text-sm font-semibold text-[#2D5A3D] hover:bg-[#EDE7D9] rounded-[20px] flex items-center gap-1"
            >
              <FastForward className="h-4 w-4" /> {t(BODY_FACTORY_CLOSING.skipLabel, language)}
            </button>
            <button
              onClick={handleContinue}
              className="flex-1 max-w-xs px-6 py-2.5 text-white font-bold transition-all flex items-center justify-center gap-1"
              style={{ background: 'var(--forest)', borderRadius: '999px', boxShadow: 'var(--shadow-md)' }}
            >
              {t(BODY_FACTORY_CLOSING.continueLabel, language)}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// ORGAN CARD — Book Ch 2 style: emoji + name + function + nutrient salary
// ═════════════════════════════════════════════════════════════════════════════

const OrganCard: React.FC<{ organ: OrganNutrient; lang: AppLang }> = ({ organ, lang }) => {
  const palette = ORGAN_COLOR_PALETTE[organ.color];
  // R99-α-5b — render proper SVG anatomical icon when available, else emoji fallback.
  const SvgComponent = organ.svgIcon ? ORGAN_ICONS[organ.svgIcon] : null;

  return (
    <div className={`${palette.bgSoft} border ${palette.border} rounded-[20px] p-4 space-y-3 transition-all`}>
      {/* Header — icon (SVG or emoji) + name */}
      <div className="flex items-center gap-3">
        <div className={`${palette.bg} w-14 h-14 flex items-center justify-center shrink-0`} style={{ borderRadius: '20px', boxShadow: 'var(--shadow-sm)' }}>
          {SvgComponent ? (
            <SvgComponent size={38} />
          ) : (
            <span className="text-2xl sm:text-4xl">{organ.emoji}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`text-lg font-bold ${palette.text} truncate`}>
            {t(organ.name, lang)}
          </h3>
          <p className="text-[12px] text-[#2D5A3D] italic mt-0.5">
            {t(organ.function, lang)}
          </p>
        </div>
      </div>

      {/* Salary chips — English nutrient names */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A9A82] mb-1.5">
          💊 {t(BODY_FACTORY_CLOSING.nutrientsLabel, lang)}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {organ.nutrients.map((nut) => (
            <span
              key={nut}
              className={`text-[12px] font-semibold ${palette.bg} ${palette.text} px-2.5 py-1 rounded-full border ${palette.border}`}
            >
              {nut}
            </span>
          ))}
        </div>
      </div>

      {/* Salary stops consequence */}
      <div className="bg-white/60 rounded-[20px] p-2.5 border border-[#EDE7D9]">
        <p className="text-[12px] text-[#2D5A3D] leading-snug">
          <span className="font-bold text-[#C9963A]">⚠</span> {t(organ.salaryStops, lang)}
        </p>
      </div>
    </div>
  );
};

export default BodyFactoryEducation;
