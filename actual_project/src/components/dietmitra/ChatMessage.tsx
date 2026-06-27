import React, { useState } from 'react';
import { Volume2, Loader2, AlertCircle, VolumeX } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../../hooks/useDietMitraChat';
import { canSpeak, isVoiceComingSoonLanguage } from '../../services/voice';

type Lang = 'en' | 'hi' | 'te' | 'kn';

// CRIT C4 (Phase 1 review): "Listen" and "Voice coming soon" were English-only,
// rendering directly into Hindi/Telugu/Kannada chat bubbles. Rule 12 violation.
// These now key off the per-message language captured at send time.
interface CopyBundle {
  listen: string;
  speaking: string;
  voiceComingSoon: string;
  listenAria: string;
}

const COPY: Record<Lang, CopyBundle> = {
  en: {
    listen: 'Listen',
    speaking: 'Playing',
    voiceComingSoon: 'Voice coming soon',
    listenAria: 'Listen to this reply',
  },
  hi: {
    listen: 'सुनिए',
    speaking: 'चल रहा है',
    voiceComingSoon: 'आवाज़ जल्द ही',
    listenAria: 'यह जवाब सुनें',
  },
  te: {
    listen: 'వినండి',
    speaking: 'వింటున్నాం',
    voiceComingSoon: 'వాయిస్ త్వరలో',
    listenAria: 'ఈ జవాబును వినండి',
  },
  kn: {
    listen: 'ಕೇಳಿ',
    speaking: 'ಪ್ಲೇ ಆಗುತ್ತಿದೆ',
    voiceComingSoon: 'ಧ್ವನಿ ಶೀಘ್ರದಲ್ಲೇ',
    listenAria: 'ಈ ಉತ್ತರವನ್ನು ಕೇಳಿ',
  },
};

function pickLangSafe(lang: string): Lang {
  return lang === 'hi' || lang === 'te' || lang === 'kn' ? (lang as Lang) : 'en';
}

interface ChatMessageProps {
  message: ChatMessageType;
  onSpeak: (id: string) => Promise<void>;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onSpeak }) => {
  const [speaking, setSpeaking] = useState(false);

  const isAssistant = message.role === 'assistant';
  const isUser = message.role === 'user';
  const t = COPY[pickLangSafe(message.language)];

  const handleSpeak = async () => {
    if (speaking) return;
    setSpeaking(true);
    try {
      // useDietMitraChat.speak() now returns when audio playback ends (via
      // onended Promise or grace-timeout). So the button stays "speaking"
      // for the full duration of playback — IMP I8 button-flicker fix.
      await onSpeak(message.id);
    } finally {
      setSpeaking(false);
    }
  };

  const voiceAvailable = canSpeak(message.language);
  const voiceComingSoon = isVoiceComingSoonLanguage(message.language);

  return (
    <div
      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
    >
      <div
        className={`
          max-w-[85%] rounded-2xl px-4 py-3 shadow-sm
          ${isUser
            ? 'bg-[#2D5A3D] text-white rounded-br-sm'
            : 'bg-white border border-[#E8F2EB] text-[#1A1A1A] rounded-bl-sm'}
        `}
      >
        {message.error ? (
          // CRIT C5: message.error is now localized + includes Sir's 9993339383
          // referral upstream in useDietMitraChat. Render it as-is.
          <div className="flex items-start gap-2 text-amber-700">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <p className="text-[13px]">{message.error}</p>
          </div>
        ) : (
          <p
            className="text-[14px] leading-relaxed whitespace-pre-wrap break-words"
            aria-live={message.streaming ? 'polite' : undefined}
          >
            {message.text}
            {message.streaming && (
              <span className="inline-block w-2 h-4 ml-0.5 bg-current opacity-60 animate-pulse align-middle" />
            )}
          </p>
        )}

        {isAssistant && !message.streaming && !message.error && message.text && (
          <div className="mt-2 flex items-center gap-2">
            {voiceAvailable ? (
              <button
                onClick={handleSpeak}
                aria-label={t.listenAria}
                disabled={speaking}
                className="inline-flex items-center gap-1 text-[#2D5A3D] hover:text-[#1A3D28] disabled:text-[#7A7A7A] text-[12px] font-medium"
              >
                {speaking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                <span>{speaking ? t.speaking : t.listen}</span>
              </button>
            ) : voiceComingSoon ? (
              <span className="inline-flex items-center gap-1 text-[#7A7A7A] text-[12px]">
                <VolumeX className="h-3.5 w-3.5" />
                <span>{t.voiceComingSoon}</span>
              </span>
            ) : null}
            {message.durationMs && (
              <span className="text-[11px] text-[#A8A8A8]">
                {Math.round(message.durationMs / 100) / 10}s
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
