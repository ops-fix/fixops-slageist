# 🤖 完整自动化设置指南

> **解决问题**: 如何让这些应用真正自动化工作，而不是手动操作

## 🚨 当前问题

虽然代码完整，但缺少：
- ✅ GitHub App 创建配置
- ✅ 部署和运行指南
- ✅ 自动化验证流程
- ✅ 实际测试案例

**本指南将提供完整的端到端自动化设置流程。**

---

## 📋 目录

1. [创建 GitHub App](#1-创建-github-app)
2. [配置环境变量](#2-配置环境变量)
3. [部署应用](#3-部署应用)
4. [验证自动化](#4-验证自动化)
5. [故障排除](#5-故障排除)

---

## 1. 创建 GitHub App

### Step 1: 访问 GitHub Settings

1. 访问 https://github.com/settings/apps
2. 点击 **"New GitHub App"**

### Step 2: 基本信息

```yaml
# AI Compliance Guardian 示例

GitHub App name: ai-compliance-guardian-[your-org]
Description: Automated compliance checking and remediation
Homepage URL: https://your-domain.com
Webhook URL: https://your-domain.com/api/webhooks
Webhook secret: [生成一个随机密钥]
```

**生成 Webhook Secret**:
```bash
# 使用 openssl 生成
openssl rand -hex 32

# 或使用 Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 3: 权限配置

**Repository permissions**:
```yaml
Checks: Read & write          # 创建 Check Runs
Contents: Read & write        # 读取和修改文件
Issues: Read & write          # 创建合规问题
Metadata: Read-only           # 读取仓库元数据
Pull requests: Read & write   # PR 评论和审查
```

**Subscribe to events**:
```yaml
✅ Check run
✅ Check suite
✅ Installation
✅ Issue comment
✅ Pull request
✅ Push
✅ Repository
```

### Step 4: 生成 Private Key

1. 创建 App 后，在页面底部找到 **"Private keys"**
2. 点击 **"Generate a private key"**
3. 下载 `.pem` 文件（保存好，只能下载一次！）

### Step 5: 获取 App ID

在 App 设置页面顶部可以看到 **App ID**，记录下来。

### Step 6: 创建 OAuth Credentials（可选）

如果需要用户登录功能：

1. 在 App 设置中找到 **"OAuth credentials"**
2. 记录 **Client ID** 和 **Client Secret**

---

## 2. 配置环境变量

### Step 1: 复制环境变量模板

```bash
cd architect/github-marketplace-apps/ai-compliance-guardian
cp .env.example .env
```

### Step 2: 完整的 .env 配置

创建或更新 `.env` 文件：

```bash
# ==============================================
# GitHub App Configuration
# ==============================================

# GitHub App ID (从 App 设置页面获取)
GITHUB_APP_ID=123456

# GitHub App Private Key (PEM 文件内容)
# 方法1: 直接粘贴（多行，保留格式）
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA...
...完整的私钥内容...
-----END RSA PRIVATE KEY-----"

# 方法2: Base64 编码后的私钥
# GITHUB_PRIVATE_KEY_BASE64="LS0tLS1CRUdJTi..."

# Webhook Secret (32字符随机字符串)
GITHUB_WEBHOOK_SECRET=your_webhook_secret_here

# OAuth Credentials (如果需要)
GITHUB_CLIENT_ID=Iv1.1234567890abcdef
GITHUB_CLIENT_SECRET=1234567890abcdef1234567890abcdef12345678

# ==============================================
# Server Configuration
# ==============================================

# 服务器端口
PORT=3000

# 环境（development | production）
NODE_ENV=development

# Webhook 接收 URL
WEBHOOK_URL=https://your-domain.com

# ==============================================
# Database Configuration
# ==============================================

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=compliance_guardian
DB_USER=postgres
DB_PASSWORD=your_db_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# ==============================================
# AI Configuration
# ==============================================

# OpenAI API Key
OPENAI_API_KEY=sk-...your-api-key...

# AI Model
AI_MODEL=gpt-4-turbo-preview
AI_TEMPERATURE=0.3

# ==============================================
# Feature Flags
# ==============================================

# 自动修复功能
AUTO_REMEDIATE=true

# AI 自动修复
FEATURE_AI_REMEDIATION=true

# 报告生成
FEATURE_REPORT_GENERATION=true

# ==============================================
# Notification Configuration
# ==============================================

# Slack
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
SLACK_ENABLED=true

# Email (可选)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=AI Compliance Guardian <noreply@your-domain.com>

# ==============================================
# Compliance Configuration
# ==============================================

# 启用的合规框架（逗号分隔）
ENABLED_FRAMEWORKS=soc2,pci-dss,hipaa,gdpr,iso27001

# 最小严重级别（low | medium | high | critical）
MIN_SEVERITY=medium

# 扫描超时（秒）
SCAN_TIMEOUT=300

# ==============================================
# Monitoring Configuration
# ==============================================

# Sentry (错误追踪)
SENTRY_DSN=https://...@sentry.io/...

# ==============================================
# Rate Limiting
# ==============================================

# API 请求限制（每分钟）
RATE_LIMIT_PER_MINUTE=100

# 扫描限制（每小时）
SCAN_LIMIT_PER_HOUR=1000
```

### Step 3: 私钥处理

**方法 1: 直接使用 PEM 文件**
```bash
# 读取 PEM 文件并设置为环境变量
export GITHUB_PRIVATE_KEY="$(cat path/to/your-app.2024-01-01.private-key.pem)"
```

**方法 2: Base64 编码（推荐用于生产环境）**
```bash
# 编码私钥
cat your-private-key.pem | base64 | tr -d '\n' > private-key.base64.txt

# 在代码中解码
const privateKey = Buffer.from(process.env.GITHUB_PRIVATE_KEY_BASE64, 'base64').toString('utf8');
```

---

## 3. 部署应用

### 选项 A: 本地开发测试

#### Step 1: 安装依赖

```bash
cd architect/github-marketplace-apps/ai-compliance-guardian
npm install
```

#### Step 2: 设置数据库

```bash
# 启动 PostgreSQL (Docker)
docker run -d \
  --name compliance-db \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=compliance_guardian \
  -p 5432:5432 \
  postgres:15-alpine

# 启动 Redis
docker run -d \
  --name compliance-redis \
  -p 6379:6379 \
  redis:7-alpine
```

#### Step 3: 运行数据库迁移

```bash
# 创建数据库表
npm run migrate

# 或手动执行 SQL
psql -h localhost -U postgres -d compliance_guardian -f migrations/001_initial.sql
```

#### Step 4: 使用 ngrok 暴露本地服务

```bash
# 安装 ngrok
brew install ngrok  # macOS
# 或从 https://ngrok.com/download 下载

# 启动 ngrok
ngrok http 3000

# 记录 ngrok 给你的 URL，例如：
# https://abc123.ngrok.io
```

#### Step 5: 更新 GitHub App Webhook URL

1. 访问你的 GitHub App 设置
2. 将 Webhook URL 更新为: `https://abc123.ngrok.io/api/webhooks`
3. 保存设置

#### Step 6: 启动应用

```bash
# 开发模式（自动重启）
npm run dev

# 或生产模式
npm run build
npm start
```

#### Step 7: 验证启动

访问 http://localhost:3000/health 应该看到：

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 123.456,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### 选项 B: 生产部署（推荐）

#### 使用 Docker Compose

创建 `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - GITHUB_APP_ID=${GITHUB_APP_ID}
      - GITHUB_PRIVATE_KEY=${GITHUB_PRIVATE_KEY}
      - GITHUB_WEBHOOK_SECRET=${GITHUB_WEBHOOK_SECRET}
      - DB_HOST=db
      - REDIS_HOST=redis
    depends_on:
      - db
      - redis
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=compliance_guardian
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

部署：

```bash
# 构建和启动
docker-compose up -d

# 查看日志
docker-compose logs -f app

# 停止
docker-compose down
```

#### 使用 Cloud 平台

**Heroku**:
```bash
# 创建应用
heroku create your-app-name

# 设置环境变量
heroku config:set GITHUB_APP_ID=123456
heroku config:set GITHUB_PRIVATE_KEY="$(cat private-key.pem)"
heroku config:set GITHUB_WEBHOOK_SECRET=your_secret

# 添加数据库
heroku addons:create heroku-postgresql:mini
heroku addons:create heroku-redis:mini

# 部署
git push heroku main

# 查看日志
heroku logs --tail
```

**Render.com**:
1. 连接 GitHub 仓库
2. 选择 Web Service
3. 添加环境变量
4. 点击 Deploy

**Railway.app**:
1. 导入 GitHub 项目
2. 添加 PostgreSQL 和 Redis
3. 设置环境变量
4. 自动部署

---

## 4. 验证自动化

### Step 1: 安装 App 到测试仓库

1. 访问你的 GitHub App 页面
2. 点击 **"Install App"**
3. 选择一个测试仓库
4. 授权安装

### Step 2: 创建测试 Pull Request

```bash
# 克隆测试仓库
git clone https://github.com/your-org/test-repo
cd test-repo

# 创建新分支
git checkout -b test-compliance

# 创建一个包含合规问题的文件
cat > test-file.js << 'EOF'
// 这个文件包含多个合规问题

// 问题1: 硬编码密码
const password = "admin123";

// 问题2: console.log 不应该在生产代码中
console.log("User data:", userData);

// 问题3: 使用 var
var apiKey = "sk-1234567890";

// 问题4: 没有错误处理
function processData(data) {
  return data.process();
}

module.exports = { processData };
EOF

# 提交并推送
git add test-file.js
git commit -m "Add test file with compliance issues"
git push origin test-compliance

# 创建 PR
gh pr create --title "Test: Compliance Check" --body "Testing AI Compliance Guardian"
```

### Step 3: 验证自动化功能

**应该自动发生的事情**:

1. ✅ **GitHub Check Run 自动创建**
   - 在 PR 页面的 "Checks" 标签中
   - 显示 "Compliance Check" 状态
   - 显示扫描结果

2. ✅ **PR 自动评论**
   - Bot 自动添加评论
   - 列出发现的合规问题
   - 提供修复建议

3. ✅ **如果启用自动修复**
   - Bot 自动创建修复 PR
   - 标题类似 "🤖 Auto-fix: Compliance Violations"
   - 包含详细的修复说明

4. ✅ **Slack 通知**（如果配置）
   - 收到扫描完成通知
   - 包含违规摘要

### Step 4: 测试命令

在 PR 或 Issue 中评论：

```bash
/compliance scan
```

应该收到：
- ✅ Bot 回复扫描结果
- ✅ 详细的违规列表
- ✅ 修复建议

```bash
/compliance report
```

应该收到：
- ✅ 完整的合规报告（Markdown 格式）
- ✅ 包含所有框架的检查结果

### Step 5: 检查日志

**本地**:
```bash
# 查看应用日志
tail -f logs/app.log

# 或使用 pm2
pm2 logs ai-compliance-guardian
```

**Docker**:
```bash
docker-compose logs -f app
```

**Cloud平台**:
```bash
# Heroku
heroku logs --tail --app your-app-name

# Render
render logs your-service-name

# Railway
railway logs
```

---

## 5. 故障排除

### 问题 1: Webhook 未触发

**症状**: PR 创建后没有任何反应

**解决方案**:

1. 检查 Webhook 配置
```bash
# 访问 GitHub App 设置
https://github.com/settings/apps/your-app-name/advanced

# 查看 "Recent Deliveries"
# 应该看到 webhook 请求
```

2. 检查应用日志
```bash
# 应该看到类似日志：
# Pull request opened: owner/repo#123
```

3. 验证 Webhook Secret
```bash
# 确保 .env 中的值与 GitHub App 设置中的一致
echo $GITHUB_WEBHOOK_SECRET
```

4. 检查 URL 可访问性
```bash
# 从外网访问你的 webhook URL
curl https://your-domain.com/health

# 应该返回 {"status":"healthy"}
```

---

### 问题 2: 认证失败

**症状**: 日志显示 "Authentication failed" 或 "Bad credentials"

**解决方案**:

1. 验证 App ID
```bash
# 在 GitHub App 设置中确认 App ID
# 与 .env 中的 GITHUB_APP_ID 一致
```

2. 检查私钥格式
```bash
# 确保私钥包含 BEGIN 和 END 标记
cat .pem-file.pem | head -1
# 应该是: -----BEGIN RSA PRIVATE KEY-----

cat .pem-file.pem | tail -1
# 应该是: -----END RSA PRIVATE KEY-----
```

3. 测试认证
```typescript
// 添加测试代码到 index.ts
const app = new App({
  appId: config.github.appId,
  privateKey: config.github.privateKey,
});

// 测试获取 installation
app.octokit.rest.apps.listInstallations()
  .then(installations => {
    console.log('Installations:', installations.data.length);
  })
  .catch(error => {
    console.error('Auth error:', error);
  });
```

---

### 问题 3: 数据库连接失败

**症状**: "Error: connect ECONNREFUSED" 或 "Database connection failed"

**解决方案**:

1. 验证数据库运行
```bash
# PostgreSQL
docker ps | grep postgres
# 或
pg_isready -h localhost -p 5432

# Redis
docker ps | grep redis
# 或
redis-cli ping
```

2. 测试连接
```bash
# PostgreSQL
psql -h localhost -U postgres -d compliance_guardian -c "SELECT 1;"

# Redis
redis-cli -h localhost ping
```

3. 检查环境变量
```bash
echo $DB_HOST
echo $DB_PORT
echo $DB_NAME
```

---

### 问题 4: 没有创建 Check Run

**症状**: PR 创建了，但 Checks 标签中没有任何内容

**解决方案**:

1. 检查权限
```bash
# 在 GitHub App 设置中确认:
# Checks: Read & write ✅
```

2. 查看错误日志
```bash
# 日志中应该有详细错误信息
grep "check" logs/app.log
```

3. 测试 Check API
```typescript
// 手动测试创建 check run
const { data } = await octokit.rest.checks.create({
  owner: 'your-org',
  repo: 'your-repo',
  name: 'Test Check',
  head_sha: 'commit-sha',
  status: 'completed',
  conclusion: 'success',
});
console.log('Check created:', data.id);
```

---

### 问题 5: 自动修复不工作

**症状**: 发现了可修复的问题，但没有创建修复 PR

**解决方案**:

1. 检查功能开关
```bash
# .env 文件
AUTO_REMEDIATE=true
FEATURE_AI_REMEDIATION=true
```

2. 检查权限
```bash
# GitHub App 需要:
# Contents: Read & write ✅
# Pull requests: Read & write ✅
```

3. 查看自动修复日志
```bash
grep "remediation" logs/app.log
```

---

## 6. 性能优化

### 缓存策略

```typescript
// 在 compliance-engine.ts 中添加缓存
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

async scanRepository(octokit, owner, repo) {
  const cacheKey = `scan:${owner}/${repo}:${Date.now()}/3600000`; // 1小时

  // 检查缓存
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // 执行扫描
  const result = await this.performScan(octokit, owner, repo);

  // 存储缓存
  await redis.setex(cacheKey, 3600, JSON.stringify(result));

  return result;
}
```

### 并行处理

```typescript
// 并行扫描多个框架
const violations = await Promise.all(
  frameworks.map(framework =>
    this.rulesets[framework].scan(octokit, owner, repo)
  )
).then(results => results.flat());
```

### 限流保护

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
});

server.use('/api/', limiter);
```

---

## 7. 监控和日志

### 结构化日志

```typescript
// utils/logger.ts
import winston from 'winston';

const logger = winston.createLogger({
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}
```

### 指标收集

```typescript
// 添加 Prometheus metrics
import promClient from 'prom-client';

const scanCounter = new promClient.Counter({
  name: 'compliance_scans_total',
  help: 'Total number of compliance scans',
});

const scanDuration = new promClient.Histogram({
  name: 'compliance_scan_duration_seconds',
  help: 'Duration of compliance scans',
});

// 在扫描时使用
const end = scanDuration.startTimer();
await this.performScan();
end();
scanCounter.inc();
```

---

## 8. 安全最佳实践

1. **使用环境变量存储敏感信息**
   - ✅ 永远不要提交 `.env` 文件
   - ✅ 使用 `.env.example` 作为模板

2. **私钥安全**
   - ✅ 使用 Vault 或 Secrets Manager
   - ✅ 定期轮换私钥

3. **Webhook 验证**
   - ✅ 始终验证 webhook signature
   - ✅ 使用强随机 secret

4. **Rate Limiting**
   - ✅ 实施 API 限流
   - ✅ 防止滥用

5. **日志安全**
   - ✅ 不记录敏感信息
   - ✅ 脱敏处理

---

## 9. 下一步

**基础完成后**:
- [ ] 添加更多合规规则
- [ ] 集成更多通知渠道
- [ ] 实施 A/B 测试
- [ ] 收集用户反馈
- [ ] 准备上架 GitHub Marketplace

**上架 Marketplace**:
1. 完善 README 和文档
2. 添加演示视频
3. 准备定价方案
4. 提交审核

---

## 📞 获取帮助

**问题报告**: https://github.com/your-org/ai-compliance-guardian/issues
**文档**: https://docs.your-domain.com
**Discord**: https://discord.gg/your-community

---

**现在，您的应用应该实现了完全自动化！** 🎉

每当有 PR 创建、代码推送时，系统会自动：
1. ✅ 扫描代码
2. ✅ 发现问题
3. ✅ 创建 Check Run
4. ✅ 添加评论
5. ✅ 自动修复（如果启用）
6. ✅ 发送通知

**无需任何手动操作！**
