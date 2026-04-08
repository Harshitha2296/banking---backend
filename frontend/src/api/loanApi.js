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

// Loan Types
export const LoanType = {
  PERSONAL: 'personal',
  HOME: 'home',
  CAR: 'car',
  EDUCATION: 'education',
  BUSINESS: 'business',
};

// Loan Statuses
export const LoanStatus = {
  APPLIED: 'applied',
  UNDER_REVIEW: 'under_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  DISBURSED: 'disbursed',
  CLOSED: 'closed',
};

/**
 * Apply for a new loan
 * @param {{
 *   loan_type: string,
 *   amount_requested: number,
 *   tenure_months: number,
 *   purpose: string,
 *   monthly_income: number,
 *   employment_type: string
 * }} data
 */
export const applyForLoan = async (data) => {
  const response = await api.post('/api/loans/apply', data);
  return response.data;
};

/**
 * Get all loans for the logged-in user
 */
export const getMyLoans = async () => {
  const response = await api.get('/api/loans/my-loans');
  return response.data;
};

/**
 * Get a single loan by ID
 * @param {string} loanId
 */
export const getLoanById = async (loanId) => {
  const response = await api.get(`/api/loans/${loanId}`);
  return response.data;
};

/**
 * Update loan status (admin use: approve / reject / close)
 * @param {string} loanId
 * @param {{
 *   status: string,
 *   remarks?: string,
 *   interest_rate?: number
 * }} data
 */
export const updateLoanStatus = async (loanId, data) => {
  const response = await api.patch(`/api/loans/${loanId}/review`, null, {
    params: data
  });
  return response.data;
};