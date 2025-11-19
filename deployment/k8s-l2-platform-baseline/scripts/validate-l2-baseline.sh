#!/bin/bash
set -euo pipefail

echo "=========================================="
echo "L2 Platform Baseline Validation Script v2.0.0"
echo "=========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

NAMESPACES=("platform-l2-baseline" "ai-platform-baseline")
VALIDATION_PASSED=0
VALIDATION_FAILED=0

validate() {
    local name="$1"
    local cmd="$2"
    echo ""
    echo -e "${BLUE}Validating: $name${NC}"
    echo "------------------------------------------"
    if bash -c "$cmd" 2>/dev/null; then
        echo -e "${GREEN}✅ PASSED: $name${NC}"
        ((VALIDATION_PASSED++))
    else
        echo -e "${RED}❌ FAILED: $name${NC}"
        ((VALIDATION_FAILED++))
    fi
}

# 1. 命名空间验证
echo -e "${YELLOW}Phase 1: Namespace Validation${NC}"
for ns in "${NAMESPACES[@]}"; do
    validate "Namespace $ns exists" "kubectl get namespace $ns"
    validate "Namespace $ns has L2 platform labels" \
        "kubectl get namespace $ns -o json | jq -e '.metadata.labels.\"governance.io/platform\" == \"true\"'"
    validate "Namespace $ns has baseline level L2" \
        "kubectl get namespace $ns -o json | jq -e '.metadata.labels.\"baseline.level\" == \"L2\"'"
done

# 2. 安全策略验证
echo -e "${YELLOW}Phase 2: Security Policy Validation${NC}"
validate "Pod Security Policy exists" \
    "kubectl get podsecuritypolicy platform-restricted-psp -n platform-l2-baseline"
validate "Platform network policy exists" \
    "kubectl get networkpolicy allow-platform-services -n platform-l2-baseline"

# 3. 服务网格验证
echo -e "${YELLOW}Phase 3: Service Mesh Validation${NC}"
validate "Service mesh configmap exists" \
    "kubectl get configmap service-mesh-baseline -n platform-l2-baseline"

# 4. 可观测性验证
echo -e "${YELLOW}Phase 4: Observability Validation${NC}"
validate "Observability configmap exists" \
    "kubectl get configmap observability-baseline -n platform-l2-baseline"
validate "Platform monitoring rules exist" \
    "kubectl get prometheusrule platform-monitoring-rules -n platform-l2-baseline"
validate "Platform dashboards configmap exists" \
    "kubectl get configmap platform-dashboards -n platform-l2-baseline"

# 5. 配置验证
echo -e "${YELLOW}Phase 5: Configuration Validation${NC}"
validate "Security context configmap exists" \
    "kubectl get configmap platform-security-context -n platform-l2-baseline"
validate "Tracing configmap exists" \
    "kubectl get configmap tracing-config -n platform-l2-baseline"

# 6. 资源验证
echo -e "${YELLOW}Phase 6: Resource Validation${NC}"
for ns in "${NAMESPACES[@]}"; do
    validate "No failed resources in $ns" \
        "kubectl get all -n $ns --no-headers | grep -v Running | grep -v Completed | wc -l | grep -q ^0$"
done

# 总结报告
echo ""
echo "=========================================="
echo -e "${YELLOW}VALIDATION SUMMARY${NC}"
echo "=========================================="
echo -e "${GREEN}Passed: $VALIDATION_PASSED${NC}"
echo -e "${RED}Failed: $VALIDATION_FAILED${NC}"
echo ""

if [ $VALIDATION_FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 L2 Platform Baseline validation completed successfully!${NC}"
    echo ""
    echo "Next Steps:"
    echo "  - Deploy platform services to L2 namespaces"
    echo "  - Configure service mesh routing"
    echo "  - Set up monitoring and alerting"
    echo "  - Test observability features"
    echo "  - Validate service-to-service communication"
    exit 0
else
    echo -e "${RED}❌ L2 Platform Baseline validation failed. Please check the failed validations above.${NC}"
    exit 1
fi