import apiClient from '../../shared/api/client';

export const normalizeArtifact = (payload = {}) => ({
  id: payload.id ?? null,
  name: payload.name || payload.fileName || 'Untitled Artifact',
  kind: payload.artifactType || payload.kind || payload.type || 'FILE',
  status: payload.status || 'READY',
  mimeType: payload.mimeType || payload.contentType || '',
  previewUrl: payload.previewUrl || payload.url || '',
  downloadUrl: payload.downloadUrl || payload.url || '',
  sourceRunId: payload.sourceRunId ?? payload.runId ?? null,
  createdAt: payload.createdAt || null,
  summary: payload.summary || payload.content || '',
});

export const normalizeArtifactCollection = (payload = {}) => {
  const items = Array.isArray(payload.items)
    ? payload.items
    : Array.isArray(payload.content)
      ? payload.content
      : Array.isArray(payload.artifacts)
        ? payload.artifacts
        : [];

  return {
    items: items.map(normalizeArtifact),
  };
};

export const artifactAPI = {
  listArtifacts: () => apiClient.get('/v1/artifacts'),
  getArtifact: (artifactId) => apiClient.get(`/v1/artifacts/${artifactId}`),
};
