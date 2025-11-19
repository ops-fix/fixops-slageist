#!/bin/bash

# Environment Setup Script for GitHub Codespaces
# 為 GitHub Codespaces 配置環境變量

set -e

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}🚀 AI Architect Platform - Environment Setup${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

# 檢查是否在 Codespace 環境中
if [ -n "$CODESPACES" ]; then
    echo -e "${GREEN}✅ 運行在 GitHub Codespaces 環境${NC}"
    IN_CODESPACE=true
else
    echo -e "${YELLOW}⚠️  運行在本地環境${NC}"
    IN_CODESPACE=false
fi
echo ""

# 函數：檢查環境變量是否存在
check_env_var() {
    local var_name=$1
    local var_desc=$2
    
    if [ -n "${!var_name}" ]; then
        # 對於敏感變量，只顯示部分內容
        if [[ $var_name == *"KEY"* ]] || [[ $var_name == *"SECRET"* ]] || [[ $var_name == *"TOKEN"* ]]; then
            local display_value="${!var_name:0:10}..."
        else
            local display_value="${!var_name}"
        fi
        echo -e "${GREEN}✅ $var_name${NC}: $display_value"
        return 0
    else
        echo -e "${RED}❌ $var_name${NC}: 未設置"
        echo -e "${YELLOW}   說明: $var_desc${NC}"
        return 1
    fi
}

# 函數：設置默認值
set_default() {
    local var_name=$1
    local default_value=$2
    
    if [ -z "${!var_name}" ]; then
        export $var_name="$default_value"
        echo -e "${BLUE}ℹ️  $var_name${NC}: 設置為默認值 ($default_value)"
    fi
}

echo -e "${CYAN}📋 檢查必需的環境變量...${NC}"
echo "----------------------------------------"

# 必需的環境變量
REQUIRED_VARS=(
    "OPENAI_API_KEY:OpenAI API 密鑰"
)

# 可選但推薦的環境變量
OPTIONAL_VARS=(
    "OPENAI_BASE_URL:OpenAI API 終結點"
    "OPENAI_MODEL:OpenAI 模型名稱"
    "JWT_SECRET:JWT 簽名密鑰"
    "ENCRYPTION_KEY:加密密鑰"
    "GITHUB_TOKEN:GitHub 個人訪問令牌"
)

# 檢查必需變量
MISSING_REQUIRED=0
for var_info in "${REQUIRED_VARS[@]}"; do
    IFS=':' read -r var_name var_desc <<< "$var_info"
    if ! check_env_var "$var_name" "$var_desc"; then
        ((MISSING_REQUIRED++))
    fi
done

echo ""
echo -e "${CYAN}📋 檢查可選的環境變量...${NC}"
echo "----------------------------------------"

# 檢查可選變量
for var_info in "${OPTIONAL_VARS[@]}"; do
    IFS=':' read -r var_name var_desc <<< "$var_info"
    check_env_var "$var_name" "$var_desc" || true
done

echo ""

# 設置默認值
echo -e "${CYAN}⚙️  設置默認配置...${NC}"
echo "----------------------------------------"

set_default "OPENAI_BASE_URL" "https://api.openai.com/v1"
set_default "OPENAI_MODEL" "gpt-4"
set_default "NODE_ENV" "development"
set_default "PORT" "3004"

echo ""

# 在 Codespace 中的特殊處理
if [ "$IN_CODESPACE" = true ]; then
    echo -e "${CYAN}🔧 Codespace 特定配置...${NC}"
    echo "----------------------------------------"
    
    # 檢查是否需要創建 .env 文件
    if [ ! -f ".env" ]; then
        echo -e "${YELLOW}ℹ️  .env 文件不存在，創建中...${NC}"
        
        cat > .env << EOF
# AI Architect Platform - Environment Configuration
# 由 setup-environment.sh 自動生成

# OpenAI Configuration
OPENAI_API_KEY=${OPENAI_API_KEY:-}
OPENAI_BASE_URL=${OPENAI_BASE_URL:-https://api.openai.com/v1}
OPENAI_MODEL=${OPENAI_MODEL:-gpt-4}
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=4096

# Security
JWT_SECRET=${JWT_SECRET:-}
ENCRYPTION_KEY=${ENCRYPTION_KEY:-}

# GitHub Integration
GITHUB_TOKEN=${GITHUB_TOKEN:-}
GITHUB_REPO=root-gov-dev/ops-core-root-system

# Service Configuration
NODE_ENV=development
PORT=3004
IDENTITY_SERVICE_PORT=3001
AI_AGENT_PORT=3002
POLICY_EVALUATOR_PORT=3003
BACKEND_PORT=3004
FRONTEND_PORT=5173
HEARTBEAT_PORT=3010
MODEL_REGISTRY_PORT=3020

# Database (Optional)
# DATABASE_URL=postgresql://user:pass@localhost:5432/db
# REDIS_URL=redis://localhost:6379

# Monitoring (Optional)
# PROMETHEUS_PORT=9090
# GRAFANA_PORT=3001
EOF
        echo -e "${GREEN}✅ .env 文件已創建${NC}"
    else
        echo -e "${GREEN}✅ .env 文件已存在${NC}"
    fi
    
    echo ""
fi

# 總結
echo "========================================"
if [ $MISSING_REQUIRED -eq 0 ]; then
    echo -e "${GREEN}✅ 環境配置完成！${NC}"
    echo ""
    
    if [ "$IN_CODESPACE" = true ]; then
        echo -e "${CYAN}📝 Codespace 環境下一步：${NC}"
        echo "  1. 環境變量已從 Codespaces Secrets 自動載入"
        echo "  2. 如需測試連接，運行: node scripts/secrets-manager.js test"
        echo "  3. 啟動服務: npm run dev"
    else
        echo -e "${CYAN}📝 本地環境下一步：${NC}"
        echo "  1. 編輯 .env 文件，填入實際的 API 密鑰"
        echo "  2. 運行驗證: node scripts/secrets-manager.js validate"
        echo "  3. 啟動服務: npm run dev"
    fi
    
    echo ""
    echo -e "${CYAN}📚 參考文檔：${NC}"
    echo "  - GitHub Codespaces 配置: GITHUB_CODESPACES_SECRETS_GUIDE.md"
    echo "  - GPT-5.1 模型支持: 02-intelligence/GPT51_MODEL_SUPPORT.md"
    echo "  - 快速開始: GPT51_QUICKSTART.md"
    
    exit 0
else
    echo -e "${RED}❌ 缺少 $MISSING_REQUIRED 個必需的環境變量${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  請按照以下步驟配置：${NC}"
    
    if [ "$IN_CODESPACE" = true ]; then
        echo "  1. 前往 GitHub 倉庫 Settings > Secrets and variables > Codespaces"
        echo "  2. 添加以下 Secrets："
        echo "     - OPENAI_API_KEY (從 https://platform.openai.com/api-keys 獲取)"
        echo "     - JWT_SECRET (運行 'node scripts/secrets-manager.js generate' 生成)"
        echo "     - ENCRYPTION_KEY (運行 'node scripts/secrets-manager.js generate' 生成)"
        echo "  3. 重啟 Codespace"
    else
        echo "  1. 複製 .env.example 到 .env"
        echo "  2. 編輯 .env 文件，填入實際值"
        echo "  3. 運行 'node scripts/secrets-manager.js generate' 生成安全密鑰"
    fi
    
    echo ""
    echo -e "${CYAN}📖 詳細指南：${NC}"
    echo "  cat GITHUB_CODESPACES_SECRETS_GUIDE.md"
    
    exit 1
fi
