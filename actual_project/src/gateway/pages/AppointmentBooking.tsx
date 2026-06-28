import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface Appointment {
  id: number;
  user_name: string;
  email: string;
  appointment_date: string;
  appointment_time: string;
  reason: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
}

const GOLD = '#C9963A';
const GREEN = '#2D5A3D';

const TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM',
  '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM',
  '04:30 PM', '05:00 PM',
];

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, { bg: string; color: string; icon: string }> = {
    pending: { bg: 'rgba(234,179,8,0.15)', color: '#fde047', icon: '⏳' },
    confirmed: { bg: 'rgba(58,124,82,0.15)', color: '#86efac', icon: '✅' },
    cancelled: { bg: 'rgba(239,68,68,0.15)', color: '#fca5a5', icon: '❌' },
  };
  const s = styles[status] ?? { bg: 'rgba(255,255,255,0.1)', color: '#fff', icon: '•' };
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold capitalize" style={{ background: s.bg, color: s.color }}>
      {s.icon} {status}
    </span>
  );
};

export const AppointmentBooking: React.FC = () => {
  const { token, user, logout } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [activeView, setActiveView] = useState<'book' | 'history'>('book');

  const [form, setForm] = useState({
    appointment_date: '',
    appointment_time: '',
    reason: '',
  });

  const showMsg = (text: string, isError = false) => {
    setMsg({ text, isError });
    setTimeout(() => setMsg(null), 4000);
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/appointments/my', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setAppointments(await res.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.appointment_date || !form.appointment_time || !form.reason.trim()) {
      showMsg('Please fill in all fields', true);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, user_name: user?.name, email: user?.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to book appointment');
      showMsg('Appointment booked successfully! The clinic will confirm shortly.');
      setForm({ appointment_date: '', appointment_time: '', reason: '' });
      fetchAppointments();
      setActiveView('history');
    } catch (err: any) {
      showMsg(err.message, true);
    } finally { setSubmitting(false); }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0a', color: '#fff' }}>
      {/* Header */}
      <header style={{ background: '#0f0f0f', borderBottom: '1px solid rgba(201,150,58,0.15)' }}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden" style={{ border: '2px solid rgba(201,150,58,0.5)' }}>
              <img src="/logo.png" alt="Zoro NutriDiet" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-sm font-black">
                <span style={{ color: GOLD }}>ZORO</span><span style={{ color: '#3a7c52' }}> NutriDiet</span>
              </h1>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>Patient Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold" style={{ color: GOLD }}>{user?.name}</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{user?.email}</p>
            </div>
            <button
              onClick={() => { window.location.href = '/app'; }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background: 'rgba(201,150,58,0.1)', color: GOLD, border: '1px solid rgba(201,150,58,0.2)' }}
            >
              ← Dashboard
            </button>
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ color: 'rgba(239,68,68,0.7)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Page title */}
        <div className="mb-8">
          <h2 className="text-2xl font-black">Book an Appointment</h2>
          <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.45)' }}>Schedule a consultation with Dr. Srinivas · Zoro NutriDiet Clinic</p>
        </div>

        {/* Tab switch */}
        <div className="flex gap-2 mb-6 p-1 rounded-xl w-fit" style={{ background: '#141414' }}>
          {[{ id: 'book', label: '📅 Book Appointment' }, { id: 'history', label: `📋 My Appointments (${appointments.length})` }].map(t => (
            <button key={t.id} onClick={() => setActiveView(t.id as any)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                background: activeView === t.id ? 'rgba(201,150,58,0.15)' : 'transparent',
                color: activeView === t.id ? GOLD : 'rgba(255,255,255,0.45)',
                border: activeView === t.id ? '1px solid rgba(201,150,58,0.3)' : '1px solid transparent',
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Message */}
        {msg && (
          <div className="mb-6 px-4 py-3 rounded-lg text-sm flex items-center gap-2" style={{
            background: msg.isError ? 'rgba(239,68,68,0.12)' : 'rgba(58,124,82,0.12)',
            border: `1px solid ${msg.isError ? 'rgba(239,68,68,0.3)' : 'rgba(58,124,82,0.3)'}`,
            color: msg.isError ? '#fca5a5' : '#86efac',
          }}>
            {msg.isError ? '❌' : '✅'} {msg.text}
          </div>
        )}

        {/* BOOK FORM */}
        {activeView === 'book' && (
          <div className="grid md:grid-cols-2 gap-8">
            <div className="rounded-2xl p-6" style={{ background: '#141414', border: '1px solid rgba(201,150,58,0.2)' }}>
              <h3 className="text-base font-bold mb-5" style={{ color: GOLD }}>Appointment Details</h3>
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Preferred Date</label>
                  <input
                    type="date"
                    min={today}
                    value={form.appointment_date}
                    onChange={e => setForm(f => ({ ...f, appointment_date: e.target.value }))}
                    required
                    className="w-full px-4 py-3 rounded-lg text-sm focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(201,150,58,0.2)', color: '#fff', colorScheme: 'dark' }}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(201,150,58,0.7)'}
                    onBlur={e => e.currentTarget.style.borderColor = 'rgba(201,150,58,0.2)'}
                  />
                </div>

                {/* Time slots */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Preferred Time</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map(slot => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, appointment_time: slot }))}
                        className="py-2 rounded-lg text-xs font-medium transition-all"
                        style={{
                          background: form.appointment_time === slot ? 'rgba(201,150,58,0.2)' : 'rgba(255,255,255,0.04)',
                          color: form.appointment_time === slot ? GOLD : 'rgba(255,255,255,0.5)',
                          border: form.appointment_time === slot ? '1px solid rgba(201,150,58,0.5)' : '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reason */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>Reason for Visit</label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Diet consultation, weight management, diabetes nutrition plan..."
                    value={form.reason}
                    onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                    required
                    className="w-full px-4 py-3 rounded-lg text-sm resize-none focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(201,150,58,0.2)', color: '#fff' }}
                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(201,150,58,0.7)'}
                    onBlur={e => e.currentTarget.style.borderColor = 'rgba(201,150,58,0.2)'}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all disabled:opacity-60"
                  style={{
                    background: 'linear-gradient(135deg, #C9963A, #e8b84b, #C9963A)',
                    color: '#000',
                    boxShadow: '0 4px 20px rgba(201,150,58,0.35)',
                  }}
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                      Booking...
                    </span>
                  ) : '📅 Book Appointment'}
                </button>
              </form>
            </div>

            {/* Info panel */}
            <div className="space-y-4">
              <div className="rounded-2xl p-5" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full overflow-hidden" style={{ border: '2px solid rgba(201,150,58,0.4)' }}>
                    <img src="/logo.png" alt="" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Dr. Srinivas</p>
                    <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Clinical Nutritionist & Dietitian</p>
                  </div>
                </div>
                <div className="space-y-2 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  <div className="flex items-center gap-2"><span>🕐</span><span>Mon – Sat: 9:00 AM – 5:00 PM</span></div>
                  <div className="flex items-center gap-2"><span>📍</span><span>Zoro NutriDiet Clinic</span></div>
                  <div className="flex items-center gap-2"><span>📞</span><span>Confirmation via clinic staff</span></div>
                </div>
              </div>

              <div className="rounded-2xl p-5 space-y-3" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: GOLD }}>What to expect</h4>
                {[
                  ['1', 'Book your slot', 'Choose date & time below'],
                  ['2', 'Clinic confirmation', 'Staff will confirm your appointment'],
                  ['3', 'Consultation', 'Personalized nutrition guidance'],
                ].map(([num, title, desc]) => (
                  <div key={num} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-xs font-black" style={{ background: 'rgba(201,150,58,0.15)', color: GOLD }}>{num}</div>
                    <div>
                      <p className="text-xs font-semibold" style={{ color: '#fff' }}>{title}</p>
                      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* HISTORY */}
        {activeView === 'history' && (
          <div className="space-y-4">
            {loading && <div className="text-center py-12 text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>Loading your appointments...</div>}
            {!loading && appointments.length === 0 && (
              <div className="text-center py-16 rounded-2xl" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-4xl mb-3">📅</div>
                <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}>No appointments booked yet</p>
                <button onClick={() => setActiveView('book')} className="mt-4 px-4 py-2 rounded-lg text-sm font-medium" style={{ background: 'rgba(201,150,58,0.15)', color: GOLD, border: '1px solid rgba(201,150,58,0.3)' }}>
                  Book Your First Appointment
                </button>
              </div>
            )}
            {appointments.map(a => (
              <div key={a.id} className="rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <StatusBadge status={a.status} />
                    <span className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>Booked {new Date(a.created_at).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap text-sm font-medium mt-2">
                    <span className="flex items-center gap-1"><span>📅</span>{new Date(a.appointment_date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <span className="flex items-center gap-1"><span>🕐</span>{a.appointment_time}</span>
                  </div>
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>{a.reason}</p>
                </div>
                {a.status === 'confirmed' && (
                  <div className="shrink-0 px-3 py-2 rounded-lg text-xs font-medium text-center" style={{ background: 'rgba(58,124,82,0.1)', border: '1px solid rgba(58,124,82,0.2)', color: '#86efac' }}>
                    ✅ Confirmed<br /><span style={{ color: 'rgba(255,255,255,0.4)' }}>See you there!</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
