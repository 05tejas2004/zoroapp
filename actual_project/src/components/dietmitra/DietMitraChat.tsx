import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { useDietMitraChat } from '../../hooks/useDietMitraChat';
import { useGemmaInit } from '../../hooks/useGemmaInit';
import { useVoiceInit } from '../../hooks/useVoiceInit';
import { prewarmKokoroHindi, prewarmWhisper } from '../../services/voice';
import MicButton from './MicButton';
import ChatComingSoon from './ChatComingSoon';
import { useAppContext } from '../AppContext';
import { buildPatientContext } from '../../services/gemma/systemPrompts/patientContextLoader';
import GemmaInitBanner from '../gemma/GemmaInitBanner';
import KokoroInitBanner from '../voice/KokoroInitBanner';
import ChatMessage from './ChatMessage';

type Lang = 'en' | 'hi' | 'te' | 'kn';

interface CopyBundle {
  /** Short subtitle shown in the header strip (IMP I9 — dedicated, no slice). */
  headerSub: string;
  greeting: string;
  greetingSub: string;
  placeholder: string;
  send: string;
  reset: string;
  /** Example prompts — CRIT C7: avoid teacher-forcing specific lab numbers. */
  example1: string;
  example2: string;
  example3: string;
}

const COPY: Record<Lang, CopyBundle> = {
  en: {
    headerSub: 'Ask about diet, ghee, eggs, labs',
    greeting: 'Hi! I’m Diet-Mitra.',
    greetingSub:
      'Ask about diet, ghee, eggs, your labs, or Sir’s lessons. I reply in Hindi, English, Telugu and Kannada.',
    placeholder: 'Ask anything…',
    send: 'Send',
    reset: 'New chat',
    example1: 'Can I eat 3 eggs a day?',
    example2: 'Best breakfast for blood sugar?',
    example3: 'Rice replacement ideas?',
  },
  hi: {
    headerSub: 'Diet, ghee, अंडे, lab — कुछ भी पूछिए',
    greeting: 'नमस्ते! मैं Diet-Mitra हूँ।',
    greetingSub:
      'आप diet, ghee, अंडे, lab values, Sir के पाठ — कुछ भी पूछ सकते हैं। मैं Hindi, English, Telugu और Kannada में जवाब देता हूँ।',
    placeholder: 'कुछ भी पूछिए…',
    send: 'भेजें',
    reset: 'नई बातचीत',
    example1: 'क्या मैं रोज़ 3 अंडे खा सकता हूँ?',
    example2: 'Blood sugar के लिए नाश्ते में क्या लें?',
    example3: 'चावल की जगह क्या खाऊँ?',
  },
  te: {
    headerSub: 'Diet, ghee, గుడ్లు, labs — ఏదైనా అడగండి',
    greeting: 'నమస్తే! నేను Diet-Mitra.',
    greetingSub:
      'మీరు diet, ghee, గుడ్లు, lab values, Sir పాఠాలు — ఏదైనా అడగవచ్చు. నేను Hindi, English, Telugu, Kannada లో సమాధానం ఇస్తాను.',
    placeholder: 'ఏదైనా అడగండి…',
    send: 'పంపండి',
    reset: 'కొత్త సంభాషణ',
    example1: 'రోజుకు 3 గుడ్లు తినవచ్చా?',
    example2: 'Blood sugar కోసం బ్రేక్‌ఫాస్ట్ ఏం తినాలి?',
    example3: 'అన్నంకి బదులు ఏం తినగలను?',
  },
  kn: {
    headerSub: 'Diet, ghee, ಮೊಟ್ಟೆ, labs — ಏನು ಬೇಕಾದರೂ ಕೇಳಿ',
    greeting: 'ನಮಸ್ತೆ! ನಾನು Diet-Mitra.',
    greetingSub:
      'ನೀವು diet, ghee, ಮೊಟ್ಟೆ, lab values, Sir ಪಾಠಗಳು — ಏನು ಬೇಕಾದರೂ ಕೇಳಬಹುದು. ನಾನು Hindi, English, Telugu, Kannada ಯಲ್ಲಿ ಉತ್ತರಿಸುತ್ತೇನೆ.',
    placeholder: 'ಏನು ಬೇಕಾದರೂ ಕೇಳಿ…',
    send: 'ಕಳುಹಿಸಿ',
    reset: 'ಹೊಸ ಚಾಟ್',
    example1: 'ದಿನಕ್ಕೆ 3 ಮೊಟ್ಟೆ ತಿನ್ನಬಹುದೇ?',
    example2: 'Blood sugar ಗೆ ತಿಂಡಿಯಲ್ಲಿ ಏನು ಒಳ್ಳೆಯದು?',
    example3: 'ಅಕ್ಕಿಗೆ ಬದಲಿಗೆ ಏನು?',
  },
};

function pickLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  if (stored === 'hi' || stored === 'te' || stored === 'kn') return stored;
  return 'en';
}

// IMP I10: cap input length. Soft warn at 1500; hard cap at 2000 so a runaway
// paste can't bloat the Gemma prompt or trigger MediaPipe maxTokens overflow.
const INPUT_MAX = 2000;
const INPUT_WARN = 1500;

// IMP I8: don't hijack scroll if user has scrolled up to re-read.
const SCROLL_BOTTOM_THRESHOLD_PX = 80;

const DietMitraChat: React.FC = () => {
  const lang = pickLang();

  // Phase 1 chat scope (Sir lock 2026-06-11): EN voice+text, HI voice+text,
  // TE voice-in + text-reply. Anything else (Kannada and the long tail) renders
  // ChatComingSoon BEFORE any model initialises — no Whisper/Kokoro/Gemma RAM
  // for languages we haven't validated. Rule 12 (lessons lockstep) is intact
  // upstream; this gate only governs the chat surface.
  if (lang !== 'en' && lang !== 'hi' && lang !== 'te') {
    return <ChatComingSoon language={lang} />;
  }

  const t = COPY[lang];
  // Pull live patient profile + labs from AppContext and pass them to the
  // chat hook so Gemma reasons with patient-specific context (age, biomarkers,
  // diet phase, medications, conditions) instead of replying from base
  // training only. Memoised so the prompt header stays stable across renders
  // and only rebuilds when userData/healthData actually change.
  const { userData, healthData } = useAppContext();
  const patient = useMemo(
    () => buildPatientContext(userData, healthData),
    [userData, healthData],
  );
  const { messages, isResponding, send, speak, reset, isGemmaReady } =
    useDietMitraChat(patient);
  const { status: gemmaStatus } = useGemmaInit();
  const { status: voiceStatus } = useVoiceInit();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Warm the on-device engines on first chat mount. Per Sir's patient-safety
  // restriction (2026-06-11): Whisper warms ONLY for English (15% WER safe);
  // Hindi/Telugu use typed input only (Whisper-tiny Indic WER 150-172% is
  // unsafe). Kokoro Hindi warms for EN + HI (voice output works fine for
  // both). Kannada early-returns to ChatComingSoon above — never reaches here.
  useEffect(() => {
    if (lang === 'en' || lang === 'hi') void prewarmKokoroHindi();
    if (lang === 'en') void prewarmWhisper();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // IMP I8: auto-scroll only if the user is already pinned near the bottom.
  // If they scrolled up to re-read an earlier reply, stay put.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < SCROLL_BOTTOM_THRESHOLD_PX) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || isResponding) return;
    setInput('');
    await send(text, lang);
  };

  // IMP I10: Enter submits, Shift+Enter inserts a newline.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const handleExampleClick = async (text: string) => {
    if (isResponding) return;
    await send(text, lang);
  };

  // Phase 1 (2026-06-11): Kokoro covers English only. HI / TE / KN / others
  // use OS-native TTS via WebSpeechAdapter — no banner needed for them.
  const showVoiceBanner =
    lang === 'en' &&
    voiceStatus !== 'ready' &&
    voiceStatus !== 'initializing';

  const showVoiceComingSoonBanner = false;

  return (
    <div className="flex flex-col h-full max-h-[calc(100dvh-140px)] bg-[#F7F3EC]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#EDE7D9] bg-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2D5A3D] to-[#3D7A52] grid place-items-center">
            <Sparkles className="h-4 w-4 text-[#F0C96B]" />
          </div>
          <div>
            <p className="text-[14px] font-bold text-[#1A1A1A] leading-tight">Diet-Mitra</p>
            {/* IMP I9: dedicated short subtitle per language — no .slice() */}
            <p className="text-[11px] text-[#7A7A7A]">{t.headerSub}</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={reset}
            className="text-[12px] font-medium text-[#2D5A3D] hover:text-[#1A3D28]"
          >
            {t.reset}
          </button>
        )}
      </div>

      {/* Banners + Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {/* Gemma init prompt — only when Gemma not ready */}
        {gemmaStatus !== 'ready' && <GemmaInitBanner />}

        {/* Kokoro init prompt — only for HI/EN, when not ready */}
        {showVoiceBanner && <KokoroInitBanner />}

        {/* TE/KN "voice coming soon" badge */}
        {showVoiceComingSoonBanner && <KokoroInitBanner comingSoonOnly />}

        {/* Empty state: show greeting + example prompts */}
        {messages.length === 0 && (
          <div className="text-center py-8">
            <div className="inline-block w-14 h-14 rounded-full bg-gradient-to-br from-[#2D5A3D] to-[#3D7A52] grid place-items-center mb-3">
              <Sparkles className="h-6 w-6 text-[#F0C96B]" />
            </div>
            <p
              className="text-[18px] font-bold text-[#2D5A3D]"
              style={{ fontFamily: 'Cormorant Garamond, Georgia, serif' }}
            >
              {t.greeting}
            </p>
            <p className="text-[13px] text-[#4A4A4A] mt-1 mb-5 max-w-md mx-auto">
              {t.greetingSub}
            </p>
            <div className="flex flex-col gap-2 max-w-sm mx-auto">
              {[t.example1, t.example2, t.example3].map((ex) => (
                <button
                  key={ex}
                  onClick={() => handleExampleClick(ex)}
                  disabled={!isGemmaReady || isResponding}
                  className="text-left text-[13px] px-3 py-2 rounded-xl border border-[#E0CFA6] bg-[#FDF3DC]/40 hover:bg-[#FDF3DC]/70 text-[#1A1A1A] disabled:opacity-50"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} onSpeak={speak} />
        ))}
      </div>

      {/* Input — text field + voice-input mic + send button */}
      <form
        onSubmit={handleSubmit}
        className="px-3 py-3 border-t border-[#EDE7D9] bg-white flex items-end gap-2"
      >
        {/* MicButton: hold-to-talk Whisper input. Transcript fills the textarea
            so the patient can review/edit before sending — manual confirm UX
            (Sir's safer choice for elderly patients). */}
        <MicButton
          language={lang}
          disabled={isResponding}
          onTranscribed={(text) => {
            // Fill the textarea with the transcript so the patient can edit
            // any misrecognition before pressing Send. Truncate to the same
            // hard cap as typed input.
            setInput((prev) => {
              const next = (prev ? prev + ' ' : '') + text;
              return next.slice(0, INPUT_MAX);
            });
          }}
        />
        {/* IMP I10: textarea (Enter to send, Shift+Enter newline), maxLength */}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value.slice(0, INPUT_MAX))}
          onKeyDown={handleKeyDown}
          placeholder={t.placeholder}
          disabled={isResponding}
          rows={1}
          maxLength={INPUT_MAX}
          className="flex-1 px-4 py-2.5 rounded-2xl border border-[#EDE7D9] bg-[#F7F3EC] text-[14px] focus:outline-none focus:border-[#2D5A3D] focus:bg-white disabled:opacity-50 resize-none max-h-32"
        />
        <button
          type="submit"
          disabled={!input.trim() || isResponding}
          aria-label={t.send}
          className="w-10 h-10 rounded-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white grid place-items-center disabled:opacity-40 disabled:cursor-not-allowed transition shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>

      {/* Soft length warning (IMP I10) — only when approaching cap */}
      {input.length >= INPUT_WARN && (
        <p className="px-4 -mt-1 pb-1 text-[10px] text-[#7A7A7A] text-right">
          {input.length} / {INPUT_MAX}
        </p>
      )}
    </div>
  );
};

export default DietMitraChat;
