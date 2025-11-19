#!/bin/bash
# Health check script for contracts-L1

SERVICE_URL="${SERVICE_URL:-http://localhost:3000}"

# Perform health check
response=$(curl -sf "${SERVICE_URL}/api/health")
exit_code=$?

if [ $exit_code -eq 0 ]; then
    # Check if status is healthy
    status=$(echo "$response" | jq -r '.status')
    if [ "$status" = "healthy" ]; then
        echo "Service is healthy"
        exit 0
    else
        echo "Service is unhealthy: $status"
        exit 1
    fi
else
    echo "Health check failed: unable to connect"
    exit 1
fi
