#!/usr/bin/env bash

# ╔═══════════════════════════════════════════════════════════════════════╗
# ║ fixops-slageist - 快速開始測試                                       ║
# ║ Quick Start Test                                                     ║
# ╚═══════════════════════════════════════════════════════════════════════╝

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# 顏色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo -e "${BLUE}╔═══════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  fixops-slageist v1.0 - 快速開始測試                            ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# 測試 1：檢查項目結構
echo -e "${BLUE}[測試 1/4]${NC} 檢查項目結構..."

REQUIRED_DIRS=(
    "01-core/meta"
    "01-core/policies"
    "01-core/triggers"
    "02-engines"
    "02-evidence"
    "04-dashboards"
)

for dir in "${REQUIRED_DIRS[@]}"; do
    if [ -d "$PROJECT_ROOT/$dir" ]; then
        echo -e "${GREEN}  ✅${NC} $dir 存在"
    else
        echo -e "${RED}  ❌${NC} $dir 不存在"
        exit 1
    fi
done

echo ""

# 測試 2：檢查核心文件
echo -e "${BLUE}[測試 2/4]${NC} 檢查核心文件..."

REQUIRED_FILES=(
    "config.yaml"
    "01-core/meta/decisions.yaml"
    "01-core/meta/repairs.json"
    "01-core/policies/sla__thresholds.yaml"
    "01-core/policies/remediation__rules.rego"
    "01-core/policies/validation__gates.yaml"
    "02-engines/intent__parser.sh"
    "01-core/triggers/check__sla.sh"
    "04-dashboards/sla__overview.sh"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$PROJECT_ROOT/$file" ]; then
        echo -e "${GREEN}  ✅${NC} $file"
    else
        echo -e "${RED}  ❌${NC} $file 不存在"
        exit 1
    fi
done

echo ""

# 測試 3：測試意圖解析引擎
echo -e "${BLUE}[測試 3/4]${NC} 測試意圖解析引擎..."

# 使這個腳本可執行
chmod +x "$PROJECT_ROOT/02-engines/intent__parser.sh"

# 測試 SLA 違規檢測
echo "  執行: ./02-engines/intent__parser.sh sla_breach p95_latency_ms 156 50"

if bash "$PROJECT_ROOT/02-engines/intent__parser.sh" sla_breach p95_latency_ms 156 50 > /tmp/test_output.txt 2>&1; then
    echo -e "${GREEN}  ✅ 意圖解析成功（可自動執行）${NC}"
    echo "  輸出:"
    sed 's/^/     /' /tmp/test_output.txt
else
    # 退出碼 2 表示需要升級，這是正常的
    if [ $? -eq 2 ]; then
        echo -e "${YELLOW}  ⚠️  意圖解析成功（需要人工升級）${NC}"
        echo "  輸出:"
        sed 's/^/     /' /tmp/test_output.txt
    else
        echo -e "${RED}  ❌ 意圖解析失敗${NC}"
        exit 1
    fi
fi

echo ""

# 測試 4：查看儀表板
echo -e "${BLUE}[測試 4/4]${NC} 查看 SLA 儀表板..."

chmod +x "$PROJECT_ROOT/04-dashboards/sla__overview.sh"

echo "  執行: bash ./04-dashboards/sla__overview.sh"
echo ""

bash "$PROJECT_ROOT/04-dashboards/sla__overview.sh"

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✅ 所有測試通過！                                             ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════════════════╝${NC}"
echo ""

echo "🚀 下一步："
echo "──────────────────────────────────────────────────────────────────"
echo "1. 查看決策記錄："
echo "   cat ./01-core/meta/decisions.yaml"
echo ""
echo "2. 查看配置："
echo "   cat ./config.yaml"
echo ""
echo "3. 啟動持續監控（Cron）："
echo "   (crontab -l 2>/dev/null; echo '*/5 * * * * cd $PROJECT_ROOT && ./01-core/triggers/check__sla.sh') | crontab -"
echo ""
echo "4. 運行完整測試："
echo "   bash ./06-tests/unit/test__intent__parser.sh"
echo ""

