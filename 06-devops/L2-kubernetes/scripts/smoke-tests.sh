#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${1:-staging}"
SERVICE_HOST="ai-platform-${ENVIRONMENT}"
NAMESPACE="ai-platform-${ENVIRONMENT}"

echo "Running smoke test against ${SERVICE_HOST} in namespace ${NAMESPACE}"

command -v kubectl >/dev/null 2>&1 || { echo "kubectl is required but not installed." >&2; exit 1; }

kubectl run "smoke-test-${ENVIRONMENT}" --rm -i --restart=Never \
  --namespace "${NAMESPACE}" \
  --image=curlimages/curl -- \
  curl -fsS "http://${SERVICE_HOST}.${NAMESPACE}.svc.cluster.local/health"

echo "Smoke test passed for ${ENVIRONMENT}!"
