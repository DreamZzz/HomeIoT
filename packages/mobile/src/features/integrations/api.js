import apiClient from '../../shared/api/client';

export const normalizeIntegration = (payload = {}) => ({
  capability: payload.capability || payload.service || 'unknown',
  providerName: payload.providerName || payload.provider || 'unknown',
  mode: payload.mode || (payload.configured ? 'real' : 'mock'),
  configured: payload.configured ?? payload.setupRequired === false,
  healthy: payload.healthy ?? false,
  message: payload.message || '',
  setupRequired: payload.setupRequired ?? !payload.configured,
  guidance: Array.isArray(payload.guidance)
    ? payload.guidance.join(' ')
    : payload.guidance || '',
});

export const normalizeIntegrationCollection = (payload = {}) => {
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload.items)
      ? payload.items
      : Array.isArray(payload.integrations)
        ? payload.integrations
        : [];

  return items.map(normalizeIntegration);
};

export const integrationAPI = {
  listIntegrations: () => apiClient.get('/v1/integrations'),
};
