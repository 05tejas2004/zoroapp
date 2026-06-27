import type {
  KokoroSynthesisOptions,
  KokoroSynthesisResult,
  StatusListener,
  ProgressListener,
  VoiceModelDownloadProgress,
  VoiceStatus,
} from './types';
import { VoiceError } from './types';
import {
  KOKORO_MODEL_REPO,
  KOKORO_QUANTIZATION,
  KOKORO_DEFAULT_VOICE_BY_LANG,
  getKokoroVoice,
} from './kokoroModelConfig';

// kokoro-js is loaded dynamically so it doesn't bloat the main bundle for
// patients on tier 'light' devices who never use voice. Same pattern we used
// for @mediapipe/tasks-genai in services/gemma/GemmaService.ts.
type KokoroTtsInstance = any;

interface ServiceState {
  status: VoiceStatus;
  tts: KokoroTtsInstance | null;
  errorMessage: string | null;
}

const state: ServiceState = {
  status: 'idle',
  tts: null,
  errorMessage: null,
};

let initPromise: Promise<void> | null = null;
const statusListeners = new Set<StatusListener>();
const progressListeners = new Set<ProgressListener>();

function setStatus(next: VoiceStatus) {
  state.status = next;
  for (const fn of statusListeners) fn(next);
}

function emitProgress(p: VoiceModelDownloadProgress) {
  for (const fn of progressListeners) fn(p);
}

/**
 * Initialize Kokoro. Idempotent — repeat calls return the same promise.
 *
 * Performs:
 *   1. Device feasibility (basic — kokoro-js handles WebGPU/WASM internally)
 *   2. Dynamic import of kokoro-js + @huggingface/transformers
 *   3. Download model + tokenizer (one-time, then IndexedDB-cached by transformers.js)
 *
 * Throws on terminal failure; UI banner catches and shows retry.
 */
export async function initKokoro(
  onProgress?: ProgressListener,
): Promise<void> {
  if (state.status === 'ready') return;

  // CRIT C2 (Phase 1 review): register this caller's listener BEFORE the
  // early-return check, so a second mount (Settings + chat both showing the
  // banner) actually receives download progress events rather than freezing
  // at 0%. Each caller gets its own try/finally below to clean up.
  if (onProgress) progressListeners.add(onProgress);

  if (initPromise) {
    try {
      await initPromise;
    } finally {
      if (onProgress) progressListeners.delete(onProgress);
    }
    return;
  }

  initPromise = (async () => {
    setStatus('initializing');
    emitProgress({
      status: 'downloading',
      bytesLoaded: 0,
      bytesTotal: 0,
      pct: 0,
      message: 'Loading voice engine...',
    });

    try {
      // Dynamic import — Vite pre-bundles kokoro-js the first time this
      // line runs so the main bundle stays lean (same pattern as
      // services/gemma/GemmaService.ts uses for @mediapipe/tasks-genai).
      const kokoroModule: any = await import('kokoro-js');

      const KokoroTTS = kokoroModule.KokoroTTS;
      if (!KokoroTTS) {
        throw new VoiceError(
          'RUNTIME_LOAD_FAILED',
          'kokoro-js loaded but KokoroTTS class is missing',
        );
      }

      // Wire transformers.js progress callbacks for the model download phase.
      // kokoro-js uses @huggingface/transformers under the hood, which emits
      // per-file progress events. The from_pretrained options accept a
      // progress_callback.
      const tts = await KokoroTTS.from_pretrained(KOKORO_MODEL_REPO, {
        dtype: KOKORO_QUANTIZATION,
        device: 'wasm',
        progress_callback: (info: any) => {
          // info shape from transformers.js: { status, file, progress, loaded, total }
          if (info?.status === 'progress' && typeof info.loaded === 'number') {
            const total = typeof info.total === 'number' && info.total > 0
              ? info.total
              : 92 * 1024 * 1024; // fallback estimate ~92 MB
            emitProgress({
              status: 'downloading',
              bytesLoaded: info.loaded,
              bytesTotal: total,
              pct: total > 0 ? info.loaded / total : 0,
              message: `Downloading voice (${formatMB(info.loaded)} / ${formatMB(total)})`,
            });
          } else if (info?.status === 'done') {
            emitProgress({
              status: 'caching',
              bytesLoaded: 0,
              bytesTotal: 0,
              pct: 0.97,
              message: 'Caching voice files...',
            });
          }
        },
      });

      state.tts = tts;
      setStatus('ready');
      emitProgress({
        status: 'ready',
        bytesLoaded: 0,
        bytesTotal: 0,
        pct: 1,
        message: 'Voice ready.',
      });

      // DEV-ONLY: expose TTS instance on window for diagnostic synthesize() calls
      // from preview_eval. Production builds strip this via import.meta.env.DEV.
      if (import.meta.env.DEV) {
        (window as any).__zoroKokoroTts = tts;
      }
    } catch (err) {
      setStatus('error');
      let msg = '';
      if (err instanceof Error) {
        msg = err.message || err.name || String(err);
      } else if (err && typeof err === 'object') {
        msg = (err as any).message || (err as any).toString?.() || JSON.stringify(err);
      } else {
        msg = String(err);
      }
      state.errorMessage = msg || 'Unknown voice init error';
      console.error('[Kokoro init failed]', { err, msg, type: typeof err });
      initPromise = null; // allow retry
      throw err;
    }
  })();

  try {
    await initPromise;
  } finally {
    if (onProgress) progressListeners.delete(onProgress);
  }
}

/**
 * Synthesize text to PCM Float32 audio using Kokoro.
 * Throws if engine not ready or voice ID invalid.
 */
export async function synthesize(
  text: string,
  options: KokoroSynthesisOptions,
): Promise<KokoroSynthesisResult> {
  if (state.status !== 'ready' || !state.tts) {
    throw new VoiceError(
      'RUNTIME_LOAD_FAILED',
      'Kokoro is not initialized. Call initKokoro() first.',
    );
  }
  const trimmed = text.trim();
  if (!trimmed) {
    throw new VoiceError('EMPTY_TEXT', 'Cannot synthesize empty text.');
  }

  const voice = getKokoroVoice(options.voice);
  if (!voice) {
    throw new VoiceError(
      'LANGUAGE_UNAVAILABLE',
      `Voice "${options.voice}" not in zoro-app's voice manifest.`,
    );
  }

  const start = Date.now();
  try {
    const audio = await state.tts.generate(trimmed, {
      voice: options.voice,
      speed: options.speed ?? 1.0,
    });

    // kokoro-js returns a RawAudio object: { audio: Float32Array, sampling_rate: number }
    const samples = audio?.audio ?? audio?.samples;
    const sampleRate = audio?.sampling_rate ?? audio?.sampleRate ?? 24000;
    if (!(samples instanceof Float32Array)) {
      throw new VoiceError(
        'SYNTHESIS_FAILED',
        'Kokoro generate() returned unexpected audio shape.',
      );
    }

    return {
      samples,
      sampleRate,
      synthesisDurationMs: Date.now() - start,
    };
  } catch (err) {
    if (err instanceof VoiceError) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    throw new VoiceError('SYNTHESIS_FAILED', msg, voice.language, err);
  }
}

/** Quick helper: synthesize then play through Web Audio API.
 *
 * IMP I2 + I3 (Phase 1 review):
 *   - iOS Safari blocks audio unless ctx is resumed in the same gesture stack
 *     → await ctx.resume() before source.start().
 *   - If `source.onended` never fires (autoplay blocked, tab hidden, etc.) the
 *     awaiting Promise would hang forever → setTimeout fallback computed from
 *     audio length + 500 ms grace.
 */
export async function speak(
  text: string,
  options: KokoroSynthesisOptions,
): Promise<void> {
  const result = await synthesize(text, options);
  const ctx = new AudioContext({ sampleRate: result.sampleRate });
  try {
    if (ctx.state !== 'running') {
      await ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, result.samples.length, result.sampleRate);
    buffer.copyToChannel(result.samples, 0, 0);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const expectedMs = (result.samples.length / result.sampleRate) * 1000;
    await new Promise<void>((resolve) => {
      let settled = false;
      const settle = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };
      source.onended = settle;
      try {
        source.start();
      } catch {
        settle();
        return;
      }
      setTimeout(settle, expectedMs + 500);
    });
  } finally {
    await ctx.close().catch(() => {});
  }
}

/** Pick the default voice for a given language. */
export function getDefaultVoiceId(language: 'en'): string {
  return KOKORO_DEFAULT_VOICE_BY_LANG[language];
}

export function getKokoroStatus(): VoiceStatus {
  return state.status;
}

export function isKokoroReady(): boolean {
  return state.status === 'ready';
}

export function getKokoroErrorMessage(): string | null {
  return state.errorMessage;
}

export function onKokoroStatusChange(fn: StatusListener): () => void {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

export function onKokoroDownloadProgress(fn: ProgressListener): () => void {
  progressListeners.add(fn);
  return () => progressListeners.delete(fn);
}

// Helpers
function formatMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
