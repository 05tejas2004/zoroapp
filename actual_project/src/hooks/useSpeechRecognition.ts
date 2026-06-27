import { useState, useCallback, useRef, useEffect } from 'react';

// Web Speech API — browser-native, no API key, no cost.
// App supports 4 languages: Hindi, English, Telugu, Kannada.

export type SpeechLang =
  | 'hi-IN'    // Hindi
  | 'en-IN'    // Indian English
  | 'te-IN'    // Telugu
  | 'kn-IN';   // Kannada

export const SUPPORTED_LANGS: { code: SpeechLang; label: string; native: string }[] = [
  { code: 'hi-IN', label: 'Hindi',          native: 'हिन्दी' },
  { code: 'en-IN', label: 'Indian English', native: 'English' },
  { code: 'te-IN', label: 'Telugu',         native: 'తెలుగు' },
  { code: 'kn-IN', label: 'Kannada',        native: 'ಕನ್ನಡ' },
];

interface SpeechRecognitionResult {
  transcript: string;
  isFinal: boolean;
}

interface SpeechRecognitionState {
  isListening: boolean;
  transcript: string;
  interim: string;
  error: string | null;
  isSupported: boolean;
}

// Use direct any-cast access to the global speech APIs to avoid clashing with
// any baseline DOM lib typings for SpeechRecognition.
function getSpeechRecognitionCtor(): any {
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export function useSpeechRecognition(initialLang: SpeechLang = 'hi-IN') {
  const [lang, setLang] = useState<SpeechLang>(initialLang);
  const [state, setState] = useState<SpeechRecognitionState>({
    isListening: false,
    transcript: '',
    interim: '',
    error: null,
    isSupported: false,
  });
  const recognitionRef = useRef<any>(null);

  // Detect support on mount
  useEffect(() => {
    const SR = getSpeechRecognitionCtor();
    setState((prev) => ({ ...prev, isSupported: Boolean(SR) }));
  }, []);

  const start = useCallback(() => {
    const SR = getSpeechRecognitionCtor();
    if (!SR) {
      setState((prev) => ({
        ...prev,
        error: 'Speech recognition not supported in this browser. Try Chrome or Edge.',
        isSupported: false,
      }));
      return;
    }

    // Stop any existing instance first
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
    }

    const recognition = new SR();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setState((prev) => ({ ...prev, isListening: true, error: null }));
    };

    recognition.onerror = (event: any) => {
      const errMsg = event.error === 'not-allowed'
        ? 'Microphone access denied. Please allow microphone in your browser settings.'
        : event.error === 'no-speech'
        ? 'No speech detected. Try again.'
        : event.error === 'network'
        ? 'Network error. Check your connection.'
        : `Speech error: ${event.error}`;
      setState((prev) => ({ ...prev, error: errMsg, isListening: false }));
    };

    recognition.onend = () => {
      setState((prev) => ({ ...prev, isListening: false, interim: '' }));
    };

    recognition.onresult = (event: any) => {
      let interimText = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) {
          finalText += text;
        } else {
          interimText += text;
        }
      }
      setState((prev) => ({
        ...prev,
        transcript: (prev.transcript + ' ' + finalText).trim(),
        interim: interimText,
      }));
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {
      setState((prev) => ({ ...prev, error: 'Could not start recognition. Already running?' }));
    }
  }, [lang]);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    setState((prev) => ({ ...prev, isListening: false }));
  }, []);

  const reset = useCallback(() => {
    setState((prev) => ({ ...prev, transcript: '', interim: '', error: null }));
  }, []);

  const changeLang = useCallback((newLang: SpeechLang) => {
    if (state.isListening) stop();
    setLang(newLang);
  }, [state.isListening, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { /* ignore */ }
      }
    };
  }, []);

  return {
    ...state,
    lang,
    start,
    stop,
    reset,
    changeLang,
  };
}
