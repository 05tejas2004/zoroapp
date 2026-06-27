import { describe, it, expect } from 'vitest';
import { encryptWithPassword, decryptWithPassword } from './secureStorage';

// ─────────────────────────────────────────────────────────────────────────────
// R98-A regression suite — password-based AES-GCM backup encryption
//
// THE BUG this prevents: ExportBackup.tsx previously used a trivially
// reversible XOR cipher for "encrypted" patient backups. Anyone with the
// downloaded file could decrypt it without the password — exporting PHI
// in plaintext-equivalent form (DPDPA violation).
//
// R98-A replaced it with real AES-GCM 256 + PBKDF2 100k iterations.
// These tests lock the contract so a future refactor cannot silently
// regress to a weaker cipher.
//
// Node 19+ exposes Web Crypto via globalThis.crypto — no polyfill required.
// ─────────────────────────────────────────────────────────────────────────────

describe('R98-A: encryptWithPassword / decryptWithPassword (AES-GCM 256 + PBKDF2)', () => {
  it('roundtrips a JSON backup correctly', async () => {
    const backup = JSON.stringify({
      userData: { name: 'Test Patient', conditions: ['T2D', 'MASLD'] },
      healthMetrics: [{ hba1c: 8.2, date: '2026-05-28' }],
      journal: 'Felt better after switching to ghee.',
    });
    const password = 'correct-horse-battery-staple';

    const encrypted = await encryptWithPassword(backup, password);
    const decrypted = await decryptWithPassword(encrypted, password);

    expect(decrypted).toBe(backup);
    // Verify it's actually parseable JSON, not just a string match
    expect(JSON.parse(decrypted).userData.name).toBe('Test Patient');
  });

  it('wrong password throws (AES-GCM auth tag rejects)', async () => {
    const plaintext = 'sensitive patient note';
    const correctPassword = 'right-password';
    const wrongPassword = 'wrong-password';

    const encrypted = await encryptWithPassword(plaintext, correctPassword);

    // AES-GCM's authentication tag MUST reject the wrong password —
    // not silently return garbage. This is the core security property.
    await expect(decryptWithPassword(encrypted, wrongPassword)).rejects.toThrow();
  });

  it('two encryptions of same plaintext produce different ciphertexts (random IV+salt)', async () => {
    const plaintext = 'identical payload';
    const password = 'same-password';

    const ct1 = await encryptWithPassword(plaintext, password);
    const ct2 = await encryptWithPassword(plaintext, password);

    // Semantic security: same plaintext + same password MUST yield
    // different ciphertexts each call (random salt + random IV).
    expect(ct1).not.toBe(ct2);

    // But both must still decrypt back to the same plaintext
    expect(await decryptWithPassword(ct1, password)).toBe(plaintext);
    expect(await decryptWithPassword(ct2, password)).toBe(plaintext);
  });

  it('produces output that base64-decodes to >28 bytes (salt+iv+ciphertext)', async () => {
    const encrypted = await encryptWithPassword('x', 'pw');
    // Base64 → binary length check.
    // Format: salt(16) + iv(12) + ciphertext(≥1 + 16-byte GCM tag).
    // Minimum total = 16 + 12 + 1 + 16 = 45 bytes; we assert > 28 to
    // confirm the salt+iv prefix is actually present.
    const binary = Buffer.from(encrypted, 'base64');
    expect(binary.length).toBeGreaterThan(28);
  });

  it('handles empty plaintext', async () => {
    // Edge case: encrypting an empty string should still produce a valid
    // ciphertext (with auth tag) that decrypts back to empty.
    const encrypted = await encryptWithPassword('', 'pw');
    const decrypted = await decryptWithPassword(encrypted, 'pw');
    expect(decrypted).toBe('');
  });

  it('handles Unicode plaintext (Devanagari, Telugu, emoji)', async () => {
    // Real patient backups contain Hindi/Telugu/Kannada text + medical
    // emojis. Verify TextEncoder/TextDecoder roundtrip is preserved.
    const plaintext = '⚠️ रुकें — ఆగండి — ನಿಲ್ಲಿಸಿ — Patient: संजय 🩺';
    const encrypted = await encryptWithPassword(plaintext, 'pw');
    const decrypted = await decryptWithPassword(encrypted, 'pw');
    expect(decrypted).toBe(plaintext);
  });

  it('tampered ciphertext throws (AES-GCM integrity)', async () => {
    // If an attacker modifies even a single byte of the ciphertext,
    // AES-GCM's auth tag MUST reject it. This proves it's not a
    // trivial cipher like the old XOR.
    const encrypted = await encryptWithPassword('payload', 'pw');
    // Flip a bit in the last byte (the GCM auth tag region)
    const tampered = encrypted.slice(0, -2) + (encrypted.slice(-2) === 'AA' ? 'BB' : 'AA');
    await expect(decryptWithPassword(tampered, 'pw')).rejects.toThrow();
  });
});
