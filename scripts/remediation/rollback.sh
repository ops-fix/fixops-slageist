#!/usr/bin/env bash
################################################################################
# Rollback Script
# Purpose: Rollback remediation changes from backups
# Usage: ./rollback.sh [backup_dir]
################################################################################

set -euo pipefail

# Configuration
BACKUP_DIR="${1:-}"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Rollback Remediation${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"

# Check if backup directory provided
if [ -z "$BACKUP_DIR" ]; then
    echo -e "${RED}✗ Backup directory not specified${NC}"
    echo ""
    echo "Usage: $0 <backup_dir>"
    echo ""
    echo "Available backups:"
    ls -1d backups/remediation-* 2>/dev/null || echo "  No backups found"
    echo ""
    exit 1
fi

# Check if backup directory exists
if [ ! -d "$BACKUP_DIR" ]; then
    echo -e "${RED}✗ Backup directory not found: $BACKUP_DIR${NC}"
    exit 1
fi

echo -e "Backup Dir: ${YELLOW}${BACKUP_DIR}${NC}"
echo ""

# Check dependencies
if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}✗ kubectl not found${NC}"
    exit 1
fi

# Count backup files
BACKUP_COUNT=$(find "$BACKUP_DIR" -name "*.yaml" | wc -l)

if [ "$BACKUP_COUNT" -eq 0 ]; then
    echo -e "${RED}✗ No backup files found${NC}"
    exit 1
fi

echo -e "Found ${YELLOW}$BACKUP_COUNT${NC} backup files"
echo ""

# Confirmation prompt
read -p "$(echo -e "${YELLOW}This will restore resources from backup. Continue? [y/N]:${NC} ")" -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${RED}Aborted${NC}"
    exit 1
fi

SUCCESS_COUNT=0
FAIL_COUNT=0

echo -e "${YELLOW}Restoring resources from backup...${NC}"
echo ""

# Restore each backup file
for BACKUP_FILE in "$BACKUP_DIR"/*.yaml; do
    FILENAME=$(basename "$BACKUP_FILE")

    # Parse filename: namespace-kind-name.yaml
    NAMESPACE=$(echo "$FILENAME" | cut -d'-' -f1)
    KIND=$(echo "$FILENAME" | cut -d'-' -f2)
    NAME=$(echo "$FILENAME" | sed 's/^[^-]*-[^-]*-//' | sed 's/.yaml$//')

    echo -e "${BLUE}Restoring:${NC}"
    echo -e "  File:      $FILENAME"
    echo -e "  Kind:      $KIND"
    echo -e "  Name:      ${GREEN}$NAME${NC}"
    echo -e "  Namespace: $NAMESPACE"

    # Apply backup
    if kubectl apply -f "$BACKUP_FILE" &> /dev/null; then
        # Verify resource exists
        if kubectl get "$KIND" "$NAME" -n "$NAMESPACE" &> /dev/null; then
            echo -e "  ${GREEN}✓ Restored successfully${NC}"
            SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
        else
            echo -e "  ${RED}✗ Resource not found after restore${NC}"
            FAIL_COUNT=$((FAIL_COUNT + 1))
        fi
    else
        echo -e "  ${RED}✗ Failed to apply backup${NC}"
        FAIL_COUNT=$((FAIL_COUNT + 1))
    fi

    echo ""
done

# Summary
TOTAL_RESTORES=$((SUCCESS_COUNT + FAIL_COUNT))

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Rollback Summary${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Total Restores: ${YELLOW}$TOTAL_RESTORES${NC}"
echo -e "Successful:     ${GREEN}$SUCCESS_COUNT${NC}"
echo -e "Failed:         ${RED}$FAIL_COUNT${NC}"
echo ""

if [ "$FAIL_COUNT" -gt 0 ]; then
    echo -e "${RED}✗ Some rollbacks failed${NC}"
    echo -e "${YELLOW}Manual intervention may be required${NC}"
    echo ""
    exit 1
else
    echo -e "${GREEN}✓ Rollback completed successfully${NC}"
    echo ""
    echo -e "${BLUE}Backup directory preserved at: ${YELLOW}$BACKUP_DIR${NC}"
    echo ""
    exit 0
fi
