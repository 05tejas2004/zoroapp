import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');
      login(data.token, data.user, data.isSubscribed);
      window.location.href = data.user.role === 'Admin' ? '/admin' : data.isSubscribed ? '/app' : '/pricing';
    } catch (err: any) {
      setErr(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-gray-800 p-8 shadow-lg">
        <h2 className="text-center text-3xl font-extrabold text-white">Sign inside Gateway</h2>
        {err && <div className="rounded bg-red-500/20 p-3 text-sm text-red-400">{err}</div>}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <input type="email" placeholder="Email Address" required className="w-full rounded bg-gray-700 p-3 text-white focus:outline-none" onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" required className="w-full rounded bg-gray-700 p-3 text-white focus:outline-none" onChange={e => setPassword(e.target.value)} />
          <button type="submit" className="w-full rounded bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700">Login</button>
        </form>
        <div className="flex justify-between text-sm text-gray-400">
          <a href="/register" className="hover:text-white">Register</a>
          <a href="/forgot-password" className="hover:text-white">Forgot Password?</a>
        </div>
      </div>
    </div>
  );
};