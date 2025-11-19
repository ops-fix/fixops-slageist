#!/usr/bin/env bash

# ╔═══════════════════════════════════════════════════════════════════════╗
# ║ fixops-slageist - 項目初始化                                          ║
# ║ Setup Script                                                          ║
# ╚═══════════════════════════════════════════════════════════════════════╝

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT_DIR="$PROJECT_ROOT"

# 顏色
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔═══════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  fixops-slageist v1.0 - 初始化設置                              ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# 步驟 1：檢查必需的工具
echo -e "${BLUE}[1/6]${NC} 檢查必需工具..."
for cmd in bash jq yq grep sed awk; do
    if ! command -v $cmd &> /dev/null; then
        echo "❌ 缺少 $cmd"
        exit 1
    fi
done
echo -e "${GREEN}✅ 所有必需工具已安裝${NC}"

# 步驟 2：創建必要的目錄
echo ""
echo -e "${BLUE}[2/6]${NC} 創建目錄結構..."
mkdir -p "$PROJECT_ROOT"/{01-core/{meta,policies,triggers},02-engines,02-evidence/{logs,attestations,reports},03-dashboards,04-templates,05-tests/{unit,integration,scenarios},06-docs,.github/workflows}
echo -e "${GREEN}✅ 目錄結構已創建${NC}"

# 步驟 3：設置文件權限
echo ""
echo -e "${BLUE}[3/6]${NC} 設置文件權限..."
chmod +x "$PROJECT_ROOT"/01-core/triggers/*.sh 2>/dev/null || true
chmod +x "$PROJECT_ROOT"/02-engines/*.sh 2>/dev/null || true
chmod +x "$PROJECT_ROOT"/04-dashboards/*.sh 2>/dev/null || true
chmod +x "$PROJECT_ROOT"/setup.sh
echo -e "${GREEN}✅ 文件權限已設置${NC}"

# 步驟 4：初始化元數據文件
echo ""
echo -e "${BLUE}[4/6]${NC} 初始化元數據文件..."

if [ ! -f "$PROJECT_ROOT/01-core/meta/decisions.yaml" ]; then
    cat > "$PROJECT_ROOT/01-core/meta/decisions.yaml" <<'EOF'
schema_version: "1.0.0"
system_name: "fixops-slageist"
created_at: "$(date -u +"%Y-%m-%dT%H:%M:%SZ")"
decisions: []
EOF
fi

if [ ! -f "$PROJECT_ROOT/01-core/meta/repairs.json" ]; then
    cat > "$PROJECT_ROOT/01-core/meta/repairs.json" <<'EOF'
{
  "schema_version": "1.0.0",
  "system_name": "fixops-slageist",
  "repairs": [],
  "statistics": {}
}
EOF
fi

echo -e "${GREEN}✅ 元數據文件已初始化${NC}"

# 步驟 5：創建環境文件
echo ""
echo -e "${BLUE}[5/6]${NC} 創建環境配置..."

if [ ! -f "$PROJECT_ROOT/.env" ]; then
    cat > "$PROJECT_ROOT/.env" <<'EOF'
# fixops-slageist 環境配置

# 系統
FIXOPS_ENV=development
FIXOPS_LOG_LEVEL=info
FIXOPS_TIMEZONE=UTC

# Kubernetes（如果需要）
KUBE_CONTEXT=default
KUBE_NAMESPACE=default

# Slack（可選）
# SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...

# PagerDuty（可選）
# PAGERDUTY_KEY=...

# Git（可選）
# GIT_REPO=https://github.com/...
GIT_BRANCH=main
EOF
    echo -e "${GREEN}✅ 環境配置文件已創建: .env${NC}"
else
    echo -e "${GREEN}✅ 環境配置文件已存在${NC}"
fi

# 步驟 6：驗證安裝
echo ""
echo -e "${BLUE}[6/6]${NC} 驗證安裝..."

# 檢查核心文件
FILES=(
    "config.yaml"
    "README.md"
    "01-core/meta/decisions.yaml"
    "01-core/meta/repairs.json"
    "01-core/policies/sla__thresholds.yaml"
    "01-core/policies/remediation__rules.rego"
    "01-core/policies/validation__gates.yaml"
    "02-engines/intent__parser.sh"
    "01-core/triggers/check__sla.sh"
    "04-dashboards/sla__overview.sh"
)

MISSING=0
for file in "${FILES[@]}"; do
    if [ ! -f "$PROJECT_ROOT/$file" ]; then
        echo "❌ 缺少 $file"
        MISSING=$((MISSING + 1))
    fi
done

if [ $MISSING -eq 0 ]; then
    echo -e "${GREEN}✅ 所有核心文件都存在${NC}"
else
    echo "❌ 缺少 $MISSING 個文件"
fi

# 完成
echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✅ 初始化完成！                                               ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════════════════╝${NC}"
echo ""

echo "📖 後續步驟:"
echo "──────────────────────────────────────────────────────────────────"
echo "1. 加載環境變量:"
echo "   source .env"
echo ""
echo "2. 測試意圖解析引擎:"
echo "   ./02-engines/intent__parser.sh sla_breach p95_latency_ms 156 50"
echo ""
echo "3. 查看 SLA 概覽:"
echo "   bash ./04-dashboards/sla__overview.sh"
echo ""
echo "4. 啟動 SLA 監控（需要 cron）:"
echo "   (crontab -l 2>/dev/null; echo '*/5 * * * * cd $(pwd) && ./01-core/triggers/check__sla.sh') | crontab -"
echo ""
echo "📚 文檔:"
echo "  README.md           - 項目概述"
echo "  config.yaml         - 全局配置"
echo "  01-core/policies/   - 治理策略"
echo ""

