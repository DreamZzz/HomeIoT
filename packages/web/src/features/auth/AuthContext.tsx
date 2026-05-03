'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { demoLogin } from '@/services/api';

interface User {
  id: number;
  username: string;
  displayName: string;
  email?: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('homeiot_user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
    setLoading(false);
  }, []);

  const login = useCallback(async () => {
    const data = await demoLogin();
    const userData = data.user || { displayName: 'Demo User' };
    localStorage.setItem('homeiot_token', data.token);
    localStorage.setItem('homeiot_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('homeiot_token');
    localStorage.removeItem('homeiot_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
