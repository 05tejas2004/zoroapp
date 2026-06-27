import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Loader2, ArrowRight, Sparkles } from 'lucide-react';
import { getLessonForDay } from '../data/lessons';
import { useReadLessons } from '../hooks/useReadLessons';
import { getStoredLanguage } from '../data/landingTranslations';
import LessonModal from './LessonModal';

// ─────────────────────────────────────────────────────────────────────────────
// DailyLessonCard — Shows today's lesson card on Dashboard.
//
// Sir's directive (2026-05-21): Light v1 = ZERO API integrations.
// Audio strategy (Sir's directive 2026-05-30): premium pre-recorded voice ONLY.
//   • Pre-recorded MP3 at /lessons/audio/day-N.mp3 (we have all 50 ✅)
//   • NO robotic Web Speech fallback — a patient only ever hears the warm
//     premium voice, never a synthetic one. (Gemini TTS already removed in Light v1.)
// ─────────────────────────────────────────────────────────────────────────────

interface DailyLessonCardProps {
  day?: number;
}

const DailyLessonCard: React.FC<DailyLessonCardProps> = ({ day = 1 }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { isRead, toggleRead } = useReadLessons();

  const lesson = getLessonForDay(day);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayAudio = async (e?: React.MouseEvent) => {
    e?.stopPropagation();

    // Already playing → stop
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      return;
    }

    setIsLoading(true);
    try {
      // Tier 1: Pre-recorded MP3 file.
      // Sir (2026-06-07): this was HARDCODED to day-${day}.mp3 (English baseline),
      // so the card's AUDIO never followed the patient's language — the card text
      // localised but the voice stayed English. Read zoro_language at play-time and
      // pick the matching narration, exactly like LessonModal does
      // (te/hi/kn → day-N.<lang>.mp3, en → day-N.mp3). All 50 days exist in all 4 langs.
      const s = getStoredLanguage();
      const aLang = s === 'te' || s === 'hi' || s === 'kn' ? s : 'en';
      const audioUrl = aLang === 'en'
        ? `/lessons/audio/day-${day}.mp3`
        : `/lessons/audio/day-${day}.${aLang}.mp3`;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setIsPlaying(false);
      // Premium voice only — no robotic Web Speech fallback (Sir's directive 2026-05-30).
      // If the MP3 can't load, fail silently; the lesson text is the main content.
      audio.onerror = () => setIsPlaying(false);
      await audio.play();
      setIsPlaying(true);
    } catch {
      // Silent fail — audio is optional, lesson text is the main content
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Localised teaser per stored language (Sir 2026-06-02: mini-windows must follow language)
  const lang = (() => {
    const s = getStoredLanguage();
    return s === 'te' || s === 'hi' || s === 'kn' ? s : 'en';
  })();
  const labels = {
    en: { day: 'Day', read: '✓ Read', cta: 'Tap to discover the answer', fallback: `Did you know? Day ${day}'s lesson reveals something most people get wrong.` },
    te: { day: 'రోజు', read: '✓ చదివారు', cta: 'జవాబు తెలుసుకోవడానికి తాకండి', fallback: `రోజు ${day} పాఠం — చాలామంది తప్పుగా అర్థం చేసుకునే విషయం.` },
    hi: { day: 'दिन', read: '✓ पढ़ा', cta: 'जवाब जानने के लिए टैप कीजिए', fallback: `दिन ${day} का पाठ — एक बात जो ज़्यादातर लोग ग़लत समझते हैं।` },
    kn: { day: 'ಪಾಠ', read: '✓ ಓದಿದ್ದೇನೆ', cta: 'ಉತ್ತರ ತಿಳಿಯಲು ಸ್ಪರ್ಶಿಸಿ', fallback: `ಪಾಠ ${day} — ಬಹುಪಾಲು ಜನ ತಪ್ಪಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವ ಒಂದು ವಿಷಯ.` },
  }[lang];
  // Pick title + key sentence from selected language when available
  const localLesson =
    lang === 'te' && lesson.te ? { title: lesson.te.title, hook: lesson.te.commonBelief } :
    lang === 'hi' && lesson.hi ? { title: lesson.hi.title, hook: lesson.hi.commonBelief } :
    lang === 'kn' && lesson.kn ? { title: lesson.kn.title, hook: lesson.kn.commonBelief } :
    { title: lesson.title, hook: lesson.commonBelief };

  // Extract a teaser question / hook from lesson — first sentence of localised commonBelief
  // Sir's UX feedback (2026-05-21): "इसके अंदर क्या है वह मुझे देखना है, पढ़ना है"
  // Show curiosity hook, NOT full content. Let user open modal to read full.
  const teaserQuestion = (localLesson.hook
    ? localLesson.hook.split(/[.?!।]/)[0]?.trim() + '?'
    : labels.fallback);

  return (
    <>
      {/* ─── MINI TEASER CARD ─── Sir's mobile-first curiosity-driven redesign.
          Compact. Intriguing. Single tap to open full lesson modal. */}
      <div
        onClick={() => setIsOpen(true)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsOpen(true); } }}
        role="button"
        tabIndex={0}
        className="group w-full text-left rounded-[20px] border border-[#EDE7D9] bg-[#F7F3EC] p-4 shadow-[0_2px_8px_rgba(45,90,61,0.08)] hover:shadow-[0_4px_20px_rgba(45,90,61,0.12)] hover:border-[#2D5A3D] transition-all active:scale-[0.99] animate-slide-up cursor-pointer"
        aria-label={`Open Day ${day} lesson: ${lesson.title}`}
      >
        <div className="flex items-start gap-3">
          {/* Left icon */}
          <div className="shrink-0 w-11 h-11 rounded-[20px] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform" style={{ background: 'linear-gradient(135deg, #2D5A3D, #3D7A52)' }}>
            <Sparkles className="w-5 h-5 text-white" strokeWidth={2.2} />
          </div>

          {/* Patch R43 (2026-05-26) — Match TodaysMealHero typography:
              - chip: px-2 (was px-1.5) for better breathing room
              - quote: 13→14px italic font-semibold slate-800 (DARKER per Sir)
              - CTA: 11→13px font-bold + larger ArrowRight */}
          {/* Body */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="z-card-eye">
                {labels.day} {day} · 5 min
              </span>
              {isRead(lesson.day) && (
                <span className="z-card-eye">
                  {labels.read}
                </span>
              )}
            </div>

            {/* Curiosity hook — short, ≤2 lines */}
            <p className="text-sm font-semibold text-[#1A3D28] leading-snug line-clamp-2 italic">
              "{teaserQuestion.length > 110 ? teaserQuestion.slice(0, 110) + '…' : teaserQuestion}"
            </p>

            {/* Tap-to-open chip */}
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#2D5A3D] group-hover:text-[#1A3D28]">
                {labels.cta}
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>

          {/* Right side: audio + read controls (stop propagation so card click still opens modal) */}
          <div className="shrink-0 flex flex-col items-center gap-1.5">
            {/* Patch R60 (2026-05-27) — Touch targets enlarged 32px → 44px
                (WCAG 2.5.5 Target Size). focus-visible:ring added for keyboard nav. */}
            <button
              onClick={(e) => { e.stopPropagation(); handlePlayAudio(); }}
              disabled={isLoading}
              className="w-11 h-11 rounded-full bg-[#F7F3EC] border border-[#EDE7D9] hover:border-[#2D5A3D] flex items-center justify-center transition-all shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2D5A3D]"
              aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#7A9A82]" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4 text-[#2D5A3D]" />
              ) : (
                <Play className="h-4 w-4 text-[#2D5A3D] ml-0.5" />
              )}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); toggleRead(lesson.day); }}
              className="w-11 h-11 rounded-full bg-[#F7F3EC] border border-[#EDE7D9] hover:border-[#2D5A3D] flex items-center justify-center transition-all shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2D5A3D]"
              aria-label={isRead(lesson.day) ? 'Mark as unread' : 'Mark as read'}
              title={isRead(lesson.day) ? 'Marked read · tap to undo' : 'Mark as read'}
            >
              <span className={`block w-3.5 h-3.5 rounded-full border-2 ${isRead(lesson.day) ? 'bg-[#2D5A3D] border-[#2D5A3D]' : 'border-[#A8A8A8]'}`} />
            </button>
          </div>
        </div>
      </div>

      <LessonModal
        lesson={lesson}
        open={isOpen}
        onOpenChange={setIsOpen}
        isRead={isRead(lesson.day)}
        onToggleRead={() => toggleRead(lesson.day)}
      />
    </>
  );
};

export default DailyLessonCard;
