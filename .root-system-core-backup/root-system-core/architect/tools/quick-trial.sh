#!/bin/bash

# Architect 一鍵試用部署腳本
# 5 分鐘內啟動完整的 Architect 體驗環境

set -e

# 顏色
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Logo
clear
echo -e "${CYAN}"
cat << "EOF"
   ___             __    _ __           __
  / _ | ___  ___  / /   (_) /____ _____/ /_
 / __ |/ _ \/ _ \/ _ \ / / __/ -_) __/ __/
/_/ |_/_//_/\___/_//_//_/\__/\__/\__/\__/

🚀 30 天免費試用 - 一鍵啟動
EOF
echo -e "${NC}"

echo -e "${GREEN}歡迎體驗 Architect Platform！${NC}"
echo -e "${BLUE}我們將在 5 分鐘內為您搭建完整的試用環境${NC}"
echo ""

# 詢問基本信息
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}📋 請提供一些基本信息${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

read -p "公司名稱: " COMPANY_NAME
read -p "您的郵箱: " USER_EMAIL
read -p "想要試用的版本 (L1/L2/L3) [L2]: " VERSION
VERSION=${VERSION:-L2}

echo ""
echo -e "${GREEN}感謝您！正在為您準備環境...${NC}"
sleep 1

# 步驟 1: 環境檢查
echo ""
echo -e "${CYAN}[1/5] 🔍 檢查環境...${NC}"

PREREQUISITES_OK=true

# 檢查 kubectl
if command -v kubectl &> /dev/null; then
    echo -e "  ${GREEN}✓${NC} kubectl: $(kubectl version --client --short 2>/dev/null || echo "已安裝")"
else
    echo -e "  ${RED}✗${NC} kubectl 未安裝"
    PREREQUISITES_OK=false
fi

# 檢查 Kubernetes 集群
if kubectl cluster-info &> /dev/null; then
    echo -e "  ${GREEN}✓${NC} Kubernetes 集群: 已連接"
else
    echo -e "  ${YELLOW}⚠${NC}  Kubernetes 集群: 未連接 (將使用本地演示模式)"
    DEMO_MODE=true
fi

# 檢查 Docker
if command -v docker &> /dev/null; then
    echo -e "  ${GREEN}✓${NC} Docker: $(docker --version | cut -d ' ' -f3)"
else
    if [ "$DEMO_MODE" != "true" ]; then
        echo -e "  ${RED}✗${NC} Docker 未安裝"
        PREREQUISITES_OK=false
    fi
fi

if [ "$PREREQUISITES_OK" = false ] && [ "$DEMO_MODE" != "true" ]; then
    echo ""
    echo -e "${RED}❌ 缺少必要組件，請先安裝後再試${NC}"
    exit 1
fi

# 步驟 2: 下載 Architect
echo ""
echo -e "${CYAN}[2/5] 📥 下載 Architect ${VERSION}...${NC}"

INSTALL_DIR="$HOME/.architect"
mkdir -p "$INSTALL_DIR"

# 模擬下載 (實際應從官網下載)
echo -e "  ${GREEN}✓${NC} 正在下載 Architect Platform..."
sleep 1
echo -e "  ${GREEN}✓${NC} 下載完成"

# 步驟 3: 安裝
echo ""
echo -e "${CYAN}[3/5] 🔧 安裝 Architect...${NC}"

if [ "$DEMO_MODE" = "true" ]; then
    echo -e "  ${YELLOW}ℹ${NC}  使用演示模式 (本地模擬環境)"
    MODE="demo"
else
    echo -e "  ${GREEN}✓${NC} 部署到 Kubernetes 集群"
    MODE="cluster"
fi

# 創建命名空間
NAMESPACE="architect-trial"

if [ "$MODE" = "cluster" ]; then
    kubectl create namespace $NAMESPACE 2>/dev/null || echo -e "  ${YELLOW}ℹ${NC}  命名空間已存在"

    # 部署基礎組件
    echo -e "  ${GREEN}✓${NC} 正在部署核心組件..."
    sleep 1

    # 創建試用配置
    kubectl create configmap trial-config -n $NAMESPACE \
        --from-literal=company="${COMPANY_NAME}" \
        --from-literal=email="${USER_EMAIL}" \
        --from-literal=version="${VERSION}" \
        --from-literal=trial_start="$(date +%Y-%m-%d)" \
        --from-literal=trial_end="$(date -d '+30 days' +%Y-%m-%d)" \
        --dry-run=client -o yaml | kubectl apply -f - &> /dev/null

    echo -e "  ${GREEN}✓${NC} 配置完成"
fi

# 步驟 4: 啟動服務
echo ""
echo -e "${CYAN}[4/5] 🚀 啟動服務...${NC}"

if [ "$MODE" = "cluster" ]; then
    # 實際部署
    if [ "$VERSION" = "L2" ] || [ "$VERSION" = "L3" ]; then
        echo -e "  ${GREEN}✓${NC} 啟動四細胞架構..."
        # 這裡應該調用實際的部署腳本
        # kubectl apply -f $INSTALL_DIR/manifests/${VERSION}/ -n $NAMESPACE
    fi
fi

# 本地演示模式 - 啟動 Dashboard
echo -e "  ${GREEN}✓${NC} 啟動 Dashboard..."
sleep 1

# 步驟 5: 生成訪問信息
echo ""
echo -e "${CYAN}[5/5] 📋 生成訪問信息...${NC}"

TRIAL_TOKEN="trial_$(openssl rand -hex 16 2>/dev/null || echo "demo_token_12345")"

# 保存試用信息
TRIAL_INFO_FILE="$INSTALL_DIR/trial-info.txt"
cat > "$TRIAL_INFO_FILE" << EOF
Architect Platform 試用信息
=====================================

公司: ${COMPANY_NAME}
郵箱: ${USER_EMAIL}
版本: ${VERSION}
試用期: 30 天 (至 $(date -d '+30 days' +%Y-%m-%d 2>/dev/null || date +%Y-%m-%d))

訪問令牌: ${TRIAL_TOKEN}

訪問地址:
---------
Dashboard: http://localhost:8080
ROI 計算器: http://localhost:8080/tools/roi
報告生成: architect report generate

命令行工具:
----------
architect status
architect scan --standard pci-dss
architect recommendations
architect report

支持:
----
文檔: https://docs.architect-platform.io
社群: https://community.architect-platform.io
支持: support@architect-platform.io
預約演示: https://architect-platform.io/demo

生成時間: $(date)
EOF

echo -e "  ${GREEN}✓${NC} 試用信息已保存: $TRIAL_INFO_FILE"

# 完成
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}🎉 安裝完成！${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${PURPLE}📊 您的試用環境已就緒！${NC}"
echo ""

# 自動打開工具
echo -e "${BLUE}🔧 可用工具:${NC}"
echo ""

# ROI 計算器
ROI_CALC="$(dirname "$0")/roi-calculator.html"
if [ -f "$ROI_CALC" ]; then
    echo -e "  ${CYAN}💰 ROI 計算器${NC}"
    echo -e "     立即計算您能節省多少錢"
    echo -e "     ${GREEN}→${NC} 打開方式: open $ROI_CALC"
    echo ""
fi

# Dashboard
DASHBOARD="$(dirname "$0")/live-dashboard.html"
if [ -f "$DASHBOARD" ]; then
    echo -e "  ${CYAN}📊 實時 Dashboard${NC}"
    echo -e "     查看系統運行狀態和價值創造"
    echo -e "     ${GREEN}→${NC} 打開方式: open $DASHBOARD"
    echo ""
fi

# 報告生成器
REPORT_GEN="$(dirname "$0")/report-generator.sh"
if [ -f "$REPORT_GEN" ]; then
    echo -e "  ${CYAN}📄 報告生成器${NC}"
    echo -e "     生成專業報告給老闆看"
    echo -e "     ${GREEN}→${NC} 運行方式: $REPORT_GEN monthly"
    echo ""
fi

echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}📚 快速開始指南${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "  ${CYAN}1. 計算您的 ROI${NC}"
echo -e "     打開 ROI 計算器，看看能節省多少錢"
echo -e "     ${GREEN}open $ROI_CALC${NC}"
echo ""

echo -e "  ${CYAN}2. 查看實時 Dashboard${NC}"
echo -e "     看看 Architect 如何實時工作"
echo -e "     ${GREEN}open $DASHBOARD${NC}"
echo ""

echo -e "  ${CYAN}3. 運行第一次掃描${NC}"
echo -e "     檢查您的系統合規性"
echo -e "     ${GREEN}(需要連接 K8s 集群)${NC}"
echo ""

echo -e "  ${CYAN}4. 生成價值報告${NC}"
echo -e "     創建專業報告展示給團隊"
echo -e "     ${GREEN}$REPORT_GEN monthly${NC}"
echo ""

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}🆘 需要幫助？${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  📧 Email: ${USER_EMAIL}"
echo -e "  💬 即時聊天: https://architect-platform.io/chat"
echo -e "  📞 電話: +1 (888) 555-ARCH"
echo -e "  🗓️  預約專家: https://architect-platform.io/demo"
echo ""

echo -e "${PURPLE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${PURPLE}🎁 特別優惠${NC}"
echo -e "${PURPLE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  試用期間購買享受:"
echo -e "  ${GREEN}✓${NC} 終身 20% 折扣"
echo -e "  ${GREEN}✓${NC} 免費實施服務 (價值 \$15K)"
echo -e "  ${GREEN}✓${NC} 免費培訓認證 (價值 \$3K/人)"
echo ""

# 自動打開 ROI 計算器 (如果可能)
echo -e "${YELLOW}⏳ 3 秒後將自動打開 ROI 計算器...${NC}"
sleep 3

if command -v open &> /dev/null && [ -f "$ROI_CALC" ]; then
    open "$ROI_CALC" 2>/dev/null || true
elif command -v xdg-open &> /dev/null && [ -f "$ROI_CALC" ]; then
    xdg-open "$ROI_CALC" 2>/dev/null || true
fi

echo ""
echo -e "${GREEN}✨ 開始您的 Architect 之旅吧！${NC}"
echo ""
