// Shared types for the Gemma 3 1B INT4 on-device assistant.
// Framework-agnostic — no React, no MediaPipe imports here.

export type DeviceTier =
  | 'premium'    // 4 GB+ RAM, WebGPU available — full Gemma at native speed
  | 'compatible' // 4 GB+ RAM, WASM only — Gemma runs but slower
  | 'light';     // < 4 GB RAM or unsupported browser — Gemma disabled, deterministic features only

export interface DeviceCapability {
  tier: DeviceTier;
  hasWebGPU: boolean;
  hasWASM: boolean;
  deviceMemoryGB: number | null;
  storageAvailableMB: number | null;
  shouldEnableAssistant: boolean;
  reason: string;
}

export type ModelDownloadStatus =
  | 'idle'
  | 'downloading'
  | 'caching'
  | 'ready'
  | 'error';

export interface ModelDownloadProgress {
  status: ModelDownloadStatus;
  bytesLoaded: number;
  bytesTotal: number;
  pct: number;
  message: string;
  errorMessage?: string;
}

export interface GemmaInferenceOptions {
  systemPrompt: string;
  maxTokens?: number;
  temperature?: number;
  topK?: number;
}

export interface GemmaInferenceResult {
  text: string;
  tokensGenerated: number;
  durationMs: number;
  truncated: boolean;
}

export interface AssistantSettings {
  enabled: boolean;
  tier: DeviceTier;
  modelReady: boolean;
  lastUsedAt: number | null;
}
