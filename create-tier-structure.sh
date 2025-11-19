#!/bin/bash
# 創建統一的層級目錄結構腳本

set -e

# 定義基礎目錄列表（01-13）
TIER_DIRS=(
  "01-core/identity/eventing/lifecycle/contracts/metadata-schemas"
  "02-intelligence/model-registry/agents/prompt-policies/eval-suites"
  "03-ai-governance/policy-evaluator/rag-decision-support/auto-remediation/governance-metadata"
  "04-platform/operators/runtime-images/platform-apis"
  "05-applications/apps/frontend/backend/services-samples"
  "06-devops/pipelines/gitops-flux/ci-templates/pr-automation"
  "07-security/sbom-tools/attestation/policy-enforcement/secrets-operator-integration"
  "08-observability/telemetry/logging/tracing/alerting-rules"
  "09-integration/marketplace-plugins/webhook-adapters/connectors"
  "10-shared/libs/types/cli/templates"
  "11-examples/quickstarts/scenario-playbooks"
  "12-documentation/docs-site/design-decisions/changelogs/governance-maps"
  "13-testing/e2e/contract-tests/fuzz/chaos-experiments"
)

# 定義特殊目錄（20, 66, 99）
SPECIAL_DIRS=(
  "20-common-tools"
  "66-development-area"
  "99-gitops"
)

# 標準子目錄
STANDARD_SUBDIRS=("src" "contracts" "manifests" "tests")

# 層級 L1-L5
LEVELS=("L1-standalone" "L2-kubernetes" "L3-enterprise" "L4-multi-cloud" "L5-autonomous")

echo "🚀 Creating standardized tier structure..."

# 函數：創建標準層級結構
create_tier_structure() {
  local base_dir=$1
  
  # 為每個層級創建標準子目錄
  for level in "${LEVELS[@]}"; do
    for subdir in "${STANDARD_SUBDIRS[@]}"; do
      local full_path="${base_dir}/${level}/${subdir}"
      mkdir -p "$full_path"
      
      # 創建 README.md 佔位符
      if [ ! -f "${base_dir}/${level}/README.md" ]; then
        cat > "${base_dir}/${level}/README.md" <<EOF
# ${level}

## Overview
This directory contains ${level} implementation.

## Structure
- \`src/\` - Source code
- \`contracts/\` - API contracts and interfaces
- \`manifests/\` - Kubernetes manifests and configurations
- \`tests/\` - Test suites and test data

## Status
🚧 Under Development
EOF
      fi
    done
  done
  
  # 創建模塊級 README
  if [ ! -f "${base_dir}/README.md" ]; then
    local module_name=$(basename "$base_dir")
    cat > "${base_dir}/README.md" <<EOF
# ${module_name}

## Module Overview
This module is part of the ops-core-root-system architecture.

## Maturity Levels
- **L1-standalone**: Standalone implementation
- **L2-kubernetes**: Kubernetes-native implementation  
- **L3-enterprise**: Enterprise-grade with governance
- **L4-multi-cloud**: Multi-cloud orchestration
- **L5-autonomous**: Autonomous self-healing

## Quick Start
See individual level READMEs for specific implementation details.
EOF
  fi
}

# 處理 01-13 主目錄
echo "📁 Creating tier directories (01-13)..."
for tier_path in "${TIER_DIRS[@]}"; do
  # 提取頂層目錄 (例如 01-core)
  top_dir=$(echo "$tier_path" | cut -d'/' -f1)
  
  # 創建完整路徑
  IFS='/' read -ra PATH_PARTS <<< "$tier_path"
  current_path=""
  
  for part in "${PATH_PARTS[@]}"; do
    if [ -z "$current_path" ]; then
      current_path="$part"
    else
      current_path="$current_path/$part"
    fi
    
    # 為每個路徑部分創建層級結構
    mkdir -p "$current_path"
    create_tier_structure "$current_path"
  done
  
  echo "✅ Created: $tier_path"
done

# 處理特殊目錄 (20, 66, 99)
echo "📁 Creating special directories (20, 66, 99)..."
for special_dir in "${SPECIAL_DIRS[@]}"; do
  mkdir -p "$special_dir"
  create_tier_structure "$special_dir"
  echo "✅ Created: $special_dir"
done

# 創建根目錄 README
cat > README-STRUCTURE.md <<EOF
# ops-core-root-system Directory Structure

## Core Architecture (01-13)

### 01-core - 核心服務
Identity, Eventing, Lifecycle, Contracts, Metadata Schemas

### 02-intelligence - 智能層
Model Registry, Agents, Prompt Policies, Eval Suites

### 03-ai-governance - AI 治理
Policy Evaluator, RAG Decision Support, Auto Remediation, Governance Metadata

### 04-platform - 平台層
Operators, Runtime Images, Platform APIs

### 05-applications - 應用層
Apps, Frontend, Backend, Services Samples

### 06-devops - DevOps
Pipelines, GitOps Flux, CI Templates, PR Automation

### 07-security - 安全
SBOM Tools, Attestation, Policy Enforcement, Secrets Operator Integration

### 08-observability - 可觀測性
Telemetry, Logging, Tracing, Alerting Rules

### 09-integration - 整合
Marketplace Plugins, Webhook Adapters, Connectors

### 10-shared - 共享
Libs, Types, CLI, Templates

### 11-examples - 範例
Quickstarts, Scenario Playbooks

### 12-documentation - 文檔
Docs Site, Design Decisions, Changelogs, Governance Maps

### 13-testing - 測試
E2E, Contract Tests, Fuzz, Chaos Experiments

## Special Directories

### 20-common-tools - 常用工具
Common utilities and tools

### 66-development-area - 開發區
Development workspace and experiments

### 99-gitops - GitOps
GitOps configurations and deployments

## Maturity Levels

Each module contains 5 maturity levels:

- **L1-standalone**: Basic standalone implementation
- **L2-kubernetes**: Kubernetes-native with CRDs
- **L3-enterprise**: Enterprise features with governance
- **L4-multi-cloud**: Multi-cloud orchestration
- **L5-autonomous**: Self-healing autonomous systems

## Standard Structure

Each level (L1-L5) contains:
- \`src/\` - Source code
- \`contracts/\` - API contracts
- \`manifests/\` - Kubernetes manifests
- \`tests/\` - Test suites

## Legacy Code

All legacy code is preserved in \`root-system-core/\`
EOF

echo ""
echo "✨ Tier structure creation complete!"
echo "📊 Summary:"
echo "   - Created 13 tier directories (01-13)"
echo "   - Created 3 special directories (20, 66, 99)"
echo "   - Each with L1-L5 maturity levels"
echo "   - Standard subdirectories: src/, contracts/, manifests/, tests/"
echo ""
echo "📖 See README-STRUCTURE.md for details"
