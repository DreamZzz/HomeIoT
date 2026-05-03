import apiClient from './client';

export const authAPI = {
  login: (data) => apiClient.post('/api/v1/auth/login', data),
  register: (data) => apiClient.post('/api/v1/auth/register', data),
  refresh: () => apiClient.post('/api/v1/auth/refresh'),
  logout: () => apiClient.post('/api/v1/auth/logout'),
  forgotPassword: (data) => apiClient.post('/api/v1/auth/forgot-password', data),
  resetPassword: (data) => apiClient.post('/api/v1/auth/reset-password', data),
  sendSmsCode: (data) => apiClient.post('/api/v1/auth/send-sms-code', data),
  getCaptcha: () => apiClient.get('/api/v1/auth/captcha'),
  getUserProfile: () => apiClient.get('/api/v1/users/me'),
  updateProfile: (data) => apiClient.put('/api/v1/users/me', data),
};
