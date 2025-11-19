#!/bin/bash
# Regulatory Agency Proxy - Health Check Script
# Version: 1.0.0

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

NAMESPACE="${NAMESPACE:-governance}"
DEPLOYMENT_NAME="regulatory-agency-proxy"

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[✓]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[!]${NC} $1"; }
log_error() { echo -e "${RED}[✗]${NC} $1"; }

check_deployment() {
    log_info "Checking deployment status..."
    
    if ! kubectl get deployment "$DEPLOYMENT_NAME" -n "$NAMESPACE" &> /dev/null; then
        log_error "Deployment not found"
        return 1
    fi
    
    REPLICAS=$(kubectl get deployment "$DEPLOYMENT_NAME" -n "$NAMESPACE" -o jsonpath='{.status.replicas}')
    READY=$(kubectl get deployment "$DEPLOYMENT_NAME" -n "$NAMESPACE" -o jsonpath='{.status.readyReplicas}')
    
    if [ "$REPLICAS" == "$READY" ]; then
        log_success "Deployment healthy: $READY/$REPLICAS replicas ready"
        return 0
    else
        log_warning "Deployment unhealthy: $READY/$REPLICAS replicas ready"
        return 1
    fi
}

check_pods() {
    log_info "Checking pod status..."
    
    PODS=$(kubectl get pods -n "$NAMESPACE" -l app=regulatory-agency-proxy -o json)
    POD_COUNT=$(echo "$PODS" | jq -r '.items | length')
    
    if [ "$POD_COUNT" -eq 0 ]; then
        log_error "No pods found"
        return 1
    fi
    
    RUNNING_COUNT=$(echo "$PODS" | jq -r '[.items[] | select(.status.phase == "Running")] | length')
    
    log_info "Pods: $RUNNING_COUNT/$POD_COUNT running"
    
    echo "$PODS" | jq -r '.items[] | "\(.metadata.name): \(.status.phase)"' | while read line; do
        POD_NAME=$(echo "$line" | cut -d: -f1)
        POD_STATUS=$(echo "$line" | cut -d: -f2 | xargs)
        
        if [ "$POD_STATUS" == "Running" ]; then
            log_success "  $line"
        else
            log_warning "  $line"
        fi
    done
    
    if [ "$RUNNING_COUNT" -eq "$POD_COUNT" ]; then
        return 0
    else
        return 1
    fi
}

check_service() {
    log_info "Checking service..."
    
    if ! kubectl get svc "$DEPLOYMENT_NAME" -n "$NAMESPACE" &> /dev/null; then
        log_error "Service not found"
        return 1
    fi
    
    CLUSTER_IP=$(kubectl get svc "$DEPLOYMENT_NAME" -n "$NAMESPACE" -o jsonpath='{.spec.clusterIP}')
    log_success "Service available at: $CLUSTER_IP"
    return 0
}

check_endpoints() {
    log_info "Checking endpoints..."
    
    ENDPOINTS=$(kubectl get endpoints "$DEPLOYMENT_NAME" -n "$NAMESPACE" -o json)
    ADDRESS_COUNT=$(echo "$ENDPOINTS" | jq -r '[.subsets[]?.addresses[]?] | length')
    
    if [ "$ADDRESS_COUNT" -gt 0 ]; then
        log_success "Endpoints ready: $ADDRESS_COUNT"
        return 0
    else
        log_error "No endpoints ready"
        return 1
    fi
}

check_health_endpoint() {
    log_info "Checking HTTP health endpoints..."
    
    POD=$(kubectl get pods -n "$NAMESPACE" -l app=regulatory-agency-proxy -o jsonpath='{.items[0].metadata.name}')
    
    if [ -z "$POD" ]; then
        log_error "No pod available for health check"
        return 1
    fi
    
    # Check liveness
    if kubectl exec -n "$NAMESPACE" "$POD" -- curl -sf http://localhost:8080/health/live > /dev/null 2>&1; then
        log_success "Liveness probe: OK"
    else
        log_error "Liveness probe: FAILED"
        return 1
    fi
    
    # Check readiness
    if kubectl exec -n "$NAMESPACE" "$POD" -- curl -sf http://localhost:8080/health/ready > /dev/null 2>&1; then
        log_success "Readiness probe: OK"
    else
        log_error "Readiness probe: FAILED"
        return 1
    fi
    
    return 0
}

check_resources() {
    log_info "Checking resource usage..."
    
    kubectl top pods -n "$NAMESPACE" -l app=regulatory-agency-proxy 2>/dev/null || {
        log_warning "Metrics not available (metrics-server may not be installed)"
        return 0
    }
}

check_recent_errors() {
    log_info "Checking recent errors in logs..."
    
    ERROR_COUNT=$(kubectl logs -n "$NAMESPACE" -l app=regulatory-agency-proxy --tail=1000 --since=5m 2>/dev/null | grep -i "error" | wc -l)
    
    if [ "$ERROR_COUNT" -eq 0 ]; then
        log_success "No errors in recent logs"
    elif [ "$ERROR_COUNT" -lt 10 ]; then
        log_warning "Found $ERROR_COUNT errors in recent logs"
    else
        log_error "Found $ERROR_COUNT errors in recent logs"
        return 1
    fi
    
    return 0
}

generate_report() {
    log_info "Generating health report..."
    
    echo ""
    echo "=================================="
    echo "HEALTH CHECK SUMMARY"
    echo "=================================="
    echo "Timestamp: $(date)"
    echo "Namespace: $NAMESPACE"
    echo "Deployment: $DEPLOYMENT_NAME"
    echo ""
    
    TOTAL_CHECKS=0
    PASSED_CHECKS=0
    
    run_check() {
        local check_name="$1"
        local check_func="$2"
        
        TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
        
        if $check_func; then
            PASSED_CHECKS=$((PASSED_CHECKS + 1))
        fi
    }
    
    run_check "Deployment" check_deployment
    run_check "Pods" check_pods
    run_check "Service" check_service
    run_check "Endpoints" check_endpoints
    run_check "Health Endpoints" check_health_endpoint
    run_check "Recent Errors" check_recent_errors
    
    echo ""
    echo "=================================="
    echo "Results: $PASSED_CHECKS/$TOTAL_CHECKS checks passed"
    echo "=================================="
    
    if [ "$PASSED_CHECKS" -eq "$TOTAL_CHECKS" ]; then
        log_success "All health checks passed!"
        return 0
    else
        log_error "Some health checks failed"
        return 1
    fi
}

main() {
    echo ""
    log_info "Regulatory Agency Proxy - Health Check"
    echo ""
    
    if ! kubectl cluster-info &> /dev/null; then
        log_error "Cannot connect to Kubernetes cluster"
        exit 1
    fi
    
    generate_report
    
    EXIT_CODE=$?
    echo ""
    exit $EXIT_CODE
}

case "${1:-}" in
    --help|-h)
        echo "Usage: $0 [OPTIONS]"
        echo ""
        echo "Options:"
        echo "  --help, -h           Show this help message"
        echo "  --namespace, -n      Kubernetes namespace (default: governance)"
        echo ""
        exit 0
        ;;
    --namespace|-n)
        NAMESPACE="$2"
        ;;
esac

main
