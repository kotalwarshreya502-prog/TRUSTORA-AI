import axios from 'axios';

// When deployed to production, VITE_API_URL can point to backend (e.g. https://trustora-backend.onrender.com)
// If VITE_API_URL is provided, we ensure '/api' suffix is appended cleanly.
const rawApiUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/+$/, '') : '';
const baseURL = rawApiUrl ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`) : '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization Token & handle FormData headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('trustora_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Crucial: When sending FormData, delete Content-Type so browser sets boundary automatically
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for session expiry
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized and not already on login/register/verify page, redirect
      if (!window.location.pathname.includes('/login') && 
          !window.location.pathname.includes('/register') &&
          !window.location.pathname.includes('/verify-receipt') &&
          window.location.pathname !== '/') {
        localStorage.removeItem('trustora_token');
        localStorage.removeItem('trustora_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;

