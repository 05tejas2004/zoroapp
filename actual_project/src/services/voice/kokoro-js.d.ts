// Ambient module declarations for kokoro-js and @huggingface/transformers.
//
// These dependencies are imported dynamically inside KokoroService.ts so the
// main bundle stays lean. Until the npm packages are installed, this stub
// keeps TypeScript happy at build time. Once `npm install` pulls the real
// packages, their bundled .d.ts files take over (TypeScript prefers actual
// package types over ambient declarations).
//
// Same pattern as services/gemma/mediapipe-genai.d.ts.

declare module 'kokoro-js';
declare module '@huggingface/transformers';
