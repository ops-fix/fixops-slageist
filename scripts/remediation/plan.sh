#!/usr/bin/env bash
################################################################################
# Naming Convention Planning Script
# Purpose: Generate remediation plan from discovery results
# Usage: ./plan.sh [discovery_file] [plan_output]
################################################################################

set -euo pipefail

# Configuration
DISCOVERY_FILE="${1:-reports/naming-discovery.json}"
PLAN_OUTPUT="${2:-reports/remediation-plan.json}"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Remediation Planning${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Discovery File: ${YELLOW}${DISCOVERY_FILE}${NC}"
echo -e "Plan Output:    ${YELLOW}${PLAN_OUTPUT}${NC}"
echo ""

# Check if discovery file exists
if [ ! -f "$DISCOVERY_FILE" ]; then
    echo -e "${RED}✗ Discovery file not found: $DISCOVERY_FILE${NC}"
    exit 1
fi

# Check if jq is available
if ! command -v jq &> /dev/null; then
    echo -e "${RED}✗ jq not found - required for JSON processing${NC}"
    exit 1
fi

# Ensure output directory exists
mkdir -p "$(dirname "$PLAN_OUTPUT")"

# Function to suggest compliant name
suggest_name() {
    local resource_type=$1
    local current_name=$2

    # Determine type suffix
    local type_suffix
    case "$resource_type" in
        "deployments") type_suffix="deploy" ;;
        "services") type_suffix="svc" ;;
        "ingresses") type_suffix="ing" ;;
        "configmaps") type_suffix="cm" ;;
        "secrets") type_suffix="secret" ;;
        *) type_suffix="resource" ;;
    esac

    # Extract environment if present
    local env="dev"
    if [[ $current_name =~ ^(dev|staging|prod)- ]]; then
        env="${BASH_REMATCH[1]}"
        current_name="${current_name#${env}-}"
    fi

    # Clean the name
    local clean_name=$(echo "$current_name" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9-]/-/g' | sed 's/--*/-/g' | sed 's/^-//;s/-$//')

    # Generate suggested name
    echo "${env}-${clean_name}-${type_suffix}-v1.0.0"
}

# Read non-compliant resources and generate plan
NON_COMPLIANT=$(jq -r '.resources[] | select(.compliance == "non-compliant") | @json' "$DISCOVERY_FILE")

if [ -z "$NON_COMPLIANT" ]; then
    echo -e "${GREEN}✓ No non-compliant resources found${NC}"
    cat > "$PLAN_OUTPUT" <<EOF
{
  "metadata": {
    "plan_timestamp": "$TIMESTAMP",
    "discovery_file": "$DISCOVERY_FILE"
  },
  "actions": [],
  "summary": {
    "total_actions": 0,
    "estimated_duration_seconds": 0
  }
}
EOF
    exit 0
fi

# Start building plan
TEMP_PLAN=$(mktemp)

cat > "$TEMP_PLAN" <<EOF
{
  "metadata": {
    "plan_timestamp": "$TIMESTAMP",
    "discovery_file": "$DISCOVERY_FILE"
  },
  "actions": [
EOF

ACTION_COUNT=0
FIRST_ACTION=true

echo -e "${YELLOW}Generating remediation actions...${NC}"
echo ""

while IFS= read -r resource_json; do
    RESOURCE_TYPE=$(echo "$resource_json" | jq -r '.type')
    RESOURCE_NAME=$(echo "$resource_json" | jq -r '.name')
    NAMESPACE=$(echo "$resource_json" | jq -r '.namespace')

    SUGGESTED_NAME=$(suggest_name "$RESOURCE_TYPE" "$RESOURCE_NAME")

    echo -e "${BLUE}Action $((ACTION_COUNT + 1)):${NC}"
    echo -e "  Type:      ${YELLOW}$RESOURCE_TYPE${NC}"
    echo -e "  Current:   ${RED}$RESOURCE_NAME${NC}"
    echo -e "  Suggested: ${GREEN}$SUGGESTED_NAME${NC}"
    echo -e "  Namespace: ${YELLOW}$NAMESPACE${NC}"
    echo ""

    # Add to plan
    if [ "$FIRST_ACTION" = true ]; then
        FIRST_ACTION=false
    else
        echo "," >> "$TEMP_PLAN"
    fi

    cat >> "$TEMP_PLAN" <<EOF
    {
      "action_id": $ACTION_COUNT,
      "type": "rename",
      "resource_type": "$RESOURCE_TYPE",
      "namespace": "$NAMESPACE",
      "current_name": "$RESOURCE_NAME",
      "suggested_name": "$SUGGESTED_NAME",
      "status": "pending",
      "estimated_duration_seconds": 10
    }
EOF

    ACTION_COUNT=$((ACTION_COUNT + 1))
done <<< "$NON_COMPLIANT"

# Close actions array
echo "" >> "$TEMP_PLAN"
echo "  ]," >> "$TEMP_PLAN"

# Add summary
ESTIMATED_DURATION=$((ACTION_COUNT * 10))

cat >> "$TEMP_PLAN" <<EOF
  "summary": {
    "total_actions": $ACTION_COUNT,
    "estimated_duration_seconds": $ESTIMATED_DURATION
  }
}
EOF

mv "$TEMP_PLAN" "$PLAN_OUTPUT"

# Print summary
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Plan Summary${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Total Actions:        ${YELLOW}$ACTION_COUNT${NC}"
echo -e "Estimated Duration:   ${YELLOW}$ESTIMATED_DURATION seconds${NC}"
echo ""
echo -e "Plan saved to: ${YELLOW}$PLAN_OUTPUT${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo -e "  1. Review the plan: ${YELLOW}cat $PLAN_OUTPUT | jq .${NC}"
echo -e "  2. Run dry-run:     ${YELLOW}./scripts/remediation/dry-run.sh${NC}"
echo -e "  3. Execute plan:    ${YELLOW}./scripts/remediation/execute-remediation.sh${NC}"
echo ""
