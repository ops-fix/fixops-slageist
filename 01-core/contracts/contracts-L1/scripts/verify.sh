#!/bin/bash
# Verification script for contracts-L1 deployment

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}=== contracts-L1 Verification ===${NC}"
echo ""

# Configuration
SERVICE_URL="${SERVICE_URL:-http://localhost:3000}"
TIMEOUT=30

# Helper functions
check_service() {
    echo -n "Checking service health... "
    if curl -sf "${SERVICE_URL}/api/health" > /dev/null; then
        echo -e "${GREEN}✓${NC}"
        return 0
    else
        echo -e "${RED}✗${NC}"
        return 1
    fi
}

test_create_contract() {
    echo -n "Testing contract creation... "
    local response=$(curl -sf -X POST "${SERVICE_URL}/api/contracts" \
        -H "Content-Type: application/json" \
        -d '{
            "name": "test-contract",
            "version": "1.0.0",
            "schema": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"}
                }
            }
        }')

    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC}"
        echo "$response" | jq -r '.contractId'
        return 0
    else
        echo -e "${RED}✗${NC}"
        return 1
    fi
}

test_get_contract() {
    local contract_id=$1
    echo -n "Testing contract retrieval... "
    if curl -sf "${SERVICE_URL}/api/contracts/${contract_id}" > /dev/null; then
        echo -e "${GREEN}✓${NC}"
        return 0
    else
        echo -e "${RED}✗${NC}"
        return 1
    fi
}

test_update_contract() {
    local contract_id=$1
    echo -n "Testing contract update... "
    if curl -sf -X PUT "${SERVICE_URL}/api/contracts/${contract_id}" \
        -H "Content-Type: application/json" \
        -d '{"name": "updated-contract"}' > /dev/null; then
        echo -e "${GREEN}✓${NC}"
        return 0
    else
        echo -e "${RED}✗${NC}"
        return 1
    fi
}

test_delete_contract() {
    local contract_id=$1
    echo -n "Testing contract deletion... "
    if curl -sf -X DELETE "${SERVICE_URL}/api/contracts/${contract_id}" > /dev/null; then
        echo -e "${GREEN}✓${NC}"
        return 0
    else
        echo -e "${RED}✗${NC}"
        return 1
    fi
}

test_validation() {
    echo -n "Testing contract validation... "
    if curl -sf -X POST "${SERVICE_URL}/api/contracts/validate" \
        -H "Content-Type: application/json" \
        -d '{
            "name": "valid-contract",
            "version": "1.0.0",
            "schema": {"type": "object"}
        }' > /dev/null; then
        echo -e "${GREEN}✓${NC}"
        return 0
    else
        echo -e "${RED}✗${NC}"
        return 1
    fi
}

# Wait for service to be ready
echo "Waiting for service to be ready..."
COUNTER=0
until check_service || [ $COUNTER -eq $TIMEOUT ]; do
    sleep 1
    COUNTER=$((COUNTER + 1))
done

if [ $COUNTER -eq $TIMEOUT ]; then
    echo -e "${RED}Service did not become ready in time${NC}"
    exit 1
fi

echo ""
echo "Running verification tests..."
echo ""

# Run tests
FAILED=0

# Test CRUD operations
CONTRACT_ID=$(test_create_contract)
if [ $? -ne 0 ]; then
    FAILED=$((FAILED + 1))
else
    test_get_contract "$CONTRACT_ID" || FAILED=$((FAILED + 1))
    test_update_contract "$CONTRACT_ID" || FAILED=$((FAILED + 1))
    test_delete_contract "$CONTRACT_ID" || FAILED=$((FAILED + 1))
fi

# Test validation
test_validation || FAILED=$((FAILED + 1))

echo ""
echo "=== Summary ==="
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}$FAILED test(s) failed${NC}"
    exit 1
fi
