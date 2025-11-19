#!/usr/bin/env bash
################################################################################
# Suggest Name Script
# Purpose: Suggest compliant name for a resource
# Usage: ./suggest-name.sh <resource_type> <current_name> [environment]
################################################################################

set -euo pipefail

RESOURCE_TYPE="${1:-}"
CURRENT_NAME="${2:-}"
ENVIRONMENT="${3:-dev}"

if [ -z "$RESOURCE_TYPE" ] || [ -z "$CURRENT_NAME" ]; then
    echo "Usage: $0 <resource_type> <current_name> [environment]"
    echo ""
    echo "Examples:"
    echo "  $0 deployment my-app prod"
    echo "  $0 service api-gateway staging"
    exit 1
fi

# Determine type suffix
case "$RESOURCE_TYPE" in
    "deployment"|"deployments") TYPE_SUFFIX="deploy" ;;
    "service"|"services") TYPE_SUFFIX="svc" ;;
    "ingress"|"ingresses") TYPE_SUFFIX="ing" ;;
    "configmap"|"configmaps") TYPE_SUFFIX="cm" ;;
    "secret"|"secrets") TYPE_SUFFIX="secret" ;;
    *) TYPE_SUFFIX="resource" ;;
esac

# Clean the name (remove environment prefix if present, lowercase, clean special chars)
CLEAN_NAME=$(echo "$CURRENT_NAME" | sed 's/^dev-//;s/^staging-//;s/^prod-//' | \
    tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9-]/-/g' | sed 's/--*/-/g' | sed 's/^-//;s/-$//')

# Generate suggested name
SUGGESTED="${ENVIRONMENT}-${CLEAN_NAME}-${TYPE_SUFFIX}-v1.0.0"

echo "$SUGGESTED"
