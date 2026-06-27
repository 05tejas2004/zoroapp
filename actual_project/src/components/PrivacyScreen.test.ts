import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('R98-I: PrivacyScreen delete-confirm aria contract', () => {
  const src = readFileSync(resolve(__dirname, 'PrivacyScreen.tsx'), 'utf8');

  it('Input has aria-label bound to multilingual deleteAriaLabel', () => {
    expect(src).toMatch(/aria-label=\{deleteAriaLabel\}/);
  });

  it('Input has aria-describedby connecting to instructive paragraph', () => {
    expect(src).toMatch(/aria-describedby="delete-confirm-help"/);
    expect(src).toMatch(/id="delete-confirm-help"/);
  });

  it('Input has aria-required="true"', () => {
    expect(src).toMatch(/aria-required="true"/);
  });

  it('DELETE_ARIA_LABELS contains all 4 languages with script-specific text', () => {
    expect(src).toContain('खाता हटाने');
    expect(src).toContain('ఖాతా తొలగింపు');
    expect(src).toContain('ಖಾತೆ ಅಳಿಸುವಿಕೆ');
    expect(src).toContain('DELETE in capital letters');
  });
});
