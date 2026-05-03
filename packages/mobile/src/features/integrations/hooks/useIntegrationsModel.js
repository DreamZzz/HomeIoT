import { useEffect, useState } from 'react';
import { integrationAPI, normalizeIntegrationCollection } from '../api';

export default function useIntegrationsModel() {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = async (mode = 'load') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await integrationAPI.listIntegrations();
      setIntegrations(normalizeIntegrationCollection(response.data));
      setError('');
    } catch (loadError) {
      setError(loadError.response?.data?.message || '集成状态加载失败，请稍后重试。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return {
    integrations,
    loading,
    refreshing,
    error,
    refresh: () => load('refresh'),
  };
}
