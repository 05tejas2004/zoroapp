// Public API for the on-device Gemma 3 1B INT4 assistant.
// Other parts of zoro-app should import ONLY from this barrel.

export {
  initGemma,
  infer,
  inferStream,
  inferStreamRaw,
  isGemmaReady,
  getGemmaStatus,
  getGemmaErrorMessage,
} from './GemmaService';

export { detectDeviceCapability } from './deviceCapability';
export { getGemmaModelBlob, clearModelCache } from './modelDownloader';

export { LAB_SCANNER_SYSTEM_PROMPT } from './systemPrompts/labScannerPrompt';
export { extractLabValuesWithGemma } from './labScannerGemma';

export type {
  DeviceTier,
  DeviceCapability,
  ModelDownloadStatus,
  ModelDownloadProgress,
  GemmaInferenceOptions,
  GemmaInferenceResult,
  AssistantSettings,
} from './types';
