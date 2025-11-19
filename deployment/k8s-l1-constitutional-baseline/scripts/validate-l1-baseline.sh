#!/bin/bash
set -euo pipefail

echo "=========================================="
echo "L1 Constitutional Baseline Validation Script v1.0.0"
echo "=========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

NAMESPACES=("intelligent-hyperautomation-baseline" "ai-architect-baseline")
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

# 1. 命名空间存在性验证
echo -e "${YELLOW}Phase 1: Namespace Validation${NC}"
for ns in "${NAMESPACES[@]}"; do
    validate "Namespace $ns exists" "kubectl get namespace $ns"
done

# 2. 标签验证
echo -e "${YELLOW}Phase 2: Label Validation${NC}"
for ns in "${NAMESPACES[@]}"; do
    validate "Namespace $ns has constitutional labels" \
        "kubectl get namespace $ns -o json | jq -e '.metadata.labels.\"governance.io/constitutional\" == \"true\"'"
    validate "Namespace $ns has baseline level" \
        "kubectl get namespace $ns -o json | jq -e '.metadata.labels.\"baseline.level\" == \"L1\"'"
done

# 3. 网络策略验证
echo -e "${YELLOW}Phase 3: Network Policy Validation${NC}"
for ns in "${NAMESPACES[@]}"; do
    validate "Default deny network policy in $ns" \
        "kubectl get networkpolicy default-deny-all -n $ns"
    validate "DNS allow policy in $ns" \
        "kubectl get networkpolicy allow-dns -n $ns"
done

# 4. 资源配额验证
echo -e "${YELLOW}Phase 4: Resource Quota Validation${NC}"
for ns in "${NAMESPACES[@]}"; do
    validate "Resource quota exists in $ns" \
        "kubectl get resourcequota -n $ns --no-headers | wc -l | grep -q [1-9]"
done

# 5. 限制范围验证
echo -e "${YELLOW}Phase 5: Limit Range Validation${NC}"
for ns in "${NAMESPACES[@]}"; do
    validate "Limit range exists in $ns" \
        "kubectl get limitrange -n $ns --no-headers | wc -l | grep -q [1-9]"
done

# 6. Gatekeeper 约束验证
echo -e "${YELLOW}Phase 6: Gatekeeper Constraint Validation${NC}"
validate "Constitutional naming constraint exists" \
    "kubectl get K8sConstitutionalNaming constitutional-naming-policy"

# 7. 配置映射验证
echo -e "${YELLOW}Phase 7: ConfigMap Validation${NC}"
validate "Constitutional baseline policy configmap" \
    "kubectl get configmap constitutional-baseline-policy -n intelligent-hyperautomation-baseline"
validate "AI architect baseline configmap" \
    "kubectl get configmap ai-architect-baseline -n ai-architect-baseline"

# 8. CronJob 验证
echo -e "${YELLOW}Phase 8: CronJob Validation${NC}"
validate "Compliance check cronjob exists" \
    "kubectl get cronjob constitutional-compliance-check -n intelligent-hyperautomation-baseline"

# 9. Conftest 策略验证
echo -e "${YELLOW}Phase 9: Conftest Policy Validation${NC}"
if command -v conftest >/dev/null 2>&1; then
    validate "Conftest policy validation" \
        "conftest test deployment/k8s-l1-constitutional-baseline/namespace.yaml --policy deployment/k8s-l1-constitutional-baseline/conftest-policies/"
else
    echo -e "${YELLOW}⚠️  Conftest not installed, skipping policy validation${NC}"
fi

# 10. 服务验证
echo -e "${YELLOW}Phase 10: Service Validation${NC}"
validate "Constitutional monitor service" \
    "kubectl get service constitutional-baseline-monitor -n intelligent-hyperautomation-baseline"

# 总结报告
echo ""
echo "=========================================="
echo -e "${YELLOW}VALIDATION SUMMARY${NC}"
echo "=========================================="
echo -e "${GREEN}Passed: $VALIDATION_PASSED${NC}"
echo -e "${RED}Failed: $VALIDATION_FAILED${NC}"
echo ""

if [ $VALIDATION_FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 L1 Constitutional Baseline validation completed successfully!${NC}"
    echo ""
    echo "Next Steps:"
    echo "  - Monitor constraint violations: kubectl get K8sConstitutionalNaming constitutional-naming-policy -o yaml"
    echo "  - Check network policy status: kubectl get networkpolicies -A"
    echo "  - Review resource usage: kubectl top pods -A"
    echo "  - Set up monitoring alerts for policy violations"
    exit 0
else
    echo -e "${RED}❌ L1 Constitutional Baseline validation failed. Please check the failed validations above.${NC}"
    exit 1
fi