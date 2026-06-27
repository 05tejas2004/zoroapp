import React, { useState } from 'react';
import { ChevronLeft, FileText, Plus, Trash2, Printer, Save } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  loadPatients, savePrescription, loadPrescriptions, deletePrescription,
  type PrescriptionRecord, type PrescriptionItem,
} from '../utils/multiPatientStorage';
import { CLINIC_CONFIG } from '../data/clinicConfig';

interface Props { navigateTo: (tab: string) => void; }

const ITEM_TYPES: { value: PrescriptionItem['type']; label: string; emoji: string }[] = [
  { value: 'supplement', label: 'Supplement', emoji: '💊' },
  { value: 'medication', label: 'Medication', emoji: '💉' },
  { value: 'lifestyle', label: 'Lifestyle', emoji: '🌿' },
];

const PrescriptionGenerator: React.FC<Props> = ({ navigateTo }) => {
  const patients = loadPatients();
  const [history, setHistory] = useState<PrescriptionRecord[]>(loadPrescriptions());
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [items, setItems] = useState<PrescriptionItem[]>([]);
  const [followUpDate, setFollowUpDate] = useState('');
  const [notes, setNotes] = useState('');
  const [view, setView] = useState<'compose' | 'history'>('compose');

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  const addItem = () => {
    setItems([...items, { type: 'supplement', name: '', dose: '', timing: '', duration: '' }]);
  };

  const updateItem = (idx: number, updates: Partial<PrescriptionItem>) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], ...updates };
    setItems(updated);
  };

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (!selectedPatient || items.length === 0) {
      alert('Select a patient and add at least one item');
      return;
    }
    savePrescription({
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      date: new Date().toISOString().split('T')[0],
      items, followUpDate: followUpDate || undefined, notes: notes || undefined,
    });
    setHistory(loadPrescriptions());
    setItems([]); setFollowUpDate(''); setNotes('');
    alert('Prescription saved! Click Print to generate PDF.');
  };

  const handlePrint = (rx?: PrescriptionRecord) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const targetRx = rx || {
      id: 'preview', patientId: selectedPatient?.id || '',
      patientName: selectedPatient?.name || '[Patient]',
      date: new Date().toISOString().split('T')[0],
      items, followUpDate, notes,
    };
    const patient = patients.find(p => p.id === targetRx.patientId);
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Prescription · ${targetRx.patientName}</title>
      <style>
        @page { size: A4; margin: 14mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #1A3D28; font-size: 11pt; line-height: 1.5; margin: 0; }
        .header { border-bottom: 3px solid #2D5A3D; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { font-size: 22pt; margin: 0; color: #1A3D28; }
        .header .creds { font-size: 9pt; color: #7A7A7A; margin-top: 4px; }
        .header .contact { font-size: 9pt; color: #4A4A4A; margin-top: 2px; }
        .patient-box { background: #F7F3EC; border: 1px solid #EDE7D9; border-radius: 8px; padding: 12px; margin-bottom: 20px; }
        .patient-box .name { font-weight: 700; font-size: 14pt; color: #1A3D28; }
        .patient-box .meta { font-size: 10pt; color: #4A4A4A; margin-top: 4px; }
        .section { margin-bottom: 16px; }
        .section h2 { font-size: 13pt; color: #2D5A3D; border-bottom: 1px solid #EDE7D9; padding-bottom: 4px; margin: 0 0 8px; }
        table { width: 100%; border-collapse: collapse; }
        table th { background: #1A3D28; color: white; text-align: left; padding: 6px 8px; font-size: 10pt; }
        table td { padding: 6px 8px; border-bottom: 1px solid #EDE7D9; font-size: 10pt; }
        .followup { background: #FDF3DC; border-left: 4px solid #A87A2E; padding: 8px 12px; margin: 16px 0; }
        .notes { font-size: 10pt; color: #4A4A4A; font-style: italic; }
        .signature { margin-top: 50px; border-top: 1px solid #EDE7D9; padding-top: 8px; display: flex; justify-content: space-between; font-size: 9pt; color: #7A7A7A; }
        .sig-name { font-weight: 700; color: #1A3D28; }
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
      </style></head><body>
      <div class="header">
        <h1>${CLINIC_CONFIG.doctorName}</h1>
        <p class="creds">${CLINIC_CONFIG.doctorCredentials}</p>
        ${CLINIC_CONFIG.phoneNumbers.length > 0 ? `<p class="contact">📞 ${CLINIC_CONFIG.phoneNumbers.join(' · ')}</p>` : ''}
        <p class="contact">📍 ${[CLINIC_CONFIG.clinicCity, CLINIC_CONFIG.clinicState].filter(Boolean).join(', ')}</p>
      </div>
      <div class="patient-box">
        <div class="name">${targetRx.patientName}</div>
        <div class="meta">
          ${patient ? `${patient.age} yrs · ${patient.gender} · ` : ''}
          Date: ${targetRx.date}
          ${patient?.conditions ? ` · ${patient.conditions}` : ''}
        </div>
      </div>
      <div class="section">
        <h2>📋 Prescription</h2>
        <table>
          <thead><tr><th style="width: 8%">#</th><th style="width: 12%">Type</th><th style="width: 25%">Name</th><th style="width: 18%">Dose</th><th style="width: 18%">Timing</th><th style="width: 19%">Duration</th></tr></thead>
          <tbody>
            ${targetRx.items.map((item, idx) => `<tr>
              <td>${idx + 1}</td>
              <td>${ITEM_TYPES.find(t => t.value === item.type)?.emoji} ${ITEM_TYPES.find(t => t.value === item.type)?.label}</td>
              <td><strong>${item.name}</strong></td>
              <td>${item.dose}</td>
              <td>${item.timing}</td>
              <td>${item.duration}</td>
            </tr>${item.notes ? `<tr><td colspan="6" style="font-style: italic; color: #7A7A7A; font-size: 9pt;">Note: ${item.notes}</td></tr>` : ''}`).join('')}
          </tbody>
        </table>
      </div>
      ${targetRx.followUpDate ? `<div class="followup">🗓 <strong>Follow-up:</strong> ${targetRx.followUpDate}</div>` : ''}
      ${targetRx.notes ? `<div class="section"><h2>📝 Additional Notes</h2><p class="notes">${targetRx.notes}</p></div>` : ''}
      <div class="signature">
        <div><div class="sig-name">${CLINIC_CONFIG.doctorName}</div><div>Signature</div></div>
        <div>Date: ${targetRx.date}</div>
      </div>
      <script>window.onload = () => { setTimeout(() => window.print(), 300); };</script>
      </body></html>`);
    printWindow.document.close();
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button onClick={() => navigateTo('features_hub')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]">
        <ChevronLeft className="h-4 w-4" /> Back to All Features
      </button>

      <Card className="bg-gradient-to-br from-[#FDF3DC] to-[#E8F2EB] border-[#EDE7D9]">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">Prescription Generator · नुस्खा</p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#1A3D28] to-[#1A3D28] bg-clip-text text-transparent">
            Print Prescription PDF
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">Create printable prescription with your clinic letterhead</p>
        </CardContent>
      </Card>

      <div className="flex gap-1.5">
        <button onClick={() => setView('compose')}
          className={`px-3 py-1.5 text-sm font-semibold rounded-full ${view === 'compose' ? 'bg-[#2D5A3D] text-white' : 'bg-[#F7F3EC] text-[#2D5A3D] border border-[#D5CCB8]'}`}>
          ✍️ Compose
        </button>
        <button onClick={() => setView('history')}
          className={`px-3 py-1.5 text-sm font-semibold rounded-full ${view === 'history' ? 'bg-[#2D5A3D] text-white' : 'bg-[#F7F3EC] text-[#2D5A3D] border border-[#D5CCB8]'}`}>
          📜 History ({history.length})
        </button>
      </div>

      {view === 'compose' && (
        <>
          <Card>
            <CardContent className="p-4 space-y-3">
              <div>
                <label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Patient *</label>
                <select value={selectedPatientId} onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full h-9 px-2 text-sm border border-[#D5CCB8] rounded">
                  <option value="">— Select patient —</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.age}y · {p.gender})</option>)}
                </select>
                {patients.length === 0 && (
                  <p className="text-[12px] italic text-[#C9963A] mt-1">No patients yet. Add patients in "Multi-Patient Profiles" first.</p>
                )}
              </div>

              <div>
                <label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Follow-up date (optional)</label>
                <Input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="h-9 text-sm" />
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2D5A3D]">Prescription Items ({items.length})</h3>
            <Button onClick={addItem} size="sm" className="bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">
              <Plus className="h-3 w-3 mr-1" /> Add Item
            </Button>
          </div>

          {items.map((item, idx) => (
            <Card key={idx}>
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#7A9A82]">Item {idx + 1}</span>
                  <button onClick={() => removeItem(idx)} className="text-red-600 hover:text-red-700">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[12px] font-bold uppercase text-[#7A9A82]">Type</label>
                    <select value={item.type} onChange={(e) => updateItem(idx, { type: e.target.value as PrescriptionItem['type'] })}
                      className="w-full h-8 px-2 text-sm border border-[#D5CCB8] rounded">
                      {ITEM_TYPES.map(t => <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[12px] font-bold uppercase text-[#7A9A82]">Name</label>
                    <Input value={item.name} onChange={(e) => updateItem(idx, { name: e.target.value })} className="h-8 text-sm" placeholder="e.g., Vitamin D3 10K IU" />
                  </div>
                  <div>
                    <label className="text-[12px] font-bold uppercase text-[#7A9A82]">Dose</label>
                    <Input value={item.dose} onChange={(e) => updateItem(idx, { dose: e.target.value })} className="h-8 text-sm" placeholder="1 tablet" />
                  </div>
                  <div>
                    <label className="text-[12px] font-bold uppercase text-[#7A9A82]">Timing</label>
                    <Input value={item.timing} onChange={(e) => updateItem(idx, { timing: e.target.value })} className="h-8 text-sm" placeholder="With lunch" />
                  </div>
                  <div>
                    <label className="text-[12px] font-bold uppercase text-[#7A9A82]">Duration</label>
                    <Input value={item.duration} onChange={(e) => updateItem(idx, { duration: e.target.value })} className="h-8 text-sm" placeholder="8 weeks" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          <Card>
            <CardContent className="p-3">
              <label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Additional Notes (optional)</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary instructions · contraindications · follow-up plan..."
                className="w-full h-20 p-2 border border-[#D5CCB8] rounded text-sm" />
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={!selectedPatientId || items.length === 0} className="flex-1 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">
              <Save className="h-4 w-4 mr-1" /> Save Prescription
            </Button>
            <Button onClick={() => handlePrint()} disabled={items.length === 0} className="flex-1 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">
              <Printer className="h-4 w-4 mr-1" /> Print Preview
            </Button>
          </div>
        </>
      )}

      {view === 'history' && (
        history.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-[#7A9A82]">
            <FileText className="h-10 w-10 text-[#C8E0CE] mx-auto mb-2" />
            <p className="text-sm">No prescriptions saved yet</p>
          </CardContent></Card>
        ) : (
          <div className="space-y-2">
            {history.map(rx => (
              <Card key={rx.id}>
                <CardContent className="p-3 flex items-start gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#1A3D28]">{rx.patientName}</p>
                    <p className="text-[12px] text-[#7A9A82]">{rx.date} · {rx.items.length} items</p>
                    {rx.followUpDate && <p className="text-[12px] text-[#C9963A]">Follow-up: {rx.followUpDate}</p>}
                  </div>
                  <button onClick={() => handlePrint(rx)} className="bg-[#FDF3DC] text-[#2D5A3D] px-2 py-1 rounded text-xs font-semibold hover:bg-[#FDF3DC]">
                    <Printer className="h-3 w-3 inline mr-0.5" /> Print
                  </button>
                  <button onClick={() => { deletePrescription(rx.id); setHistory(loadPrescriptions()); }} className="text-red-600 hover:text-red-700 p-1">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      )}
    </div>
  );
};
export default PrescriptionGenerator;

