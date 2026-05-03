import apiClient from './client';

export const homeAPI = {
  list: () => apiClient.get('/api/v1/homes'),
  create: (data) => apiClient.post('/api/v1/homes', data),
  get: (id) => apiClient.get(`/api/v1/homes/${id}`),
  update: (id, data) => apiClient.put(`/api/v1/homes/${id}`, data),
  remove: (id) => apiClient.delete(`/api/v1/homes/${id}`),

  // Rooms
  listRooms: (homeId) => apiClient.get(`/api/v1/homes/${homeId}/rooms`),
  createRoom: (homeId, data) => apiClient.post(`/api/v1/homes/${homeId}/rooms`, data),
  updateRoom: (homeId, roomId, data) => apiClient.put(`/api/v1/homes/${homeId}/rooms/${roomId}`, data),
  removeRoom: (homeId, roomId) => apiClient.delete(`/api/v1/homes/${homeId}/rooms/${roomId}`),
  assignDevice: (homeId, roomId, deviceId) =>
    apiClient.post(`/api/v1/homes/${homeId}/rooms/${roomId}/devices/${deviceId}`),
  unassignDevice: (homeId, roomId, deviceId) =>
    apiClient.delete(`/api/v1/homes/${homeId}/rooms/${roomId}/devices/${deviceId}`),

  // Members
  listMembers: (homeId) => apiClient.get(`/api/v1/homes/${homeId}/members`),
  inviteMember: (homeId, data) => apiClient.post(`/api/v1/homes/${homeId}/members`, data),
  updateMemberRole: (homeId, userId, data) => apiClient.put(`/api/v1/homes/${homeId}/members/${userId}`, data),
  removeMember: (homeId, userId) => apiClient.delete(`/api/v1/homes/${homeId}/members/${userId}`),
};
