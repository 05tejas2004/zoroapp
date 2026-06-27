import type { DeviceCapability, DeviceTier } from './types';

// Thresholds chosen for Indian smartphone market (median 6-8 GB RAM, floor 4 GB).
// See conversation 2026-06-10 + IDC/Counterpoint Q3 2025 data.
const MIN_RAM_FOR_GEMMA_GB = 4;
const MIN_STORAGE_FOR_MODEL_MB = 800; // 530 MB model + headroom for KV cache

/**
 * Detect whether the current device can run Gemma 3 1B on-device,
 * and at what tier (premium WebGPU / compatible WASM / light fallback).
 *
 * Called once at app boot. Result cached in localStorage by the caller.
 */
export async function detectDeviceCapability(): Promise<DeviceCapability> {
  const hasWebGPU = typeof navigator !== 'undefined' && !!(navigator as any).gpu;
  const hasWASM = typeof WebAssembly !== 'undefined';
  const deviceMemoryGB = getDeviceMemoryGB();
  const storageAvailableMB = await getStorageAvailableMB();

  const tier = computeTier({ hasWebGPU, hasWASM, deviceMemoryGB, storageAvailableMB });

  return {
    tier,
    hasWebGPU,
    hasWASM,
    deviceMemoryGB,
    storageAvailableMB,
    shouldEnableAssistant: tier !== 'light',
    reason: reasonForTier(tier, hasWebGPU, hasWASM, deviceMemoryGB, storageAvailableMB),
  };
}

function getDeviceMemoryGB(): number | null {
  if (typeof navigator === 'undefined') return null;
  const dm = (navigator as any).deviceMemory;
  return typeof dm === 'number' ? dm : null;
}

async function getStorageAvailableMB(): Promise<number | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
    return null;
  }
  try {
    const est = await navigator.storage.estimate();
    if (typeof est.quota === 'number' && typeof est.usage === 'number') {
      return Math.floor((est.quota - est.usage) / (1024 * 1024));
    }
  } catch {
    // Some browsers throw in private mode — treat as unknown.
  }
  return null;
}

function computeTier(params: {
  hasWebGPU: boolean;
  hasWASM: boolean;
  deviceMemoryGB: number | null;
  storageAvailableMB: number | null;
}): DeviceTier {
  const { hasWebGPU, hasWASM, deviceMemoryGB, storageAvailableMB } = params;

  if (storageAvailableMB !== null && storageAvailableMB < MIN_STORAGE_FOR_MODEL_MB) {
    return 'light';
  }
  if (deviceMemoryGB !== null && deviceMemoryGB < MIN_RAM_FOR_GEMMA_GB) {
    return 'light';
  }
  if (hasWebGPU) return 'premium';
  if (hasWASM) return 'compatible';
  return 'light';
}

function reasonForTier(
  tier: DeviceTier,
  hasWebGPU: boolean,
  hasWASM: boolean,
  ramGB: number | null,
  storageMB: number | null,
): string {
  switch (tier) {
    case 'premium':
      return `WebGPU available · RAM ${ramGB ?? 'unknown'} GB · storage ${storageMB ?? 'unknown'} MB free — assistant runs at full speed.`;
    case 'compatible':
      return `WASM fallback · RAM ${ramGB ?? 'unknown'} GB — assistant runs with reduced speed.`;
    case 'light':
      if (storageMB !== null && storageMB < MIN_STORAGE_FOR_MODEL_MB) {
        return `Storage low (${storageMB} MB free) — assistant unavailable. Deterministic features still work.`;
      }
      if (ramGB !== null && ramGB < MIN_RAM_FOR_GEMMA_GB) {
        return `Phone RAM ${ramGB} GB — assistant unavailable. Deterministic features still work.`;
      }
      return `Browser supports neither WebGPU nor WASM — assistant unavailable. Deterministic features still work.`;
  }
}
