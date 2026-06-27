import React, { useState } from 'react';

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMsg('Registration successful! Redirecting...');
      setTimeout(() => window.location.href = '/login', 2000);
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-gray-800 p-8 shadow-lg">
        <h2 className="text-center text-3xl font-extrabold text-white">Create Platform Account</h2>
        {msg && <div className="rounded bg-indigo-500/20 p-3 text-sm text-indigo-300">{msg}</div>}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <input type="text" placeholder="Full Name" required className="w-full rounded bg-gray-700 p-3 text-white focus:outline-none" onChange={e => setName(e.target.value)} />
          <input type="email" placeholder="Email Address" required className="w-full rounded bg-gray-700 p-3 text-white focus:outline-none" onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" required className="w-full rounded bg-gray-700 p-3 text-white focus:outline-none" onChange={e => setPassword(e.target.value)} />
          <button type="submit" className="w-full rounded bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700">Register</button>
        </form>
        <div className="text-center text-sm text-gray-400">
          <a href="/login" className="hover:text-white">Already have an account? Log In</a>
        </div>
      </div>
    </div>
  );
};