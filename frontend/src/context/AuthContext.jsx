import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext();

export const getRoleRedirectPath = (role) => {
  switch (role) {
    case 'Admin':
      return '/admin/dashboard';
    case 'Manager':
      return '/manager/dashboard';
    case 'Creator':
      return '/creator/dashboard';
    case 'Reviewer':
      return '/reviewer/dashboard';
    default:
      return '/creator/dashboard';
  }
};

export const getRoleLoginPath = (role) => {
  switch (role) {
    case 'Admin':
      return '/admin/login';
    case 'Manager':
      return '/manager/login';
    case 'Creator':
      return '/creator/login';
    case 'Reviewer':
      return '/reviewer/login';
    default:
      return '/login';
  }
};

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
          if (res.data?.success && res.data?.user) {
            setUser(res.data.user);
            localStorage.setItem('trustora_user', JSON.stringify(res.data.user));
          } else {
            logout();
          }
        } catch (err) {
          console.warn('Auth token validation fallback:', err.message);
          // If token was rejected (401/403), logout
          if (err.response?.status === 401 || err.response?.status === 403) {
            logout();
          }
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (email, password, portalRole = null) => {
    const payload = { email, password };
    if (portalRole) {
      payload.portalRole = portalRole;
    }

    const res = await api.post('/auth/login', payload);
    if (res.data.success) {
      const authenticatedUser = res.data.user;

      // Double check role mismatch client-side as well
      if (portalRole && authenticatedUser.role !== portalRole) {
        throw new Error(
          `Access Denied: Your account role is '${authenticatedUser.role}', which cannot log in via the '${portalRole}' portal. Please use ${getRoleLoginPath(authenticatedUser.role)}.`
        );
      }

      localStorage.setItem('trustora_token', res.data.token);
      localStorage.setItem('trustora_user', JSON.stringify(authenticatedUser));
      setToken(res.data.token);
      setUser(authenticatedUser);
      return authenticatedUser;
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

  // One-click demo workspace seed and instant switch to any of the 4 roles
  const loadDemoRole = async (targetRole = 'Admin') => {
    setLoading(true);
    try {
      await api.post('/demo/seed');
      
      const emailMap = {
        Admin: 'admin@technova.io',
        Manager: 'manager@technova.io',
        Reviewer: 'reviewer@technova.io',
        Creator: 'creator@technova.io',
      };
      const email = emailMap[targetRole] || 'admin@technova.io';
      const authenticatedUser = await login(email, 'password123', targetRole);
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
        getRoleLoginPath,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
