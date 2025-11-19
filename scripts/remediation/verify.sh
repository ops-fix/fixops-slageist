#!/usr/bin/env bash
################################################################################
# Verify Remediation Script
# Purpose: Verify that remediation was successful
# Usage: ./verify.sh [namespace] [plan_file]
################################################################################

set -euo pipefail

# Configuration
NAMESPACE="${1:-default}"
PLAN_FILE="${2:-reports/remediation-plan.json}"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Verify Remediation${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Namespace:  ${YELLOW}${NAMESPACE}${NC}"
echo -e "Plan File:  ${YELLOW}${PLAN_FILE}${NC}"
echo ""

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
    echo -e "${YELLOW}⚠ Plan file not found - running fresh discovery${NC}"
    ./scripts/remediation/discovery.sh "$NAMESPACE" "reports/naming-discovery-verify.json"
    exit $?
fi

# Verify each action
ACTIONS=$(jq -r '.actions[] | @json' "$PLAN_FILE")

if [ -z "$ACTIONS" ]; then
    echo -e "${GREEN}✓ No actions to verify${NC}"
    exit 0
fi

SUCCESS_COUNT=0
FAIL_COUNT=0

echo -e "${YELLOW}Verifying remediation actions...${NC}"
echo ""

while IFS= read -r action_json; do
    ACTION_ID=$(echo "$action_json" | jq -r '.action_id')
    RESOURCE_TYPE=$(echo "$action_json" | jq -r '.resource_type')
    NAMESPACE=$(echo "$action_json" | jq -r '.namespace')
    CURRENT_NAME=$(echo "$action_json" | jq -r '.current_name')
    SUGGESTED_NAME=$(echo "$action_json" | jq -r '.suggested_name')

    echo -e "${BLUE}Verifying Action $ACTION_ID:${NC}"
    echo -e "  Type:      $RESOURCE_TYPE"
    echo -e "  Old Name:  ${RED}$CURRENT_NAME${NC}"
    echo -e "  New Name:  ${GREEN}$SUGGESTED_NAME${NC}"

    # Check old resource is gone
    if kubectl get "$RESOURCE_TYPE" "$CURRENT_NAME" -n "$NAMESPACE" &> /dev/null; then
        echo -e "  ${RED}✗ Old resource still exists${NC}"
        FAIL_COUNT=$((FAIL_COUNT + 1))
    else
        echo -e "  ${GREEN}✓ Old resource removed${NC}"
    fi

    # Check new resource exists
    if kubectl get "$RESOURCE_TYPE" "$SUGGESTED_NAME" -n "$NAMESPACE" &> /dev/null; then
        echo -e "  ${GREEN}✓ New resource exists${NC}"
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
    else
        echo -e "  ${RED}✗ New resource not found${NC}"
        FAIL_COUNT=$((FAIL_COUNT + 1))
    fi

    echo ""
done <<< "$ACTIONS"

# Summary
TOTAL_CHECKS=$((SUCCESS_COUNT + FAIL_COUNT))

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Verification Summary${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Total Checks:  ${YELLOW}$TOTAL_CHECKS${NC}"
echo -e "Passed:        ${GREEN}$SUCCESS_COUNT${NC}"
echo -e "Failed:        ${RED}$FAIL_COUNT${NC}"
echo ""

if [ "$FAIL_COUNT" -gt 0 ]; then
    echo -e "${RED}✗ Verification failed${NC}"
    echo ""
    exit 1
else
    echo -e "${GREEN}✓ All verifications passed${NC}"
    echo ""
    echo -e "${BLUE}Running compliance check...${NC}"
    ./scripts/remediation/discovery.sh "$NAMESPACE" "reports/naming-discovery-post-remediation.json"
    exit 0
fi
