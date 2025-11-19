#!/bin/bash
set -euo pipefail

echo "=========================================="
echo "L1 Constitutional Baseline Deployment Script v1.0.0"
echo "=========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

BASELINE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

deploy_step() {
  local step_name="$1"
  local file_path="$2"
  echo ""
  echo -e "${YELLOW}Deploying: $step_name${NC}"
  echo "------------------------------------------"
  if kubectl apply -f "$file_path"; then
    echo -e "${GREEN}✅ Success: $step_name${NC}"
  else
    echo -e "${RED}❌ Failed: $step_name${NC}"
    return 1
  fi
}

# 生成部署哈希锁文件
generate_hash_lock() {
  echo "Generating deployment hash lock..."
  local primary_hash
  primary_hash=$(find "$BASELINE_DIR" -name "*.yaml" -type f -exec cat {} \; | sha3sum -a 512 | cut -d' ' -f1)
  local secondary_hash
  secondary_hash=$(find "$BASELINE_DIR" -name "*.yaml" -type f -exec cat {} \; | b3sum | cut -d' ' -f1)
  
  cat > "$BASELINE_DIR/hash.lock.yaml" << EOF
# L1 Constitutional Baseline Hash Lock
# DO NOT MODIFY MANUALLY
version: v1.0.0
timestamp: $(date -Iseconds)
primary_hash: sha3-512:$primary_hash
secondary_hash: blake3:$secondary_hash
files_included:
$(find "$BASELINE_DIR" -name "*.yaml" -type f -exec basename {} \; | sed 's/^/  - /')
EOF
  echo -e "${GREEN}✅ Hash lock generated${NC}"
}

# 1. 创建命名空间
deploy_step "Namespaces" "$BASELINE_DIR/namespace.yaml"

# 2. 部署 Gatekeeper 命名策略
deploy_step "Gatekeeper Naming Policies" "$BASELINE_DIR/gatekeeper-naming-policy.yaml"

# 3. 部署网络策略（按顺序）
deploy_step "Network Policies - DNS Allow" "$BASELINE_DIR/network-policies.yaml"

# 4. 部署基线配置资源
deploy_step "Baseline Configuration Resources" "$BASELINE_DIR/baseline-configs.yaml"

# 5. 生成哈希锁文件
generate_hash_lock

# 6. 运行验证
echo ""
echo -e "${YELLOW}Running L1 Baseline Validation...${NC}"
if "$BASELINE_DIR/scripts/validate-l1-baseline.sh"; then
  echo -e "${GREEN}🎉 L1 Constitutional Baseline deployment completed successfully!${NC}"
  echo ""
  echo "Deployment Summary:"
  echo "  - Namespace: intelligent-hyperautomation-baseline"
  echo "  - Network Policies: 4 policies applied"
  echo "  - Gatekeeper Constraints: 2 constraints active"
  echo "  - Configuration Resources: 8 ConfigMaps + 1 CronJob"
  echo "  - Hash Lock: generated with SHA3-512 & BLAKE3"
  echo ""
  echo "Next Steps:"
  echo "  - Run conftest validation: conftest test manifests/ --policy deployment/k8s-l1-constitutional-baseline/conftest-policies/"
  echo "  - Monitor policy enforcement: kubectl get constraints"
  echo "  - Check network policies: kubectl get networkpolicies -n intelligent-hyperautomation-baseline"
else
  echo -e "${RED}❌ L1 Baseline validation failed. Rolling back deployment...${NC}"
  "$BASELINE_DIR/scripts/rollback-l1-baseline.sh"
  exit 1
fi