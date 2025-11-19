#!/bin/bash

# 後端服務重啟腳本
# 用於快速重啟後端服務，支持不同的重啟模式

set -e

# 顏色定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 顯示幫助信息
show_help() {
    cat << EOF
╔═══════════════════════════════════════════════════════════════╗
║              後端服務重啟工具 (Backend Restart Tool)          ║
╚═══════════════════════════════════════════════════════════════╝

使用方式: $0 [選項]

選項:
  -h, --help              顯示此幫助信息
  -m, --mode MODE         重啟模式 (quick|rebuild|full)
                          - quick:   快速重啟 (預設)
                          - rebuild: 重新構建並重啟
                          - full:    完全重啟所有依賴服務
  -l, --logs              重啟後顯示日誌
  -c, --check             重啟後進行健康檢查

何時需要重啟後端服務:
  ✓ 修改了後端代碼 (src/ 目錄下的文件)
  ✓ 修改了環境變數配置 (.env 文件)
  ✓ 修改了 package.json 依賴
  ✓ 修改了 Dockerfile
  ✓ 後端服務出現錯誤或無回應

何時不需要重啟:
  ✗ 修改了前端代碼 (前端有熱重載)
  ✗ 修改了文檔或配置文件 (非運行時配置)
  ✗ 僅查看日誌或調試

範例:
  $0                      # 快速重啟
  $0 -m rebuild           # 重新構建並重啟
  $0 -m full -l           # 完全重啟並顯示日誌
  $0 -c                   # 快速重啟並進行健康檢查

EOF
}

# 檢查 Docker 環境
check_docker() {
    echo -e "${BLUE}🔍 檢查 Docker 環境...${NC}"
    
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker 未安裝${NC}"
        exit 1
    fi
    
    # 嘗試使用 docker compose (v2) 或 docker-compose (v1)
    if docker compose version &> /dev/null; then
        DOCKER_COMPOSE="docker compose"
    elif command -v docker-compose &> /dev/null; then
        DOCKER_COMPOSE="docker-compose"
    else
        echo -e "${RED}❌ Docker Compose 未安裝${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Docker 環境正常${NC}"
}

# 快速重啟
quick_restart() {
    echo -e "${BLUE}🔄 快速重啟後端服務...${NC}"
    $DOCKER_COMPOSE restart backend
    echo -e "${GREEN}✅ 後端服務已重啟${NC}"
}

# 重新構建並重啟
rebuild_restart() {
    echo -e "${BLUE}🏗️ 重新構建後端服務...${NC}"
    echo -e "${YELLOW}⏳ 停止現有容器...${NC}"
    $DOCKER_COMPOSE stop backend
    
    echo -e "${YELLOW}⏳ 構建新鏡像...${NC}"
    $DOCKER_COMPOSE build --no-cache backend
    
    echo -e "${YELLOW}⏳ 啟動服務...${NC}"
    $DOCKER_COMPOSE up -d backend
    
    echo -e "${GREEN}✅ 後端服務已重新構建並啟動${NC}"
}

# 完全重啟 (包含依賴服務)
full_restart() {
    echo -e "${BLUE}🔄 完全重啟後端及其依賴服務...${NC}"
    
    echo -e "${YELLOW}⏳ 停止相關服務...${NC}"
    $DOCKER_COMPOSE stop backend database event-bus
    
    echo -e "${YELLOW}⏳ 啟動依賴服務...${NC}"
    $DOCKER_COMPOSE up -d database event-bus
    
    echo -e "${YELLOW}⏳ 等待依賴服務就緒...${NC}"
    # 等待 PostgreSQL 準備就緒
    local wait_time=${DEPENDENCY_WAIT_TIME:-10}
    sleep 5
    
    for i in $(seq 1 $wait_time); do
        if $DOCKER_COMPOSE exec -T database pg_isready -U postgres >/dev/null 2>&1; then
            echo -e "${GREEN}✅ 資料庫已就緒${NC}"
            break
        fi
        if [ $i -eq $wait_time ]; then
            echo -e "${YELLOW}⚠️ 資料庫仍未完全就緒，但繼續啟動後端...${NC}"
        fi
        sleep 1
    done
    
    echo -e "${YELLOW}⏳ 啟動後端服務...${NC}"
    $DOCKER_COMPOSE up -d backend
    
    echo -e "${GREEN}✅ 所有服務已重啟${NC}"
}

# 健康檢查
health_check() {
    echo ""
    echo -e "${BLUE}🏥 執行健康檢查...${NC}"
    
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s http://localhost:3004/health >/dev/null 2>&1; then
            echo -e "${GREEN}✅ 後端服務健康檢查通過${NC}"
            
            # 獲取健康狀態詳情
            local health_info=$(curl -s http://localhost:3004/health)
            echo ""
            echo "健康狀態詳情:"
            
            # 優先使用 jq 解析 JSON，如果不可用則使用 grep
            if command -v jq >/dev/null 2>&1; then
                echo "$health_info" | jq '.'
            else
                echo "$health_info" | grep -E "(status|database|redis|modules)" || echo "$health_info"
            fi
            return 0
        fi
        
        if [ $attempt -eq $max_attempts ]; then
            echo -e "${RED}❌ 健康檢查失敗 - 服務可能未正常啟動${NC}"
            echo ""
            echo -e "${YELLOW}查看日誌以了解詳情:${NC}"
            echo "  $DOCKER_COMPOSE logs backend"
            return 1
        fi
        
        echo -e "${YELLOW}  嘗試 $attempt/$max_attempts...${NC}"
        sleep 2
        ((attempt++))
    done
}

# 顯示日誌
show_logs() {
    echo ""
    echo -e "${BLUE}📋 顯示後端服務日誌 (Ctrl+C 退出)...${NC}"
    echo ""
    $DOCKER_COMPOSE logs -f --tail=50 backend
}

# 主程序
main() {
    local mode="quick"
    local show_logs_flag=false
    local health_check_flag=false
    
    # 解析參數
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -m|--mode)
                if [ -z "$2" ] || [[ "$2" == -* ]]; then
                    echo -e "${RED}錯誤: --mode 需要參數 (quick|rebuild|full)${NC}"
                    exit 1
                fi
                mode="$2"
                shift 2
                ;;
            -l|--logs)
                show_logs_flag=true
                shift
                ;;
            -c|--check)
                health_check_flag=true
                shift
                ;;
            *)
                echo -e "${RED}未知選項: $1${NC}"
                echo "使用 -h 或 --help 查看幫助"
                exit 1
                ;;
        esac
    done
    
    echo ""
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║              後端服務重啟工具 (Backend Restart Tool)          ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo ""
    
    # 檢查環境
    check_docker
    echo ""
    
    # 根據模式執行重啟
    case $mode in
        quick)
            quick_restart
            ;;
        rebuild)
            rebuild_restart
            ;;
        full)
            full_restart
            ;;
        *)
            echo -e "${RED}❌ 無效的重啟模式: $mode${NC}"
            echo "有效模式: quick, rebuild, full"
            exit 1
            ;;
    esac
    
    # 健康檢查
    if [ "$health_check_flag" = true ]; then
        health_check
    fi
    
    # 顯示日誌
    if [ "$show_logs_flag" = true ]; then
        show_logs
    else
        echo ""
        echo -e "${BLUE}💡 提示:${NC}"
        echo "  查看日誌: $DOCKER_COMPOSE logs -f backend"
        echo "  健康檢查: curl http://localhost:3004/health"
        echo "  查看狀態: $DOCKER_COMPOSE ps backend"
    fi
    
    echo ""
    echo -e "${GREEN}✨ 完成！${NC}"
    echo ""
}

# 執行主程序
main "$@"
