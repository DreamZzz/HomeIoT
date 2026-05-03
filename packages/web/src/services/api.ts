/**
 * Web-compatible API client (localStorage instead of AsyncStorage).
 */
import axios from 'axios';

const BASE_URL = typeof window !== 'undefined' ? '' : 'http://localhost:8080';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// JWT interceptor - use localStorage (web compatible)
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('homeiot_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('homeiot_token');
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default api;

// Auth API
export async function demoLogin() {
  const res = await api.post('/api/v1/auth/demo-login', {});
  return res.data;
}

export async function captcha() {
  const res = await api.get('/api/v1/auth/captcha');
  return res.data;
}

// Device API
export async function fetchDevices(params?: Record<string, any>) {
  const res = await api.get('/api/v1/devices', { params });
  return res.data;
}

export async function fetchCategories() {
  const res = await api.get('/api/v1/devices/categories');
  return res.data;
}

export async function registerDevice(data: any) {
  const res = await api.post('/api/v1/devices', data);
  return res.data;
}

export async function sendDeviceCommand(id: number, command: any) {
  const res = await api.post(`/api/v1/devices/${id}/command`, command);
  return res.data;
}

export async function deleteDevice(id: number) {
  return api.delete(`/api/v1/devices/${id}`);
}

// Home API
export async function fetchHomes() {
  const res = await api.get('/api/v1/homes');
  return res.data;
}

export async function createHome(data: any) {
  const res = await api.post('/api/v1/homes', data);
  return res.data;
}

export async function fetchRooms(homeId: number) {
  const res = await api.get(`/api/v1/homes/${homeId}/rooms`);
  return res.data;
}
