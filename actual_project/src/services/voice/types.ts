// Shared types for the on-device voice (TTS) layer.
//
// Architecture (per Sir's locked plan, 2026-06-11):
//   - Hindi + English: Kokoro browser ONNX (Apache 2.0, premium warm voice)
//   - Telugu + Kannada + other Indic: "Voice coming soon" badge (no synthesis in Phase 1)
//   - Phase 2 (Capacitor + Play Store): Google TTS via Capacitor for other Indic
//
// Framework-agnostic — no React, no kokoro-js imports here.

/** Languages where Kokoro covers zoro-app's scope.
 *  English uses kokoro-js (premium af_heart, Grade A).
 *  Hindi uses our custom KokoroHindiService wrapper (hf_alpha, Grade C) which
 *  bypasses kokoro-js v1.2.1's English-only registry by calling
 *  StyleTextToSpeech2Model + the Hindi-aware phonemizer directly. */
export type KokoroLanguage = 'en' | 'hi';

/** All 4 app languages (Rule 12 lockstep). */
export type LanguageCode = 'en' | 'hi' | 'te' | 'kn';

/**
 * Status states a voice engine can be in.
 * Mirrors services/gemma/types.ts ModelDownloadStatus for consistency.
 */
export type VoiceStatus =
  | 'idle'         // never asked to load
  | 'initializing' // model downloading or warming up
  | 'ready'        // model loaded, can synthesize now
  | 'unavailable'  // device cannot run this engine (browser, RAM, storage)
  | 'error';       // load or runtime failed

export type VoiceDownloadStatusName =
  | 'idle'
  | 'downloading'
  | 'caching'
  | 'ready'
  | 'error';

export interface VoiceModelDownloadProgress {
  status: VoiceDownloadStatusName;
  bytesLoaded: number;
  bytesTotal: number;
  pct: number;
  message: string;
  errorMessage?: string;
}

/**
 * One Kokoro voice file descriptor. Each voice is ~522 KB.
 * Quality grade per the official VOICES.md (https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md).
 */
export interface KokoroVoice {
  /** Voice ID like "hf_alpha" / "af_heart". */
  id: string;
  /** UI-facing name (Sir-curated, not shown raw to patient by default). */
  label: string;
  /** ISO language code this voice belongs to. */
  language: KokoroLanguage;
  /** "female" or "male". */
  gender: 'female' | 'male';
  /** Quality grade from VOICES.md (A is best). */
  grade: 'A' | 'A-' | 'B' | 'B-' | 'B+' | 'C' | 'C+' | 'C-' | 'D' | 'F';
}

export interface KokoroSynthesisOptions {
  /** Voice ID to use (e.g., "hf_alpha", "af_heart"). */
  voice: string;
  /** Playback speed (0.5-2.0, default 1.0). */
  speed?: number;
}

export interface KokoroSynthesisResult {
  /** Raw Float32 PCM samples (mono). */
  samples: Float32Array;
  /** Sample rate in Hz (Kokoro outputs 24000 Hz). */
  sampleRate: number;
  /** Wall-clock duration of synthesis in milliseconds. */
  synthesisDurationMs: number;
}

/**
 * What happens when the unified router gets a language outside Kokoro's coverage.
 * Phase 1: 'badge' surfaces a "Voice coming soon" UI badge — no synthesis attempt.
 * Phase 2 (Capacitor + Play Store): 'google-tts' routes to native Google TTS plugin.
 */
export type FallbackMode = 'badge' | 'google-tts';

export interface UnifiedVoiceRequest {
  text: string;
  /** Patient's selected app language. */
  language: LanguageCode | string;
  /** Optional voice ID override for Kokoro path. */
  voice?: string;
  /** Optional playback speed (0.5-2.0, default 1.0). */
  speed?: number;
}

export type UnifiedVoiceOutcome =
  | { mode: 'kokoro'; samples: Float32Array; sampleRate: number; synthesisDurationMs: number }
  | { mode: 'web-speech-played'; sampleRate: 0; synthesisDurationMs: 0 }
  | { mode: 'badge'; reason: 'language-not-supported-yet' | 'engine-not-ready' }
  | { mode: 'google-tts-pending'; reason: 'capacitor-wrap-not-yet-shipped' }
  | { mode: 'error'; message: string };

/** Listener types — exported from index.ts barrel for hook consumers. */
export type StatusListener = (status: VoiceStatus) => void;
export type ProgressListener = (progress: VoiceModelDownloadProgress) => void;

/** Error taxonomy for honest debugging surfacing. */
export type VoiceErrorCode =
  | 'RUNTIME_LOAD_FAILED'
  | 'MODEL_DOWNLOAD_FAILED'
  | 'MODEL_INIT_FAILED'
  | 'LANGUAGE_UNAVAILABLE'
  | 'EMPTY_TEXT'
  | 'SYNTHESIS_FAILED'
  | 'PLAYBACK_BLOCKED';

export class VoiceError extends Error {
  constructor(
    public code: VoiceErrorCode,
    message: string,
    public language?: string,
    public cause?: unknown,
  ) {
    super(message);
    this.name = 'VoiceError';
  }
}
