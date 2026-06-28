import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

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

interface Metrics {
  users: UserRow[];
  payments: any[];
  activeSubscriptionsCount: number;
  revenue: number;
  logs: any[];
}

type Tab = 'overview' | 'users' | 'appointments' | 'logs';

const GOLD = '#C9963A';

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, { bg: string; color: string }> = {
    pending: { bg: 'rgba(234,179,8,0.15)', color: '#fde047' },
    confirmed: { bg: 'rgba(58,124,82,0.15)', color: '#86efac' },
    cancelled: { bg: 'rgba(239,68,68,0.15)', color: '#fca5a5' },
  };
  const s = styles[status] ?? { bg: 'rgba(255,255,255,0.1)', color: '#fff' };
  return (
    <span className="px-2 py-0.5 rounded text-xs font-bold capitalize" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  );
};

export const AdminDashboard: React.FC = () => {
  const { token, user, logout } = useAuth();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingAppt, setLoadingAppt] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  const showMsg = (msg: string) => { setActionMsg(msg); setTimeout(() => setActionMsg(''), 3000); };

  const fetchMetrics = async () => {
    setLoadingMetrics(true);
    try {
      const res = await fetch('/api/admin/metrics', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setMetrics(await res.json());
    } finally { setLoadingMetrics(false); }
  };

  const fetchAppointments = async () => {
    setLoadingAppt(true);
    try {
      const res = await fetch('/api/appointments', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setAppointments(await res.json());
    } finally { setLoadingAppt(false); }
  };

  useEffect(() => { fetchMetrics(); fetchAppointments(); }, []);

  const toggleUserStatus = async (id: number, current: boolean) => {
    await fetch(`/api/admin/users/${id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !current }),
    });
    showMsg(`User ${current ? 'deactivated' : 'activated'} successfully`);
    fetchMetrics();
  };

  const deleteUser = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    showMsg('User deleted successfully');
    fetchMetrics();
  };

  const updateApptStatus = async (id: number, status: string) => {
    await fetch(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    showMsg(`Appointment marked as ${status}`);
    fetchAppointments();
  };

  const statCards = [
    { label: 'Total Users', value: metrics?.users.length ?? 0, icon: '👥', color: GOLD },
    { label: 'Active Subscriptions', value: metrics?.activeSubscriptionsCount ?? 0, icon: '✅', color: '#3a7c52' },
    { label: 'Total Revenue', value: `₹${Number(metrics?.revenue ?? 0).toFixed(2)}`, icon: '💰', color: '#e8b84b' },
    { label: 'Appointments', value: appointments.length, icon: '📅', color: '#6366f1' },
  ];

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'appointments', label: 'Appointments', icon: '📅' },
    { id: 'logs', label: 'Login Logs', icon: '🔐' },
  ];

  const thStyle: React.CSSProperties = { color: 'rgba(255,255,255,0.35)' };
  const tdStyle: React.CSSProperties = { borderBottom: '1px solid rgba(255,255,255,0.04)' };

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0a0a', color: '#fff' }}>
      {/* Sidebar */}
      <aside className="w-60 shrink-0 flex flex-col" style={{ background: '#0f0f0f', borderRight: '1px solid rgba(201,150,58,0.15)' }}>
        <div className="p-5 flex flex-col items-center" style={{ borderBottom: '1px solid rgba(201,150,58,0.15)' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', overflow: 'hidden', marginBottom: 8, border: '2px solid rgba(201,150,58,0.5)', background: '#000', flexShrink: 0 }}>
            <img src="/logo.png" alt="Zoro NutriDiet" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <h1 className="text-sm font-black tracking-tight text-center">
            <span style={{ color: GOLD }}>ZORO</span><span style={{ color: '#3a7c52' }}> NutriDiet</span>
          </h1>
          <div className="mt-1 px-2 py-0.5 rounded text-xs font-bold uppercase" style={{ background: 'rgba(201,150,58,0.15)', color: GOLD }}>
            Admin Panel
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left"
              style={{
                background: activeTab === tab.id ? 'rgba(201,150,58,0.12)' : 'transparent',
                color: activeTab === tab.id ? GOLD : 'rgba(255,255,255,0.5)',
                border: activeTab === tab.id ? '1px solid rgba(201,150,58,0.25)' : '1px solid transparent',
              }}>
              <span>{tab.icon}</span>{tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4" style={{ borderTop: '1px solid rgba(201,150,58,0.15)' }}>
          <div className="mb-3 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
            <p className="text-xs font-semibold truncate" style={{ color: GOLD }}>{user?.name}</p>
            <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{user?.email}</p>
          </div>
          <button onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all"
            style={{ color: 'rgba(239,68,68,0.7)', border: '1px solid rgba(239,68,68,0.2)' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="px-8 py-4 flex items-center justify-between shrink-0" style={{ borderBottom: '1px solid rgba(201,150,58,0.1)' }}>
          <div>
            <h2 className="text-lg font-bold">{tabs.find(t => t.id === activeTab)?.icon} {tabs.find(t => t.id === activeTab)?.label}</h2>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          {actionMsg && (
            <div className="px-4 py-2 rounded-lg text-sm font-medium" style={{ background: 'rgba(58,124,82,0.15)', border: '1px solid rgba(58,124,82,0.3)', color: '#86efac' }}>
              ✓ {actionMsg}
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-8">

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card, i) => (
                  <div key={i} className="rounded-xl p-5" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl">{card.icon}</span>
                      <div className="w-2 h-2 rounded-full" style={{ background: card.color }} />
                    </div>
                    <div className="text-2xl font-black" style={{ color: card.color }}>{loadingMetrics ? '—' : card.value}</div>
                    <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>{card.label}</div>
                  </div>
                ))}
              </div>

              {/* Recent Users */}
              <div className="rounded-xl overflow-hidden" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <h3 className="text-sm font-bold" style={{ color: GOLD }}>Recent Users</h3>
                  <button onClick={() => setActiveTab('users')} className="text-xs" style={{ color: 'rgba(201,150,58,0.6)' }}>View all →</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      {['Name', 'Email', 'Role', 'Status', 'Joined'].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={thStyle}>{h}</th>)}
                    </tr></thead>
                    <tbody>
                      {(metrics?.users ?? []).slice(0, 5).map(u => (
                        <tr key={u.id} style={tdStyle}>
                          <td className="px-6 py-3 font-medium">{u.name}</td>
                          <td className="px-6 py-3 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>{u.email}</td>
                          <td className="px-6 py-3"><span className="px-2 py-0.5 rounded text-xs font-bold" style={{ background: u.role === 'Admin' ? 'rgba(201,150,58,0.15)' : 'rgba(99,102,241,0.15)', color: u.role === 'Admin' ? GOLD : '#818cf8' }}>{u.role}</span></td>
                          <td className="px-6 py-3"><span className="px-2 py-0.5 rounded text-xs font-bold" style={{ background: u.is_active ? 'rgba(58,124,82,0.15)' : 'rgba(239,68,68,0.15)', color: u.is_active ? '#86efac' : '#fca5a5' }}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                          <td className="px-6 py-3 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {loadingMetrics && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>Loading...</div>}
                </div>
              </div>

              {/* Recent Appointments */}
              <div className="rounded-xl overflow-hidden" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <h3 className="text-sm font-bold" style={{ color: GOLD }}>Recent Appointments</h3>
                  <button onClick={() => setActiveTab('appointments')} className="text-xs" style={{ color: 'rgba(201,150,58,0.6)' }}>View all →</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      {['Patient', 'Date', 'Time', 'Reason', 'Status'].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={thStyle}>{h}</th>)}
                    </tr></thead>
                    <tbody>
                      {appointments.slice(0, 5).map(a => (
                        <tr key={a.id} style={tdStyle}>
                          <td className="px-6 py-3">
                            <div className="font-medium">{a.user_name}</div>
                            <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{a.email}</div>
                          </td>
                          <td className="px-6 py-3 text-sm">{new Date(a.appointment_date).toLocaleDateString('en-IN')}</td>
                          <td className="px-6 py-3">{a.appointment_time}</td>
                          <td className="px-6 py-3 max-w-xs truncate text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>{a.reason}</td>
                          <td className="px-6 py-3"><StatusBadge status={a.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {loadingAppt && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>Loading...</div>}
                  {!loadingAppt && appointments.length === 0 && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>No appointments yet</div>}
                </div>
              </div>
            </div>
          )}

          {/* USERS */}
          {activeTab === 'users' && (
            <div className="rounded-xl overflow-hidden" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="text-sm font-bold" style={{ color: GOLD }}>All Users ({metrics?.users.length ?? 0})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    {['#', 'Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={thStyle}>{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {(metrics?.users ?? []).map(u => (
                      <tr key={u.id} style={tdStyle}>
                        <td className="px-6 py-4 text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>#{u.id}</td>
                        <td className="px-6 py-4 font-medium">{u.name}</td>
                        <td className="px-6 py-4 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>{u.email}</td>
                        <td className="px-6 py-4"><span className="px-2 py-0.5 rounded text-xs font-bold" style={{ background: u.role === 'Admin' ? 'rgba(201,150,58,0.15)' : 'rgba(99,102,241,0.15)', color: u.role === 'Admin' ? GOLD : '#818cf8' }}>{u.role}</span></td>
                        <td className="px-6 py-4"><span className="px-2 py-0.5 rounded text-xs font-bold" style={{ background: u.is_active ? 'rgba(58,124,82,0.15)' : 'rgba(239,68,68,0.15)', color: u.is_active ? '#86efac' : '#fca5a5' }}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                        <td className="px-6 py-4 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {u.role !== 'Admin' && <>
                              <button onClick={() => toggleUserStatus(u.id, u.is_active)} className="px-2 py-1 rounded text-xs font-medium" style={{ background: u.is_active ? 'rgba(239,68,68,0.1)' : 'rgba(58,124,82,0.1)', color: u.is_active ? '#fca5a5' : '#86efac', border: `1px solid ${u.is_active ? 'rgba(239,68,68,0.2)' : 'rgba(58,124,82,0.2)'}` }}>
                                {u.is_active ? 'Deactivate' : 'Activate'}
                              </button>
                              <button onClick={() => deleteUser(u.id)} className="px-2 py-1 rounded text-xs font-medium" style={{ background: 'rgba(239,68,68,0.1)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)' }}>Delete</button>
                            </>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {loadingMetrics && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>Loading users...</div>}
                {!loadingMetrics && (metrics?.users.length ?? 0) === 0 && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>No users found</div>}
              </div>
            </div>
          )}

          {/* APPOINTMENTS */}
          {activeTab === 'appointments' && (
            <div className="rounded-xl overflow-hidden" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="px-6 py-4 flex flex-wrap items-center gap-3 justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="text-sm font-bold" style={{ color: GOLD }}>All Appointments ({appointments.length})</h3>
                <div className="flex gap-2 text-xs">
                  {[
                    { label: 'Pending', count: appointments.filter(a => a.status === 'pending').length, bg: 'rgba(234,179,8,0.15)', color: '#fde047' },
                    { label: 'Confirmed', count: appointments.filter(a => a.status === 'confirmed').length, bg: 'rgba(58,124,82,0.15)', color: '#86efac' },
                    { label: 'Cancelled', count: appointments.filter(a => a.status === 'cancelled').length, bg: 'rgba(239,68,68,0.15)', color: '#fca5a5' },
                  ].map(s => <span key={s.label} className="px-2 py-1 rounded" style={{ background: s.bg, color: s.color }}>{s.label}: {s.count}</span>)}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    {['Patient', 'Email', 'Date', 'Time', 'Reason', 'Status', 'Actions'].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={thStyle}>{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {appointments.map(a => (
                      <tr key={a.id} style={tdStyle}>
                        <td className="px-6 py-4 font-medium">{a.user_name}</td>
                        <td className="px-6 py-4 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{a.email}</td>
                        <td className="px-6 py-4">{new Date(a.appointment_date).toLocaleDateString('en-IN')}</td>
                        <td className="px-6 py-4">{a.appointment_time}</td>
                        <td className="px-6 py-4 max-w-xs text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>{a.reason}</td>
                        <td className="px-6 py-4"><StatusBadge status={a.status} /></td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {a.status === 'pending' && <>
                              <button onClick={() => updateApptStatus(a.id, 'confirmed')} className="px-2 py-1 rounded text-xs font-medium" style={{ background: 'rgba(58,124,82,0.1)', color: '#86efac', border: '1px solid rgba(58,124,82,0.2)' }}>Confirm</button>
                              <button onClick={() => updateApptStatus(a.id, 'cancelled')} className="px-2 py-1 rounded text-xs font-medium" style={{ background: 'rgba(239,68,68,0.1)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)' }}>Cancel</button>
                            </>}
                            {a.status === 'confirmed' && (
                              <button onClick={() => updateApptStatus(a.id, 'cancelled')} className="px-2 py-1 rounded text-xs font-medium" style={{ background: 'rgba(239,68,68,0.1)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)' }}>Cancel</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {loadingAppt && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>Loading appointments...</div>}
                {!loadingAppt && appointments.length === 0 && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>No appointments booked yet</div>}
              </div>
            </div>
          )}

          {/* LOGS */}
          {activeTab === 'logs' && (
            <div className="rounded-xl overflow-hidden" style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="text-sm font-bold" style={{ color: GOLD }}>Recent Login Activity</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    {['User Email', 'IP Address', 'Login Time'].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={thStyle}>{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {(metrics?.logs ?? []).map((log: any, i: number) => (
                      <tr key={i} style={tdStyle}>
                        <td className="px-6 py-3">{log.email}</td>
                        <td className="px-6 py-3 font-mono text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>{log.ip_address || '—'}</td>
                        <td className="px-6 py-3 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{new Date(log.login_time).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {loadingMetrics && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>Loading logs...</div>}
                {!loadingMetrics && !(metrics?.logs.length) && <div className="px-6 py-8 text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>No login logs</div>}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
