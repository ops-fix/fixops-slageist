#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${1:-ai-platform-production}"
NEW_VERSION="${2:?You must supply the container version tag}" 
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MANIFEST_DIR="${SCRIPT_DIR}/../manifests/deployments/blue-green"

command -v kubectl >/dev/null 2>&1 || { echo "kubectl is required but not installed." >&2; exit 1; }

CURRENT_COLOR=$(kubectl get service ai-platform-service -n "${NAMESPACE}" -o jsonpath='{.spec.selector.version}')
if [[ -z "${CURRENT_COLOR}" ]]; then
  echo "Unable to determine current deployment color in namespace ${NAMESPACE}" >&2
  exit 1
fi

if [[ "${CURRENT_COLOR}" == "blue" ]]; then
  NEW_COLOR="green"
else
  NEW_COLOR="blue"
fi

echo "Current active color: ${CURRENT_COLOR}"
echo "Deploying to color: ${NEW_COLOR}"
echo "New version: ${NEW_VERSION}"

echo "Applying manifests for blue/green deployments"
kubectl apply -f "${MANIFEST_DIR}/blue-deployment.yaml" -n "${NAMESPACE}"
kubectl apply -f "${MANIFEST_DIR}/green-deployment.yaml" -n "${NAMESPACE}"
kubectl apply -f "${MANIFEST_DIR}/service.yaml" -n "${NAMESPACE}"

kubectl set image "deployment/ai-platform-${NEW_COLOR}" \
  ai-platform="ghcr.io/ai-platform:${NEW_VERSION}" \
  -n "${NAMESPACE}"

kubectl rollout status "deployment/ai-platform-${NEW_COLOR}" -n "${NAMESPACE}" --timeout=300s

echo "Running health checks on ${NEW_COLOR} environment..."
kubectl run "health-check-${NEW_COLOR}" --rm -i --restart=Never \
  --namespace "${NAMESPACE}" \
  --image=curlimages/curl -- \
  curl -fsS "http://ai-platform-${NEW_COLOR}.${NAMESPACE}.svc.cluster.local/health"

echo "Switching traffic to ${NEW_COLOR}..."
kubectl patch service ai-platform-service -n "${NAMESPACE}" \
  -p '{"spec":{"selector":{"version":"'"${NEW_COLOR}"'"}}}'

echo "Traffic switched to ${NEW_COLOR} successfully!"
echo "Previous version (${CURRENT_COLOR}) remains available for rollback."
