#!/bin/bash

# L1 Embryonic 健康检查脚本
# 用途：检查所有组件的健康状态

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 配置
NAMESPACE="${NAMESPACE:-governance-embryo}"
VERBOSE="${1:-}"

echo -e "${BLUE}🏥 Level 1 (Embryonic) 健康检查${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 函数
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# 初始化计数器
total_checks=0
passed_checks=0
failed_checks=0
warnings=0

# 检查函数
check() {
    local name=$1
    local command=$2

    ((total_checks++))

    if eval "$command" &> /dev/null; then
        print_success "$name"
        ((passed_checks++))
        return 0
    else
        print_error "$name"
        ((failed_checks++))
        return 1
    fi
}

# 1. 检查命名空间
print_info "检查命名空间..."
check "命名空间 $NAMESPACE 存在" "kubectl get namespace $NAMESPACE"
echo ""

# 2. 检查 Pods
print_info "检查 Pods 状态..."
pods=$(kubectl get pods -n "$NAMESPACE" -l app.kubernetes.io/name=level-1-embryonic -o json)
total_pods=$(echo "$pods" | jq '.items | length')
ready_pods=$(echo "$pods" | jq '[.items[] | select(.status.conditions[] | select(.type=="Ready" and .status=="True"))] | length')

print_info "总 Pods: $total_pods, 就绪: $ready_pods"

if [ "$total_pods" -eq "$ready_pods" ] && [ "$total_pods" -gt 0 ]; then
    print_success "所有 Pods 就绪 ($ready_pods/$total_pods)"
    ((passed_checks++))
elif [ "$ready_pods" -gt 0 ]; then
    print_warning "部分 Pods 就绪 ($ready_pods/$total_pods)"
    ((warnings++))
else
    print_error "没有 Pods 就绪 ($ready_pods/$total_pods)"
    ((failed_checks++))
fi
((total_checks++))
echo ""

# 3. 检查 Canonical Engine
print_info "检查 Canonical Engine..."
if kubectl get deployment canonical-engine -n "$NAMESPACE" &> /dev/null; then
    check "Canonical Engine Deployment 存在" "kubectl get deployment canonical-engine -n $NAMESPACE"

    # 检查健康端点
    if kubectl exec -n "$NAMESPACE" deployment/canonical-engine -- wget -q -O- --timeout=5 http://localhost:8080/health 2>/dev/null | grep -q "healthy"; then
        print_success "Canonical Engine 健康检查通过"
        ((passed_checks++))
    else
        print_warning "Canonical Engine 健康检查失败"
        ((warnings++))
    fi
    ((total_checks++))
else
    print_warning "Canonical Engine 未部署"
    ((warnings++))
    ((total_checks++))
fi
echo ""

# 4. 检查 Services
print_info "检查 Services..."
check "Canonical Engine Service" "kubectl get svc canonical-engine -n $NAMESPACE"
echo ""

# 5. 检查 ConfigMaps
print_info "检查 ConfigMaps..."
check "Governance Config" "kubectl get configmap governance-config -n $NAMESPACE"
check "DNA Genes" "kubectl get configmap dna-genes -n $NAMESPACE"
check "OPA Policies" "kubectl get configmap opa-policies -n $NAMESPACE"
echo ""

# 6. 检查资源使用
print_info "检查资源使用..."
if command -v kubectl &> /dev/null; then
    metrics=$(kubectl top pods -n "$NAMESPACE" 2>/dev/null || echo "")
    if [ -n "$metrics" ]; then
        print_success "资源监控可用"
        ((passed_checks++))
        if [ "$VERBOSE" == "--verbose" ] || [ "$VERBOSE" == "-v" ]; then
            echo "$metrics"
        fi
    else
        print_warning "资源监控不可用（metrics-server 可能未安装）"
        ((warnings++))
    fi
    ((total_checks++))
fi
echo ""

# 7. 计算健康分数
health_score=$(echo "scale=2; $passed_checks / $total_checks * 100" | bc)

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}📊 健康报告${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo "  总检查项: $total_checks"
echo "  通过: $passed_checks"
echo "  失败: $failed_checks"
echo "  警告: $warnings"
echo ""

if (( $(echo "$health_score >= 95" | bc -l) )); then
    echo -e "${GREEN}  健康分数: ${health_score}% ✅${NC}"
    echo -e "${GREEN}  状态: HEALTHY${NC}"
    exit_code=0
elif (( $(echo "$health_score >= 80" | bc -l) )); then
    echo -e "${YELLOW}  健康分数: ${health_score}% ⚠️${NC}"
    echo -e "${YELLOW}  状态: DEGRADED${NC}"
    exit_code=1
else
    echo -e "${RED}  健康分数: ${health_score}% ❌${NC}"
    echo -e "${RED}  状态: CRITICAL${NC}"
    exit_code=2
fi
echo ""

# 8. 建议
if [ "$failed_checks" -gt 0 ] || [ "$warnings" -gt 0 ]; then
    echo -e "${YELLOW}💡 建议:${NC}"
    echo "  - 检查 Pod 日志: kubectl logs -n $NAMESPACE -l app=canonical-engine"
    echo "  - 查看事件: kubectl get events -n $NAMESPACE --sort-by='.lastTimestamp'"
    echo "  - 重启失败的 Pod: kubectl rollout restart deployment -n $NAMESPACE"
    echo ""
fi

# 9. 升级就绪性
if (( $(echo "$health_score >= 95" | bc -l) )); then
    echo -e "${GREEN}🚀 系统健康良好，可以考虑升级到 L2${NC}"
    echo "   运行: ./scripts/L1-L2-upgrade.sh --check"
    echo ""
fi

exit $exit_code
