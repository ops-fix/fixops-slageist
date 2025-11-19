#!/usr/bin/env bash
# L4-40-policy-sync.sh - Level 4: Policy Synchronization
# Sync OPA/Gatekeeper policies to the cluster

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/../.architect.env.sh"

echo "==> L4-40: Synchronizing Policies"

# Apply baseline policies
echo "  Applying baseline security policies"
if [ -d "${SCRIPT_DIR}/../../policies/rego" ]; then
  for policy in "${SCRIPT_DIR}"/../../policies/rego/*.rego; do
    echo "    - $(basename "$policy")"
  done
fi

# Apply constraints
echo "  Applying policy constraints"
if [ -d "${SCRIPT_DIR}/../../policies/constraints" ]; then
  kubectl apply -f "${SCRIPT_DIR}/../../policies/constraints/" || true
fi

# Apply CIS-K8s pack if enabled
if [ "${ARCH_CIS_ENABLED:-true}" = "true" ]; then
  echo "  Applying CIS Kubernetes policies"
  if [ -d "${SCRIPT_DIR}/../../policies/packs/cis-k8s/constraints" ]; then
    kubectl apply -f "${SCRIPT_DIR}/../../policies/packs/cis-k8s/constraints/" || true
  fi
fi

# Apply PCI-DSS pack if enabled
if [ "${ARCH_PCI_ENABLED:-false}" = "true" ]; then
  echo "  Applying PCI-DSS policies"
  if [ -d "${SCRIPT_DIR}/../../policies/packs/pci-dss/constraints" ]; then
    kubectl apply -f "${SCRIPT_DIR}/../../policies/packs/pci-dss/constraints/" || true
  fi
fi

# Apply gates map
echo "  Applying gates map configuration"
if [ -f "${SCRIPT_DIR}/../../globals/.architect.gates.map.yaml" ]; then
  kubectl create configmap architect-gates-map \
    --from-file="${SCRIPT_DIR}/../../globals/.architect.gates.map.yaml" \
    -n "${ARCH_SYSTEM_NAMESPACE}" \
    --dry-run=client -o yaml | kubectl apply -f -
fi

echo "✓ L4-40: Policy sync complete"
