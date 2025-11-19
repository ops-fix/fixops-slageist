#!/bin/bash
# ========================================
# Cleanup All L5 Advanced Baselines
# ========================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

confirm_deletion() {
    echo -e "${YELLOW}WARNING: This will delete all L5 advanced baseline resources!${NC}"
    echo "The following namespaces will be deleted:"
    echo "  - baseline-security-compliance"
    echo "  - baseline-cicd-pipeline"
    echo "  - baseline-dynamic-policy-risk"
    echo "  - baseline-quantum-executable-orchestration"
    echo "  - baseline-global-monitoring-autonomy"
    echo ""
    read -p "Are you sure you want to proceed? (yes/no): " -r
    echo
    if [[ ! $REPLY =~ ^yes$ ]]; then
        log_info "Cleanup cancelled"
        exit 0
    fi
}

delete_namespace() {
    local namespace=$1
    
    if kubectl get namespace ${namespace} &> /dev/null; then
        log_info "Deleting namespace ${namespace}..."
        kubectl delete namespace ${namespace} --wait=true --timeout=300s
        log_info "Namespace ${namespace} deleted"
    else
        log_warn "Namespace ${namespace} not found, skipping..."
    fi
}

cleanup_cluster_resources() {
    log_info "Cleaning up cluster-level resources..."
    
    # Delete ClusterRoles
    for role in security-baseline-controller cicd-pipeline-controller \
                dynamic-policy-risk-controller quantum-executable-controller \
                global-monitoring-autonomy-controller; do
        if kubectl get clusterrole ${role} &> /dev/null; then
            log_info "Deleting ClusterRole ${role}..."
            kubectl delete clusterrole ${role}
        fi
    done
    
    # Delete ClusterRoleBindings
    for binding in security-baseline-controller cicd-pipeline-controller \
                   dynamic-policy-risk-controller quantum-executable-controller \
                   global-monitoring-autonomy-controller; do
        if kubectl get clusterrolebinding ${binding} &> /dev/null; then
            log_info "Deleting ClusterRoleBinding ${binding}..."
            kubectl delete clusterrolebinding ${binding}
        fi
    done
    
    log_info "Cluster-level resources cleanup complete"
}

main() {
    log_info "========================================="
    log_info "L5 Advanced Baselines Cleanup Script"
    log_info "========================================="
    
    # Check kubectl
    if ! command -v kubectl &> /dev/null; then
        log_error "kubectl not found. Please install kubectl."
        exit 1
    fi
    
    # Confirm deletion
    confirm_deletion
    
    # Delete namespaces (this will cascade delete all resources)
    log_info "Deleting baseline namespaces..."
    delete_namespace "baseline-security-compliance"
    delete_namespace "baseline-cicd-pipeline"
    delete_namespace "baseline-dynamic-policy-risk"
    delete_namespace "baseline-quantum-executable-orchestration"
    delete_namespace "baseline-global-monitoring-autonomy"
    
    # Cleanup cluster resources
    cleanup_cluster_resources
    
    log_info ""
    log_info "========================================="
    log_info "Cleanup complete!"
    log_info "========================================="
    log_info "All L5 advanced baseline resources have been removed"
}

# Run main function
main "$@"
