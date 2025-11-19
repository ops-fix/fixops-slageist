#!/bin/bash
set -euo pipefail
# Manual Velero backup script

NAMESPACE=${1:-ai-platform-production}
BACKUP_NAME="manual-backup-$(date +%Y%m%d-%H%M%S)"

echo "Creating backup: ${BACKUP_NAME}"
echo "Namespace: ${NAMESPACE}"

velero backup create "${BACKUP_NAME}" \
  --include-namespaces "${NAMESPACE}" \
  --wait

velero backup describe "${BACKUP_NAME}"

velero backup logs "${BACKUP_NAME}"

echo "Backup completed: ${BACKUP_NAME}"
