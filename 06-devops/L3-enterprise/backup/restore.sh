#!/bin/bash
# Velero restore script

BACKUP_NAME=$1
TARGET_NAMESPACE=${2:-ai-platform-restored}

if [[ -z "${BACKUP_NAME}" ]]; then
  echo "Usage: $0 <backup-name> [target-namespace]" >&2
  exit 1
fi

echo "Restoring from backup: ${BACKUP_NAME}"
echo "Target namespace: ${TARGET_NAMESPACE}"

velero restore create "${BACKUP_NAME}-restore" \
  --from-backup "${BACKUP_NAME}" \
  --namespace-mappings ai-platform-production:"${TARGET_NAMESPACE}" \
  --wait

velero restore describe "${BACKUP_NAME}-restore"

echo "Restore completed!"
