import apiClient from '../../shared/api/client';

export const normalizeSessionMessage = (payload = {}) => ({
  id: payload.id ?? null,
  role: payload.role || payload.type || 'SYSTEM',
  content: payload.content || payload.message || '',
  eventType: payload.eventType || '',
  createdAt: payload.createdAt || null,
});

export const normalizeSession = (payload = {}) => ({
  id: payload.id ?? null,
  workspaceId: payload.workspaceId ?? null,
  title: payload.title || 'Untitled Session',
  status: payload.status || 'ACTIVE',
  lastEntryPreview: payload.lastEntryPreview || payload.summary || '',
  messageCount: payload.messageCount ?? 0,
  lastActivityAt: payload.lastActivityAt || payload.updatedAt || null,
  createdAt: payload.createdAt || null,
  updatedAt: payload.updatedAt || null,
  messages: Array.isArray(payload.messages)
    ? payload.messages.map(normalizeSessionMessage)
    : Array.isArray(payload.entries)
      ? payload.entries.map(normalizeSessionMessage)
      : [],
  runs: Array.isArray(payload.runs) ? payload.runs : [],
});

export const normalizeSessionCollection = (payload = {}) => {
  const items = Array.isArray(payload.items)
    ? payload.items
    : Array.isArray(payload.content)
      ? payload.content
      : Array.isArray(payload.sessions)
        ? payload.sessions
        : [];

  return {
    items: items.map(normalizeSession),
  };
};

export const sessionAPI = {
  listSessions: () => apiClient.get('/v1/sessions'),
  createSession: (payload = {}) => apiClient.post('/v1/sessions', payload),
  getSession: (sessionId) => apiClient.get(`/v1/sessions/${sessionId}`),
};
