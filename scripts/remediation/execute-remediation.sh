#!/usr/bin/env bash
################################################################################
# Execute Remediation Script
# Purpose: Execute naming convention remediation with automatic backup
# Usage: ./execute-remediation.sh [plan_file] [batch_size] [pause_seconds]
################################################################################

set -euo pipefail

# Configuration
PLAN_FILE="${1:-reports/remediation-plan.json}"
BATCH_SIZE="${2:-5}"
PAUSE_SECONDS="${3:-2}"
BACKUP_DIR="backups/remediation-$(date -u +%Y%m%d-%H%M%S)"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Execute Remediation${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Plan File:    ${YELLOW}${PLAN_FILE}${NC}"
echo -e "Batch Size:   ${YELLOW}${BATCH_SIZE}${NC}"
echo -e "Pause Time:   ${YELLOW}${PAUSE_SECONDS}s${NC}"
echo -e "Backup Dir:   ${YELLOW}${BACKUP_DIR}${NC}"
echo ""

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Check dependencies
if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}✗ kubectl not found${NC}"
    exit 1
fi

if ! command -v jq &> /dev/null; then
    echo -e "${RED}✗ jq not found${NC}"
    exit 1
fi

# Check if plan file exists
if [ ! -f "$PLAN_FILE" ]; then
    echo -e "${RED}✗ Plan file not found: $PLAN_FILE${NC}"
    exit 1
fi

# Confirmation prompt
read -p "$(echo -e "${YELLOW}This will modify Kubernetes resources. Continue? [y/N]:${NC} ")" -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${RED}Aborted${NC}"
    exit 1
fi

# Function to backup resource
backup_resource() {
    local kind=$1
    local name=$2
    local namespace=$3

    local backup_file="${BACKUP_DIR}/${namespace}-${kind}-${name}.yaml"
    kubectl get "$kind" "$name" -n "$namespace" -o yaml > "$backup_file"
    echo "$backup_file"
}

# Function to rename resource
rename_resource() {
    local kind=$1
    local old_name=$2
    local new_name=$3
    local namespace=$4

    # Backup original
    backup_file=$(backup_resource "$kind" "$old_name" "$namespace")
    echo -e "  ${BLUE}↓ Backed up to: ${backup_file}${NC}"

    # Get resource spec and modify name
    kubectl get "$kind" "$old_name" -n "$namespace" -o yaml | \
        sed "s/name: $old_name/name: $new_name/" | \
        kubectl apply -f - &> /dev/null

    # Delete old resource
    kubectl delete "$kind" "$old_name" -n "$namespace" &> /dev/null

    # Verify new resource exists
    if kubectl get "$kind" "$new_name" -n "$namespace" &> /dev/null; then
        return 0
    else
        return 1
    fi
}

# Read and execute actions
ACTIONS=$(jq -r '.actions[] | @json' "$PLAN_FILE")

if [ -z "$ACTIONS" ]; then
    echo -e "${GREEN}✓ No actions to execute${NC}"
    exit 0
fi

SUCCESS_COUNT=0
FAIL_COUNT=0
CURRENT_BATCH=0

while IFS= read -r action_json; do
    ACTION_ID=$(echo "$action_json" | jq -r '.action_id')
    RESOURCE_TYPE=$(echo "$action_json" | jq -r '.resource_type')
    NAMESPACE=$(echo "$action_json" | jq -r '.namespace')
    CURRENT_NAME=$(echo "$action_json" | jq -r '.current_name')
    SUGGESTED_NAME=$(echo "$action_json" | jq -r '.suggested_name')

    echo -e "${BLUE}Executing Action $ACTION_ID:${NC}"
    echo -e "  Type:      $RESOURCE_TYPE"
    echo -e "  Namespace: $NAMESPACE"
    echo -e "  Current:   ${RED}$CURRENT_NAME${NC}"
    echo -e "  New:       ${GREEN}$SUGGESTED_NAME${NC}"

    # Execute rename
    if rename_resource "$RESOURCE_TYPE" "$CURRENT_NAME" "$SUGGESTED_NAME" "$NAMESPACE"; then
        echo -e "  ${GREEN}✓ Success${NC}"
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
    else
        echo -e "  ${RED}✗ Failed${NC}"
        FAIL_COUNT=$((FAIL_COUNT + 1))
    fi

    echo ""

    # Batch control
    CURRENT_BATCH=$((CURRENT_BATCH + 1))
    if [ $((CURRENT_BATCH % BATCH_SIZE)) -eq 0 ]; then
        echo -e "${YELLOW}Pausing for ${PAUSE_SECONDS}s after batch...${NC}"
        sleep "$PAUSE_SECONDS"
        echo ""
    fi

done <<< "$ACTIONS"

# Summary
TOTAL_ACTIONS=$((SUCCESS_COUNT + FAIL_COUNT))

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Execution Summary${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Total Actions:  ${YELLOW}$TOTAL_ACTIONS${NC}"
echo -e "Successful:     ${GREEN}$SUCCESS_COUNT${NC}"
echo -e "Failed:         ${RED}$FAIL_COUNT${NC}"
echo ""
echo -e "Backups saved to: ${YELLOW}$BACKUP_DIR${NC}"
echo ""

if [ "$FAIL_COUNT" -gt 0 ]; then
    echo -e "${RED}✗ Some actions failed${NC}"
    echo -e "${YELLOW}To rollback: ./scripts/remediation/rollback.sh $BACKUP_DIR${NC}"
    echo ""
    exit 1
else
    echo -e "${GREEN}✓ All actions completed successfully${NC}"
    echo ""
    echo -e "${BLUE}Next step:${NC}"
    echo -e "  Verify changes: ${YELLOW}./scripts/remediation/verify.sh${NC}"
    echo ""
    exit 0
fi
