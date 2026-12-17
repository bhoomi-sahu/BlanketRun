import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ngoProfile, setNgoProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const token = localStorage.getItem('blanketrun_token');
    if (!token) {
      setUser(null);
      setNgoProfile(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setNgoProfile(data.ngo || null);
    } catch {
      localStorage.removeItem('blanketrun_token');
      setUser(null);
      setNgoProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('blanketrun_token', data.token);
    setUser(data.user);
    setNgoProfile(data.ngo || null);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('blanketrun_token', data.token);
    setUser(data.user);
    setNgoProfile(data.ngo || null);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('blanketrun_token');
    setUser(null);
    setNgoProfile(null);
  };

  const refreshProfile = async () => {
    await loadCurrentUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        ngoProfile,
        loading,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
