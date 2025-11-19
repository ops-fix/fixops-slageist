# Ops Core Root System# AI Architect - 智能超自動化治理平台

> 可實現、可落地、可啟動的自動化系統平台<div align="center">

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)![AI Architect Platform](https://sider.ai/autoimage/ai-architecture)

[![Version](https://img.shields.io/badge/Version-2.0.0-green.svg)](CHANGELOG.md)_下一代 AI 驅動的智能治理與自動化平台_

---[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[![Version](https://img.shields.io/badge/Version-2.0.0-green.svg)](CHANGELOG.md)

## 📁 專案結構[![Documentation](https://img.shields.io/badge/Docs-GitBook-blue)](https://docs.ai-architect-platform.com)

本專案採用**分層架構 (Tier Architecture)** 與 **成熟度等級 (L1-L5)** 管理。**構建自我演化、自我修復的智能數字基礎設施**

````</div>

ops-core-root-system/

├── 01-core/              # 核心服務層 (身份、事件、生命週期)---

├── 02-intelligence/      # 智能層 (模型註冊、AI 代理)

├── 03-ai-governance/     # AI 治理層 (策略評估、自動修復)## 🎯 重要通知：新架構已啟用

├── 04-platform/          # 平台層 (Operators、運行時)

├── 05-applications/      # 應用層 (前端、後端、服務)**⚠️ 架構重組完成**：本專案已完成大規模重組，採用分層 (Tier) 架構與成熟度等級 (L1-L5) 管理。

├── 06-devops/            # DevOps (CI/CD、GitOps)

├── 07-security/          # 安全層 (SBOM、證明、策略)### 📁 當前目錄結構

├── 08-observability/     # 可觀測性 (遙測、日誌、追蹤)

├── 09-integration/       # 整合層 (插件、適配器)```

├── 10-shared/            # 共享庫 (類型、工具、模板)ops-core-root-system/

├── 11-examples/          # 範例 (快速入門、場景)├── 01-core/              # 核心服務層 (身份、事件、生命週期)

├── 12-documentation/     # 文檔站點├── 02-intelligence/      # 智能層 (模型註冊、AI 代理)

├── 13-testing/           # 測試 (E2E、契約、混沌)├── 03-ai-governance/     # AI 治理層 (策略評估、自動修復)

├── 20-common-tools/      # 常用工具├── 04-platform/          # 平台層 (Operators、運行時)

├── 66-development-area/  # 開發區├── 05-applications/      # 應用層 (前端、後端、服務)

├── 99-gitops/            # GitOps 配置├── 06-devops/            # DevOps (CI/CD、GitOps)

└── root-system-core/     # 傳統代碼庫 (包含原有的 apps 和 packages)├── 07-security/          # 安全層 (SBOM、證明、策略)

    ├── apps/             # 應用：frontend, backend├── 08-observability/     # 可觀測性 (遙測、日誌、追蹤)

    └── packages/         # 共享包：ui, shared, config├── 09-integration/       # 整合層 (插件、適配器)

```├── 10-shared/            # 共享庫 (類型、工具、模板)

├── 11-examples/          # 範例 (快速入門、場景)

### L1-L5 成熟度等級├── 12-documentation/     # 文檔站點

├── 13-testing/           # 測試 (E2E、契約、混沌)

每個層級包含 5 個成熟度等級，標準化目錄結構：├── 20-common-tools/      # 常用工具

├── 66-development-area/  # 開發區

- **L1-standalone**: 獨立實現（本地運行）├── 99-gitops/            # GitOps 配置

- **L2-kubernetes**: Kubernetes 原生（容器化）└── root-system-core/     # 傳統代碼庫 (包含原有的 apps 和 packages)

- **L3-enterprise**: 企業級治理（策略、合規）    ├── apps/             # 原有應用 (frontend, backend)

- **L4-multicloud**: 多雲編排（跨雲部署）    ├── packages/         # 原有共享包

- **L5-autonomous**: 自主自愈（AI 驅動）    └── ...               # 其他傳統組件

````

每個等級包含：

````### 📚 快速導航

L*/

├── src/         # 源代碼- 🏗️ **[架構說明](./README-STRUCTURE.md)** - 新的分層架構詳解

├── contracts/   # API 契約- 📊 **[重組報告](./RESTRUCTURE_COMPLETION_REPORT.md)** - 重組完成報告

├── manifests/   # Kubernetes 清單- ⚠️ **[配置衝突分析](./CONFIGURATION_CONFLICT_ANALYSIS.md)** - 當前配置狀態評估

├── tests/       # 測試套件- 📦 **[傳統代碼](./root-system-core/README.md)** - 原有的 Monorepo 結構

└── README.md    # 說明文檔

```---



詳細說明請參閱 **[TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md)**## 🌟 核心特性



---### 分層架構 (Tier Architecture)

- **16 個功能層級**：從核心服務到 GitOps，清晰的職責分離

## 🚀 快速開始- **L1-L5 成熟度等級**：

  - L1: 獨立實現

### 環境要求  - L2: Kubernetes 原生

  - L3: 企業級治理

- **Node.js** 18+  - L4: 多雲編排

- **pnpm** 8+  - L5: 自主自愈

- **Git** 2.30+

- **Kubernetes** 1.25+ (可選，用於部署)### 標準化目錄結構

- **Docker** 20+ (可選，用於容器化)每個層級的每個成熟度等級都包含：

````

### 安裝與啟動L1-standalone/

├── src/ # 源代碼

```bash├── contracts/   # API 契約

# 1. 克隆專案├── manifests/   # Kubernetes 清單

git clone https://github.com/root-gov-dev/ops-core-root-system.git├── tests/       # 測試套件

cd ops-core-root-system└── README.md    # 說明文檔

```

# 2. 安裝依賴

pnpm install---

# 3. 查看可用 workspace## � 快速開始

pnpm list -r --depth 0

### 環境要求

# 4. 啟動開發模式

pnpm dev- Kubernetes 1.25+

````- Node.js 18+

- pnpm 8+

### 可用命令- Docker 20+

- Git 2.30+

```bash

# 開發模式 (所有應用)### 安裝依賴

pnpm dev

```bash

# 開發前端 (root-system-core/apps/frontend)# 安裝所有依賴 (包括 workspace 中的所有包)

pnpm dev:frontendpnpm install



# 開發後端 (root-system-core/apps/backend)# 查看可用的 workspace

pnpm dev:backendpnpm list -r --depth 0

````

# 構建所有專案

pnpm build### 開發指令

# 運行測試```bash

pnpm test# 開發模式 (所有應用)

pnpm dev

# 代碼檢查

pnpm lint# 開發前端 (在 root-system-core/apps/frontend)

pnpm dev:frontend

# 格式化代碼

pnpm format# 開發後端 (在 root-system-core/apps/backend)

````pnpm dev:backend



---# 構建所有項目

pnpm build

## 🔧 Workspace 配置

# 運行測試

本專案使用 **pnpm workspace** 管理 monorepo，配置位於 `pnpm-workspace.yaml`：pnpm test



```yaml# 代碼檢查

packages:pnpm lint

  - 'root-system-core/apps/frontend'```

  - 'root-system-core/apps/backend'

  - 'root-system-core/packages/*'---

````

## � 文檔索引

### 當前 Packages

### 核心文檔 (當前有效)

| Package | 路徑 | 說明 |- ✅ [README-STRUCTURE.md](./README-STRUCTURE.md) - 分層架構說明

|---------|------|------|- ✅ [RESTRUCTURE_COMPLETION_REPORT.md](./RESTRUCTURE_COMPLETION_REPORT.md) - 重組報告

| `@ai-architect/frontend` | `root-system-core/apps/frontend` | 前端應用 |- ✅ [CONFIGURATION_CONFLICT_ANALYSIS.md](./CONFIGURATION_CONFLICT_ANALYSIS.md) - 配置分析

| `@ai-architect/backend` | `root-system-core/apps/backend` | 後端 API |

| `@ai-architect/ui` | `root-system-core/packages/ui` | UI 組件庫 |### 傳統代碼文檔

| `@ai-architect/shared` | `root-system-core/packages/shared` | 共享工具 |- 📦 [root-system-core/](./root-system-core/) - 原有 Monorepo 代碼

| `@ai-architect/config` | `root-system-core/packages/config` | 配置包 |- 📦 [root-system-core/apps/frontend/](./root-system-core/apps/frontend/) - 前端應用

- 📦 [root-system-core/apps/backend/](./root-system-core/apps/backend/) - 後端服務

---

### 過時文檔 (已標記)

## 📚 核心文檔以下文檔描述的是舊架構，已重命名為 `*.OUTDATED.md`：

- ⚠️ MONOREPO_ARCHITECTURE.OUTDATED.md

### 主要文檔 (根目錄)- ⚠️ GETTING_STARTED.OUTDATED.md

- ⚠️ INFRASTRUCTURE_ORGANIZATION.OUTDATED.md

- **[README.md](./README.md)** ← 你在這裡- ⚠️ 等...

- **[CHANGELOG.md](./CHANGELOG.md)** - 版本變更記錄

- **[TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md)** - 分層架構實施指南---

- **[SECURITY_SUMMARY.md](./SECURITY_SUMMARY.md)** - 安全性總結

## 🔧 工作區配置

### 封存文檔 (docs/archive/)

### pnpm Workspace

歷史報告、過時文件、修復計畫等已移至 `docs/archive/`，供參考用途。```yaml

packages:

--- # 傳統應用 (在 root-system-core 中)

- 'root-system-core/apps/frontend'

## 🛠️ 開發指南 - 'root-system-core/apps/backend'

### 新增 Package # 共享包 (在 root-system-core 中)

- 'root-system-core/packages/\*'

`bash`

# 在 root-system-core/packages/ 下創建新 package

mkdir -p root-system-core/packages/my-new-package### 當前可用的包

cd root-system-core/packages/my-new-package- `root-system-core/apps/frontend` - 前端應用

pnpm init- `root-system-core/apps/backend` - 後端 API

- `root-system-core/packages/ui` - UI 組件庫

# 安裝到 workspace- `root-system-core/packages/shared` - 共享工具

cd /workspaces/ops-core-root-system- `root-system-core/packages/config` - 配置包

pnpm install

````---



### 新增 App## 🎯 平台願景



```bashAI Architect Platform 是一个面向未来的智能超自动化治理平台，通过AI驱动的架构演化和自动化治理，实现系统的**自我修复、自我演化、自我优化**。平台基于**事件感知、配置注入、供应链完整性**构建，为架构师提供专属的治理基座。

# 在 root-system-core/apps/ 下創建新 app

mkdir -p root-system-core/apps/my-new-app### 🌟 核心理念

cd root-system-core/apps/my-new-app

pnpm init- **智能自治**: 系统基于事件流自动演化，无需人工干预

- **架构演化**: 支持运行时自我优化和架构演进

# 安裝到 workspace- **供应链安全**: 从代码到部署的完整安全链路和完整性验证

cd /workspaces/ops-core-root-system- **配置驱动**: 基于配置注入的全自动化治理

pnpm install

```## 🚀 快速开始



### 提交規範### 环境要求



使用 Conventional Commits：- Kubernetes 1.25+

- Node.js 18+

- `feat`: 新功能- Docker 20+

- `fix`: 修復問題- Git 2.30+

- `docs`: 文檔更新

- `refactor`: 重構### 5分钟快速部署

- `test`: 測試相關

- `chore`: 建置過程或輔助工具```bash

# 1. 克隆项目

範例：git clone https://github.com/root-gov-dev/regulatory-agency-proxy.git

```bashcd regulatory-agency-proxy

git commit -m "feat: add user authentication module"

git commit -m "fix: resolve login timeout issue"# 2. 安裝依賴 (使用 pnpm)

git commit -m "docs: update README installation steps"pnpm install

````

# 3. 啟動開發環境

---pnpm dev

## 📊 專案狀態# 4. 訪問控制台

# 前端: http://localhost:3000

| 模組 | 狀態 | 說明 |# 後端: http://localhost:8080

|------|------|------|```

| 架構重組 | ✅ 完成 | 16-tier 結構已建立 |

| Workspace 配置 | ✅ 完成 | pnpm workspace 運作正常 |### 使用 Makefile 快速命令

| 核心文檔 | ✅ 完成 | 已清理為 4 個核心文件 |

| 應用開發 | 🚧 進行中 | Frontend/Backend 開發中 |```bash

# 安裝依賴

---make install

## 🔐 安全性# 啟動開發模式（前端 + 後端）

make dev

安全性相關資訊請參閱 **[SECURITY_SUMMARY.md](./SECURITY_SUMMARY.md)**

# 構建所有應用

如發現安全漏洞，請私下回報至：security@example.commake build

---# 運行測試

make test

## 📄 授權```

本專案基於 **Apache 2.0** 授權 - 詳見 [LICENSE](LICENSE) 文件### Kubernetes 部署

---```bash

# 部署 L1 憲法層（基礎設施）

## 🤝 貢獻kubectl apply -k deployment/k8s-l1-constitutional-baseline/

歡迎貢獻！請遵循以下流程：# 部署完整 AI 治理平台

kubectl apply -f deployment/ai-architect-deployment.yaml

1. Fork 本倉庫```

2. 創建功能分支 (`git checkout -b feature/AmazingFeature`)

3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)**📖 詳細指南**: 請查閱 [GETTING_STARTED.md](./GETTING_STARTED.md)

4. 推送到分支 (`git push origin feature/AmazingFeature`)

5. 開啟 Pull Request## 🔧 核心功能

---### 🏗️ 智能多层架构治理

## 📞 聯絡方式| 层级 | 功能 | 状态 |

|------|------|------|

- **Repository**: https://github.com/root-gov-dev/ops-core-root-system| L1 宪法层 | 基础命名空间、网络策略、资源配额 | ✅ 完成 |

- **Issues**: https://github.com/root-gov-dev/ops-core-root-system/issues| L2 平台层 | 服务网格、安全策略、多租户隔离 | ✅ 完成 |

| L3 应用层 | 应用策略、AI监控告警、CI/CD集成 | 🚧 AI增强 |

---| L4 工作负载层 | AI自动扩缩、智能金丝雀发布、混沌工程 | 🚧 AI增强 |

| L5 AI治理层 | 智能策略生成、自我演化、预测性修复 | 🎯 新增 |

<div align="center">

### 🛡️ 智能安全治理

**Ops Core Root System** - 專注於可實際運行的自動化系統

- **供应链完整性**: AI驱动的SBOM验证、数字签名、来源追踪

</div>- **策略即代码**: 基于AI的策略优化和自动生成

- **零信任架构**: AI驱动的动态访问控制
- **安全左移**: AI辅助的开发阶段安全检查

### 🔄 智能演化引擎

- **自我修复**: AI自动检测和修复配置漂移
- **架构演化**: 基于AI的系统优化建议和自动重构
- **智能发布**: AI驱动的金丝雀、蓝绿部署策略
- **预测性维护**: AI预测系统故障并提前修复

### 📊 AI可观测性

- **智能全链路追踪**: AI优化的跨服务请求追踪
- **实时AI监控**: AI驱动的异常检测和根因分析
- **智能告警**: 基于AI的异常检测和自动修复
- **AI审计追踪**: 智能行为分析和合规检查

## 🏛️ 架构概览

```
┌─────────────────────────────────────────────────────────────┐
│                   AI智能治理控制平面                         │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  AI策略引擎 │  │  AI演化引擎 │  │   AI可观测性平台    │  │
│  │  AI Policy  │  │ AI Evolution│  │  AI Observability   │  │
│  │   Engine    │  │   Engine    │  │     Platform        │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                  AI治理数据平面                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  智能提示   │  │  自动修复   │  │   供应链完整性      │  │
│  │  AI Prompts │  │ Auto-Healing│  │  Supply Chain       │  │
│  │   Tracker   │  │   Engine    │  │   Integrity         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 📁 项目结构

```
ai-architect-platform/
├── platform-governance/          # 平台治理层
├── namespaces/                   # 命名空间配置
├── src/                          # 前端应用源码
│   ├── components/               # React组件
│   ├── modules/                  # 核心业务模块
│   │   ├── promptTracker.ts      # AI提示追踪系统
│   │   ├── evolutionEngine.ts    # AI演化引擎
│   │   ├── selfHealingValidator.ts # 自我修复验证
│   │   └── governanceMeta.ts     # 治理元数据
│   └── pages/                    # 页面组件
├── policies/                     # AI策略定义
├── deployment/                   # 部署配置
├── scripts/                      # AI工具脚本
└── docs/                         # 项目文档
```

## 🔄 核心AI模块

### 智能提示追踪系统

- **GovernancePromptTracker**: AI驱动的提示追踪和自动化执行
- **事件感知触发**: 基于版本差异、策略违规等事件的自动触发
- **自我修复机制**: 内置重试策略和自动化恢复
- **供应链完整性**: 数字签名、SBOM验证等完整性保障

### AI配置管理

- **ConfigRegistry**: AI优化的配置管理
- **Versioning**: 智能版本控制和升级
- **SelfHealingValidator**: AI自我修复验证
- **SectionValidator**: AI配置段验证

### 智能事件系统

- **AIEventBus**: AI事件总线
- **GovernanceEvents**: 治理事件定义
- **EvolutionEventHandlers**: AI演化事件处理

### AI治理通道

- **WebSocketChannel**: AI实时双向通信
- **RestChannel**: AI REST API集成
- **SSEChannel**: AI服务器发送事件
- **SecureChannel**: AI加密安全通道

## 🛠️ 开发指南

### 环境设置

```bash
# 安装依赖
npm install

# 设置AI开发环境变量
cp .env.example .env.local

# 启动AI开发服务器
npm run dev

# 运行AI测试
npm run test:ai
```

### AI代码规范

```bash
# AI代码格式检查
npm run ai-lint

# AI类型检查
npm run ai-type-check

# AI安全扫描
npm run ai-security-scan
```

### AI提交规范

我们使用AI增强的Conventional Commits规范：

- `ai-feat`: AI新功能
- `ai-fix`: AI修复问题
- `ai-docs`: AI文档更新
- `ai-refactor`: AI重构
- `ai-test`: AI测试相关
- `ai-chore`: AI构建过程优化

## 🤝 参与贡献

我们欢迎AI领域的贡献！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 了解如何参与AI平台开发。

### AI贡献流程

1. Fork 本仓库
2. 创建AI功能分支 (`git checkout -b ai-feature/AmazingAIFeature`)
3. 提交AI更改 (`git commit -m 'ai-feat: Add some AmazingAIFeature'`)
4. 推送到分支 (`git push origin ai-feature/AmazingAIFeature`)
5. 开启AI Pull Request

### AI行为准则

请阅读 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) 了解我们的AI行为准则。

## 📊 项目状态

| 模块       | 状态 | 完成度 | 备注               |
| ---------- | ---- | ------ | ------------------ |
| 基础架构   | ✅   | 100%   | 完成核心AI架构设计 |
| AI治理引擎 | ✅   | 95%    | 主要AI功能完成     |
| 前端界面   | ✅   | 90%    | AI核心界面完成     |
| AI策略管理 | 🚧   | 85%    | AI开发测试中       |
| AI智能集成 | 🚧   | 80%    | AI原型阶段         |
| 生产就绪   | 🔄   | 75%    | AI需要更多测试     |

## 🔮 AI发展路线

### v2.0 (当前)

- ✅ AI基础治理框架
- ✅ AI多通道支持
- ✅ AI前端界面
- ✅ AI策略引擎集成

### v2.1 (Q1 2025)

- 🔄 AI驱动的架构建议
- 🔄 AI高级监控和告警
- 🔄 AI生产环境优化
- 🔄 AI预测性维护

### v3.0 (Q3 2025)

- 🎯 全AI自动演化系统
- 🎯 AI企业级多租户
- 🎯 AI云原生生态集成
- 🎯 AI自主决策能力

## 🛡️ AI安全

如果您发现AI安全漏洞，请通过 [SECURITY.md](SECURITY.md) 中描述的方式私下报告。

## 📄 许可证

本项目基于Apache 2.0许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🔒 隐私政策

本项目托管在GitHub上。使用本项目时，您的数据处理受到[GitHub隐私声明](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)的约束。

## 🙏 AI致谢

感谢所有为这个AI项目做出贡献的开发者和AI研究者！

## 📞 AI支持

- 📚 [AI文档](https://docs.ai-architect-platform.com)
- 🐛 [AI问题追踪](https://github.com/ai-architect-platform/core/issues)
- 💬 [AI讨论区](https://github.com/ai-architect-platform/core/discussions)
- 📧 [AI邮箱支持](mailto:ai-support@ai-architect-platform.com)

---

<div align="center">

**AI Architect Platform** - 构建智能、自治、自演化的AI数字基础设施

[项目首页](https://ai-architect-platform.com) • [AI文档](https://docs.ai-architect-platform.com) • [AI演示](https://demo.ai-architect-platform.com)

</div>
