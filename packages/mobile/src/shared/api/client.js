import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../app/config/api';

let unauthorizedHandler = null;
let unauthorizedPromise = null;

const AUTH_STORAGE_KEYS = ['auth_token', 'user'];

const getHeader = (headers, key) => {
  if (!headers) {
    return null;
  }

  if (typeof headers.get === 'function') {
    return headers.get(key) || headers.get(key.toLowerCase());
  }

  return headers[key] || headers[key.toLowerCase()] || null;
};

const setHeader = (headers, key, value) => {
  if (!headers) {
    return;
  }

  if (typeof headers.set === 'function') {
    headers.set(key, value);
    return;
  }

  headers[key] = value;
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const generateRequestId = () => `rn-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export const clearStoredAuth = async () => {
  if (typeof AsyncStorage.multiRemove === 'function') {
    await AsyncStorage.multiRemove(AUTH_STORAGE_KEYS);
    return;
  }

  await Promise.all(AUTH_STORAGE_KEYS.map((key) => AsyncStorage.removeItem(key)));
};

export const registerUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
};

export const handleUnauthorized = async () => {
  if (unauthorizedPromise) {
    return unauthorizedPromise;
  }

  unauthorizedPromise = (async () => {
    await clearStoredAuth();
    if (typeof unauthorizedHandler === 'function') {
      await unauthorizedHandler();
    }
  })();

  try {
    await unauthorizedPromise;
  } finally {
    unauthorizedPromise = null;
  }
};

apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const headers = config.headers || {};
      if (!getHeader(headers, 'X-Request-ID')) {
        setHeader(headers, 'X-Request-ID', generateRequestId());
      }
      if (token) {
        setHeader(headers, 'Authorization', `Bearer ${token}`);
      }
      config.headers = headers;
    } catch (error) {
      console.error('Error preparing request:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await handleUnauthorized();
    }
    return Promise.reject(error);
  }
);

export default apiClient;
