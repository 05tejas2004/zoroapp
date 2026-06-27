import React from 'react';
import { useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Pricing } from './pages/Pricing';
import { PaymentSuccess } from './pages/PaymentSuccess';
import { PaymentFailed } from './pages/PaymentFailed';
import { AdminDashboard } from './pages/AdminDashboard';

export const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user, isSubscribed, loading } = useAuth();
  const path = window.location.pathname;

  if (loading && token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white font-mono">
        Validating cryptographic parameters...
      </div>
    );
  }

  // Handle Explicit Gateway Public Route Structures
  if (path === '/login') return <Login />;
  if (path === '/register') return <Register />;
  if (path === '/forgot-password') return <ForgotPassword />;
  if (path === '/pricing') return token ? <Pricing /> : <Login />;
  if (path === '/payment-success') return token ? <PaymentSuccess /> : <Login />;
  if (path === '/payment-failed') return token ? <PaymentFailed /> : <Login />;
  if (path === '/admin') return (token && user?.role === 'Admin') ? <AdminDashboard /> : <Login />;

  // Absolute Access Validation Route Enforcement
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

  // Fallthrough safely preserves rendering context maps execution inside untouched existing app
  return <>{children}</>;
};