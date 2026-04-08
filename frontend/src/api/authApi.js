import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Register a new user
 * @param {{
 *   full_name: string,
 *   email: string,
 *   phone: string,
 *   password: string
 * }} data
 */
export const register = async (data) => {
  const response = await api.post('/api/auth/register', data);
  return response.data;
};

/**
 * Login user
 * @param {{
 *   email: string,
 *   password: string
 * }} data
 */
export const login = async (data) => {
  const response = await api.post('/api/auth/login', data);
  return response.data;
};

/**
 * Get current user profile
 * @param {string} token - JWT token
 */
export const getCurrentUser = async (token) => {
  const response = await api.get('/api/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

/**
 * Refresh access token
 * @param {string} refreshToken - Refresh token
 */
export const refreshToken = async (refreshToken) => {
  const response = await api.post('/api/auth/refresh', { refresh_token: refreshToken });
  return response.data;
};

/**
 * Logout user (optional - can be client-side only)
 */
export const logout = async () => {
  // Client-side logout - just clear localStorage
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('role');
  localStorage.removeItem('user');
  return { success: true };
};