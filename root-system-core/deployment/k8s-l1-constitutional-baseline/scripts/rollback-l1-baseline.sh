#!/bin/bash
set -euo pipefail

echo "=========================================="
echo "L1 Constitutional Baseline Rollback Script v1.0.0"
echo "=========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

BASELINE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
NAMESPACES=("intelligent-hyperautomation-baseline" "ai-architect-baseline")

rollback_step() {
    local step_name="$1"
    local cmd="$2"
    echo ""
    echo -e "${YELLOW}Rolling back: $step_name${NC}"
    echo "------------------------------------------"
    if bash -c "$cmd"; then
        echo -e "${GREEN}✅ Success: $step_name${NC}"
    else
        echo -e "${RED}❌ Failed: $step_name${NC}"
        return 1
    fi
}

# 1. 将 Gatekeeper 约束设置为 audit 模式
rollback_step "Setting Gatekeeper constraints to audit mode" \
    "kubectl patch K8sConstitutionalNaming constitutional-naming-policy --type='merge' -p='{\"spec\":{\"enforcementAction\":\"audit\"}}'"

# 2. 移除网络策略（按逆序）
for ns in "${NAMESPACES[@]}"; do
    rollback_step "Removing network policies from $ns" \
        "kubectl delete networkpolicy --all -n $ns --ignore-not-found=true"
done

# 3. 移除资源配额
for ns in "${NAMESPACES[@]}"; do
    rollback_step "Removing resource quotas from $ns" \
        "kubectl delete resourcequota --all -n $ns --ignore-not-found=true"
done

# 4. 移除限制范围
for ns in "${NAMESPACES[@]}"; do
    rollback_step "Removing limit ranges from $ns" \
        "kubectl delete limitrange --all -n $ns --ignore-not-found=true"
done

# 5. 移除配置映射
rollback_step "Removing baseline configmaps" \
    "kubectl delete configmap constitutional-baseline-policy -n intelligent-hyperautomation-baseline --ignore-not-found=true && \
     kubectl delete configmap ai-architect-baseline -n ai-architect-baseline --ignore-not-found=true"

# 6. 移除定时任务
rollback_step "Removing compliance cronjob" \
    "kubectl delete cronjob constitutional-compliance-check -n intelligent-hyperautomation-baseline --ignore-not-found=true"

# 7. 移除服务
rollback_step "Removing monitor service" \
    "kubectl delete service constitutional-baseline-monitor -n intelligent-hyperautomation-baseline --ignore-not-found=true"

# 8. 移除 Gatekeeper 约束模板（谨慎操作）
read -p "Do you want to remove the Gatekeeper constraint template? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    rollback_step "Removing Gatekeeper constraint template" \
        "kubectl delete ConstraintTemplate k8sconstitutionalnaming --ignore-not-found=true"
fi

# 9. 可选：移除命名空间（谨慎操作）
read -p "Do you want to remove the baseline namespaces? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    for ns in "${NAMESPACES[@]}"; do
        rollback_step "Removing namespace $ns" \
            "kubectl delete namespace $ns --ignore-not-found=true"
    done
fi

# 10. 备份哈希锁文件
if [ -f "$BASELINE_DIR/hash.lock.yaml" ]; then
    rollback_step "Backing up hash lock file" \
        "cp \"$BASELINE_DIR/hash.lock.yaml\" \"$BASELINE_DIR/hash.lock.yaml.backup.$(date +%Y%m%d_%H%M%S)\""
fi

echo ""
echo "=========================================="
echo -e "${GREEN}Rollback completed!${NC}"
echo "=========================================="
echo ""
echo "Rollback Summary:"
echo "  - Gatekeeper constraints set to audit mode"
echo "  - Network policies removed"
echo "  - Resource quotas and limit ranges removed"
echo "  - Configuration resources cleaned up"
echo "  - Hash lock file backed up"
echo ""
echo "Important Notes:"
echo "  - Some resources may take time to fully cleanup"
echo "  - Monitor cluster for any residual effects"
echo "  - Consider running: kubectl get all -A | grep baseline"
echo "  - Verify no baseline resources remain: kubectl api-resources --verbs=list --namespaced -o name | xargs -n 1 kubectl get --show-kind --ignore-not-found -A | grep baseline"