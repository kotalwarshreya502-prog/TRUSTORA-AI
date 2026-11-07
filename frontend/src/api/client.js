import axios from 'axios';

/**
 * Dynamically resolves the backend API base URL across:
 * 1. Production Render Static Hosting (auto-resolving public HTTPS URL)
 * 2. Render Blueprint internal hostport values (e.g. trustora-backend-6bj3:10000 -> https://trustora-backend-6bj3.onrender.com/api)
 * 3. Custom VITE_API_URL environment overrides
 * 4. Local development Vite proxy (/api)
 */
function getApiBaseUrl() {
  const envUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

  if (envUrl) {
    // If it's already a full https:// or http:// URL
    if (envUrl.startsWith('http://') || envUrl.startsWith('https://')) {
      return envUrl.endsWith('/api') ? envUrl : `${envUrl}/api`;
    }
    // If it's an onrender.com host (e.g. trustora-backend-6bj3.onrender.com or with :port)
    if (envUrl.includes('.onrender.com')) {
      const cleanHost = envUrl.replace(/:\d+$/, '');
      return `https://${cleanHost}${cleanHost.endsWith('/api') ? '' : '/api'}`;
    }
    // If Render Blueprint fromService provided internal host e.g. "trustora-backend-6bj3:10000"
    if (envUrl.includes('trustora-backend')) {
      const serviceName = envUrl.split(':')[0];
      return `https://${serviceName}.onrender.com/api`;
    }
  }

  // When loaded in a browser on any Render domain (*.onrender.com)
  if (typeof window !== 'undefined' && window.location && window.location.hostname.includes('onrender.com')) {
    return 'https://trustora-backend-6bj3.onrender.com/api';
  }

  // Local development fallback
  return '/api';
}

const baseURL = getApiBaseUrl();

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Resolves static media / upload URLs against the active backend server
 */
export const resolveMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  const backendBase = baseURL.replace(/\/api\/?$/, '');
  return `${backendBase}${cleanPath}`;
};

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
      delete config.headers['content-type'];
      if (config.headers.delete) {
        config.headers.delete('Content-Type');
        config.headers.delete('content-type');
      }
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

