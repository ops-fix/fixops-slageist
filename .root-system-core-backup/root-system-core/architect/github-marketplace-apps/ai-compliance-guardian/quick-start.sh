#!/bin/bash

# ==============================================
# 🚀 AI Compliance Guardian - Quick Start Script
# ==============================================
#
# 这个脚本会自动设置并启动 AI Compliance Guardian
#
# 使用方法:
#   ./quick-start.sh
#
# ==============================================

set -e  # 遇到错误时退出

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印彩色消息
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_header() {
    echo ""
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}$(printf '=%.0s' {1..60})${NC}"
}

# 检查命令是否存在
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# 主函数
main() {
    print_header "🤖 AI Compliance Guardian - Quick Start"

    print_info "检查系统要求..."

    # 检查 Node.js
    if ! command_exists node; then
        print_error "未找到 Node.js。请先安装 Node.js 18+ (https://nodejs.org)"
        exit 1
    fi

    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js 版本太低。需要 18+，当前: $(node -v)"
        exit 1
    fi
    print_success "Node.js $(node -v) ✓"

    # 检查 npm
    if ! command_exists npm; then
        print_error "未找到 npm"
        exit 1
    fi
    print_success "npm $(npm -v) ✓"

    # 检查 Docker (可选)
    if command_exists docker; then
        print_success "Docker $(docker -v | cut -d' ' -f3 | tr -d ',') ✓"
        DOCKER_AVAILABLE=true
    else
        print_warning "Docker 未安装 (可选，用于本地数据库)"
        DOCKER_AVAILABLE=false
    fi

    # 步骤 1: 安装依赖
    print_header "📦 步骤 1: 安装依赖"
    if [ -d "node_modules" ]; then
        print_info "依赖已存在，跳过安装"
    else
        print_info "安装 npm 包..."
        npm install
        print_success "依赖安装完成"
    fi

    # 步骤 2: 配置环境变量
    print_header "⚙️  步骤 2: 配置环境变量"

    if [ -f ".env" ]; then
        print_warning ".env 文件已存在"
        read -p "是否覆盖? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_info "跳过配置"
        else
            cp .env.example .env
            print_success "已创建 .env 文件"
        fi
    else
        cp .env.example .env
        print_success "已创建 .env 文件"
    fi

    # 检查必需的环境变量
    print_info "检查配置..."

    source .env

    MISSING_VARS=()

    if [ -z "$GITHUB_APP_ID" ]; then
        MISSING_VARS+=("GITHUB_APP_ID")
    fi

    if [ -z "$GITHUB_PRIVATE_KEY" ] && [ -z "$GITHUB_PRIVATE_KEY_BASE64" ]; then
        MISSING_VARS+=("GITHUB_PRIVATE_KEY")
    fi

    if [ -z "$GITHUB_WEBHOOK_SECRET" ]; then
        MISSING_VARS+=("GITHUB_WEBHOOK_SECRET")
    fi

    if [ ${#MISSING_VARS[@]} -gt 0 ]; then
        print_warning "以下环境变量未设置:"
        for var in "${MISSING_VARS[@]}"; do
            echo "  - $var"
        done
        echo ""
        print_info "请编辑 .env 文件并填写这些值"
        print_info "详细说明请查看: ../AUTOMATION_SETUP_GUIDE.md"
        echo ""
        read -p "是否现在编辑 .env? (Y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Nn]$ ]]; then
            ${EDITOR:-vi} .env
        fi
    else
        print_success "所有必需的环境变量已设置"
    fi

    # 步骤 3: 启动数据库 (Docker)
    print_header "🗄️  步骤 3: 启动数据库"

    if [ "$DOCKER_AVAILABLE" = true ]; then
        read -p "是否使用 Docker 启动本地数据库? (Y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Nn]$ ]]; then
            print_info "启动 PostgreSQL..."
            docker run -d \
                --name compliance-db \
                -e POSTGRES_PASSWORD=${DB_PASSWORD:-postgres} \
                -e POSTGRES_DB=${DB_NAME:-compliance_guardian} \
                -p ${DB_PORT:-5432}:5432 \
                postgres:15-alpine \
                2>/dev/null || print_warning "数据库容器已在运行"

            print_info "启动 Redis..."
            docker run -d \
                --name compliance-redis \
                -p ${REDIS_PORT:-6379}:6379 \
                redis:7-alpine \
                2>/dev/null || print_warning "Redis 容器已在运行"

            print_success "数据库已启动"
            sleep 3  # 等待数据库启动
        fi
    else
        print_warning "请确保 PostgreSQL 和 Redis 正在运行"
    fi

    # 步骤 4: 数据库迁移
    print_header "🔄 步骤 4: 数据库迁移"

    if [ -f "migrations/001_initial.sql" ]; then
        print_info "运行数据库迁移..."
        # npm run migrate
        print_warning "TODO: 运行 npm run migrate"
    else
        print_warning "未找到迁移文件"
    fi

    # 步骤 5: 构建应用
    print_header "🔨 步骤 5: 构建应用"

    if [ -d "dist" ]; then
        print_info "dist 目录已存在，跳过构建"
    else
        print_info "编译 TypeScript..."
        npm run build
        print_success "构建完成"
    fi

    # 步骤 6: 使用 ngrok 暴露本地服务 (开发模式)
    if [ "$NODE_ENV" != "production" ]; then
        print_header "🌐 步骤 6: 暴露本地服务 (ngrok)"

        if command_exists ngrok; then
            print_info "是否启动 ngrok? (用于接收 GitHub webhooks)"
            read -p "(Y/n): " -n 1 -r
            echo
            if [[ ! $REPLY =~ ^[Nn]$ ]]; then
                print_info "启动 ngrok (在新终端窗口中)..."
                print_warning "请在新终端中运行: ngrok http ${PORT:-3000}"
                print_info "然后将 ngrok URL 更新到 .env 的 WEBHOOK_URL"
                read -p "按回车继续..."
            fi
        else
            print_warning "ngrok 未安装"
            print_info "安装: brew install ngrok (macOS)"
            print_info "或访问: https://ngrok.com/download"
        fi
    fi

    # 步骤 7: 启动应用
    print_header "🚀 步骤 7: 启动应用"

    print_info "应用将在以下地址启动:"
    echo "  - Health Check: http://localhost:${PORT:-3000}/health"
    echo "  - Webhook: ${WEBHOOK_URL:-http://localhost:3000}/api/webhooks"
    echo "  - Metrics: http://localhost:${PORT:-3000}/metrics"
    echo ""

    read -p "是否现在启动应用? (Y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Nn]$ ]]; then
        print_success "启动中..."

        if [ "$NODE_ENV" = "production" ]; then
            npm start
        else
            npm run dev
        fi
    else
        print_info "稍后可手动启动:"
        echo "  开发模式: npm run dev"
        echo "  生产模式: npm start"
    fi
}

# 运行主函数
main

print_success "设置完成！"
echo ""
print_info "下一步:"
echo "  1. 确保 .env 中的 GitHub App 凭证正确"
echo "  2. 如果使用 ngrok，更新 GitHub App 的 Webhook URL"
echo "  3. 安装 App 到测试仓库"
echo "  4. 创建 PR 测试自动化"
echo ""
print_info "详细文档: ../AUTOMATION_SETUP_GUIDE.md"
echo ""
