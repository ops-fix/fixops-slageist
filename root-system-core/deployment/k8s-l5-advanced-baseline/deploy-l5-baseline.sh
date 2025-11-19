#!/usr/bin/env bash
#
# deploy-l5-baseline.sh
#
# Description: Deploy L5 Advanced Baseline for Security, CI/CD, and Autonomy
# This script automates the deployment of the L5 Advanced Baseline including
# security policies, CI/CD automation, autonomy capabilities, and observability
# configuration to a Kubernetes cluster.
#
# Usage: ./deploy-l5-baseline.sh
# Requirements: kubectl, cluster admin access

set -euo pipefail

# Color definitions
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
NAMESPACE="intelligent-hyperautomation-l5-advanced"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}L5 Advanced Baseline Deployment${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Function to print status
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    print_info "Checking prerequisites..."
    
    if ! command -v kubectl &> /dev/null; then
        print_error "kubectl not found. Please install kubectl."
        exit 1
    fi
    
    if ! kubectl cluster-info &> /dev/null; then
        print_error "Cannot connect to Kubernetes cluster."
        exit 1
    fi
    
    print_status "Prerequisites check passed"
}

# Deploy namespace and basic resources
deploy_namespace() {
    print_info "Deploying namespace and resource quotas..."
    kubectl apply -f "${SCRIPT_DIR}/namespace.yaml"
    print_status "Namespace deployed"
}

# Deploy security policies
deploy_security() {
    print_info "Deploying advanced security policies..."
    kubectl apply -f "${SCRIPT_DIR}/advanced-security-policies.yaml"
    print_status "Security policies deployed"
}

# Deploy CI/CD automation
deploy_cicd() {
    print_info "Deploying CI/CD automation policies..."
    kubectl apply -f "${SCRIPT_DIR}/cicd-automation-policies.yaml"
    print_status "CI/CD automation deployed"
}

# Deploy autonomy and self-healing
deploy_autonomy() {
    print_info "Deploying autonomy and self-healing policies..."
    kubectl apply -f "${SCRIPT_DIR}/autonomy-self-healing.yaml"
    print_status "Autonomy policies deployed"
}

# Deploy observability
deploy_observability() {
    print_info "Deploying advanced observability configuration..."
    kubectl apply -f "${SCRIPT_DIR}/advanced-observability.yaml"
    print_status "Observability deployed"
}

# Verify deployment
verify_deployment() {
    print_info "Verifying deployment..."
    
    # Check namespace
    if kubectl get namespace "${NAMESPACE}" &> /dev/null; then
        print_status "Namespace verified"
    else
        print_error "Namespace verification failed"
        exit 1
    fi
    
    # Check resources
    local resources=(
        "configmap/l5-advanced-security-config"
        "configmap/l5-cicd-automation-config"
        "configmap/l5-autonomy-config"
        "configmap/l5-observability-config"
    )
    
    for resource in "${resources[@]}"; do
        if kubectl get "${resource}" -n "${NAMESPACE}" &> /dev/null; then
            print_status "Resource ${resource} verified"
        else
            print_error "Resource ${resource} not found"
        fi
    done
    
    print_status "Deployment verification completed"
}

# Display summary
display_summary() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${GREEN}L5 Advanced Baseline Deployed${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""
    echo -e "${YELLOW}Namespace:${NC} ${NAMESPACE}"
    echo -e "${YELLOW}Components Deployed:${NC}"
    echo "  • Advanced Security Policies"
    echo "  • CI/CD Automation"
    echo "  • Autonomy & Self-Healing"
    echo "  • Comprehensive Observability"
    echo ""
    echo -e "${YELLOW}Next Steps:${NC}"
    echo "  1. Review deployed resources: kubectl get all -n ${NAMESPACE}"
    echo "  2. Check configmaps: kubectl get configmap -n ${NAMESPACE}"
    echo "  3. Verify network policies: kubectl get networkpolicy -n ${NAMESPACE}"
    echo "  4. Run validation script: ./scripts/validate-l5-baseline.sh"
    echo ""
}

# Main deployment flow
main() {
    check_prerequisites
    deploy_namespace
    sleep 2
    deploy_security
    deploy_cicd
    deploy_autonomy
    deploy_observability
    sleep 3
    verify_deployment
    display_summary
}

# Run deployment
main "$@"
