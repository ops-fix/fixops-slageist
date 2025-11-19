#!/usr/bin/env bash
#
# validate-l5-baseline.sh
#
# Description: Validate L5 Advanced Baseline deployment
# This script performs comprehensive validation of the L5 Advanced Baseline
# deployment including namespace, security policies, CI/CD configuration,
# autonomy settings, and observability components.
#
# Usage: ./validate-l5-baseline.sh
# Requirements: kubectl, access to the L5 namespace

set -euo pipefail

# Color definitions
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

NAMESPACE="intelligent-hyperautomation-l5-advanced"
VALIDATION_PASSED=true

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}L5 Advanced Baseline Validation${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Function to print validation result
validate_pass() {
    echo -e "${GREEN}✓${NC} $1"
}

validate_fail() {
    echo -e "${RED}✗${NC} $1"
    VALIDATION_PASSED=false
}

validate_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

# Validate namespace exists
validate_namespace() {
    validate_info "Validating namespace..."
    if kubectl get namespace "${NAMESPACE}" &> /dev/null; then
        validate_pass "Namespace exists"
    else
        validate_fail "Namespace does not exist"
    fi
}

# Validate resource quotas
validate_quotas() {
    validate_info "Validating resource quotas..."
    if kubectl get resourcequota l5-advanced-quota -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "Resource quota configured"
    else
        validate_fail "Resource quota not found"
    fi
}

# Validate security policies
validate_security() {
    validate_info "Validating security policies..."
    
    # Check network policies
    if kubectl get networkpolicy l5-advanced-default-deny-all -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "Default deny network policy exists"
    else
        validate_fail "Default deny network policy missing"
    fi
    
    # Check service account
    if kubectl get serviceaccount l5-advanced-sa -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "Service account configured"
    else
        validate_fail "Service account missing"
    fi
    
    # Check RBAC
    if kubectl get role l5-advanced-role -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "RBAC role configured"
    else
        validate_fail "RBAC role missing"
    fi
}

# Validate CI/CD configuration
validate_cicd() {
    validate_info "Validating CI/CD configuration..."
    if kubectl get configmap l5-cicd-automation-config -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "CI/CD automation config exists"
    else
        validate_fail "CI/CD automation config missing"
    fi
    
    if kubectl get configmap l5-cicd-quality-gates -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "CI/CD quality gates configured"
    else
        validate_fail "CI/CD quality gates missing"
    fi
    
    # Note: l5-cicd-credentials-template is a template and should not be validated
    validate_info "CI/CD credentials: Use sealed secrets or external secrets in production"
}

# Validate autonomy configuration
validate_autonomy() {
    validate_info "Validating autonomy configuration..."
    if kubectl get configmap l5-autonomy-config -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "Autonomy config exists"
    else
        validate_fail "Autonomy config missing"
    fi
    
    if kubectl get configmap l5-self-healing-rules -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "Self-healing rules configured"
    else
        validate_fail "Self-healing rules missing"
    fi
}

# Validate observability
validate_observability() {
    validate_info "Validating observability configuration..."
    if kubectl get configmap l5-observability-config -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "Observability config exists"
    else
        validate_fail "Observability config missing"
    fi
    
    if kubectl get configmap l5-monitoring-dashboards -n "${NAMESPACE}" &> /dev/null; then
        validate_pass "Monitoring dashboards configured"
    else
        validate_fail "Monitoring dashboards missing"
    fi
}

# Display validation summary
display_summary() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    if [ "$VALIDATION_PASSED" = true ]; then
        echo -e "${GREEN}Validation Passed${NC}"
        echo -e "${BLUE}========================================${NC}"
        echo ""
        echo -e "${GREEN}All L5 Advanced Baseline validations passed successfully.${NC}"
        echo ""
        exit 0
    else
        echo -e "${RED}Validation Failed${NC}"
        echo -e "${BLUE}========================================${NC}"
        echo ""
        echo -e "${RED}Some L5 Advanced Baseline validations failed.${NC}"
        echo -e "${YELLOW}Please review the errors above and fix the issues.${NC}"
        echo ""
        exit 1
    fi
}

# Main validation flow
main() {
    validate_namespace
    validate_quotas
    validate_security
    validate_cicd
    validate_autonomy
    validate_observability
    display_summary
}

# Run validation
main "$@"
