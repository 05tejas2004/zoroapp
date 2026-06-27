import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const AdminDashboard: React.FC = () => {
  const { token, logout } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);

  const fetchMetrics = async () => {
    const res = await fetch('http://localhost:5000/api/admin/metrics', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) setMetrics(await res.json());
  };

  useEffect(() => { fetchMetrics(); }, []);

  const toggleUser = async (id: number, currentStatus: boolean) => {
    await fetch(`http://localhost:5000/api/admin/users/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ is_active: !currentStatus })
    });
    fetchMetrics();
  };

  if (!metrics) return <div className="p-8 text-white bg-gray-900 min-h-screen">Loading Analytical Engine...</div>;

  return (
    <div className="p-8 bg-gray-900 min-h-screen text-white">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black">Platform Kernel Control Administration</h1>
        <button onClick={logout} className="bg-red-600 px-4 py-2 rounded">Logout</button>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-800 p-6 rounded-xl"><h3>Total Registered base</h3><p className="text-3xl font-bold">{metrics.users.length}</p></div>
        <div className="bg-gray-800 p-6 rounded-xl"><h3>Active Operational Subscriptions</h3><p className="text-3xl font-bold">{metrics.activeSubscriptionsCount}</p></div>
        <div className="bg-gray-800 p-6 rounded-xl"><h3>Aggregated Gross Revenue</h3><p className="text-3xl font-bold">₹{metrics.revenue}</p></div>
      </div>

      <h2 className="text-xl font-bold mb-4">User Master Controls</h2>
      <div className="bg-gray-800 rounded-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-700 text-gray-300">
              <th className="p-4">User ID</th><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Status</th><th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {metrics.users.map((u: any) => (
              <tr key={u.id} className="border-t border-gray-700">
                <td className="p-4">{u.id}</td><td className="p-4">{u.name}</td><td className="p-4">{u.email}</td>
                <td className="p-4">{u.is_active ? 'Active' : 'Suspended'}</td>
                <td className="p-4">
                  <button onClick={() => toggleUser(u.id, u.is_active)} className="text-indigo-400 hover:underline">Toggle Block status</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};