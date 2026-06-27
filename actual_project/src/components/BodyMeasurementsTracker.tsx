import React, { useState, useMemo } from 'react';
import { ChevronLeft, Plus, Trash2, TrendingDown, TrendingUp, Ruler } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  loadBodyMeasurements,
  saveBodyMeasurement,
  deleteBodyMeasurement,
  type BodyMeasurementEntry,
} from '../utils/bodyMeasurementsStorage';

interface Props {
  navigateTo: (tab: string) => void;
}

const FIELDS: { key: keyof BodyMeasurementEntry; label: string; unit: string; emoji: string }[] = [
  { key: 'weight', label: 'Weight', unit: 'kg', emoji: '⚖️' },
  { key: 'waist', label: 'Waist', unit: 'cm', emoji: '📏' },
  { key: 'hip', label: 'Hip', unit: 'cm', emoji: '📐' },
  { key: 'chest', label: 'Chest', unit: 'cm', emoji: '🎽' },
  { key: 'neck', label: 'Neck', unit: 'cm', emoji: '👔' },
  { key: 'bicep', label: 'Bicep', unit: 'cm', emoji: '💪' },
  { key: 'thigh', label: 'Thigh', unit: 'cm', emoji: '🦵' },
  { key: 'calf', label: 'Calf', unit: 'cm', emoji: '🦶' },
  { key: 'bodyFatPercent', label: 'Body Fat %', unit: '%', emoji: '🍔' },
];

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _bmLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _bmLang === 'te';
const isKannadaUser = _bmLang === 'kn';

const BodyMeasurementsTracker: React.FC<Props> = ({ navigateTo }) => {
  const [entries, setEntries] = useState<BodyMeasurementEntry[]>(loadBodyMeasurements());
  const [showForm, setShowForm] = useState(entries.length === 0);
  const [form, setForm] = useState<Partial<BodyMeasurementEntry>>({
    date: new Date().toISOString().split('T')[0],
  });

  const latestVsPrevious = useMemo(() => {
    if (entries.length < 2) return null;
    const latest = entries[0];
    const previous = entries[1];
    const diffs: Record<string, { val: number; prev: number; delta: number }> = {};
    for (const f of FIELDS) {
      const v = latest[f.key] as number | undefined;
      const p = previous[f.key] as number | undefined;
      if (typeof v === 'number' && typeof p === 'number') {
        diffs[f.key as string] = { val: v, prev: p, delta: v - p };
      }
    }
    return { latest, previous, diffs };
  }, [entries]);

  const handleSave = () => {
    if (!form.date) return;
    // Patch R25 (2026-05-25) — Round 15 D1.8 fix: removed `as any` via
    // typed scratch Record, then constructed target object with spread.
    const scratch: Record<string, number | string | undefined> = {
      date: form.date,
      notes: form.notes,
    };
    for (const f of FIELDS) {
      const v = form[f.key];
      if (typeof v === 'number' || (typeof v === 'string' && v !== '')) {
        scratch[f.key] = parseFloat(String(v));
      }
    }
    const cleaned = scratch as Omit<BodyMeasurementEntry, 'id'>;
    saveBodyMeasurement(cleaned);
    setEntries(loadBodyMeasurements());
    setForm({ date: new Date().toISOString().split('T')[0] });
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this measurement entry?')) return;
    deleteBodyMeasurement(id);
    setEntries(loadBodyMeasurements());
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button
        onClick={() => navigateTo('features_hub')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Hero */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#FDF3DC]">
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Ruler className="h-4 w-4 text-[#C9963A]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#C9963A]">
              Body Measurements{isHindiUser ? ' · शरीर के माप' : isTeluguUser ? ' · శరీర కొలతలు' : isKannadaUser ? ' · ದೇಹ ಅಳತೆಗಳು' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#C9963A] via-[#2D5A3D] to-[#2D5A3D] bg-clip-text text-transparent">
            Track Your Body Changes
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Weekly measurements show real progress · scale alone can mislead
          </p>
        </CardContent>
      </Card>

      {/* Trend summary (when 2+ entries) */}
      {latestVsPrevious && (
        <Card className="bg-[#E8F2EB] border-[#E8F2EB]">
          <CardContent className="p-4">
            <h3 className="text-sm font-bold text-[#1A3D28] mb-3">Changes since last measurement</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {(Object.entries(latestVsPrevious.diffs) as [string, { val: number; prev: number; delta: number }][]).map(([key, { val, delta }]) => {
                const field = FIELDS.find((f) => f.key === key);
                if (!field) return null;
                const isWeight = key === 'weight' || key === 'waist' || key === 'hip' || key === 'bodyFatPercent';
                const goodDirection = isWeight ? delta < 0 : delta > 0; // weight down good, muscle up good
                const ArrowIcon = delta < 0 ? TrendingDown : TrendingUp;
                const color = delta === 0 ? 'text-[#2D5A3D]' : goodDirection ? 'text-[#2D5A3D]' : 'text-[#C9963A]';
                return (
                  <div key={key} className="bg-[#F7F3EC] border border-[#E8F2EB] rounded-lg p-2.5">
                    <p className="text-[12px] font-bold text-[#7A9A82]">
                      {field.emoji} {field.label}
                    </p>
                    <p className="text-base font-bold text-[#1A3D28] mt-0.5">
                      {val} {field.unit}
                    </p>
                    {delta !== 0 && (
                      <p className={`text-[12px] font-semibold ${color} flex items-center gap-0.5 mt-0.5`}>
                        <ArrowIcon className="h-3 w-3" />
                        {delta > 0 ? '+' : ''}{delta.toFixed(1)} {field.unit}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add new measurement */}
      {!showForm && (
        <Button
          onClick={() => setShowForm(true)}
          className="w-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Today's Measurements
        </Button>
      )}

      {showForm && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#1A3D28]">New Measurement Entry</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-1 block">Date</label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {FIELDS.map((f) => (
                <div key={String(f.key)}>
                  <label className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-1 block">
                    {f.emoji} {f.label}
                  </label>
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      step="0.1"
                      value={(form[f.key] as number | undefined) ?? ''}
                      onChange={(e) =>
                        setForm({ ...form, [f.key]: e.target.value === '' ? undefined : parseFloat(e.target.value) })
                      }
                      placeholder="—"
                      className="h-9 text-sm"
                    />
                    <span className="text-xs text-[#7A9A82] shrink-0">{f.unit}</span>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-1 block">Notes (optional)</label>
              <Input
                type="text"
                value={form.notes ?? ''}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="e.g., post-workout · morning fasted"
                className="h-9 text-sm"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <Button
                onClick={handleSave}
                disabled={Object.values(form).filter((v) => v !== undefined && v !== '').length < 2}
                className="flex-1 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white"
              >
                Save
              </Button>
              <Button onClick={() => setShowForm(false)} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* History */}
      {entries.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-[#7A9A82]">
            <Ruler className="h-10 w-10 text-[#C8E0CE] mx-auto mb-2" />
            <p className="text-sm font-semibold">No measurements yet</p>
            <p className="text-xs italic mt-1">Add your first entry to start tracking</p>
          </CardContent>
        </Card>
      ) : (
        <div>
          <h3 className="text-sm font-bold text-[#2D5A3D] mb-2">History ({entries.length} entries)</h3>
          <div className="space-y-2">
            {entries.map((e) => (
              <Card key={e.id}>
                <CardContent className="p-3 flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#2D5A3D]">{e.date}</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {FIELDS.map((f) => {
                        const v = e[f.key];
                        if (v === undefined || v === null) return null;
                        return (
                          <span key={String(f.key)} className="text-[12px] font-semibold bg-[#EDE7D9] text-[#2D5A3D] px-1.5 py-0.5 rounded">
                            {f.emoji} {String(v)} {f.unit}
                          </span>
                        );
                      })}
                    </div>
                    {e.notes && <p className="text-[12px] italic text-[#7A9A82] mt-1">{e.notes}</p>}
                  </div>
                  <button
                    onClick={() => handleDelete(e.id)}
                    className="text-red-600 hover:text-red-700"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BodyMeasurementsTracker;

