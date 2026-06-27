import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import {
  readPatientLanguage,
  SAFETY_PREFIX,
  withMultilingualSafetyPrefix,
} from './multilingualSafety';

// ─────────────────────────────────────────────────────────────────────────────
// R97-F multilingualSafety regression suite
//
// THE BUG this prevents: clinical safety messaging duplication between
// utils/patientGuard.ts and components/GuardBlockOverlay.tsx caused drift
// risk. R97-F centralized to one file. These tests guard the contract.
//
// vitest runs in Node by default — no localStorage. We mock it in-memory
// instead of pulling in jsdom (which would inflate test runtime + add a
// dependency we don't otherwise need).
// ─────────────────────────────────────────────────────────────────────────────

beforeAll(() => {
  if (typeof globalThis.localStorage === 'undefined') {
    const store = new Map<string, string>();
    const mock = {
      getItem: (k: string): string | null => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string): void => { store.set(k, String(v)); },
      removeItem: (k: string): void => { store.delete(k); },
      clear: (): void => { store.clear(); },
      get length(): number { return store.size; },
      key: (i: number): string | null => Array.from(store.keys())[i] ?? null,
    };
    Object.defineProperty(globalThis, 'localStorage', { value: mock, writable: true });
    // Also ensure `window` exists so readPatientLanguage's `typeof window` check passes
    if (typeof globalThis.window === 'undefined') {
      Object.defineProperty(globalThis, 'window', { value: globalThis, writable: true });
    }
  }
});

describe('R97-F: SAFETY_PREFIX dictionary', () => {
  it('has all 4 supported languages', () => {
    expect(SAFETY_PREFIX.en).toBeDefined();
    expect(SAFETY_PREFIX.hi).toBeDefined();
    expect(SAFETY_PREFIX.kn).toBeDefined();
    expect(SAFETY_PREFIX.te).toBeDefined();
  });

  it('English baseline is empty string', () => {
    expect(SAFETY_PREFIX.en).toBe('');
  });

  it('Hindi prefix contains clinic phone 9993339383', () => {
    expect(SAFETY_PREFIX.hi).toContain('9993339383');
  });

  it('Telugu prefix contains clinic phone 9993339383', () => {
    expect(SAFETY_PREFIX.te).toContain('9993339383');
  });

  it('Kannada prefix contains clinic phone 9993339383', () => {
    expect(SAFETY_PREFIX.kn).toContain('9993339383');
  });

  it('Hindi prefix contains warning emoji + Devanagari "रुकें"', () => {
    expect(SAFETY_PREFIX.hi).toContain('⚠️');
    expect(SAFETY_PREFIX.hi).toContain('रुकें');
  });

  it('Telugu prefix contains warning emoji + Telugu "ఆగండి"', () => {
    expect(SAFETY_PREFIX.te).toContain('⚠️');
    expect(SAFETY_PREFIX.te).toContain('ఆగండి');
  });

  it('Kannada prefix contains warning emoji + Kannada "ನಿಲ್ಲಿಸಿ"', () => {
    expect(SAFETY_PREFIX.kn).toContain('⚠️');
    expect(SAFETY_PREFIX.kn).toContain('ನಿಲ್ಲಿಸಿ');
  });
});

describe('R97-F: readPatientLanguage', () => {
  const originalLang =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem('zoro_language')
      : null;

  afterEach(() => {
    if (typeof localStorage === 'undefined') return;
    if (originalLang === null) localStorage.removeItem('zoro_language');
    else localStorage.setItem('zoro_language', originalLang);
  });

  it('returns "en" when zoro_language unset', () => {
    localStorage.removeItem('zoro_language');
    expect(readPatientLanguage()).toBe('en');
  });

  it('returns "hi" when zoro_language=hi', () => {
    localStorage.setItem('zoro_language', 'hi');
    expect(readPatientLanguage()).toBe('hi');
  });

  it('returns "te" when zoro_language=te', () => {
    localStorage.setItem('zoro_language', 'te');
    expect(readPatientLanguage()).toBe('te');
  });

  it('returns "kn" when zoro_language=kn', () => {
    localStorage.setItem('zoro_language', 'kn');
    expect(readPatientLanguage()).toBe('kn');
  });

  it('returns "en" for unsupported language ("fr")', () => {
    localStorage.setItem('zoro_language', 'fr');
    expect(readPatientLanguage()).toBe('en');
  });

  it('returns "en" for garbage value', () => {
    localStorage.setItem('zoro_language', '<<not-a-lang>>');
    expect(readPatientLanguage()).toBe('en');
  });
});

describe('R97-F: withMultilingualSafetyPrefix', () => {
  const originalLang =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem('zoro_language')
      : null;

  afterEach(() => {
    if (typeof localStorage === 'undefined') return;
    if (originalLang === null) localStorage.removeItem('zoro_language');
    else localStorage.setItem('zoro_language', originalLang);
  });

  it('prepends Hindi banner when lang=hi', () => {
    localStorage.setItem('zoro_language', 'hi');
    const wrapped = withMultilingualSafetyPrefix('Body text');
    expect(wrapped).toContain('रुकें');
    expect(wrapped).toContain('Body text');
    expect(wrapped.indexOf('रुकें')).toBeLessThan(wrapped.indexOf('Body text'));
  });

  it('returns body unchanged when lang=en (no prefix)', () => {
    localStorage.setItem('zoro_language', 'en');
    const wrapped = withMultilingualSafetyPrefix('English body');
    expect(wrapped).toBe('English body');
  });

  it('prepends Telugu banner when lang=te', () => {
    localStorage.setItem('zoro_language', 'te');
    const wrapped = withMultilingualSafetyPrefix('Body');
    expect(wrapped).toContain('ఆగండి');
  });

  it('prepends Kannada banner when lang=kn', () => {
    localStorage.setItem('zoro_language', 'kn');
    const wrapped = withMultilingualSafetyPrefix('Body');
    expect(wrapped).toContain('ನಿಲ್ಲಿಸಿ');
  });
});

describe('R97-H: language-injection perf optimization', () => {
  it('withMultilingualSafetyPrefix accepts explicit lang parameter', () => {
    const wrapped = withMultilingualSafetyPrefix('Body', 'hi');
    expect(wrapped).toContain('रुकें');
    expect(wrapped).toContain('Body');
  });

  it('withMultilingualSafetyPrefix falls back to readPatientLanguage when lang omitted', () => {
    localStorage.setItem('zoro_language', 'te');
    const wrapped = withMultilingualSafetyPrefix('Body');
    expect(wrapped).toContain('ఆగండి');
  });
});
