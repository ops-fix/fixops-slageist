# AI Architect Platform - 智能超自動化治理平台

<div align="center">

![AI Architect Platform](https://sider.ai/autoimage/ai-architecture)

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-2.0.0-green.svg)](CHANGELOG.md)
[![Documentation](https://img.shields.io/badge/Docs-GitBook-blue)](https://docs.ai-architect-platform.com)

_下一代 AI 驅動的智能治理與自動化平台_

**構建自我演化、自我修復的智能數字基礎設施**

[項目首頁](https://ai-architect-platform.com) • [文檔](https://docs.ai-architect-platform.com) • [演示](https://demo.ai-architect-platform.com)

</div>

---

## 🎯 重要通知：新架構已啟用

**⚠️ 架構重組完成**：本專案已完成大規模重組，採用分層 (Tier) 架構與成熟度等級 (L1-L5) 管理。

### 📚 快速導航

- 🏗️ **[架構說明](./README-STRUCTURE.md)** - 新的分層架構詳解
- 📊 **[重組報告](./RESTRUCTURE_COMPLETION_REPORT.md)** - 重組完成報告
- ⚠️ **[配置衝突分析](./CONFIGURATION_CONFLICT_ANALYSIS.md)** - 當前配置狀態評估
- 📦 **[傳統代碼](./root-system-core/README.md)** - 原有的 Monorepo 結構

---

## 🌟 核心特性

### 分層架構 (Tier Architecture)

- **16 個功能層級**：從核心服務到 GitOps，清晰的職責分離
- **L1-L5 成熟度等級**：
  - L1: 獨立實現（本地運行）
  - L2: Kubernetes 原生（容器化）
  - L3: 企業級治理（策略、合規）
  - L4: 多雲編排（跨雲部署）
  - L5: 自主自愈（AI 驅動）

### 智能自治

- **智能自治**: 系統基於事件流自動演化，無需人工干預
- **架構演化**: 支持運行時自我優化和架構演進
- **供應鏈安全**: 從代碼到部署的完整安全鏈路和完整性驗證
- **配置驅動**: 基於配置注入的全自動化治理

---

## 📁 專案結構

本專案採用**分層架構 (Tier Architecture)** 與 **成熟度等級 (L1-L5)** 管理。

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
    └── packages/         # 原有共享包
```

### L1-L5 成熟度等級

每個層級包含 5 個成熟度等級，標準化目錄結構：

```
L*/
├── src/         # 源代碼
├── contracts/   # API 契約
├── manifests/   # Kubernetes 清單
├── tests/       # 測試套件
└── README.md    # 說明文檔
```

詳細說明請參閱 **[TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md)**

---

## 🚀 快速開始

### 環境要求

- **Node.js** 18+
- **pnpm** 8+
- **Git** 2.30+
- **Kubernetes** 1.25+ (可選，用於部署)
- **Docker** 20+ (可選，用於容器化)

### 安裝與啟動

```bash
# 1. 克隆專案
git clone https://github.com/root-gov-dev/ops-core-root-system.git
cd ops-core-root-system

# 2. 安裝依賴
pnpm install

# 3. 查看可用 workspace
pnpm list -r --depth 0

# 4. 啟動開發模式
pnpm dev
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

## 🔧 Workspace 配置

本專案使用 **pnpm workspace** 管理 monorepo，配置位於 `pnpm-workspace.yaml`：

```yaml
packages:
  - 'root-system-core/apps/frontend'
  - 'root-system-core/apps/backend'
  - 'root-system-core/packages/*'
```

### 當前可用的包

| Package                   | 路徑                                | 說明         |
| ------------------------- | ----------------------------------- | ------------ |
| `@ai-architect/frontend`  | `root-system-core/apps/frontend`    | 前端應用     |
| `@ai-architect/backend`   | `root-system-core/apps/backend`     | 後端 API     |
| `@ai-architect/ui`        | `root-system-core/packages/ui`      | UI 組件庫    |
| `@ai-architect/shared`    | `root-system-core/packages/shared`  | 共享工具     |
| `@ai-architect/config`    | `root-system-core/packages/config`  | 配置包       |

---

## 🏛️ 架構概覽

### 智能多層架構治理

| 層級       | 功能                                   | 狀態     |
| ---------- | -------------------------------------- | -------- |
| L1 憲法層  | 基礎命名空間、網絡策略、資源配額       | ✅ 完成  |
| L2 平台層  | 服務網格、安全策略、多租戶隔離         | ✅ 完成  |
| L3 應用層  | 應用策略、AI 監控告警、CI/CD 集成      | 🚧 AI增強 |
| L4 工作負載層 | AI 自動擴縮、智能金絲雀發布、混沌工程  | 🚧 AI增強 |
| L5 AI治理層 | 智能策略生成、自我演化、預測性修復     | 🎯 新增  |

### 治理控制平面架構

```
┌─────────────────────────────────────────────────────────────┐
│                   AI智能治理控制平面                         │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  AI策略引擎 │  │  AI演化引擎 │  │   AI可觀測性平台    │  │
│  │  AI Policy  │  │ AI Evolution│  │  AI Observability   │  │
│  │   Engine    │  │   Engine    │  │     Platform        │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                  AI治理數據平面                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  智能提示   │  │  自動修復   │  │   供應鏈完整性      │  │
│  │  AI Prompts │  │ Auto-Healing│  │  Supply Chain       │  │
│  │   Tracker   │  │   Engine    │  │   Integrity         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 核心功能

### 🏗️ 智能安全治理

- **供應鏈完整性**: AI 驅動的 SBOM 驗證、數字簽名、來源追蹤
- **策略即代碼**: 基於 AI 的策略優化和自動生成
- **零信任架構**: AI 驅動的動態訪問控制
- **安全左移**: AI 輔助的開發階段安全檢查

### 🔄 智能演化引擎

- **自我修復**: AI 自動檢測和修復配置漂移
- **架構演化**: 基於 AI 的系統優化建議和自動重構
- **智能發布**: AI 驅動的金絲雀、藍綠部署策略
- **預測性維護**: AI 預測系統故障並提前修復

### 📊 AI 可觀測性

- **智能全鏈路追蹤**: AI 優化的跨服務請求追蹤
- **實時 AI 監控**: AI 驅動的異常檢測和根因分析
- **智能告警**: 基於 AI 的異常檢測和自動修復
- **AI 審計追蹤**: 智能行為分析和合規檢查

---

## 🛠️ 開發指南

### 新增 Package

```bash
# 在 root-system-core/packages/ 下創建新 package
mkdir -p root-system-core/packages/my-new-package
cd root-system-core/packages/my-new-package
pnpm init

# 安裝到 workspace
cd /home/runner/work/ops-core-root-system/ops-core-root-system
pnpm install
```

### 新增 App

```bash
# 在 root-system-core/apps/ 下創建新 app
mkdir -p root-system-core/apps/my-new-app
cd root-system-core/apps/my-new-app
pnpm init

# 安裝到 workspace
cd /home/runner/work/ops-core-root-system/ops-core-root-system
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

## 📊 專案狀態

| 模組          | 狀態     | 說明                     |
| ------------- | -------- | ------------------------ |
| 架構重組      | ✅ 完成  | 16-tier 結構已建立       |
| Workspace 配置 | ✅ 完成  | pnpm workspace 運作正常  |
| 核心文檔      | ✅ 完成  | 已清理為 4 個核心文件    |
| 基礎架構      | ✅ 完成  | 完成核心 AI 架構設計     |
| AI 治理引擎   | ✅ 完成  | 主要 AI 功能完成 (95%)   |
| 前端界面      | ✅ 完成  | AI 核心界面完成 (90%)    |
| AI 策略管理   | 🚧 進行中 | AI 開發測試中 (85%)      |
| AI 智能集成   | 🚧 進行中 | AI 原型階段 (80%)        |
| 生產就緒      | 🔄 進行中 | AI 需要更多測試 (75%)    |

---

## 🔮 發展路線

### v2.0 (當前)

- ✅ AI 基礎治理框架
- ✅ AI 多通道支持
- ✅ AI 前端界面
- ✅ AI 策略引擎集成

### v2.1 (Q1 2025)

- 🔄 AI 驅動的架構建議
- 🔄 AI 高級監控和告警
- 🔄 AI 生產環境優化
- 🔄 AI 預測性維護

### v3.0 (Q3 2025)

- 🎯 全 AI 自動演化系統
- 🎯 AI 企業級多租戶
- 🎯 AI 雲原生生態集成
- 🎯 AI 自主決策能力

---

## 📚 文檔索引

### 核心文檔

- ✅ [README-STRUCTURE.md](./README-STRUCTURE.md) - 分層架構說明
- ✅ [RESTRUCTURE_COMPLETION_REPORT.md](./RESTRUCTURE_COMPLETION_REPORT.md) - 重組報告
- ✅ [CONFIGURATION_CONFLICT_ANALYSIS.md](./CONFIGURATION_CONFLICT_ANALYSIS.md) - 配置分析
- ✅ [TIER_STRUCTURE_GUIDE.md](./TIER_STRUCTURE_GUIDE.md) - 分層架構實施指南
- ✅ [SECURITY_SUMMARY.md](./SECURITY_SUMMARY.md) - 安全性總結
- ✅ [CHANGELOG.md](./CHANGELOG.md) - 版本變更記錄

### 傳統代碼文檔

- 📦 [root-system-core/](./root-system-core/) - 原有 Monorepo 代碼
- 📦 [root-system-core/apps/frontend/](./root-system-core/apps/frontend/) - 前端應用
- 📦 [root-system-core/apps/backend/](./root-system-core/apps/backend/) - 後端服務

### 過時文檔

以下文檔描述的是舊架構，已重命名為 `*.OUTDATED.md`：

- ⚠️ MONOREPO_ARCHITECTURE.OUTDATED.md
- ⚠️ GETTING_STARTED.OUTDATED.md
- ⚠️ INFRASTRUCTURE_ORGANIZATION.OUTDATED.md

---

## 🔐 安全性

安全性相關資訊請參閱 **[SECURITY_SUMMARY.md](./SECURITY_SUMMARY.md)** 和 **[SECURITY.md](./SECURITY.md)**

如發現安全漏洞，請私下回報至：security@example.com

---

## 🤝 貢獻

歡迎貢獻！請遵循以下流程：

1. Fork 本倉庫
2. 創建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

更多詳情請閱讀 [CONTRIBUTING.md](CONTRIBUTING.md)

---

## 📄 授權

本專案基於 **Apache 2.0** 授權 - 詳見 [LICENSE](LICENSE) 文件

---

## 📞 聯絡方式

- **Repository**: https://github.com/root-gov-dev/ops-core-root-system
- **Issues**: https://github.com/root-gov-dev/ops-core-root-system/issues
- 📚 [文檔](https://docs.ai-architect-platform.com)
- 🐛 [問題追蹤](https://github.com/ai-architect-platform/core/issues)
- 💬 [討論區](https://github.com/ai-architect-platform/core/discussions)
- 📧 [郵箱支持](mailto:ai-support@ai-architect-platform.com)

---

## 🙏 致謝

感謝所有為這個 AI 項目做出貢獻的開發者和 AI 研究者！

---

<div align="center">

**AI Architect Platform** - 構建智能、自治、自演化的 AI 數字基礎設施

**Ops Core Root System** - 專注於可實際運行的自動化系統

</div>
