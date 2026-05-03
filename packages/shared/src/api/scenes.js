import apiClient from './client';

export const sceneAPI = {
  list: (params) => apiClient.get('/api/v1/scenes', { params }),
  create: (data) => apiClient.post('/api/v1/scenes', data),
  get: (id) => apiClient.get(`/api/v1/scenes/${id}`),
  update: (id, data) => apiClient.put(`/api/v1/scenes/${id}`, data),
  remove: (id) => apiClient.delete(`/api/v1/scenes/${id}`),
  execute: (id) => apiClient.post(`/api/v1/scenes/${id}/execute`),
  getLogs: (id, params) => apiClient.get(`/api/v1/scenes/${id}/logs`, { params }),
};
