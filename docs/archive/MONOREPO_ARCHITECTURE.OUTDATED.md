# Monorepo 架構說明

## 概述

本專案已重組為基於 **Core 治理平台**的 Monorepo 架構，實現前後端分離、模組化管理和清晰的依賴關係。

## 目錄結構

```
regulatory-agency-proxy/
├── apps/                           # 應用程式層
│   ├── frontend/                   # 前端應用 (@ai-architect/frontend)
│   │   ├── src/
│   │   │   ├── App.tsx            # 主應用組件
│   │   │   ├── main.tsx           # 應用入口
│   │   │   └── pages/             # 頁面組件
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.js
│   │   └── package.json
│   │
│   └── backend/                    # 後端 API 服務 (@ai-architect/backend)
│       ├── src/
│       │   └── index.js           # GitHub Webhook 服務器
│       ├── tsconfig.json
│       └── package.json
│
├── packages/                       # 共享套件層
│   ├── root-system-core/                       # 核心治理平台 (@ai-architect/core)
│   │   ├── governance/            # 治理引擎
│   │   ├── intelligence/          # 智能感知層
│   │   ├── interaction/           # 架構師交互層
│   │   ├── observability/         # 可觀測性
│   │   ├── supplychain/           # 供應鏈完整性
│   │   ├── security/              # 安全模組
│   │   └── ci/                    # CI/CD 工作流
│   │
│   ├── ui/                         # UI 元件庫 (@ai-architect/ui)
│   │   ├── src/
│   │   │   ├── components/        # 共享 UI 元件
│   │   │   └── styles/            # 共享樣式
│   │   └── package.json
│   │
│   ├── shared/                     # 共享工具和類型 (@ai-architect/shared)
│   │   ├── src/
│   │   │   ├── types/             # TypeScript 類型定義
│   │   │   ├── constants/         # 常量定義
│   │   │   └── utils/             # 工具函數
│   │   └── package.json
│   │
│   └── config/                     # 共享配置 (@ai-architect/config)
│       ├── eslint/                # ESLint 配置
│       └── typescript/            # TypeScript 配置
│
├── infrastructure/                 # 基礎設施即程式碼
│   ├── kubernetes/                # Kubernetes 配置
│   ├── terraform/                 # Terraform IaC
│   └── helm-charts/               # Helm Charts
│
├── deployment/                     # 部署配置
│   ├── docker/                    # Docker 配置
│   ├── compose/                   # Docker Compose
│   └── environments/              # 環境配置
│
├── tools/                          # 開發工具和腳本
├── docs/                          # 文件
├── tests/                         # 整合測試
├── .github/                       # GitHub Actions
│
├── pnpm-workspace.yaml            # PNPM Workspace 配置
├── turbo.json                     # Turbo 構建配置
├── package.json                   # Root package.json
└── README.md                      # 專案說明
```

## 核心概念

### 1. 以 Core 為中心

**Core** (`packages/core` 原 `core/` 目錄) 是整個平台的基礎層，包含：

- **自動演化引擎**：基於配置變更自動演化系統
- **事件驅動架構**：響應 Git、CI/CD、WebSocket 事件
- **治理引擎**：策略管理、合規性檢查、審計追蹤
- **供應鏈完整性**：SBOM 生成、簽章驗證
- **智能感知層**：模式識別、異常檢測

### 2. 應用層 (apps/)

應用層包含具體的應用程式實作：

- **Frontend** (`apps/frontend`):
  - 架構師觀察介面（唯讀監控）
  - 基於 React + Vite + Tailwind CSS
  - 引用 `@ai-architect/core` 獲取治理狀態
- **Backend** (`apps/backend`):
  - GitHub Webhook 接收服務
  - API Gateway
  - 事件處理和轉發

### 3. 共享套件層 (packages/)

可重用的業務邏輯和元件：

- **@ai-architect/core**: 核心治理平台引擎
- **@ai-architect/ui**: 共享 UI 元件庫
- **@ai-architect/shared**: 共享工具、類型、常量
- **@ai-architect/config**: 共享配置文件

## 技術棧

### 前端

- **框架**: React 18
- **構建工具**: Vite 7
- **UI 庫**: Radix UI + Tailwind CSS
- **狀態管理**: Zustand
- **路由**: React Router 7

### 後端

- **運行時**: Node.js 18+
- **語言**: JavaScript/TypeScript
- **API**: RESTful + WebSocket

### 構建與工具

- **包管理器**: pnpm (workspace)
- **構建編排**: Turbo
- **類型檢查**: TypeScript 5.9
- **代碼檢查**: ESLint 9
- **格式化**: Prettier 3

### 基礎設施

- **容器化**: Docker
- **編排**: Kubernetes
- **GitOps**: ArgoCD
- **IaC**: Terraform

## 開發工作流

### 安裝依賴

```bash
# 安裝所有工作空間的依賴
pnpm install
```

### 開發模式

```bash
# 啟動所有應用的開發模式
pnpm dev

# 只啟動前端
pnpm dev:frontend

# 只啟動後端
pnpm dev:backend
```

### 構建

```bash
# 構建所有套件和應用
pnpm build

# 構建特定應用
pnpm build:frontend
pnpm build:backend
```

### 測試

```bash
# 運行所有測試
pnpm test

# 運行單元測試
pnpm test:unit
```

### 代碼檢查

```bash
# 運行 ESLint
pnpm lint

# 運行 TypeScript 類型檢查
pnpm type-check
```

### 清理

```bash
# 清理所有構建產物和依賴
pnpm clean
```

## Workspace 依賴關係

```
apps/frontend
  ├── @ai-architect/core
  ├── @ai-architect/ui
  └── @ai-architect/shared

apps/backend
  ├── @ai-architect/core
  └── @ai-architect/shared

packages/ui
  └── @ai-architect/shared

packages/core
  └── (獨立，無內部依賴)
```

## 遷移指南

### 從舊結構遷移

1. **前端代碼**：
   - 舊位置：`core/app/`, 根目錄的 `index.html`, `vite.config.ts`
   - 新位置：`apps/frontend/`

2. **後端代碼**：
   - 舊位置：`server/`
   - 新位置：`apps/backend/`

3. **核心治理平台**：
   - 舊位置：`core/`
   - 新位置：保持 `core/`（作為 workspace package）

4. **路徑引用更新**：

   ```typescript
   // 舊
   import { something } from '../../../core/governance/...';

   // 新
   import { something } from '@ai-architect/core/governance/...';
   ```

### 添加新的應用

在 `apps/` 目錄下創建新目錄：

```bash
mkdir -p apps/new-app/src
cd apps/new-app
pnpm init
```

確保 `package.json` 包含正確的 `name`：

```json
{
  "name": "@ai-architect/new-app",
  "version": "2.0.0",
  "private": true
}
```

### 添加新的共享套件

在 `packages/` 目錄下創建新目錄：

```bash
mkdir -p packages/new-package/src
cd packages/new-package
pnpm init
```

## 架構原則

### 1. 單一職責

每個套件只負責特定的功能領域，避免職責混雜。

### 2. 依賴方向

- 應用層 (`apps/`) 可以依賴任何套件層 (`packages/`)
- 套件層內部遵循分層依賴（避免循環依賴）
- Core 保持獨立，不依賴其他內部套件

### 3. 配置共享

通過 `packages/config` 共享 ESLint、TypeScript 等配置，確保一致性。

### 4. 類型安全

所有套件都使用 TypeScript，確保類型安全和 IDE 支持。

### 5. 構建優化

使用 Turbo 的緩存和並行構建能力，加速開發和 CI/CD 流程。

## CI/CD 整合

### GitHub Actions 配置

Monorepo 架構支持以下 CI/CD 優化：

1. **選擇性構建**：只構建變更的套件和應用
2. **並行執行**：同時運行多個任務
3. **緩存共享**：跨 workflow 共享依賴和構建緩存

示例 workflow：

```yaml
name: CI

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'pnpm'

      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - run: pnpm test
      - run: pnpm lint
```

## 常見問題

### Q: 為什麼使用 pnpm 而不是 npm/yarn?

A: pnpm 具有以下優勢：

- 更快的安裝速度
- 更少的磁盤空間使用
- 嚴格的依賴管理（避免幽靈依賴）
- 原生 workspace 支持

### Q: 如何在應用中引用 core 的功能?

A: 通過 workspace 依賴：

```typescript
import { GovernanceEngine } from '@ai-architect/core/governance';
import { intelligenceGraph } from '@ai-architect/core/intelligence';
```

### Q: 如何添加新的依賴?

A: 在對應的 package 目錄下運行：

```bash
# 為 frontend 添加依賴
cd apps/frontend
pnpm add some-package

# 為整個 workspace 添加開發依賴
pnpm add -Dw some-dev-package
```

### Q: 如何處理跨 package 的類型定義?

A: 使用 `@ai-architect/shared` 存放共享的類型定義，並在其他 package 中引用。

## 後續優化

- [ ] 提取更多共享 UI 元件到 `packages/ui`
- [ ] 完善 `packages/shared` 的工具函數
- [ ] 實現更細粒度的 CI/CD 優化
- [ ] 添加 E2E 測試框架
- [ ] 完善 API 文檔生成

## 參考資料

- [Turborepo 文檔](https://turbo.build/repo/docs)
- [PNPM Workspace](https://pnpm.io/workspaces)
- [Monorepo 最佳實踐](https://monorepo.tools/)

---

**架構版本**: 2.0.0  
**最後更新**: 2025-11-06  
**維護者**: Platform Engineering Team
