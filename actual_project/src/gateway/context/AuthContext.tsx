import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'User' | 'Admin';
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  isSubscribed: boolean;
  login: (token: string, user: User, isSubscribed: boolean) => void;
  logout: () => void;
  loading: boolean;
  refreshStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(JSON.parse(localStorage.getItem('user') || 'null'));
  const [isSubscribed, setIsSubscribed] = useState<boolean>(localStorage.getItem('isSubscribed') === 'true');
  const [loading, setLoading] = useState(true);

  const login = (token: string, user: User, isSubscribed: boolean) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('isSubscribed', String(isSubscribed));
    setToken(token);
    setUser(user);
    setIsSubscribed(isSubscribed);
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setUser(null);
    setIsSubscribed(false);
  };

  const refreshStatus = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch('http://localhost:5000/api/auth/status', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setIsSubscribed(data.isSubscribed);
        localStorage.setItem('isSubscribed', String(data.isSubscribed));
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshStatus();
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, user, isSubscribed, login, logout, loading, refreshStatus }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be structural within AuthProvider');
  return context;
};