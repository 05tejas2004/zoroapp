// ─────────────────────────────────────────────────────────────────────────────
// Zoro NutriDiet — Service Worker
// Strategy: app shell cached for offline, runtime cache for assets,
// network-first for index.html (so users get latest deploy).
// ─────────────────────────────────────────────────────────────────────────────

// R62 (2026-05-27) — Round 36 M10: bumped version to invalidate old caches and
// pre-cache the improved app-shell offline fallback. Bumping VERSION forces
// activate handler to delete the old `zoro-v1-*` caches.
// R69-HOTFIX (2026-05-27 night) — Bump to v3 to force cache eviction.
// CSP frame-src 'none' bug had broken lessons text; cache cleared so the
// fixed build + new MedicalConditionsStep gets fresh load on all clients.
const VERSION = 'zoro-v3';
const APP_SHELL_CACHE = `${VERSION}-shell`;
const RUNTIME_CACHE = `${VERSION}-runtime`;

// Minimal app shell — index.html + manifest. JS/CSS chunks cached at runtime
// because Vite emits hashed filenames per build.
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-maskable.svg',
];

// Install: pre-cache app shell.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_SHELL_CACHE).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()),
  );
});

// Activate: clean up old caches.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => !k.startsWith(VERSION))
          .map((k) => caches.delete(k)),
      ),
    ).then(() => self.clients.claim()),
  );
});

// Fetch strategy:
// - HTML (index.html / navigations) → network-first, fallback cache.
// - Static assets (JS, CSS, images) → cache-first, fallback network + cache.
// - API calls → network only, no caching (medical data must be fresh).
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Skip cross-origin (fonts, CDN) — let browser handle
  if (url.origin !== self.location.origin) return;

  // Skip API endpoints — no caching of medical/user data
  if (url.pathname.startsWith('/api/') || url.pathname.includes('generativelanguage')) {
    return;
  }

  // Navigations + HTML: network-first
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    // Patch R51 (2026-05-26) — Round 27 S1-C1 CRITICAL fix:
    // Do NOT cache the response from a navigation fetch. The HTML response
    // can contain personalized user data (name, conditions, lab values
    // rendered inline). Caching it leaks PHI to anyone reading the SW
    // cache (browser extension, forensic dump). Instead, always serve the
    // pre-cached app shell template — patient data hydrates from
    // localStorage at runtime as before.
    //
    // Patch R62 (2026-05-27) — Round 36 M10 fix:
    // Robust offline fallback chain. If network fails AND /index.html is
    // not in cache (e.g., service worker activated but install never ran
    // to completion in airplane mode), serve a minimal HTML response that
    // tells the patient the app is offline rather than showing the
// browser's default "No internet" page (which has no clinic
// contact, no instructions).
    event.respondWith(
      fetch(req)
        .then((res) => res)
        .catch(async () => {
          // 1st choice: app shell (Vite hydrates from localStorage offline)
          // R63 F7.4: ignoreSearch:true so /index.html?v=xxx matches the cached /index.html
          const shell = await caches.match('/index.html', { ignoreSearch: true });
          if (shell) return shell;
          // 2nd choice: any previously cached version of this URL (ignoreSearch for query params)
          const cachedReq = await caches.match(req, { ignoreSearch: true });
          if (cachedReq) return cachedReq;
          // 3rd choice: minimal inline offline page so patient sees something
          // sensible (and a clinic contact) instead of a blank browser error page.
          //
          // R63 F7.2: CSP inline style fix — replaced <style> block with per-element
          //   style="" attributes. A Content-Security-Policy that prohibits
          //   'unsafe-inline' would block a <style> tag but NOT element-level style=
          //   attributes (which are always allowed unless style-src 'none'). This
          //   matches the strictest CSP headers the app might add in future.
          //
          // R63 F7.5: Status changed from 200 → 503 (Service Unavailable) so that
          //   intermediary caches and monitoring tools correctly identify this as
          //   an offline-error response, not a successful page load. Added
          //   Cache-Control: no-store to prevent this error page from being cached.
          //
          // NOTE: Phone number hardcoded here by necessity (sw.js has no access to
          //   localStorage). F7.1 (build-time injection) deferred to R98-M.1.
          // R98-M (2026-05-28): drift-detection test in sw.test.ts asserts this hardcoded
          // phone matches CLINIC_CONFIG.phoneNumbers[0] — if you change the clinic phone
          // in CLINIC_CONFIG, update public/sw.js too (3 occurrences on this line) or CI fails.
          // R64 C1: Hardcoded doctor name removed from offline HTML — data minimization.
          // References "the clinic" instead, which has no clinic contact.
          return new Response(
            '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Zoro NutriDiet — Offline</title></head><body style="font-family:system-ui,-apple-system,sans-serif;background:#f0fdf4;color:#0f172a;padding:24px;text-align:center"><h1 style="color:#065f46;font-size:20px;margin-top:32px">Zoro NutriDiet — Heal From The Root</h1><p style="font-size:14px;color:#334155;max-width:480px;margin:8px auto">You are offline and the app could not be loaded. Your data is safe on this device. Please reconnect to the internet and try again.</p><p style="font-size:14px;color:#334155;max-width:480px;margin:8px auto">If you need help, call the clinic.</p><a href="tel:+919993339383" style="display:inline-block;margin-top:16px;padding:12px 20px;background:#059669;color:#fff;text-decoration:none;border-radius:9999px;font-weight:600;min-height:44px;min-width:44px">Call 9993339383</a></body></html>',
            {
              headers: {
                'Content-Type': 'text/html; charset=utf-8',
                'Cache-Control': 'no-store',
              },
              // R63 F7.5: 503 correctly signals "offline / service unavailable"
              status: 503,
            },
          );
        }),
    );
    return;
  }

  // Static assets: cache-first
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
          const copy = res.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    }),
  );
});

// Allow clients to skip waiting on update
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
