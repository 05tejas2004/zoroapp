import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const GOLD = '#C9963A';
const GREEN = '#3a7c52';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Invalid credentials');
      login(data.token, data.user, data.isSubscribed);
      window.location.href = data.user.role === 'Admin' ? '/admin' : data.isSubscribed ? '/app' : '/pricing';
    } catch (err: any) {
      setErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 12px 12px 40px',
    borderRadius: 8,
    border: '1px solid rgba(201,150,58,0.25)',
    background: 'rgba(255,255,255,0.05)',
    color: '#fff',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,150,58,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 0, left: '25%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(45,90,61,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        {/* Card */}
        <div style={{
          borderRadius: 20,
          padding: 36,
          background: 'linear-gradient(145deg, #161616, #111111)',
          border: '1px solid rgba(201,150,58,0.3)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
        }}>

          {/* Logo + brand */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
            <div style={{
              width: 100, height: 100, borderRadius: '50%',
              overflow: 'hidden', marginBottom: 14,
              border: '2px solid rgba(201,150,58,0.55)',
              background: '#000',
              boxShadow: '0 4px 20px rgba(201,150,58,0.2)',
              flexShrink: 0,
            }}>
              <img src="/logo.png" alt="Zoro NutriDiet" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
            <p style={{ color: GOLD, fontSize: 10, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 4 }}>Welcome Back</p>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900, letterSpacing: '-0.5px', lineHeight: 1.1 }}>
              <span style={{ color: GOLD }}>ZORO</span>
              <span style={{ color: GREEN }}> NutriDiet</span>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 12, fontStyle: 'italic', marginTop: 4 }}>— Fuel Your Best Self —</p>
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, rgba(201,150,58,0.35))' }} />
            <span style={{ color: 'rgba(201,150,58,0.55)', fontSize: 11, fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Sign In</span>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, rgba(201,150,58,0.35))' }} />
          </div>

          {/* Error */}
          {err && (
            <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>⚠️</span> {err}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Email */}
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(201,150,58,0.55)', fontSize: 14 }}>✉</span>
              <input
                type="email"
                placeholder="Email Address"
                required
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={inputStyle}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(201,150,58,0.7)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(201,150,58,0.25)'}
              />
            </div>

            {/* Password */}
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(201,150,58,0.55)', fontSize: 14 }}>🔒</span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                required
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ ...inputStyle, paddingRight: 42 }}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(201,150,58,0.7)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(201,150,58,0.25)'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(201,150,58,0.45)', cursor: 'pointer', fontSize: 14, padding: 0 }}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>

            {/* Forgot */}
            <div style={{ textAlign: 'right' }}>
              <a href="/forgot-password" style={{ color: 'rgba(201,150,58,0.55)', fontSize: 12, textDecoration: 'none' }}
                onMouseEnter={e => (e.currentTarget.style.color = GOLD)}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(201,150,58,0.55)')}>
                Forgot Password?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: 8,
                border: 'none',
                background: loading ? 'rgba(201,150,58,0.5)' : `linear-gradient(135deg, ${GOLD}, #e8b84b, ${GOLD})`,
                color: '#000',
                fontWeight: 800,
                fontSize: 13,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(201,150,58,0.4)',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              {loading ? (
                <>
                  <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Signing In...
                </>
              ) : 'Sign In'}
            </button>
          </form>

          {/* Register link */}
          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>
            Don't have an account?{' '}
            <a href="/register" style={{ color: GOLD, fontWeight: 700, textDecoration: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#e8b84b')}
              onMouseLeave={e => (e.currentTarget.style.color = GOLD)}>
              Create Account
            </a>
          </p>
        </div>

        {/* Privacy note */}
        <p style={{ textAlign: 'center', marginTop: 14, fontSize: 11, color: 'rgba(255,255,255,0.18)' }}>
          🔒 Secure &amp; Private · Your health data stays with you
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};
