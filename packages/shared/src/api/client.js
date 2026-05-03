import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getBaseURL = () => {
  // Allow runtime config override (injected by the app shell)
  if (typeof global !== 'undefined' && global.__HOMEIOT_API_BASE_URL__) {
    return global.__HOMEIOT_API_BASE_URL__;
  }
  return process.env.API_BASE_URL || 'http://localhost:8080';
};

const apiClient = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// JWT interceptor
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('homeiot_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (_) {
    // AsyncStorage unavailable (SSR context)
  }
  return config;
});

// Response interceptor for token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await AsyncStorage.removeItem('homeiot_token');
      } catch (_) {}
    }
    return Promise.reject(error);
  },
);

export default apiClient;
