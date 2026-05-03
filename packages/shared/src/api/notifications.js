import apiClient from './client';

export const notificationAPI = {
  list: (params) => apiClient.get('/api/v1/notifications', { params }),
  getUnreadCount: () => apiClient.get('/api/v1/notifications/unread-count'),
  markRead: (id) => apiClient.put(`/api/v1/notifications/${id}/read`),
  markAllRead: () => apiClient.put('/api/v1/notifications/read-all'),
  getPreferences: () => apiClient.get('/api/v1/notifications/preferences'),
  updatePreferences: (data) => apiClient.put('/api/v1/notifications/preferences', data),
};
