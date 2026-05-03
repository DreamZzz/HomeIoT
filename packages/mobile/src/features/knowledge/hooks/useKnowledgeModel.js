import { useEffect, useState } from 'react';
import { EVENTS, useAnalytics } from '../../../shared/analytics';
import { knowledgeAPI, normalizeKnowledgeHit, normalizeKnowledgeSource } from '../api';

export default function useKnowledgeModel() {
  const analytics = useAnalytics();
  const [sources, setSources] = useState([]);
  const [matches, setMatches] = useState([]);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [querying, setQuerying] = useState(false);
  const [error, setError] = useState('');

  const loadSources = async (mode = 'load') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await knowledgeAPI.listSources();
      const nextSources = Array.isArray(response.data)
        ? response.data.map(normalizeKnowledgeSource)
        : [];
      setSources(nextSources);
      setError('');
    } catch (loadError) {
      setError(loadError.response?.data?.message || '知识库加载失败，请稍后重试。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadSources();
  }, []);

  const createSource = async (payload) => {
    setSaving(true);
    try {
      const response = await knowledgeAPI.createSource(payload);
      const source = normalizeKnowledgeSource(response.data);
      setSources((current) => [source, ...current]);
      return source;
    } finally {
      setSaving(false);
    }
  };

  const queryKnowledge = async (query) => {
    setQuerying(true);
    try {
      const response = await knowledgeAPI.query(query);
      const nextAnswer = response.data?.answer || '';
      const nextMatches = Array.isArray(response.data?.matches)
        ? response.data.matches.map(normalizeKnowledgeHit)
        : [];
      setAnswer(nextAnswer);
      setMatches(nextMatches);
      await analytics.track(EVENTS.KNOWLEDGE_QUERY, {
        queryLength: query.length,
        matchCount: nextMatches.length,
        answerLength: nextAnswer.length,
      });
      return response.data;
    } finally {
      setQuerying(false);
    }
  };

  return {
    sources,
    matches,
    answer,
    loading,
    refreshing,
    saving,
    querying,
    error,
    refresh: () => loadSources('refresh'),
    createSource,
    queryKnowledge,
  };
}
