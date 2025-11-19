#!/bin/bash
set -euo pipefail

echo "=========================================="
echo "L2 Platform Baseline Deployment Script v2.0.0"
echo "=========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

BASELINE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

deploy_step() {
  local step_name="$1"
  local file_path="$2"
  echo ""
  echo -e "${BLUE}Deploying: $step_name${NC}"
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
  echo "Generating L2 deployment hash lock..."
  local primary_hash
  primary_hash=$(find "$BASELINE_DIR" -name "*.yaml" -type f -exec cat {} \; | sha3sum -a 512 | cut -d' ' -f1)
  local secondary_hash
  secondary_hash=$(find "$BASELINE_DIR" -name "*.yaml" -type f -exec cat {} \; | b3sum | cut -d' ' -f1)
  
  cat > "$BASELINE_DIR/hash.lock.yaml" << EOF
# L2 Platform Baseline Hash Lock
# DO NOT MODIFY MANUALLY
version: v2.0.0
timestamp: $(date -Iseconds)
primary_hash: sha3-512:$primary_hash
secondary_hash: blake3:$secondary_hash
files_included:
$(find "$BASELINE_DIR" -name "*.yaml" -type f -exec basename {} \; | sed 's/^/  - /')
EOF
  echo -e "${GREEN}✅ L2 Hash lock generated${NC}"
}

# 1. 创建L2平台命名空间
deploy_step "L2 Platform Namespaces" "$BASELINE_DIR/namespace.yaml"

# 2. 部署平台安全策略
deploy_step "Platform Security Policies" "$BASELINE_DIR/platform-security-policies.yaml"

# 3. 部署服务网格配置
deploy_step "Service Mesh Configuration" "$BASELINE_DIR/service-mesh-config.yaml"

# 4. 部署可观测性配置
deploy_step "Observability Configuration" "$BASELINE_DIR/observability-config.yaml"

# 5. 生成哈希锁文件
generate_hash_lock

# 6. 运行验证
echo ""
echo -e "${YELLOW}Running L2 Platform Baseline Validation...${NC}"
if "$BASELINE_DIR/scripts/validate-l2-baseline.sh"; then
  echo -e "${GREEN}🎉 L2 Platform Baseline deployment completed successfully!${NC}"
  echo ""
  echo "Deployment Summary:"
  echo "  - Namespaces: platform-l2-baseline, ai-platform-baseline"
  echo "  - Security: Pod Security Standards, Network Policies, mTLS"
  echo "  - Service Mesh: Istio configuration, traffic management"
  echo "  - Observability: Metrics, Logging, Tracing, Alerts"
  echo "  - Hash Lock: generated with SHA3-512 & BLAKE3"
  echo ""
  echo "Next Steps:"
  echo "  - Deploy platform services to L2 namespaces"
  echo "  - Configure service mesh routing rules"
  echo "  - Set up monitoring dashboards"
  echo "  - Test observability features"
else
  echo -e "${RED}❌ L2 Platform Baseline validation failed. Rolling back deployment...${NC}"
  "$BASELINE_DIR/scripts/rollback-l2-baseline.sh"
  exit 1
fi