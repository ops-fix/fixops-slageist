#!/usr/bin/env bash
################################################################################
# Dry-Run Script for Naming Convention Remediation
# Purpose: Simulate remediation without making changes
# Usage: ./dry-run.sh [plan_file]
################################################################################

set -euo pipefail

# Configuration
PLAN_FILE="${1:-reports/remediation-plan.json}"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Dry-Run Remediation${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Plan File:  ${YELLOW}${PLAN_FILE}${NC}"
echo -e "Timestamp:  ${YELLOW}${TIMESTAMP}${NC}"
echo ""
echo -e "${YELLOW}⚠ DRY-RUN MODE - No changes will be made${NC}"
echo ""

# Check if plan file exists
if [ ! -f "$PLAN_FILE" ]; then
    echo -e "${RED}✗ Plan file not found: $PLAN_FILE${NC}"
    exit 1
fi

# Check dependencies
if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}✗ kubectl not found${NC}"
    exit 1
fi

if ! command -v jq &> /dev/null; then
    echo -e "${RED}✗ jq not found${NC}"
    exit 1
fi

# Read actions from plan
ACTIONS=$(jq -r '.actions[] | @json' "$PLAN_FILE")

if [ -z "$ACTIONS" ]; then
    echo -e "${GREEN}✓ No actions to execute${NC}"
    exit 0
fi

SUCCESS_COUNT=0
FAIL_COUNT=0

echo -e "${YELLOW}Simulating remediation actions...${NC}"
echo ""

while IFS= read -r action_json; do
    ACTION_ID=$(echo "$action_json" | jq -r '.action_id')
    RESOURCE_TYPE=$(echo "$action_json" | jq -r '.resource_type')
    NAMESPACE=$(echo "$action_json" | jq -r '.namespace')
    CURRENT_NAME=$(echo "$action_json" | jq -r '.current_name')
    SUGGESTED_NAME=$(echo "$action_json" | jq -r '.suggested_name')

    echo -e "${BLUE}[DRY-RUN] Action $ACTION_ID:${NC}"
    echo -e "  Type:      $RESOURCE_TYPE"
    echo -e "  Namespace: $NAMESPACE"
    echo -e "  Current:   ${RED}$CURRENT_NAME${NC}"
    echo -e "  New:       ${GREEN}$SUGGESTED_NAME${NC}"

    # Check if resource exists
    if kubectl get "$RESOURCE_TYPE" "$CURRENT_NAME" -n "$NAMESPACE" &> /dev/null; then
        echo -e "  ${GREEN}✓ Resource exists${NC}"

        # Check if new name already exists
        if kubectl get "$RESOURCE_TYPE" "$SUGGESTED_NAME" -n "$NAMESPACE" &> /dev/null; then
            echo -e "  ${RED}✗ Target name already exists!${NC}"
            FAIL_COUNT=$((FAIL_COUNT + 1))
        else
            echo -e "  ${GREEN}✓ Target name available${NC}"

            # Simulate getting resource spec
            echo -e "  ${BLUE}↓ Would get resource spec${NC}"
            echo -e "  ${BLUE}↓ Would modify metadata.name${NC}"
            echo -e "  ${BLUE}↓ Would apply new resource${NC}"
            echo -e "  ${BLUE}↓ Would delete old resource${NC}"

            SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
        fi
    else
        echo -e "  ${RED}✗ Resource not found${NC}"
        FAIL_COUNT=$((FAIL_COUNT + 1))
    fi

    echo ""
done <<< "$ACTIONS"

# Summary
TOTAL_ACTIONS=$((SUCCESS_COUNT + FAIL_COUNT))

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Dry-Run Summary${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Total Actions:     ${YELLOW}$TOTAL_ACTIONS${NC}"
echo -e "Would Succeed:     ${GREEN}$SUCCESS_COUNT${NC}"
echo -e "Would Fail:        ${RED}$FAIL_COUNT${NC}"
echo ""

if [ "$FAIL_COUNT" -gt 0 ]; then
    echo -e "${RED}✗ Dry-run detected issues - review plan before executing${NC}"
    echo ""
    echo -e "${YELLOW}Recommended actions:${NC}"
    echo -e "  1. Fix conflicts (remove resources with target names)"
    echo -e "  2. Verify all resources still exist"
    echo -e "  3. Re-run dry-run to confirm"
    echo ""
    exit 1
else
    echo -e "${GREEN}✓ Dry-run successful - ready to execute${NC}"
    echo ""
    echo -e "${BLUE}Next step:${NC}"
    echo -e "  Execute plan: ${YELLOW}./scripts/remediation/execute-remediation.sh${NC}"
    echo ""
    exit 0
fi
