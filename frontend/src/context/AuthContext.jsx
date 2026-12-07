import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshUser = useCallback(async (signal) => {
    try {
      const me = await authApi.getMe(signal);
      setUser(me); // { email, roles: [...] }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setUser(null);
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshUser(controller.signal);
    return () => controller.abort();
  }, [refreshUser]);

  const login = async (email, password) => {
    await authApi.login({ email, password });
    await refreshUser();
  };

  const register = async (email, password) => {
    return await authApi.register({ email, password });
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  const roles = user?.roles || [];
  const canManage = roles.includes('Editor') || roles.includes('Admin');

  return (
    <AuthContext.Provider value={{ user, authLoading, canManage, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}