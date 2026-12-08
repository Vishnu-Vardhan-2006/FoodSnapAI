const API_BASE = '/api';

/**
 * Universal API fetch client with automatic JWT token attachment
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('foodsnap_token');
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Do not set Content-Type if sending FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      // Clear token if expired or unauthorized
      localStorage.removeItem('foodsnap_token');
      localStorage.removeItem('foodsnap_user');
      if (
        window.location.pathname !== '/login' &&
        window.location.pathname !== '/register' &&
        window.location.pathname !== '/'
      ) {
        window.location.href = '/login';
      }
    }
    const error = new Error(data.message || 'An error occurred during request');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authAPI = {
  register: (body) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  googleAuth: (body) => apiRequest('/auth/google', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => apiRequest('/auth/me'),
  forgotPassword: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token, password) => apiRequest(`/auth/reset-password/${token}`, { method: 'POST', body: JSON.stringify({ password }) }),
};

export const profileAPI = {
  getProfile: () => apiRequest('/profile'),
  updateProfile: (body) => apiRequest('/profile', { method: 'PUT', body: JSON.stringify(body) }),
};

export const foodAPI = {
  analyze: (formData) => apiRequest('/food/analyze', { method: 'POST', body: formData }),
  search: (q) => apiRequest(`/food/search?q=${encodeURIComponent(q || '')}`),
};

export const mealAPI = {
  addMeal: (body) => apiRequest('/meals', { method: 'POST', body: JSON.stringify(body) }),
  updateMeal: (id, body) => apiRequest(`/meals/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  getMeals: (date) => apiRequest(`/meals?date=${date || ''}`),
  deleteMeal: (id) => apiRequest(`/meals/${id}`, { method: 'DELETE' }),
};

export const dailyAPI = {
  getDailySummary: (date) => apiRequest(`/daily?date=${date || ''}`),
  logWater: (amountMl, date) => apiRequest('/daily/water', { method: 'POST', body: JSON.stringify({ amountMl, date }) }),
};

export const stepAPI = {
  getSteps: (date) => apiRequest(`/steps?date=${date || ''}`),
  logSteps: (steps, date, mode = 'set') => apiRequest('/steps', { method: 'POST', body: JSON.stringify({ steps, date, mode }) }),
  getWeeklySteps: () => apiRequest('/steps/weekly'),
};

export const historyAPI = {
  getHistory: (timeframe = 'weekly') => apiRequest(`/history?timeframe=${timeframe}`),
};

export const progressAPI = {
  getTrends: () => apiRequest('/progress'),
  logWeight: (weightKg, date, notes) => apiRequest('/progress/weight', { method: 'POST', body: JSON.stringify({ weightKg, date, notes }) }),
};
