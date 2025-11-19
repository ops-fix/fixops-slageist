#!/usr/bin/env bash
################################################################################
# Auto-Label Script
# Purpose: Automatically label resources based on naming compliance
# Usage: ./auto-label.sh [namespace]
################################################################################

set -euo pipefail

NAMESPACE="${1:-default}"
NAMING_PATTERN='^(dev|staging|prod)-[a-z0-9-]+-(deploy|svc|ing|cm|secret)-v[0-9]+\.[0-9]+\.[0-9]+(-[A-Za-z0-9]+)?$'

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}Auto-Labeling Resources in namespace: ${YELLOW}${NAMESPACE}${NC}"
echo ""

# Check kubectl
if ! command -v kubectl &> /dev/null; then
    echo "✗ kubectl not found"
    exit 1
fi

# Resource types
RESOURCE_TYPES=("deployments" "services" "ingresses" "configmaps" "secrets")

LABELED_COUNT=0

for RESOURCE_TYPE in "${RESOURCE_TYPES[@]}"; do
    RESOURCES=$(kubectl get "$RESOURCE_TYPE" -n "$NAMESPACE" -o jsonpath='{.items[*].metadata.name}' 2>/dev/null || echo "")

    if [ -z "$RESOURCES" ]; then
        continue
    fi

    for RESOURCE in $RESOURCES; do
        if [[ $RESOURCE =~ $NAMING_PATTERN ]]; then
            LABEL_VALUE="true"
        else
            LABEL_VALUE="false"
        fi

        # Apply label
        kubectl label "$RESOURCE_TYPE" "$RESOURCE" -n "$NAMESPACE" \
            naming-compliant="$LABEL_VALUE" --overwrite &> /dev/null

        echo "Labeled $RESOURCE_TYPE/$RESOURCE: naming-compliant=$LABEL_VALUE"
        LABELED_COUNT=$((LABELED_COUNT + 1))
    done
done

echo ""
echo -e "${GREEN}✓ Labeled $LABELED_COUNT resources${NC}"
