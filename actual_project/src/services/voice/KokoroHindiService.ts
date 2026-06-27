import type {
  KokoroSynthesisResult,
  ProgressListener,
  StatusListener,
  VoiceModelDownloadProgress,
  VoiceStatus,
} from './types';
import { VoiceError } from './types';
import { KOKORO_MODEL_REPO } from './kokoroModelConfig';

// ─────────────────────────────────────────────────────────────────────────────
// KokoroHindiService — custom thin wrapper around @huggingface/transformers
// that unlocks Kokoro-82M's Hindi voices (hf_alpha, hf_beta, hm_omega, hm_psi).
//
// Why this exists (kokoro-js v1.2.1 gap, Sir's senior-dev directive 2026-06-11):
//   - kokoro-js v1.2.1 freezes its VOICES record to English voices only.
//   - kokoro-js phonemizer call hardcodes "en-us" / "en" — Hindi text routed
//     through English phonemizer produces gibberish.
//   - The Kokoro model itself DOES support Hindi (4 voices, Grade C per
//     hexgrad's VOICES.md). The .bin files ship with the npm package but are
//     unreachable through the public JS API.
//
// What this service does:
//   1. Loads StyleTextToSpeech2Model + AutoTokenizer from the same ONNX repo
//      kokoro-js uses (onnx-community/Kokoro-82M-v1.0-ONNX).
//   2. Phonemizes Hindi text via the `phonemizer` npm package (espeak-ng under
//      the hood — Hindi locale supported).
//   3. Fetches the voice embedding (.bin → Float32Array of 256-dim vectors)
//      directly from HuggingFace, caches via Cache API.
//   4. Slices the embedding by token count (matching kokoro-js's
//      generate_from_ids logic) and runs the model.
//   5. Returns the same RawAudio shape the UnifiedVoiceService router expects.
//
// All execution 100% on-device. ZERO API calls at synthesis time. The one-time
// model + voice download is the only network event; identical privacy posture
// to the English Kokoro path.
// ─────────────────────────────────────────────────────────────────────────────

type StyleTtsModel = any;
type Tokenizer = any;
type TfTensor = any;

interface ServiceState {
  status: VoiceStatus;
  model: StyleTtsModel | null;
  tokenizer: Tokenizer | null;
  Tensor: any | null;
  phonemize: ((text: string, lang?: string) => Promise<string[]>) | null;
  errorMessage: string | null;
}

const state: ServiceState = {
  status: 'idle',
  model: null,
  tokenizer: null,
  Tensor: null,
  phonemize: null,
  errorMessage: null,
};

let initPromise: Promise<void> | null = null;
const statusListeners = new Set<StatusListener>();
const progressListeners = new Set<ProgressListener>();

// Cache loaded voice embeddings in-memory so repeat synth doesn't refetch.
const voiceEmbeddingCache = new Map<string, Float32Array>();

function setStatus(next: VoiceStatus) {
  state.status = next;
  for (const fn of statusListeners) fn(next);
}

function emitProgress(p: VoiceModelDownloadProgress) {
  for (const fn of progressListeners) fn(p);
}

/**
 * Initialize the Hindi Kokoro path. Idempotent. Repeat calls return the
 * existing promise. Loads ~190 MB on first call:
 *   - StyleTextToSpeech2Model q8 ONNX (92 MB)        — cached IndexedDB
 *   - AutoTokenizer (~5 MB)                          — cached IndexedDB
 *   - hf_alpha.bin voice embedding (522 KB)          — cached on synthesize
 *
 * The model is the SAME quantization the English Kokoro service downloads,
 * so on a device where English has already initialized, transformers.js's
 * IndexedDB cache will hit instantly — no second download.
 */
export async function initKokoroHindi(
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
      message: 'Loading Hindi voice engine...',
    });

    try {
      const transformersMod: any = await import('@huggingface/transformers');
      const { StyleTextToSpeech2Model, AutoTokenizer, Tensor } = transformersMod;
      if (!StyleTextToSpeech2Model || !AutoTokenizer || !Tensor) {
        throw new VoiceError(
          'RUNTIME_LOAD_FAILED',
          '@huggingface/transformers exports missing required symbols.',
        );
      }

      const phonemizerMod: any = await import('phonemizer');
      const phonemize = phonemizerMod.phonemize;
      if (typeof phonemize !== 'function') {
        throw new VoiceError(
          'RUNTIME_LOAD_FAILED',
          'phonemizer.phonemize is not a function.',
        );
      }

      const progressCb = (info: any) => {
        if (info?.status === 'progress' && typeof info.loaded === 'number') {
          const total = typeof info.total === 'number' && info.total > 0
            ? info.total
            : 92 * 1024 * 1024;
          emitProgress({
            status: 'downloading',
            bytesLoaded: info.loaded,
            bytesTotal: total,
            pct: total > 0 ? info.loaded / total : 0,
            message: `Downloading voice (${formatMB(info.loaded)} / ${formatMB(total)})`,
          });
        }
      };

      const [model, tokenizer] = await Promise.all([
        StyleTextToSpeech2Model.from_pretrained(KOKORO_MODEL_REPO, {
          dtype: 'q8',
          device: 'wasm',
          progress_callback: progressCb,
        }),
        AutoTokenizer.from_pretrained(KOKORO_MODEL_REPO, {
          progress_callback: progressCb,
        }),
      ]);

      state.model = model;
      state.tokenizer = tokenizer;
      state.Tensor = Tensor;
      state.phonemize = phonemize;
      setStatus('ready');
      emitProgress({
        status: 'ready',
        bytesLoaded: 0,
        bytesTotal: 0,
        pct: 1,
        message: 'Hindi voice ready.',
      });

      if (import.meta.env.DEV) {
        (window as any).__zoroKokoroHindi = { model, tokenizer, phonemize };
      }
    } catch (err) {
      setStatus('error');
      const msg = err instanceof Error ? err.message : String(err);
      state.errorMessage = msg || 'Unknown Hindi voice init error';
      console.error('[Kokoro Hindi init failed]', { err, msg });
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
 * Fetch and decode a voice embedding (.bin) for the given Kokoro voice id.
 * Caches via the browser Cache API (same key the kokoro-js node path uses)
 * and an in-memory Map for repeat synth in the same session.
 */
async function loadVoiceEmbedding(voiceId: string): Promise<Float32Array> {
  const memHit = voiceEmbeddingCache.get(voiceId);
  if (memHit) return memHit;

  const url = `https://huggingface.co/${KOKORO_MODEL_REPO}/resolve/main/voices/${voiceId}.bin`;

  // Cache API check (same key kokoro-js uses internally).
  let cachedBuf: ArrayBuffer | null = null;
  try {
    const cache = await caches.open('kokoro-voices');
    const hit = await cache.match(url);
    if (hit) cachedBuf = await hit.arrayBuffer();
  } catch {
    // Some browsers (private mode) block Cache API — fall through to fetch.
  }

  if (!cachedBuf) {
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new VoiceError(
        'MODEL_DOWNLOAD_FAILED',
        `Voice file fetch failed for ${voiceId}: HTTP ${resp.status}`,
      );
    }
    cachedBuf = await resp.arrayBuffer();
    try {
      const cache = await caches.open('kokoro-voices');
      await cache.put(url, new Response(cachedBuf, { headers: resp.headers }));
    } catch {
      // ignore cache write failures
    }
  }

  const arr = new Float32Array(cachedBuf);
  voiceEmbeddingCache.set(voiceId, arr);
  return arr;
}

/**
 * Synthesize Hindi text → audio using the Kokoro model + Hindi phonemizer.
 *
 * The flow mirrors kokoro-js's generate() — phonemize text, tokenize the
 * phoneme string, slice the voice embedding by token count, run the model —
 * but with `phonemize(text, "hi")` so eSpeak NG produces correct Hindi IPA.
 */
export async function synthesizeHindi(
  text: string,
  voiceId: string = 'hf_alpha',
  speed: number = 1.0,
): Promise<KokoroSynthesisResult> {
  if (state.status !== 'ready' || !state.model || !state.tokenizer || !state.phonemize || !state.Tensor) {
    throw new VoiceError(
      'RUNTIME_LOAD_FAILED',
      'Kokoro Hindi not initialized. Call initKokoroHindi() first.',
    );
  }
  const trimmed = text.trim();
  if (!trimmed) {
    throw new VoiceError('EMPTY_TEXT', 'Cannot synthesize empty text.');
  }

  const start = Date.now();
  try {
    // 1. Hindi phonemes via eSpeak NG.
    const phonemeArr = await state.phonemize(trimmed, 'hi');
    const phonemes = (phonemeArr ?? []).join(' ').trim();
    if (!phonemes) {
      throw new VoiceError(
        'SYNTHESIS_FAILED',
        'Hindi phonemizer returned no phonemes for input.',
      );
    }

    // 2. Tokenize the phoneme string.
    const { input_ids } = state.tokenizer(phonemes, { truncation: true });

    // 3. Load the voice embedding and slice by token count
    //    (kokoro-js generate_from_ids parity: offset = 256 * clamped(tokens-2, 0, 509)).
    const fullEmbedding = await loadVoiceEmbedding(voiceId);
    const tokenLen = input_ids.dims.at(-1) as number;
    const clamped = Math.min(Math.max(tokenLen - 2, 0), 509);
    const offset = 256 * clamped;
    const style = fullEmbedding.slice(offset, offset + 256);

    // 4. Run the model.
    const styleTensor = new state.Tensor('float32', style, [1, 256]);
    const speedTensor = new state.Tensor('float32', [speed], [1]);
    const { waveform } = await state.model({
      input_ids,
      style: styleTensor,
      speed: speedTensor,
    });

    const samples = waveform.data as Float32Array;
    if (!(samples instanceof Float32Array) || samples.length === 0) {
      throw new VoiceError(
        'SYNTHESIS_FAILED',
        'Kokoro Hindi model returned empty waveform.',
      );
    }

    return {
      samples,
      sampleRate: 24000, // Kokoro fixed output rate
      synthesisDurationMs: Date.now() - start,
    };
  } catch (err) {
    if (err instanceof VoiceError) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    throw new VoiceError('SYNTHESIS_FAILED', msg, 'hi', err);
  }
}

// ── Public accessors ──────────────────────────────────────────────────────

export function getKokoroHindiStatus(): VoiceStatus {
  return state.status;
}

export function isKokoroHindiReady(): boolean {
  return state.status === 'ready';
}

export function getKokoroHindiErrorMessage(): string | null {
  return state.errorMessage;
}

export function onKokoroHindiStatusChange(fn: StatusListener): () => void {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

export function onKokoroHindiDownloadProgress(fn: ProgressListener): () => void {
  progressListeners.add(fn);
  return () => progressListeners.delete(fn);
}

function formatMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
