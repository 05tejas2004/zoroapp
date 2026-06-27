import React, { useEffect, useRef } from 'react';
import { Mic, Loader2, MicOff, AlertCircle } from 'lucide-react';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import type { WhisperLanguage } from '../../services/voice/WhisperService';

// ─────────────────────────────────────────────────────────────────────────────
// MicButton — hold-to-talk voice input for Diet-Mitra chat.
//
// UX (Sir-locked 2026-06-11):
//   - Press-and-hold: start recording (mic permission requested on first tap)
//   - Release: stop + transcribe + hand text to chat send()
//   - Drag-off / Esc: cancel without transcribing
//
// Visual states:
//   idle           → mic icon, primary tint
//   requesting-mic → spinner (permission dialog open)
//   recording      → pulsing red ring (clinic-clean, no scary red)
//   transcribing   → spinner
//   error          → mic-off icon + tooltip; resets after 4s
//
// 4-language labels per Rule 12.
// ─────────────────────────────────────────────────────────────────────────────

// Phase 1 voice-input lock (Sir 2026-06-11): English only. Hindi + Telugu voice
// input deferred to Phase 2 because Whisper-tiny WER on Indic (150-172%) is
// unsafe for a medical app. Non-English chat surfaces still render — patient
// just types their question instead of speaking it.
type Lang = 'en' | 'hi' | 'te';

interface CopyBundle {
  holdToSpeak: string;
  recording: string;
  transcribing: string;
  permissionDenied: string;
  noMic: string;
  notSupported: string;
  somethingWrong: string;
}

const COPY: Record<Lang, CopyBundle> = {
  en: {
    holdToSpeak: 'Hold to speak',
    recording: 'Listening…',
    transcribing: 'Converting to text…',
    permissionDenied: 'Allow microphone in browser settings to use voice input.',
    noMic: 'No microphone found on this device.',
    notSupported: 'Voice input not supported in this browser.',
    somethingWrong: "Couldn't capture voice. Please try again.",
  },
  hi: {
    holdToSpeak: 'बोलने के लिए दबाए रखें',
    recording: 'सुन रहा हूँ…',
    transcribing: 'Text में बदल रहा हूँ…',
    permissionDenied: 'Voice input के लिए browser settings में microphone allow करें।',
    noMic: 'इस device पर कोई microphone नहीं मिला।',
    notSupported: 'यह browser voice input support नहीं करता।',
    somethingWrong: 'आवाज़ capture नहीं हो पाई। फिर try करें।',
  },
  te: {
    holdToSpeak: 'మాట్లాడడానికి నొక్కి పట్టుకోండి',
    recording: 'వింటున్నాను…',
    transcribing: 'Text గా మారుస్తున్నాను…',
    permissionDenied: 'Voice input కి browser settings లో microphone allow చేయండి.',
    noMic: 'ఈ device లో microphone లేదు.',
    notSupported: 'ఈ browser voice input support చేయదు.',
    somethingWrong: 'వాయిస్ capture కాలేదు. మళ్ళీ try చేయండి.',
  },
};

interface MicButtonProps {
  /** Patient's UI language (en/hi/te/kn). */
  language: Lang;
  /** Called when Whisper resolves with the transcribed text. */
  onTranscribed: (text: string, language: Lang) => void | Promise<void>;
  /** Disable while chat is responding so we don't pile inputs. */
  disabled?: boolean;
}

const MicButton: React.FC<MicButtonProps> = ({ language, onTranscribed, disabled }) => {
  const t = COPY[language];

  // Phase 1 voice-input lock — return null (no button rendered) for HI / TE.
  // Their chat reply + Hindi Kokoro voice OUTPUT still work; only mic input
  // is hidden. Patient types instead. Hooks called UNCONDITIONALLY before this
  // check to respect the rules-of-hooks invariant.
  const { status, error, micSupported, start, stop, cancel } = useVoiceInput({
    language: 'en' as WhisperLanguage,
    onTranscribed: (text) => onTranscribed(text, language),
  });

  if (language !== 'en') {
    return null;
  }

  // Auto-clear error after 4s so the button returns to idle.
  useEffect(() => {
    if (status !== 'error') return;
    const timer = setTimeout(() => cancel(), 4000);
    return () => clearTimeout(timer);
  }, [status, cancel]);

  if (!micSupported) {
    return (
      <button
        type="button"
        disabled
        aria-label={t.notSupported}
        title={t.notSupported}
        className="w-10 h-10 rounded-full bg-[#EDE7D9] text-[#7A7A7A] grid place-items-center shrink-0 cursor-not-allowed"
      >
        <MicOff className="h-4 w-4" />
      </button>
    );
  }

  // CRIT-L7 fix (Phase 1 verification workflow): track the active pointer ID
  // so a 2-pointer race (touch + pen on a 2-in-1, or thumb + finger on a
  // touchscreen) cannot orphan a recording. Only the FIRST pointer-down owns
  // the gesture; subsequent pointer-downs from different IDs are ignored.
  // The matching pointer-up MUST come from the owning ID — others are no-ops.
  // Result: 1 pointer-down → 1 pointer-up, deterministically.
  const activePointerIdRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (disabled) return;
    if (activePointerIdRef.current !== null) return; // ignore secondary pointer
    if (status === 'recording' || status === 'requesting-mic' || status === 'transcribing') return;
    e.preventDefault();
    activePointerIdRef.current = e.pointerId;
    void start();
  };

  const handlePointerUpOrLeave = (e: React.PointerEvent) => {
    // Only the owning pointer can end the recording gesture. Stray events
    // from a non-owning pointer (e.g., second finger releasing) are ignored.
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    if (status === 'recording') {
      void stop();
    } else if (status === 'requesting-mic') {
      cancel();
    }
  };

  // Keyboard accessibility: Space/Enter to push-to-talk; release to stop.
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (status !== 'idle' && status !== 'error') return;
    e.preventDefault();
    void start();
  };
  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (status === 'recording') void stop();
  };

  let aria = t.holdToSpeak;
  let tooltip = t.holdToSpeak;
  let icon = <Mic className="h-4 w-4" />;
  let bg = 'bg-[#2D5A3D] hover:bg-[#1A3D28]';
  let pulse = false;

  if (status === 'requesting-mic' || status === 'transcribing') {
    icon = <Loader2 className="h-4 w-4 animate-spin" />;
    aria = status === 'transcribing' ? t.transcribing : t.holdToSpeak;
    tooltip = aria;
    bg = 'bg-[#C9963A]';
  } else if (status === 'recording') {
    icon = <Mic className="h-4 w-4" />;
    aria = t.recording;
    tooltip = t.recording;
    bg = 'bg-[#C0392B]';
    pulse = true;
  } else if (status === 'error') {
    icon = <AlertCircle className="h-4 w-4" />;
    bg = 'bg-amber-700';
    const code = error?.code ?? '';
    aria = code === 'PERMISSION_DENIED' ? t.permissionDenied
      : code === 'NO_DEVICE'           ? t.noMic
      : code === 'UNSUPPORTED'         ? t.notSupported
      : t.somethingWrong;
    tooltip = aria;
  }

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUpOrLeave}
      onPointerLeave={handlePointerUpOrLeave}
      onPointerCancel={handlePointerUpOrLeave}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      disabled={disabled}
      aria-label={aria}
      title={tooltip}
      className={`relative w-10 h-10 rounded-full text-white grid place-items-center shrink-0 transition disabled:opacity-40 disabled:cursor-not-allowed ${bg}`}
    >
      {pulse && (
        <span
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{ animation: 'mic-pulse 1.2s ease-out infinite' }}
          aria-hidden
        />
      )}
      {icon}
      <style>{`
        @keyframes mic-pulse {
          0%   { box-shadow: 0 0 0 0 rgba(192, 57, 43, 0.45); }
          70%  { box-shadow: 0 0 0 12px rgba(192, 57, 43, 0); }
          100% { box-shadow: 0 0 0 0 rgba(192, 57, 43, 0); }
        }
      `}</style>
    </button>
  );
};

export default MicButton;
