import type { ModelDownloadProgress } from './types';

// Gemma 3 1B INT4 model URL.
//
// DEV: served via Vite same-origin proxy `/dev-gemma-model.task` because
// GitHub Releases don't send Access-Control-Allow-Origin, so a direct
// browser fetch from localhost would be blocked by CORS.
//
// PRODUCTION TODO (Sir's next action — DO NOT SHIP WITHOUT THIS):
// move the model to a CORS-friendly host. Two recommended options:
//   1. HuggingFace Hub under Sir's own namespace (5-min upload, free,
//      browser-friendly CORS by design). URL pattern:
//      https://huggingface.co/{username}/{repo}/resolve/main/{file}
//   2. Cloudflare R2 with custom domain (10-min setup, free tier, custom
//      CORS config). URL pattern: https://models.yourdomain.com/{file}
//
// Once the production URL is known, replace this constant with it.
const GEMMA_MODEL_URL =
  import.meta.env.DEV
    ? '/dev-gemma-model.task'
    : 'https://TODO-CORS-FRIENDLY-HOST.invalid/gemma3-1b-it-int4-web.task';

const MODEL_CACHE_KEY = 'zoro-gemma-3-1b-int4-web-v1';
const MODEL_CACHE_DB = 'zoro-gemma-models';
const MODEL_CACHE_STORE = 'models';

type ProgressCallback = (progress: ModelDownloadProgress) => void;

/**
 * Return the Gemma model as a Blob. Downloads on first call, then caches
 * in IndexedDB so subsequent loads are instant.
 *
 * Patient data never sent — only the model is fetched, once, from HuggingFace's
 * public CDN. After that, model stays on the device forever.
 */
export async function getGemmaModelBlob(onProgress?: ProgressCallback): Promise<Blob> {
  const cached = await readFromCache();
  if (cached) {
    onProgress?.({
      status: 'ready',
      bytesLoaded: cached.size,
      bytesTotal: cached.size,
      pct: 1,
      message: 'Model ready from cache.',
    });
    return cached;
  }

  onProgress?.({
    status: 'downloading',
    bytesLoaded: 0,
    bytesTotal: 0,
    pct: 0,
    message: 'Downloading assistant model (one-time, ~530 MB)...',
  });

  const blob = await downloadWithProgress(GEMMA_MODEL_URL, onProgress);

  onProgress?.({
    status: 'caching',
    bytesLoaded: blob.size,
    bytesTotal: blob.size,
    pct: 0.97,
    message: 'Saving model to device cache...',
  });
  await writeToCache(blob);

  onProgress?.({
    status: 'ready',
    bytesLoaded: blob.size,
    bytesTotal: blob.size,
    pct: 1,
    message: 'Model ready.',
  });
  return blob;
}

async function downloadWithProgress(
  url: string,
  onProgress?: ProgressCallback,
): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Model download failed: HTTP ${response.status}`);
  }

  const total = Number(response.headers.get('content-length') || 0);
  const reader = response.body?.getReader();
  if (!reader) {
    return await response.blob();
  }

  const chunks: Uint8Array[] = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    onProgress?.({
      status: 'downloading',
      bytesLoaded: loaded,
      bytesTotal: total,
      pct: total > 0 ? loaded / total : 0,
      message: `Downloading: ${(loaded / (1024 * 1024)).toFixed(1)} MB of ${(total / (1024 * 1024)).toFixed(0)} MB`,
    });
  }

  return new Blob(chunks);
}

async function readFromCache(): Promise<Blob | null> {
  try {
    const db = await openDB();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(MODEL_CACHE_STORE, 'readonly');
      const store = tx.objectStore(MODEL_CACHE_STORE);
      const req = store.get(MODEL_CACHE_KEY);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function writeToCache(blob: Blob): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MODEL_CACHE_STORE, 'readwrite');
      const store = tx.objectStore(MODEL_CACHE_STORE);
      const req = store.put(blob, MODEL_CACHE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    // Cache write failure is non-fatal — model just redownloads next time.
    console.warn('[Gemma] Failed to cache model:', err);
  }
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(MODEL_CACHE_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MODEL_CACHE_STORE)) {
        db.createObjectStore(MODEL_CACHE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Remove cached model — used when user disables the assistant in Settings. */
export async function clearModelCache(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MODEL_CACHE_STORE, 'readwrite');
      const store = tx.objectStore(MODEL_CACHE_STORE);
      const req = store.delete(MODEL_CACHE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Clearing missing cache is fine.
  }
}
