#!/bin/bash

# 驗證 Monorepo 結構腳本
# 檢查所有必要的文件和目錄是否存在

set -e

echo "🔍 驗證 Monorepo 結構..."
echo ""

# 顏色定義
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
RED='\033[0;31m'
NC='\033[0m'

# 檢查計數
CHECKS=0
PASSED=0
FAILED=0

check_file() {
    CHECKS=$((CHECKS + 1))
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} 文件存在: $1"
        PASSED=$((PASSED + 1))
        return 0
    else
        echo -e "${RED}✗${NC} 文件缺失: $1"
        FAILED=$((FAILED + 1))
        return 1
    fi
}

check_dir() {
    CHECKS=$((CHECKS + 1))
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} 目錄存在: $1"
        PASSED=$((PASSED + 1))
        return 0
    else
        echo -e "${RED}✗${NC} 目錄缺失: $1"
        FAILED=$((FAILED + 1))
        return 1
    fi
}

echo "📁 檢查根目錄配置文件..."
check_file "pnpm-workspace.yaml"
check_file "turbo.json"
check_file "package.json"
check_file "Makefile"
echo ""

echo "📚 檢查文檔..."
check_file "README.md"
check_file "MONOREPO_ARCHITECTURE.md"
check_file "INFRASTRUCTURE_ORGANIZATION.md"
check_file "GETTING_STARTED.md"
check_file "CORE_INTEGRATION.md"
echo ""

echo "🎯 檢查應用程式目錄..."
check_dir "apps"
check_dir "apps/frontend"
check_dir "apps/frontend/src"
check_file "apps/frontend/package.json"
check_file "apps/frontend/vite.config.ts"
check_file "apps/frontend/tsconfig.json"
check_dir "apps/backend"
check_dir "apps/backend/src"
check_file "apps/backend/package.json"
check_file "apps/backend/tsconfig.json"
echo ""

echo "📦 檢查共享套件目錄..."
check_dir "packages"
check_dir "packages/shared"
check_file "packages/shared/package.json"
check_file "packages/shared/tsconfig.json"
check_dir "packages/ui"
check_file "packages/ui/package.json"
check_file "packages/ui/tsconfig.json"
check_dir "packages/config"
check_file "packages/config/package.json"
echo ""

echo "🏗️ 檢查 Core 平台..."
check_dir "core"
check_file "root-system-core/package.json"
check_file "root-system-core/README.md"
check_dir "root-system-core/governance"
check_dir "root-system-core/intelligence"
check_dir "root-system-core/supplychain"
check_dir "root-system-core/observability"
echo ""

echo "☸️ 檢查基礎設施目錄..."
check_dir "infrastructure"
check_dir "deployment"
check_dir "gitops"
check_dir "manifests"
echo ""

echo "============================================"
echo ""
echo "總檢查數: $CHECKS"
echo -e "${GREEN}通過: $PASSED${NC}"
if [ $FAILED -gt 0 ]; then
    echo -e "${RED}失敗: $FAILED${NC}"
fi
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ 所有檢查通過！Monorepo 結構正確。${NC}"
    exit 0
else
    echo -e "${RED}❌ 有 $FAILED 個檢查失敗。${NC}"
    exit 1
fi
