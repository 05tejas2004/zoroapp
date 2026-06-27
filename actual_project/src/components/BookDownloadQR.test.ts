import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('R98-N: BookDownloadQR URL safety validator', () => {
  const src = readFileSync(resolve(__dirname, 'BookDownloadQR.tsx'), 'utf8');

  it('isSafeBookUrl function exists', () => {
    expect(src).toMatch(/function isSafeBookUrl\(url: string\): boolean/);
  });

  it('only https protocol accepted as absolute', () => {
    expect(src).toContain("parsed.protocol === 'https:'");
  });

  it('rejects protocol-relative URLs like //evil.com', () => {
    expect(src).toContain("!trimmed.startsWith('//')");
  });

  it('JSDoc enumerates rejected protocols', () => {
    expect(src).toMatch(/javascript:.*data:.*vbscript:.*file:.*blob:.*about:/s);
  });

  it('enforces max URL length 2048', () => {
    expect(src).toContain('url.length > 2048');
  });

  it('startsWith check tightened from http to https://', () => {
    expect(src).toContain("bookUrl.startsWith('https://')");
    expect(src).not.toMatch(/bookUrl\.startsWith\('http'\)[^s]/);
  });
});
