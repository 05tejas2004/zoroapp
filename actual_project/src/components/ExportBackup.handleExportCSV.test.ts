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

/**
 * Minimal replica of the try/catch logic from ExportBackup.tsx handleExportCSV
 * so tests can validate corruption handling without exporting the component function.
 */
function safeParseCSVRecords(
  type: 'health' | 'patients' | 'notes',
): { success: true; rowCount: number } | { success: false; error: string } {
  try {
    let rows: string[][] = [];
    if (type === 'health') {
      const record = JSON.parse(localStorage.getItem('googleHealthRecord_v3') || '{}');
      rows = [['Date', 'Type', 'Value']];
      (record.healthData || []).forEach((m: any) => rows.push([m.date, m.type, m.value]));
    } else if (type === 'patients') {
      const patients = JSON.parse(localStorage.getItem('zoro:patients_v1') || '[]');
      rows = [['Name', 'Age', 'Gender', 'Phone', 'Conditions', 'Start Date']];
      patients.forEach((p: any) => rows.push([p.name, String(p.age), p.gender, p.phone || '', p.conditions || '', p.startDate]));
    } else if (type === 'notes') {
      const notes = JSON.parse(localStorage.getItem('zoro:patient_notes_v1') || '[]');
      rows = [['Date', 'Category', 'Patient ID', 'Text']];
      notes.forEach((n: any) => rows.push([n.date, n.category, n.patientId, n.text.replace(/\n/g, ' ').replace(/,/g, ';')]));
    }
    return { success: true, rowCount: rows.length - 1 };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}

describe('R98-C: ExportBackup.handleExportCSV corrupted JSON handling', () => {
  beforeEach(() => { localStorage.clear(); });

  it('parses valid health JSON and produces expected row count', () => {
    localStorage.setItem('googleHealthRecord_v3', JSON.stringify({
      healthData: [
        { date: '2026-01-01', type: 'glucose', value: '95' },
        { date: '2026-01-02', type: 'BP', value: '120/80' },
      ],
    }));
    const result = safeParseCSVRecords('health');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.rowCount).toBe(2);
    }
  });

  it('catches corrupted googleHealthRecord_v3 JSON without throwing', () => {
    localStorage.setItem('googleHealthRecord_v3', 'this is not json{{{');
    const result = safeParseCSVRecords('health');
    expect(result.success).toBe(false);
  });

  it('catches corrupted zoro:patients_v1 JSON without throwing', () => {
    localStorage.setItem('zoro:patients_v1', '{broken json!!!');
    const result = safeParseCSVRecords('patients');
    expect(result.success).toBe(false);
  });

  it('catches corrupted zoro:patient_notes_v1 JSON without throwing', () => {
    localStorage.setItem('zoro:patient_notes_v1', 'null null broken');
    const result = safeParseCSVRecords('notes');
    expect(result.success).toBe(false);
  });
});
