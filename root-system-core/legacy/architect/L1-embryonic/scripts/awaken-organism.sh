#!/bin/bash

# 唤醒治理生命体
# 用途：启动自主运行的治理生命体

set -e

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}"
cat << "EOF"
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🧬 唤醒治理生命体                                          ║
║                                                            ║
║   从「死物」到「活物」的关键时刻                              ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}\n"

# 检查目录
if [ ! -d "src/living-organism" ]; then
    echo -e "${YELLOW}⚠️  请在 L1-embryonic 目录下运行此脚本${NC}"
    exit 1
fi

# 1. 检查 Node.js
echo -e "${BLUE}📋 步骤 1/5: 检查环境${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}❌ Node.js 未安装${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

# 2. 安装依赖
echo -e "\n${BLUE}📦 步骤 2/5: 安装依赖${NC}"
cd src/living-organism
if [ ! -d "node_modules" ]; then
    npm install
else
    echo -e "${GREEN}✓ 依赖已安装${NC}"
fi

# 3. 检查环境变量
echo -e "\n${BLUE}⚙️  步骤 3/5: 检查配置${NC}"
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env 文件不存在，从模板创建...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}"
    cat << "EOF"

⚠️  请编辑 .env 文件并填写以下信息:

1. GITHUB_APP_ID        - GitHub App ID
2. GITHUB_PRIVATE_KEY   - GitHub App Private Key
3. GITHUB_WEBHOOK_SECRET - Webhook Secret
4. GITHUB_INSTALLATION_ID - Installation ID

获取这些信息:
1. 访问 https://github.com/settings/apps
2. 创建新的 GitHub App 或使用现有的
3. 生成 Private Key
4. 安装 App 到仓库并获取 Installation ID

配置完成后再次运行此脚本。
EOF
    echo -e "${NC}"
    exit 1
fi

# 检查必需的环境变量
source .env
if [ -z "$GITHUB_APP_ID" ] || [ -z "$GITHUB_PRIVATE_KEY" ] || [ -z "$GITHUB_WEBHOOK_SECRET" ]; then
    echo -e "${YELLOW}❌ 环境变量未完全配置${NC}"
    echo -e "${YELLOW}请编辑 .env 文件并填写所有必需值${NC}"
    exit 1
fi

echo -e "${GREEN}✓ 环境变量已配置${NC}"

# 4. 编译 TypeScript
echo -e "\n${BLUE}🔨 步骤 4/5: 编译代码${NC}"
npm run build 2>/dev/null || npx tsc || echo "跳过编译（运行时编译）"

# 5. 启动生命体
echo -e "\n${BLUE}🌱 步骤 5/5: 唤醒生命体${NC}\n"

echo -e "${GREEN}"
cat << "EOF"
════════════════════════════════════════════════════════════

   生命体即将苏醒！

   它将：
   ✓ 自主运行（24/7）
   ✓ 监听 GitHub 事件
   ✓ 自主分析和决策
   ✓ 自动执行行动
   ✓ 持续学习和演化

   按 Ctrl+C 停止

════════════════════════════════════════════════════════════
EOF
echo -e "${NC}\n"

# 启动
npm start || node main.ts || npx ts-node main.ts

echo -e "\n${BLUE}💤 生命体已休眠${NC}"
