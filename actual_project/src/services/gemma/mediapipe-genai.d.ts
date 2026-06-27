// Ambient declaration for the @mediapipe/tasks-genai package.
//
// The package is imported dynamically inside GemmaService.ts so the main
// bundle stays lean. This stub keeps TypeScript happy before `npm install`
// pulls the real package. Once installed, the package's own .d.ts files
// take over (TypeScript module resolution prefers actual packages over
// ambient declarations).
declare module '@mediapipe/tasks-genai';
