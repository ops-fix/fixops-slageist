#!/bin/bash
# Kubernetes cluster upgrade workflow for the AI platform footprint.

set -euo pipefail

CLUSTER_NAME="ai-platform-cluster"
TARGET_VERSION="1.29"
AWS_REGION="us-west-2"

log() {
  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] $*"
}

log "Starting cluster upgrade to version ${TARGET_VERSION}"

log "Creating pre-upgrade backup"
velero backup create "pre-upgrade-backup-$(date +%Y%m%d)" \
  --include-namespaces ai-platform-production,ai-platform-staging \
  --wait

log "Checking node status"
kubectl get nodes
kubectl describe nodes | grep -i taint || true

log "Upgrading control plane"
aws eks update-cluster-version \
  --region "${AWS_REGION}" \
  --name "${CLUSTER_NAME}" \
  --version "${TARGET_VERSION}"

log "Waiting for control plane upgrade"
aws eks wait cluster-active \
  --name "${CLUSTER_NAME}" \
  --region "${AWS_REGION}"

log "Upgrading node groups"
for nodegroup in $(aws eks list-nodegroups \
  --cluster-name "${CLUSTER_NAME}" \
  --region "${AWS_REGION}" \
  --query 'nodegroups[]' \
  --output text); do
  log "Upgrading nodegroup: ${nodegroup}"
  aws eks update-nodegroup-version \
    --cluster-name "${CLUSTER_NAME}" \
    --nodegroup-name "${nodegroup}" \
    --region "${AWS_REGION}"
done

log "Verifying upgrade"
kubectl version --short
kubectl get nodes
kubectl get pods --all-namespaces

log "Cluster upgrade completed successfully"
