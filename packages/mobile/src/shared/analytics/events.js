export const EVENTS = Object.freeze({
  AUTH_LOGIN: 'auth_login',
  WORKSPACE_OPEN: 'workspace_open',
  SESSION_CREATE: 'session_create',
  INTENT_CLARIFY: 'intent_clarify',
  INTENT_PROCEED: 'intent_proceed',
  RUN_CREATE: 'run_create',
  RUN_QUEUED: 'run_queued',
  RUN_TASK_COMPLETED: 'run_task_completed',
  RUN_QUOTA_BLOCKED: 'run_quota_blocked',
  RUN_COMPLETE: 'run_complete',
  RUN_FAIL: 'run_fail',
  ARTIFACT_OPEN: 'artifact_open',
  KNOWLEDGE_QUERY: 'knowledge_query',
});

export default EVENTS;
