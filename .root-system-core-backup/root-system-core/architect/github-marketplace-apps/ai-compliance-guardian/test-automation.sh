#!/bin/bash

# ==============================================
# 🧪 AI Compliance Guardian - Automation Test
# ==============================================
#
# 这个脚本验证自动化功能是否正常工作
#
# 使用方法:
#   ./test-automation.sh [owner/repo]
#
# ==============================================

set -e

# 颜色输出
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_success() { echo -e "${GREEN}✅ $1${NC}"; }
print_error() { echo -e "${RED}❌ $1${NC}"; }
print_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }
print_header() {
    echo ""
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}$(printf '=%.0s' {1..60})${NC}"
}

# 检查环境
check_environment() {
    print_header "📋 检查环境"

    # 检查 .env
    if [ ! -f ".env" ]; then
        print_error ".env 文件不存在"
        exit 1
    fi

    source .env

    if [ -z "$GITHUB_APP_ID" ]; then
        print_error "GITHUB_APP_ID 未设置"
        exit 1
    fi

    print_success "环境配置正确"
}

# 测试健康检查
test_health() {
    print_header "🏥 测试健康检查"

    local port=${PORT:-3000}
    local response=$(curl -s -w "%{http_code}" -o /tmp/health.json http://localhost:$port/health 2>/dev/null || echo "000")

    if [ "$response" = "200" ]; then
        print_success "健康检查通过 (HTTP $response)"
        cat /tmp/health.json | jq . 2>/dev/null || cat /tmp/health.json
    else
        print_error "健康检查失败 (HTTP $response)"
        print_warning "应用可能未运行，请先启动: npm run dev"
        exit 1
    fi
}

# 测试 Webhook 端点
test_webhook() {
    print_header "🪝 测试 Webhook 端点"

    local port=${PORT:-3000}
    local response=$(curl -s -w "%{http_code}" -o /dev/null http://localhost:$port/api/webhooks 2>/dev/null || echo "000")

    if [ "$response" = "405" ] || [ "$response" = "200" ]; then
        # 405 Method Not Allowed 是正常的 (GET 不被支持)
        print_success "Webhook 端点可访问"
    else
        print_error "Webhook 端点不可访问 (HTTP $response)"
    fi
}

# 测试 GitHub API 连接
test_github_api() {
    print_header "🔗 测试 GitHub API 连接"

    # 这需要一个简单的 Node.js 脚本
    cat > /tmp/test-github.js << 'EOF'
const { App } = require('octokit');
require('dotenv').config();

const app = new App({
  appId: process.env.GITHUB_APP_ID,
  privateKey: process.env.GITHUB_PRIVATE_KEY,
});

app.octokit.rest.apps.getAuthenticated()
  .then(({ data }) => {
    console.log('✅ GitHub API 连接成功');
    console.log(`   App: ${data.name}`);
    console.log(`   Owner: ${data.owner.login}`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ GitHub API 连接失败:', error.message);
    process.exit(1);
  });
EOF

    if node /tmp/test-github.js; then
        print_success "GitHub API 认证成功"
    else
        print_error "GitHub API 认证失败"
        print_warning "请检查 GITHUB_APP_ID 和 GITHUB_PRIVATE_KEY"
        exit 1
    fi
}

# 测试数据库连接
test_database() {
    print_header "🗄️  测试数据库连接"

    # PostgreSQL
    if command -v psql >/dev/null 2>&1; then
        if psql -h ${DB_HOST:-localhost} -p ${DB_PORT:-5432} -U ${DB_USER:-postgres} -d ${DB_NAME:-compliance_guardian} -c "SELECT 1;" >/dev/null 2>&1; then
            print_success "PostgreSQL 连接成功"
        else
            print_warning "PostgreSQL 连接失败"
        fi
    else
        print_warning "psql 未安装，跳过 PostgreSQL 测试"
    fi

    # Redis
    if command -v redis-cli >/dev/null 2>&1; then
        if redis-cli -h ${REDIS_HOST:-localhost} -p ${REDIS_PORT:-6379} ping >/dev/null 2>&1; then
            print_success "Redis 连接成功"
        else
            print_warning "Redis 连接失败"
        fi
    else
        print_warning "redis-cli 未安装，跳过 Redis 测试"
    fi
}

# 创建测试 PR (如果提供了仓库)
test_pr_automation() {
    if [ -z "$1" ]; then
        print_info "未提供测试仓库，跳过 PR 自动化测试"
        print_info "使用方法: ./test-automation.sh owner/repo"
        return
    fi

    print_header "🔬 测试 PR 自动化"

    local repo=$1
    local owner=$(echo $repo | cut -d'/' -f1)
    local repo_name=$(echo $repo | cut -d'/' -f2)

    print_info "测试仓库: $repo"

    # 检查 gh CLI
    if ! command -v gh >/dev/null 2>&1; then
        print_warning "gh CLI 未安装，无法自动创建测试 PR"
        print_info "请手动创建 PR 并观察以下自动化行为:"
        echo "  1. ✅ GitHub Check Run 自动创建"
        echo "  2. ✅ PR 自动评论（列出违规）"
        echo "  3. ✅ 如启用自动修复，创建修复 PR"
        echo "  4. ✅ Slack 通知（如配置）"
        return
    fi

    print_info "创建测试分支..."

    # 克隆仓库（如果不存在）
    if [ ! -d "/tmp/test-repo" ]; then
        gh repo clone $repo /tmp/test-repo 2>/dev/null || {
            print_error "无法克隆仓库 $repo"
            return
        }
    fi

    cd /tmp/test-repo

    # 创建测试分支
    local branch_name="test-compliance-$(date +%s)"
    git checkout -b $branch_name

    # 创建包含合规问题的文件
    cat > test-compliance-issues.js << 'JSEOF'
// 🚨 这个文件包含多个合规问题用于测试

// 问题1: 硬编码密码 (CRITICAL)
const password = "admin123";
const apiKey = "sk-1234567890abcdef";

// 问题2: console.log 不应在生产代码中 (MEDIUM)
console.log("User data:", userData);
console.log("API Response:", response);

// 问题3: 使用 var 代替 const/let (LOW)
var username = "admin";
var token = "secret-token";

// 问题4: 没有错误处理 (HIGH)
function processUserData(data) {
  return data.process();
}

// 问题5: SQL 注入风险 (CRITICAL)
function getUserByName(name) {
  const query = "SELECT * FROM users WHERE name = '" + name + "'";
  return db.query(query);
}

module.exports = { processUserData, getUserByName };
JSEOF

    git add test-compliance-issues.js
    git commit -m "test: Add file with compliance violations"
    git push origin $branch_name

    print_success "测试分支已创建: $branch_name"

    # 创建 PR
    print_info "创建 Pull Request..."

    local pr_url=$(gh pr create \
        --title "🧪 Test: Compliance Check Automation" \
        --body "这是一个测试 PR，用于验证 AI Compliance Guardian 的自动化功能。

## 预期行为

1. ✅ **GitHub Check Run 自动创建**
   - 状态: Failed (因为包含违规)
   - 显示: 5+ 个合规问题

2. ✅ **PR 自动评论**
   - Bot 自动添加评论
   - 列出所有违规项
   - 提供修复建议

3. ✅ **自动修复 (如启用)**
   - 创建新的修复 PR
   - 标题: 🤖 Auto-fix: Compliance Violations
   - 包含修复代码

4. ✅ **Slack 通知 (如配置)**
   - 收到扫描完成通知

## 测试命令

在此 PR 中评论以下命令进行测试:

\`\`\`
/compliance scan
\`\`\`

\`\`\`
/compliance report
\`\`\`

---
🤖 此 PR 由自动化测试脚本生成" 2>&1)

    print_success "Pull Request 已创建: $pr_url"

    echo ""
    print_info "请在 GitHub 上观察以下自动化行为:"
    echo "  1. Check Run 状态（应该显示失败）"
    echo "  2. Bot 评论（列出 5+ 个违规）"
    echo "  3. 如启用自动修复，查看是否创建修复 PR"
    echo ""
    print_info "PR URL: $pr_url"

    # 等待一段时间后检查结果
    print_info "等待 30 秒后检查自动化结果..."
    sleep 30

    # 检查 PR 的 checks
    print_info "检查 PR Checks..."
    gh pr checks $pr_url

    cd - >/dev/null
}

# 运行所有测试
main() {
    print_header "🚀 AI Compliance Guardian - 自动化测试"

    check_environment
    test_health
    test_webhook
    test_github_api
    test_database

    if [ -n "$1" ]; then
        test_pr_automation "$1"
    fi

    echo ""
    print_success "所有测试完成！"
    echo ""
    print_info "如果所有测试通过，您的自动化设置是正确的 ✅"
    echo ""
}

main "$@"
