// Public barrel for the on-device voice (TTS) layer.
//
// Consumers should import from here, not from individual files:
//   import { initKokoro, routeAndSynthesize } from 'services/voice';
//
// Architecture (locked 2026-06-11):
//   - Hindi + English: Kokoro browser ONNX (Apache 2.0)
//   - Telugu + Kannada + other Indic: "Voice coming soon" badge
//   - Phase 2: Google TTS via Capacitor (Play Store deployment)

export {
  initKokoro,
  synthesize,
  speak,
  getDefaultVoiceId,
  getKokoroStatus,
  isKokoroReady,
  getKokoroErrorMessage,
  onKokoroStatusChange,
  onKokoroDownloadProgress,
} from './KokoroService';

export {
  initKokoroHindi,
  synthesizeHindi,
  getKokoroHindiStatus,
  isKokoroHindiReady,
  getKokoroHindiErrorMessage,
  onKokoroHindiStatusChange,
  onKokoroHindiDownloadProgress,
} from './KokoroHindiService';

export {
  initWhisper,
  transcribe,
  prewarmWhisper,
  getWhisperStatus,
  isWhisperReady,
  getWhisperErrorMessage,
  onWhisperStatusChange,
  onWhisperDownloadProgress,
  WHISPER_INPUT_SAMPLE_RATE,
} from './WhisperService';
export type { WhisperLanguage } from './WhisperService';

export {
  isMicSupported,
  startRecording,
  stopRecordingAndDecode,
  abortRecording,
  MicError,
} from './MicCapture';
export type { MicErrorCode, RecordingHandle } from './MicCapture';

export {
  routeAndSynthesize,
  canSpeak,
  isVoiceComingSoonLanguage,
  prewarmKokoroHindi,
} from './UnifiedVoiceService';

// WebSpeechAdapter removed entirely (Sir lock 2026-06-11). The OS-level TTS
// fallback path has been eliminated — Phase 1 chat is EN/HI voice + TE text
// only, gated by ChatComingSoon for everything else.

export {
  KOKORO_MODEL_REPO,
  KOKORO_QUANTIZATION,
  KOKORO_TOTAL_BUNDLE_MB,
  KOKORO_ENGLISH_VOICES,
  ALL_KOKORO_VOICES,
  KOKORO_DEFAULT_VOICE_BY_LANG,
  getKokoroVoice,
} from './kokoroModelConfig';


export type {
  KokoroLanguage,
  LanguageCode,
  VoiceStatus,
  VoiceDownloadStatusName,
  VoiceModelDownloadProgress,
  KokoroVoice,
  KokoroSynthesisOptions,
  KokoroSynthesisResult,
  FallbackMode,
  UnifiedVoiceRequest,
  UnifiedVoiceOutcome,
  StatusListener,
  ProgressListener,
  VoiceErrorCode,
} from './types';

export { VoiceError } from './types';
