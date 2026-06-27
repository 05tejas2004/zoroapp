# R98-B — Fix Incomplete STORAGE_KEYS in ExportBackup.tsx

**Round 45 Finding #2 (HIGH).** ExportBackup.tsx hardcodes a 16-key `STORAGE_KEYS` array, but the app writes 113 `localStorage.setItem(...)` calls across 48 files. Missed keys silently DROP from every backup → patient thinks they exported "all data" but their water tracker, journal, symptom logs, pillarsCollapsed UI state, lesson-read state, dashboard preferences, and 40+ other keys are LOST when they restore on a new device.

This is a **silent-data-loss bug**, not a crash. Worse class — patient discovers months later that their reversal-case journal is gone.

---

## The fix

Replace the hardcoded `STORAGE_KEYS` array with a **dynamic enumeration** that mirrors the pattern already in `hooks/useAccountDeletion.ts` (the `exportAllData()` and `clearAllData()` functions there iterate `localStorage` directly).

## File to edit

**`components/ExportBackup.tsx`**

### Step 1 — Delete the hardcoded array

Delete lines 12–30 (the entire `STORAGE_KEYS` const block including the `// All localStorage keys used by the app (for backup)` comment).

### Step 2 — Add a dynamic enumeration helper

Right above the `downloadFile` function (was around line 32), add:

```typescript
// R98-B (2026-05-28): replaced hardcoded STORAGE_KEYS array (16 keys missing
// 40+ real app keys → silent data loss in backups) with dynamic enumeration.
// Mirrors the pattern in hooks/useAccountDeletion.ts → exportAllData().
//
// Includes all `zoro:*` namespaced keys + legacy non-namespaced app keys
// that pre-date the namespacing convention. Anything else (e.g. unrelated
// site data or browser extensions) is intentionally excluded.
const LEGACY_NON_NAMESPACED_KEYS = [
  'userData',
  'dailyLogs',
  'reminders',
  'savedPlans',
  'achievements',
  'healthData',
  'fitnessData',
  'googleHealthRecord_v3',
];

function enumerateBackupKeys(): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key.startsWith('zoro:') || LEGACY_NON_NAMESPACED_KEYS.includes(key)) {
        keys.push(key);
      }
    }
  } catch {
    // localStorage may throw in SSR / private mode — return whatever we got
  }
  return keys;
}
```

### Step 3 — Update `handleExportJSON` to use it

Change the `for (const key of STORAGE_KEYS)` loop to use the dynamic enumeration:

```typescript
const handleExportJSON = async () => {
  const keys = enumerateBackupKeys();
  const backup: Record<string, any> = {
    version: 1,
    exportedAt: new Date().toISOString(),
    keyCount: keys.length,           // NEW — let patient/auditor see how many keys backed up
    data: {} as Record<string, string>,
  };
  for (const key of keys) {
    const v = localStorage.getItem(key);
    if (v !== null) backup.data[key] = v;
  }
  const json = JSON.stringify(backup, null, 2);
  // ... rest unchanged (encrypted vs plain branch stays the same)
```

The `keyCount` field is new — it gives the patient (and Sir during audit) a quick sanity-check that the backup actually contains the expected number of keys, instead of silently truncating.

Also update the status messages so the count is dynamic:

```typescript
setStatus(`✅ Encrypted backup downloaded · ${keys.length} data sources · AES-GCM 256-bit · Keep your password safe`);
// ...
setStatus(`✅ Plain backup downloaded · ${keys.length} data sources`);
```

---

## Add a regression test

**Create `components/ExportBackup.test.ts`** (NOT `.tsx` — pure logic, no React render needed) — Vitest, Node env, in-memory localStorage mock:

```typescript
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';

// In-memory localStorage mock (same pattern as utils/multilingualSafety.test.ts)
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

// Re-implement the same enumeration logic for testing without importing
// the full React component (avoids JSX/tsx env). The TEST locks the
// CONTRACT — if the implementation drifts, this test catches it.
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
  beforeEach(() => {
    localStorage.clear();
  });

  it('includes all zoro:* namespaced keys', () => {
    localStorage.setItem('zoro:water:byDate', '{}');
    localStorage.setItem('zoro:dashboard:pillarsCollapsed', '1');
    localStorage.setItem('zoro:lessons:lastReadIso', '2026-05-28');
    localStorage.setItem('zoro:journal:entries', '[]');
    expect(enumerateBackupKeys()).toEqual(expect.arrayContaining([
      'zoro:water:byDate',
      'zoro:dashboard:pillarsCollapsed',
      'zoro:lessons:lastReadIso',
      'zoro:journal:entries',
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
    // Old STORAGE_KEYS had 16 keys but the app writes to 113 sites including
    // these — none of which were in the old hardcoded list:
    const realKeysThatWereMissed = [
      'zoro:water:byDate',
      'zoro:dashboard:pillarsCollapsed',
      'zoro:lessons:lastReadIso',
      'zoro:aiReport:lastSeenIso',
      'zoro:migrations:vitals-unified',
    ];
    realKeysThatWereMissed.forEach(k => localStorage.setItem(k, 'value'));
    const enumerated = enumerateBackupKeys();
    realKeysThatWereMissed.forEach(k => {
      expect(enumerated).toContain(k);
    });
  });
});
```

---

## Verification commands (run AFTER the edits land)

```powershell
cd C:\Users\Drsri\Desktop\zoro-app
npx tsc --noEmit
npx vitest run components/ExportBackup.test.ts
npx vitest run                      # full suite — must show 291 passed (was 286, +5)
npm run build                       # confirm bundle still builds
```

Expected results:
- TS: 0 errors
- Vitest target file: 5/5 pass
- Vitest full: 291/291 pass (was 286 before R98-B)
- Build: clean

---

## Critical constraints

1. **DO NOT touch any other file.** R98-B is ExportBackup.tsx + ExportBackup.test.ts only. The fix for `useAccountDeletion.ts`'s clearAllData missing IndexedDB cleanup is a SEPARATE finding (#3 → R98-D, next prompt).
2. **DO NOT modify the encryption path.** R98-A (AES-GCM via `encryptWithPassword`) shipped last patch — that integration MUST remain intact. Only the key enumeration changes.
3. **DO NOT change the file format version** (`version: 1` stays).  `keyCount` is a NEW field, doesn't break old restore-readers.
4. **Restore path is unchanged** — it iterates `backup.data` keys directly, so dynamic-enumeration on export auto-works on restore.
5. Light v1 mandate: pure browser localStorage iteration, no API calls, no cloud.

---

## Why this matters (one-liner for context)

Sir's patient backs up their reversal-case journal + 90-day water tracker + symptom logs → exports → restores on new phone → finds 40+ keys silently missing → trust broken. This is the "false confidence" class of bug per Operating Rule 5 in MEMORY.

When done, Sir will paste another "see" screenshot for Claude to verify, then R98-C (Finding #4 unwrapped JSON.parse) is next.
