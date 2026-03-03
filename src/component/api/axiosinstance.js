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

// Store token expiry info
let tokenExpiryTimer = null;

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('adminToken') || 
                 sessionStorage.getItem('token') || sessionStorage.getItem('adminToken');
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

// Check if token is expired or about to expire
function isTokenExpiringSoon(token) {
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiryTime = payload.exp * 1000; // Convert to milliseconds
    const currentTime = Date.now();
    const timeUntilExpiry = expiryTime - currentTime;
    
    // Return true if token expires in less than 5 minutes
    return timeUntilExpiry < 5 * 60 * 1000;
  } catch (error) {
    console.error('Error checking token expiry:', error);
    return true;
  }
}

// Get token expiry time
function getTokenExpiryTime(token) {
  if (!token) return null;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000;
  } catch (error) {
    return null;
  }
}

// Setup auto refresh timer
function setupTokenRefreshTimer() {
  if (tokenExpiryTimer) {
    clearTimeout(tokenExpiryTimer);
  }
  
  const token = localStorage.getItem('token');
  if (!token) return;
  
  const expiryTime = getTokenExpiryTime(token);
  if (!expiryTime) return;
  
  const currentTime = Date.now();
  const timeUntilExpiry = expiryTime - currentTime;
  
  // Refresh token 5 minutes before expiry
  const refreshTime = Math.max(0, timeUntilExpiry - 5 * 60 * 1000);
  
  if (refreshTime > 0) {
    tokenExpiryTimer = setTimeout(async () => {
      console.log('🔄 Auto-refreshing token before expiry');
      await refreshTokenFunction(); // ✅ Fixed: renamed function call
    }, refreshTime);
  }
}

// Refresh token function - ✅ RENAMED to avoid conflict
async function refreshTokenFunction() {
  const refreshTokenStr = localStorage.getItem('refreshToken'); // ✅ Renamed variable
  if (!refreshTokenStr) {
    return null;
  }

  try {
    const response = await axios.post(
      'https://upasna.onrender.com/api/auth/refresh',
      { refreshToken: refreshTokenStr } // Use the variable
    );
    
    const { accessToken: newAccessToken, refreshToken: newRefreshToken, expiresIn } = response.data;
    
    if (newAccessToken) {
      localStorage.setItem('token', newAccessToken);
      if (newRefreshToken) {
        localStorage.setItem('refreshToken', newRefreshToken);
      }
      
      // Store token expiry info
      if (expiresIn) {
        const expiryTime = Date.now() + expiresIn;
        localStorage.setItem('tokenExpiry', expiryTime.toString());
      }
      
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
      
      // Setup new timer for the new token
      setupTokenRefreshTimer();
      
      return newAccessToken;
    }
    return null;
  } catch (error) {
    console.error('Refresh token failed:', error);
    return null;
  }
}

// Handle unauthorized responses
function handleUnauthorized(originalRequest) {
  // Public URLs ki list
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
  
  const isPublicUrl = publicUrls.some(url => originalRequest.url?.includes(url));
  
  if (isPublicUrl) {
    console.log('⚠️ Public route 401 - Clearing tokens but not redirecting');
    clearAuthData();
    return;
  }
  
  console.log('🔄 Protected route 401 - Redirecting to login');
  clearAuthData();
  window.location.href = '/login';
}

// Clear all auth data
function clearAuthData() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  localStorage.removeItem('adminToken');
  localStorage.removeItem('tokenExpiry');
  delete axiosInstance.defaults.headers.common['Authorization'];
  
  if (tokenExpiryTimer) {
    clearTimeout(tokenExpiryTimer);
    tokenExpiryTimer = null;
  }
}

// Check token expiry on app start
function checkTokenOnStart() {
  const token = localStorage.getItem('token');
  const refreshTokenStr = localStorage.getItem('refreshToken'); // ✅ Renamed variable
  const expiryTime = localStorage.getItem('tokenExpiry');
  
  if (!token || !refreshTokenStr) {
    return;
  }
  
  // Check if token is expired
  if (expiryTime && Date.now() > parseInt(expiryTime)) {
    console.log('Token expired on app start, attempting refresh');
    refreshTokenFunction(); // ✅ Fixed: using renamed function
  } else if (isTokenExpiringSoon(token)) {
    console.log('Token expiring soon on app start, refreshing');
    refreshTokenFunction(); // ✅ Fixed: using renamed function
  } else {
    setupTokenRefreshTimer();
  }
}

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ Response:', response.status);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // If no response or network error
    if (!error.response) {
      console.error('❌ Network Error:', error.message);
      return Promise.reject(error);
    }

    if (error.response.status !== 401) {
      console.error('❌ Error:', error.message);
      return Promise.reject(error);
    }

    // Skip refresh for certain cases
    if (originalRequest._skipRefresh || originalRequest._retry || originalRequest.url?.includes('/auth/refresh')) {
      handleUnauthorized(originalRequest);
      return Promise.reject(error);
    }

    const refreshTokenStr = localStorage.getItem('refreshToken'); // ✅ Renamed variable
    if (!refreshTokenStr) {
      handleUnauthorized(originalRequest);
      return Promise.reject(error);
    }

    if (!isRefreshing) {
      isRefreshing = true;
      originalRequest._skipRefresh = true;

      try {
        const response = await axios.post(
          process.env.NODE_ENV === 'development' ? 'http://localhost:3000/api/auth/refresh' : 'https://upasna.onrender.com/api/auth/refresh',
          { refreshToken: refreshTokenStr }
        );
        
        const { accessToken: newAccessToken, refreshToken: newRefreshToken, expiresIn } = response.data || {};
        
        if (newAccessToken) {
          localStorage.setItem('token', newAccessToken);
          if (newRefreshToken) {
            localStorage.setItem('refreshToken', newRefreshToken);
          }
          
          // Store expiry time if provided
          if (expiresIn) {
            const expiryTime = Date.now() + expiresIn;
            localStorage.setItem('tokenExpiry', expiryTime.toString());
          }
          
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          originalRequest._retry = true;
          
          onRefreshed(newAccessToken);
          setupTokenRefreshTimer(); // Setup new timer
          
          return axiosInstance(originalRequest);
        }
        
        throw new Error('No access token received');
        
      } catch (refreshError) {
        console.error('❌ Refresh failed:', refreshError?.response?.data?.message || refreshError.message);
        handleUnauthorized(originalRequest);
        return Promise.reject(refreshError || error);
      } finally {
        isRefreshing = false;
      }
    }

    // Queue requests while refreshing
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
  setupTokenRefreshTimer(); // Setup auto-refresh timer
};

export const setRefreshToken = (refreshToken) => {
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  }
};

export const setTokens = (accessToken, refreshToken, expiresIn) => {
  setToken(accessToken);
  if (refreshToken) setRefreshToken(refreshToken);
  if (expiresIn) {
    const expiryTime = Date.now() + expiresIn;
    localStorage.setItem('tokenExpiry', expiryTime.toString());
  }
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
  const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
  if (!token) return false;
  
  // Check if token is expired
  const expiryTime = localStorage.getItem('tokenExpiry');
  if (expiryTime && Date.now() > parseInt(expiryTime)) {
    return false;
  }
  
  return true;
};

export const logout = () => {
  // Call logout API if needed
  const refreshTokenStr = localStorage.getItem('refreshToken');
  if (refreshTokenStr) {
    axios.post(
      process.env.NODE_ENV === 'development' ? 'http://localhost:3000/api/auth/logout' : 'https://upasna.onrender.com/api/auth/logout', 
      { refreshToken: refreshTokenStr }
    ).catch(console.error);
  }
  
  clearAuthData();
  window.location.href = '/'; // Home page
};

// Initialize token check on import
checkTokenOnStart();

export default axiosInstance;