import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance with auth interceptor
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Account Types & Statuses
export const AccountType = {
  SAVINGS: 'savings',
  CURRENT: 'current',
  FIXED_DEPOSIT: 'fixed_deposit',
};

export const AccountStatus = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  BLOCKED: 'blocked',
};

/**
 * Create a new bank account
 * @param {{ account_type: string, initial_deposit: number }} data
 */
export const createAccount = async (data = {}) => {
  const payload = {
    account_type: data.account_type ?? AccountType.SAVINGS,
    initial_deposit: data.initial_deposit ?? 0.0,
  };

  const response = await api.post('/api/accounts', payload);
  return response.data;
};

/**
 * Get all accounts for the logged-in user
 */
export const getAccounts = async () => {
  const response = await api.get('/api/accounts/');
  return response.data;
};

/**
 * Get a single account by ID
 * @param {string} accountId
 */
export const getAccountById = async (accountId) => {
  const response = await api.get(`/api/accounts/${accountId}`);
  return response.data;
};

/**
 * Get transactions for an account
 * @param {string} accountId
 * @param {number} skip
 * @param {number} limit
 */
export const getAccountTransactions = async (accountId, skip = 0, limit = 20) => {
  const response = await api.get(`/api/accounts/${accountId}/transactions`, {
    params: { skip, limit }
  });
  return response.data;
};

/**
 * Get account statement
 * @param {string} accountId
 */
export const getAccountStatement = async (accountId) => {
  const response = await api.get(`/api/accounts/${accountId}/statement`);
  return response.data;
};

/**
 * Update account status
 * @param {string} accountId
 * @param {{ status: string }} data
 */
export const updateAccount = async (accountId, data) => {
  const payload = {
    status: data.status ?? null,
  };

  const response = await api.patch(`/api/accounts/${accountId}`, payload);
  return response.data;
};

/**
 * Delete / close an account by ID
 * @param {string} accountId
 */
export const deleteAccount = async (accountId) => {
  const response = await api.delete(`/api/accounts/${accountId}`);
  return response.data;
};