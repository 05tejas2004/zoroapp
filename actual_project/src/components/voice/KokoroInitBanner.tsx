import React from 'react';
import { Volume2, Check, Download, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { useVoiceInit } from '../../hooks/useVoiceInit';

// Voice opt-in banner — surfaces on the Diet-Mitra chat when the patient
// picks ENGLISH. Other languages (Hindi/Telugu/Kannada/etc.) use the OS-native
// TTS via WebSpeechAdapter and don't need this opt-in flow.

type Lang = 'en' | 'hi' | 'te' | 'kn';

interface CopyBundle {
  enableTitle: string;
  enableBody: string;
  enableButton: string;
  downloadingTitle: string;
  readyTitle: string;
  errorTitle: string;
  errorRetry: string;
  sizeNote: string;
}

const COPY: Record<Lang, CopyBundle> = {
  en: {
    enableTitle: 'English voice ready to enable',
    enableBody:
      'Hear English replies aloud. Voice stays inside your phone — no internet during use. Hindi, Telugu and Kannada already use your phone’s built-in voice.',
    enableButton: 'Enable English voice',
    downloadingTitle: 'Downloading English voice (one-time)',
    readyTitle: 'English voice active',
    errorTitle: "Couldn't load English voice",
    errorRetry: 'Try again',
    sizeNote: 'One-time download · about 92 MB · then offline forever',
  },
  hi: {
    enableTitle: 'English आवाज़ enable करने के लिए तैयार',
    enableBody:
      'English जवाब अब सुन भी सकते हैं। आवाज़ phone के अंदर रहती है — internet नहीं चाहिए। Hindi/Telugu/Kannada की आवाज़ आपके phone की built-in voice से चलती है।',
    enableButton: 'English आवाज़ enable करें',
    downloadingTitle: 'English आवाज़ download हो रही है (एक बार)',
    readyTitle: 'English आवाज़ active है',
    errorTitle: 'English आवाज़ load नहीं हो पाई',
    errorRetry: 'फिर try करें',
    sizeNote: 'एक बार ~92 MB · फिर हमेशा offline',
  },
  te: {
    enableTitle: 'English వాయిస్ enable చేయడానికి సిద్ధం',
    enableBody:
      'English సమాధానాలను ఇప్పుడు వినవచ్చు. వాయిస్ phone లోనే ఉంటుంది — internet అవసరం లేదు. Telugu, Hindi, Kannada వాయిస్ మీ phone బిల్ట్-ఇన్ వాయిస్ నుండి వస్తుంది.',
    enableButton: 'English వాయిస్ enable చేయండి',
    downloadingTitle: 'English వాయిస్ download అవుతోంది (ఒక్కసారి)',
    readyTitle: 'English వాయిస్ active గా ఉంది',
    errorTitle: 'English వాయిస్ load కాలేదు',
    errorRetry: 'మళ్ళీ try చేయండి',
    sizeNote: 'ఒక్కసారి ~92 MB · తర్వాత ఎల్లప్పుడూ offline',
  },
  kn: {
    enableTitle: 'English ಧ್ವನಿ enable ಮಾಡಲು ಸಿದ್ಧ',
    enableBody:
      'English ಉತ್ತರಗಳನ್ನು ಈಗ ಕೇಳಬಹುದು. ಧ್ವನಿ phone ಒಳಗೆ ಇರುತ್ತದೆ — internet ಬೇಡ. Kannada, Hindi, Telugu ಧ್ವನಿ ನಿಮ್ಮ phone ನ ಬಿಲ್ಟ್-ಇನ್ ವಾಯ್ಸ್ ನಿಂದ ಬರುತ್ತದೆ.',
    enableButton: 'English ಧ್ವನಿ enable ಮಾಡಿ',
    downloadingTitle: 'English ಧ್ವನಿ download ಆಗುತ್ತಿದೆ (ಒಂದು ಬಾರಿ)',
    readyTitle: 'English ಧ್ವನಿ active ಆಗಿದೆ',
    errorTitle: 'English ಧ್ವನಿ load ಆಗಲಿಲ್ಲ',
    errorRetry: 'ಮತ್ತೆ try ಮಾಡಿ',
    sizeNote: 'ಒಂದು ಬಾರಿ ~92 MB · ನಂತರ ಯಾವಾಗಲೂ offline',
  },
};

function pickLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  if (stored === 'hi' || stored === 'te' || stored === 'kn') return stored;
  return 'en';
}

interface KokoroInitBannerProps {
  /** Kept for legacy callers; ignored now (no "coming soon" path needed). */
  comingSoonOnly?: boolean;
}

const KokoroInitBanner: React.FC<KokoroInitBannerProps> = () => {
  const { status, progress, error, enable } = useVoiceInit();
  const t = COPY[pickLang()];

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
              <p className="text-[11px] text-emerald-700/70 mt-1.5">
                {pct}% · {t.sizeNote}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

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

  return (
    <Card className="border-[#E0CFA6] bg-gradient-to-br from-[#FDF3DC]/60 to-[#E8F2EB]/40">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Volume2 className="h-4 w-4 text-[#C9963A] mt-0.5 shrink-0" />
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

export default KokoroInitBanner;
