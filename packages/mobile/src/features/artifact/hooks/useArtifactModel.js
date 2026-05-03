import { useCallback, useEffect, useRef, useState } from 'react';
import { EVENTS, useAnalytics } from '../../../shared/analytics';
import { artifactAPI, normalizeArtifactCollection } from '../api';

export default function useArtifactModel() {
  const analytics = useAnalytics();
  const trackedOpenRef = useRef(false);
  const [artifacts, setArtifacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (mode = 'load') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await artifactAPI.listArtifacts();
      const nextArtifacts = normalizeArtifactCollection(response.data).items;
      setArtifacts(nextArtifacts);
      setError('');

      if (mode === 'load' && !trackedOpenRef.current) {
        trackedOpenRef.current = true;
        await analytics.track(EVENTS.ARTIFACT_OPEN, {
          artifactCount: nextArtifacts.length,
        });
      }
    } catch (loadError) {
      setError(loadError.response?.data?.message || '产物列表加载失败，请稍后重试。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [analytics]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    artifacts,
    loading,
    refreshing,
    error,
    refresh: () => load('refresh'),
  };
}
