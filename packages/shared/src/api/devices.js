import apiClient from './client';

export const deviceAPI = {
  list: (params) => apiClient.get('/api/v1/devices', { params }),
  get: (id) => apiClient.get(`/api/v1/devices/${id}`),
  register: (data) => apiClient.post('/api/v1/devices', data),
  update: (id, data) => apiClient.put(`/api/v1/devices/${id}`, data),
  remove: (id) => apiClient.delete(`/api/v1/devices/${id}`),
  sendCommand: (id, command) => apiClient.post(`/api/v1/devices/${id}/command`, command),
  getState: (id) => apiClient.get(`/api/v1/devices/${id}/state`),
  getLogs: (id, params) => apiClient.get(`/api/v1/devices/${id}/logs`, { params }),
  discoverNearby: (params) => apiClient.get('/api/v1/devices/nearby', { params }),
  triggerDiscovery: () => apiClient.post('/api/v1/devices/discover'),
  getCategories: () => apiClient.get('/api/v1/devices/categories'),
};
