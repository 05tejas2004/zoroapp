import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('R98-H: BottomTabBar multilingual aria-labels', () => {
  const src = readFileSync(resolve(__dirname, 'BottomTabBar.tsx'), 'utf8');

  it('TAB_LABELS dictionary has all 4 supported languages', () => {
    expect(src).toMatch(/TAB_LABELS.*Record<SupportedLang/s);
    expect(src).toMatch(/en:.*home:.*'Home'/s);
    expect(src).toMatch(/hi:.*home:.*'होम'/s);
    expect(src).toMatch(/te:.*home:.*'హోం'/s);
    expect(src).toMatch(/kn:.*home:.*'ಮುಖಪುಟ'/s);
  });

  it('Hindi labels are all 5 present', () => {
    ['होम','लॉग','जोड़ें','ट्रैक','मैं'].forEach(l => expect(src).toContain(l));
  });

  it('Telugu labels are all 5 present', () => {
    ['హోం','లాగ్','జోడించు','ట్రాక్','నేను'].forEach(l => expect(src).toContain(l));
  });

  it('Kannada labels are all 5 present', () => {
    ['ಮುಖಪುಟ','ಲಾಗ್','ಸೇರಿಸಿ','ಟ್ರ್ಯಾಕ್','ನಾನು'].forEach(l => expect(src).toContain(l));
  });
});
