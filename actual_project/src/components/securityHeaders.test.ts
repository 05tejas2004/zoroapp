import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// ─────────────────────────────────────────────────────────────────────────────
// R-FIX 2026-06-06 — Lesson-iframe framing regression guard.
//
// Every daily lesson renders inside a SAME-ORIGIN <iframe> in
// components/LessonModal.tsx (src = /lessons/day-N.<lang>.html). TWICE a
// "security hardening" pass has silently broken this:
//   • R65        → CSP `frame-src 'none'`
//   • R39-M1     → HTTP header `X-Frame-Options: DENY`
// Both forbid ALL framing (including self), so every lesson rendered BLANK while
// the audio still played ("only voice came"). It is invisible to TypeScript,
// build and the old test suite — only a real browser caught it.
//
// These assertions FAIL the build the instant framing is re-locked too tightly,
// so a blank lesson can never reach a patient again. If you genuinely must change
// framing policy, update these expectations deliberately and re-verify the lesson
// viewer in a real browser first (MEMORY Rule 1 / Rule 2).
// ─────────────────────────────────────────────────────────────────────────────
describe('Security headers must not block the same-origin lesson iframe', () => {
  const root = resolve(__dirname, '..');

  it("index.html CSP allows same-origin framing (frame-src 'self', never 'none')", () => {
    const html = readFileSync(resolve(root, 'index.html'), 'utf8');
    const csp = html.match(/Content-Security-Policy[^>]*content="([^"]*)"/);
    expect(csp, 'CSP meta tag must exist in index.html').toBeTruthy();
    const content = csp![1];
    expect(content, "frame-src must allow 'self'").toMatch(/frame-src[^;]*'self'/);
    expect(content, "frame-src 'none' blocks lessons — forbidden").not.toMatch(/frame-src\s+'none'/);
  });

  it('vite dev server sends X-Frame-Options: SAMEORIGIN (never DENY)', () => {
    const cfg = readFileSync(resolve(root, 'vite.config.ts'), 'utf8');
    expect(cfg, 'X-Frame-Options must be SAMEORIGIN').toMatch(/['"]X-Frame-Options['"]\s*:\s*['"]SAMEORIGIN['"]/);
    expect(cfg, "X-Frame-Options: DENY blocks lessons — forbidden").not.toMatch(/['"]X-Frame-Options['"]\s*:\s*['"]DENY['"]/);
  });

  it('LessonModal cache-busts the lesson iframe URL so header fixes reach cached clients', () => {
    const modal = readFileSync(resolve(root, 'components/LessonModal.tsx'), 'utf8');
    expect(modal, 'lesson iframe URL should carry a ?v= cache-bust').toMatch(/\.html\?v=/);
  });
});
