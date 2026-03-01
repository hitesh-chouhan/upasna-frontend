// src/component/api/axiosinstance.js
import axios from 'axios';

// Create axios instance
const axiosInstance = axios.create({
  baseURL: "https://upasna.onrender.com/api",
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('adminToken') || sessionStorage.getItem('token') || sessionStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('🚀 Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

let isRefreshing = false;
let refreshSubscribers = [];

function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

function onRefreshed(newToken) {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
}

// Modified function - Public URLs ke liye redirect nahi karega
function handleUnauthorized(originalRequest) {
  // Public URLs ki list - yahan sab public routes add karein
  const publicUrls = [
    '/products',
    '/product',
    '/ghee',
    '/oil',
    '/masala',
    '/traditional-process',
    '/labreport',
    '/photospage',
    '/about',
    '/contact',
    '/auth/login',
    '/auth/register',
    '/GheeCategory',
    '/OilCategory',
    '/MasalaCategory',
    '/notifications',
    '/wishlist'
  ];
  
  // Check if current URL is public
  const isPublicUrl = publicUrls.some(url => originalRequest.url?.includes(url));
  
  if (isPublicUrl) {
    // Public route - sirf token clear karo, redirect mat karo
    console.log('⚠️ Public route 401 - Clearing tokens but not redirecting');
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('adminToken');
    delete axiosInstance.defaults.headers.common['Authorization'];
    return;
  }
  
  // Protected route - redirect to login
  console.log('🔄 Protected route 401 - Redirecting to login');
  localStorage.clear();
  delete axiosInstance.defaults.headers.common['Authorization'];
  window.location.href = '/login';
}

// Response interceptor: on 401 try refresh then retry
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ Response:', response.status);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401) {
      console.error('❌ Error:', error.message);
      return Promise.reject(error);
    }

    // Agar refresh token URL hai ya retry ho chuka hai
    if (originalRequest._skipRefresh || originalRequest._retry || originalRequest.url?.includes('/auth/refresh')) {
      handleUnauthorized(originalRequest);
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      handleUnauthorized(originalRequest);
      return Promise.reject(error);
    }

    if (!isRefreshing) {
      isRefreshing = true;
      originalRequest._skipRefresh = true;

      return axiosInstance
        .post('/auth/refresh', { refreshToken })
        .then((res) => {
          const { accessToken: newAccessToken, refreshToken: newRefreshToken, user } = res.data || {};
          if (newAccessToken) {
            localStorage.setItem('token', newAccessToken);
            axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
            if (newRefreshToken) localStorage.setItem('refreshToken', newRefreshToken);
            if (user) localStorage.setItem('user', JSON.stringify(user));
            originalRequest._retry = true;
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            onRefreshed(newAccessToken);
            return axiosInstance(originalRequest);
          }
          return Promise.reject(error);
        })
        .catch((err) => {
          console.error('❌ Refresh failed:', err?.response?.data?.message || err.message);
          handleUnauthorized(originalRequest);
          return Promise.reject(err || error);
        })
        .finally(() => {
          isRefreshing = false;
        });
    }

    return new Promise((resolve) => {
      subscribeTokenRefresh((newToken) => {
        originalRequest._retry = true;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        resolve(axiosInstance(originalRequest));
      });
    });
  }
);

// Auth helper functions
export const setToken = (token) => {
  localStorage.setItem('token', token);
  axiosInstance.defaults.headers.common['Authorization'] = token ? `Bearer ${token}` : undefined;
};

export const setRefreshToken = (refreshToken) => {
  if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
};

export const setTokens = (accessToken, refreshToken) => {
  setToken(accessToken);
  if (refreshToken) setRefreshToken(refreshToken);
};

export const getToken = () => {
  return localStorage.getItem('token');
};

export const getRefreshToken = () => {
  return localStorage.getItem('refreshToken');
};

export const setUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('token') || !!localStorage.getItem('adminToken');
};

export const logout = () => {
  localStorage.clear();
  delete axiosInstance.defaults.headers.common['Authorization'];
  window.location.href = '/'; // Home page par bhejo, login par nahi
};

export default axiosInstance;