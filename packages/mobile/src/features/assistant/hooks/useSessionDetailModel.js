import { useCallback, useEffect, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { EVENTS, useAnalytics } from '../../../shared/analytics';
import { normalizeSession, sessionAPI } from '../api';
import {
  extractWorkflowBlock,
  normalizeIntentAnalysis,
  normalizeRunCollection,
  normalizeRun,
  workflowAPI,
} from '../../workflow/api';

export default function useSessionDetailModel(sessionId, preferredWorkflowType = 'assistant-chat') {
  const analytics = useAnalytics();
  const isFocused = useIsFocused();
  const [session, setSession] = useState(null);
  const [runs, setRuns] = useState([]);
  const [workflowType, setWorkflowType] = useState(preferredWorkflowType);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setWorkflowType(preferredWorkflowType || 'assistant-chat');
  }, [preferredWorkflowType]);

  const load = useCallback(async (mode = 'load') => {
    if (!sessionId) {
      return;
    }

    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [sessionResponse, runsResponse] = await Promise.all([
        sessionAPI.getSession(sessionId),
        workflowAPI.listRuns(sessionId),
      ]);

      setSession(normalizeSession(sessionResponse.data));
      setRuns(normalizeRunCollection(runsResponse.data).items);
      setError('');
    } catch (loadError) {
      setError(loadError.response?.data?.message || '会话加载失败，请稍后重试。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (isFocused) {
      load();
    }
  }, [isFocused, load]);

  const sendMessage = async ({ confirmed = false, analysis: existingAnalysis = null } = {}) => {
    if (!draft.trim()) {
      throw new Error('请输入一条消息后再发起 run。');
    }

    setSubmitting(true);
    try {
      const trimmedDraft = draft.trim();
      const analysis = existingAnalysis || normalizeIntentAnalysis((await workflowAPI.analyzeIntent({
        workflowType,
        input: {
          text: trimmedDraft,
        },
      })).data);

      if (analysis.decision === 'CLARIFY' && analysis.requiresConfirmation && !confirmed) {
        await analytics.track(EVENTS.INTENT_CLARIFY, {
          sessionId,
          requestedWorkflowType: workflowType,
          suggestedWorkflowType: analysis.suggestedWorkflowType,
          requestId: analysis.requestId || '',
        });
        return {
          type: 'clarify',
          analysis,
        };
      }

      await analytics.track(EVENTS.INTENT_PROCEED, {
        sessionId,
        requestedWorkflowType: workflowType,
        suggestedWorkflowType: analysis.suggestedWorkflowType,
        requestId: analysis.requestId || '',
      });

      const response = await workflowAPI.createRun({
        sessionId,
        workflowType: analysis.suggestedWorkflowType || workflowType,
        input: analysis.normalizedInput || {
          text: trimmedDraft,
        },
      });
      const run = normalizeRun(response.data);
      await analytics.track(EVENTS.RUN_CREATE, {
        runId: run?.id ?? null,
        sessionId,
        workflowType: run?.workflowType || analysis.suggestedWorkflowType || workflowType,
        inputLength: trimmedDraft.length,
        requestId: run?.requestId || analysis.requestId || '',
      });
      if (run?.taskState === 'queued' || run?.taskState === 'polling' || run?.executionMode === 'ASYNC_TASK') {
        await analytics.track(EVENTS.RUN_QUEUED, {
          runId: run?.id ?? null,
          sessionId,
          workflowType: run?.workflowType || analysis.suggestedWorkflowType || workflowType,
          taskState: run?.taskState || '',
          requestId: run?.requestId || analysis.requestId || '',
        });
      }
      setDraft('');
      await load('refresh');
      return { type: 'created', run };
    } catch (submitError) {
      const block = extractWorkflowBlock(submitError);
      if (block.isQuotaBlocked) {
        await analytics.track(EVENTS.RUN_QUOTA_BLOCKED, {
          sessionId,
          requestedWorkflowType: workflowType,
          blockingReason: block.blockingReason || '',
          requestId: block.requestId || '',
        });
        const blockedError = new Error(block.message || '当前 workspace 额度已用尽，请稍后再试。');
        blockedError.code = 'ENTITLEMENT_BLOCKED';
        blockedError.isQuotaBlocked = true;
        blockedError.requestId = block.requestId || '';
        blockedError.blockingReason = block.blockingReason || '';
        throw blockedError;
      }
      throw submitError;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    session,
    runs,
    workflowType,
    setWorkflowType,
    draft,
    setDraft,
    loading,
    refreshing,
    submitting,
    error,
    refresh: () => load('refresh'),
    sendMessage,
  };
}
