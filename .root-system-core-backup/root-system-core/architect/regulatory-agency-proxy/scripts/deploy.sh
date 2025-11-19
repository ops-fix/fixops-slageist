#!/bin/bash
# Regulatory Agency Proxy - Deployment Script
# Version: 1.0.0

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
NAMESPACE="${NAMESPACE:-governance}"
DEPLOYMENT_NAME="regulatory-agency-proxy"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
CONFIG_FILE="${CONFIG_FILE:-$ROOT_DIR/deployment/configs/config.yaml}"

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check kubectl
    if ! command -v kubectl &> /dev/null; then
        log_error "kubectl not found. Please install kubectl."
        exit 1
    fi
    
    # Check helm (optional)
    if ! command -v helm &> /dev/null; then
        log_warning "helm not found. Helm deployment will not be available."
    fi
    
    # Check cluster connectivity
    if ! kubectl cluster-info &> /dev/null; then
        log_error "Cannot connect to Kubernetes cluster."
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

create_namespace() {
    log_info "Creating namespace $NAMESPACE..."
    
    if kubectl get namespace "$NAMESPACE" &> /dev/null; then
        log_warning "Namespace $NAMESPACE already exists"
    else
        kubectl create namespace "$NAMESPACE"
        log_success "Namespace $NAMESPACE created"
    fi
    
    # Label namespace
    kubectl label namespace "$NAMESPACE" \
        name="$NAMESPACE" \
        tier="governance" \
        compliance="enabled" \
        --overwrite
}

create_configmaps() {
    log_info "Creating ConfigMaps..."
    
    # Create config ConfigMap
    if [ -f "$CONFIG_FILE" ]; then
        kubectl create configmap regulatory-proxy-config \
            --from-file=config.yaml="$CONFIG_FILE" \
            --namespace="$NAMESPACE" \
            --dry-run=client -o yaml | kubectl apply -f -
        log_success "Config ConfigMap created"
    else
        log_error "Config file not found: $CONFIG_FILE"
        log_error "Please copy config.example.yaml to config.yaml and customize it"
        exit 1
    fi
    
    # Create policies ConfigMap
    if [ -d "$ROOT_DIR/control-plane/policy-engine" ]; then
        kubectl create configmap regulatory-proxy-policies \
            --from-file="$ROOT_DIR/control-plane/policy-engine/policies.yaml" \
            --namespace="$NAMESPACE" \
            --dry-run=client -o yaml | kubectl apply -f -
        log_success "Policies ConfigMap created"
    fi
    
    # Create alert rules ConfigMap
    if [ -f "$ROOT_DIR/monitoring/prometheus/rules.yaml" ]; then
        kubectl apply -f "$ROOT_DIR/monitoring/prometheus/rules.yaml" \
            --namespace="$NAMESPACE"
        log_success "Alert rules ConfigMap created"
    fi
}

create_secrets() {
    log_info "Creating Secrets..."
    
    log_warning "Secrets must be created manually with actual credentials"
    log_warning "Required secrets:"
    log_warning "  - regulatory-proxy-secrets (general secrets)"
    log_warning "  - regulatory-proxy-certs (TLS certificates)"
    log_warning "  - sec-api-key (SEC API key)"
    log_warning "  - irs-client-cert (IRS client certificate)"
    log_warning "  - fda-api-key (FDA API key)"
    
    # Create placeholder secrets if they don't exist
    if ! kubectl get secret regulatory-proxy-secrets -n "$NAMESPACE" &> /dev/null; then
        kubectl create secret generic regulatory-proxy-secrets \
            --from-literal=placeholder="replace-with-actual-secrets" \
            --namespace="$NAMESPACE"
        log_warning "Placeholder secret created. Replace with actual secrets!"
    fi
}

create_rbac() {
    log_info "Creating RBAC resources..."
    
    # Create ServiceAccount
    cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ServiceAccount
metadata:
  name: regulatory-proxy-sa
  namespace: $NAMESPACE
  labels:
    app: regulatory-agency-proxy
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: regulatory-proxy-role
  namespace: $NAMESPACE
rules:
- apiGroups: [""]
  resources: ["configmaps", "secrets"]
  verbs: ["get", "list", "watch"]
- apiGroups: [""]
  resources: ["pods"]
  verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: regulatory-proxy-rolebinding
  namespace: $NAMESPACE
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: regulatory-proxy-role
subjects:
- kind: ServiceAccount
  name: regulatory-proxy-sa
  namespace: $NAMESPACE
EOF
    
    log_success "RBAC resources created"
}

deploy_application() {
    log_info "Deploying Regulatory Agency Proxy..."
    
    # Apply deployment
    kubectl apply -f "$ROOT_DIR/deployment/kubernetes/deployment.yaml" \
        --namespace="$NAMESPACE"
    
    # Apply service
    kubectl apply -f "$ROOT_DIR/deployment/kubernetes/service.yaml" \
        --namespace="$NAMESPACE"
    
    log_success "Application deployed"
}

wait_for_deployment() {
    log_info "Waiting for deployment to be ready..."
    
    kubectl wait --for=condition=available \
        --timeout=300s \
        deployment/$DEPLOYMENT_NAME \
        --namespace="$NAMESPACE"
    
    log_success "Deployment is ready"
}

verify_deployment() {
    log_info "Verifying deployment..."
    
    # Check pod status
    PODS=$(kubectl get pods -n "$NAMESPACE" -l app=regulatory-agency-proxy -o jsonpath='{.items[*].metadata.name}')
    
    if [ -z "$PODS" ]; then
        log_error "No pods found"
        exit 1
    fi
    
    log_info "Pods running:"
    for pod in $PODS; do
        STATUS=$(kubectl get pod "$pod" -n "$NAMESPACE" -o jsonpath='{.status.phase}')
        log_info "  - $pod: $STATUS"
    done
    
    # Check service
    SERVICE=$(kubectl get svc -n "$NAMESPACE" -l app=regulatory-agency-proxy -o jsonpath='{.items[0].metadata.name}')
    if [ -n "$SERVICE" ]; then
        log_success "Service $SERVICE is available"
    else
        log_error "Service not found"
        exit 1
    fi
}

show_status() {
    log_info "Deployment Status:"
    echo ""
    kubectl get all -n "$NAMESPACE" -l app=regulatory-agency-proxy
    echo ""
    log_info "To access the proxy:"
    echo "  kubectl port-forward -n $NAMESPACE svc/$DEPLOYMENT_NAME 8080:80"
    echo ""
    log_info "To view logs:"
    echo "  kubectl logs -n $NAMESPACE -l app=regulatory-agency-proxy -f"
    echo ""
    log_info "To run health check:"
    echo "  $SCRIPT_DIR/health-check.sh"
}

main() {
    log_info "Starting Regulatory Agency Proxy Deployment"
    echo ""
    
    check_prerequisites
    create_namespace
    create_configmaps
    create_secrets
    create_rbac
    deploy_application
    wait_for_deployment
    verify_deployment
    
    echo ""
    log_success "Deployment completed successfully!"
    echo ""
    
    show_status
}

# Parse command line arguments
case "${1:-}" in
    --help|-h)
        echo "Usage: $0 [OPTIONS]"
        echo ""
        echo "Options:"
        echo "  --help, -h           Show this help message"
        echo "  --namespace, -n      Kubernetes namespace (default: governance)"
        echo "  --config, -c         Path to config file"
        echo ""
        echo "Environment variables:"
        echo "  NAMESPACE            Kubernetes namespace"
        echo "  CONFIG_FILE          Path to configuration file"
        exit 0
        ;;
    --namespace|-n)
        NAMESPACE="$2"
        shift 2
        ;;
    --config|-c)
        CONFIG_FILE="$2"
        shift 2
        ;;
esac

main
