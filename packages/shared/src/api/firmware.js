import apiClient from './client';

export const firmwareAPI = {
  listVersions: (params) => apiClient.get('/api/v1/firmware/versions', { params }),
  checkUpdate: (data) => apiClient.post('/api/v1/firmware/check-update', data),
  startOTA: (data) => apiClient.post('/api/v1/firmware/ota', data),
  getOTAProgress: (taskId) => apiClient.get(`/api/v1/firmware/ota/${taskId}`),
};
