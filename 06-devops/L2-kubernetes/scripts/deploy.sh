#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${1:-staging}"
VERSION="${2:-latest}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MODULE_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
CHART_PATH="${MODULE_ROOT}/charts/ai-platform"
ENV_VALUES="${MODULE_ROOT}/environments/${ENVIRONMENT}/values.yaml"
NAMESPACE="ai-platform-${ENVIRONMENT}"
HELM_RELEASE="ai-platform"

if [[ ! -f "${ENV_VALUES}" ]]; then
  echo "Unable to locate values file for environment '${ENVIRONMENT}' at ${ENV_VALUES}" >&2
  exit 1
fi

echo "Starting deployment to ${ENVIRONMENT} environment..."
echo "Version: ${VERSION}"
echo "Namespace: ${NAMESPACE}"

case "${ENVIRONMENT}" in
  staging|production)
    echo "Valid environment: ${ENVIRONMENT}"
    ;;
  *)
    echo "Error: Invalid environment. Use 'staging' or 'production'" >&2
    exit 1
    ;;
esac

command -v kubectl >/dev/null 2>&1 || { echo "kubectl is required but not installed." >&2; exit 1; }
command -v helm >/dev/null 2>&1 || { echo "helm is required but not installed." >&2; exit 1; }

kubectl create namespace "${NAMESPACE}" --dry-run=client -o yaml | kubectl apply -f -

echo "Updating Helm repositories..."
helm repo update >/dev/null

echo "Validating Helm chart..."
helm lint "${CHART_PATH}"

echo "Performing dry-run..."
helm upgrade --install "${HELM_RELEASE}" "${CHART_PATH}" \
  --namespace "${NAMESPACE}" \
  --values "${ENV_VALUES}" \
  --set app.image.tag="${VERSION}" \
  --dry-run --debug

read -rp "Continue with deployment? (y/N) " REPLY
echo
if [[ ! ${REPLY} =~ ^[Yy]$ ]]; then
  echo "Deployment cancelled."
  exit 0
fi

echo "Deploying application..."
helm upgrade --install "${HELM_RELEASE}" "${CHART_PATH}" \
  --namespace "${NAMESPACE}" \
  --values "${ENV_VALUES}" \
  --set app.image.tag="${VERSION}" \
  --wait --timeout=10m

echo "Verifying deployment..."
kubectl rollout status "deployment/${HELM_RELEASE}" -n "${NAMESPACE}" --timeout=300s

echo "Running smoke tests..."
"${SCRIPT_DIR}/smoke-tests.sh" "${ENVIRONMENT}"

echo "Deployment completed successfully!"
