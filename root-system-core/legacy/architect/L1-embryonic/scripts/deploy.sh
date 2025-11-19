#!/bin/bash

# L1 Embryonic 部署脚本
# 用途：一键部署 Level 1 治理平台

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 配置
NAMESPACE="${NAMESPACE:-governance-embryo}"
RELEASE_NAME="${RELEASE_NAME:-level-1-embryonic}"
HELM_CHART="./deploy/helm/level-1-embryonic"
TIMEOUT="${TIMEOUT:-600s}"

echo -e "${BLUE}🚀 Level 1 (Embryonic) 部署脚本${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 函数：打印带颜色的消息
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# 步骤 1: 检查前置条件
print_info "步骤 1/6: 检查前置条件"
echo ""

# 检查 kubectl
if ! command -v kubectl &> /dev/null; then
    print_error "kubectl 未安装"
    exit 1
fi
print_success "kubectl 已安装: $(kubectl version --client --short 2>/dev/null | head -1)"

# 检查 helm
if ! command -v helm &> /dev/null; then
    print_error "helm 未安装"
    exit 1
fi
print_success "helm 已安装: $(helm version --short)"

# 检查 Kubernetes 连接
if ! kubectl cluster-info &> /dev/null; then
    print_error "无法连接到 Kubernetes 集群"
    exit 1
fi
print_success "Kubernetes 集群连接正常"

echo ""

# 步骤 2: 创建命名空间
print_info "步骤 2/6: 创建命名空间"
if kubectl get namespace "$NAMESPACE" &> /dev/null; then
    print_warning "命名空间 $NAMESPACE 已存在"
else
    kubectl create namespace "$NAMESPACE"
    print_success "命名空间 $NAMESPACE 已创建"
fi
echo ""

# 步骤 3: 验证 Helm Chart
print_info "步骤 3/6: 验证 Helm Chart"
if [ ! -d "$HELM_CHART" ]; then
    print_error "Helm Chart 不存在: $HELM_CHART"
    exit 1
fi

helm lint "$HELM_CHART"
print_success "Helm Chart 验证通过"
echo ""

# 步骤 4: 部署 Helm Chart
print_info "步骤 4/6: 部署 Helm Chart"
print_info "Release: $RELEASE_NAME"
print_info "Namespace: $NAMESPACE"
print_info "Timeout: $TIMEOUT"
echo ""

helm upgrade --install \
    "$RELEASE_NAME" \
    "$HELM_CHART" \
    --namespace "$NAMESPACE" \
    --timeout "$TIMEOUT" \
    --wait

print_success "Helm Chart 部署完成"
echo ""

# 步骤 5: 等待 Pods 就绪
print_info "步骤 5/6: 等待 Pods 就绪"
echo ""

kubectl wait --for=condition=ready pod \
    -l app.kubernetes.io/name=level-1-embryonic \
    -n "$NAMESPACE" \
    --timeout=300s

print_success "所有 Pods 已就绪"
echo ""

# 步骤 6: 验证部署
print_info "步骤 6/6: 验证部署"
echo ""

# 检查 Pods
print_info "Pods 状态:"
kubectl get pods -n "$NAMESPACE" -l app.kubernetes.io/name=level-1-embryonic
echo ""

# 检查 Services
print_info "Services:"
kubectl get svc -n "$NAMESPACE"
echo ""

# 测试健康检查
print_info "测试健康检查..."
if kubectl exec -n "$NAMESPACE" deployment/canonical-engine -- wget -q -O- http://localhost:8080/health &> /dev/null; then
    print_success "健康检查通过"
else
    print_warning "健康检查失败（可能需要等待）"
fi
echo ""

# 完成
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 Level 1 (Embryonic) 部署成功！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

print_info "快速命令:"
echo "  查看 Pods:    kubectl get pods -n $NAMESPACE"
echo "  查看日志:     kubectl logs -n $NAMESPACE -l app=canonical-engine"
echo "  端口转发:     kubectl port-forward -n $NAMESPACE svc/canonical-engine 8080:8080"
echo "  健康检查:     curl http://localhost:8080/health"
echo "  查看指标:     curl http://localhost:8081/metrics"
echo ""

print_info "升级到 L2:"
echo "  ./scripts/L1-L2-upgrade.sh --check"
echo ""

print_warning "注意: 确保 Prometheus 已安装用于指标收集"
