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

// Transaction Types
export const TransactionType = {
  DEBIT: 'debit',
  CREDIT: 'credit',
  TRANSFER: 'transfer',
};

// Transaction Statuses
export const TransactionStatus = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

/**
 * Get all transactions for the logged-in user
 * @param {Object} params - Query parameters
 */
export const getTransactions = async (params = {}) => {
  const response = await api.get('/api/transactions', { params });
  return response.data;
};

/**
 * Get a single transaction by ID
 * @param {string} transactionId
 */
export const getTransactionById = async (transactionId) => {
  const response = await api.get(`/api/transactions/${transactionId}`);
  return response.data;
};

/**
 * Get transactions by account ID
 * @param {string} accountId
 * @param {Object} params - Query parameters
 */
export const getTransactionsByAccount = async (accountId, params = {}) => {
  const response = await api.get(`/api/accounts/${accountId}/transactions`, { params });
  return response.data;
};

/**
 * Get transactions by date range
 * @param {string} startDate - Start date (ISO format)
 * @param {string} endDate - End date (ISO format)
 */
export const getTransactionsByDateRange = async (startDate, endDate) => {
  const response = await api.get('/api/transactions/date-range', {
    params: { start_date: startDate, end_date: endDate }
  });
  return response.data;
};