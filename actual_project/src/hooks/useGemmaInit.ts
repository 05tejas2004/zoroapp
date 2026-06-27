import { useEffect, useState, useCallback } from 'react';
import {
  initGemma,
  detectDeviceCapability,
  getGemmaStatus,
  isGemmaReady,
  getGemmaErrorMessage,
} from '../services/gemma';
import type { DeviceCapability, ModelDownloadProgress } from '../services/gemma';

// LocalStorage key — once user enables assistant, remember the choice and
// auto-init on subsequent app loads. User can disable from Settings.
const ASSISTANT_PREF_KEY = 'zoro_assistant_enabled';

export interface GemmaInitState {
  capability: DeviceCapability | null;
  status: 'idle' | 'initializing' | 'ready' | 'unavailable' | 'error';
  progress: ModelDownloadProgress | null;
  error: string | null;
  /** Has the user opted in (button click)? */
  userOptedIn: boolean;
  /** Trigger initialization — starts model download. */
  enable: () => Promise<void>;
}

/**
 * React hook for managing the on-device assistant lifecycle.
 *
 * Behavior:
 *   - On mount: detects device tier; if user previously opted in (stored),
 *     auto-starts initGemma in the background.
 *   - enable(): user-triggered model download + init.
 *   - Stays in sync with GemmaService internal state.
 */
export function useGemmaInit(): GemmaInitState {
  const [capability, setCapability] = useState<DeviceCapability | null>(null);
  const [status, setStatus] = useState<GemmaInitState['status']>(getGemmaStatus());
  const [progress, setProgress] = useState<ModelDownloadProgress | null>(null);
  const [error, setError] = useState<string | null>(getGemmaErrorMessage());
  const [userOptedIn, setUserOptedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ASSISTANT_PREF_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Detect tier once on mount.
  useEffect(() => {
    let cancelled = false;
    detectDeviceCapability().then((c) => {
      if (!cancelled) setCapability(c);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // If user previously opted in AND device supports it, auto-init on mount.
  useEffect(() => {
    if (!capability) return;
    if (!userOptedIn) return;
    if (!capability.shouldEnableAssistant) return;
    if (isGemmaReady()) {
      setStatus('ready');
      return;
    }

    runInit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capability, userOptedIn]);

  const runInit = useCallback(async () => {
    setStatus('initializing');
    setError(null);
    try {
      await initGemma((p) => {
        setProgress(p);
      });
      setStatus('ready');
    } catch (err) {
      setStatus('error');
      setError((err as Error).message);
    }
  }, []);

  const enable = useCallback(async () => {
    try {
      localStorage.setItem(ASSISTANT_PREF_KEY, 'true');
    } catch {
      // localStorage unavailable — proceed without persistence.
    }
    setUserOptedIn(true);
    await runInit();
  }, [runInit]);

  return {
    capability,
    status,
    progress,
    error,
    userOptedIn,
    enable,
  };
}
