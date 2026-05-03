import apiClient from '../../shared/api/client';

export const normalizeWorkspace = (payload = {}) => ({
  id: payload.id ?? null,
  name: payload.name || payload.displayName || 'Default Workspace',
  slug: payload.slug || 'default-workspace',
  description: payload.description || '',
  ownerName: payload.ownerName || payload.owner?.displayName || payload.owner?.username || '',
  memberCount: payload.memberCount ?? 1,
  createdAt: payload.createdAt || null,
  updatedAt: payload.updatedAt || null,
});

export const workspaceAPI = {
  getDefaultWorkspace: () => apiClient.get('/v1/workspaces/me'),
};
