import React, { useEffect, useState } from 'react';
import {
  Sparkles, ArrowRight, ArrowLeft, BookOpen, Activity, HeartPulse,
  Apple, Dumbbell, Calendar, Bell, FileText, Globe, ShieldCheck, Lock,
  Stethoscope, Leaf, Trophy, ChevronRight,
  GraduationCap, ChefHat, ListChecks, MapPinned,
} from 'lucide-react';
import { CLINIC_CONFIG } from '../data/clinicConfig';
import { LESSONS } from '../data/lessons';
import {
  LANDING_T, getStoredLanguage,
  type SupportedLanguage,
} from '../data/landingTranslations';
// R101 (2026-06-02) — Sir's directive: LandingQuiz (8 Dada-Dadi curiosity Qs)
// REMOVED from the Landing carousel. Sir reported the quiz appearing on slide 2
// confused users during onboarding and was not part of his original clinical
// flow vision. The component is RETAINED in /components/LandingQuiz.tsx for
// possible later reuse on a separate marketing surface, but is no longer
// imported here. TOTAL_SLIDES reduced from 5 → 4.
// BookDownloadQR removed 2026-06-12: book content moving into Gemma on-device memory; no public download surface.
// R102 (2026-06-02) — Sir's directive: anatomical icons for slide 2 disease cards
// (replacing wrong emojis: heart for PCOS, lungs for BP, scale for pre-diabetes, etc.)
import {
  PancreasIcon,
  ReproductiveSystemIcon,
  LiverIcon,
  HeartIcon,
  UnhealthyFoodIcon,
  DnaIcon,
} from './OrganIcons';

// ─────────────────────────────────────────────────────────────────────────────
// LandingPage — Multi-slide patient onboarding journey.
//
// R75 (2026-05-28): Sir's directive: "अभी admin page में first ऊपर आ रहा है
// start... अगर कोई client नीचे scroll नहीं किया तो eight questions miss हो जाते हैं
// और नीचे जाकर नहीं देखा तो download book यह भी miss हो जाएगा."
//
// SOLUTION — 5 sequential full-screen slides, CANNOT be skipped:
//   Slide 1: Welcome  — Hero + Stats + "Begin Your Journey →"
//   Slide 2: Quiz     — 8 curiosity questions (LandingQuiz handles internal nav)
//   Slide 3: What you'll get — Conditions + Features grid
//   Slide 4: Free Book — Download PDF + QR + Copy link + Lessons preview
//   Slide 5: Begin    — How it works + Why different + Start Free CTA
//
// Top bar shows progress (1/5, 2/5, ...). Back/Next at bottom. Only Slide 5
// has the "Start Free · 90-second setup" CTA. User MUST scroll through value
// content to reach it.
// ─────────────────────────────────────────────────────────────────────────────

interface LandingPageProps {
  onGetStarted: () => void;
  language?: SupportedLanguage;
}

// R101 — was 5 (incl. LandingQuiz on slide 2). Now 4: Welcome → Diseases → Book → Begin.
const TOTAL_SLIDES = 4;

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, language: propLanguage }) => {
  // Resolve language: prop > localStorage > 'en'
  const language: SupportedLanguage = propLanguage || getStoredLanguage() || 'en';
  const t = LANDING_T[language];

  // Font class per language (Tailwind utility lookup)
  const fontClass: Record<SupportedLanguage, string> = {
    en: '',
    hi: 'font-hindi',
    kn: 'font-kannada',
    te: 'font-telugu',
  };
  const fc = fontClass[language];

  // ─── R75 slide state ──────────────────────────────────────────────────────
  const [currentSlide, setCurrentSlide] = useState(0); // 0..4
  const goToNext = () => {
    if (currentSlide < TOTAL_SLIDES - 1) {
      setCurrentSlide(s => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const goToPrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(s => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Entrance animation (re-trigger per slide change)
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(false);
    const timeout = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(timeout);
  }, [currentSlide]);

  // First 6 lessons preview for Slide 4
  const previewLessons = LESSONS.slice(0, 6);

  // R102 — Conditions with anatomically-correct SVG icons (Sir's directive 2026-06-02)
  // Old emojis were misleading: PCOS had heart 💗, Fatty Liver had heart 🫀, BP had
  // lungs 🫁, Pre-diabetes had scale ⚖️. Now each condition shows its actual organ
  // (Diabetic → pancreas · PCOS → reproductive system · Fatty Liver → liver ·
  // BP → heart · Pre-diabetes → unhealthy food/burger · Insulin Resistance → DNA).
  const conditions = [
    { Icon: PancreasIcon,           title: t.conditionDiabetes,          tag: t.conditionDiabetesTag },
    { Icon: ReproductiveSystemIcon, title: t.conditionPcos,              tag: t.conditionPcosTag },
    { Icon: LiverIcon,              title: t.conditionFattyLiver,        tag: t.conditionFattyLiverTag },
    { Icon: HeartIcon,              title: t.conditionHypertension,      tag: t.conditionHypertensionTag },
    { Icon: UnhealthyFoodIcon,      title: t.conditionPreDiabetes,       tag: t.conditionPreDiabetesTag },
    { Icon: DnaIcon,                title: t.conditionInsulinResistance, tag: t.conditionInsulinResistanceTag },
  ];

  // Features grid (Slide 3) — top 8 most impactful only (was 12, too dense)
  const features = [
    { icon: BookOpen, title: t.feature1Title, desc: t.feature1Desc, color: 'violet' },
    { icon: Apple, title: t.feature2Title, desc: t.feature2Desc, color: 'emerald' },
    { icon: ListChecks, title: t.feature3Title, desc: t.feature3Desc, color: 'rose' },
    { icon: HeartPulse, title: t.feature4Title, desc: t.feature4Desc, color: 'rose' },
    { icon: Activity, title: t.feature5Title, desc: t.feature5Desc, color: 'violet' },
    { icon: Dumbbell, title: t.feature6Title, desc: t.feature6Desc, color: 'emerald' },
    { icon: Calendar, title: t.feature7Title, desc: t.feature7Desc, color: 'amber' },
    { icon: ChefHat, title: t.feature11Title, desc: t.feature11Desc, color: 'emerald' },
  ];

  // How It Works (Slide 5) — Tier 1 Forest + Gold alternating rhythm
  const steps = [
    { num: '1', title: t.step1Title, desc: t.step1Desc, color: 'from-[#2D5A3D] to-[#3D7A52]' },
    { num: '2', title: t.step2Title, desc: t.step2Desc, color: 'from-[#C9963A] to-[#F0C96B]' },
    { num: '3', title: t.step3Title, desc: t.step3Desc, color: 'from-[#2D5A3D] to-[#1A3D28]' },
  ];

  // Why Different (Slide 5)
  const whys = [
    { title: t.why1Title, desc: t.why1Desc, icon: Leaf },
    { title: t.why2Title, desc: t.why2Desc, icon: Globe },
    { title: t.why3Title, desc: t.why3Desc, icon: BookOpen },
    { title: t.why4Title, desc: t.why4Desc, icon: Stethoscope },
  ];

  // Social proof stats (Slide 1)
  const stats = [
    { v: '50', l: t.statStudies },
    { v: '4', l: t.statLanguages },
    { v: '92', l: t.statFeatures },
    { v: '100%', l: t.statPrivate },
  ];

  // ─── Tier 1 top bar — forest bg matching main Header ──────────────────────
  const TopBar = (
    <header className="sticky top-0 z-30 px-4 sm:px-6 lg:px-8 py-3"
      style={{ background: 'var(--forest)', borderBottom: '1px solid var(--forest-dark)' }}>
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          {/* Tier 1: Leaf icon on forest header */}
          <div style={{
            width: '32px', height: '32px', borderRadius: '10px',
            background: 'rgba(255,255,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(201,150,58,0.4)',
          }}>
            <Leaf className="w-4 h-4 text-white" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <div className="hidden sm:block leading-[1.1]">
            {/* Tier 1 Rule 1.D: ALWAYS Cormorant Garamond 700 */}
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '16px', letterSpacing: '-0.3px' }}>
              <span style={{ color: '#FFFFFF' }}>Zoro</span><span style={{ color: '#C9963A' }}>NutriDiet</span>
              <span style={{ color: '#C9963A', fontSize: '12px', marginLeft: '2px' }}>🌿</span>
            </div>
            {/* Tier 1 Rule 1.C: tagline ALWAYS Cormorant italic gold */}
            <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 600, fontSize: '11px', color: '#C9963A', marginTop: '1px' }}>
              {t.brandTagline}
            </div>
          </div>
        </div>

        {/* Progress indicator — forest→gold gradient on cream-dark track */}
        <div className="flex-1 max-w-xs mx-2">
          <div
            style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.2)', borderRadius: '999px', overflow: 'hidden' }}
            role="progressbar"
            aria-valuenow={currentSlide + 1}
            aria-valuemin={1}
            aria-valuemax={TOTAL_SLIDES}
            aria-label={`Slide ${currentSlide + 1} of ${TOTAL_SLIDES}`}
          >
            <div
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, #FFFFFF 0%, #C9963A 100%)',
                borderRadius: '999px',
                transition: 'width 0.5s cubic-bezier(.22,1,.36,1)',
                width: `${((currentSlide + 1) / TOTAL_SLIDES) * 100}%`,
              }}
            />
          </div>
        </div>

        <p style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.7)', flexShrink: 0, fontFamily: 'var(--font-body)' }}>
          {currentSlide + 1} / {TOTAL_SLIDES}
        </p>
      </div>
    </header>
  );

  // ─── Shared bottom navigation — Back / Next ───────────────────────────────
  // Slide 1 (idx 0): no Back. Last slide (idx 3 = Begin): no Next (uses Start
  // Free CTA inside slide). R101 — removed LandingQuiz, so no slide needs the
  // special "no external Next" exception anymore.
  const showBack = currentSlide > 0;
  const showNext = currentSlide < TOTAL_SLIDES - 1;

  /* Tier 1: BottomNav = rgba(255,255,255,0.96) + blur(14px) + 1px cream-dark border */
  const BottomNav = (showBack || showNext) ? (
    <div className="sticky bottom-0 z-30 px-4 sm:px-6 lg:px-8 py-3"
      style={{ background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderTop: '1px solid var(--cream-dark)' }}>
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        {showBack ? (
          /* Tier 1 outline button: transparent bg + 2px forest border + 999px radius */
          <button
            type="button"
            onClick={goToPrev}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '10px 22px',
              borderRadius: '999px',
              background: 'transparent',
              border: '2px solid var(--forest)',
              color: 'var(--forest)',
              fontSize: '14px',
              fontWeight: 600,
              fontFamily: 'var(--font-body)',
              minHeight: '44px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            aria-label="Previous slide"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.navBack ?? 'Back'}</span>
          </button>
        ) : <span />}

        {showNext ? (
          /* Tier 1 Gold CTA pill */
          <button
            type="button"
            onClick={goToNext}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '12px 28px',
              borderRadius: '999px',
              background: 'var(--gold)',
              border: 'none',
              color: 'white',
              fontSize: '15px',
              fontWeight: 500,
              fontFamily: 'var(--font-body)',
              minHeight: '48px',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-gold)',
              transition: 'all 0.2s ease',
            }}
            aria-label="Next slide"
          >
            <span>{t.navNext ?? 'Next'}</span>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </button>
        ) : <span />}
      </div>
    </div>
  ) : null;

  // ───────────────────────────────────────────────────────────────────────────
  // SLIDE 1 — WELCOME
  // ───────────────────────────────────────────────────────────────────────────
  const slide1 = (
    <section className="relative z-10 px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-12 sm:pb-20">
      <div className="max-w-3xl mx-auto text-center">
        <div className="inline-block animate-pulse-slow mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C9963A]">
            ✨ {t.heroGreeting}
          </p>
        </div>

        <h1 className="font-display text-3xl sm:text-[44px] sm:text-[58px] font-bold tracking-[-0.5px] leading-[1.10] text-[#1A3D28]">
          {t.heroTitle}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#4A4A4A] leading-relaxed max-w-2xl mx-auto">
          {t.heroSubtitle}
        </p>
        <p className="mt-3 text-sm text-[#7A7A7A] italic">
          {t.heroConditions}
        </p>

        <p className="text-[12px] text-[#2D5A3D] font-medium mt-4 flex items-center justify-center gap-1">
          <span aria-hidden="true">🩺</span>
          <span>{t.heroAttribution ?? `Dr. Srinivas Patel Punyala · Davanagere · ${CLINIC_CONFIG.phoneNumbers[0]}`}</span>
        </p>

        {/* Stats strip — moved into slide 1 for first-impression context */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto">
          {stats.map((s, i) => (
            <div
              key={i}
              className="p-3 sm:p-4 rounded-[20px] bg-[#F7F3EC] border border-[#EDE7D9] shadow-sm"
            >
              <div className="text-2xl sm:text-3xl sm:text-4xl font-extrabold text-[#2D5A3D] tracking-tight tabular-nums">
                {s.v}
              </div>
              <div className="text-[11px] sm:text-xs text-[#7A7A7A] mt-1 whitespace-pre-line leading-tight">
                {s.l}
              </div>
            </div>
          ))}
        </div>

        {/* Trust line */}
        <p className="mt-6 text-xs text-[#7A7A7A] flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1 text-[#4A4A4A] font-medium"><Lock className="w-3 h-3" />{t.trustPrivate}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-[#4A4A4A] font-medium"><Globe className="w-3 h-3" />{t.trustOffline}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-[#4A4A4A] font-medium"><ShieldCheck className="w-3 h-3" />{t.trustData}</span>
        </p>

        {/* R75 — Begin Your Journey CTA — advances to slide 2 (Quiz), NOT to
            onboarding. Patient must work through the quiz + book + features
            before reaching the Start Free CTA on Slide 5. */}
        <div className="mt-8">
          {/* Tier 1 primary forest pill button — no gradient */}
          <button
            type="button"
            onClick={goToNext}
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              padding: '14px 32px',
              borderRadius: '999px',
              background: 'var(--forest)',
              border: 'none',
              color: 'white',
              fontSize: '16px',
              fontWeight: 500,
              fontFamily: 'var(--font-body)',
              minHeight: '52px',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-md)',
              transition: 'all 0.2s ease',
            }}
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>{t.beginJourneyCta ?? 'Begin Your Journey'}</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
          <p className="mt-3 text-[12px] text-[#7A7A7A]">
            {t.slide1Footer ?? '5 quick slides · No signup required'}
          </p>
        </div>
      </div>
    </section>
  );

  // ───────────────────────────────────────────────────────────────────────────
  // R101 — SLIDE 2 (LandingQuiz Dada-Dadi 8 Qs) REMOVED at Sir's directive
  // 2026-06-02. Previous Slide 3 (Conditions + Features) is now Slide 2.
  // Slide 2 (LandingQuiz) confused users during the carousel — onboarding flow
  // should stay focused on clinical-nutrition content. LandingQuiz.tsx kept on
  // disk for possible re-introduction on a separate marketing surface.
  // ───────────────────────────────────────────────────────────────────────────

  // ───────────────────────────────────────────────────────────────────────────
  // SLIDE 2 — WHAT YOU'LL GET (Conditions + Features) — was Slide 3 pre-R101
  // ───────────────────────────────────────────────────────────────────────────
  const slide3 = (
    <div className="relative z-10">
      {/* Conditions */}
      <section className="px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[1.3px] leading-[1.45] text-[#C9963A] mb-2">{t.conditionsTagline}</p>
            <h2 className="font-display text-xl sm:text-[26px] sm:text-[34px] font-bold tracking-[-0.3px] leading-[1.20] text-[#1A3D28]">
              {t.conditionsTitle}
            </h2>
            <p className="mt-2 text-sm text-[#7A7A7A] max-w-xl mx-auto">
              {t.conditionsDisclaimer}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {conditions.map((c, i) => (
              <div key={i} className="p-4 rounded-[20px] bg-[#F7F3EC] border border-[#EDE7D9] shadow-sm hover:border-[#C9963A] hover:shadow-md transition-all">
                {/* R102 — anatomical SVG icons (Pancreas, Reproductive, Liver, Heart, UnhealthyFood, DNA) */}
                <div className="mb-2"><c.Icon size={32} /></div>
                <div className="font-bold text-sm text-[#1A3D28]">{c.title}</div>
                <div className="text-[12px] text-[#7A7A7A] mt-1">{c.tag}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 sm:px-6 lg:px-8 py-10 bg-[#FDF3DC]/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[1.3px] leading-[1.45] text-[#C9963A] mb-2">{t.featuresTagline}</p>
            <h2 className="font-display text-xl sm:text-[26px] sm:text-[34px] font-bold tracking-[-0.3px] leading-[1.20] text-[#1A3D28]">
              {t.featuresTitle}
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {features.map((f, i) => {
              const Icon = f.icon;
              // Tier 1 unified palette — alternate Forest + Gold per card for visual rhythm
              const colorMap: Record<string, string> = {
                violet:  'from-[#2D5A3D] to-[#3D7A52]',  // Forest
                emerald: 'from-[#2D5A3D] to-[#1A3D28]',  // Forest-dark
                rose:    'from-[#C9963A] to-[#F0C96B]',  // Gold
                amber:   'from-[#C9963A] to-[#F0C96B]',  // Gold
              };
              return (
                <div key={i} className="p-4 rounded-[20px] bg-[#F7F3EC] border border-[#EDE7D9] shadow-sm hover:shadow-md transition-all">
                  <div className={`w-9 h-9 rounded-[20px] bg-gradient-to-br ${colorMap[f.color]} flex items-center justify-center shadow-sm mb-3`}>
                    <Icon className="w-4 h-4 text-white" strokeWidth={2.2} />
                  </div>
                  <div className="font-bold text-sm text-[#1A3D28]">{f.title}</div>
                  <div className="text-[12px] text-[#7A7A7A] mt-1 leading-snug">{f.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );

  // ───────────────────────────────────────────────────────────────────────────
  // SLIDE 4 — FREE BOOK + LESSONS PREVIEW
  // ───────────────────────────────────────────────────────────────────────────
  const slide4 = (
    <div className="relative z-10">
      {/* Book CTA removed 2026-06-12: book content is being embedded into on-device Gemma memory. No public PDF surface. */}

      {/* 50 Lessons preview */}
      <section className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F2EB] text-[#2D5A3D] text-[12px] font-bold uppercase tracking-wider mb-3">
              <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
              {t.lessonsBadge}
            </div>
            <h2 className="font-display text-lg sm:text-[22px] sm:text-[28px] font-bold tracking-[-0.2px] leading-[1.25] text-[#1A3D28]">
              {t.lessonsTitle}
            </h2>
            <p className="mt-2 text-sm text-[#7A7A7A] max-w-xl mx-auto">
              {t.lessonsSubtitle}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {previewLessons.map((lesson) => (
              <div key={lesson.day} className="p-4 rounded-[20px] bg-[#F7F3EC] border border-[#EDE7D9] shadow-sm hover:border-[#C9963A] hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-block text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] bg-[#E8F2EB] px-2 py-0.5 rounded">
                    {t.lessonsDayLabel} {lesson.day}
                  </span>
                  <BookOpen className="w-3.5 h-3.5 text-[#C9963A]" aria-hidden="true" />
                </div>
                <div className="font-bold text-sm text-[#1A3D28] leading-snug line-clamp-2">
                  {lesson.title}
                </div>
                <div className="text-[12px] text-[#7A7A7A] mt-2 italic line-clamp-1">
                  {lesson.themeTag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );

  // ───────────────────────────────────────────────────────────────────────────
  // SLIDE 5 — BEGIN (How It Works + Why Different + Start Free CTA)
  // ───────────────────────────────────────────────────────────────────────────
  const slide5 = (
    <div className="relative z-10">
      {/* How It Works */}
      <section className="px-4 sm:px-6 lg:px-8 pt-10 pb-8 bg-[#FDF3DC]/20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[1.3px] leading-[1.45] text-[#C9963A] mb-2">{t.stepsTagline}</p>
            <h2 className="font-display text-xl sm:text-[26px] sm:text-[34px] font-bold tracking-[-0.3px] leading-[1.20] text-[#1A3D28]">
              {t.stepsTitle}
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div key={step.num}>
                <div className={`w-12 h-12 rounded-[20px] bg-gradient-to-br ${step.color} text-white font-extrabold text-xl sm:text-2xl flex items-center justify-center shadow-md mb-4 ring-1 ring-[#C9963A]/20 tabular-nums`}>
                  {step.num}
                </div>
                <div className="font-bold text-base text-[#1A3D28] mb-1.5">{step.title}</div>
                <div className="text-sm text-[#4A4A4A] leading-relaxed">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Different */}
      <section className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[1.3px] leading-[1.45] text-[#C9963A] mb-2">{t.whyTagline}</p>
            <h2 className="font-display text-xl sm:text-[26px] sm:text-[34px] font-bold tracking-[-0.3px] leading-[1.20] text-[#1A3D28]">
              {t.whyTitle}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {whys.map((why, i) => {
              const Icon = why.icon;
              return (
                <div key={i} className="p-5 rounded-[20px] bg-gradient-to-br from-[#F7F3EC] to-[#E8F2EB]/40 border border-[#EDE7D9] shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 w-10 h-10 rounded-[20px] bg-gradient-to-br from-[#2D5A3D] to-[#C9963A] flex items-center justify-center shadow-sm ring-1 ring-[#C9963A]/20">
                      <Icon className="w-5 h-5 text-white" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-[#1A3D28] mb-1">{why.title}</div>
                      <div className="text-[13px] text-[#4A4A4A] leading-relaxed">{why.desc}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Start Free CTA — THE single onboarding entry point */}
      <section className="px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="relative p-8 sm:p-10 rounded-[20px] bg-gradient-to-br from-[#2D5A3D] via-[#1A3D28] to-[#2D5A3D] text-white shadow-2xl text-center overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#C9963A]/20 blur-2xl" aria-hidden="true" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-[#F0C96B]/15 blur-2xl" aria-hidden="true" />

            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[1.3px] leading-[1.45] text-[#F0C96B] mb-3">{t.finalCtaTagline}</p>
              <h2 className="font-display text-2xl sm:text-[34px] sm:text-[44px] font-bold tracking-[-0.4px] leading-[1.15]">
                {t.finalCtaTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/90 max-w-xl mx-auto leading-relaxed">
                {t.finalCtaSubtitle}
              </p>

              <button
                type="button"
                onClick={onGetStarted}
                className="group mt-7 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#C9963A] text-white font-bold shadow-xl hover:shadow-2xl hover:bg-[#F0C96B] transition-all hover:scale-[1.03] active:scale-100 min-h-[56px] text-base sm:text-lg"
              >
                <Sparkles className="w-5 h-5" aria-hidden="true" />
                <span>{t.finalCtaButton}</span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>

              <p className="mt-5 text-[12px] text-white/80 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1"><Lock className="w-3 h-3" aria-hidden="true" />{t.trustPrivate}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3 h-3" aria-hidden="true" />{t.finalCtaNoSignup}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1"><Globe className="w-3 h-3" aria-hidden="true" />{t.finalCtaOffline}</span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  // ─── Pick which slide to render ───────────────────────────────────────────
  const currentSlideContent = (() => {
    // R101 — was 5 cases (slide2 was LandingQuiz). Now 4: Welcome / Diseases /
    // Book / Begin. LandingQuiz removed from carousel.
    switch (currentSlide) {
      case 0: return slide1;
      case 1: return slide3;
      case 2: return slide4;
      case 3: return slide5;
      default: return slide1;
    }
  })();

  return (
    <div className={`min-h-screen flex flex-col bg-[#F7F3EC] text-[#1A3D28] overflow-x-hidden ${fc}`}>
      {/* Decorative blur glows — Tier 1 forest-pale + gold-pale (matches LanguagePicker) */}
      <div className="fixed -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-[#FDF3DC]/60 blur-3xl pointer-events-none" aria-hidden="true" />
      <div className="fixed -bottom-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-[#E8F2EB]/50 blur-3xl pointer-events-none" aria-hidden="true" />

      {TopBar}

      <main
        className={`relative flex-1 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
        role="main"
        aria-label={`Slide ${currentSlide + 1} of ${TOTAL_SLIDES}`}
      >
        {currentSlideContent}
      </main>

      {BottomNav}
    </div>
  );
};

export default LandingPage;
