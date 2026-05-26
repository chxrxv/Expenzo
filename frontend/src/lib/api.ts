import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('expenzo_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('expenzo_token');
      localStorage.removeItem('expenzo_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ── Auth
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ── Expenses
export const expenseAPI = {
  getAll: (params?: Record<string, unknown>) => api.get('/expenses', { params }),
  getSummary: (params?: Record<string, unknown>) => api.get('/expenses/summary', { params }),
  create: (data: Record<string, unknown>) => api.post('/expenses', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/expenses/${id}`, data),
  delete: (id: string) => api.delete(`/expenses/${id}`),
};

// ── Incomes
export const incomeAPI = {
  getAll: (params?: Record<string, unknown>) => api.get('/incomes', { params }),
  create: (data: Record<string, unknown>) => api.post('/incomes', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/incomes/${id}`, data),
  delete: (id: string) => api.delete(`/incomes/${id}`),
};

// ── Tasks
export const taskAPI = {
  getAll: (params?: Record<string, unknown>) => api.get('/tasks', { params }),
  create: (data: Record<string, unknown>) => api.post('/tasks', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

// ── Analytics
export const analyticsAPI = {
  getOverview: () => api.get('/analytics/overview'),
  getMonthly: (year?: number) => api.get('/analytics/monthly', { params: { year } }),
  getCategories: (months?: number) => api.get('/analytics/categories', { params: { months } }),
  getRecentTransactions: (limit?: number) =>
    api.get('/analytics/recent-transactions', { params: { limit } }),
};

// ── Profile
export const profileAPI = {
  get: () => api.get('/profile'),
  update: (data: Record<string, unknown>) => api.put('/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/profile/change-password', data),
};
