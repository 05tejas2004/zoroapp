import React from 'react';
import { useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Pricing } from './pages/Pricing';
import { PaymentSuccess } from './pages/PaymentSuccess';
import { PaymentFailed } from './pages/PaymentFailed';
import { AdminDashboard } from './pages/AdminDashboard';
import { AppointmentBooking } from './pages/AppointmentBooking';

export const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user, isSubscribed, loading } = useAuth();
  const path = window.location.pathname;

  if (loading && token) {
    return (
      <div className="min-h-screen flex items-center justify-center font-mono" style={{ background: '#0a0a0a', color: '#C9963A' }}>
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Authenticating...
        </div>
      </div>
    );
  }

  if (path === '/login') return <Login />;
  if (path === '/register') return <Register />;
  if (path === '/forgot-password') return <ForgotPassword />;
  if (path === '/pricing') return token ? <Pricing /> : <Login />;
  if (path === '/payment-success') return token ? <PaymentSuccess /> : <Login />;
  if (path === '/payment-failed') return token ? <PaymentFailed /> : <Login />;
  if (path === '/admin') return (token && user?.role === 'Admin') ? <AdminDashboard /> : <Login />;
  if (path === '/appointments') return token ? <AppointmentBooking /> : <Login />;

  if (!token) {
    window.history.replaceState({}, '', '/login');
    return <Login />;
  }

  if (user?.role === 'Admin') {
    window.history.replaceState({}, '', '/admin');
    return <AdminDashboard />;
  }

  if (!isSubscribed) {
    window.history.replaceState({}, '', '/pricing');
    return <Pricing />;
  }

  return <>{children}</>;
};
