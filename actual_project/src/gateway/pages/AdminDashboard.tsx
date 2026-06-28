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
const GREEN = '#3a7c52';
const DARK_BG = '#0d0d0d';
const CARD_BG = '#141414';
const SIDEBAR_BG = '#0f0f0f';
const BORDER = 'rgba(201,150,58,0.12)';

const Badge: React.FC<{ label: string; color: string; bg: string }> = ({ label, color, bg }) => (
  <span style={{ background: bg, color, padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700, textTransform: 'capitalize' as const }}>{label}</span>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, [string, string]> = {
    pending: ['rgba(234,179,8,0.15)', '#fde047'],
    confirmed: ['rgba(58,124,82,0.15)', '#86efac'],
    cancelled: ['rgba(239,68,68,0.15)', '#fca5a5'],
    active: ['rgba(58,124,82,0.15)', '#86efac'],
    inactive: ['rgba(239,68,68,0.15)', '#fca5a5'],
  };
  const [bg, color] = map[status] ?? ['rgba(255,255,255,0.08)', '#aaa'];
  return <Badge label={status} bg={bg} color={color} />;
};

export const AdminDashboard: React.FC = () => {
  const { token, user, logout } = useAuth();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingAppt, setLoadingAppt] = useState(true);
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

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
    showToast(`User ${current ? 'deactivated' : 'activated'}`);
    fetchMetrics();
  };

  const deleteUser = async (id: number) => {
    if (!confirm('Delete this user permanently?')) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    showToast('User deleted');
    fetchMetrics();
  };

  const updateApptStatus = async (id: number, status: string) => {
    await fetch(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    showToast(`Appointment ${status}`);
    fetchAppointments();
  };

  const filteredUsers = (metrics?.users ?? []).filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zm0 8a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7zM4 13a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1v-7z" /></svg> },
    { id: 'users', label: 'Users', icon: <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
    { id: 'appointments', label: 'Appointments', icon: <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
    { id: 'logs', label: 'Login Logs', icon: <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg> },
  ];

  const statCards = [
    { label: 'Total Users', value: metrics?.users.length ?? 0, sub: 'registered accounts', icon: '👥', color: GOLD, border: 'rgba(201,150,58,0.25)' },
    { label: 'Active Subscriptions', value: metrics?.activeSubscriptionsCount ?? 0, sub: 'premium members', icon: '✅', color: '#86efac', border: 'rgba(58,124,82,0.25)' },
    { label: 'Total Revenue', value: `₹${Number(metrics?.revenue ?? 0).toLocaleString('en-IN')}`, sub: 'lifetime earnings', icon: '💰', color: '#fde047', border: 'rgba(234,179,8,0.25)' },
    { label: 'Appointments', value: appointments.length, sub: `${appointments.filter(a => a.status === 'pending').length} pending`, icon: '📅', color: '#a5b4fc', border: 'rgba(99,102,241,0.25)' },
  ];

  const th = (label: string) => (
    <th key={label} style={{ padding: '12px 20px', textAlign: 'left' as const, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.3)', whiteSpace: 'nowrap' as const, borderBottom: `1px solid ${BORDER}` }}>{label}</th>
  );
  const td: React.CSSProperties = { padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', verticalAlign: 'middle' };

  return (
    <div style={{ display: 'flex', height: '100vh', background: DARK_BG, color: '#fff', fontFamily: 'system-ui, -apple-system, sans-serif', overflow: 'hidden' }}>

      {/* ── SIDEBAR ── */}
      <aside style={{ width: 240, flexShrink: 0, display: 'flex', flexDirection: 'column', background: SIDEBAR_BG, borderRight: `1px solid ${BORDER}` }}>
        {/* Brand */}
        <div style={{ padding: '24px 20px 20px', borderBottom: `1px solid ${BORDER}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', border: `2px solid rgba(201,150,58,0.5)`, background: '#000', flexShrink: 0 }}>
              <img src="/logo.png" alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 900, lineHeight: 1.1 }}>
                <span style={{ color: GOLD }}>ZORO</span>
                <span style={{ color: GREEN }}> NutriDiet</span>
              </div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>Admin Console</div>
            </div>
          </div>
          <div style={{ padding: '4px 10px', borderRadius: 6, background: 'rgba(201,150,58,0.1)', border: '1px solid rgba(201,150,58,0.2)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#86efac', boxShadow: '0 0 6px #86efac' }} />
            <span style={{ fontSize: 11, color: GOLD, fontWeight: 600 }}>System Online</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.2)', padding: '4px 10px 8px' }}>Navigation</div>
          {navItems.map(item => {
            const active = activeTab === item.id;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 8, marginBottom: 2,
                background: active ? 'rgba(201,150,58,0.12)' : 'transparent',
                color: active ? GOLD : 'rgba(255,255,255,0.45)',
                border: active ? `1px solid rgba(201,150,58,0.2)` : '1px solid transparent',
                cursor: 'pointer', textAlign: 'left', fontSize: 13, fontWeight: active ? 600 : 400,
                transition: 'all 0.15s',
              }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.75)'; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.45)'; } }}
              >
                <span style={{ opacity: active ? 1 : 0.6 }}>{item.icon}</span>
                {item.label}
                {item.id === 'appointments' && appointments.filter(a => a.status === 'pending').length > 0 && (
                  <span style={{ marginLeft: 'auto', background: 'rgba(234,179,8,0.2)', color: '#fde047', borderRadius: 999, padding: '0 6px', fontSize: 10, fontWeight: 700 }}>
                    {appointments.filter(a => a.status === 'pending').length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div style={{ padding: '12px 10px', borderTop: `1px solid ${BORDER}` }}>
          <div style={{ padding: '10px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', marginBottom: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: GOLD, marginBottom: 2 }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
          </div>
          <button onClick={logout} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', borderRadius: 8,
            background: 'transparent', border: '1px solid rgba(239,68,68,0.2)', color: 'rgba(239,68,68,0.7)',
            cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.15s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.color = '#fca5a5'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(239,68,68,0.7)'; }}
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Top Header */}
        <header style={{ height: 60, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', borderBottom: `1px solid ${BORDER}`, background: SIDEBAR_BG }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>
              {navItems.find(n => n.id === activeTab)?.label}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 1 }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {toast && (
              <div style={{ padding: '7px 14px', borderRadius: 8, background: 'rgba(58,124,82,0.15)', border: '1px solid rgba(58,124,82,0.3)', color: '#86efac', fontSize: 13 }}>
                ✓ {toast}
              </div>
            )}
            <button onClick={() => { fetchMetrics(); fetchAppointments(); }} style={{ padding: '6px 14px', borderRadius: 7, border: `1px solid ${BORDER}`, background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              Refresh
            </button>
          </div>
        </header>

        {/* Scrollable body */}
        <main style={{ flex: 1, overflowY: 'auto', padding: 32 }}>

          {/* ── OVERVIEW ── */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Stat Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {statCards.map((c, i) => (
                  <div key={i} style={{ background: CARD_BG, border: `1px solid ${c.border}`, borderRadius: 12, padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                      <span style={{ fontSize: 22 }}>{c.icon}</span>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, boxShadow: `0 0 8px ${c.color}` }} />
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: c.color, lineHeight: 1 }}>{loadingMetrics ? '—' : c.value}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>{c.label}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>{loadingMetrics ? '...' : c.sub}</div>
                  </div>
                ))}
              </div>

              {/* Two-column split */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {/* Recent Users */}
                <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: 'hidden' }}>
                  <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${BORDER}` }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: GOLD }}>Recent Users</span>
                    <button onClick={() => setActiveTab('users')} style={{ fontSize: 11, color: 'rgba(201,150,58,0.6)', background: 'none', border: 'none', cursor: 'pointer' }}>View all →</button>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead><tr>{['Name', 'Role', 'Status'].map(th)}</tr></thead>
                    <tbody>
                      {loadingMetrics ? (
                        <tr><td colSpan={3} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>Loading...</td></tr>
                      ) : (metrics?.users ?? []).slice(0, 6).map(u => (
                        <tr key={u.id}>
                          <td style={td}>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</div>
                            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>{u.email}</div>
                          </td>
                          <td style={td}><Badge label={u.role} color={u.role === 'Admin' ? GOLD : '#818cf8'} bg={u.role === 'Admin' ? 'rgba(201,150,58,0.12)' : 'rgba(99,102,241,0.12)'} /></td>
                          <td style={td}><StatusBadge status={u.is_active ? 'active' : 'inactive'} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Recent Appointments */}
                <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: 'hidden' }}>
                  <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${BORDER}` }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: GOLD }}>Recent Appointments</span>
                    <button onClick={() => setActiveTab('appointments')} style={{ fontSize: 11, color: 'rgba(201,150,58,0.6)', background: 'none', border: 'none', cursor: 'pointer' }}>View all →</button>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead><tr>{['Patient', 'Date & Time', 'Status'].map(th)}</tr></thead>
                    <tbody>
                      {loadingAppt ? (
                        <tr><td colSpan={3} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>Loading...</td></tr>
                      ) : appointments.length === 0 ? (
                        <tr><td colSpan={3} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>No appointments yet</td></tr>
                      ) : appointments.slice(0, 6).map(a => (
                        <tr key={a.id}>
                          <td style={td}>
                            <div style={{ fontWeight: 600 }}>{a.user_name}</div>
                            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>{a.reason}</div>
                          </td>
                          <td style={td}>
                            <div style={{ fontSize: 12 }}>{new Date(a.appointment_date).toLocaleDateString('en-IN')}</div>
                            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{a.appointment_time}</div>
                          </td>
                          <td style={td}><StatusBadge status={a.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Activity summary bar */}
              <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: '16px 24px', display: 'flex', gap: 32, alignItems: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Appointment Summary</div>
                {[
                  { label: 'Pending', count: appointments.filter(a => a.status === 'pending').length, color: '#fde047' },
                  { label: 'Confirmed', count: appointments.filter(a => a.status === 'confirmed').length, color: '#86efac' },
                  { label: 'Cancelled', count: appointments.filter(a => a.status === 'cancelled').length, color: '#fca5a5' },
                ].map(s => (
                  <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>{s.label}:</span>
                    <span style={{ color: s.color, fontWeight: 700, fontSize: 14 }}>{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── USERS ── */}
          {activeTab === 'users' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{filteredUsers.length} users found</div>
                <input
                  placeholder="Search by name or email…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${BORDER}`, background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: 13, outline: 'none', width: 260 }}
                />
              </div>
              <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead><tr>{['#', 'Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(th)}</tr></thead>
                  <tbody>
                    {loadingMetrics ? (
                      <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>Loading users...</td></tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>No users found</td></tr>
                    ) : filteredUsers.map(u => (
                      <tr key={u.id} style={{ transition: 'background 0.1s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={{ ...td, color: 'rgba(255,255,255,0.25)', fontSize: 11 }}>#{u.id}</td>
                        <td style={{ ...td, fontWeight: 600 }}>{u.name}</td>
                        <td style={{ ...td, color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>{u.email}</td>
                        <td style={td}><Badge label={u.role} color={u.role === 'Admin' ? GOLD : '#818cf8'} bg={u.role === 'Admin' ? 'rgba(201,150,58,0.12)' : 'rgba(99,102,241,0.12)'} /></td>
                        <td style={td}><StatusBadge status={u.is_active ? 'active' : 'inactive'} /></td>
                        <td style={{ ...td, fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                        <td style={td}>
                          {u.role !== 'Admin' && (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => toggleUserStatus(u.id, u.is_active)} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', background: u.is_active ? 'rgba(239,68,68,0.08)' : 'rgba(58,124,82,0.08)', color: u.is_active ? '#fca5a5' : '#86efac', border: `1px solid ${u.is_active ? 'rgba(239,68,68,0.2)' : 'rgba(58,124,82,0.2)'}` }}>
                                {u.is_active ? 'Suspend' : 'Activate'}
                              </button>
                              <button onClick={() => deleteUser(u.id)} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', background: 'rgba(239,68,68,0.08)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)' }}>
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── APPOINTMENTS ── */}
          {activeTab === 'appointments' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Status filter chips */}
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { label: 'All', count: appointments.length, color: 'rgba(255,255,255,0.5)', bg: 'rgba(255,255,255,0.06)' },
                  { label: 'Pending', count: appointments.filter(a => a.status === 'pending').length, color: '#fde047', bg: 'rgba(234,179,8,0.1)' },
                  { label: 'Confirmed', count: appointments.filter(a => a.status === 'confirmed').length, color: '#86efac', bg: 'rgba(58,124,82,0.1)' },
                  { label: 'Cancelled', count: appointments.filter(a => a.status === 'cancelled').length, color: '#fca5a5', bg: 'rgba(239,68,68,0.1)' },
                ].map(chip => (
                  <div key={chip.label} style={{ padding: '6px 14px', borderRadius: 20, background: chip.bg, color: chip.color, fontSize: 12, fontWeight: 600, display: 'flex', gap: 6, alignItems: 'center' }}>
                    {chip.label} <span style={{ fontWeight: 900 }}>{chip.count}</span>
                  </div>
                ))}
              </div>

              <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead><tr>{['Patient', 'Email', 'Date', 'Time', 'Reason', 'Status', 'Actions'].map(th)}</tr></thead>
                  <tbody>
                    {loadingAppt ? (
                      <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>Loading...</td></tr>
                    ) : appointments.length === 0 ? (
                      <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>No appointments yet</td></tr>
                    ) : appointments.map(a => (
                      <tr key={a.id}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={{ ...td, fontWeight: 600 }}>{a.user_name}</td>
                        <td style={{ ...td, color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>{a.email}</td>
                        <td style={{ ...td, fontSize: 12 }}>{new Date(a.appointment_date).toLocaleDateString('en-IN')}</td>
                        <td style={{ ...td, fontSize: 12 }}>{a.appointment_time}</td>
                        <td style={{ ...td, color: 'rgba(255,255,255,0.55)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.reason}</td>
                        <td style={td}><StatusBadge status={a.status} /></td>
                        <td style={td}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            {a.status === 'pending' && (
                              <button onClick={() => updateApptStatus(a.id, 'confirmed')} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', background: 'rgba(58,124,82,0.1)', color: '#86efac', border: '1px solid rgba(58,124,82,0.2)' }}>Confirm</button>
                            )}
                            {(a.status === 'pending' || a.status === 'confirmed') && (
                              <button onClick={() => updateApptStatus(a.id, 'cancelled')} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', background: 'rgba(239,68,68,0.08)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)' }}>Cancel</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── LOGS ── */}
          {activeTab === 'logs' && (
            <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: GOLD }}>Login Activity</span>
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>Last 100 events</span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead><tr>{['User Email', 'IP Address', 'Time'].map(th)}</tr></thead>
                <tbody>
                  {loadingMetrics ? (
                    <tr><td colSpan={3} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>Loading...</td></tr>
                  ) : !(metrics?.logs?.length) ? (
                    <tr><td colSpan={3} style={{ ...td, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>No login events recorded yet</td></tr>
                  ) : (metrics?.logs ?? []).map((log: any, i: number) => (
                    <tr key={i}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td style={{ ...td, fontWeight: 500 }}>{log.email}</td>
                      <td style={{ ...td, fontFamily: 'monospace', fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{log.ip_address || '—'}</td>
                      <td style={{ ...td, fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{new Date(log.login_time).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
