import type {
  GemmaInferenceOptions,
  GemmaInferenceResult,
  ModelDownloadProgress,
} from './types';
import { getGemmaModelBlob } from './modelDownloader';
import { detectDeviceCapability } from './deviceCapability';

// MediaPipe's LLM Inference class — loaded dynamically so it doesn't bloat
// the main bundle for users whose device tier is 'light'.
type LlmInference = any;

type ServiceStatus = 'idle' | 'initializing' | 'ready' | 'unavailable' | 'error';

interface ServiceState {
  status: ServiceStatus;
  llm: LlmInference | null;
  errorMessage: string | null;
}

const state: ServiceState = {
  status: 'idle',
  llm: null,
  errorMessage: null,
};

let initPromise: Promise<void> | null = null;

/**
 * Initialize Gemma. Idempotent — repeat calls return the same promise.
 *
 * Performs:
 *   1. Device capability check (RAM, WebGPU, storage)
 *   2. Model download (cached after first call)
 *   3. MediaPipe LLM Inference setup with WebGPU or WASM delegate
 *
 * Throws if the device is unsupported. Catch and fall back to deterministic UX.
 */
export async function initGemma(
  onProgress?: (progress: ModelDownloadProgress) => void,
): Promise<void> {
  if (state.status === 'ready') return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    state.status = 'initializing';

    const capability = await detectDeviceCapability();
    if (!capability.shouldEnableAssistant) {
      state.status = 'unavailable';
      state.errorMessage = capability.reason;
      throw new Error(capability.reason);
    }

    const modelBlob = await getGemmaModelBlob(onProgress);

    // Dynamic import — pays the bundle cost only when the assistant is actually used.
    // Now that `@mediapipe/tasks-genai` is in package.json + node_modules, Vite
    // resolves and bundles it on-demand (lazy chunk) when this line first runs.
    const { FilesetResolver, LlmInference: LlmInferenceClass } = await import(
      '@mediapipe/tasks-genai'
    );

    const genaiFileset = await FilesetResolver.forGenAiTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-genai/wasm',
    );

    // Pass the model bytes directly via modelAssetBuffer rather than a Blob URL.
    // Some MediaPipe versions choke on blob: URLs (they internally try to fetch
    // the URL through a path that doesn't accept blob protocol). Passing the
    // bytes as Uint8Array always works.
    const modelBuffer = new Uint8Array(await modelBlob.arrayBuffer());

    try {
      state.llm = await LlmInferenceClass.createFromOptions(genaiFileset, {
        baseOptions: {
          modelAssetBuffer: modelBuffer,
          delegate: capability.hasWebGPU ? 'GPU' : 'CPU',
        },
        // 4096 = input + output budget. Our lab scanner system prompt is
        // ~1400 tokens; Diet-Mitra chatbot prompt + RAG context can be larger.
        // Gemma 3 1B supports 32K context, so 4096 is well within the model's
        // capability and gives comfortable headroom for replies.
        maxTokens: 4096,
        topK: 40,
        temperature: 0.7,
        randomSeed: 101,
      });
    } catch (err) {
      // Stash full error on window for diagnostic inspection from preview_eval
      (window as any).__gemmaInitError = err;
      const props = err && typeof err === 'object'
        ? Object.getOwnPropertyNames(err).reduce((acc, k) => {
            try { acc[k] = String((err as any)[k]); } catch { acc[k] = '<unreadable>'; }
            return acc;
          }, {} as Record<string, string>)
        : {};
      console.error('[Gemma LlmInference.createFromOptions failed]', {
        errString: String(err),
        errType: typeof err,
        errCtor: err?.constructor?.name,
        props,
      });
      throw err;
    }

    state.status = 'ready';
    state.errorMessage = null;
    // DEV ONLY: expose llm for diagnostic inference from preview_eval.
    // Removed in production via tree-shaking (import.meta.env.DEV).
    if (import.meta.env.DEV) {
      (window as any).__gemmaLlm = state.llm;
      (window as any).__gemmaInfer = (prompt: string) =>
        state.llm.generateResponse(prompt);
    }
  })();

  try {
    await initPromise;
  } catch (err) {
    state.status = 'error';
    // Coerce err to a useful string — MediaPipe sometimes throws Event objects
    // (network failures during model load) which have no .message property.
    let msg = '';
    if (err instanceof Error) {
      msg = err.message || err.name || String(err);
    } else if (err && typeof err === 'object') {
      msg = (err as any).message || (err as any).toString?.() || JSON.stringify(err);
    } else {
      msg = String(err);
    }
    state.errorMessage = msg || 'Unknown initialization error';
    // Log full details to console for diagnostics
    console.error('[Gemma init failed]', { err, msg, type: typeof err, isError: err instanceof Error });
    initPromise = null; // allow retry
    throw err;
  }
}

/**
 * Run a single inference. Throws if Gemma is not initialized.
 */
export async function infer(
  userPrompt: string,
  options: GemmaInferenceOptions,
): Promise<GemmaInferenceResult> {
  if (state.status !== 'ready' || !state.llm) {
    throw new Error('Gemma is not initialized. Call initGemma() first.');
  }

  const fullPrompt = composePrompt(options.systemPrompt, userPrompt);
  const start = Date.now();
  const response: string = await state.llm.generateResponse(fullPrompt);

  return {
    text: response,
    tokensGenerated: estimateTokens(response),
    durationMs: Date.now() - start,
    truncated: false,
  };
}

/**
 * Stream tokens as they're generated — for chat UI that types out in real-time.
 */
export async function inferStream(
  userPrompt: string,
  options: GemmaInferenceOptions,
  onToken: (chunk: string, done: boolean) => void,
): Promise<GemmaInferenceResult> {
  if (state.status !== 'ready' || !state.llm) {
    throw new Error('Gemma is not initialized. Call initGemma() first.');
  }

  const fullPrompt = composePrompt(options.systemPrompt, userPrompt);
  return inferStreamRawInternal(fullPrompt, onToken);
}

/**
 * Stream tokens with a CALLER-FORMATTED Gemma 3 multi-turn prompt.
 *
 * Unlike `inferStream`, this skips `composePrompt`'s single-turn wrap.
 * The caller is responsible for emitting the full
 *   <start_of_turn>user…<end_of_turn>
 *   <start_of_turn>model…<end_of_turn>
 *   …
 *   <start_of_turn>model
 * structure (left open so the model fills it in). Required for Diet-Mitra
 * chat which composes a system header + patient context + few-shot examples
 * + multi-turn history in one prompt.
 */
export async function inferStreamRaw(
  fullPrompt: string,
  onToken: (chunk: string, done: boolean) => void,
): Promise<GemmaInferenceResult> {
  if (state.status !== 'ready' || !state.llm) {
    throw new Error('Gemma is not initialized. Call initGemma() first.');
  }
  return inferStreamRawInternal(fullPrompt, onToken);
}

async function inferStreamRawInternal(
  fullPrompt: string,
  onToken: (chunk: string, done: boolean) => void,
): Promise<GemmaInferenceResult> {
  const start = Date.now();
  let fullText = '';

  await new Promise<void>((resolve) => {
    state.llm!.generateResponse(fullPrompt, (partial: string, done: boolean) => {
      fullText += partial;
      onToken(partial, done);
      if (done) resolve();
    });
  });

  return {
    text: fullText,
    tokensGenerated: estimateTokens(fullText),
    durationMs: Date.now() - start,
    truncated: false,
  };
}

function composePrompt(systemPrompt: string, userPrompt: string): string {
  // Gemma 3 chat template — single-turn for now; multi-turn lives in a separate
  // ChatSession wrapper we will add when the chatbot ships.
  return [
    '<start_of_turn>user',
    systemPrompt.trim(),
    '',
    userPrompt.trim(),
    '<end_of_turn>',
    '<start_of_turn>model',
  ].join('\n');
}

function estimateTokens(text: string): number {
  // Rough heuristic — actual tokenization happens inside MediaPipe.
  // Good enough for telemetry, not for billing (we have no billing).
  return Math.ceil(text.length / 4);
}

export function getGemmaStatus(): ServiceStatus {
  return state.status;
}

export function isGemmaReady(): boolean {
  return state.status === 'ready';
}

export function getGemmaErrorMessage(): string | null {
  return state.errorMessage;
}
