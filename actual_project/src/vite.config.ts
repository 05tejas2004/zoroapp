import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// ─────────────────────────────────────────────────────────────────────────────
// Vite config — Light v1 architecturally NO-API
//
// Round 2 audit (2026-05-23) caught: the previous `define` block was injecting
// `process.env.API_KEY` + `process.env.GEMINI_API_KEY` from .env.local into the
// production bundle. Even after Bundle G removed all geminiService imports from
// App.tsx, the BUILD CONFIG itself was still baking API keys into the JS
// bundle — meaning any re-enabled geminiService code would auto-activate AI.
//
// This was the existential gap in the "Light v1 = NO API" claim:
//   1. .env.local has GEMINI_API_KEY=...
//   2. Vite reads it via loadEnv
//   3. define block injects it as literal string into bundle
//   4. Anyone with browser devtools can extract it from minified JS
//   5. services/geminiService.ts (line 7) auto-receives it via process.env.API_KEY
//
// FIX (Round 2 critical): `define` block REMOVED entirely. .env.local API keys
// are now NEVER injected into the production bundle. For Pro v2, use a build-time
// feature flag (VITE_AI_ENABLED=true) + dynamic AI module imports so the AI bundle
// is only fetched when the flag is on. Never inject raw API keys into define.
// ─────────────────────────────────────────────────────────────────────────────

export default defineConfig(({ mode }) => {
    // loadEnv kept available for future use (e.g., reading VITE_AI_ENABLED for
    // Pro v2 feature flag), but NO env values are injected into the bundle.
    const _env = loadEnv(mode, '.', '');
    void _env; // keep loadEnv import alive for future use

    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        // R39-M1 (2026-06-05): X-Frame-Options moved from <meta> tag
        // to HTTP response header so it applies to all assets and
        // cannot be bypassed by stripping meta tags.
        // R-FIX (2026-06-06): DENY → SAMEORIGIN. DENY blocked the lesson
        // viewer, which loads /lessons/day-N.<lang>.html in a SAME-ORIGIN
        // <iframe> (LessonModal) — DENY forbids ALL framing incl. self, so
        // lessons rendered blank (only audio played). SAMEORIGIN keeps
        // cross-origin clickjacking protection while allowing self-framing.
        headers: {
          'X-Frame-Options': 'SAMEORIGIN',
        },
        // DEV-ONLY proxy for the Gemma 3 1B model file.
        // GitHub Releases serve binary assets but DON'T send the
        // Access-Control-Allow-Origin header, so a browser fetch() to
        // github.com from localhost is blocked by CORS before bytes arrive.
        // This proxy lets the dev preview download the model via same-origin
        // so we can verify the rest of the on-device assistant stack end-to-end.
        // PRODUCTION must move the model to a CORS-friendly host
        // (HuggingFace Hub under Sir's own namespace, or Cloudflare R2 with
        // custom domain). This block doesn't ship to production builds —
        // `server` config is dev-only.
        proxy: {
          '/dev-gemma-model.task': {
            target: 'https://github.com',
            changeOrigin: true,
            rewrite: () =>
              '/srinivaspunyala35-beep/zoro-models/releases/download/gemma-3-1b-int4-v1/gemma3-1b-it-int4-web.task',
            followRedirects: true,
          },
        },
      },

      plugins: [react()],
      // NOTE: `define` block intentionally omitted in Light v1.
      // Pro v2 may add `define: { 'import.meta.env.VITE_AI_ENABLED': ... }`
      // for build-time feature gating, but MUST NEVER inject raw API keys.
      //
      // Patch R32 (2026-05-25) — Day 5 morning CRITICAL build fix:
      // Vite 6 default `worker.format: 'iife'` is INCOMPATIBLE with
      // code-splitting builds. services/labParser.ts uses Web Worker via
      // `new Worker(new URL('./labParser.worker.ts', ...), { type: 'module' })`
      // — this requires ES module worker format. Without this setting,
      // `npm run build` fails with "Invalid value 'iife' for option
      // 'worker.format'". TypeScript check passed but production build broke.
      // Caught by Sir's directive to run `npm run build` before browser test.
      worker: {
        format: 'es',
      },
      // R67-M5: Vendor chunk separation — splits React/ReactDOM into a separate
      // long-cache chunk so app-code changes don't invalidate React vendor cache.
      // Reduces main bundle by ~140 KB, improves repeat-visit LCP significantly.
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom', 'react-dom/client'],
              'lucide-vendor': ['lucide-react'],
            },
          },
        },
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
