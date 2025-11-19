#!/bin/bash
# Level 1 胚胎期部署前环境检查脚本
# 用途：确保集群环境满足 Level 1 部署的所有前提条件

set -euo pipefail

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查结果统计
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0
WARNING_CHECKS=0

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
    ((PASSED_CHECKS++))
}

log_warn() {
    echo -e "${YELLOW}[⚠]${NC} $1"
    ((WARNING_CHECKS++))
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
    ((FAILED_CHECKS++))
}

# 分隔线
print_separator() {
    echo "=================================================================="
}

echo ""
print_separator
log_info "🔍 Level 1 胚胎期部署检查开始..."
print_separator
echo ""

# ============================================
# 1. Kubernetes 集群检查
# ============================================
log_info "📋 检查 1: Kubernetes 集群连接性"
((TOTAL_CHECKS++))

if kubectl cluster-info > /dev/null 2>&1; then
    KUBE_VERSION=$(kubectl version --short 2>/dev/null | grep Server | awk '{print $3}' || echo "unknown")
    log_success "Kubernetes 集群连接正常 (版本: $KUBE_VERSION)"

    # 检查版本要求 (>= 1.28)
    ((TOTAL_CHECKS++))
    if [[ "$KUBE_VERSION" == v1.2[89]* ]] || [[ "$KUBE_VERSION" == v1.3* ]]; then
        log_success "Kubernetes 版本满足要求 (>= 1.28)"
    else
        log_warn "Kubernetes 版本可能不满足要求 (建议 >= 1.28，当前: $KUBE_VERSION)"
    fi
else
    log_error "Kubernetes 集群连接失败 - 请检查 kubeconfig 配置"
    exit 1
fi

# ============================================
# 2. 资源可用性检查
# ============================================
log_info "📋 检查 2: 集群资源可用性"

# CPU 检查
((TOTAL_CHECKS++))
TOTAL_CPU=$(kubectl top nodes --no-headers 2>/dev/null | awk '{sum += $2} END {gsub(/[^0-9]/, "", sum); print sum}' || echo "0")
USED_CPU=$(kubectl top nodes --no-headers 2>/dev/null | awk '{sum += $3} END {gsub(/[^0-9]/, "", sum); print sum}' || echo "0")

if [[ "$TOTAL_CPU" == "0" ]]; then
    log_warn "无法获取节点 CPU 信息 (可能需要安装 metrics-server)"
else
    AVAILABLE_CPU=$((TOTAL_CPU - USED_CPU))
    log_info "可用 CPU: ${AVAILABLE_CPU}m / ${TOTAL_CPU}m"

    # Level 1 需要至少 2000m (2 cores)
    if [[ $AVAILABLE_CPU -ge 2000 ]]; then
        log_success "CPU 资源充足 (需要 >= 2000m)"
    else
        log_error "CPU 资源不足 (需要 >= 2000m, 当前可用: ${AVAILABLE_CPU}m)"
    fi
fi

# 内存检查
((TOTAL_CHECKS++))
TOTAL_MEM=$(kubectl top nodes --no-headers 2>/dev/null | awk '{sum += $4} END {gsub(/[^0-9]/, "", sum); print sum}' || echo "0")
USED_MEM=$(kubectl top nodes --no-headers 2>/dev/null | awk '{sum += $5} END {gsub(/[^0-9]/, "", sum); print sum}' || echo "0")

if [[ "$TOTAL_MEM" == "0" ]]; then
    log_warn "无法获取节点内存信息"
else
    AVAILABLE_MEM=$((TOTAL_MEM - USED_MEM))
    log_info "可用内存: ${AVAILABLE_MEM}Mi / ${TOTAL_MEM}Mi"

    # Level 1 需要至少 4Gi (4096Mi)
    if [[ $AVAILABLE_MEM -ge 4096 ]]; then
        log_success "内存资源充足 (需要 >= 4Gi)"
    else
        log_error "内存资源不足 (需要 >= 4096Mi, 当前可用: ${AVAILABLE_MEM}Mi)"
    fi
fi

# 存储检查
((TOTAL_CHECKS++))
STORAGE_CLASSES=$(kubectl get storageclass --no-headers 2>/dev/null | wc -l || echo "0")
if [[ $STORAGE_CLASSES -gt 0 ]]; then
    log_success "存储类可用 (发现 $STORAGE_CLASSES 个 StorageClass)"
    kubectl get storageclass --no-headers | awk '{print "  - " $1 " (provisioner: " $2 ")"}'
else
    log_error "未发现可用的 StorageClass - Level 1 需要持久化存储"
fi

# ============================================
# 3. 必要组件检查
# ============================================
log_info "📋 检查 3: 必要命令行工具"

TOOLS=("helm" "kubectl" "docker" "git")
for tool in "${TOOLS[@]}"; do
    ((TOTAL_CHECKS++))
    if command -v "$tool" >/dev/null 2>&1; then
        VERSION=$($tool version --short 2>/dev/null | head -1 || $tool --version 2>/dev/null | head -1 || echo "installed")
        log_success "$tool 已安装 ($VERSION)"
    else
        log_error "$tool 未安装 - 这是部署所必需的工具"
    fi
done

# ============================================
# 4. 网络连接检查
# ============================================
log_info "📋 检查 4: 外部网络连接"

# Docker Hub
((TOTAL_CHECKS++))
if timeout 5 curl -s https://registry.hub.docker.com > /dev/null 2>&1; then
    log_success "Docker Hub 连接正常"
else
    log_warn "Docker Hub 连接异常 - 可能影响镜像拉取"
fi

# GitHub
((TOTAL_CHECKS++))
if timeout 5 curl -s https://github.com > /dev/null 2>&1; then
    log_success "GitHub 连接正常"
else
    log_warn "GitHub 连接异常"
fi

# Kubernetes API
((TOTAL_CHECKS++))
if kubectl get nodes > /dev/null 2>&1; then
    log_success "Kubernetes API Server 连接正常"
else
    log_error "Kubernetes API Server 连接失败"
fi

# ============================================
# 5. RBAC 权限检查
# ============================================
log_info "📋 检查 5: RBAC 权限"

REQUIRED_PERMISSIONS=(
    "create:deployments"
    "create:services"
    "create:configmaps"
    "create:secrets"
    "create:serviceaccounts"
    "create:roles"
    "create:rolebindings"
)

for permission in "${REQUIRED_PERMISSIONS[@]}"; do
    ((TOTAL_CHECKS++))
    ACTION=$(echo "$permission" | cut -d: -f1)
    RESOURCE=$(echo "$permission" | cut -d: -f2)

    if kubectl auth can-i "$ACTION" "$RESOURCE" > /dev/null 2>&1; then
        log_success "权限检查通过: $ACTION $RESOURCE"
    else
        log_error "权限不足: 无法 $ACTION $RESOURCE"
    fi
done

# ============================================
# 6. 端口可用性检查
# ============================================
log_info "📋 检查 6: 关键端口可用性"

REQUIRED_PORTS=(
    "8080:Canonical Engine HTTP"
    "8081:Canonical Engine Metrics"
    "8082:Schema Validator HTTP"
    "8083:Policy Enforcer HTTP"
    "8084:Gate Execution Engine HTTP"
    "8085:Provenance Manager HTTP"
)

for port_info in "${REQUIRED_PORTS[@]}"; do
    ((TOTAL_CHECKS++))
    PORT=$(echo "$port_info" | cut -d: -f1)
    DESC=$(echo "$port_info" | cut -d: -f2-)

    # 检查端口是否被占用（在集群内部）
    SERVICES_USING_PORT=$(kubectl get services --all-namespaces -o json 2>/dev/null | \
        jq -r ".items[] | select(.spec.ports[]?.port == $PORT) | .metadata.name" 2>/dev/null | wc -l || echo "0")

    if [[ $SERVICES_USING_PORT -eq 0 ]]; then
        log_success "端口 $PORT 可用 ($DESC)"
    else
        log_warn "端口 $PORT 已被占用 ($DESC) - 可能需要调整配置"
    fi
done

# ============================================
# 7. DNS 解析检查
# ============================================
log_info "📋 检查 7: 集群 DNS"

((TOTAL_CHECKS++))
DNS_PODS=$(kubectl get pods -n kube-system -l k8s-app=kube-dns -o name 2>/dev/null | wc -l || echo "0")
COREDNS_PODS=$(kubectl get pods -n kube-system -l k8s-app=kube-dns -o name 2>/dev/null | wc -l || \
               kubectl get pods -n kube-system -l k8s-app=coredns -o name 2>/dev/null | wc -l || echo "0")

if [[ $COREDNS_PODS -gt 0 ]]; then
    log_success "集群 DNS (CoreDNS) 运行正常 ($COREDNS_PODS pods)"
else
    log_error "集群 DNS 未运行 - 这将导致服务发现失败"
fi

# ============================================
# 8. Namespace 检查
# ============================================
log_info "📋 检查 8: 目标 Namespace"

((TOTAL_CHECKS++))
TARGET_NAMESPACE="${GOVERNANCE_NAMESPACE:-governance-embryo}"

if kubectl get namespace "$TARGET_NAMESPACE" > /dev/null 2>&1; then
    log_warn "Namespace '$TARGET_NAMESPACE' 已存在 - 如果需要全新部署，请先删除"
else
    log_success "Namespace '$TARGET_NAMESPACE' 不存在 - 可以创建新部署"
fi

# ============================================
# 9. 镜像仓库访问检查
# ============================================
log_info "📋 检查 9: 容器镜像仓库访问"

((TOTAL_CHECKS++))
IMAGE_REGISTRY="${IMAGE_REGISTRY:-docker.io}"

if docker info > /dev/null 2>&1; then
    if docker pull alpine:latest > /dev/null 2>&1; then
        log_success "容器镜像拉取测试成功 (使用 alpine:latest)"
        docker rmi alpine:latest > /dev/null 2>&1 || true
    else
        log_warn "容器镜像拉取测试失败 - 请检查 Docker 配置和网络"
    fi
else
    log_warn "无法访问 Docker daemon - 跳过镜像拉取测试"
fi

# ============================================
# 10. CRD 支持检查
# ============================================
log_info "📋 检查 10: CustomResourceDefinition (CRD) 支持"

((TOTAL_CHECKS++))
if kubectl api-resources | grep -q "customresourcedefinitions"; then
    log_success "集群支持 CRD"
else
    log_error "集群不支持 CRD - Level 1 需要 CRD 支持"
fi

# ============================================
# 汇总报告
# ============================================
echo ""
print_separator
log_info "📊 检查结果汇总"
print_separator

echo ""
echo "总检查项: $TOTAL_CHECKS"
echo -e "${GREEN}✓ 通过: $PASSED_CHECKS${NC}"
echo -e "${YELLOW}⚠ 警告: $WARNING_CHECKS${NC}"
echo -e "${RED}✗ 失败: $FAILED_CHECKS${NC}"
echo ""

# 计算通过率
if [[ $TOTAL_CHECKS -gt 0 ]]; then
    PASS_RATE=$((PASSED_CHECKS * 100 / TOTAL_CHECKS))
    echo "通过率: ${PASS_RATE}%"
else
    PASS_RATE=0
fi

print_separator

# 部署建议
echo ""
if [[ $FAILED_CHECKS -eq 0 ]] && [[ $WARNING_CHECKS -eq 0 ]]; then
    echo -e "${GREEN}🎉 所有检查通过！环境已准备好部署 Level 1 胚胎期${NC}"
    exit 0
elif [[ $FAILED_CHECKS -eq 0 ]]; then
    echo -e "${YELLOW}⚠️  有 $WARNING_CHECKS 个警告，但可以继续部署${NC}"
    echo "建议先解决警告项以确保最佳运行状态"
    exit 0
else
    echo -e "${RED}❌ 有 $FAILED_CHECKS 个关键问题，不建议继续部署${NC}"
    echo "请先解决所有失败项，然后重新运行此检查脚本"
    exit 1
fi
