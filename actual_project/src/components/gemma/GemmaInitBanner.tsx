import React from 'react';
import { Sparkles, Check, Download, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { useGemmaInit } from '../../hooks/useGemmaInit';

// Reusable init banner for the phone-built-in assistant.
// Shown on screens that benefit from Gemma (Lab Report Intake first,
// later Diet-Mitra chat, Lesson Q&A, etc.).
//
// Patient-facing copy never uses the word "AI" — per Sir's positioning
// directive (2026-06-10): we're not adding an AI, the patient's phone
// IS becoming an assistant.

type Lang = 'en' | 'hi' | 'te' | 'kn';

interface CopyBundle {
  enableTitle: string;
  enableBody: string;
  enableButton: string;
  downloadingTitle: string;
  readyTitle: string;
  readyBody: string;
  errorTitle: string;
  errorRetry: string;
  sizeNote: string;
}

const COPY: Record<Lang, CopyBundle> = {
  en: {
    enableTitle: 'Phone-built-in assistant available',
    enableBody:
      'Enable for sharper lab-report reading. Stays inside your phone. No internet needed during use.',
    enableButton: 'Enable assistant',
    downloadingTitle: 'Downloading assistant (one-time)',
    readyTitle: 'Assistant active',
    readyBody: 'Reading lab values directly inside your phone.',
    errorTitle: "Couldn't load assistant",
    errorRetry: 'Try again',
    sizeNote: 'One-time download · about 530 MB · then offline forever',
  },
  hi: {
    enableTitle: 'फ़ोन का built-in सहायक उपलब्ध है',
    enableBody:
      'Lab report को और बेहतर पढ़ने के लिए enable करें। पूरा सहायक आपके phone के अंदर रहेगा, use के समय internet नहीं चाहिए।',
    enableButton: 'सहायक enable करें',
    downloadingTitle: 'सहायक download हो रहा है (एक बार)',
    readyTitle: 'सहायक active है',
    readyBody: 'Lab values अब आपके phone के अंदर ही पढ़े जा रहे हैं।',
    errorTitle: 'सहायक load नहीं हो पाया',
    errorRetry: 'फिर try करें',
    sizeNote: 'एक बार ~530 MB · फिर हमेशा offline',
  },
  te: {
    enableTitle: 'మీ phone-built-in సహాయకుడు అందుబాటులో ఉన్నారు',
    enableBody:
      'Lab report ను మరింత మెరుగ్గా చదవడానికి enable చేయండి. మొత్తం సహాయకుడు మీ phone లోనే ఉంటారు; use సమయంలో internet అవసరం లేదు.',
    enableButton: 'సహాయకుని enable చేయండి',
    downloadingTitle: 'సహాయకుడు download అవుతున్నారు (ఒక్కసారి)',
    readyTitle: 'సహాయకుడు active గా ఉన్నారు',
    readyBody: 'Lab values ఇప్పుడు మీ phone లోనే చదవబడుతున్నాయి.',
    errorTitle: 'సహాయకుడు load కాలేదు',
    errorRetry: 'మళ్ళీ try చేయండి',
    sizeNote: 'ఒక్కసారి ~530 MB · తర్వాత ఎల్లప్పుడూ offline',
  },
  kn: {
    enableTitle: 'ನಿಮ್ಮ phone-built-in ಸಹಾಯಕ ಲಭ್ಯವಿದ್ದಾರೆ',
    enableBody:
      'Lab report ಅನ್ನು ಇನ್ನಷ್ಟು ಉತ್ತಮವಾಗಿ ಓದಲು enable ಮಾಡಿ. ಸಹಾಯಕ ಸಂಪೂರ್ಣವಾಗಿ ನಿಮ್ಮ phone ಒಳಗೆ ಇರುತ್ತಾರೆ; use ಸಮಯದಲ್ಲಿ internet ಬೇಡ.',
    enableButton: 'ಸಹಾಯಕನನ್ನು enable ಮಾಡಿ',
    downloadingTitle: 'ಸಹಾಯಕ download ಆಗುತ್ತಿದ್ದಾರೆ (ಒಂದು ಬಾರಿ)',
    readyTitle: 'ಸಹಾಯಕ active ಆಗಿದ್ದಾರೆ',
    readyBody: 'Lab values ಈಗ ನಿಮ್ಮ phone ಒಳಗೇ ಓದಲ್ಪಡುತ್ತಿವೆ.',
    errorTitle: 'ಸಹಾಯಕ load ಆಗಲಿಲ್ಲ',
    errorRetry: 'ಮತ್ತೆ try ಮಾಡಿ',
    sizeNote: 'ಒಂದು ಬಾರಿ ~530 MB · ನಂತರ ಯಾವಾಗಲೂ offline',
  },
};

function pickLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  if (stored === 'hi' || stored === 'te' || stored === 'kn') return stored;
  return 'en';
}

const GemmaInitBanner: React.FC = () => {
  const { capability, status, progress, error, enable } = useGemmaInit();
  const t = COPY[pickLang()];

  // Light tier or capability still loading — render nothing (silent).
  // Sir's directive: no "your phone is too small" messaging anywhere.
  if (!capability) return null;
  if (!capability.shouldEnableAssistant) return null;

  // Ready: subtle one-line pill, non-intrusive.
  if (status === 'ready') {
    return (
      <div
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
        role="status"
        aria-live="polite"
      >
        <Check className="h-3.5 w-3.5" />
        {t.readyTitle}
      </div>
    );
  }

  // Downloading: progress card.
  if (status === 'initializing') {
    const pct = Math.round((progress?.pct ?? 0) * 100);
    const message = progress?.message ?? t.downloadingTitle;
    return (
      <Card className="border-emerald-200 bg-emerald-50/40">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Download className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-emerald-900">{t.downloadingTitle}</p>
              <p className="text-[12px] text-emerald-800/80 mt-1">{message}</p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-emerald-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-[width] duration-200"
                  style={{ width: `${Math.max(2, pct)}%` }}
                />
              </div>
              <p className="text-[11px] text-emerald-700/70 mt-1.5">{pct}% · {t.sizeNote}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error: gentle retry card (not scary).
  if (status === 'error') {
    return (
      <Card className="border-amber-200 bg-amber-50/40">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-4 w-4 text-amber-700 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-amber-900">{t.errorTitle}</p>
              {error && (
                <p className="text-[12px] text-amber-800/80 mt-0.5 break-words">{error}</p>
              )}
              <Button
                onClick={enable}
                size="sm"
                className="mt-2 bg-amber-700 hover:bg-amber-800 text-white"
              >
                {t.errorRetry}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Idle + capable: enable invitation card.
  return (
    <Card className="border-[#E0CFA6] bg-gradient-to-br from-[#FDF3DC]/60 to-[#E8F2EB]/40">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-4 w-4 text-[#C9963A] mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[#2D5A3D]">{t.enableTitle}</p>
            <p className="text-[12px] text-foreground/75 mt-0.5">{t.enableBody}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                onClick={enable}
                size="sm"
                className="bg-[#2D5A3D] hover:bg-[#1A3D28] text-white"
              >
                {t.enableButton}
              </Button>
              <p className="text-[11px] text-foreground/60">{t.sizeNote}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GemmaInitBanner;
