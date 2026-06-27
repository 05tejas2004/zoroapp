import type { KokoroVoice } from './types';

// ─────────────────────────────────────────────────────────────────────────────
// Kokoro-82M model + voice configuration for zoro-app.
//
// Phase 1 scope (Sir, 2026-06-11): Kokoro covers ENGLISH ONLY. Hindi /
// Telugu / Kannada / other Indic and international languages are handled
// by services/voice/WebSpeechAdapter.ts (OS-native TTS, localService=true
// gated for offline guarantee).
//
// Why Hindi is NOT in Kokoro despite the model supporting it:
//   - kokoro-js v1.2.1 npm wrapper freezes its internal VOICES record to
//     English voices only (af_*, am_*, bf_*, bm_*). The Hindi .bin files
//     ship with the package but are unreachable through the public API.
//   - The wrapper's phonemizer call is also hardcoded to English ('en-us'
//     for 'a'-prefix voices, 'en' for everything else). Hindi text routed
//     to an English phonemizer would produce garbage audio.
//   - Forking the library is Phase 2 work. For Phase 1, OS-native TTS is
//     the cleaner path because patients already have Hindi/Indic voice
//     packs installed on Android.
//
// Source repo: onnx-community/Kokoro-82M-v1.0-ONNX (official ONNX mirror).
// License: Apache 2.0. Commercial use is explicitly invited by the maintainer.
// ─────────────────────────────────────────────────────────────────────────────

export const KOKORO_MODEL_REPO = 'onnx-community/Kokoro-82M-v1.0-ONNX';

/**
 * Quantization variant:
 * - "q8"   (model_quantized.onnx, 92 MB) → primary, runs on WASM-only devices
 * - "q8f16" (model_q8f16.onnx,    86 MB) → WebGPU path, slightly smaller
 */
export const KOKORO_QUANTIZATION: 'q8' | 'q8f16' = 'q8';

/**
 * Total bundle estimate for the patient's first-launch English-voice download:
 *   - Kokoro model (q8):      ~92 MB
 *   - 4 English voices:        ~2.1 MB (522 KB each)
 *   - Tokenizer + config:      ~5 KB
 *   ─────────────────────────────────
 *   Total:                     ~94 MB one-time, cached forever in IndexedDB.
 */
export const KOKORO_TOTAL_BUNDLE_MB = 94;

/**
 * English voices — Grade A/B only. Lower grades skipped on purpose because
 * zoro-app is a clinical product and Grade D/F voices break the elderly-
 * patient warmth requirement Sir locked.
 */
export const KOKORO_ENGLISH_VOICES: KokoroVoice[] = [
  { id: 'af_heart', label: 'Heart (American Female)', language: 'en', gender: 'female', grade: 'A' },
  { id: 'af_bella', label: 'Bella (American Female)', language: 'en', gender: 'female', grade: 'A-' },
  { id: 'af_nicole', label: 'Nicole (American Female)', language: 'en', gender: 'female', grade: 'B-' },
  { id: 'bf_emma', label: 'Emma (British Female)', language: 'en', gender: 'female', grade: 'B-' },
];

export const ALL_KOKORO_VOICES: KokoroVoice[] = [...KOKORO_ENGLISH_VOICES];

/**
 * Default voice IDs per language. English only (other langs route to
 * WebSpeech adapter).
 */
export const KOKORO_DEFAULT_VOICE_BY_LANG: Record<'en', string> = {
  en: 'af_heart', // Grade A — best overall
};

/** Return the voice descriptor matching an ID, or undefined. */
export function getKokoroVoice(voiceId: string): KokoroVoice | undefined {
  return ALL_KOKORO_VOICES.find((v) => v.id === voiceId);
}
