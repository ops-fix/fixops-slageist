#!/usr/bin/env bash
################################################################################
# Naming Convention Discovery Script
# Purpose: Discover all Kubernetes resources and identify naming violations
# Usage: ./discovery.sh [namespace] [output_file]
################################################################################

set -euo pipefail

# Configuration
NAMESPACE="${1:-default}"
OUTPUT_FILE="${2:-reports/naming-discovery.json}"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Naming pattern (dev|staging|prod)-<name>-(deploy|svc|ing|cm|secret)-v<semver>
NAMING_PATTERN='^(dev|staging|prod)-[a-z0-9-]+-(deploy|svc|ing|cm|secret)-v[0-9]+\.[0-9]+\.[0-9]+(-[A-Za-z0-9]+)?$'

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Ensure reports directory exists
mkdir -p "$(dirname "$OUTPUT_FILE")"

echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Naming Convention Discovery${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Namespace: ${YELLOW}${NAMESPACE}${NC}"
echo -e "Output: ${YELLOW}${OUTPUT_FILE}${NC}"
echo -e "Timestamp: ${YELLOW}${TIMESTAMP}${NC}"
echo ""

# Check kubectl availability
if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}✗ kubectl not found${NC}"
    exit 1
fi

# Check namespace exists
if ! kubectl get namespace "$NAMESPACE" &> /dev/null; then
    echo -e "${RED}✗ Namespace '$NAMESPACE' does not exist${NC}"
    exit 1
fi

# Function to check naming convention
check_naming() {
    local resource_type=$1
    local resource_name=$2

    if [[ $resource_name =~ $NAMING_PATTERN ]]; then
        echo "compliant"
    else
        echo "non-compliant"
    fi
}

# Function to extract environment from name
extract_environment() {
    local name=$1
    if [[ $name =~ ^(dev|staging|prod)- ]]; then
        echo "${BASH_REMATCH[1]}"
    else
        echo "unknown"
    fi
}

# Initialize counters
TOTAL_RESOURCES=0
COMPLIANT_COUNT=0
NON_COMPLIANT_COUNT=0

# Temporary file for JSON data
TEMP_JSON=$(mktemp)

# Start JSON output
cat > "$TEMP_JSON" <<EOF
{
  "metadata": {
    "scan_timestamp": "$TIMESTAMP",
    "namespace": "$NAMESPACE",
    "pattern": "$NAMING_PATTERN"
  },
  "summary": {
    "total_resources": 0,
    "compliant": 0,
    "non_compliant": 0,
    "compliance_rate": 0.0
  },
  "resources": [
EOF

# Resource types to check
RESOURCE_TYPES=("deployments" "services" "ingresses" "configmaps" "secrets")

FIRST_RESOURCE=true

for RESOURCE_TYPE in "${RESOURCE_TYPES[@]}"; do
    echo -e "${YELLOW}Scanning ${RESOURCE_TYPE}...${NC}"

    # Get resources
    RESOURCES=$(kubectl get "$RESOURCE_TYPE" -n "$NAMESPACE" -o jsonpath='{.items[*].metadata.name}' 2>/dev/null || echo "")

    if [ -z "$RESOURCES" ]; then
        echo "  No $RESOURCE_TYPE found"
        continue
    fi

    for RESOURCE in $RESOURCES; do
        TOTAL_RESOURCES=$((TOTAL_RESOURCES + 1))

        COMPLIANCE=$(check_naming "$RESOURCE_TYPE" "$RESOURCE")
        ENVIRONMENT=$(extract_environment "$RESOURCE")

        if [ "$COMPLIANCE" = "compliant" ]; then
            COMPLIANT_COUNT=$((COMPLIANT_COUNT + 1))
            STATUS="${GREEN}✓${NC}"
        else
            NON_COMPLIANT_COUNT=$((NON_COMPLIANT_COUNT + 1))
            STATUS="${RED}✗${NC}"
        fi

        echo -e "  $STATUS $RESOURCE"

        # Add to JSON (handle comma separation)
        if [ "$FIRST_RESOURCE" = true ]; then
            FIRST_RESOURCE=false
        else
            echo "," >> "$TEMP_JSON"
        fi

        cat >> "$TEMP_JSON" <<EOF
    {
      "type": "$RESOURCE_TYPE",
      "name": "$RESOURCE",
      "namespace": "$NAMESPACE",
      "environment": "$ENVIRONMENT",
      "compliance": "$COMPLIANCE"
    }
EOF
    done
done

# Close resources array
echo "" >> "$TEMP_JSON"
echo "  ]" >> "$TEMP_JSON"

# Calculate compliance rate
if [ "$TOTAL_RESOURCES" -gt 0 ]; then
    COMPLIANCE_RATE=$(awk "BEGIN {printf \"%.2f\", ($COMPLIANT_COUNT / $TOTAL_RESOURCES) * 100}")
else
    COMPLIANCE_RATE="0.00"
fi

# Complete JSON
cat >> "$TEMP_JSON" <<EOF
}
EOF

# Update summary in JSON
jq ".summary.total_resources = $TOTAL_RESOURCES | \
    .summary.compliant = $COMPLIANT_COUNT | \
    .summary.non_compliant = $NON_COMPLIANT_COUNT | \
    .summary.compliance_rate = $COMPLIANCE_RATE" "$TEMP_JSON" > "$OUTPUT_FILE"

rm "$TEMP_JSON"

# Print summary
echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Discovery Summary${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "Total Resources:    ${YELLOW}$TOTAL_RESOURCES${NC}"
echo -e "Compliant:          ${GREEN}$COMPLIANT_COUNT${NC}"
echo -e "Non-Compliant:      ${RED}$NON_COMPLIANT_COUNT${NC}"
echo -e "Compliance Rate:    ${YELLOW}${COMPLIANCE_RATE}%${NC}"
echo ""
echo -e "Report saved to: ${YELLOW}$OUTPUT_FILE${NC}"
echo ""

# Exit with error if non-compliant resources found
if [ "$NON_COMPLIANT_COUNT" -gt 0 ]; then
    echo -e "${YELLOW}⚠ Non-compliant resources detected${NC}"
    exit 1
else
    echo -e "${GREEN}✓ All resources are compliant${NC}"
    exit 0
fi
