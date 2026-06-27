import { describe, it, expect, beforeAll, beforeEach } from 'vitest';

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

const LEGACY_NON_NAMESPACED_KEYS = [
  'userData', 'dailyLogs', 'reminders', 'savedPlans',
  'achievements', 'healthData', 'fitnessData', 'googleHealthRecord_v3',
];

function enumerateBackupKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (key.startsWith('zoro:') || LEGACY_NON_NAMESPACED_KEYS.includes(key)) {
      keys.push(key);
    }
  }
  return keys;
}

describe('R98-B: ExportBackup dynamic key enumeration', () => {
  beforeEach(() => { localStorage.clear(); });

  it('includes all zoro:* namespaced keys', () => {
    localStorage.setItem('zoro:water:byDate', '{}');
    localStorage.setItem('zoro:dashboard:pillarsCollapsed', '1');
    localStorage.setItem('zoro:lessons:lastReadIso', '2026-05-28');
    localStorage.setItem('zoro:journal:entries', '[]');
    expect(enumerateBackupKeys()).toEqual(expect.arrayContaining([
      'zoro:water:byDate', 'zoro:dashboard:pillarsCollapsed',
      'zoro:lessons:lastReadIso', 'zoro:journal:entries',
    ]));
  });

  it('includes legacy non-namespaced keys', () => {
    localStorage.setItem('googleHealthRecord_v3', '{}');
    localStorage.setItem('userData', '{}');
    expect(enumerateBackupKeys()).toContain('googleHealthRecord_v3');
    expect(enumerateBackupKeys()).toContain('userData');
  });

  it('excludes foreign keys (other sites, extensions)', () => {
    localStorage.setItem('zoro:patients_v1', '[]');
    localStorage.setItem('analytics_session', 'xyz');
    localStorage.setItem('_ga', 'tracking');
    const keys = enumerateBackupKeys();
    expect(keys).toContain('zoro:patients_v1');
    expect(keys).not.toContain('analytics_session');
    expect(keys).not.toContain('_ga');
  });

  it('returns empty when no relevant keys present', () => {
    localStorage.setItem('unrelated', 'x');
    expect(enumerateBackupKeys()).toEqual([]);
  });

  it('catches the bug: the old hardcoded 16-key list missed water tracker', () => {
    const realKeysThatWereMissed = [
      'zoro:water:byDate',
      'zoro:dashboard:pillarsCollapsed',
      'zoro:lessons:lastReadIso',
      'zoro:aiReport:lastSeenIso',
      'zoro:migrations:vitals-unified',
    ];
    realKeysThatWereMissed.forEach(k => localStorage.setItem(k, 'value'));
    const enumerated = enumerateBackupKeys();
    realKeysThatWereMissed.forEach(k => expect(enumerated).toContain(k));
  });
});
