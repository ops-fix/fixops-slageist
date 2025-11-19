#!/usr/bin/env bash

# ╔═══════════════════════════════════════════════════════════════════════╗
# ║ fixops-slageist - Kubernetes 操作助手                                  ║
# ║ Kubernetes Operations Helper                                          ║
# ║ 執行 Kubernetes 擴容和其他操作                                         ║
# ╚═══════════════════════════════════════════════════════════════════════╝

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$PROJECT_ROOT/.env"

# Load environment configuration
if [ -f "$ENV_FILE" ]; then
    set -a
    source "$ENV_FILE"
    set +a
fi

# 顏色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[K8S]${NC} $*" >&2; }
log_success() { echo -e "${GREEN}[K8S_OK]${NC} $*" >&2; }
log_warning() { echo -e "${YELLOW}[K8S_WARN]${NC} $*" >&2; }
log_error() { echo -e "${RED}[K8S_ERROR]${NC} $*" >&2; }

# 檢查 kubectl 是否可用
check_kubectl() {
    if ! command -v kubectl &> /dev/null; then
        log_error "kubectl not found"
        return 1
    fi
    
    # 檢查是否有可用的 context
    if ! kubectl config current-context &> /dev/null; then
        log_error "No Kubernetes context configured"
        return 1
    fi
    
    return 0
}

# 獲取當前副本數
get_current_replicas() {
    local deployment=$1
    local namespace=${2:-${KUBE_NAMESPACE:-default}}
    
    if ! check_kubectl; then
        return 1
    fi
    
    kubectl get deployment "$deployment" -n "$namespace" -o jsonpath='{.spec.replicas}' 2>/dev/null || echo "0"
}

# 擴容部署
scale_deployment() {
    local deployment=$1
    local target_replicas=$2
    local namespace=${3:-${KUBE_NAMESPACE:-default}}
    local context=${KUBE_CONTEXT:-}
    
    if ! check_kubectl; then
        log_error "Kubernetes not available, cannot scale"
        return 1
    fi
    
    log_info "Scaling deployment $deployment to $target_replicas replicas..."
    
    local kubectl_cmd="kubectl scale deployment $deployment --replicas=$target_replicas -n $namespace"
    
    if [ -n "$context" ] && [ "$context" != "none" ]; then
        kubectl_cmd="$kubectl_cmd --context=$context"
    fi
    
    if $kubectl_cmd 2>&1; then
        log_success "Successfully scaled $deployment to $target_replicas replicas"
        
        # 等待副本就緒
        log_info "Waiting for pods to be ready..."
        if kubectl wait --for=condition=ready pod -l app="$deployment" -n "$namespace" --timeout=60s 2>&1; then
            log_success "All pods are ready"
            return 0
        else
            log_warning "Some pods may not be ready yet"
            return 0
        fi
    else
        log_error "Failed to scale deployment"
        return 1
    fi
}

# 獲取部署狀態
get_deployment_status() {
    local deployment=$1
    local namespace=${2:-${KUBE_NAMESPACE:-default}}
    
    if ! check_kubectl; then
        echo "unavailable"
        return 1
    fi
    
    kubectl get deployment "$deployment" -n "$namespace" -o json 2>/dev/null | jq -r '.status.conditions[] | select(.type=="Available") | .status' 2>/dev/null || echo "Unknown"
}

# 列出所有部署
list_deployments() {
    local namespace=${1:-${KUBE_NAMESPACE:-default}}
    
    if ! check_kubectl; then
        log_error "Kubernetes not available"
        return 1
    fi
    
    log_info "Deployments in namespace $namespace:"
    kubectl get deployments -n "$namespace" -o wide 2>&1 || {
        log_error "Failed to list deployments"
        return 1
    }
}

# 主函數
main() {
    local action=${1:-help}
    
    case "$action" in
        scale)
            if [ $# -lt 3 ]; then
                log_error "Usage: $0 scale <deployment> <replicas> [namespace]"
                exit 1
            fi
            scale_deployment "$2" "$3" "${4:-}"
            ;;
        get-replicas)
            if [ $# -lt 2 ]; then
                log_error "Usage: $0 get-replicas <deployment> [namespace]"
                exit 1
            fi
            get_current_replicas "$2" "${3:-}"
            ;;
        status)
            if [ $# -lt 2 ]; then
                log_error "Usage: $0 status <deployment> [namespace]"
                exit 1
            fi
            get_deployment_status "$2" "${3:-}"
            ;;
        list)
            list_deployments "${2:-}"
            ;;
        check)
            if check_kubectl; then
                log_success "Kubernetes is available"
                log_info "Context: $(kubectl config current-context 2>/dev/null || echo 'none')"
                log_info "Namespace: ${KUBE_NAMESPACE:-default}"
                exit 0
            else
                log_error "Kubernetes is not available"
                exit 1
            fi
            ;;
        help|*)
            echo "FixOpsSLAgeist Kubernetes Operations Helper"
            echo ""
            echo "Usage: $0 <action> [arguments]"
            echo ""
            echo "Actions:"
            echo "  scale <deployment> <replicas> [namespace]  - Scale a deployment"
            echo "  get-replicas <deployment> [namespace]      - Get current replica count"
            echo "  status <deployment> [namespace]            - Get deployment status"
            echo "  list [namespace]                           - List all deployments"
            echo "  check                                      - Check Kubernetes availability"
            echo "  help                                       - Show this help"
            echo ""
            echo "Environment:"
            echo "  KUBE_CONTEXT:   ${KUBE_CONTEXT:-not set}"
            echo "  KUBE_NAMESPACE: ${KUBE_NAMESPACE:-default}"
            ;;
    esac
}

main "$@"
