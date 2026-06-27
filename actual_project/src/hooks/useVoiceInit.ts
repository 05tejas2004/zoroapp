import { useCallback, useEffect, useState } from 'react';
import {
  initKokoro,
  getKokoroStatus,
  isKokoroReady,
  getKokoroErrorMessage,
} from '../services/voice';
import type {
  VoiceModelDownloadProgress,
  VoiceStatus,
} from '../services/voice';

// LocalStorage key — once user enables voice, remember the choice so we can
// auto-init Kokoro on subsequent launches without re-prompting.
// User can disable from Settings.
const VOICE_PREF_KEY = 'zoro_voice_enabled';

export interface VoiceInitState {
  status: VoiceStatus;
  progress: VoiceModelDownloadProgress | null;
  error: string | null;
  /** Has the user opted in (button click)? */
  userOptedIn: boolean;
  /** Trigger initialization — starts model download. */
  enable: () => Promise<void>;
}

/**
 * React hook for managing the on-device voice (Kokoro) lifecycle.
 *
 * Mirrors useGemmaInit's pattern:
 *   - On mount: if user previously opted in, auto-start initKokoro in background.
 *   - enable(): user-triggered model download + init.
 *   - Stays in sync with KokoroService internal state.
 */
export function useVoiceInit(): VoiceInitState {
  const [status, setStatus] = useState<VoiceStatus>(getKokoroStatus());
  const [progress, setProgress] = useState<VoiceModelDownloadProgress | null>(null);
  const [error, setError] = useState<string | null>(getKokoroErrorMessage());
  const [userOptedIn, setUserOptedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(VOICE_PREF_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // If user previously opted in, auto-init on mount.
  useEffect(() => {
    if (!userOptedIn) return;
    if (isKokoroReady()) {
      setStatus('ready');
      return;
    }
    runInit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userOptedIn]);

  const runInit = useCallback(async () => {
    setStatus('initializing');
    setError(null);
    try {
      await initKokoro((p) => {
        setProgress(p);
      });
      setStatus('ready');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  const enable = useCallback(async () => {
    try {
      localStorage.setItem(VOICE_PREF_KEY, 'true');
    } catch {
      // localStorage unavailable — proceed without persistence.
    }
    setUserOptedIn(true);
    await runInit();
  }, [runInit]);

  return {
    status,
    progress,
    error,
    userOptedIn,
    enable,
  };
}
