import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const ASSET_URL = (import.meta.env.VITE_ASSET_URL || 'http://localhost:5000').replace(/\/+$/, '');

export const TOKEN_STORAGE_KEY = 'token';
export const USER_STORAGE_KEY = 'user';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    } else if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isLoginRequest = requestUrl.includes('/auth/login');

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  },
);

const cleanParams = (params = {}) => {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

const toEmployeeFormData = (payload) => {
  if (payload instanceof FormData) {
    return payload;
  }

  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value);
    }
  });
  return formData;
};

export const resolveAssetUrl = (assetPath) => {
  if (!assetPath) {
    return null;
  }
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }
  const normalizedPath = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${ASSET_URL}${normalizedPath}`;
};

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((err) => err.message).join(' • ');
  }
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message;
  }
  return fallback;
};

export const authService = {
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return response.data.data;
  },
};

export const employeeService = {
  async getAll(params = {}) {
    const response = await api.get('/employees', { params: cleanParams(params) });
    return {
      data: response.data.data || [],
      meta: response.data.meta || { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
  },

  async getById(id) {
    const response = await api.get(`/employees/${id}`);
    return response.data.data;
  },

  async create(payload) {
    const formData = toEmployeeFormData(payload);
    const response = await api.post('/employees', formData);
    return response.data.data;
  },

  async update(id, payload) {
    const formData = toEmployeeFormData(payload);
    const response = await api.put(`/employees/${id}`, formData);
    return response.data.data;
  },

  async remove(id) {
    const response = await api.delete(`/employees/${id}`);
    return response.data;
  },
};

export const attendanceService = {
  async getAll(params = {}) {
    const response = await api.get('/attendance', { params: cleanParams(params) });
    return {
      data: response.data.data || [],
      meta: response.data.meta || { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
  },

  async getById(id) {
    const response = await api.get(`/attendance/${id}`);
    return response.data.data;
  },

  async checkIn(payload) {
    const response = await api.post('/attendance', payload);
    return response.data.data;
  },

  async update(id, payload) {
    const response = await api.put(`/attendance/${id}`, payload);
    return response.data.data;
  },

  async remove(id) {
    const response = await api.delete(`/attendance/${id}`);
    return response.data;
  },
};

export const reportService = {
  async getMonthlyAttendance(params) {
    const response = await api.get('/reports/attendance', { params: cleanParams(params) });
    return response.data.data || [];
  },
};

export default api;
