import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('trustora_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [token, setToken] = useState(localStorage.getItem('trustora_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('trustora_user', JSON.stringify(res.data.user));
          } else {
            logout();
          }
        } catch (err) {
          console.warn('Auth token validation fallback:', err.message);
          // Keep local user if token is valid locally but backend is restarting
          if (!user) logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      localStorage.setItem('trustora_token', res.data.token);
      localStorage.setItem('trustora_user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const googleLogin = async (payload = {}) => {
    const res = await api.post('/auth/google', payload);
    if (res.data.success) {
      localStorage.setItem('trustora_token', res.data.token);
      localStorage.setItem('trustora_user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.data.message || 'Google authentication failed');
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    if (res.data.success) {
      localStorage.setItem('trustora_token', res.data.token);
      localStorage.setItem('trustora_user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.data.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('trustora_token');
    localStorage.removeItem('trustora_user');
    setToken(null);
    setUser(null);
  };

  // Helper to determine destination route based on authorized role
  const getRoleRedirectPath = (targetRole) => {
    const r = targetRole || (user ? user.role : 'Creator');
    switch (r) {
      case 'Admin':
      case 'Manager':
        return '/dashboard';
      case 'Reviewer':
        return '/dashboard/proof-cards';
      case 'Creator':
        return '/dashboard/scan/new';
      default:
        return '/dashboard';
    }
  };

  // One-click demo workspace seed and instant switch to any of the 4 roles
  const loadDemoRole = async (targetRole = 'Admin') => {
    setLoading(true);
    try {
      await api.post('/demo/seed');
      
      const emailMap = {
        Admin: 'admin@technova.io',
        Manager: 'admin@technova.io',
        Reviewer: 'reviewer@technova.io',
        Creator: 'creator@technova.io',
      };
      const email = emailMap[targetRole] || 'admin@technova.io';
      const authenticatedUser = await login(email, 'password123');
      return authenticatedUser;
    } catch (error) {
      console.error('Demo load failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        googleLogin,
        register,
        logout,
        loadDemoRole,
        getRoleRedirectPath,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
