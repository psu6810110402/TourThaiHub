import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // ✅ ส่ง cookies ไปด้วยทุก request
});

// ✅ Response Interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;
    const method = error.config?.method?.toUpperCase();

    // Log cleaner error on server to avoid Next.js serialization issues
    if (typeof window === 'undefined') {
      const message = error.response?.data?.message || error.message;
      console.error(`[API Error] ${method} ${url}: ${status} - ${message}`);
    }

    if (status === 401) {
      if (typeof window !== 'undefined') {
        // Suppress console error for endpoints expected to be called by unauthenticated users
        const silentEndpoints = ['/users/me', '/wishlist', '/bookings', '/reviews'];
        const shouldSilence = silentEndpoints.some(endpoint => url?.includes(endpoint));
        
        if (!shouldSilence) {
          console.error(`🔴 Unauthorized (401) at ${url}:`, error.response?.data);
        }
        const currentPath = window.location.pathname;
        
        // Prevent aggressive redirect for background tasks or specific endpoints
        const isAuthEndpoint = url?.includes('/users/me') || url?.includes('/auth/login');
        const isPolling = url?.includes('/bookings/') || url?.includes('/payments/');
        
        // Clear local auth state if we know for sure token is invalid
        if (!isPolling) {
          useAuthStore.setState({ user: null, isAuthenticated: false });
          // Only redirect if it was a core auth check failing, avoiding sudden UX drops
          if (isAuthEndpoint && currentPath !== '/login' && currentPath !== '/register') {
             // Let the app handle it instead of a hard reload, or dispatch an event
             window.dispatchEvent(new CustomEvent('auth:unauthorized'));
          }
        }
      }
    } else if (status) {
      console.error(`🔴 API Error (${status}) at ${url}:`, error.response?.data);
    } else {
      console.error(`🔴 Network/Unknown Error:`, error.message);
    }
    return Promise.reject(error);
  }
);

// ── Auth API ──
export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  forgotPassword: async (email: string) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },
  completeProfile: async (data: { firstName: string; lastName: string; phone?: string }, token?: string) => {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    const response = await api.post('/auth/complete-profile', data, config);
    return response.data;
  },
};

// ── Users API ──
export const usersApi = {
  getMe: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
  getAll: async () => {
    const response = await api.get('/users');
    return response.data;
  },
  updateRole: async (id: string, role: string) => {
    const response = await api.patch(`/users/${id}/role`, { role });
    return response.data;
  }
};

// ── Tours API ──
export const toursApi = {
  getTours: async (params?: Record<string, unknown>) => {
    const response = await api.get('/tours', { params });
    return response.data;
  },

  getTourById: async (id: string) => {
    const response = await api.get(`/tours/${id}`);
    return response.data;
  },

  getPopular: async (limit: number = 8) => {
    const response = await api.get('/tours/popular', { params: { limit } });
    return response.data;
  },
};

// ── Bookings API ──
export const bookingsApi = {
  createBooking: async (data: Record<string, unknown>) => {
    const response = await api.post('/bookings', data);
    return response.data;
  },

  getMyBookings: async () => {
    const response = await api.get('/bookings/my');
    return response.data;
  },

  cancelBooking: async (bookingId: string) => {
    const response = await api.post(`/bookings/${bookingId}/cancel`);
    return response.data;
  },
};

// ── Contact API ──
export const contactApi = {
  submitMessage: async (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) => {
    const response = await api.post('/contact', data);
    return response.data;
  },

  getAdminMessages: async (status?: string, subject?: string, startDate?: string, endDate?: string) => {
    const response = await api.get('/contact/admin', { params: { status, subject, startDate, endDate } });
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/contact/admin/${id}/status`, { status });
    return response.data;
  },
};

export default api;
