import React, { useState } from 'react';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    setMessage(data.message);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900">
      <div className="w-full max-w-md rounded-xl bg-gray-800 p-8 shadow-md">
        <h2 className="text-2xl font-bold text-white mb-6">Recover Password</h2>
        {message && <div className="mb-4 text-emerald-400 text-sm">{message}</div>}
        <form onSubmit={handleReset} className="space-y-4">
          <input type="email" placeholder="Enter registration email" required className="w-full rounded bg-gray-700 p-3 text-white" onChange={e => setEmail(e.target.value)} />
          <button type="submit" className="w-full rounded bg-indigo-600 py-3 text-white font-bold">Send Recovery Scheme</button>
        </form>
      </div>
    </div>
  );
};