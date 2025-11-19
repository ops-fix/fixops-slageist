#!/usr/bin/env bash
################################################################################
# Integration Test for Naming Governance System
# Purpose: End-to-end test of naming governance workflows
################################################################################

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

PASSED_TESTS=0
FAILED_TESTS=0

echo "========================================="
echo "  Naming Governance Integration Tests"
echo "========================================="
echo ""

# Test helper function
run_test() {
    local test_name=$1
    local test_function=$2

    echo -n "Testing: $test_name... "

    if $test_function; then
        echo -e "${GREEN}✓ PASS${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        return 0
    else
        echo -e "${RED}✗ FAIL${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
        return 1
    fi
}

# Test 1: Check all scripts are executable
test_scripts_executable() {
    for script in "$ROOT_DIR"/scripts/remediation/*.sh "$ROOT_DIR"/scripts/naming/*.sh; do
        if [ ! -x "$script" ]; then
            return 1
        fi
    done
    return 0
}

# Test 2: OPA policy tests
test_opa_policies() {
    if ! command -v opa &> /dev/null; then
        echo "(OPA not installed, skipping)"
        return 0
    fi

    cd "$ROOT_DIR/.config/conftest/policies"
    opa test . &> /dev/null
    return $?
}

# Test 3: Suggest name script
test_suggest_name() {
    local suggested=$("$ROOT_DIR/scripts/naming/suggest-name.sh" deployment myapp prod)
    [[ $suggested == "prod-myapp-deploy-v1.0.0" ]]
}

# Test 4: Check required directories exist
test_directories_exist() {
    local required_dirs=(
        "scripts/remediation"
        "scripts/naming"
        ".config/conftest/policies"
        "08-observability/prometheus"
        "08-observability/grafana"
        "13-testing"
    )

    for dir in "${required_dirs[@]}"; do
        if [ ! -d "$ROOT_DIR/$dir" ]; then
            return 1
        fi
    done
    return 0
}

# Test 5: Conftest policy file exists
test_conftest_policy_exists() {
    [ -f "$ROOT_DIR/.config/conftest/policies/naming_policy.rego" ]
}

# Test 6: Prometheus rules exist
test_prometheus_rules_exist() {
    [ -f "$ROOT_DIR/08-observability/prometheus/rules/naming-convention-alerts.yaml" ]
}

# Run all tests
run_test "Scripts are executable" test_scripts_executable
run_test "OPA policies pass tests" test_opa_policies
run_test "Name suggestion script works" test_suggest_name
run_test "Required directories exist" test_directories_exist
run_test "Conftest policy exists" test_conftest_policy_exists
run_test "Prometheus rules exist" test_prometheus_rules_exist

# Summary
echo ""
echo "========================================="
echo "  Test Summary"
echo "========================================="
echo -e "Total Tests: $((PASSED_TESTS + FAILED_TESTS))"
echo -e "Passed:      ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed:      ${RED}$FAILED_TESTS${NC}"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi
