import { useCallback, useEffect, useRef, useState } from 'react';
import { EVENTS, useAnalytics } from '../../../shared/analytics';
import { normalizeWorkspace, workspaceAPI } from '../api';
import { normalizeSessionCollection, sessionAPI } from '../../assistant/api';
import { entitlementAPI, normalizeEntitlement } from '../../entitlements/api';
import { normalizeRunCollection, workflowAPI } from '../../workflow/api';
import { normalizeIntegrationCollection, integrationAPI } from '../../integrations/api';

export default function useWorkspaceHomeModel() {
  const analytics = useAnalytics();
  const trackedWorkspaceIdRef = useRef(null);
  const trackedEntitlementStateRef = useRef(null);
  const [workspace, setWorkspace] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [runs, setRuns] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [entitlement, setEntitlement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (mode = 'load') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [workspaceResponse, sessionsResponse, runsResponse, integrationsResponse, entitlementResponse] = await Promise.all([
        workspaceAPI.getDefaultWorkspace(),
        sessionAPI.listSessions(),
        workflowAPI.listRuns(),
        integrationAPI.listIntegrations(),
        entitlementAPI.getMyEntitlement(),
      ]);

      const nextWorkspace = normalizeWorkspace(workspaceResponse.data);
      const nextSessions = normalizeSessionCollection(sessionsResponse.data).items;
      const nextRuns = normalizeRunCollection(runsResponse.data).items.slice(0, 6);
      const nextIntegrations = normalizeIntegrationCollection(integrationsResponse.data);
      const nextEntitlement = normalizeEntitlement(entitlementResponse.data);

      setWorkspace(nextWorkspace);
      setSessions(nextSessions);
      setRuns(nextRuns);
      setIntegrations(nextIntegrations);
      setEntitlement(nextEntitlement);
      setError('');

      if (nextWorkspace?.id && trackedWorkspaceIdRef.current !== nextWorkspace.id) {
        trackedWorkspaceIdRef.current = nextWorkspace.id;
        await analytics.track(EVENTS.WORKSPACE_OPEN, {
          workspaceId: nextWorkspace.id,
          sessionCount: nextSessions.length,
          recentRunCount: nextRuns.length,
          integrationCount: nextIntegrations.length,
        });
      }

      const blockKey = nextEntitlement?.allowed === false
        ? `${nextEntitlement.blockingReason || 'blocked'}`
        : null;
      if (blockKey && trackedEntitlementStateRef.current !== blockKey) {
        trackedEntitlementStateRef.current = blockKey;
        await analytics.track(EVENTS.RUN_QUOTA_BLOCKED, {
          source: 'workspace_home',
          blockingReason: nextEntitlement.blockingReason || '',
        });
      }
    } catch (loadError) {
      setError(loadError.response?.data?.message || '工作台数据加载失败，请稍后重试。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [analytics]);

  useEffect(() => {
    load();
  }, [load]);

  const createSession = async ({ title, initialMessage, workflowType } = {}) => {
    setCreating(true);
    try {
      const response = await sessionAPI.createSession({ title, initialMessage });
      const nextSession = normalizeSessionCollection({ items: [response.data] }).items[0];
      setSessions((current) => [nextSession, ...current]);
      await analytics.track(EVENTS.SESSION_CREATE, {
        sessionId: nextSession?.id ?? null,
        workspaceId: nextSession?.workspaceId ?? workspace?.id ?? null,
        workflowType: workflowType || 'assistant-chat',
      });
      return nextSession;
    } finally {
      setCreating(false);
    }
  };

  const configuredIntegrationCount = integrations.filter((item) => item.configured).length;

  return {
    workspace,
    sessions,
    runs,
    integrations,
    entitlement,
    configuredIntegrationCount,
    loading,
    refreshing,
    creating,
    error,
    refresh: () => load('refresh'),
    createSession,
  };
}
