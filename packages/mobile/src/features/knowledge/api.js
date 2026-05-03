import apiClient from '../../shared/api/client';

export const normalizeKnowledgeSource = (payload = {}) => ({
  id: payload.id ?? null,
  name: payload.name || payload.title || 'Untitled Source',
  title: payload.title || payload.name || 'Untitled Source',
  status: payload.ingestStatus || payload.status || 'READY',
  sourceType: payload.sourceType || 'TEXT',
  chunkCount: payload.chunkCount ?? 0,
  description: payload.description || '',
  createdAt: payload.createdAt || null,
});

export const normalizeKnowledgeHit = (payload = {}) => ({
  id: payload.id ?? payload.chunkId ?? null,
  sourceId: payload.sourceId ?? null,
  sourceName: payload.sourceName || payload.title || '',
  chunkIndex: payload.chunkIndex ?? null,
  score: payload.score ?? null,
  content: payload.content || payload.snippet || '',
  citation: payload.citation || '',
});

export const knowledgeAPI = {
  listSources: () => apiClient.get('/v1/knowledge/sources'),
  createSource: (payload) => apiClient.post('/v1/knowledge/sources', payload),
  query: (query) => apiClient.post('/v1/knowledge/query', { query }),
};
