import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, { generateRequestId, handleUnauthorized } from '../../shared/api/client';
import { API_BASE_URL } from '../../app/config/api';
import { normalizeArtifact } from '../artifact/api';

const createUnauthorizedError = () => new Error('登录已过期，请重新登录。');
const KNOWN_TASK_STATES = ['queued', 'polling', 'processing', 'completed', 'failed', 'cancelled'];
const QUOTA_BLOCKING_REASONS = ['DAILY_QUOTA_EXCEEDED'];

const pickFirstValue = (...values) => values.find((value) => value !== undefined && value !== null);

const normalizeToken = (value, fallback = '') => {
  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized = value.trim();
  return normalized || fallback;
};

export const normalizeTaskState = (value) => {
  const normalized = normalizeToken(value).toLowerCase();
  return normalized || '';
};

const normalizeKnownTaskState = (value) => {
  const taskState = normalizeTaskState(value);
  return KNOWN_TASK_STATES.includes(taskState) ? taskState : taskState;
};

const resolveTaskState = (payload = {}) => normalizeKnownTaskState(
  pickFirstValue(
    payload.taskState,
    payload.task?.state,
    payload.runtime?.taskState,
    payload.output?.taskState
  )
);

const resolvePhase = (payload = {}) => normalizeToken(
  pickFirstValue(
    payload.phase,
    payload.task?.phase,
    payload.runtime?.phase,
    payload.output?.phase
  )
);

const resolveExecutionMode = (payload = {}) => normalizeToken(
  pickFirstValue(
    payload.executionMode,
    payload.runtimeMode,
    payload.workflowRuntimeMode,
    payload.execution?.mode,
    payload.output?.executionMode
  )
);

const resolveRequestId = (payload = {}) => normalizeToken(
  pickFirstValue(
    payload.requestId,
    payload.requestID,
    payload.traceId,
    payload.meta?.requestId,
    payload.metadata?.requestId,
    payload.output?.requestId
  )
);

export const getRunTaskStateLabel = (value) => {
  switch (normalizeTaskState(value)) {
    case 'queued':
      return '排队中';
    case 'polling':
      return '轮询中';
    case 'processing':
      return '处理中';
    case 'completed':
      return '已完成';
    case 'failed':
      return '执行失败';
    case 'cancelled':
      return '已取消';
    default:
      return normalizeToken(value, '未知状态');
  }
};

export const getExecutionModeLabel = (value) => {
  switch (normalizeToken(value).toUpperCase()) {
    case 'ASYNC_TASK':
      return '异步任务';
    case 'INLINE':
      return '同步执行';
    default:
      return normalizeToken(value, '默认模式');
  }
};

export const getRunReadableStatus = (run = {}) => {
  const taskState = normalizeTaskState(run.taskState);
  if (taskState) {
    return getRunTaskStateLabel(taskState);
  }

  switch (normalizeToken(run.status).toUpperCase()) {
    case 'COMPLETED':
      return '已完成';
    case 'FAILED':
      return '失败';
    case 'CANCELLED':
      return '已取消';
    case 'RUNNING':
      return '运行中';
    case 'PENDING':
      return '待处理';
    default:
      return normalizeToken(run.status, '待处理');
  }
};

export const normalizeIntentAnalysis = (payload = {}) => ({
  decision: normalizeToken(pickFirstValue(payload.decision, payload.result), 'PROCEED').toUpperCase(),
  suggestedWorkflowType: normalizeToken(
    pickFirstValue(payload.suggestedWorkflowType, payload.workflowType),
    'assistant-chat'
  ),
  normalizedInput:
    payload.normalizedInput && typeof payload.normalizedInput === 'object'
      ? payload.normalizedInput
      : payload.input && typeof payload.input === 'object'
        ? payload.input
        : {},
  clarifyTitle: normalizeToken(pickFirstValue(payload.clarifyTitle, payload.title), '继续创建前确认'),
  clarificationQuestion: normalizeToken(
    pickFirstValue(payload.clarificationQuestion, payload.clarifyMessage, payload.message, payload.reason),
    '系统建议先确认本次输入将如何执行。'
  ),
  clarifyMessage: normalizeToken(
    pickFirstValue(payload.clarifyMessage, payload.clarificationQuestion, payload.message, payload.reason),
    '系统建议先确认本次输入将如何执行。'
  ),
  requiresConfirmation: payload.requiresConfirmation === true,
  allowed: payload.allowed !== false,
  blockingReason: normalizeToken(payload.blockingReason || payload.reason),
  requestId: resolveRequestId(payload),
});

export const extractWorkflowBlock = (value) => {
  const payload = value?.response?.data || value || {};
  const blockingReason = normalizeToken(
    pickFirstValue(
      payload.blockingReason,
      payload.reason,
      payload.message
    )
  );
  const code = normalizeToken(payload.code).toUpperCase();
  const allowed = payload.allowed;
  const responseStatus = value?.response?.status;
  const normalizedBlockingReason = blockingReason.toUpperCase();
  const isExplicitQuotaReason = QUOTA_BLOCKING_REASONS.includes(normalizedBlockingReason);
  const isExplicitQuotaCode = code.includes('QUOTA') || code.includes('ENTITLEMENT');
  const isQuotaBlocked =
    allowed === false ||
    responseStatus === 402 ||
    isExplicitQuotaReason ||
    isExplicitQuotaCode;

  return {
    isQuotaBlocked,
    blockingReason,
    message: normalizeToken(payload.message, blockingReason || '当前 workspace 额度已用尽，请稍后再试。'),
    requestId: resolveRequestId(payload),
  };
};

export const normalizeRunEvent = (payload = {}) => ({
  id: payload.id ?? null,
  type: payload.type || 'STATUS',
  step: payload.step || 'run',
  status: payload.status || null,
  message: payload.message || '',
  delta: payload.delta || '',
  output: payload.output ?? null,
  createdAt: payload.createdAt || null,
  executionMode: resolveExecutionMode(payload),
  taskState: resolveTaskState(payload),
  phase: resolvePhase(payload),
  requestId: resolveRequestId(payload),
});

export const normalizeRun = (payload = {}) => ({
  id: payload.id ?? null,
  workspaceId: payload.workspaceId ?? null,
  sessionId: payload.sessionId ?? null,
  workflowType: payload.workflowType || payload.type || 'assistant-chat',
  status: payload.status || 'PENDING',
  input: payload.input ?? {},
  summary: payload.summary || '',
  error: payload.error || payload.errorMessage || '',
  startedAt: payload.startedAt || payload.createdAt || null,
  completedAt: payload.completedAt || null,
  artifacts: Array.isArray(payload.artifacts) ? payload.artifacts.map(normalizeArtifact) : [],
  events: Array.isArray(payload.events) ? payload.events.map(normalizeRunEvent) : [],
  executionMode: resolveExecutionMode(payload),
  taskState: resolveTaskState(payload),
  phase: resolvePhase(payload),
  requestId: resolveRequestId(payload),
});

export const normalizeRunCollection = (payload = {}) => {
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload.items)
    ? payload.items
    : Array.isArray(payload.content)
      ? payload.content
      : Array.isArray(payload.runs)
        ? payload.runs
        : [];

  return {
    items: items.map(normalizeRun),
  };
};

const processSsePayload = (bufferState, incoming, handlers) => {
  const state = bufferState;
  state.buffer += incoming;
  const chunks = state.buffer.split('\n\n');
  state.buffer = chunks.pop() ?? '';

  for (const chunk of chunks) {
    const lines = chunk.split('\n').map((line) => line.trim()).filter(Boolean);
    let eventName = 'message';
    const dataLines = [];

    lines.forEach((line) => {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    });

    if (dataLines.length === 0) {
      continue;
    }

    const payloadText = dataLines.join('\n');
    try {
      const parsed = JSON.parse(payloadText);
      if (eventName === 'error') {
        if (parsed?.status === 401 || parsed?.statusCode === 401) {
          handlers.onUnauthorized?.();
          handlers.onError?.(createUnauthorizedError());
          continue;
        }
        handlers.onError?.(Object.assign(new Error(parsed.message || 'Stream error'), { response: { data: parsed } }));
      } else {
        handlers.onEvent?.(normalizeRunEvent(parsed));
      }
    } catch (error) {
      handlers.onError?.(error);
    }
  }
};

export const workflowAPI = {
  listRuns: (sessionId) => apiClient.get('/v1/runs', { params: sessionId ? { sessionId } : undefined }),
  analyzeIntent: (payload) => apiClient.post('/v1/workflows/intents/analyze', payload),
  createRun: (payload) => apiClient.post('/v1/runs', payload),
  getRun: (runId) => apiClient.get(`/v1/runs/${runId}`),
  applyAction: (runId, action) => apiClient.post(`/v1/runs/${runId}/actions`, { action }),
  streamRun: async (runId, { onEvent, onComplete, onError }) => {
    let token = null;
    try {
      token = await AsyncStorage.getItem('auth_token');
    } catch {
      token = null;
    }

    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', `${API_BASE_URL}/v1/runs/${runId}/stream`);
      xhr.setRequestHeader('Accept', 'text/event-stream');
      xhr.setRequestHeader('X-Request-ID', generateRequestId());
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      const finishUnauthorized = async () => {
        await handleUnauthorized().catch(() => undefined);
        onError?.(createUnauthorizedError());
        resolve();
      };

      const state = { buffer: '', processedLength: 0, receivedData: false };
      let completed = false;

      xhr.onprogress = () => {
        state.receivedData = true;
        const delta = xhr.responseText.slice(state.processedLength);
        state.processedLength = xhr.responseText.length;
        processSsePayload(state, delta, {
          onEvent,
          onError,
          onUnauthorized: () => {
            handleUnauthorized().catch(() => undefined);
          },
        });
      };

      xhr.onload = async () => {
        completed = true;
        if (xhr.status === 401) {
          await finishUnauthorized();
          return;
        }
        if (xhr.status >= 400) {
          onError?.(new Error(`运行事件流请求失败（${xhr.status}）`));
          resolve();
          return;
        }
        if (state.buffer.trim()) {
          processSsePayload(state, '\n\n', { onEvent, onError });
        }
        onComplete?.();
        resolve();
      };

      xhr.onerror = async () => {
        if (completed) {
          resolve();
          return;
        }
        if (xhr.status === 401) {
          await finishUnauthorized();
          return;
        }
        if (state.receivedData) {
          onComplete?.();
        } else {
          onError?.(new Error('Network error'));
        }
        resolve();
      };

      xhr.ontimeout = () => {
        onError?.(new Error('Run stream timed out'));
        resolve();
      };

      xhr.timeout = 120000;
      xhr.send();
    });
  },
};
