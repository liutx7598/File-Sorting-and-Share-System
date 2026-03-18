import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/services';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  ready: boolean;
  login: (payload: { username: string; password: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('photo-token');
    const savedUser = localStorage.getItem('photo-user');
    if (savedToken) {
      setToken(savedToken);
    }
    if (savedUser) {
      setUser(JSON.parse(savedUser) as User);
    }
    setReady(true);
  }, []);

  async function login(payload: { username: string; password: string }) {
    const response = await authApi.login(payload);
    setToken(response.accessToken);
    setUser(response.user);
    localStorage.setItem('photo-token', response.accessToken);
    localStorage.setItem('photo-user', JSON.stringify(response.user));
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('photo-token');
    localStorage.removeItem('photo-user');
  }

  return (
    <AuthContext.Provider value={{ user, token, ready, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
