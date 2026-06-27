import { useCallback, useEffect, useRef, useState } from 'react';
import {
  initWhisper,
  isWhisperReady,
  transcribe,
} from '../services/voice/WhisperService';
import type { WhisperLanguage } from '../services/voice/WhisperService';
import {
  abortRecording,
  isMicSupported,
  MicError,
  startRecording,
  stopRecordingAndDecode,
} from '../services/voice/MicCapture';
import type { RecordingHandle } from '../services/voice/MicCapture';

// ─────────────────────────────────────────────────────────────────────────────
// useVoiceInput — orchestrates capture → transcription → handoff to chat.
//
// Pipeline (Sir-locked 2026-06-11):
//   1. Patient presses-and-holds MicButton (or calls start())
//   2. MicCapture opens stream + recorder
//   3. Patient releases (calls stop()) → blob → Float32 @ 16 kHz mono
//   4. Whisper transcribes → text string
//   5. Audio buffer reference NULLED (Sir's RAM-clear directive)
//   6. Text handed to `onTranscribed(text, language)` which the chat hook
//      pipes directly into `useDietMitraChat.send()` → Gemma → Kokoro
//
// Memory discipline:
//   - The Float32 buffer lives for exactly one transcription call. After
//     `transcribe()` resolves, the audio ref is nulled. The pipeline itself
//     does not retain user audio between calls.
//
// On-device guarantee:
//   - Zero network calls from this hook. Mic frames stay in browser.
// ─────────────────────────────────────────────────────────────────────────────

export type VoiceInputStatus =
  | 'idle'
  | 'requesting-mic'
  | 'recording'
  | 'transcribing'
  | 'error';

export interface VoiceInputError {
  code: string;
  message: string;
}

export interface VoiceInputHook {
  status: VoiceInputStatus;
  error: VoiceInputError | null;
  /** True if browser supports getUserMedia + MediaRecorder. */
  micSupported: boolean;
  /** Start mic capture. Resolves once recording is actively running. */
  start: () => Promise<void>;
  /** Stop + transcribe + deliver text. Resolves with transcript (or empty). */
  stop: () => Promise<string>;
  /** Abort an in-flight recording without transcribing. */
  cancel: () => void;
}

interface VoiceInputArgs {
  /** Patient's current UI language — pinned to Whisper's decoder. */
  language: WhisperLanguage;
  /**
   * Called with the transcribed text after Whisper resolves. The chat hook
   * implements this as `(text, lang) => send(text, lang)` so the transcribed
   * speech goes straight through Gemma → Kokoro.
   */
  onTranscribed: (text: string, language: WhisperLanguage) => void | Promise<void>;
}

export function useVoiceInput(args: VoiceInputArgs): VoiceInputHook {
  const { language, onTranscribed } = args;
  const [status, setStatus] = useState<VoiceInputStatus>('idle');
  const [error, setError] = useState<VoiceInputError | null>(null);

  const handleRef = useRef<RecordingHandle | null>(null);
  const mountedRef = useRef(true);
  const micSupported = isMicSupported();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // On unmount: hard-stop any active recording, release mic.
      abortRecording(handleRef.current);
      handleRef.current = null;
    };
  }, []);

  function safeSetStatus(next: VoiceInputStatus) {
    if (mountedRef.current) setStatus(next);
  }
  function safeSetError(err: VoiceInputError | null) {
    if (mountedRef.current) setError(err);
  }

  const start = useCallback(async (): Promise<void> => {
    if (!micSupported) {
      safeSetError({ code: 'UNSUPPORTED', message: 'Mic not supported in this browser.' });
      safeSetStatus('error');
      return;
    }
    if (status === 'recording' || status === 'requesting-mic') return;

    safeSetError(null);
    safeSetStatus('requesting-mic');

    // Ensure Whisper is warm so the post-stop transcription is fast.
    if (!isWhisperReady()) {
      try {
        await initWhisper();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        safeSetError({ code: 'WHISPER_INIT_FAILED', message: msg });
        safeSetStatus('error');
        return;
      }
    }

    try {
      const handle = await startRecording();
      handleRef.current = handle;
      safeSetStatus('recording');
    } catch (err) {
      const code = err instanceof MicError ? err.code : 'RECORDER_FAILED';
      const message = err instanceof Error ? err.message : String(err);
      safeSetError({ code, message });
      safeSetStatus('error');
    }
  }, [micSupported, status]);

  const stop = useCallback(async (): Promise<string> => {
    const handle = handleRef.current;
    if (!handle) {
      // Nothing was recording; treat as no-op.
      safeSetStatus('idle');
      return '';
    }
    handleRef.current = null;
    safeSetStatus('transcribing');

    let audio: Float32Array | null = null;
    try {
      audio = await stopRecordingAndDecode(handle);
      const text = await transcribe(audio, language);

      // Sir's RAM-clear directive: drop the Float32 reference NOW.
      audio = null;

      // Hand the transcript to the caller. We treat empty as "nothing
      // intelligible" — caller can decide to ignore or surface a hint.
      if (text) {
        await onTranscribed(text, language);
      }
      safeSetStatus('idle');
      return text;
    } catch (err) {
      audio = null; // belt-and-braces clear on error too
      // CRIT-L5 fix (Phase 1 verification workflow): defensively call
      // abortRecording on the local handle. The L4 fix to MicCapture's
      // finally block ALREADY guarantees stream cleanup if
      // `stopRecordingAndDecode` itself throws — but if the throw happens
      // post-return (e.g., inside `transcribe()` or `onTranscribed()`),
      // the handle's recorder is already inactive and stream stopped, so
      // this call is a no-op. Keeping it defensive: future refactors that
      // restructure the flow won't silently regress to orphaning the mic.
      abortRecording(handle);
      const code = err instanceof MicError ? err.code
        : (err as any)?.code ?? 'TRANSCRIBE_FAILED';
      const message = err instanceof Error ? err.message : String(err);
      safeSetError({ code, message });
      safeSetStatus('error');
      return '';
    } finally {
      audio = null;
      void audio;
    }
  }, [language, onTranscribed]);

  const cancel = useCallback(() => {
    abortRecording(handleRef.current);
    handleRef.current = null;
    safeSetStatus('idle');
    safeSetError(null);
  }, []);

  return { status, error, micSupported, start, stop, cancel };
}
