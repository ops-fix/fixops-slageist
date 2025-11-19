# AI Architect Platform - 依赖管理

## 🎯 概述

本文档详细描述了 AI Architect Platform 的所有依赖项，包括其用途、版本控制策略、安全要求和更新流程。

## 📦 核心依赖

### 运行时依赖

| 包名         | 版本     | 用途           | 关键性 |
| ------------ | -------- | -------------- | ------ |
| react        | ^18.3.1  | UI 框架        | 关键   |
| react-dom    | ^18.3.1  | React DOM 渲染 | 关键   |
| react-router | ^7.5.3   | 路由管理       | 关键   |
| typescript   | ^5.5.3   | 类型安全       | 关键   |
| tailwindcss  | ^3.4.17  | CSS 框架       | 重要   |
| lucide-react | ^0.503.0 | 图标库         | 重要   |
| zustand      | ^5.0.5   | 状态管理       | 重要   |
| zod          | ^3.24.3  | 数据验证       | 重要   |

### AI 治理核心依赖

| 包名                 | 版本     | 用途         | AI 治理角色    |
| -------------------- | -------- | ------------ | -------------- |
| @hookform/resolvers  | ^5.0.1   | 表单验证解析 | 策略验证       |
| react-hook-form      | ^7.56.1  | 表单管理     | 用户输入处理   |
| sonner               | ^2.0.3   | 通知系统     | 治理事件通知   |
| recharts             | ^2.15.3  | 图表库       | 治理指标可视化 |
| embla-carousel-react | ^8.6.0   | 轮播组件     | 仪表板展示     |
| motion               | ^12.17.0 | 动画库       | 用户体验增强   |

### 安全相关依赖

| 包名         | 版本   | 用途       | 安全级别 |
| ------------ | ------ | ---------- | -------- |
| crypto-js    | ^4.2.0 | 加密工具   | 高       |
| jsonwebtoken | ^9.0.2 | JWT 令牌   | 高       |
| bcryptjs     | ^2.4.3 | 密码哈希   | 高       |
| helmet       | ^7.1.0 | 安全头设置 | 中       |

## 🔒 安全依赖管理

### 供应链安全要求

所有依赖项必须满足以下安全标准：

1. **来源验证**
   - 仅使用官方 npm 注册表
   - 验证包签名和完整性
   - 检查维护者信誉

2. **漏洞扫描**

   ```bash
   # 定期安全扫描
   npm audit
   npm audit --audit-level high

   # 使用 Snyk 扫描
   npx snyk test
   ```

3. **许可证合规**
   - 仅使用 OSI 批准的开源许可证
   - 避免使用 Copyleft 许可证
   - 定期审查许可证变更

### 关键安全依赖

```json
{
  "security-dependencies": {
    "audit": "npm audit --audit-level moderate",
    "vulnerability-scan": "npx snyk test",
    "license-check": "npx license-checker --summary",
    "sbom-generation": "npx @cyclonedx/cyclonedx-npm --output-file sbom.json"
  }
}
```

## 🔄 版本控制策略

### 语义化版本控制

我们遵循严格的语义化版本控制策略：

```json
{
  "versioning": {
    "major": "破坏性变更",
    "minor": "向后兼容的新功能",
    "patch": "向后兼容的错误修复"
  }
}
```

### 依赖版本锁定

```json
{
  "pinning-strategy": {
    "critical": "精确版本 (1.2.3)",
    "important": "小版本锁定 (^1.2.0)",
    "normal": "主版本锁定 (~1.0.0)",
    "dev": "最新版本 (*)"
  }
}
```

## 🛠️ 开发依赖

### 构建工具

| 包名                | 版本     | 用途               |
| ------------------- | -------- | ------------------ |
| @types/react        | ^19.1.3  | React 类型定义     |
| @types/react-dom    | ^19.1.3  | React DOM 类型定义 |
| @types/node         | ^20.14.2 | Node.js 类型定义   |
| autoprefixer        | ^10.4.21 | CSS 自动前缀       |
| postcss             | ^8.5.3   | CSS 后处理         |
| tailwindcss-animate | ^1.0.7   | Tailwind 动画      |

### 测试框架

| 包名                      | 版本     | 用途                   |
| ------------------------- | -------- | ---------------------- |
| @testing-library/react    | ^13.4.0  | React 测试工具         |
| @testing-library/jest-dom | ^6.4.2   | Jest DOM 扩展          |
| jest                      | ^29.7.0  | 测试框架               |
| @types/jest               | ^29.5.12 | Jest 类型定义          |
| ts-jest                   | ^29.1.5  | TypeScript Jest 处理器 |

### AI 测试工具

| 包名           | 版本   | AI 测试用途     |
| -------------- | ------ | --------------- |
| @ai-sdk/google | ^1.0.0 | AI 模型测试     |
| @ai-sdk/openai | ^1.0.0 | OpenAI 集成测试 |
| langchain      | ^0.2.0 | 语言链测试      |

## 📊 依赖健康监控

### 自动化监控

我们使用以下工具进行依赖健康监控：

```yaml
monitoring:
  - tool: 'dependabot'
    frequency: 'daily'
    actions: 'auto-merge-patch'
  - tool: 'snyk'
    frequency: 'continuous'
    actions: 'block-on-critical'
  - tool: 'renovate'
    frequency: 'weekly'
    actions: 'create-prs'
```

### 健康指标

| 指标       | 目标值  | 当前状态    |
| ---------- | ------- | ----------- |
| 漏洞数量   | 0       | 🟢 达标     |
| 过时依赖   | < 5%    | 🟡 需要关注 |
| 许可证合规 | 100%    | 🟢 达标     |
| 构建时间   | < 2分钟 | 🟢 达标     |

## 🔧 更新流程

### 常规更新

1. **安全检查**

   ```bash
   npm audit
   npx snyk test
   ```

2. **测试更新**

   ```bash
   npm update
   npm test
   npm run build
   ```

3. **提交变更**
   ```bash
   git add package.json package-lock.json
   git commit -m "chore: 更新依赖版本"
   ```

### 重大版本更新

对于重大版本更新，遵循以下流程：

1. **影响分析**
   - 审查变更日志
   - 评估兼容性影响
   - 制定迁移计划

2. **测试策略**

   ```bash
   # 创建测试分支
   git checkout -b upgrade/major-dependency

   # 全面测试
   npm run test:all
   npm run test:integration
   npm run test:security
   ```

3. **部署计划**
   - 阶段性部署
   - 回滚准备
   - 监控性能指标

## 🚨 安全漏洞处理

### 漏洞响应流程

1. **检测**
   - 自动化安全扫描
   - 社区报告
   - 安全公告监控

2. **评估**
   - 影响范围分析
   - 严重程度评级
   - 修复优先级确定

3. **修复**
   - 立即更新受影响依赖
   - 安全补丁测试
   - 验证修复效果

4. **通知**
   - 安全公告发布
   - 用户通知
   - 修复指南提供

### 紧急更新流程

```bash
# 紧急安全更新
npm audit fix --force
npm run test:security
npm run build
# 立即部署修复版本
```

## 📈 性能优化

### 包大小监控

我们持续监控包大小以确保最佳性能：

```bash
# 包大小分析
npx webpack-bundle-analyzer build/static/js/*.js

# 依赖树优化
npm ls --depth=10
```

### 树摇优化

所有依赖项都支持 ES 模块和树摇优化：

```json
{
  "sideEffects": false,
  "module": "esm/index.js",
  "main": "cjs/index.js"
}
```

## 🌍 环境特定依赖

### 开发环境

```json
{
  "devDependencies": {
    "vite": "^5.3.1",
    "@vitejs/plugin-react": "^4.2.1",
    "eslint": "^8.57.0",
    "prettier": "^3.2.5"
  }
}
```

### 生产环境

```json
{
  "dependencies": {
    "compression": "^1.7.4",
    "helmet": "^7.1.0",
    "cors": "^2.8.5"
  }
}
```

### AI 推理环境

```json
{
  "ai-dependencies": {
    "@tensorflow/tfjs": "^4.15.0",
    "onnxruntime-node": "^1.17.0",
    "langchain": "^0.2.0"
  }
}
```

## 📋 依赖清单

完整的依赖清单可通过以下命令生成：

```bash
# 生成依赖报告
npm list --depth=0
npm audit --json > audit-report.json
npx license-checker --json > licenses.json
```

## 🔮 未来规划

### 依赖现代化

- [ ] 迁移到 ESM 模块
- [ ] 采用现代构建工具
- [ ] 优化包大小
- [ ] 增强树摇支持

### AI 依赖扩展

- [ ] 集成更多 AI 模型
- [ ] 增强机器学习能力
- [ ] 优化推理性能
- [ ] 扩展治理算法

---

_最后更新: 2025年10月_
