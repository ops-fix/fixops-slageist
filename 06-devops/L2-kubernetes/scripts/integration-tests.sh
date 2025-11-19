#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${1:-staging}"
NAMESPACE="ai-platform-${ENVIRONMENT}"

echo "Running integration tests for ${ENVIRONMENT} in namespace ${NAMESPACE}" 

command -v kubectl >/dev/null 2>&1 || { echo "kubectl is required but not installed." >&2; exit 1; }

POD_NAME=$(kubectl get pods -n "${NAMESPACE}" -l app=ai-platform -o jsonpath='{.items[0].metadata.name}')

kubectl exec -n "${NAMESPACE}" "${POD_NAME}" -- curl -fsS http://localhost:8080/healthz || {
  echo "Integration health check failed" >&2
  exit 1
}

echo "Integration tests completed successfully."
