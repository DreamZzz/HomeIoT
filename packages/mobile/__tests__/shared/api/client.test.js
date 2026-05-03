import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, {
  registerUnauthorizedHandler,
} from '../../../src/shared/api/client';

const getHeader = (headers, key) => {
  if (!headers) {
    return null;
  }

  if (typeof headers.get === 'function') {
    return headers.get(key) || headers.get(key.toLowerCase());
  }

  return headers[key] || headers[key.toLowerCase()] || null;
};

describe('shared api client', () => {
  let originalAdapter;

  beforeEach(async () => {
    originalAdapter = apiClient.defaults.adapter;
    registerUnauthorizedHandler(null);
    await AsyncStorage.clear();
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('adds request id and authorization headers to requests', async () => {
    await AsyncStorage.setItem('auth_token', 'token-123');

    apiClient.defaults.adapter = jest.fn(async (config) => ({
      data: { ok: true },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));

    const response = await apiClient.get('/v1/test');

    expect(getHeader(response.config.headers, 'Authorization')).toBe('Bearer token-123');
    expect(getHeader(response.config.headers, 'X-Request-ID')).toMatch(/^rn-/);
  });

  it('clears auth state and notifies the app on 401 responses', async () => {
    await AsyncStorage.setItem('auth_token', 'expired-token');
    await AsyncStorage.setItem('user', JSON.stringify({ id: 7 }));
    const handler = jest.fn(async () => undefined);
    registerUnauthorizedHandler(handler);

    apiClient.defaults.adapter = jest.fn(async (config) => {
      const error = new Error('Unauthorized');
      error.response = { status: 401, data: { message: 'Unauthorized' } };
      error.config = config;
      throw error;
    });

    await expect(apiClient.get('/v1/protected')).rejects.toBeTruthy();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(await AsyncStorage.getItem('auth_token')).toBeNull();
    expect(await AsyncStorage.getItem('user')).toBeNull();
  });
});
