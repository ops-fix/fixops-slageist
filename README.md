# AI Architect - 智能超自動化治理平台

## Ops Core Root System

> 可實現、可落地、可啟動的自動化系統平台

<div align="center">

![AI Architect Platform](https://sider.ai/autoimage/ai-architecture)

_下一代 AI 驅動的智能治理與自動化平台_

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-2.0.0-green.svg)](CHANGELOG.md)
[![Documentation](https://img.shields.io/badge/Docs-GitBook-blue)](https://docs.ai-architect-platform.com)

**構建自我演化、自我修復的智能數字基礎設施**

</div>

---

## 🎯 重要通知：新架構已啟用

**⚠️ 架構重組完成**：本專案已完成大規模重組，採用分層 (Tier) 架構與成熟度等級 (L1-L5) 管理。

### 📁 當前目錄結構

```
ops-core-root-system/
├── 01-core/              # 核心服務層 (身份、事件、生命週期)
├── 02-intelligence/      # 智能層 (模型註冊、AI 代理)
├── 03-ai-governance/     # AI 治理層 (策略評估、自動修復)
├── 04-platform/          # 平台層 (Operators、運行時)
├── 05-applications/      # 應用層 (前端、後端、服務)
├── 06-devops/            # DevOps (CI/CD、GitOps)
├── 07-security/          # 安全層 (SBOM、證明、策略)
├── 08-observability/     # 可觀測性 (遙測、日誌、追蹤)
├── 09-integration/       # 整合層 (插件、適配器)
├── 10-shared/            # 共享庫 (類型、工具、模板)
├── 11-examples/          # 範例 (快速入門、場景)
├── 12-documentation/     # 文檔站點
├── 13-testing/           # 測試 (E2E、契約、混沌)
├── 20-common-tools/      # 常用工具
├── 66-development-area/  # 開發區
├── 99-gitops/            # GitOps 配置
└── root-system-core/     # 傳統代碼庫 (包含原有的 apps 和 packages)
    ├── apps/             # 原有應用 (frontend, backend)
    ├── packages/         # 原有共享包
    └── ...               # 其他傳統組件
```

### L1-L5 成熟度等級

每個層級包含 5 個成熟度等級，標準化目錄結構：

- **L1-standalone**: 獨立實現（本地運行）
- **L2-kubernetes**: Kubernetes 原生（容器化）
- **L3-enterprise**: 企業級治理（策略、合規）
- **L4-multicloud**: 多雲編排（跨雲部署）
- **L5-autonomous**: 自主自愈（AI 驅動）

每個等級包含：

```
L*/
├── src/         # 源代碼
├── contracts/   # API 契約
├── manifests/   # Kubernetes 清單
├── tests/       # 測試套件
└── README.md    # 說明文檔
```

### 📚 快速導航

- 🏗️ **[架構說明](./README-STRUCTURE.md)** - 新的分層架構詳解
- 📊 **[重組報告](./RESTRUCTURE_COMPLETION_REPORT.md)** - 重組完成報告
- ⚠️ **[配置衝突分析](./CONFIGURATION_CONFLICT_ANALYSIS.md)** - 當前配置狀態評估
- 📦 **[傳統代碼](./root-system-core/README.md)** - 原有的 Monorepo 結構

詳細說明請參閱 **[TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md)**

---

## 🌟 核心特性

### 分層架構 (Tier Architecture)

- **16 個功能層級**：從核心服務到 GitOps，清晰的職責分離
- **L1-L5 成熟度等級**：
  - L1: 獨立實現
  - L2: Kubernetes 原生
  - L3: 企業級治理
  - L4: 多雲編排
  - L5: 自主自愈

### 標準化目錄結構

每個層級的每個成熟度等級都包含：

```
L1-standalone/
├── src/              # 源代碼
├── contracts/        # API 契約
├── manifests/        # Kubernetes 清單
├── tests/            # 測試套件
└── README.md         # 說明文檔
```

---

## 🚀 快速開始

### 環境要求

- Node.js 18+
- pnpm 8+
- Docker 20+
- Git 2.30+
- Kubernetes 1.25+ (可選，用於部署)

### 安裝依賴

```bash
# 安裝所有依賴 (包括 workspace 中的所有包)
pnpm install

# 查看可用的 workspace
pnpm list -r --depth 0
```

### 開發指令

```bash
# 開發模式 (所有應用)
pnpm dev

# 開發前端 (在 root-system-core/apps/frontend)
pnpm dev:frontend

# 開發後端 (在 root-system-core/apps/backend)
pnpm dev:backend

# 構建所有項目
pnpm build

# 運行測試
pnpm test

# 代碼檢查
pnpm lint
```

---

## 🔧 工作區配置

### pnpm Workspace

```yaml
packages:
  # 傳統應用 (在 root-system-core 中)
  - 'root-system-core/apps/frontend'
  - 'root-system-core/apps/backend'
  # 共享包 (在 root-system-core 中)
  - 'root-system-core/packages/*'
```

### 當前可用的包

- `root-system-core/apps/frontend` - 前端應用
- `root-system-core/apps/backend` - 後端 API
- `root-system-core/packages/ui` - UI 組件庫
- `root-system-core/packages/shared` - 共享工具
- `root-system-core/packages/config` - 配置包

---

## 📚 文檔索引

### 核心文檔 (當前有效)

- ✅ [README-STRUCTURE.md](./README-STRUCTURE.md) - 分層架構說明
- ✅ [RESTRUCTURE_COMPLETION_REPORT.md](./RESTRUCTURE_COMPLETION_REPORT.md) - 重組報告
- ✅ [CONFIGURATION_CONFLICT_ANALYSIS.md](./CONFIGURATION_CONFLICT_ANALYSIS.md) - 配置分析

### 傳統代碼文檔

- 📦 [root-system-core/](./root-system-core/) - 原有 Monorepo 代碼
- 📦 [root-system-core/apps/frontend/](./root-system-core/apps/frontend/) - 前端應用
- 📦 [root-system-core/apps/backend/](./root-system-core/apps/backend/) - 後端服務

### 過時文檔 (已標記)

以下文檔描述的是舊架構，已重命名為 `*.OUTDATED.md`：

- ⚠️ MONOREPO_ARCHITECTURE.OUTDATED.md
- ⚠️ GETTING_STARTED.OUTDATED.md
- ⚠️ INFRASTRUCTURE_ORGANIZATION.OUTDATED.md
- ⚠️ 等...

### 主要文檔 (根目錄)

- **[README.md](./README.md)** ← 你在這裡
- **[CHANGELOG.md](./CHANGELOG.md)** - 版本變更記錄
- **[TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md)** - 分層架構實施指南
- **[SECURITY_SUMMARY.md](./SECURITY_SUMMARY.md)** - 安全性總結

### 封存文檔 (docs/archive/)

歷史報告、過時文件、修復計畫等已移至 `docs/archive/`，供參考用途。

---

## 🛠️ 開發指南

### 新增 Package

```bash
# 在 root-system-core/packages/ 下創建新 package
mkdir -p root-system-core/packages/my-new-package
cd root-system-core/packages/my-new-package
pnpm init

# 安裝到 workspace
cd /workspaces/ops-core-root-system
pnpm install
```

### 新增 App

```bash
# 在 root-system-core/apps/ 下創建新 app
mkdir -p root-system-core/apps/my-new-app
cd root-system-core/apps/my-new-app
pnpm init

# 安裝到 workspace
cd /workspaces/ops-core-root-system
pnpm install
```

### 提交規範

使用 Conventional Commits：

- `feat`: 新功能
- `fix`: 修復問題
- `docs`: 文檔更新
- `refactor`: 重構
- `test`: 測試相關
- `chore`: 建置過程或輔助工具

範例：

```bash
git commit -m "feat: add user authentication module"
git commit -m "fix: resolve login timeout issue"
git commit -m "docs: update README installation steps"
```

---

## 🎯 平台願景

AI Architect Platform 是一个面向未来的智能超自动化治理平台，通过AI驱动的架构演化和自动化治理，实现系统的**自我修复、自我演化、自我优化**。平台基于**事件感知、配置注入、供应链完整性**构建，为架构师提供专属的治理基座。

### 🌟 核心理念

- **智能自治**: 系统基于事件流自动演化，无需人工干预
- **架构演化**: 支持运行时自我优化和架构演进
- **供应链安全**: 从代码到部署的完整安全链路和完整性验证
- **配置驱动**: 基于配置注入的全自动化治理

---

## 🚀 快速开始

### 环境要求

- Kubernetes 1.25+
- Node.js 18+
- Docker 20+
- Git 2.30+

### 5分钟快速部署

```bash
# 1. 克隆项目
git clone https://github.com/root-gov-dev/regulatory-agency-proxy.git
cd regulatory-agency-proxy

# 2. 安裝依賴 (使用 pnpm)
pnpm install

# 3. 啟動開發環境
pnpm dev

# 4. 訪問控制台
# 前端: http://localhost:3000
# 後端: http://localhost:8080
```

### 使用 Makefile 快速命令

```bash
# 安裝依賴
make install

# 啟動開發模式（前端 + 後端）
make dev

# 構建所有應用
make build

# 運行測試
make test
```

### Kubernetes 部署

```bash
# 部署 L1 憲法層（基礎設施）
kubectl apply -k deployment/k8s-l1-constitutional-baseline/

# 部署完整 AI 治理平台
kubectl apply -f deployment/ai-architect-deployment.yaml
```

**📖 詳細指南**: 請查閱 [GETTING_STARTED.md](./GETTING_STARTED.md)

---

## 🔧 核心功能

### 🏗️ 智能多层架构治理

| 层级          | 功能                                 | 状态      |
| ------------- | ------------------------------------ | --------- |
| L1 宪法层     | 基础命名空间、网络策略、资源配额     | ✅ 完成   |
| L2 平台层     | 服务网格、安全策略、多租户隔离       | ✅ 完成   |
| L3 应用层     | 应用策略、AI监控告警、CI/CD集成      | 🚧 AI增强 |
| L4 工作负载层 | AI自动扩缩、智能金丝雀发布、混沌工程 | 🚧 AI增强 |
| L5 AI治理层   | 智能策略生成、自我演化、预测性修复   | 🎯 新增   |

### 🛡️ 智能安全治理

- **供应链完整性**: AI驱动的SBOM验证、数字签名、来源追踪
- **策略即代码**: 基于AI的策略优化和自动生成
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

---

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

---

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

---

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

---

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

---

## 📊 專案狀態

| 模組           | 狀態      | 說明                    |
| -------------- | --------- | ----------------------- |
| 架構重組       | ✅ 完成   | 16-tier 結構已建立      |
| Workspace 配置 | ✅ 完成   | pnpm workspace 運作正常 |
| 核心文檔       | ✅ 完成   | 已清理為 4 個核心文件   |
| 應用開發       | 🚧 進行中 | Frontend/Backend 開發中 |

---

## 📊 项目状态

| 模块       | 状态 | 完成度 | 备注               |
| ---------- | ---- | ------ | ------------------ |
| 基础架构   | ✅   | 100%   | 完成核心AI架构设计 |
| AI治理引擎 | ✅   | 95%    | 主要AI功能完成     |
| 前端界面   | ✅   | 90%    | AI核心界面完成     |
| AI策略管理 | 🚧   | 85%    | AI开发测试中       |
| AI智能集成 | 🚧   | 80%    | AI原型阶段         |
| 生产就绪   | 🔄   | 75%    | AI需要更多测试     |

---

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

---

## 🔐 安全性

安全性相關資訊請參閱 **[SECURITY_SUMMARY.md](./SECURITY_SUMMARY.md)**

如發現安全漏洞，請私下回報至：security@example.com

---

## 🤝 貢獻

歡迎貢獻！請遵循以下流程：

1. Fork 本倉庫
2. 創建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

### AI贡献流程

1. Fork 本仓库
2. 创建AI功能分支 (`git checkout -b ai-feature/AmazingAIFeature`)
3. 提交AI更改 (`git commit -m 'ai-feat: Add some AmazingAIFeature'`)
4. 推送到分支 (`git push origin ai-feature/AmazingAIFeature`)
5. 开启AI Pull Request

### AI行为准则

请阅读 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) 了解我们的AI行为准则。

---

## 📄 授權

本專案基於 **Apache 2.0** 授權 - 詳見 [LICENSE](LICENSE) 文件

---

## 📞 聯絡方式

- **Repository**: https://github.com/root-gov-dev/ops-core-root-system
- **Issues**: https://github.com/root-gov-dev/ops-core-root-system/issues
- 📚 [AI文档](https://docs.ai-architect-platform.com)
- 🐛 [AI问题追踪](https://github.com/ai-architect-platform/core/issues)
- 💬 [AI讨论区](https://github.com/ai-architect-platform/core/discussions)
- 📧 [AI邮箱支持](mailto:ai-support@ai-architect-platform.com)

---

## 🙏 AI致谢

感谢所有为这个AI项目做出贡献的开发者和AI研究者！

---

<div align="center">

**Ops Core Root System** - 專注於可實際運行的自動化系統

**AI Architect Platform** - 构建智能、自治、自演化的AI数字基础设施

[项目首页](https://ai-architect-platform.com) • [AI文档](https://docs.ai-architect-platform.com) • [AI演示](https://demo.ai-architect-platform.com)

</div>
