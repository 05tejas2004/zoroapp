import React, { useState } from 'react';
import { ChevronLeft, Users, Plus, Trash2, Check, UserCircle } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  loadPatients,
  savePatient,
  deletePatient,
  getActivePatientId,
  setActivePatientId,
  type PatientRecord,
} from '../utils/multiPatientStorage';

interface Props { navigateTo: (tab: string) => void; }

const COLOR_TINTS = ['#3D7A52', '#2D5A3D', '#2D5A3D', '#C9963A', '#A87A2E', '#2D5A3D', '#3D7A52', '#C9963A'];

const MultiPatientProfiles: React.FC<Props> = ({ navigateTo }) => {
  const [patients, setPatients] = useState<PatientRecord[]>(loadPatients());
  const [activeId, setActiveId] = useState<string | null>(getActivePatientId());
  const [showForm, setShowForm] = useState(patients.length === 0);
  const [form, setForm] = useState({
    name: '', age: '', gender: 'female' as 'male' | 'female' | 'other',
    phone: '', conditions: '', startDate: new Date().toISOString().split('T')[0]
  });

  const handleSave = () => {
    if (!form.name || !form.age) return;
    const newP = savePatient({
      name: form.name,
      age: parseInt(form.age, 10),
      gender: form.gender,
      phone: form.phone,
      conditions: form.conditions,
      startDate: form.startDate,
      colorTint: COLOR_TINTS[patients.length % COLOR_TINTS.length],
    });
    setPatients(loadPatients());
    setForm({ name: '', age: '', gender: 'female', phone: '', conditions: '', startDate: new Date().toISOString().split('T')[0] });
    setShowForm(false);
  };

  const handleSelectActive = (id: string) => {
    setActivePatientId(id);
    setActiveId(id);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this patient profile? All their data will remain in respective records.')) return;
    deletePatient(id);
    if (activeId === id) {
      setActivePatientId(null);
      setActiveId(null);
    }
    setPatients(loadPatients());
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button onClick={() => navigateTo('features_hub')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]">
        <ChevronLeft className="h-4 w-4" /> Back to All Features
      </button>

      <Card className="bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] border-[#EDE7D9]">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">Multi-Patient Profiles · रोगी प्रोफ़ाइल</p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#1A3D28] via-[#2D5A3D] to-[#C9963A] bg-clip-text text-transparent">
            Manage Your Clinic
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">Switch between patients · all data stays separate · no API · no cloud</p>
        </CardContent>
      </Card>

      {!showForm && (
        <Button onClick={() => setShowForm(true)} className="w-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">
          <Plus className="h-4 w-4 mr-1" /> Add New Patient
        </Button>
      )}

      {showForm && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#1A3D28]">New Patient</h3>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Name *</label>
                <Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="h-9 text-sm" placeholder="Full name" /></div>
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Age *</label>
                <Input type="number" value={form.age} onChange={(e) => setForm({...form, age: e.target.value})} className="h-9 text-sm" placeholder="e.g., 45" /></div>
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Gender</label>
                <select value={form.gender} onChange={(e) => setForm({...form, gender: e.target.value as 'male' | 'female' | 'other'})} className="w-full h-9 px-2 text-sm border border-[#D5CCB8] rounded">
                  <option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
                </select></div>
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Phone</label>
                <Input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="h-9 text-sm" placeholder="10-digit" /></div>
              <div className="col-span-2"><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Conditions</label>
                <Input value={form.conditions} onChange={(e) => setForm({...form, conditions: e.target.value})} className="h-9 text-sm" placeholder="e.g., PCOS, hypothyroid, hair fall" /></div>
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Protocol Start Date</label>
                <Input type="date" value={form.startDate} onChange={(e) => setForm({...form, startDate: e.target.value})} className="h-9 text-sm" /></div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={!form.name || !form.age} className="flex-1 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">Save</Button>
              <Button onClick={() => setShowForm(false)} variant="outline" className="flex-1">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {patients.length === 0 ? (
        <Card><CardContent className="p-6 text-center text-[#7A9A82]">
          <Users className="h-10 w-10 text-[#C8E0CE] mx-auto mb-2" />
          <p className="text-sm font-semibold">No patients yet</p>
          <p className="text-xs italic mt-1">Add your first patient to start</p>
        </CardContent></Card>
      ) : (
        <div>
          <h3 className="text-sm font-bold text-[#2D5A3D] mb-2">{patients.length} Patient{patients.length !== 1 ? 's' : ''}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {patients.map((p) => (
              <Card key={p.id} className={activeId === p.id ? 'ring-2 ring-[#2D5A3D]' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0" style={{backgroundColor: p.colorTint || '#3D7A52'}}>
                      {p.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-[#1A3D28] truncate">{p.name}</h3>
                        {activeId === p.id && (
                          <span className="text-[12px] font-bold bg-[#2D5A3D] text-white px-1.5 py-0.5 rounded">ACTIVE</span>
                        )}
                      </div>
                      <p className="text-xs text-[#2D5A3D]">{p.age}y · {p.gender}{p.phone ? ` · 📞 ${p.phone}` : ''}</p>
                      {p.conditions && <p className="text-[12px] italic text-[#7A9A82] mt-1">{p.conditions}</p>}
                      <p className="text-[12px] text-[#7A9A82] mt-1">Day {Math.floor((Date.now() - new Date(p.startDate).getTime()) / 86400000) + 1} of 90 · Started {p.startDate}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    {activeId !== p.id && (
                      <Button onClick={() => handleSelectActive(p.id)} className="flex-1 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white" size="sm">
                        <Check className="h-3 w-3 mr-1" /> Set as Active
                      </Button>
                    )}
                    <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-700 p-2">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default MultiPatientProfiles;

