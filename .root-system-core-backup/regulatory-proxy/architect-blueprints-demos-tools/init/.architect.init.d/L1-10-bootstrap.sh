#!/usr/bin/env bash
# L1-10-bootstrap.sh - Level 1: Bootstrap
# Initialize the architect system prerequisites

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/../.architect.env.sh"

echo "==> L1-10: Bootstrapping Architect System"

# Create system namespace
echo "  Creating system namespace: ${ARCH_SYSTEM_NAMESPACE}"
kubectl create namespace "${ARCH_SYSTEM_NAMESPACE}" --dry-run=client -o yaml | kubectl apply -f -

# Label namespace
kubectl label namespace "${ARCH_SYSTEM_NAMESPACE}" \
  name=architect-system \
  app.kubernetes.io/managed-by=architect \
  --overwrite

# Create monitoring namespace
echo "  Creating monitoring namespace: ${ARCH_MONITORING_NAMESPACE}"
kubectl create namespace "${ARCH_MONITORING_NAMESPACE}" --dry-run=client -o yaml | kubectl apply -f -

# Create service account
echo "  Creating architect service account"
kubectl create serviceaccount architect -n "${ARCH_SYSTEM_NAMESPACE}" --dry-run=client -o yaml | kubectl apply -f -

# Install CRDs
echo "  Installing Architect CRDs"
if [ -d "${SCRIPT_DIR}/../../deploy/operator/config/crd" ]; then
  kubectl apply -f "${SCRIPT_DIR}/../../deploy/operator/config/crd/"
fi

echo "✓ L1-10: Bootstrap complete"
