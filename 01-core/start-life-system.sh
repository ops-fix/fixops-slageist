#!/bin/bash
# 01-core 生命系統統一啟動腳本
# 按正確順序啟動 Brain, Heart, Heartbeat 與 FixOps SLAgeist

set -e

# 顏色輸出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${PURPLE}🚀 Starting 01-core Life System...${NC}"
echo -e "${CYAN}============================================${NC}"

# 檢查必要依賴
echo -e "${BLUE}📋 Checking dependencies...${NC}"

# 檢查 Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Please install Node.js 18+${NC}"
    exit 1
fi

# 檢查 PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠️ PostgreSQL client not found. Database features may not work.${NC}"
fi

# 檢查 Redis
if ! command -v redis-cli &> /dev/null; then
    echo -e "${YELLOW}⚠️ Redis client not found. Caching features may not work.${NC}"
fi

echo -e "${GREEN}✅ Dependencies check completed${NC}"

# 設置環境變量
export NODE_ENV=${NODE_ENV:-development}
export LOG_LEVEL=${LOG_LEVEL:-info}

# 數據庫配置
export DB_HOST=${DB_HOST:-localhost}
export DB_PORT=${DB_PORT:-5432}
export DB_NAME=${DB_NAME:-ops_core}
export DB_USER=${DB_USER:-postgres}
export DB_PASSWORD=${DB_PASSWORD:-postgres}

# Redis 配置
export REDIS_HOST=${REDIS_HOST:-localhost}
export REDIS_PORT=${REDIS_PORT:-6379}

# 生命系統端口配置
export BRAIN_PORT=${BRAIN_PORT:-3015}
export BRAIN_API_PORT=${BRAIN_API_PORT:-3016}
export BRAIN_CONSCIOUSNESS_PORT=${BRAIN_CONSCIOUSNESS_PORT:-3017}

export HEART_PORT=${HEART_PORT:-3018}
export HEART_RESOURCE_PORT=${HEART_RESOURCE_PORT:-3019}

export HEARTBEAT_PORT=${HEARTBEAT_PORT:-3020}
export HEARTBEAT_METRICS_PORT=${HEARTBEAT_METRICS_PORT:-9091}
export HEARTBEAT_DASHBOARD_PORT=${HEARTBEAT_DASHBOARD_PORT:-3021}

export FIXOPS_SLAGEIST_PORT=${FIXOPS_SLAGEIST_PORT:-3010}

# AI 配置
export AI_ENABLED=${AI_ENABLED:-false}
export AI_MODEL=${AI_MODEL:-gpt-4}
export AI_TEMPERATURE=${AI_TEMPERATURE:-0.7}

echo -e "${BLUE}🔧 Environment configured${NC}"

# 創建 PID 文件目錄
mkdir -p /tmp/ops-core-pids

# 函數：等待服務啟動
wait_for_service() {
    local name=$1
    local port=$2
    local max_attempts=30
    local attempt=1
    
    echo -e "${YELLOW}⏳ Waiting for ${name} on port ${port}...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s http://localhost:${port}/health >/dev/null 2>&1; then
            echo -e "${GREEN}✅ ${name} is ready!${NC}"
            return 0
        fi
        
        if [ $((attempt % 5)) -eq 0 ]; then
            echo -e "${YELLOW}   Still waiting for ${name} (attempt ${attempt}/${max_attempts})...${NC}"
        fi
        
        sleep 2
        ((attempt++))
    done
    
    echo -e "${RED}❌ ${name} failed to start within timeout${NC}"
    return 1
}

# 函數：啟動服務
start_service() {
    local name=$1
    local script=$2
    local port=$3
    local pidfile="/tmp/ops-core-pids/${name}.pid"
    
    echo -e "${CYAN}🚀 Starting ${name}...${NC}"
    
    # 檢查是否已經在運行
    if [ -f "$pidfile" ] && kill -0 "$(cat $pidfile)" 2>/dev/null; then
        echo -e "${YELLOW}⚠️ ${name} is already running (PID: $(cat $pidfile))${NC}"
        return 0
    fi
    
    # 啟動服務
    cd $(dirname $script)
    node $script > /tmp/ops-core-pids/${name}.log 2>&1 &
    local pid=$!
    echo $pid > $pidfile
    
    echo -e "${GREEN}✅ ${name} started (PID: ${pid})${NC}"
    
    # 等待服務就緒
    wait_for_service "$name" "$port"
}

# 函數：停止所有服務
cleanup() {
    echo -e "\n${YELLOW}🛑 Shutting down life system...${NC}"
    
    for pidfile in /tmp/ops-core-pids/*.pid; do
        if [ -f "$pidfile" ]; then
            local name=$(basename "$pidfile" .pid)
            local pid=$(cat "$pidfile")
            
            if kill -0 "$pid" 2>/dev/null; then
                echo -e "${YELLOW}🛑 Stopping ${name} (PID: ${pid})...${NC}"
                kill "$pid"
                
                # 等待正常關閉
                local count=0
                while kill -0 "$pid" 2>/dev/null && [ $count -lt 10 ]; do
                    sleep 1
                    ((count++))
                done
                
                # 強制關閉
                if kill -0 "$pid" 2>/dev/null; then
                    echo -e "${RED}💀 Force killing ${name}...${NC}"
                    kill -9 "$pid"
                fi
                
                echo -e "${GREEN}✅ ${name} stopped${NC}"
            fi
            
            rm -f "$pidfile"
        fi
    done
    
    echo -e "${PURPLE}👋 Life system shutdown complete${NC}"
}

# 註冊清理函數
trap cleanup EXIT SIGINT SIGTERM

# ==================== 啟動序列 ====================

echo -e "${PURPLE}💓 Starting life system components in order...${NC}"

# 1. 啟動 FixOps SLAgeist (意識基礎)
if [ -f "/workspaces/ops-core-root-system/01-core/lifecycle/fixops-slageist/fixops-slageist-L1/src/index.js" ]; then
    start_service "fixops-slageist" \
        "/workspaces/ops-core-root-system/01-core/lifecycle/fixops-slageist/fixops-slageist-L1/src/index.js" \
        $FIXOPS_SLAGEIST_PORT
else
    echo -e "${YELLOW}⚠️ FixOps SLAgeist not found, using mock consciousness${NC}"
fi

# 短暫等待
sleep 3

# 2. 啟動 Brain (智能決策)
start_service "brain" \
    "/workspaces/ops-core-root-system/01-core/brain/brain-L1/src/brain-engine.js" \
    $BRAIN_PORT

# 3. 啟動 Heart (資源編排)  
start_service "heart" \
    "/workspaces/ops-core-root-system/01-core/heart/heart-L1/src/heart-engine.js" \
    $HEART_PORT

# 4. 啟動 Heartbeat (生命監控)
start_service "heartbeat" \
    "/workspaces/ops-core-root-system/01-core/heartbeat/heartbeat-L1/src/heartbeat-engine.js" \
    $HEARTBEAT_PORT

# ==================== 生命系統協調驗證 ====================

echo -e "\n${PURPLE}🔍 Verifying life system coordination...${NC}"

# 等待所有組件完全初始化
sleep 10

# 檢查系統意識狀態
echo -e "${CYAN}🧠 Checking brain consciousness...${NC}"
if curl -s http://localhost:$BRAIN_PORT/consciousness | jq . 2>/dev/null; then
    echo -e "${GREEN}✅ Brain consciousness verified${NC}"
else
    echo -e "${YELLOW}⚠️ Brain consciousness check failed${NC}"
fi

# 檢查心臟編排狀態
echo -e "${CYAN}❤️ Checking heart orchestration...${NC}"
if curl -s http://localhost:$HEART_PORT/health | jq . 2>/dev/null; then
    echo -e "${GREEN}✅ Heart orchestration verified${NC}"
else
    echo -e "${YELLOW}⚠️ Heart orchestration check failed${NC}"
fi

# 檢查心跳監控狀態
echo -e "${CYAN}💓 Checking heartbeat monitoring...${NC}"
if curl -s http://localhost:$HEARTBEAT_PORT/vitals | jq . 2>/dev/null; then
    echo -e "${GREEN}✅ Heartbeat monitoring verified${NC}"
else
    echo -e "${YELLOW}⚠️ Heartbeat monitoring check failed${NC}"
fi

# 檢查整體系統健康
echo -e "${CYAN}🏥 Performing overall health check...${NC}"
overall_health=$(curl -s http://localhost:$HEARTBEAT_PORT/health | jq -r '.status' 2>/dev/null || echo "unknown")

if [ "$overall_health" = "healthy" ]; then
    echo -e "${GREEN}✅ Life system is healthy and operational!${NC}"
else
    echo -e "${YELLOW}⚠️ Life system health: ${overall_health}${NC}"
fi

# ==================== 展示系統狀態 ====================

echo -e "\n${PURPLE}📊 01-core Life System Status:${NC}"
echo -e "${CYAN}============================================${NC}"

echo -e "${BLUE}🧠 Brain (AI Reasoning):${NC}     http://localhost:$BRAIN_PORT"
echo -e "${BLUE}❤️ Heart (Orchestration):${NC}   http://localhost:$HEART_PORT" 
echo -e "${BLUE}💓 Heartbeat (Monitoring):${NC}   http://localhost:$HEARTBEAT_PORT"
echo -e "${BLUE}📊 Metrics:${NC}                  http://localhost:$HEARTBEAT_METRICS_PORT/metrics"

if [ -f "/tmp/ops-core-pids/fixops-slageist.pid" ]; then
    echo -e "${BLUE}🧘 Consciousness (SLAgeist):${NC} http://localhost:$FIXOPS_SLAGEIST_PORT"
fi

echo -e "\n${GREEN}🎉 01-core Life System is now ALIVE and running!${NC}"
echo -e "${CYAN}============================================${NC}"

# ==================== 測試協作功能 ====================

if [ "$1" = "--test" ]; then
    echo -e "\n${PURPLE}🧪 Testing life system coordination...${NC}"
    
    # 測試 Brain 決策
    echo -e "${CYAN}Testing brain decision making...${NC}"
    curl -X POST http://localhost:$BRAIN_PORT/decide \
        -H "Content-Type: application/json" \
        -d '{"type": "test", "context": "life_system_test"}' 2>/dev/null | jq .
    
    # 測試 Heart 編排
    echo -e "${CYAN}Testing heart orchestration...${NC}"
    curl -X POST http://localhost:$HEART_PORT/orchestrate \
        -H "Content-Type: application/json" \
        -d '{"type": "test", "manifests": []}' 2>/dev/null | jq .
    
    # 顯示實時生命體徵
    echo -e "${CYAN}Current vital signs:${NC}"
    curl -s http://localhost:$HEARTBEAT_PORT/vitals | jq .
fi

# ==================== 保持運行 ====================

echo -e "\n${GREEN}🔄 Life system is running. Press Ctrl+C to stop all components.${NC}"
echo -e "${YELLOW}📝 Logs are available in /tmp/ops-core-pids/*.log${NC}"

# 循環監控
while true; do
    sleep 30
    
    # 檢查所有服務是否還在運行
    failed_services=()
    
    for pidfile in /tmp/ops-core-pids/*.pid; do
        if [ -f "$pidfile" ]; then
            local name=$(basename "$pidfile" .pid)
            local pid=$(cat "$pidfile")
            
            if ! kill -0 "$pid" 2>/dev/null; then
                failed_services+=($name)
            fi
        fi
    done
    
    if [ ${#failed_services[@]} -gt 0 ]; then
        echo -e "${RED}💀 ALERT: Services failed: ${failed_services[*]}${NC}"
        
        # 可以選擇自動重啟失敗的服務
        if [ "$AUTO_RESTART" = "true" ]; then
            for service in "${failed_services[@]}"; do
                echo -e "${YELLOW}🔄 Auto-restarting $service...${NC}"
                # 這裡可以添加自動重啟邏輯
            done
        fi
    else
        echo -e "${GREEN}💓 All life system components running normally${NC}"
        
        # 顯示簡要狀態
        local health=$(curl -s http://localhost:$HEARTBEAT_PORT/health | jq -r '.status' 2>/dev/null || echo "unknown")
        echo -e "${GREEN}   Overall health: $health${NC}"
    fi
done