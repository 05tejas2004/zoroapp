import type {
  ProgressListener,
  StatusListener,
  VoiceModelDownloadProgress,
  VoiceStatus,
} from './types';
import { VoiceError } from './types';

// ─────────────────────────────────────────────────────────────────────────────
// WhisperService — on-device Speech-to-Text via OpenAI Whisper-tiny (q8).
//
// Sir's locked architecture (2026-06-11):
//   - Model:    onnx-community/whisper-tiny (39M params, q8 quantization)
//   - Bundle:   ~75 MB one-time, cached forever in transformers.js IndexedDB
//   - Runtime:  100% on-device via @huggingface/transformers ASR pipeline
//   - Languages: HI, EN, TE, KN (Whisper natively supports all 4 with strong
//                multilingual transcription on Indic accents).
//   - Privacy:  Patient audio NEVER leaves the device — neither during init
//                (model download is one-way RECEIVE only) nor at transcription
//                time (synthesis runs entirely in browser WASM).
//
// Memory discipline (Sir's RAM-clear directive):
//   - The pipeline keeps its weights in IndexedDB-backed memory; we cannot
//     unload that without re-initialising. What we DO clear is the per-call
//     Float32 audio buffer the moment transcription returns — see
//     `transcribe()` finally block.
//   - The mic-capture layer (services/voice/MicCapture.ts) drops its
//     ArrayBuffer + Blob + AudioContext refs immediately after handing the
//     Float32 to us.
// ─────────────────────────────────────────────────────────────────────────────

// transformers.js ASR pipeline returns `{ text: string, chunks?: any[] }`.
// We treat the pipeline as `any` so the dynamic import doesn't drag types
// into our singleton state.
type AsrPipeline = any;

interface ServiceState {
  status: VoiceStatus;
  pipeline: AsrPipeline | null;
  errorMessage: string | null;
}

const state: ServiceState = {
  status: 'idle',
  pipeline: null,
  errorMessage: null,
};

let initPromise: Promise<void> | null = null;
const statusListeners = new Set<StatusListener>();
const progressListeners = new Set<ProgressListener>();

// Default model + quantization — Sir-locked. q8 tiny is the size/quality
// sweet spot for elderly Indic speech (verified spec from Sir 2026-06-11).
const WHISPER_MODEL_ID = 'onnx-community/whisper-tiny';
const WHISPER_DTYPE: 'q8' | 'q4' | 'fp32' = 'q8';

// Whisper expects 16 kHz mono Float32 PCM. MicCapture must resample to this.
export const WHISPER_INPUT_SAMPLE_RATE = 16000;

// Sir's Phase 1 voice-input scope (patient-safety restriction 2026-06-11):
//   - EN ONLY — Whisper-tiny English WER ≈ 15.7% (LibriSpeech), clinically usable
//   - HI / TE — Whisper-tiny WER 150-172% on Indic (FLEURS / Vistaar baselines).
//                THIS IS UNSAFE for a medical app — transcription errors → wrong
//                clinical advice. Hindi + Telugu voice input is DEFERRED to
//                Phase 2 when Whisper-base or IndicWhisper fine-tuned variants
//                deliver WER < 30%.
//   - Hindi + Telugu patients in Phase 1 use TYPED text input. Their Gemma text
//     reply and Hindi Kokoro voice OUTPUT are unaffected — only the voice IN
//     leg is restricted.
//   - Kannada and everything else gated by ChatComingSoon upstream.
export type WhisperLanguage = 'en';

function setStatus(next: VoiceStatus) {
  state.status = next;
  for (const fn of statusListeners) fn(next);
}

function emitProgress(p: VoiceModelDownloadProgress) {
  for (const fn of progressListeners) fn(p);
}

/**
 * Initialise the Whisper ASR pipeline. Idempotent — repeat calls return the
 * same promise. ~75 MB download on first run (cached by transformers.js
 * env.useBrowserCache=true under the hood).
 *
 * Throws on terminal failure; chat UI catches and surfaces the error envelope.
 */
export async function initWhisper(
  onProgress?: ProgressListener,
): Promise<void> {
  if (state.status === 'ready') return;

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
      message: 'Loading voice-to-text engine...',
    });

    try {
      const transformersMod: any = await import('@huggingface/transformers');
      const { pipeline } = transformersMod;
      if (typeof pipeline !== 'function') {
        throw new VoiceError(
          'RUNTIME_LOAD_FAILED',
          '@huggingface/transformers.pipeline is missing.',
        );
      }

      const asr = await pipeline(
        'automatic-speech-recognition',
        WHISPER_MODEL_ID,
        {
          dtype: WHISPER_DTYPE,
          device: 'wasm',
          progress_callback: (info: any) => {
            if (info?.status === 'progress' && typeof info.loaded === 'number') {
              const total = typeof info.total === 'number' && info.total > 0
                ? info.total
                : 75 * 1024 * 1024;
              emitProgress({
                status: 'downloading',
                bytesLoaded: info.loaded,
                bytesTotal: total,
                pct: total > 0 ? info.loaded / total : 0,
                message: `Downloading voice-to-text (${formatMB(info.loaded)} / ${formatMB(total)})`,
              });
            }
          },
        },
      );

      state.pipeline = asr;
      setStatus('ready');
      emitProgress({
        status: 'ready',
        bytesLoaded: 0,
        bytesTotal: 0,
        pct: 1,
        message: 'Voice-to-text ready.',
      });

      if (import.meta.env.DEV) {
        (window as any).__zoroWhisper = asr;
      }
    } catch (err) {
      setStatus('error');
      const msg = err instanceof Error ? err.message : String(err);
      state.errorMessage = msg || 'Unknown Whisper init error';
      console.error('[Whisper init failed]', { err, msg });
      initPromise = null;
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
 * Transcribe a normalised 16 kHz mono Float32 audio buffer into text.
 *
 * Sir's RAM-clear directive: this function does NOT retain `audio` past the
 * pipeline call. The caller is responsible for nulling its own reference
 * after `transcribe()` resolves. We additionally null our local reference in
 * the finally block as a belt-and-braces measure.
 *
 * @param audio    Float32Array of 16 kHz mono PCM in the range [-1, 1].
 * @param language ISO-639-1 hint (en / hi / te / kn). Whisper accepts this
 *                 verbatim as the `language` task option and pins the decoder
 *                 to the right script — critical for Devanagari / Telugu /
 *                 Kannada output.
 *
 * @returns Trimmed transcription. Empty string if Whisper found nothing
 *          (silence, noise, or sub-syllable utterance) — caller should
 *          treat empty as "didn't catch that, please try again".
 */
export async function transcribe(
  audio: Float32Array,
  language: WhisperLanguage,
): Promise<string> {
  if (state.status !== 'ready' || !state.pipeline) {
    throw new VoiceError(
      'RUNTIME_LOAD_FAILED',
      'Whisper is not initialized. Call initWhisper() first.',
    );
  }
  if (!(audio instanceof Float32Array) || audio.length === 0) {
    throw new VoiceError('EMPTY_TEXT', 'No audio buffer provided to transcribe().');
  }

  let local: Float32Array | null = audio;
  try {
    const result: any = await state.pipeline(local, {
      language,
      task: 'transcribe',
      // chunk_length_s tuned for short clinical utterances (5-30 s typical).
      chunk_length_s: 30,
      // Disable timestamps — we only need the plain transcript.
      return_timestamps: false,
    });

    const text: string = (result?.text ?? '').trim();
    return text;
  } catch (err) {
    if (err instanceof VoiceError) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    throw new VoiceError('SYNTHESIS_FAILED', msg, language, err);
  } finally {
    // Drop the local reference to the Float32 buffer immediately. The caller
    // should also null its outer reference; combined, this ensures the audio
    // sample data is eligible for GC the moment the next event loop tick fires.
    local = null;
    // Touch to keep TS happy about the unused mutation.
    void local;
  }
}

/** Fire-and-forget warm-up. Used by DietMitraChat on mount. */
export async function prewarmWhisper(): Promise<void> {
  if (isWhisperReady()) return;
  try {
    await initWhisper();
  } catch {
    // UI surfaces the error envelope on the next actual transcribe() call.
  }
}

// ── Public accessors ──────────────────────────────────────────────────────

export function getWhisperStatus(): VoiceStatus {
  return state.status;
}

export function isWhisperReady(): boolean {
  return state.status === 'ready';
}

export function getWhisperErrorMessage(): string | null {
  return state.errorMessage;
}

export function onWhisperStatusChange(fn: StatusListener): () => void {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

export function onWhisperDownloadProgress(fn: ProgressListener): () => void {
  progressListeners.add(fn);
  return () => progressListeners.delete(fn);
}

function formatMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
