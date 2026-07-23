import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Attach token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If token expires, clear storage and reload
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload();
    }
    return Promise.reject(err);
  }
);

// Auth
export const registerUser    = (data) => API.post('/auth/register', data);
export const loginUser       = (data) => API.post('/auth/login', data);
export const getMe           = ()     => API.get('/auth/me');
export const forgotPassword  = (data) => API.post('/auth/forgot-password', data);
export const resetPassword   = (data) => API.post('/auth/reset-password', data);

// Expenses
export const getExpenses   = (params) => API.get('/expenses', { params });
export const createExpense = (data)   => API.post('/expenses', data);
export const updateExpense = (id, data) => API.put(`/expenses/${id}`, data);
export const deleteExpense = (id)     => API.delete(`/expenses/${id}`);
export const getSummary    = ()       => API.get('/expenses/summary');

// Reports
export const generateReport  = () => API.post('/reports/generate');
export const getLatestReport = () => API.get('/reports/latest');
