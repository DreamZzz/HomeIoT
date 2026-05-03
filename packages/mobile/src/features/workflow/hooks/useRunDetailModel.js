import { useCallback, useEffect, useRef, useState } from 'react';
import { EVENTS, useAnalytics } from '../../../shared/analytics';
import { normalizeRun, normalizeRunEvent, normalizeTaskState, workflowAPI } from '../api';

const TERMINAL_STATUSES = ['COMPLETED', 'FAILED', 'CANCELLED'];

const mergeRunEvent = (currentRun, event) => {
  const existingEvents = currentRun?.events || [];
  const dedupedEvents = existingEvents.some((item) => item.id === event.id)
    ? existingEvents
    : [...existingEvents, normalizeRunEvent(event)];

  const nextRun = {
    ...(currentRun || {}),
    events: dedupedEvents,
  };

  if (event.status) {
    nextRun.status = event.status;
  }
  if (event.taskState) {
    nextRun.taskState = event.taskState;
  }
  if (event.phase) {
    nextRun.phase = event.phase;
  }
  if (event.requestId) {
    nextRun.requestId = event.requestId;
  }
  if (event.executionMode) {
    nextRun.executionMode = event.executionMode;
  }

  if (event.output?.summary) {
    nextRun.summary = event.output.summary;
  }

  return nextRun;
};

export default function useRunDetailModel(runId) {
  const analytics = useAnalytics();
  const trackedTerminalEventRef = useRef(new Set());
  const trackedAsyncCompletionRef = useRef(new Set());
  const [run, setRun] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [acting, setActing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (mode = 'load') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await workflowAPI.getRun(runId);
      setRun(normalizeRun(response.data));
      setError('');
    } catch (loadError) {
      setError(loadError.response?.data?.message || '运行详情加载失败，请稍后重试。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [runId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!run?.id || !TERMINAL_STATUSES.includes(run.status)) {
      return;
    }

    const terminalKey = `${run.id}:${run.status}`;
    if (trackedTerminalEventRef.current.has(terminalKey)) {
      return;
    }
    trackedTerminalEventRef.current.add(terminalKey);

    if (run.status === 'COMPLETED') {
      analytics.track(EVENTS.RUN_COMPLETE, {
        runId: run.id,
        workflowType: run.workflowType,
        artifactCount: Array.isArray(run.artifacts) ? run.artifacts.length : 0,
        eventCount: Array.isArray(run.events) ? run.events.length : 0,
      });
      return;
    }

    if (run.status === 'FAILED') {
      analytics.track(EVENTS.RUN_FAIL, {
        runId: run.id,
        workflowType: run.workflowType,
        error: run.error || '',
      });
    }
  }, [analytics, run]);

  useEffect(() => {
    if (!run?.id) {
      return;
    }

    const normalizedTaskState = normalizeTaskState(run.taskState);
    if (normalizedTaskState !== 'completed') {
      return;
    }

    const key = `${run.id}:${normalizedTaskState}:${run.phase || ''}`;
    if (trackedAsyncCompletionRef.current.has(key)) {
      return;
    }
    trackedAsyncCompletionRef.current.add(key);

    analytics.track(EVENTS.RUN_TASK_COMPLETED, {
      runId: run.id,
      workflowType: run.workflowType,
      phase: run.phase || '',
      requestId: run.requestId || '',
    });
  }, [analytics, run]);

  useEffect(() => {
    if (!run || TERMINAL_STATUSES.includes(run.status)) {
      return undefined;
    }

    let cancelled = false;
    setStreaming(true);

    workflowAPI.streamRun(runId, {
      onEvent: (event) => {
        if (cancelled) {
          return;
        }
        setRun((current) => mergeRunEvent(current, event));
      },
      onComplete: async () => {
        if (cancelled) {
          return;
        }
        setStreaming(false);
        await load('refresh');
      },
      onError: (streamError) => {
        if (cancelled) {
          return;
        }
        setStreaming(false);
        setError(streamError.message || '运行事件流读取失败。');
      },
    });

    return () => {
      cancelled = true;
      setStreaming(false);
    };
  }, [load, run, runId]);

  const applyAction = async (action) => {
    setActing(true);
    try {
      const response = await workflowAPI.applyAction(runId, action);
      setRun(normalizeRun(response.data));
      setError('');
    } finally {
      setActing(false);
    }
  };

  return {
    run,
    loading,
    refreshing,
    streaming,
    acting,
    error,
    refresh: () => load('refresh'),
    retryRun: () => applyAction('retry'),
    cancelRun: () => applyAction('cancel'),
  };
}
