#!/usr/bin/env bash

set -euo pipefail

BASE_URL="${1:-http://127.0.0.1:8080}"
BASE_URL="${BASE_URL%/}"
ADMIN_SECRET="${2:-${APP_ADMIN_SECRET:-}}"

json_string_field() {
  local json="$1"
  local field="$2"
  printf '%s' "$json" | node -e '
const field = process.argv[1];
let input = "";
process.stdin.on("data", (chunk) => {
  input += chunk;
});
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const value = payload?.[field];
    if (typeof value === "string") {
      process.stdout.write(value);
    }
  } catch {
    process.exit(1);
  }
});
' "$field"
}

json_number_field() {
  local json="$1"
  local field="$2"
  printf '%s' "$json" | node -e '
const field = process.argv[1];
let input = "";
process.stdin.on("data", (chunk) => {
  input += chunk;
});
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const value = payload?.[field];
    if (typeof value === "number") {
      process.stdout.write(String(value));
    }
  } catch {
    process.exit(1);
  }
});
' "$field"
}

json_first_array_number() {
  local json="$1"
  local field="$2"
  printf '%s' "$json" | node -e '
const field = process.argv[1];
let input = "";
process.stdin.on("data", (chunk) => {
  input += chunk;
});
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const items = Array.isArray(payload) ? payload : Array.isArray(payload.items) ? payload.items : Array.isArray(payload.content) ? payload.content : [];
    const value = items[0]?.[field];
    if (typeof value === "number") {
      process.stdout.write(String(value));
    }
  } catch {
    process.exit(1);
  }
});
' "$field"
}

json_first_array_string() {
  local json="$1"
  local field="$2"
  printf '%s' "$json" | node -e '
const field = process.argv[1];
let input = "";
process.stdin.on("data", (chunk) => {
  input += chunk;
});
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const items = Array.isArray(payload) ? payload : Array.isArray(payload.items) ? payload.items : Array.isArray(payload.content) ? payload.content : [];
    const value = items[0]?.[field];
    if (typeof value === "string") {
      process.stdout.write(value);
    }
  } catch {
    process.exit(1);
  }
});
' "$field"
}

json_array_contains_capability() {
  local json="$1"
  local capability="$2"
  printf '%s' "$json" | node -e '
const capability = process.argv[1];
let input = "";
process.stdin.on("data", (chunk) => {
  input += chunk;
});
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const items = Array.isArray(payload) ? payload : Array.isArray(payload.items) ? payload.items : Array.isArray(payload.content) ? payload.content : [];
    if (items.some((item) => item?.capability === capability)) {
      process.stdout.write("true");
    }
  } catch {
    process.exit(1);
  }
});
' "$capability"
}

require_value() {
  local name="$1"
  local value="$2"
  if [[ -z "$value" ]]; then
    echo "[smoke-api] missing $name in response" >&2
    exit 1
  fi
}

curl_json() {
  curl -fsS "$@"
}

admin_curl_json() {
  if [[ -n "$ADMIN_SECRET" ]]; then
    curl -fsS "$@" -H "X-Admin-Secret: $ADMIN_SECRET"
  else
    curl -fsS "$@"
  fi
}

echo "[smoke-api] checking captcha"
curl_json "$BASE_URL/api/v1/auth/captcha" >/dev/null

echo "[smoke-api] requesting demo token"
LOGIN_JSON="$(curl_json -X POST "$BASE_URL/api/v1/auth/demo-login" \
  -H 'Content-Type: application/json' \
  -d '{}')"
TOKEN="$(json_string_field "$LOGIN_JSON" token)"
require_value "token" "$TOKEN"
AUTH_HEADER="Authorization: Bearer $TOKEN"

echo "[smoke-api] checking workspace"
curl_json "$BASE_URL/api/v1/workspaces/me" -H "$AUTH_HEADER" >/dev/null

echo "[smoke-api] checking entitlement status"
ENTITLEMENT_JSON="$(curl_json "$BASE_URL/api/v1/entitlements/me" -H "$AUTH_HEADER")"
ENTITLEMENT_WORKSPACE_ID="$(json_number_field "$ENTITLEMENT_JSON" workspaceId)"
ENTITLEMENT_DAILY_QUOTA="$(json_number_field "$ENTITLEMENT_JSON" dailyQuota)"
require_value "entitlement workspace id" "$ENTITLEMENT_WORKSPACE_ID"
require_value "entitlement daily quota" "$ENTITLEMENT_DAILY_QUOTA"

echo "[smoke-api] creating session"
SESSION_JSON="$(curl_json -X POST "$BASE_URL/api/v1/sessions" \
  -H "$AUTH_HEADER" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Smoke Session","initialMessage":"Smoke hello"}')"
SESSION_ID="$(json_number_field "$SESSION_JSON" id)"
require_value "session id" "$SESSION_ID"

echo "[smoke-api] analyzing workflow intent"
INTENT_JSON="$(curl_json -X POST "$BASE_URL/api/v1/workflows/intents/analyze" \
  -H "$AUTH_HEADER" \
  -H 'Content-Type: application/json' \
  -d '{"workflowType":"assistant-chat","input":{"text":"生成一个异步视频产物说明"}}')"
INTENT_DECISION="$(json_string_field "$INTENT_JSON" decision)"
SUGGESTED_WORKFLOW_TYPE="$(json_string_field "$INTENT_JSON" suggestedWorkflowType)"
require_value "intent decision" "$INTENT_DECISION"
require_value "suggested workflow type" "$SUGGESTED_WORKFLOW_TYPE"

echo "[smoke-api] creating run"
RUN_JSON="$(curl_json -X POST "$BASE_URL/api/v1/runs" \
  -H "$AUTH_HEADER" \
  -H 'Content-Type: application/json' \
  -d "{\"sessionId\":$SESSION_ID,\"workflowType\":\"$SUGGESTED_WORKFLOW_TYPE\",\"input\":{\"text\":\"smoke async artifact\"}}")"
RUN_ID="$(json_number_field "$RUN_JSON" id)"
require_value "run id" "$RUN_ID"

echo "[smoke-api] checking run stream"
set +e
STREAM_OUTPUT="$(curl -fsS --max-time 20 -N "$BASE_URL/api/v1/runs/$RUN_ID/stream" -H "$AUTH_HEADER" 2>/tmp/ai-workspace-stream.err)"
STREAM_STATUS=$?
set -e
if [[ "$STREAM_STATUS" -ne 0 && "$STREAM_STATUS" -ne 18 ]]; then
  cat /tmp/ai-workspace-stream.err >&2 || true
  echo "[smoke-api] run stream request failed" >&2
  exit 1
fi
if ! printf '%s' "$STREAM_OUTPUT" | grep -q 'data:'; then
  cat /tmp/ai-workspace-stream.err >&2 || true
  echo "[smoke-api] run stream did not emit any SSE data" >&2
  exit 1
fi
if ! printf '%s' "$STREAM_OUTPUT" | grep -q 'taskState'; then
  echo "[smoke-api] run stream did not expose task state fields" >&2
  exit 1
fi

RUN_STATUS=""
RUN_EXECUTION_MODE=""
RUN_TASK_STATE=""
RUN_REQUEST_ID=""
for attempt in $(seq 1 12); do
  RUN_DETAIL="$(curl_json "$BASE_URL/api/v1/runs/$RUN_ID" -H "$AUTH_HEADER")"
  RUN_STATUS="$(json_string_field "$RUN_DETAIL" status)"
  RUN_EXECUTION_MODE="$(json_string_field "$RUN_DETAIL" executionMode)"
  RUN_TASK_STATE="$(json_string_field "$RUN_DETAIL" taskState)"
  RUN_REQUEST_ID="$(json_string_field "$RUN_DETAIL" requestId)"
  if [[ "$RUN_STATUS" == "COMPLETED" ]]; then
    break
  fi
  sleep 1
done

if [[ "$RUN_STATUS" != "COMPLETED" ]]; then
  echo "[smoke-api] run $RUN_ID did not complete, last status: ${RUN_STATUS:-unknown}" >&2
  exit 1
fi
require_value "run execution mode" "$RUN_EXECUTION_MODE"
require_value "run task state" "$RUN_TASK_STATE"
require_value "run request id" "$RUN_REQUEST_ID"

echo "[smoke-api] checking artifacts"
ARTIFACTS_JSON="$(curl_json "$BASE_URL/api/v1/artifacts" -H "$AUTH_HEADER")"
ARTIFACT_ID="$(json_first_array_number "$ARTIFACTS_JSON" id)"
require_value "artifact id" "$ARTIFACT_ID"
curl_json "$BASE_URL/api/v1/artifacts/$ARTIFACT_ID/content" -H "$AUTH_HEADER" >/dev/null

echo "[smoke-api] checking knowledge"
KNOWLEDGE_JSON="$(curl_json -X POST "$BASE_URL/api/v1/knowledge/query" \
  -H "$AUTH_HEADER" \
  -H 'Content-Type: application/json' \
  -d '{"query":"What can this platform do?"}')"
ANSWER="$(json_string_field "$KNOWLEDGE_JSON" answer)"
require_value "knowledge answer" "$ANSWER"

echo "[smoke-api] checking integrations"
INTEGRATIONS_JSON="$(curl_json "$BASE_URL/api/v1/integrations" -H "$AUTH_HEADER")"
require_value "async-task-runtime capability" "$(json_array_contains_capability "$INTEGRATIONS_JSON" "async-task-runtime")"
require_value "entitlement-billing capability" "$(json_array_contains_capability "$INTEGRATIONS_JSON" "entitlement-billing")"

echo "[smoke-api] checking admin system summary"
ADMIN_SUMMARY_JSON="$(admin_curl_json "$BASE_URL/api/v1/admin/system/summary" -H "$AUTH_HEADER")"
require_value "admin analytics mode" "$(json_string_field "$ADMIN_SUMMARY_JSON" analyticsMode)"
require_value "admin default daily quota" "$(json_number_field "$ADMIN_SUMMARY_JSON" defaultDailyQuota)"

echo "[smoke-api] checking admin integrations status"
admin_curl_json "$BASE_URL/api/v1/admin/integrations/status" -H "$AUTH_HEADER" >/dev/null

echo "[smoke-api] checking admin recent runs"
ADMIN_RUNS_JSON="$(admin_curl_json "$BASE_URL/api/v1/admin/workflows/recent-runs?limit=10" -H "$AUTH_HEADER")"
require_value "admin recent run execution mode" "$(json_first_array_string "$ADMIN_RUNS_JSON" executionMode)"
require_value "admin recent run task state" "$(json_first_array_string "$ADMIN_RUNS_JSON" taskState)"

echo "[smoke-api] checking admin knowledge sources"
admin_curl_json "$BASE_URL/api/v1/admin/knowledge/sources?limit=10" -H "$AUTH_HEADER" >/dev/null

echo "[smoke-api] checking admin recent artifacts"
admin_curl_json "$BASE_URL/api/v1/admin/artifacts/recent?limit=10" -H "$AUTH_HEADER" >/dev/null

echo "[smoke-api] success for $BASE_URL"
