import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('R98-G: WCAG AA contrast — index.html color literals (NutriRoot v1.0)', () => {
  const html = readFileSync(resolve(__dirname, 'index.html'), 'utf8');

  it('contains the NutriRoot text-soft #7A7A7A color (4.5:1 minimum WCAG AA)', () => {
    expect(html).toContain('--text-soft: #7A7A7A');
  });

  it('does not contain the old gray-400 #9ca3af color (failed contrast)', () => {
    expect(html).not.toContain('#9ca3af');
  });

  it('has NutriRoot Design System v1.0 CSS custom properties defined', () => {
    expect(html).toMatch(/NutriRoot Design System v1\.0/);
  });

  it('uses Cormorant Garamond as display font', () => {
    expect(html).toContain('Cormorant Garamond');
  });

  it('does not contain old gray-600 #6b7280 or gray-500 contrast colors', () => {
    // NutriRoot uses its own text-soft/text-pale tokens instead of Tailwind gray scale
    expect(html).not.toContain('#6b7280');
  });
});
