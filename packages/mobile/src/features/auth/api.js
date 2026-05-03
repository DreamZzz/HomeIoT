import apiClient from '../../shared/api/client';

export const authAPI = {
  login: (identifier, password, captchaId, captchaCode) =>
    apiClient.post('/v1/auth/login', {
      username: identifier,
      password,
      captchaId,
      captchaCode,
    }),

  loginWithSms: (phone, code) =>
    apiClient.post('/v1/auth/login/sms', { phone, code }),

  demoLogin: () =>
    apiClient.post('/v1/auth/demo-login'),

  sendLoginSmsCode: (phone) =>
    apiClient.post('/v1/auth/sms/send', { phone }),

  requestCaptcha: () =>
    apiClient.get('/v1/auth/captcha'),

  forgotPassword: (email) =>
    apiClient.post('/v1/auth/password/forgot', { email }),

  resetPassword: (email, code, newPassword) =>
    apiClient.post('/v1/auth/password/reset', { email, code, newPassword }),

  register: (username, email, password, phone) =>
    apiClient.post('/v1/auth/register', { username, email, password, phone }),
};
