import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('foodsnap_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('foodsnap_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      if (token) {
        try {
          const res = await authAPI.getMe();
          if (res.success && res.user) {
            setUser(res.user);
            localStorage.setItem('foodsnap_user', JSON.stringify(res.user));
          }
        } catch (err) {
          // Token invalid or expired (401)
          if (err && err.status === 401) {
            logout();
          }
        }
      }
      setLoading(false);
    };

    verifyUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    if (res.success && res.token) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('foodsnap_token', res.token);
      localStorage.setItem('foodsnap_user', JSON.stringify(res.user));
    }
    return res;
  };

  const register = async (name, email, password, confirmPassword) => {
    const res = await authAPI.register({ name, email, password, confirmPassword });
    if (res.success && res.token) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('foodsnap_token', res.token);
      localStorage.setItem('foodsnap_user', JSON.stringify(res.user));
    }
    return res;
  };

  const googleLogin = async ({ credential, profile }) => {
    const res = await authAPI.googleAuth({ credential, profile });
    if (res.success && res.token) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('foodsnap_token', res.token);
      localStorage.setItem('foodsnap_user', JSON.stringify(res.user));
    }
    return res;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('foodsnap_token');
    localStorage.removeItem('foodsnap_user');
  };

  const markProfileCompleted = () => {
    if (user) {
      const updated = { ...user, hasCompletedProfile: true };
      setUser(updated);
      localStorage.setItem('foodsnap_user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !loading && !!token,
        loading,
        login,
        register,
        googleLogin,
        logout,
        markProfileCompleted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
