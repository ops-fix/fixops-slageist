#!/bin/bash
set -euo pipefail

# PR自動化系統 - 一鍵啟動腳本
# 這個腳本會啟動整個活的系統，不是死的配置文件

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

print_banner() {
    echo -e "${PURPLE}"
    cat << "EOF"
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🚀 PR自動化系統 - 一鍵啟動                                 ║
║   Enterprise PR Automation & Deployment System              ║
║                                                              ║
║   這不是死的配置文件，這是一個活的、能自主運行的系統！        ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}\n"
}

log() { echo -e "${GREEN}[$(date +'%H:%M:%S')]${NC} $1"; }
info() { echo -e "${CYAN}[INFO]${NC} $1"; }
warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }
success() { echo -e "${GREEN}✓${NC} $1"; }

# 檢查前置條件
check_prerequisites() {
    log "檢查系統前置條件..."
    
    local missing=0
    
    # 檢查Docker
    if ! command -v docker &> /dev/null; then
        error "Docker 未安裝"
        missing=1
    else
        success "Docker 已安裝: $(docker --version)"
    fi
    
    # 檢查Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose 未安裝"
        missing=1
    else
        success "Docker Compose 已安裝: $(docker-compose --version)"
    fi
    
    # 檢查Node.js
    if ! command -v node &> /dev/null; then
        warning "Node.js 未安裝 (可選，但建議本地開發使用)"
    else
        success "Node.js 已安裝: $(node --version)"
    fi
    
    if [ $missing -eq 1 ]; then
        error "缺少必要組件，請先安裝"
        exit 1
    fi
    
    success "所有前置條件已滿足\n"
}

# 檢查環境變數
check_env_vars() {
    log "檢查環境變數..."
    
    if [ ! -f ".env" ]; then
        warning ".env 文件不存在，正在創建..."
        cat > .env << EOF
# 數據庫配置
DB_PASSWORD=your_secure_password_here

# GitHub配置
GITHUB_TOKEN=your_github_token_here

# Slack通知
SLACK_WEBHOOK_URL=your_slack_webhook_url_here

# AI功能 (可選)
AI_ENABLED=false
AI_API_ENDPOINT=

# Grafana
GRAFANA_PASSWORD=admin

# S3存儲 (可選)
S3_BUCKET=pr-automation-evidence
S3_ENDPOINT=
EOF
        warning "請編輯 .env 文件並填入必要的配置"
        info "必需配置: DB_PASSWORD, GITHUB_TOKEN"
        echo ""
        read -p "是否現在編輯 .env 文件? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            ${EDITOR:-vi} .env
        else
            error "請手動編輯 .env 文件後再次執行此腳本"
            exit 1
        fi
    else
        success ".env 文件已存在"
    fi
    
    # 加載環境變數
    export $(grep -v '^#' .env | xargs)
    
    # 檢查必需變數
    if [ -z "${GITHUB_TOKEN:-}" ]; then
        error "GITHUB_TOKEN 未設置"
        exit 1
    fi
    
    success "環境變數檢查完成\n"
}

# 構建Docker鏡像
build_images() {
    log "構建Docker鏡像..."
    
    info "這可能需要幾分鐘，請耐心等待...\n"
    
    docker-compose build --parallel
    
    success "Docker鏡像構建完成\n"
}

# 啟動服務
start_services() {
    log "啟動所有服務..."
    
    info "啟動順序:"
    info "  1. PostgreSQL, Redis, Kafka, Zookeeper"
    info "  2. OPA政策引擎"
    info "  3. 核心Controller"
    info "  4. Gate執行Worker"
    info "  5. 部署引擎"
    info "  6. Web Dashboard"
    info "  7. 監控系統 (Prometheus, Grafana, Loki)\n"
    
    docker-compose up -d
    
    success "所有服務已啟動\n"
}

# 等待服務就緒
wait_for_services() {
    log "等待服務就緒..."
    
    local services=("postgres:5432" "redis:6379" "kafka:9092" "controller:8080")
    
    for service in "${services[@]}"; do
        IFS=':' read -r name port <<< "$service"
        info "等待 $name 就緒..."
        
        local max_attempts=30
        local attempt=0
        
        while [ $attempt -lt $max_attempts ]; do
            if docker-compose exec -T $name sh -c "exit 0" &> /dev/null; then
                success "$name 已就緒"
                break
            fi
            
            sleep 2
            ((attempt++))
        done
        
        if [ $attempt -eq $max_attempts ]; then
            warning "$name 啟動超時，可能需要更多時間"
        fi
    done
    
    echo ""
}

# 顯示系統信息
show_system_info() {
    echo -e "${CYAN}"
    cat << "EOF"
╔══════════════════════════════════════════════════════════════╗
║                    🎉 系統啟動成功！                         ║
╚══════════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}\n"
    
    echo -e "${GREEN}📊 訪問地址:${NC}"
    echo -e "  • Web儀表板:    ${BLUE}http://localhost:3000${NC}"
    echo -e "  • API端點:      ${BLUE}http://localhost:8080${NC}"
    echo -e "  • WebSocket:    ${BLUE}ws://localhost:8080/ws${NC}"
    echo -e "  • Prometheus:   ${BLUE}http://localhost:9090${NC}"
    echo -e "  • Grafana:      ${BLUE}http://localhost:3001${NC} (admin/admin)"
    echo ""
    
    echo -e "${GREEN}🔧 有用命令:${NC}"
    echo -e "  • 查看日誌:     ${BLUE}docker-compose logs -f${NC}"
    echo -e "  • 查看狀態:     ${BLUE}docker-compose ps${NC}"
    echo -e "  • 停止系統:     ${BLUE}docker-compose down${NC}"
    echo -e "  • 重啟服務:     ${BLUE}docker-compose restart <service>${NC}"
    echo ""
    
    echo -e "${GREEN}📚 下一步:${NC}"
    echo -e "  1. 打開Web儀表板: http://localhost:3000"
    echo -e "  2. 配置GitHub Webhook指向你的系統"
    echo -e "  3. 創建測試PR觀察自動化流程"
    echo -e "  4. 查看Grafana監控: http://localhost:3001"
    echo ""
    
    echo -e "${GREEN}🚀 系統組件:${NC}"
    docker-compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
    echo ""
}

# 健康檢查
health_check() {
    log "執行健康檢查..."
    
    local services=(
        "http://localhost:8080/health|Controller"
        "http://localhost:9090/-/healthy|Prometheus"
    )
    
    for service in "${services[@]}"; do
        IFS='|' read -r url name <<< "$service"
        
        if curl -sf "$url" > /dev/null 2>&1; then
            success "$name 健康"
        else
            warning "$name 健康檢查失敗"
        fi
    done
    
    echo ""
}

# 清理函數
cleanup() {
    echo ""
    warning "接收到中斷信號，正在清理..."
    docker-compose down
    exit 130
}

# 主函數
main() {
    trap cleanup INT TERM
    
    print_banner
    check_prerequisites
    check_env_vars
    build_images
    start_services
    wait_for_services
    health_check
    show_system_info
    
    info "系統正在運行中..."
    info "按 Ctrl+C 停止系統"
    
    # 跟蹤日誌
    docker-compose logs -f
}

# 執行
main "$@"
