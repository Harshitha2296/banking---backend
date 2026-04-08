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

// ============== Dashboard & Statistics ==============

/**
 * Get comprehensive dashboard statistics
 */
export const getDashboardStats = async () => {
  const response = await api.get('/api/admin/dashboard');
  return response.data;
};

/**
 * Get detailed user statistics
 */
export const getUserStatistics = async () => {
  const response = await api.get('/api/admin/dashboard/user-stats');
  return response.data;
};

/**
 * Get detailed loan statistics
 */
export const getLoanStatistics = async () => {
  const response = await api.get('/api/admin/dashboard/loan-stats');
  return response.data;
};

/**
 * Get detailed transaction statistics
 */
export const getTransactionStatistics = async () => {
  const response = await api.get('/api/admin/dashboard/transaction-stats');
  return response.data;
};

// ============== User Management ==============

/**
 * Get all users with optional filters
 * @param {Object} params - Query parameters
 * @param {number} params.skip - Number of users to skip (pagination)
 * @param {number} params.limit - Maximum number of users to return
 * @param {string} params.role - Filter by role (admin/customer)
 * @param {boolean} params.isActive - Filter by active status
 */
export const getAllUsers = async (params = {}) => {
  const response = await api.get('/api/admin/users', { params });
  return response.data;
};

/**
 * Get user by ID
 * @param {string} userId - User ID
 */
export const getUserById = async (userId) => {
  const response = await api.get(`/api/admin/users/${userId}`);
  return response.data;
};

/**
 * Update user information
 * @param {string} userId - User ID
 * @param {Object} data - User data to update
 */
export const updateUser = async (userId, data) => {
  const response = await api.patch(`/api/admin/users/${userId}`, data);
  return response.data;
};

/**
 * Update user active/inactive status
 * @param {string} userId - User ID
 * @param {boolean} isActive - New active status
 */
export const updateUserStatus = async (userId, isActive) => {
  const response = await api.patch(`/api/admin/users/${userId}/status`, { is_active: isActive });
  return response.data;
};

/**
 * Toggle user active/inactive status
 * @param {string} userId - User ID
 */
export const toggleUserStatus = async (userId) => {
  const response = await api.patch(`/api/admin/users/${userId}/toggle-status`);
  return response.data;
};

/**
 * Update user KYC status
 * @param {string} userId - User ID
 * @param {Object} data - KYC update data
 */
export const updateUserKYC = async (userId, data) => {
  const response = await api.patch(`/api/admin/users/${userId}/kyc`, data);
  return response.data;
};

/**
 * Update user role
 * @param {string} userId - User ID
 * @param {string} role - New role (admin/customer)
 */
export const updateUserRole = async (userId, role) => {
  const response = await api.patch(`/api/admin/users/${userId}/role`, { role });
  return response.data;
};

/**
 * Create a new admin user
 * @param {Object} data - Admin user data
 */
export const createAdmin = async (data) => {
  const response = await api.post('/api/admin/users/create-admin', data);
  return response.data;
};

// ============== Loan Management ==============

/**
 * Get all loans with optional filters
 * @param {Object} params - Query parameters
 * @param {number} params.skip - Number of loans to skip (pagination)
 * @param {number} params.limit - Maximum number of loans to return
 * @param {string} params.status - Filter by loan status
 */
export const getAllLoans = async (params = {}) => {
  const response = await api.get('/api/admin/loans', { params });
  return response.data;
};

/**
 * Get all pending loan applications
 */
export const getPendingLoans = async () => {
  const response = await api.get('/api/admin/loans/pending');
  return response.data;
};

/**
 * Get loan by ID
 * @param {string} loanId - Loan ID
 */
export const getLoanById = async (loanId) => {
  const response = await api.get(`/api/admin/loans/${loanId}`);
  return response.data;
};

/**
 * Get all loans for a specific user
 * @param {string} userId - User ID
 */
export const getUserLoans = async (userId) => {
  const response = await api.get(`/api/admin/loans/user/${userId}`);
  return response.data;
};

/**
 * Approve a loan application
 * @param {string} loanId - Loan ID
 * @param {Object} data - Approval data
 */
export const approveLoan = async (loanId, data) => {
  const response = await api.patch(`/api/admin/loans/${loanId}/approve`, data);
  return response.data;
};

/**
 * Reject a loan application
 * @param {string} loanId - Loan ID
 * @param {string} remarks - Rejection remarks
 */
export const rejectLoan = async (loanId, remarks = null) => {
  const response = await api.patch(`/api/admin/loans/${loanId}/reject`, null, {
    params: { admin_remarks: remarks }
  });
  return response.data;
};

/**
 * Update loan status
 * @param {string} loanId - Loan ID
 * @param {string} status - New status
 * @param {string} remarks - Admin remarks
 */
export const updateLoanStatus = async (loanId, status, remarks = null) => {
  const response = await api.patch(`/api/admin/loans/${loanId}/status`, null, {
    params: { status, admin_remarks: remarks }
  });
  return response.data;
};

/**
 * Update loan details
 * @param {string} loanId - Loan ID
 * @param {Object} data - Loan data to update
 */
export const updateLoan = async (loanId, data) => {
  const response = await api.patch(`/api/admin/loans/${loanId}`, data);
  return response.data;
};

/**
 * Delete a loan application
 * @param {string} loanId - Loan ID
 */
export const deleteLoan = async (loanId) => {
  const response = await api.delete(`/api/admin/loans/${loanId}`);
  return response.data;
};

// ============== Transaction Monitoring ==============

/**
 * Get all transactions with optional filters
 * @param {Object} params - Query parameters
 * @param {number} params.skip - Number of transactions to skip
 * @param {number} params.limit - Maximum number of transactions to return
 * @param {string} params.userId - Filter by user ID
 */
export const getAllTransactions = async (params = {}) => {
  const response = await api.get('/api/admin/transactions', { params });
  return response.data;
};

/**
 * Get transaction by ID
 * @param {string} transactionId - Transaction ID
 */
export const getTransactionById = async (transactionId) => {
  const response = await api.get(`/api/admin/transactions/${transactionId}`);
  return response.data;
};

/**
 * Get transactions within a date range
 * @param {string} startDate - Start date (ISO format)
 * @param {string} endDate - End date (ISO format)
 */
export const getTransactionsByDateRange = async (startDate, endDate) => {
  const response = await api.get('/api/admin/transactions/date-range', {
    params: {
      start_date: startDate,
      end_date: endDate
    }
  });
  return response.data;
};

// ============== Account Management ==============

/**
 * Get all accounts with optional filters
 * @param {Object} params - Query parameters
 * @param {number} params.skip - Number of accounts to skip
 * @param {number} params.limit - Maximum number of accounts to return
 * @param {string} params.userId - Filter by user ID
 */
export const getAllAccounts = async (params = {}) => {
  const response = await api.get('/api/admin/accounts', { params });
  return response.data;
};

/**
 * Get account by ID
 * @param {string} accountId - Account ID
 */
export const getAccountById = async (accountId) => {
  const response = await api.get(`/api/admin/accounts/${accountId}`);
  return response.data;
};

// ============== Reports ==============

/**
 * Get daily summary report
 * @param {string} date - Date (ISO format, optional)
 */
export const getDailySummary = async (date = null) => {
  const response = await api.get('/api/admin/reports/daily-summary', {
    params: date ? { date } : {}
  });
  return response.data;
};

/**
 * Get user activity report
 * @param {string} userId - User ID
 */
export const getUserActivityReport = async (userId) => {
  const response = await api.get(`/api/admin/reports/user-activity/${userId}`);
  return response.data;
};