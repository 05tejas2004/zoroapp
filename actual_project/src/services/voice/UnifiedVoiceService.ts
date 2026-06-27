import type { UnifiedVoiceOutcome, UnifiedVoiceRequest } from './types';
import {
  synthesize as kokoroSynthesize,
  isKokoroReady,
  getDefaultVoiceId,
} from './KokoroService';
import {
  synthesizeHindi,
  isKokoroHindiReady,
  initKokoroHindi,
} from './KokoroHindiService';

// ─────────────────────────────────────────────────────────────────────────────
// UnifiedVoiceService — language-aware voice OUTPUT router.
//
// Phase 1 final lock (Sir 2026-06-11):
//   - English: kokoro-js premium voice (af_heart, Grade A)
//   - Hindi:   KokoroHindiService — custom @huggingface/transformers wrapper
//              (hf_alpha, Grade C). Same Kokoro model, Hindi-aware phonemizer.
//   - Telugu:  text-only chat reply. NO voice output. Patient reads the reply.
//              (Sir's standard: premium voice or no voice — robotic OS TTS
//              dropped because elderly clinical brand requires consistency.)
//   - Anything else (Kannada, Tamil, Marathi, etc.): NEVER reaches this
//              router. DietMitraChat short-circuits to ChatComingSoon
//              BEFORE any voice or model init for those languages.
//
// WebSpeechAdapter eliminated entirely (Sir directive 2026-06-11). The file
// services/voice/WebSpeechAdapter.ts has been removed; there is no OS-level
// TTS fallback anywhere in the app.
// ─────────────────────────────────────────────────────────────────────────────

const KOKORO_EN_LANGS = new Set<string>(['en']);
const KOKORO_HI_LANGS = new Set<string>(['hi']);
const TEXT_ONLY_LANGS = new Set<string>(['te']);

/**
 * Best-effort warm-up of the Hindi engine. Fire-and-forget — DietMitraChat
 * calls this once on mount so the model is ready by the time the patient
 * taps Listen on a Hindi reply. Failures here are not surfaced; runtime
 * synth retries init lazily.
 */
export async function prewarmKokoroHindi(): Promise<void> {
  if (isKokoroHindiReady()) return;
  try {
    await initKokoroHindi();
  } catch {
    // Lazy retry on actual synthesis call; UI shows the error envelope then.
  }
}

export async function routeAndSynthesize(
  req: UnifiedVoiceRequest,
): Promise<UnifiedVoiceOutcome> {
  const lang = (req.language || 'en').toLowerCase();

  // ── English → kokoro-js (premium af_heart) ──────────────────────────────
  if (KOKORO_EN_LANGS.has(lang)) {
    if (!isKokoroReady()) {
      return { mode: 'badge', reason: 'engine-not-ready' };
    }
    const voiceId = req.voice ?? getDefaultVoiceId('en');
    try {
      const result = await kokoroSynthesize(req.text, {
        voice: voiceId,
        speed: req.speed,
      });
      return {
        mode: 'kokoro',
        samples: result.samples,
        sampleRate: result.sampleRate,
        synthesisDurationMs: result.synthesisDurationMs,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { mode: 'error', message: msg };
    }
  }

  // ── Hindi → custom KokoroHindiService (premium hf_alpha) ────────────────
  if (KOKORO_HI_LANGS.has(lang)) {
    if (!isKokoroHindiReady()) {
      try {
        await initKokoroHindi();
      } catch {
        return { mode: 'badge', reason: 'engine-not-ready' };
      }
      if (!isKokoroHindiReady()) {
        return { mode: 'badge', reason: 'engine-not-ready' };
      }
    }
    try {
      const result = await synthesizeHindi(
        req.text,
        req.voice ?? 'hf_alpha',
        req.speed ?? 1.0,
      );
      return {
        mode: 'kokoro',
        samples: result.samples,
        sampleRate: result.sampleRate,
        synthesisDurationMs: result.synthesisDurationMs,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { mode: 'error', message: msg };
    }
  }

  // ── Telugu → silent badge (text-only chat reply, Sir's standard) ────────
  if (TEXT_ONLY_LANGS.has(lang)) {
    return { mode: 'badge', reason: 'language-not-supported-yet' };
  }

  // ── Anything else should never reach here (ChatComingSoon gates upstream).
  // Defensive return — silent badge, no engine attempt, no RAM cost.
  return { mode: 'badge', reason: 'language-not-supported-yet' };
}

/**
 * Cheap synchronous check used by chat UI to decide whether to render the
 * speaker icon at all. EN/HI: ready iff the relevant Kokoro engine is loaded.
 * Telugu and anything else: false — text-only.
 */
export function canSpeak(language: string): boolean {
  const lang = (language || 'en').toLowerCase();
  if (KOKORO_EN_LANGS.has(lang)) return isKokoroReady();
  if (KOKORO_HI_LANGS.has(lang)) return isKokoroHindiReady();
  return false;
}

/**
 * Kept for ChatMessage import compatibility. Phase 1 chat is hard-gated to
 * EN/HI/TE upstream, so nothing reaches the chat that needs a "coming soon"
 * pill anymore. Always returns false.
 */
export function isVoiceComingSoonLanguage(_language: string): boolean {
  return false;
}
