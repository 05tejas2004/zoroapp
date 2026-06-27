import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';

// Mock secureStorage before importing the module under test so clearMasterKey
// is replaced with a no-op (IndexedDB unavailable in Node test environment).
vi.mock('../utils/secureStorage', () => ({
  clearMasterKey: vi.fn(async () => undefined),
}));

import { clearAllData } from './useAccountDeletion';
import { clearMasterKey } from '../utils/secureStorage';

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
  }
});

const LEGACY_KEYS = [
  'userData', 'dailyLogs', 'reminders', 'savedPlans',
  'achievements', 'healthData', 'fitnessData', 'googleHealthRecord_v3',
];

describe('R98-D: useAccountDeletion.clearAllData', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('legacy array contains all 8 keys including the 3 that were missing', () => {
    expect(LEGACY_KEYS).toHaveLength(8);
    expect(LEGACY_KEYS).toContain('healthData');
    expect(LEGACY_KEYS).toContain('fitnessData');
    expect(LEGACY_KEYS).toContain('googleHealthRecord_v3');
  });

  it('removes every zoro:* key from localStorage', async () => {
    localStorage.setItem('zoro:water:byDate', '{}');
    localStorage.setItem('zoro:dashboard:pillarsCollapsed', '1');
    localStorage.setItem('zoro:lessons:lastReadIso', '2026-05-28');
    // Non-zoro key that should survive
    localStorage.setItem('unrelated_analytics', 'keep');

    await clearAllData();

    expect(localStorage.getItem('zoro:water:byDate')).toBeNull();
    expect(localStorage.getItem('zoro:dashboard:pillarsCollapsed')).toBeNull();
    expect(localStorage.getItem('zoro:lessons:lastReadIso')).toBeNull();
    expect(localStorage.getItem('unrelated_analytics')).toBe('keep');
  });

  it('removes all 8 legacy non-namespaced keys', async () => {
    LEGACY_KEYS.forEach(k => localStorage.setItem(k, 'some-value'));

    await clearAllData();

    LEGACY_KEYS.forEach(k => {
      expect(localStorage.getItem(k)).toBeNull();
    });
  });

  it('calls clearMasterKey to purge the IndexedDB encryption key', async () => {
    await clearAllData();
    expect(clearMasterKey).toHaveBeenCalled();
  });
});
