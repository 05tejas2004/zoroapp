import { useCallback, useEffect, useRef, useState } from 'react';
import { inferStreamRaw, isGemmaReady } from '../services/gemma';
import { composeGemma3Prompt } from '../services/gemma/systemPrompts/promptComposer';
import type {
  PatientContext,
  ConversationTurn,
} from '../services/gemma/systemPrompts/promptComposer';
import { routeAndSynthesize } from '../services/voice';

type Lang = 'en' | 'hi' | 'te' | 'kn';

// ─── Localized fallback messages (CRIT C3 + C5 from Phase 1 review) ──────────
// Patient sees these when the assistant isn't ready or when Gemma/Kokoro fails.
// Per Rule 12 every patient-facing string must be 4-language. Per Rule 5 every
// error path must surface Sir's contact 9993339383.
const NOT_READY_MSG: Record<Lang, string> = {
  en: "Phone-built-in assistant isn't enabled yet. Open the assistant card above and tap Enable. If it doesn't load, please call Dr. Srinivas — 9993339383.",
  hi: 'फ़ोन-built-in सहायक अभी enable नहीं है। ऊपर वाले card से Enable दबाएँ। फिर भी load न हो तो Dr. Srinivas को कॉल करें — 9993339383।',
  te: 'Phone-built-in సహాయకుడు ఇంకా enable కాలేదు. పైన ఉన్న card నుండి Enable నొక్కండి. ఇంకా load కాకపోతే Dr. Srinivas కి call చేయండి — 9993339383.',
  kn: 'Phone-built-in ಸಹಾಯಕ ಇನ್ನೂ enable ಆಗಿಲ್ಲ. ಮೇಲಿನ card ನಿಂದ Enable ಒತ್ತಿ. ಇನ್ನೂ load ಆಗದಿದ್ದರೆ Dr. Srinivas ಗೆ call ಮಾಡಿ — 9993339383.',
};

const ERROR_PREFIX: Record<Lang, string> = {
  en: "Couldn't generate a reply this time.",
  hi: 'इस बार जवाब नहीं बन पाया।',
  te: 'ఈసారి జవాబు రాలేదు.',
  kn: 'ಈ ಬಾರಿ ಉತ್ತರ ಬರಲಿಲ್ಲ.',
};

const ERROR_REFERRAL: Record<Lang, string> = {
  en: 'If this is urgent, please call Dr. Srinivas — 9993339383.',
  hi: 'अगर urgent है, Dr. Srinivas को कॉल करें — 9993339383।',
  te: 'Urgent అయితే Dr. Srinivas కి call చేయండి — 9993339383.',
  kn: 'Urgent ಇದ್ದರೆ Dr. Srinivas ಗೆ call ಮಾಡಿ — 9993339383.',
};

function pickLangSafe(lang: string): Lang {
  return lang === 'hi' || lang === 'te' || lang === 'kn' ? (lang as Lang) : 'en';
}

function localizedError(language: string, devMessage?: string): string {
  const l = pickLangSafe(language);
  const tail = ` ${ERROR_REFERRAL[l]}`;
  // We do NOT show the raw English Gemma stack/devMessage to the patient.
  return ERROR_PREFIX[l] + tail;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Patient's selected language at send time. */
  language: string;
  /** Streaming flag — true while assistant message is still arriving. */
  streaming: boolean;
  /** Wall-clock ms for the assistant response (set at done). */
  durationMs?: number;
  /** Localized error message if Gemma failed for this turn. */
  error?: string;
}

export interface DietMitraChatState {
  messages: ChatMessage[];
  isGemmaReady: boolean;
  isResponding: boolean;
  /** Send a user message; streams the assistant reply into the same id. */
  send: (text: string, language: string) => Promise<void>;
  /**
   * Speak an existing assistant message id via UnifiedVoiceService.
   * Returns when audio playback ends (or fails to start). Caller can await
   * this to keep the speaker-button "preparing/playing" state accurate.
   */
  speak: (messageId: string) => Promise<void>;
  /** Clear conversation, abort in-flight stream, stop any audio. */
  reset: () => void;
}

let messageIdSeq = 0;
function nextId() {
  return `msg-${++messageIdSeq}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Diet-Mitra chat hook.
 *
 * Hardened per Phase 1 adversarial review (2026-06-11):
 *  - CRIT C1: audio race / dual-playback / context-leak triplet — gen counter
 *    + close-old-before-await + onended Promise + clear onended before stop.
 *  - CRIT C3: 4-language NOT_READY message with Sir's 9993339383.
 *  - CRIT C5: localized error envelope with Sir's referral; raw err.message
 *    stays in dev console only.
 *  - IMP I1: reset() aborts in-flight stream (cancelToken pattern; Gemma's
 *    underlying MediaPipe stream can't be hard-cancelled, but we ignore
 *    further tokens and drop the assistant message).
 *  - IMP I2: iOS-safe AudioContext gesture handling via ctx.resume().
 *  - IMP I4: concurrent-send guard via inFlightRef.
 */
/**
 * Diet-Mitra chat hook.
 *
 * @param patient  Live PatientContext extracted from AppContext via
 *                 buildPatientContext(userData, healthData). Pass `{}` for
 *                 anonymous / pre-onboarding sessions — the composer
 *                 gracefully omits the context block in that case.
 */
export function useDietMitraChat(patient: PatientContext = {}): DietMitraChatState {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isResponding, setIsResponding] = useState(false);

  // Refs that need to survive across renders and outlive setState batches:
  //   - cancelTokenRef: incremented on reset()/unmount; streaming callback
  //     compares its captured token to drop late tokens after abort.
  //   - audioGenRef: incremented at start of each speak(); the post-await
  //     code path bails out if generation has changed.
  //   - audioRef: handle to the currently-playing AudioContext/source so we
  //     can stop on takeover or reset.
  //   - inFlightRef: guards against double-send during state propagation.
  //   - mountedRef: prevents setState after unmount.
  const cancelTokenRef = useRef(0);
  const audioGenRef = useRef(0);
  const audioRef = useRef<{ ctx: AudioContext; source: AudioBufferSourceNode; gen: number } | null>(null);
  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // On unmount: bump cancel token + stop any audio cleanly.
      cancelTokenRef.current++;
      audioGenRef.current++;
      stopCurrentAudio();
    };
  }, []);

  function stopCurrentAudio() {
    // WebSpeech path removed (Sir lock 2026-06-11). Only Kokoro AudioContext
    // playback remains — close it cleanly so a takeover or reset doesn't
    // leave a dangling source.
    const handle = audioRef.current;
    if (!handle) return;
    audioRef.current = null;
    // Clear onended FIRST so onended doesn't race-close the ctx with the
    // explicit close below (double-close → "Cannot close an AudioContext").
    try {
      handle.source.onended = null;
      handle.source.stop();
    } catch {
      // already stopped / never started
    }
    handle.ctx.close().catch(() => {});
  }

  function safeSetMessages(updater: (prev: ChatMessage[]) => ChatMessage[]) {
    if (!mountedRef.current) return;
    setMessages(updater);
  }

  // Build a full Gemma 3 native multi-turn prompt with all 5 intelligence
  // layers stacked into the first user turn:
  //   - 15-line locked clinical constraints
  //   - dynamic patient context (age, conditions, biomarkers, diet phase)
  //   - lesson grounding (top-K snippets, Phase 1.5 retriever will populate)
  //   - language anchor (script-lock per Gemma 3 1B's attention budget)
  //   - 10 multilingual few-shot examples in Sir's prescriptive voice
  // The composer emits the proper <start_of_turn>/<end_of_turn> token
  // structure expected by Gemma 3 chat-tuned models.
  const buildPrompt = (
    history: ChatMessage[],
    userTurn: string,
    language: string,
    patient: PatientContext,
  ): string => {
    const turns: ConversationTurn[] = history.map((m) => ({
      role: m.role,
      text: m.text,
    }));
    // Phase 1 chat scope (Sir lock 2026-06-11): EN/HI/TE only. Anything else
    // is gated by ChatComingSoon BEFORE the chat hook mounts, so reaching this
    // branch with a non-EN/HI/TE language indicates a bypass — fall back to
    // English defensively rather than passing 'kn' (or any other) into a
    // composer that no longer accepts it.
    const lang: 'en' | 'hi' | 'te' =
      language === 'hi' ? 'hi' :
      language === 'te' ? 'te' :
      'en';
    return composeGemma3Prompt({
      patient,
      language: lang,
      conversationHistory: turns,
      currentUserMessage: userTurn,
      // Phase 1.5 will populate this from an on-device lesson retriever.
      groundingSnippets: undefined,
    });
  };

  const send = useCallback(async (text: string, language: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    // IMP I4: synchronous double-tap / double-Enter guard. setState's async
    // nature can't protect against rapid taps; the ref does.
    if (inFlightRef.current) return;

    if (!isGemmaReady()) {
      safeSetMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: 'assistant',
          text: '',
          language,
          streaming: false,
          error: NOT_READY_MSG[pickLangSafe(language)],
        },
      ]);
      return;
    }

    inFlightRef.current = true;

    const userMsg: ChatMessage = {
      id: nextId(),
      role: 'user',
      text: trimmed,
      language,
      streaming: false,
    };
    const assistantId = nextId();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      language,
      streaming: true,
    };

    // Capture token BEFORE any state writes so reset() taken during this
    // function can invalidate this turn.
    const myToken = ++cancelTokenRef.current;

    // Snapshot prior history outside the setState updater — avoids the
    // StrictMode-double-invoke side-effect smell flagged in review.
    const priorHistory = messages;
    safeSetMessages((prev) => [...prev, userMsg, assistantMsg]);

    setIsResponding(true);
    const start = Date.now();
    try {
      await inferStreamRaw(
        buildPrompt(priorHistory, trimmed, language, patient),
        (chunk, done) => {
          // IMP I1: drop tokens that arrive after reset() bumped the token.
          if (cancelTokenRef.current !== myToken) return;
          safeSetMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, text: m.text + chunk, streaming: !done }
                : m
            )
          );
        }
      );
      if (cancelTokenRef.current !== myToken) return;
      const durationMs = Date.now() - start;
      safeSetMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, streaming: false, durationMs } : m
        )
      );
    } catch (err) {
      if (cancelTokenRef.current !== myToken) return;
      const devMessage = err instanceof Error ? err.message : String(err);
      console.warn('[Diet-Mitra stream failed]', devMessage);
      safeSetMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, streaming: false, error: localizedError(language, devMessage) }
            : m
        )
      );
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) setIsResponding(false);
    }
  }, [messages]);

  const speak = useCallback(async (messageId: string): Promise<void> => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg || !msg.text) return;

    // CRIT C1: bump generation BEFORE stopping prior audio. Any concurrent
    // speak() call post-await will see a different gen and bail. Then stop
    // the currently-playing audio (which clears audioRef synchronously).
    const myGen = ++audioGenRef.current;
    stopCurrentAudio();

    const outcome = await routeAndSynthesize({
      text: msg.text,
      language: msg.language,
    });

    if (myGen !== audioGenRef.current) return;            // a newer speak() took over
    if (!mountedRef.current) return;

    if (outcome.mode === 'web-speech-played') {
      // OS-native synth already finished playing; nothing more to do.
      return;
    }
    if (outcome.mode !== 'kokoro') {
      // 'badge' or 'error' — ChatMessage handles UI; we just exit cleanly.
      return;
    }

    const ctx = new AudioContext({ sampleRate: outcome.sampleRate });
    try {
      // IMP I2: iOS Safari requires resume in the gesture-stack of the tap.
      if (ctx.state !== 'running') {
        await ctx.resume().catch(() => {});
      }
      if (myGen !== audioGenRef.current || !mountedRef.current) {
        await ctx.close().catch(() => {});
        return;
      }

      const buffer = ctx.createBuffer(1, outcome.samples.length, outcome.sampleRate);
      buffer.copyToChannel(outcome.samples, 0, 0);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      const expectedMs = (outcome.samples.length / outcome.sampleRate) * 1000;
      await new Promise<void>((resolve) => {
        let settled = false;
        const settle = () => {
          if (settled) return;
          settled = true;
          // Only clear audioRef if WE are still the current handle. A newer
          // speak() may have replaced us already.
          if (audioRef.current?.gen === myGen) {
            audioRef.current = null;
          }
          ctx.close().catch(() => {});
          resolve();
        };
        source.onended = settle;
        // CRIT-L3 fix (Phase 1 verification workflow): assign audioRef BEFORE
        // source.start(). If we assign after, an ultra-short utterance (e.g.,
        // empty Hindi waveform) can fire `onended` inside the microtask
        // between `start()` and the assignment — `settle()` then reads
        // audioRef.current as null, skips clearing, the post-start assignment
        // wins, and the ctx leaks. On Safari each leaked AudioContext counts
        // against the 6-context hard cap.
        //
        // The earlier C1 concern (double-tap stopping a never-started source)
        // is already addressed because `stopCurrentAudio()` is idempotent —
        // it catches the InvalidStateError from stopping a not-yet-started
        // source, then `start()` below either succeeds or its own catch calls
        // `settle()` which cleans up.
        audioRef.current = { ctx, source, gen: myGen };
        try {
          source.start();
        } catch {
          settle();
          return;
        }
        setTimeout(settle, expectedMs + 500);
      });
    } catch (err) {
      // Defensive — close ctx if we never reached the awaited Promise.
      await ctx.close().catch(() => {});
      console.warn('[Diet-Mitra speak failed]', err);
    }
  }, [messages]);

  const reset = useCallback(() => {
    // IMP I1: bump cancel token so any in-flight stream's onToken callback
    // becomes a no-op. We can't hard-abort MediaPipe stream yet (Phase 2
    // task: thread AbortController into GemmaService).
    cancelTokenRef.current++;
    audioGenRef.current++;
    stopCurrentAudio();
    inFlightRef.current = false;
    setIsResponding(false);
    setMessages([]);
  }, []);

  return {
    messages,
    isGemmaReady: isGemmaReady(),
    isResponding,
    send,
    speak,
    reset,
  };
}
