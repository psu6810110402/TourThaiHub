import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const fetchTours = async (category?: string) => {
  const params = category ? { category } : {};
  const response = await api.get('/api/tours', { params }); 
  return response.data;
};

export const loginApi = async (credentials: Record<string, unknown>) => {
  const response = await api.post('/auth/login', credentials);
  return response.data; 
};

export const registerApi = async (userData: Record<string, unknown>) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export default api;
