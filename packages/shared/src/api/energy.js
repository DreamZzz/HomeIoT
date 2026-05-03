import apiClient from './client';

export const energyAPI = {
  getDeviceRecords: (deviceId, params) => apiClient.get(`/api/v1/energy/devices/${deviceId}/records`, { params }),
  getHomeSummary: (homeId, params) => apiClient.get(`/api/v1/energy/homes/${homeId}/summary`, { params }),
  getHomeStatistics: (homeId, params) => apiClient.get(`/api/v1/energy/homes/${homeId}/statistics`, { params }),
};
