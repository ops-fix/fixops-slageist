#!/bin/bash

set -e

echo "🔧 Keystone Platform - 企业级治理平台开发环境初始化"

# 检查必要工具
echo "📋 验证开发环境工具链..."
command -v node >/dev/null 2>&1 || { echo "Node.js 未安装"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm 未安装"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker 未安装"; exit 1; }
command -v kubectl >/dev/null 2>&1 || { echo "kubectl 未安装"; exit 1; }

echo "✅ 基础工具链验证通过"

# 安装项目依赖
echo "📦 安装项目依赖..."
npm install

# 安装开发依赖
echo "🔧 安装开发工具..."
npm install -g @types/node typescript ts-node nodemon

# 初始化Git配置
echo "🔗 配置Git..."
git config --global user.name "Keystone Platform Developer"
git config --global user.email "developer@keystone-platform.com"
git config --global init.defaultBranch main

# 创建必要的开发目录
echo "📁 创建开发目录结构..."
mkdir -p .vscode
mkdir -p .github/workflows
mkdir -p scripts
mkdir -p tests/integration

# 设置开发环境变量
echo "⚙️ 配置环境变量..."
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo "📄 环境变量模板已创建: .env.local"
fi

# 验证开发环境
echo "🔍 验证开发环境配置..."
node -e "
const pkg = require('./package.json');
console.log('📦 项目信息:');
console.log('  名称:', pkg.name);
console.log('  版本:', pkg.version);
console.log('  描述:', pkg.description);
"

# 构建项目
echo "🏗️ 构建项目..."
npm run build

# 运行健康检查
echo "❤️ 运行系统健康检查..."
if [ -f scripts/health-check.sh ]; then
    bash scripts/health-check.sh
else
    echo "⚠️ 健康检查脚本不存在，跳过"
fi

# 安装预提交钩子
echo "🔒 安装Git预提交钩子..."
if [ -f scripts/install-hooks.sh ]; then
    bash scripts/install-hooks.sh
else
    echo "📝 创建基础预提交钩子..."
    cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash
echo "🔍 运行预提交检查..."
npm run lint
npm run type-check
EOF
    chmod +x .git/hooks/pre-commit
fi

echo "🎉 Keystone Platform 开发环境初始化完成!"
echo ""
echo "🚀 下一步:"
echo "   1. 运行 'npm run dev' 启动开发服务器"
echo "   2. 访问 http://localhost:3000 查看应用"
echo "   3. 运行 'npm run test' 执行测试套件"
echo ""
echo "📚 开发文档:"
echo "   - 查看 README.md 了解项目架构"
echo "   - 查看 ARCHITECTURE.md 了解技术设计"
echo "   - 查看 CONTRIBUTING.md 了解贡献指南"