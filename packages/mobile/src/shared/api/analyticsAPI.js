import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, { generateRequestId, handleUnauthorized } from './client';
import { API_BASE_URL } from '../../app/config/api';

const DEFAULT_ANALYTICS_ENDPOINT = `${API_BASE_URL}/v1/analytics/events`;

const shouldUseDefaultClient = (endpoint) =>
  !endpoint || endpoint === DEFAULT_ANALYTICS_ENDPOINT;

export const analyticsAPI = {
  trackEvent: async (payload, endpoint = '') => {
    if (shouldUseDefaultClient(endpoint)) {
      return apiClient.post('/v1/analytics/events', payload);
    }

    let token = null;
    try {
      token = await AsyncStorage.getItem('auth_token');
    } catch {
      token = null;
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': generateRequestId(),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 401) {
      handleUnauthorized().catch(() => {});
      throw Object.assign(new Error('登录已过期，请重新登录'), { status: 401 });
    }

    if (!response.ok) {
      let message = 'analytics request failed';
      try {
        const body = await response.json();
        message = body?.message || message;
      } catch {
        // ignore JSON parse errors
      }
      throw new Error(message);
    }

    try {
      return await response.json();
    } catch {
      return null;
    }
  },
};

export default analyticsAPI;
