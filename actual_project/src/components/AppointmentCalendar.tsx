import React, { useState, useMemo } from 'react';
import { ChevronLeft, Calendar, Plus, Trash2, Phone, Video, Stethoscope, FileText } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  loadAppointments, saveAppointment, deleteAppointment, updateAppointment,
  loadPatients, type Appointment,
} from '../utils/multiPatientStorage';

interface Props { navigateTo: (tab: string) => void; }

// 24h "HH:MM" → 12h "h:MM AM/PM" (Patch R16, 2026-05-25)
function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hh, mm] = time24.split(':');
  const hour = parseInt(hh, 10);
  if (isNaN(hour)) return time24;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${hour12}:${mm} ${period}`;
}

const TYPE_META: Record<Appointment['type'], { label: string; emoji: string; Icon: any }> = {
  consultation: { label: 'Consultation', emoji: '🩺', Icon: Stethoscope },
  followup: { label: 'Follow-up', emoji: '🔄', Icon: FileText },
  lab_review: { label: 'Lab Review', emoji: '🧪', Icon: FileText },
  phone: { label: 'Phone Call', emoji: '📞', Icon: Phone },
  video: { label: 'Video Call', emoji: '📹', Icon: Video },
  other: { label: 'Other', emoji: '📅', Icon: Calendar },
};

const AppointmentCalendar: React.FC<Props> = ({ navigateTo }) => {
  const [appointments, setAppointments] = useState<Appointment[]>(loadAppointments());
  const [patients] = useState(loadPatients());
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'upcoming' | 'today' | 'all' | 'completed'>('upcoming');
  const [form, setForm] = useState({
    patientId: '', patientName: '', date: new Date().toISOString().split('T')[0],
    time: '10:00', duration: 30, type: 'consultation' as Appointment['type'], notes: '',
  });

  const filtered = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    return appointments.filter((a) => {
      if (filter === 'all') return true;
      if (filter === 'today') return a.date === today;
      if (filter === 'completed') return a.status === 'completed';
      // upcoming
      const apptDt = new Date(`${a.date}T${a.time}`);
      return apptDt >= now && a.status !== 'cancelled' && a.status !== 'completed';
    }).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [appointments, filter]);

  const handleSave = () => {
    if (!form.patientName || !form.date || !form.time) return;
    saveAppointment({
      patientId: form.patientId || undefined,
      patientName: form.patientName,
      date: form.date, time: form.time, duration: form.duration, type: form.type,
      notes: form.notes, status: 'scheduled',
    });
    setAppointments(loadAppointments());
    setShowForm(false);
    setForm({ patientId: '', patientName: '', date: new Date().toISOString().split('T')[0], time: '10:00', duration: 30, type: 'consultation', notes: '' });
  };

  const handleStatusChange = (id: string, status: Appointment['status']) => {
    updateAppointment(id, { status });
    setAppointments(loadAppointments());
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button onClick={() => navigateTo('features_hub')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]">
        <ChevronLeft className="h-4 w-4" /> Back to All Features
      </button>

      <Card className="bg-gradient-to-br from-[#FDF3DC] to-[#E8F2EB] border-[#EDE7D9]">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">Appointment Calendar · Apointmnt</p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#1A3D28] to-[#1A3D28] bg-clip-text text-transparent">
            Clinic Schedule
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">Track consultations · phone calls · video sessions · lab reviews</p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-1.5">
        {(['upcoming', 'today', 'all', 'completed'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${filter === f ? 'bg-[#2D5A3D] text-white border-[#2D5A3D]' : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#D5CCB8]'}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {!showForm && (
        <Button onClick={() => setShowForm(true)} className="w-full bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">
          <Plus className="h-4 w-4 mr-1" /> New Appointment
        </Button>
      )}

      {showForm && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#1A3D28]">Schedule New Appointment</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Patient</label>
                <select value={form.patientId} onChange={(e) => {
                  const p = patients.find(pat => pat.id === e.target.value);
                  setForm({...form, patientId: e.target.value, patientName: p?.name || form.patientName});
                }} className="w-full h-9 px-2 text-sm border border-[#D5CCB8] rounded">
                  <option value="">— Select patient or type name —</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <Input value={form.patientName} onChange={(e) => setForm({...form, patientName: e.target.value})} placeholder="Patient name" className="h-9 text-sm" />
              </div>
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Date</label>
                <Input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} className="h-9 text-sm" /></div>
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Time</label>
                <Input type="time" value={form.time} onChange={(e) => setForm({...form, time: e.target.value})} className="h-9 text-sm" /></div>
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Duration (min)</label>
                <Input type="number" value={form.duration} onChange={(e) => setForm({...form, duration: parseInt(e.target.value || '30', 10)})} className="h-9 text-sm" /></div>
              <div><label className="text-[12px] font-bold uppercase text-[#2D5A3D] mb-1 block">Type</label>
                <select value={form.type} onChange={(e) => setForm({...form, type: e.target.value as Appointment['type']})} className="w-full h-9 px-2 text-sm border border-[#D5CCB8] rounded">
                  {Object.entries(TYPE_META).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
                </select></div>
              <div className="col-span-2">
                <Input value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Notes (optional)" className="h-9 text-sm" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={!form.patientName || !form.date || !form.time} className="flex-1 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white">Schedule</Button>
              <Button onClick={() => setShowForm(false)} variant="outline" className="flex-1">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {filtered.length === 0 ? (
        <Card><CardContent className="p-6 text-center text-[#7A9A82]">
          <Calendar className="h-10 w-10 text-[#C8E0CE] mx-auto mb-2" />
          <p className="text-sm font-semibold">No {filter} appointments</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-[#2D5A3D]">{filtered.length} appointment{filtered.length !== 1 ? 's' : ''}</h3>
          {filtered.map((a) => {
            const meta = TYPE_META[a.type];
            const Icon = meta.Icon;
            return (
              <Card key={a.id} className={a.status === 'cancelled' ? 'opacity-50' : a.status === 'completed' ? 'bg-[#E8F2EB]' : ''}>
                <CardContent className="p-3 flex items-start gap-3">
                  <div className="text-center shrink-0 bg-[#FDF3DC] px-2 py-1.5 rounded-lg">
                    <p className="text-[12px] font-bold text-[#2D5A3D]">{a.date.split('-').slice(1).reverse().join('/')}</p>
                    <p className="text-base font-bold text-[#1A3D28]">{formatTime12h(a.time)}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Icon className="h-3 w-3 text-[#7A9A82]" />
                      <span className="text-[12px] font-bold uppercase text-[#7A9A82]">{meta.label}</span>
                      <span className="text-[12px] text-[#7A9A82]">· {a.duration} min</span>
                      {a.status === 'completed' && <span className="text-[12px] font-bold bg-[#2D5A3D] text-white px-1.5 py-0.5 rounded">DONE</span>}
                      {a.status === 'cancelled' && <span className="text-[12px] font-bold bg-red-600 text-white px-1.5 py-0.5 rounded">CANCELLED</span>}
                    </div>
                    <p className="text-sm font-bold text-[#1A3D28] mt-0.5">{a.patientName}</p>
                    {a.notes && <p className="text-[12px] italic text-[#2D5A3D]">{a.notes}</p>}
                  </div>
                  <div className="flex flex-col gap-1">
                    {a.status === 'scheduled' && (
                      <>
                        <button onClick={() => handleStatusChange(a.id, 'completed')} className="text-[12px] font-bold bg-[#E8F2EB] text-[#2D5A3D] px-2 py-1 rounded hover:bg-[#E8F2EB]">Done</button>
                        <button onClick={() => handleStatusChange(a.id, 'cancelled')} className="text-[12px] font-bold bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200">Cancel</button>
                      </>
                    )}
                    <button onClick={() => { deleteAppointment(a.id); setAppointments(loadAppointments()); }} className="text-red-600 hover:text-red-700 p-1">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default AppointmentCalendar;

