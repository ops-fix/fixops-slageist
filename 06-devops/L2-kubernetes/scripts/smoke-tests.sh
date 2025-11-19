#!/bin/bash
set -euo pipefail

environment=${1:-production}

if [[ -z "${KUBECONFIG:-}" ]]; then
  echo "KUBECONFIG environment variable must be set" >&2
  exit 1
fi

echo "Running smoke tests against ${environment} environment"

kubectl config current-context

kubectl get deployments --namespace "ai-platform-${environment}" || true

kubectl --namespace "ai-platform-${environment}" get pods

echo "Smoke tests completed"
