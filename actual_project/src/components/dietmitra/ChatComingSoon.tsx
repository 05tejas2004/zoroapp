import React from 'react';
import { Sparkles, Languages } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// ChatComingSoon — Phase 2 placeholder rendered BEFORE any model initialisation
// for chat languages outside Sir's locked Phase 1 scope (EN, HI, TE).
//
// Why this exists (Sir lock 2026-06-11):
//   - Sir's chat is restricted to EN (voice-to-voice), HI (voice-to-voice),
//     TE (voice-to-text). Kannada and every other language goes here.
//   - DO NOT initialise Whisper / Gemma / Kokoro for these patients —
//     wasted RAM + risks generic LLM responses that hurt Sir's clinical
//     brand. The patient's lessons + diet plan + journal etc. still work
//     in their language; only the chat surface is held until Phase 2.
//
// UI strings: still in 4 langs because Rule 12 (lessons lockstep) is intact
// in the broader app — the patient's chosen language IS one of the 4. We
// only block chat conversation, not the whole UI.
// ─────────────────────────────────────────────────────────────────────────────

type AppLang = 'en' | 'hi' | 'te' | 'kn';

interface CopyBundle {
  title: string;
  body: string;
  available: string;
  englishOK: string;
  hindiOK: string;
  teluguOK: string;
}

const COPY: Record<AppLang, CopyBundle> = {
  en: {
    title: 'Diet-Mitra chat — coming soon for your language',
    body:
      'Voice and text chat with Diet-Mitra is being rolled out language-by-language so every patient gets Dr. Srinivas\'s real clinical voice — not a generic AI reply. Your language is coming in Phase 2. Your lessons, diet plan, and tracking already work in your language.',
    available: 'Available right now in:',
    englishOK: 'English — full voice conversation',
    hindiOK: 'हिन्दी — full voice conversation',
    teluguOK: 'తెలుగు — voice question + text reply',
  },
  hi: {
    title: 'Diet-Mitra chat — आपकी भाषा में जल्द आ रहा है',
    body:
      'Diet-Mitra की बातचीत हर भाषा में एक-एक करके खोली जा रही है ताकि patient को Dr. Srinivas की असली clinical voice मिले — generic AI reply नहीं। आपकी भाषा Phase 2 में आएगी। आपके lessons, diet plan, और tracking आपकी भाषा में पहले से चल रहे हैं।',
    available: 'अभी जिन भाषाओं में chat उपलब्ध है:',
    englishOK: 'English — पूर्ण voice conversation',
    hindiOK: 'हिन्दी — पूर्ण voice conversation',
    teluguOK: 'తెలుగు — voice सवाल + text जवाब',
  },
  te: {
    title: 'Diet-Mitra chat — మీ భాషకి త్వరలో',
    body:
      'Diet-Mitra సంభాషణ ఒక్కో భాషలో రోల్‌అవుట్ అవుతోంది, ప్రతి patient కి Dr. Srinivas నిజమైన clinical voice దొరికేలా — generic AI reply కాదు. మీ భాష Phase 2 లో వస్తుంది. మీ lessons, diet plan, tracking ఇప్పటికే మీ భాషలో పనిచేస్తాయి.',
    available: 'ఇప్పుడు chat అందుబాటులో ఉన్న భాషలు:',
    englishOK: 'English — పూర్తి voice conversation',
    hindiOK: 'हिन्दी — పూర్తి voice conversation',
    teluguOK: 'తెలుగు — voice ప్రశ్న + text జవాబు',
  },
  kn: {
    title: 'Diet-Mitra chat — ನಿಮ್ಮ ಭಾಷೆಗೆ ಶೀಘ್ರದಲ್ಲೇ',
    body:
      'Diet-Mitra ಸಂಭಾಷಣೆ ಒಂದೊಂದು ಭಾಷೆಯಲ್ಲಿ ರೋಲ್‌ಔಟ್ ಆಗುತ್ತಿದೆ, ಪ್ರತಿ patient ಗೆ Dr. Srinivas ನಿಜವಾದ clinical voice ಸಿಗುವಂತೆ — generic AI reply ಅಲ್ಲ. ನಿಮ್ಮ ಭಾಷೆ Phase 2 ರಲ್ಲಿ ಬರುತ್ತದೆ. ನಿಮ್ಮ lessons, diet plan, tracking ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಈಗಾಗಲೇ ಕೆಲಸ ಮಾಡುತ್ತಿವೆ.',
    available: 'ಈಗ chat ಲಭ್ಯವಿರುವ ಭಾಷೆಗಳು:',
    englishOK: 'English — ಪೂರ್ಣ voice conversation',
    hindiOK: 'हिन्दी — ಪೂರ್ಣ voice conversation',
    teluguOK: 'తెలుగు — voice ಪ್ರಶ್ನೆ + text ಉತ್ತರ',
  },
};

interface ChatComingSoonProps {
  language: AppLang;
}

const ChatComingSoon: React.FC<ChatComingSoonProps> = ({ language }) => {
  const t = COPY[language];

  return (
    <div className="flex flex-col h-full max-h-[calc(100dvh-140px)] bg-[#F7F3EC] overflow-y-auto">
      <div className="flex-1 flex items-start justify-center px-5 pt-10 pb-20">
        <div className="max-w-md w-full">
          {/* Hero icon */}
          <div className="flex items-center justify-center mb-5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#2D5A3D] to-[#3D7A52] grid place-items-center">
              <Sparkles className="h-7 w-7 text-[#F0C96B]" />
            </div>
          </div>

          {/* Title */}
          <h2
            className="text-center text-[20px] font-bold text-[#2D5A3D] mb-3"
            style={{ fontFamily: 'Cormorant Garamond, Georgia, serif' }}
          >
            {t.title}
          </h2>

          {/* Body */}
          <p className="text-center text-[14px] leading-relaxed text-[#4A4A4A] mb-7">
            {t.body}
          </p>

          {/* Available languages card */}
          <div className="rounded-2xl border border-[#E0CFA6] bg-[#FDF3DC]/40 px-4 py-4">
            <div className="flex items-center gap-2 mb-2">
              <Languages className="h-4 w-4 text-[#C9963A]" />
              <p className="text-[12px] font-bold text-[#2D5A3D]">{t.available}</p>
            </div>
            <ul className="space-y-1.5">
              <li className="text-[13px] text-[#1A1A1A]">{t.englishOK}</li>
              <li className="text-[13px] text-[#1A1A1A]">{t.hindiOK}</li>
              <li className="text-[13px] text-[#1A1A1A]">{t.teluguOK}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatComingSoon;
