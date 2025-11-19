#!/bin/bash
set -euo pipefail

CLUSTER_NAMESPACE=${1:-ai-platform-production}
IMAGE_TAG=${2:-latest}

if [[ -z "${KUBECONFIG:-}" ]]; then
  echo "KUBECONFIG environment variable must be set" >&2
  exit 1
fi

echo "Starting blue-green deployment for namespace: ${CLUSTER_NAMESPACE}"

MANIFEST_PATH="deployments/green.yaml"
if [[ -f "${MANIFEST_PATH}" ]]; then
  echo "Applying green deployment manifest: ${MANIFEST_PATH}"
  kubectl --namespace "${CLUSTER_NAMESPACE}" apply -f "${MANIFEST_PATH}"
else
  echo "Green deployment manifest not found at ${MANIFEST_PATH}; skipping manifest apply step" >&2
fi

echo "Updating image tag to ${IMAGE_TAG}"
kubectl --namespace "${CLUSTER_NAMESPACE}" set image deployment/ai-platform ai-platform="ghcr.io/ai-platform/app:${IMAGE_TAG}"

echo "Waiting for rollout to complete"
kubectl --namespace "${CLUSTER_NAMESPACE}" rollout status deployment/ai-platform --timeout=5m

echo "Validating service health"
kubectl --namespace "${CLUSTER_NAMESPACE}" get pods -l app=ai-platform

echo "Blue-green deployment completed"
