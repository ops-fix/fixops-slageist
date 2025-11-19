# Contributing to AI Architect Platform

# AI Architect 平台贡献指南

[English](#english) | [中文](#chinese)

---

<a name="english"></a>

## 🎯 Welcome Contributors!

Thank you for your interest in contributing to the AI Architect Platform! We welcome all forms of contributions, including code contributions, documentation improvements, bug reports, feature suggestions, and community support.

This platform implements a sophisticated **L1-L5 tiered architecture** with comprehensive AI governance, security, and compliance capabilities. Your contributions help us build better AI-driven intelligent governance and automation systems.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Understanding the Architecture](#understanding-the-architecture)
- [Making Changes](#making-changes)
- [Testing Guidelines](#testing-guidelines)
- [Submitting Changes](#submitting-changes)
- [AI Governance Guidelines](#ai-governance-guidelines)
- [Documentation](#documentation)
- [Community](#community)

## 📜 Code of Conduct

This project adheres to a Code of Conduct that all contributors are expected to follow. We are committed to providing a welcoming and inclusive environment for everyone.

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0 (preferred) or npm >= 8.0.0
- **Git** >= 2.30.0
- **Docker** (optional, for containerized development)
- Basic understanding of TypeScript and React
- Familiarity with AI governance concepts (helpful but not required)

### Finding Contribution Opportunities

#### Beginner-Friendly Issues

Look for issues labeled `good first issue`:

```bash
# Filter on GitHub Issues
is:issue is:open label:"good first issue"
```

#### Areas for Contribution

- **Core Services**: Identity, eventing, lifecycle management
- **AI Intelligence**: AI agents, model registry, prompt policies
- **AI Governance**: Policy evaluation, auto-remediation
- **Platform Operations**: Kubernetes operators, runtime
- **Applications**: Frontend UI, backend services
- **DevOps**: CI/CD improvements, GitOps configurations
- **Security**: SBOM generation, attestation, security scanning
- **Observability**: Telemetry, logging, tracing
- **Documentation**: Guides, tutorials, API documentation
- **Testing**: Unit tests, integration tests, E2E tests

## 🔧 Development Setup

### 1. Fork and Clone

```bash
# Fork the repository on GitHub, then clone your fork
git clone https://github.com/YOUR-USERNAME/ops-core-root-system.git
cd ops-core-root-system

# Add upstream remote
git remote add upstream https://github.com/root-gov-dev/ops-core-root-system.git
```

### 2. Install Dependencies

```bash
# Install pnpm if you haven't already
npm install -g pnpm

# Install project dependencies
pnpm install
```

### 3. Environment Setup

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
# Required: GITHUB_TOKEN, OPENAI_API_KEY (for AI features)
```

### 4. Start Development

```bash
# Start all services
./start-system.sh

# Or start specific services:
pnpm dev:frontend  # Frontend (port 5173)
pnpm dev:backend   # Backend API (port 3004)

# Run type checking
pnpm type-check

# Run linting
pnpm lint

# Run tests
pnpm test
```

### 5. Docker Development (Optional)

```bash
# Start all services with Docker Compose
docker-compose up -d

# Check service health
curl http://localhost:3004/health
curl http://localhost:3010/consciousness  # FixOps SLAgeist

# View logs
docker-compose logs -f backend
```

## 🏗️ Understanding the Architecture

This project uses a **tiered architecture** organized into 13 functional tiers (01-13) with **L1-L5 maturity levels** for each module.

### Top-Level Tiers

```
01-core/              # Core services (identity, eventing, lifecycle)
02-intelligence/      # AI layer (agents, model-registry, prompt-policies)
03-ai-governance/     # AI governance (policy-evaluation, auto-remediation)
04-platform/          # Platform layer (operators, runtime)
05-applications/      # Application layer (frontend, backend, services)
06-devops/            # DevOps (CI/CD, GitOps, pr-automation)
07-security/          # Security layer (SBOM, attestation, policies)
08-observability/     # Observability (telemetry, logging, tracing)
09-integration/       # Integration layer (plugins, adapters)
10-shared/            # Shared libraries (types, utils, templates)
11-examples/          # Examples and quickstarts
12-documentation/     # Documentation site
13-testing/           # Testing (E2E, contract, chaos)
```

### L1-L5 Maturity Levels

Each module can exist at 5 maturity tiers:

- **L1-standalone**: Local development, independent implementation
- **L2-kubernetes**: Containerized, Kubernetes-native
- **L3-enterprise**: Enterprise governance with policies and compliance
- **L4-multicloud**: Multi-cloud orchestration
- **L5-autonomous**: Autonomous self-healing with AI

When contributing, consider which tier level(s) your changes affect.

### Module Structure

Each module follows this standard structure:

```
module-name/
├── module.yaml       # Module metadata and configuration
├── README.md         # Module documentation
├── src/              # Source code
├── tests/            # Tests (unit, integration, e2e)
├── config/           # Configuration files
├── docs/             # Additional documentation
└── deployment/       # Deployment manifests (K8s, Docker)
```

## ✨ Making Changes

### Branch Naming Convention

Use clear, descriptive branch names:

```bash
# Features
git checkout -b feature/description
git checkout -b feat/add-policy-engine

# Bug fixes
git checkout -b fix/description
git checkout -b fix/resolve-auth-bug

# Documentation
git checkout -b docs/description
git checkout -b docs/update-quickstart

# Refactoring
git checkout -b refactor/description
```

### Commit Message Format

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, whitespace)
- `refactor`: Code refactoring without feature changes
- `test`: Adding or updating tests
- `chore`: Maintenance tasks, dependency updates
- `ci`: CI/CD changes

**Examples**:

```bash
# Feature addition
git commit -m "feat(governance): add auto-remediation engine"

# Bug fix
git commit -m "fix(identity): resolve JWT token expiration issue"

# Documentation
git commit -m "docs(readme): update installation instructions"

# Breaking change
git commit -m "feat(api)!: restructure REST API endpoints

BREAKING CHANGE: API endpoints now use /v2/ prefix"
```

### Coding Standards

#### TypeScript/JavaScript

- Use **TypeScript** for type safety
- Follow **ESLint** configuration (`eslint.config.mjs`)
- Use **Prettier** for formatting (`.prettierrc.json`)
- Line length: **100 characters max**
- Indentation: **2 spaces**
- Quotes: **single quotes** for strings
- Semicolons: **required**
- Avoid `any` types - use proper typing
- Prefix unused variables with underscore: `_unused`

#### Code Quality

```bash
# Check code quality before committing
pnpm lint           # Run linter
pnpm type-check     # TypeScript type checking
pnpm format         # Format code with Prettier
pnpm build          # Ensure code builds
```

#### File and Folder Naming

- **Files/Folders**: Use `kebab-case` (lowercase with hyphens)
  - Example: `my-component.ts`, `policy-evaluator/`
- **Classes/Types**: Use `PascalCase`
  - Example: `PolicyEvaluator`, `AIAgent`
- **Functions/Variables**: Use `camelCase`
  - Example: `evaluatePolicy`, `agentConfig`
- **Constants**: Use `UPPER_SNAKE_CASE`
  - Example: `MAX_RETRIES`, `DEFAULT_PORT`

## 🧪 Testing Guidelines

### Test Organization

Tests must be organized by type:

```
tests/
├── unit/              # Unit tests
├── integration/       # Integration tests
├── e2e/               # End-to-end tests
├── contract/          # Contract tests
├── resilience/        # Resilience/chaos tests
└── performance/       # Performance tests
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run unit tests only
pnpm test:unit

# Run with coverage
pnpm test -- --coverage

# Run specific test file
pnpm test -- policy-evaluator.test.ts

# Watch mode for development
pnpm test -- --watch
```

### Writing Tests

- Place tests in appropriate subdirectories (`tests/unit/`, `tests/integration/`)
- Use descriptive test names
- Follow AAA pattern: Arrange, Act, Assert
- Aim for >80% code coverage
- Include both positive and negative test cases
- Test edge cases and error conditions

**Example**:

```typescript
describe('PolicyEvaluator', () => {
  it('should evaluate policy with high confidence', async () => {
    // Arrange
    const evaluator = new PolicyEvaluator(config);
    const policy = createMockPolicy();

    // Act
    const result = await evaluator.evaluate(policy);

    // Assert
    expect(result.passed).toBe(true);
    expect(result.confidence).toBeGreaterThan(0.9);
  });
});
```

### Tier-Specific Testing Requirements

- **L1**: Schema validation, contract validation
- **L2**: L1 + contract tests
- **L3**: L2 + E2E tests, policy scans
- **L4**: L3 + security scans, SBOM attestation, chaos tests
- **L5**: L4 + provenance verification, DR strategy validation

## 📤 Submitting Changes

### Pull Request Process

1. **Update your fork**:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run all checks**:
   ```bash
   pnpm lint
   pnpm type-check
   pnpm test
   pnpm build
   ```

3. **Push your changes**:
   ```bash
   git push origin feature/your-feature
   ```

4. **Create Pull Request** on GitHub:
   - Use a clear, descriptive title
   - Fill out the PR template completely
   - Link related issues using "Closes #123" or "Fixes #123"
   - Add labels appropriately
   - Request reviews from relevant maintainers

### PR Requirements

Before your PR can be merged:

- ✅ All tests must pass
- ✅ Code coverage must not decrease
- ✅ Linting must pass
- ✅ Type checking must pass
- ✅ Documentation must be updated (if applicable)
- ✅ Security scans must pass (for production code)
- ✅ At least one approval from a maintainer

### PR Template

Your PR description should include:

```markdown
## Description

Brief description of changes and motivation.

## Type of Change

- [ ] Bug fix (non-breaking change fixing an issue)
- [ ] New feature (non-breaking change adding functionality)
- [ ] Breaking change (fix or feature causing existing functionality to change)
- [ ] Documentation update
- [ ] Performance improvement
- [ ] Code refactoring

## Testing

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed
- [ ] Added new tests for changes

## Architecture Impact

- [ ] Affects L1 (standalone)
- [ ] Affects L2 (kubernetes)
- [ ] Affects L3 (enterprise)
- [ ] Affects L4 (multicloud)
- [ ] Affects L5 (autonomous)
- [ ] No architecture impact

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Dependent changes merged
```

## 🤖 AI Governance Guidelines

When contributing to AI-related features:

### AI Agent Development

- Register all models in `02-intelligence/model-registry/`
- Apply prompt policies for safety
- Implement evaluation suites for testing
- Include governance hooks in agent workflows
- Document AI decision-making processes

### Policy Evaluation

- Ensure policies are versioned
- Include schema validation
- Test policy evaluation logic thoroughly
- Document policy behavior and edge cases

### Auto-Remediation

- Implement graduated response (detect → assess → remediate)
- Include rollback mechanisms
- Log all automated actions
- Require human approval for high-risk changes
- Monitor remediation effectiveness

### Security Considerations

- No hardcoded secrets (use environment variables)
- Validate all external inputs
- Implement rate limiting for AI calls
- Handle API failures gracefully
- Log security-relevant events

## 📚 Documentation

### When to Update Documentation

Update documentation when you:

- Add new features or APIs
- Change existing behavior
- Add configuration options
- Create new modules or tiers
- Fix significant bugs

### Documentation Types

- **README.md**: Module-level overview and quick start
- **API Documentation**: For public APIs (use JSDoc/TSDoc)
- **Architecture Docs**: For structural changes
- **Guides/Tutorials**: For complex features
- **CHANGELOG.md**: For version-significant changes

### Documentation Standards

- Use clear, concise language
- Include code examples
- Add diagrams for complex concepts
- Keep examples up-to-date with code
- Support bilingual documentation (English/Chinese) where appropriate

## 🌍 Community

### Getting Help

- **Documentation**: Check [README.md](./README.md) and tier-specific READMEs
- **Quick Start**: See [QUICKSTART.md](./QUICKSTART.md)
- **Operations Manual**: See [OPERATIONS_MANUAL.md](./OPERATIONS_MANUAL.md)
- **GitHub Issues**: [Report bugs or request features](https://github.com/root-gov-dev/ops-core-root-system/issues)
- **GitHub Discussions**: [Ask questions and discuss ideas](https://github.com/root-gov-dev/ops-core-root-system/discussions)

### Contribution Recognition

All contributors will be recognized in:

- Project README contributors section
- Release notes for significant contributions
- Annual contributor reports

Significant contributors may be invited to become project maintainers.

## 📞 Contact

For specific inquiries:

- **Security Issues**: Please report via GitHub Security Advisories
- **General Questions**: Open a GitHub Discussion
- **Bug Reports**: Open a GitHub Issue

## 🙏 Thank You

Thank you for contributing to the AI Architect Platform! Your efforts help us build better AI governance and automation systems for everyone.

---

<a name="chinese"></a>

## 🎯 欢迎贡献者！

感谢您对 AI Architect 平台的关注！我们欢迎各种形式的贡献，包括代码贡献、文档改进、错误报告、功能建议和社区支持。

本平台实现了复杂的 **L1-L5 分层架构**，具有全面的 AI 治理、安全和合规能力。您的贡献帮助我们构建更好的 AI 驱动智能治理和自动化系统。

## 📋 目录

- [行为准则](#行为准则)
- [快速开始](#快速开始)
- [开发环境设置](#开发环境设置)
- [理解架构](#理解架构)
- [进行更改](#进行更改)
- [测试指南](#测试指南)
- [提交更改](#提交更改)
- [AI 治理指南](#ai-治理指南)
- [文档](#文档)
- [社区](#社区)

## 📜 行为准则

本项目遵守行为准则，所有贡献者都应遵守。我们致力于为每个人提供友好和包容的环境。

## 🚀 快速开始

### 先决条件

- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0（推荐）或 npm >= 8.0.0
- **Git** >= 2.30.0
- **Docker**（可选，用于容器化开发）
- TypeScript 和 React 基础知识
- 熟悉 AI 治理概念（有帮助但非必需）

### 寻找贡献机会

#### 初学者友好的问题

查找标记为 `good first issue` 的问题：

```bash
# 在 GitHub Issues 中过滤
is:issue is:open label:"good first issue"
```

#### 贡献领域

- **核心服务**：身份、事件、生命周期管理
- **AI 智能**：AI 代理、模型注册、提示策略
- **AI 治理**：策略评估、自动修复
- **平台运维**：Kubernetes 运算符、运行时
- **应用程序**：前端 UI、后端服务
- **DevOps**：CI/CD 改进、GitOps 配置
- **安全**：SBOM 生成、证明、安全扫描
- **可观测性**：遥测、日志、追踪
- **文档**：指南、教程、API 文档
- **测试**：单元测试、集成测试、E2E 测试

## 🔧 开发环境设置

### 1. Fork 和克隆

```bash
# 在 GitHub 上 Fork 仓库，然后克隆您的 Fork
git clone https://github.com/YOUR-USERNAME/ops-core-root-system.git
cd ops-core-root-system

# 添加上游远程仓库
git remote add upstream https://github.com/root-gov-dev/ops-core-root-system.git
```

### 2. 安装依赖

```bash
# 如果尚未安装 pnpm，先安装它
npm install -g pnpm

# 安装项目依赖
pnpm install
```

### 3. 环境设置

```bash
# 复制示例环境文件
cp .env.example .env

# 编辑 .env 文件配置
# 必需：GITHUB_TOKEN、OPENAI_API_KEY（用于 AI 功能）
```

### 4. 开始开发

```bash
# 启动所有服务
./start-system.sh

# 或启动特定服务：
pnpm dev:frontend  # 前端（端口 5173）
pnpm dev:backend   # 后端 API（端口 3004）

# 运行类型检查
pnpm type-check

# 运行代码检查
pnpm lint

# 运行测试
pnpm test
```

### 5. Docker 开发（可选）

```bash
# 使用 Docker Compose 启动所有服务
docker-compose up -d

# 检查服务健康状态
curl http://localhost:3004/health
curl http://localhost:3010/consciousness  # FixOps SLAgeist

# 查看日志
docker-compose logs -f backend
```

## 🏗️ 理解架构

本项目使用**分层架构**，组织成 13 个功能层（01-13），每个模块有 **L1-L5 成熟度级别**。

### 顶级层

```
01-core/              # 核心服务（身份、事件、生命周期）
02-intelligence/      # AI 层（代理、模型注册、提示策略）
03-ai-governance/     # AI 治理（策略评估、自动修复）
04-platform/          # 平台层（运算符、运行时）
05-applications/      # 应用层（前端、后端、服务）
06-devops/            # DevOps（CI/CD、GitOps）
07-security/          # 安全层（SBOM、证明、策略）
08-observability/     # 可观测性（遥测、日志、追踪）
09-integration/       # 集成层（插件、适配器）
10-shared/            # 共享库（类型、工具、模板）
11-examples/          # 示例和快速入门
12-documentation/     # 文档网站
13-testing/           # 测试（E2E、契约、混沌）
```

### L1-L5 成熟度级别

每个模块可以存在于 5 个成熟度层次：

- **L1-standalone**：本地开发，独立实现
- **L2-kubernetes**：容器化，Kubernetes 原生
- **L3-enterprise**：企业治理，具有策略和合规性
- **L4-multicloud**：多云编排
- **L5-autonomous**：具有 AI 的自主自愈

贡献时，请考虑您的更改影响哪些层次级别。

### 模块结构

每个模块遵循以下标准结构：

```
module-name/
├── module.yaml       # 模块元数据和配置
├── README.md         # 模块文档
├── src/              # 源代码
├── tests/            # 测试（单元、集成、e2e）
├── config/           # 配置文件
├── docs/             # 附加文档
└── deployment/       # 部署清单（K8s、Docker）
```

## ✨ 进行更改

### 分支命名约定

使用清晰、描述性的分支名称：

```bash
# 功能
git checkout -b feature/description
git checkout -b feat/add-policy-engine

# 错误修复
git checkout -b fix/description
git checkout -b fix/resolve-auth-bug

# 文档
git checkout -b docs/description
git checkout -b docs/update-quickstart

# 重构
git checkout -b refactor/description
```

### 提交消息格式

遵循 [Conventional Commits](https://www.conventionalcommits.org/)：

```
<type>(<scope>): <subject>

<body>

<footer>
```

**类型**：
- `feat`：新功能
- `fix`：错误修复
- `docs`：文档更改
- `style`：代码样式更改（格式、空格）
- `refactor`：代码重构，不改变功能
- `test`：添加或更新测试
- `chore`：维护任务、依赖更新
- `ci`：CI/CD 更改

**示例**：

```bash
# 功能添加
git commit -m "feat(governance): 添加自动修复引擎"

# 错误修复
git commit -m "fix(identity): 解决 JWT 令牌过期问题"

# 文档
git commit -m "docs(readme): 更新安装说明"

# 破坏性更改
git commit -m "feat(api)!: 重构 REST API 端点

BREAKING CHANGE: API 端点现在使用 /v2/ 前缀"
```

### 编码标准

#### TypeScript/JavaScript

- 使用 **TypeScript** 确保类型安全
- 遵循 **ESLint** 配置（`eslint.config.mjs`）
- 使用 **Prettier** 进行格式化（`.prettierrc.json`）
- 行长度：**最多 100 个字符**
- 缩进：**2 个空格**
- 引号：字符串使用**单引号**
- 分号：**必需**
- 避免 `any` 类型 - 使用适当的类型
- 未使用的变量前缀下划线：`_unused`

#### 代码质量

```bash
# 提交前检查代码质量
pnpm lint           # 运行代码检查
pnpm type-check     # TypeScript 类型检查
pnpm format         # 使用 Prettier 格式化代码
pnpm build          # 确保代码构建成功
```

#### 文件和文件夹命名

- **文件/文件夹**：使用 `kebab-case`（小写加连字符）
  - 示例：`my-component.ts`、`policy-evaluator/`
- **类/类型**：使用 `PascalCase`
  - 示例：`PolicyEvaluator`、`AIAgent`
- **函数/变量**：使用 `camelCase`
  - 示例：`evaluatePolicy`、`agentConfig`
- **常量**：使用 `UPPER_SNAKE_CASE`
  - 示例：`MAX_RETRIES`、`DEFAULT_PORT`

## 🧪 测试指南

### 测试组织

测试必须按类型组织：

```
tests/
├── unit/              # 单元测试
├── integration/       # 集成测试
├── e2e/               # 端到端测试
├── contract/          # 契约测试
├── resilience/        # 弹性/混沌测试
└── performance/       # 性能测试
```

### 运行测试

```bash
# 运行所有测试
pnpm test

# 仅运行单元测试
pnpm test:unit

# 运行并生成覆盖率报告
pnpm test -- --coverage

# 运行特定测试文件
pnpm test -- policy-evaluator.test.ts

# 开发时的监视模式
pnpm test -- --watch
```

### 编写测试

- 将测试放在适当的子目录中（`tests/unit/`、`tests/integration/`）
- 使用描述性测试名称
- 遵循 AAA 模式：Arrange、Act、Assert
- 目标代码覆盖率 >80%
- 包括正面和负面测试用例
- 测试边缘情况和错误条件

**示例**：

```typescript
describe('PolicyEvaluator', () => {
  it('应该以高置信度评估策略', async () => {
    // Arrange（准备）
    const evaluator = new PolicyEvaluator(config);
    const policy = createMockPolicy();

    // Act（执行）
    const result = await evaluator.evaluate(policy);

    // Assert（断言）
    expect(result.passed).toBe(true);
    expect(result.confidence).toBeGreaterThan(0.9);
  });
});
```

### 层级特定测试要求

- **L1**：模式验证、契约验证
- **L2**：L1 + 契约测试
- **L3**：L2 + E2E 测试、策略扫描
- **L4**：L3 + 安全扫描、SBOM 证明、混沌测试
- **L5**：L4 + 来源验证、灾难恢复策略验证

## 📤 提交更改

### Pull Request 流程

1. **更新您的 Fork**：
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **运行所有检查**：
   ```bash
   pnpm lint
   pnpm type-check
   pnpm test
   pnpm build
   ```

3. **推送您的更改**：
   ```bash
   git push origin feature/your-feature
   ```

4. **在 GitHub 上创建 Pull Request**：
   - 使用清晰、描述性的标题
   - 完整填写 PR 模板
   - 使用 "Closes #123" 或 "Fixes #123" 链接相关问题
   - 适当添加标签
   - 向相关维护者请求审查

### PR 要求

在您的 PR 可以合并之前：

- ✅ 所有测试必须通过
- ✅ 代码覆盖率不得降低
- ✅ 代码检查必须通过
- ✅ 类型检查必须通过
- ✅ 文档必须更新（如适用）
- ✅ 安全扫描必须通过（对于生产代码）
- ✅ 至少获得一位维护者的批准

## 🤖 AI 治理指南

当贡献 AI 相关功能时：

### AI 代理开发

- 在 `02-intelligence/model-registry/` 中注册所有模型
- 应用提示策略以确保安全
- 实现测试评估套件
- 在代理工作流中包含治理钩子
- 记录 AI 决策过程

### 策略评估

- 确保策略已版本化
- 包括模式验证
- 彻底测试策略评估逻辑
- 记录策略行为和边缘情况

### 自动修复

- 实现渐进式响应（检测 → 评估 → 修复）
- 包括回滚机制
- 记录所有自动化操作
- 对高风险更改需要人工批准
- 监控修复效果

### 安全考虑

- 不要硬编码密钥（使用环境变量）
- 验证所有外部输入
- 为 AI 调用实现速率限制
- 优雅处理 API 失败
- 记录安全相关事件

## 📚 文档

### 何时更新文档

在以下情况下更新文档：

- 添加新功能或 API
- 更改现有行为
- 添加配置选项
- 创建新模块或层级
- 修复重大错误

### 文档类型

- **README.md**：模块级概述和快速入门
- **API 文档**：用于公共 API（使用 JSDoc/TSDoc）
- **架构文档**：用于结构更改
- **指南/教程**：用于复杂功能
- **CHANGELOG.md**：用于版本重要更改

### 文档标准

- 使用清晰、简洁的语言
- 包含代码示例
- 为复杂概念添加图表
- 保持示例与代码同步
- 适当支持双语文档（英语/中文）

## 🌍 社区

### 获取帮助

- **文档**：查看 [README.md](./README.md) 和特定层级的 README
- **快速入门**：参见 [QUICKSTART.md](./QUICKSTART.md)
- **运维手册**：参见 [OPERATIONS_MANUAL.md](./OPERATIONS_MANUAL.md)
- **GitHub Issues**：[报告错误或请求功能](https://github.com/root-gov-dev/ops-core-root-system/issues)
- **GitHub Discussions**：[提问和讨论想法](https://github.com/root-gov-dev/ops-core-root-system/discussions)

### 贡献认可

所有贡献者将被认可在：

- 项目 README 贡献者部分
- 重要贡献的发布说明
- 年度贡献者报告

重要贡献者可能会被邀请成为项目维护者。

## 📞 联系方式

针对具体问题：

- **安全问题**：请通过 GitHub Security Advisories 报告
- **一般问题**：在 GitHub Discussions 中提问
- **错误报告**：创建 GitHub Issue

## 🙏 感谢

感谢您为 AI Architect 平台做出贡献！您的努力帮助我们为所有人构建更好的 AI 治理和自动化系统。

---

_Last updated: November 2025_
