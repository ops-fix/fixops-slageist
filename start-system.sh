#!/bin/bash

# GitOps Autopilot - 系統啟動腳本
# 將 01-13 tier 整合為完整運行的系統

set -e

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║        GitOps Autopilot - 完整系統啟動                        ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# 顏色定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 檢查 Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker 未安裝${NC}"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose 未安裝${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker 環境檢查通過${NC}"
echo ""

# 創建必要的目錄
echo "📁 創建必要的目錄..."
mkdir -p 08-observability/grafana/dashboards
mkdir -p logs

# 啟動服務
echo ""
echo "🚀 啟動所有服務..."
echo ""
docker-compose up -d

# 等待服務就緒
echo ""
echo "⏳ 等待服務啟動..."
sleep 10

# 健康檢查
echo ""
echo "🏥 健康檢查..."
echo ""

check_service() {
    local name=$1
    local url=$2
    
    if curl -s -f "$url" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ $name${NC}"
        return 0
    else
        echo -e "${RED}❌ $name${NC}"
        return 1
    fi
}

check_service "API Gateway      " "http://localhost:8080/health"
check_service "Frontend         " "http://localhost:3000"
check_service "Identity Service " "http://localhost:3001/health"
check_service "Prometheus       " "http://localhost:9090/-/healthy"
check_service "Grafana          " "http://localhost:3005/api/health"

# 顯示服務端點
echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                    🎯 服務端點                                 ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "前端應用:          http://localhost:3000"
echo "API Gateway:       http://localhost:8080"
echo "身份認證:          http://localhost:3001"
echo "Prometheus:        http://localhost:9090"
echo "Grafana:           http://localhost:3005 (admin/admin)"
echo ""
echo "PostgreSQL:        localhost:5432 (postgres/postgres)"
echo "Redis:             localhost:6379"
echo ""

# 顯示網路架構
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                    🌐 內部網路架構                             ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "core-network (172.20.0.0/16):"
echo "  ├── identity-service"
echo "  ├── event-bus (Redis)"
echo "  ├── policy-evaluator"
echo "  └── database (PostgreSQL)"
echo ""
echo "ai-network (172.21.0.0/16):"
echo "  └── ai-agent"
echo ""
echo "app-network (172.22.0.0/16):"
echo "  ├── frontend"
echo "  ├── backend"
echo "  └── grafana"
echo ""

# 顯示層級整合
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                    📦 Tier 整合狀態                            ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "✅ 01-core:          identity-service, event-bus"
echo "⏳ 02-intelligence:  ai-agent (mock)"
echo "⏳ 03-ai-governance: policy-evaluator (mock)"
echo "✅ 04-platform:      api-gateway (Nginx)"
echo "✅ 05-applications:  frontend, backend"
echo "⏳ 07-security:      vulnerability-scanner"
echo "✅ 08-observability: prometheus, grafana"
echo ""

# 使用說明
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                    📖 快速使用指南                             ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "查看日誌:"
echo "  docker-compose logs -f [服務名]"
echo ""
echo "停止系統:"
echo "  docker-compose down"
echo ""
echo "重啟服務:"
echo "  docker-compose restart [服務名]"
echo "  或使用專用腳本: ./restart-backend.sh"
echo ""
echo "查看網路:"
echo "  docker network ls"
echo "  docker network inspect ops-core-root-system_core-network"
echo ""
echo "進入服務:"
echo "  docker-compose exec [服務名] sh"
echo ""

echo -e "${GREEN}✨ 系統啟動完成！${NC}"
echo ""
