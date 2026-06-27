import { WHISPER_INPUT_SAMPLE_RATE } from './WhisperService';

// ─────────────────────────────────────────────────────────────────────────────
// MicCapture — mic permission + getUserMedia + MediaRecorder + decode +
// resample to 16 kHz mono Float32 for Whisper consumption.
//
// Memory discipline (Sir's RAM-clear directive):
//   Every transient buffer this module creates — Blob, ArrayBuffer, decoded
//   AudioBuffer, source AudioContext — is dropped the moment the Float32 is
//   handed to the caller. The caller (useVoiceInput) then hands the Float32
//   to WhisperService.transcribe() and nulls its own reference once that
//   resolves. Net: peak audio RAM is one 16 kHz Float32 buffer for the
//   length of one utterance.
//
// On-device guarantee:
//   getUserMedia() returns a local MediaStream — audio frames stay in the
//   browser process. MediaRecorder produces a Blob locally. AudioContext
//   decodes locally. There is no network call anywhere in this module.
// ─────────────────────────────────────────────────────────────────────────────

export type MicErrorCode =
  | 'PERMISSION_DENIED'
  | 'NO_DEVICE'
  | 'UNSUPPORTED'
  | 'RECORDER_FAILED'
  | 'DECODE_FAILED'
  | 'EMPTY_RECORDING';

export class MicError extends Error {
  constructor(public code: MicErrorCode, message: string) {
    super(message);
    this.name = 'MicError';
  }
}

/** Browser support check — used by UI to gate the mic button. */
export function isMicSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function' &&
    typeof window !== 'undefined' &&
    typeof window.MediaRecorder !== 'undefined'
  );
}

/**
 * One active recording session. Returned by `startRecording()`; the caller
 * holds this opaque handle and passes it to `stopRecordingAndDecode()`.
 */
export interface RecordingHandle {
  recorder: MediaRecorder;
  stream: MediaStream;
  chunks: Blob[];
  startedAt: number;
}

/**
 * Request mic permission and start recording. Returns a handle the caller
 * holds until `stopRecordingAndDecode()` is called.
 */
export async function startRecording(): Promise<RecordingHandle> {
  if (!isMicSupported()) {
    throw new MicError('UNSUPPORTED', 'Browser does not support mic capture.');
  }

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        // Echo + noise suppression help Whisper in noisy clinic environments.
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        // Whisper resamples internally, but capturing closer to its target
        // rate (16 kHz) reduces our work in `decodeAndResample`. We accept
        // whatever the device gives — the decoder normalises later.
        channelCount: 1,
      },
      video: false,
    });
  } catch (err) {
    const name = (err as Error)?.name ?? '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      throw new MicError('PERMISSION_DENIED', 'Microphone permission denied.');
    }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') {
      throw new MicError('NO_DEVICE', 'No microphone available on this device.');
    }
    throw new MicError(
      'RECORDER_FAILED',
      `getUserMedia failed: ${(err as Error)?.message ?? String(err)}`,
    );
  }

  // Prefer webm/opus → universally supported; fall back to default.
  const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
    ? 'audio/webm;codecs=opus'
    : MediaRecorder.isTypeSupported('audio/webm')
      ? 'audio/webm'
      : '';

  let recorder: MediaRecorder;
  try {
    recorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);
  } catch (err) {
    // Recorder ctor can throw on Safari for unsupported mime. Clean up.
    stream.getTracks().forEach((t) => t.stop());
    throw new MicError(
      'RECORDER_FAILED',
      `MediaRecorder init failed: ${(err as Error)?.message ?? String(err)}`,
    );
  }

  const chunks: Blob[] = [];
  recorder.ondataavailable = (ev: BlobEvent) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };
  recorder.start();

  return {
    recorder,
    stream,
    chunks,
    startedAt: Date.now(),
  };
}

/**
 * Stop the recorder, decode the captured audio to 16 kHz mono Float32, and
 * release ALL transient buffers (stream tracks, AudioContext, Blob, chunks).
 *
 * Returns the Float32 the caller will hand to Whisper. The caller must null
 * its outer reference after Whisper finishes.
 */
export async function stopRecordingAndDecode(
  handle: RecordingHandle,
): Promise<Float32Array> {
  const { recorder, stream, chunks } = handle;

  // CRIT-L4 fix (Phase 1 verification workflow): wrap the whole body in
  // try/finally so the MediaStream is ALWAYS released — even if recorder.stop()
  // rejects or decodeAudioData throws. Previously a reject path skipped
  // stream.getTracks().stop() and left the OS mic indicator ON, breaking
  // patient trust ("why is my microphone still recording after I cancelled?").
  let ctx: AudioContext | null = null;
  try {
    // Wait for the recorder to flush its last frame.
    const finalBlob: Blob = await new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => {
        try {
          const mime = chunks[0]?.type || 'audio/webm';
          resolve(new Blob(chunks, { type: mime }));
        } catch (err) {
          reject(err);
        }
      };
      recorder.onerror = (ev) =>
        reject(new MicError('RECORDER_FAILED', String((ev as any)?.error ?? ev)));
      try {
        recorder.stop();
      } catch (err) {
        reject(err);
      }
    });

    if (finalBlob.size === 0) {
      throw new MicError('EMPTY_RECORDING', 'Recording was empty.');
    }

    // Decode the blob to PCM via a one-shot AudioContext, then resample to
    // Whisper's expected rate.
    const arrayBuffer = await finalBlob.arrayBuffer();
    ctx = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: WHISPER_INPUT_SAMPLE_RATE,
    });
    let decoded: AudioBuffer;
    try {
      decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    } catch (err) {
      throw new MicError(
        'DECODE_FAILED',
        `decodeAudioData failed: ${(err as Error)?.message ?? String(err)}`,
      );
    }

    // Downmix to mono — sum channels then divide by channel count.
    const target = await downmixAndResample(decoded, WHISPER_INPUT_SAMPLE_RATE);
    return target;
  } finally {
    // Always release the mic device + close the decode ctx + clear chunks,
    // regardless of which branch above threw. The OS mic indicator drops
    // synchronously when the last track is stopped — patient sees confirmation
    // that recording is actually over.
    stream.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {
        // ignore
      }
    });
    if (ctx) {
      await ctx.close().catch(() => {});
    }
    handle.chunks.length = 0;
  }
}

/**
 * Downmix to mono and resample to `targetRate`. If the AudioContext already
 * sampled at the target rate (we requested it in the ctor), `resampling`
 * collapses to a fast pass-through.
 */
async function downmixAndResample(
  buffer: AudioBuffer,
  targetRate: number,
): Promise<Float32Array> {
  const channels = buffer.numberOfChannels;
  const sourceLength = buffer.length;
  const monoSource = new Float32Array(sourceLength);

  if (channels === 1) {
    buffer.copyFromChannel(monoSource, 0, 0);
  } else {
    const tmp = new Float32Array(sourceLength);
    for (let ch = 0; ch < channels; ch++) {
      buffer.copyFromChannel(tmp, ch, 0);
      for (let i = 0; i < sourceLength; i++) monoSource[i] += tmp[i];
    }
    for (let i = 0; i < sourceLength; i++) monoSource[i] /= channels;
  }

  if (buffer.sampleRate === targetRate) {
    return monoSource;
  }

  // Resample via OfflineAudioContext — quality is browser-implementation
  // dependent but uniformly acceptable for Whisper's robust input handling.
  const offline = new (window.OfflineAudioContext ||
    (window as any).webkitOfflineAudioContext)(
    1,
    Math.ceil((sourceLength * targetRate) / buffer.sampleRate),
    targetRate,
  );
  const monoBuffer = offline.createBuffer(1, sourceLength, buffer.sampleRate);
  monoBuffer.copyToChannel(monoSource, 0, 0);
  const src = offline.createBufferSource();
  src.buffer = monoBuffer;
  src.connect(offline.destination);
  src.start();
  const rendered = await offline.startRendering();
  const out = new Float32Array(rendered.length);
  rendered.copyFromChannel(out, 0, 0);
  return out;
}

/**
 * Aborts a running recording without producing audio. Used when the user
 * cancels the hold-to-talk gesture mid-recording (e.g., drags off the
 * button). Cleans up the stream + recorder safely.
 */
export function abortRecording(handle: RecordingHandle | null): void {
  if (!handle) return;
  try {
    if (handle.recorder.state !== 'inactive') {
      handle.recorder.onstop = null as any;
      handle.recorder.onerror = null as any;
      handle.recorder.stop();
    }
  } catch {
    // ignore
  }
  handle.stream.getTracks().forEach((t) => {
    try {
      t.stop();
    } catch {
      // ignore
    }
  });
  handle.chunks.length = 0;
}
