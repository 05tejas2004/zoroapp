import React, { useState } from 'react';
import { ChevronLeft, Download, Upload, Database, Shield, FileSpreadsheet, FileText } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
// R98-A (2026-05-28): replaced trivially reversible XOR cipher with
// real AES-GCM 256-bit encryption (PBKDF2-derived key).
import { encryptWithPassword, decryptWithPassword } from '../utils/secureStorage';

interface Props { navigateTo: (tab: string) => void; }

// R98-B (2026-05-28): replaced hardcoded 16-key STORAGE_KEYS array (missing
// 40+ real app keys → silent data loss in backups) with dynamic enumeration.
// Mirrors the pattern in hooks/useAccountDeletion.ts → exportAllData().
// Includes all `zoro:*` namespaced keys + legacy non-namespaced app keys
// that pre-date the namespacing convention. Excludes unrelated browser
// storage (other sites, extensions, analytics).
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

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const ExportBackup: React.FC<Props> = ({ navigateTo }) => {
  const [encryptionPassword, setEncryptionPassword] = useState('');
  const [restorePassword, setRestorePassword] = useState('');
  const [restoreData, setRestoreData] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');

  const handleExportJSON = async () => {
    const keys = enumerateBackupKeys();
    const backup: Record<string, any> = {
      version: 1,
      exportedAt: new Date().toISOString(),
      keyCount: keys.length,
      data: {} as Record<string, string>,
    };
    for (const key of keys) {
      const v = localStorage.getItem(key);
      if (v !== null) backup.data[key] = v;
    }
    const json = JSON.stringify(backup, null, 2);
    if (encryptionPassword) {
      try {
        const encrypted = await encryptWithPassword(json, encryptionPassword);
        downloadFile(encrypted, `zoro-backup-encrypted-${new Date().toISOString().split('T')[0]}.zbk`, 'text/plain');
        setStatus(`✅ Encrypted backup downloaded · ${keys.length} data sources · AES-GCM 256-bit · Keep your password safe`);
      } catch (err) {
        setStatus(`❌ Encryption failed: ${(err as Error).message}`);
      }
    } else {
      downloadFile(json, `zoro-backup-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
      setStatus(`✅ Plain backup downloaded · ${keys.length} data sources`);
    }
  };

  const handleExportCSV = (type: 'health' | 'patients' | 'notes') => {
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
      const csv = rows.map(r => r.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
      downloadFile(csv, `zoro-${type}-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
      setStatus(`✅ ${type} CSV downloaded · ${rows.length - 1} rows`);
    } catch (err) {
      setStatus(`❌ CSV export failed: ${(err as Error).message}. The localStorage data for this category may be corrupted — try the JSON backup instead.`);
    }
  };

  const handleFileRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      setRestoreData(evt.target?.result as string);
      setStatus(`📂 Loaded ${file.name} · ${file.name.endsWith('.zbk') ? 'encrypted' : 'plain'} backup ready to restore`);
    };
    reader.readAsText(file);
  };

  const handleRestore = async () => {
    if (!restoreData) return;
    try {
      let json = restoreData;
      // Plain JSON backups are raw text starting with `{`. AES-GCM encrypted
      // backups are base64 with random first char. R98-A FIX: previous logic
      // checked startsWith('eyJ') which would treat raw `{...}` JSON as
      // encrypted — breaking all plain restores. Correct check is `{`.
      const isEncrypted = !restoreData.trim().startsWith('{');
      if (isEncrypted) {
        if (!restorePassword) {
          alert('Encrypted backup detected. Enter the password.');
          return;
        }
        try {
          json = await decryptWithPassword(restoreData, restorePassword);
        } catch {
          setStatus('❌ Decryption failed: wrong password or corrupted backup file.');
          return;
        }
      }
      const backup = JSON.parse(json);
      if (!backup.data) throw new Error('Invalid backup format');
      if (!confirm(`Restore will OVERWRITE current data. Continue?\n\n${Object.keys(backup.data).length} data sources will be restored.`)) return;
      for (const [key, value] of Object.entries(backup.data)) {
        localStorage.setItem(key, value as string);
      }
      setStatus(`✅ Restored ${Object.keys(backup.data).length} data sources. Reload page to see restored data.`);
      setRestoreData(null);
    } catch (err) {
      setStatus(`❌ Restore failed: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button onClick={() => navigateTo('features_hub')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]">
        <ChevronLeft className="h-4 w-4" /> Back to All Features
      </button>

      <Card className="bg-gradient-to-br from-[#E8F2EB] to-[#FDF3DC] border-[#EDE7D9]">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Database className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">Export & Backup · डेटा निर्यात</p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#1A3D28] to-[#2D5A3D] bg-clip-text text-transparent">
            Data Portability
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">Export all your data · CSV/Excel for analysis · encrypted JSON backup · no cloud</p>
        </CardContent>
      </Card>

      {status && (
        <Card className="bg-[#FDF3DC] border-[#FDF3DC]">
          <CardContent className="p-3">
            <p className="text-sm text-[#C9963A]">{status}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#1A3D28] flex items-center gap-2"><FileSpreadsheet className="h-4 w-4" /> Excel/CSV Export</h3>
          <p className="text-xs text-[#2D5A3D]">Download specific data tables for analysis in Excel or Google Sheets.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <Button onClick={() => handleExportCSV('health')} variant="outline" className="text-sm">
              <Download className="h-3 w-3 mr-1" /> Lab Values & Metrics
            </Button>
            <Button onClick={() => handleExportCSV('patients')} variant="outline" className="text-sm">
              <Download className="h-3 w-3 mr-1" /> Patient Profiles
            </Button>
            <Button onClick={() => handleExportCSV('notes')} variant="outline" className="text-sm">
              <Download className="h-3 w-3 mr-1" /> Clinical Notes
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#1A3D28] flex items-center gap-2"><Shield className="h-4 w-4 text-[#2D5A3D]" /> Full Backup (JSON)</h3>
          <p className="text-xs text-[#2D5A3D]">Complete backup of ALL app data. Encrypt with a password to keep it safe on external storage.</p>
          <div>
            <label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Encryption Password (optional but recommended)</label>
            <Input type="password" value={encryptionPassword} onChange={(e) => setEncryptionPassword(e.target.value)}
              placeholder="Leave empty for plain JSON · or enter password for encrypted .zbk file" className="h-9 text-sm" />
          </div>
          <Button onClick={handleExportJSON} className="w-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">
            <Download className="h-4 w-4 mr-1" /> Download {encryptionPassword ? 'Encrypted Backup' : 'Plain Backup'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#1A3D28] flex items-center gap-2"><Upload className="h-4 w-4 text-[#2D5A3D]" /> Restore from Backup</h3>
          <p className="text-xs text-red-600 italic">⚠️ Restoring will OVERWRITE current data. Always export current data first as a precaution.</p>
          <Input type="file" accept=".json,.zbk" onChange={handleFileRestore} className="text-sm" />
          {restoreData && (
            <>
              <Input type="password" value={restorePassword} onChange={(e) => setRestorePassword(e.target.value)}
                placeholder="Enter password if encrypted backup" className="h-9 text-sm" />
              <Button onClick={handleRestore} className="w-full bg-[#C9963A] hover:bg-[#2D5A3D] text-white">
                Restore Now
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="bg-[#FDF3DC] border-[#FDF3DC]">
        <CardContent className="p-3">
          <p className="text-[12px] text-[#1A3D28]">
            <strong>What's included in backup:</strong> Patient profiles · Lab values · Daily logs · Body measurements · Sleep & mood logs · Appointments · Clinical notes · Prescriptions · Reminders · Voice notes · Settings
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
export default ExportBackup;
