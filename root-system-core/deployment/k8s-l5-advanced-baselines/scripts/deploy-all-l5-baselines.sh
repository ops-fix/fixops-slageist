#!/bin/bash
# ========================================
# Deploy All L5 Advanced Baselines
# ========================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE_DIR="$(dirname "$SCRIPT_DIR")"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    if ! command -v kubectl &> /dev/null; then
        log_error "kubectl not found. Please install kubectl."
        exit 1
    fi
    
    if ! kubectl cluster-info &> /dev/null; then
        log_error "Cannot connect to Kubernetes cluster. Please configure kubectl."
        exit 1
    fi
    
    log_info "Prerequisites check passed"
}

deploy_baseline() {
    local baseline_name=$1
    local yaml_file=$2
    
    log_info "Deploying ${baseline_name}..."
    
    if kubectl apply -f "${yaml_file}"; then
        log_info "${baseline_name} deployed successfully"
        return 0
    else
        log_error "${baseline_name} deployment failed"
        return 1
    fi
}

wait_for_deployment() {
    local namespace=$1
    local deployment=$2
    local timeout=${3:-300}
    
    log_info "Waiting for deployment ${deployment} in namespace ${namespace} to be ready..."
    
    if kubectl wait --for=condition=available --timeout=${timeout}s \
        deployment/${deployment} -n ${namespace} 2>/dev/null; then
        log_info "Deployment ${deployment} is ready"
        return 0
    else
        log_warn "Deployment ${deployment} did not become ready within ${timeout}s"
        return 1
    fi
}

verify_deployment() {
    local namespace=$1
    
    log_info "Verifying deployment in namespace ${namespace}..."
    
    # Check namespace
    if ! kubectl get namespace ${namespace} &> /dev/null; then
        log_error "Namespace ${namespace} not found"
        return 1
    fi
    
    # Check pods
    local pod_count=$(kubectl get pods -n ${namespace} --no-headers 2>/dev/null | wc -l)
    if [ ${pod_count} -eq 0 ]; then
        log_warn "No pods found in namespace ${namespace}"
        return 1
    fi
    
    # Check deployments
    local ready_deployments=$(kubectl get deployments -n ${namespace} --no-headers 2>/dev/null | \
        awk '{if ($2==$4) print $1}' | wc -l)
    local total_deployments=$(kubectl get deployments -n ${namespace} --no-headers 2>/dev/null | wc -l)
    
    log_info "Deployments ready: ${ready_deployments}/${total_deployments}"
    
    if [ ${ready_deployments} -eq ${total_deployments} ] && [ ${total_deployments} -gt 0 ]; then
        log_info "All deployments in ${namespace} are ready"
        return 0
    else
        log_warn "Not all deployments in ${namespace} are ready"
        return 1
    fi
}

main() {
    log_info "========================================="
    log_info "L5 Advanced Baselines Deployment Script"
    log_info "========================================="
    
    check_prerequisites
    
    # Deploy baselines in order
    log_info "Starting deployment of 5 advanced baselines..."
    
    # 1. Security Compliance Baseline
    log_info ""
    log_info "=== 1/5: Security Compliance Baseline ==="
    deploy_baseline "Security Compliance" \
        "${BASE_DIR}/security-compliance/baseline-security-compliance.yaml"
    
    # 2. CI/CD Pipeline Baseline
    log_info ""
    log_info "=== 2/5: CI/CD Pipeline Baseline ==="
    deploy_baseline "CI/CD Pipeline" \
        "${BASE_DIR}/cicd-pipeline/baseline-cicd-pipeline.yaml"
    
    # 3. Dynamic Policy Risk Baseline (if file exists)
    log_info ""
    log_info "=== 3/5: Dynamic Policy Risk Baseline ==="
    if [ -f "${BASE_DIR}/dynamic-policy-risk/baseline-dynamic-policy-risk.yaml" ]; then
        deploy_baseline "Dynamic Policy Risk" \
            "${BASE_DIR}/dynamic-policy-risk/baseline-dynamic-policy-risk.yaml"
    else
        log_warn "Dynamic Policy Risk baseline file not found, skipping..."
    fi
    
    # 4. Quantum Executable Orchestration Baseline (if file exists)
    log_info ""
    log_info "=== 4/5: Quantum Executable Orchestration Baseline ==="
    if [ -f "${BASE_DIR}/quantum-executable-orchestration/baseline-quantum-executable-orchestration.yaml" ]; then
        deploy_baseline "Quantum Executable Orchestration" \
            "${BASE_DIR}/quantum-executable-orchestration/baseline-quantum-executable-orchestration.yaml"
    else
        log_warn "Quantum Executable Orchestration baseline file not found, skipping..."
    fi
    
    # 5. Global Monitoring Autonomy Baseline (if file exists)
    log_info ""
    log_info "=== 5/5: Global Monitoring Autonomy Baseline ==="
    if [ -f "${BASE_DIR}/global-monitoring-autonomy/baseline-global-monitoring-autonomy.yaml" ]; then
        deploy_baseline "Global Monitoring Autonomy" \
            "${BASE_DIR}/global-monitoring-autonomy/baseline-global-monitoring-autonomy.yaml"
    else
        log_warn "Global Monitoring Autonomy baseline file not found, skipping..."
    fi
    
    # Wait for deployments to be ready
    log_info ""
    log_info "========================================="
    log_info "Waiting for deployments to be ready..."
    log_info "========================================="
    
    wait_for_deployment "baseline-security-compliance" "security-baseline-controller" 300
    wait_for_deployment "baseline-cicd-pipeline" "cicd-pipeline-controller" 300
    
    # Verify deployments
    log_info ""
    log_info "========================================="
    log_info "Verifying deployments..."
    log_info "========================================="
    
    verify_deployment "baseline-security-compliance"
    verify_deployment "baseline-cicd-pipeline"
    
    # Summary
    log_info ""
    log_info "========================================="
    log_info "Deployment Summary"
    log_info "========================================="
    
    log_info "Deployed baselines:"
    kubectl get namespaces | grep "baseline-" || log_warn "No baseline namespaces found"
    
    log_info ""
    log_info "Deployment complete!"
    log_info "Use 'kubectl get all -n <namespace>' to check resources in each baseline"
    log_info "Use './scripts/verify-l5-baselines.sh' to verify all deployments"
}

# Run main function
main "$@"
