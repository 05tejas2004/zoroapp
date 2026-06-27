import React, { useState } from 'react';
import { X, Check, Clock } from 'lucide-react';
import type { QuickAddItem } from '../data/quickAddRegistry';
import { useAppContext } from './AppContext';

// ─────────────────────────────────────────────────────────────────────────────
// QuickAddModal — Universal modal that renders fields based on a QuickAddItem
// config. Patient enters 1-2 values + saves. Closes on save.
// ─────────────────────────────────────────────────────────────────────────────

interface QuickAddModalProps {
  item: QuickAddItem;
  onClose: () => void;
  onSaved?: () => void;
}

const QuickAddModal: React.FC<QuickAddModalProps> = ({ item, onClose, onSaved }) => {
  const { handleAddHealthMetric } = useAppContext();
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    item.fields?.forEach(f => {
      init[f.id] = f.defaultValue !== undefined ? String(f.defaultValue) : '';
    });
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [savedConfirm, setSavedConfirm] = useState(false);

  const handleSave = () => {
    setSaving(true);
    try {
      // Preferred: metric-typed items go through AppContext so they unify with
      // Vitals (HealthMonitor) + Reports (MedicalReceipts) data.
      if (item.metricType) {
        const value = item.formatMetricValue ? item.formatMetricValue(values) : Object.values(values).join(' ');
        handleAddHealthMetric({
          date: new Date().toISOString().split('T')[0],
          type: item.metricType,
          value,
        });
      } else if (item.storageKey) {
        // Fallback: protocol/lifestyle items use their own storage key
        const existing = (() => {
          try {
            const raw = localStorage.getItem(item.storageKey!);
            return raw ? JSON.parse(raw) : [];
          } catch {
            return [];
          }
        })();
        const entry = {
          ...values,
          at: new Date().toISOString(),
        };
        const next = Array.isArray(existing) ? [...existing, entry] : [entry];
        localStorage.setItem(item.storageKey, JSON.stringify(next));
      }
      setSavedConfirm(true);
      setTimeout(() => {
        onSaved?.();
        onClose();
      }, 800);
    } catch (e) {
      console.warn('Quick-add save failed', e);
    } finally {
      setSaving(false);
    }
  };

  const canSave = item.fields?.every(f => values[f.id]?.trim().length > 0) ?? true;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-add-title"
    >
      <div
        className={`${item.tint} rounded-[20px] shadow-2xl w-full max-w-md p-5 relative overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute -top-8 -right-6 w-32 h-32 rounded-full blur-2xl pointer-events-none opacity-30" style={{ backgroundColor: item.accentColor }} aria-hidden />

        {/* Header */}
        <div className="relative flex items-center gap-2 mb-4">
          <div
            className="h-10 w-10 rounded-[20px] flex items-center justify-center shadow-sm text-xl"
            style={{ backgroundColor: 'rgba(255,255,255,0.85)' }}
            aria-hidden
          >
            {item.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <h2 id="quick-add-title" className="font-display text-lg font-bold text-[#1A3D28] leading-tight">
              {item.label.en}
            </h2>
            <p className="text-[12px] text-[#7A9A82] italic">{item.label.hi}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 rounded-full bg-white/70 flex items-center justify-center hover:bg-[#F7F3EC]"
          >
            <X className="h-4 w-4 text-[#2D5A3D]" />
          </button>
        </div>

        {/* Saved confirmation overlay */}
        {savedConfirm && (
          <div className="relative bg-[#E8F2EB] border border-[#E8F2EB] rounded-[20px] p-4 text-center my-2 animate-pulse">
            <Check className="h-6 w-6 text-[#2D5A3D] mx-auto mb-1" />
            <p className="text-sm font-bold text-[#1A3D28]">Saved ✓</p>
          </div>
        )}

        {/* Fields */}
        {!savedConfirm && item.fields && item.fields.length > 0 && (
          <div className="relative space-y-3 mb-4">
            {item.fields.map((field) => (
              <div key={field.id}>
                <label htmlFor={`qa-${field.id}`} className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] block mb-1">
                  {field.label}
                  {field.unit && <span className="ml-1 text-[#7A9A82] font-normal lowercase">({field.unit})</span>}
                </label>
                {field.type === 'select' ? (
                  <select
                    id={`qa-${field.id}`}
                    value={values[field.id]}
                    onChange={(e) => setValues(prev => ({ ...prev, [field.id]: e.target.value }))}
                    className="w-full bg-[#F7F3EC] border border-[#D5CCB8] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                    style={{ outlineColor: item.accentColor } as React.CSSProperties}
                  >
                    {field.options?.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : field.type === 'time' ? (
                  <div className="relative">
                    <input
                      id={`qa-${field.id}`}
                      type="time"
                      value={values[field.id]}
                      onChange={(e) => setValues(prev => ({ ...prev, [field.id]: e.target.value }))}
                      className="w-full bg-[#F7F3EC] border border-[#D5CCB8] rounded-lg px-3 py-2 text-sm pr-9"
                    />
                    <Clock className="h-4 w-4 text-[#7A9A82] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                ) : (
                  <input
                    id={`qa-${field.id}`}
                    type={field.type}
                    inputMode={field.type === 'number' ? 'decimal' : 'text'}
                    value={values[field.id]}
                    placeholder={field.placeholder}
                    onChange={(e) => setValues(prev => ({ ...prev, [field.id]: e.target.value }))}
                    className="w-full bg-[#F7F3EC] border border-[#D5CCB8] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Action buttons */}
        {!savedConfirm && (
          <div className="relative grid grid-cols-2 gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-[20px] border-2 border-[#D5CCB8] text-[#2D5A3D] font-semibold text-sm hover:bg-[#F7F3EC] active:scale-[0.98] transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!canSave || saving}
              className="px-4 py-2.5 rounded-[20px] text-white font-bold text-sm active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: item.accentColor }}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuickAddModal;

