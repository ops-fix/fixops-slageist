# 開始使用 AI Architect Platform (Monorepo)

本指南幫助您快速上手 AI Architect Platform 的 Monorepo 架構。

## 📋 前置需求

### 必需

- **Node.js**: 18.0.0 或更高版本
- **pnpm**: 8.0.0 或更高版本（推薦包管理器）
- **Git**: 2.30 或更高版本

### 可選（用於部署）

- **Docker**: 20.0 或更高版本
- **Kubernetes**: 1.25 或更高版本
- **kubectl**: 與您的 Kubernetes 版本匹配

## 🚀 快速開始

### 1. 克隆專案

```bash
git clone https://github.com/root-gov-dev/regulatory-agency-proxy.git
cd regulatory-agency-proxy
```

### 2. 安裝 pnpm（如果尚未安裝）

```bash
# 使用 npm 安裝 pnpm
npm install -g pnpm

# 或使用 Homebrew (macOS)
brew install pnpm

# 或使用 Scoop (Windows)
scoop install pnpm
```

### 3. 安裝依賴

```bash
# 使用 pnpm 安裝所有 workspace 依賴
pnpm install

# 或使用 Makefile
make install
```

### 4. 啟動開發環境

```bash
# 啟動所有應用（前端 + 後端）
pnpm dev

# 或使用 Makefile
make dev
```

這將同時啟動：

- **前端**: http://localhost:3000
- **後端**: http://localhost:8080

## 📁 專案結構

```
regulatory-agency-proxy/
├── apps/                   # 應用程式
│   ├── frontend/          # React 前端應用
│   └── backend/           # Node.js 後端服務
├── packages/              # 共享套件
│   ├── core/              # 核心治理平台（原 core/ 目錄）
│   ├── ui/                # UI 元件庫
│   ├── shared/            # 共享工具和類型
│   └── config/            # 共享配置
├── infrastructure/        # 基礎設施配置
├── deployment/            # 部署配置
└── docs/                  # 文檔
```

詳細架構說明請查閱：

- [MONOREPO_ARCHITECTURE.md](./MONOREPO_ARCHITECTURE.md) - Monorepo 架構說明
- [INFRASTRUCTURE_ORGANIZATION.md](./INFRASTRUCTURE_ORGANIZATION.md) - 基礎設施組織

## 🛠️ 開發工作流

### 只開發前端

```bash
# 啟動前端開發服務器
pnpm dev:frontend

# 或
make dev-frontend
```

訪問 http://localhost:3000

### 只開發後端

```bash
# 啟動後端開發服務器
pnpm dev:backend

# 或
make dev-backend
```

後端 API 在 http://localhost:8080

### 開發 Core 治理平台

```bash
# 進入 core 目錄
cd core

# 啟動 watch 模式
pnpm dev

# 運行測試
pnpm test
```

Core 是整個平台的基礎，包含治理引擎、智能感知、供應鏈完整性等核心功能。

## 🏗️ 構建專案

### 構建所有應用和套件

```bash
# 使用 Turbo 並行構建
pnpm build

# 或使用 Makefile
make build
```

### 構建特定應用

```bash
# 只構建前端
pnpm build:frontend
# 或
make build-frontend

# 只構建後端
pnpm build:backend
# 或
make build-backend
```

### 構建產物位置

- **Frontend**: `apps/frontend/dist/`
- **Backend**: `apps/backend/dist/`
- **Packages**: `packages/*/dist/`

## 🧪 測試

### 運行所有測試

```bash
pnpm test
# 或
make test
```

### 運行特定測試

```bash
# 前端測試
cd apps/frontend
pnpm test

# 後端測試
cd apps/backend
pnpm test

# Core 測試
cd core
pnpm test
```

## 📝 代碼規範

### Linting

```bash
# 檢查所有代碼
pnpm lint

# 或
make lint
```

### 類型檢查

```bash
# TypeScript 類型檢查
pnpm type-check

# 或
make type-check
```

### 格式化

```bash
# 格式化代碼
pnpm format

# 或
make format
```

## 📦 添加依賴

### 為特定應用添加依賴

```bash
# 為 frontend 添加依賴
cd apps/frontend
pnpm add some-package

# 為 backend 添加依賴
cd apps/backend
pnpm add some-package
```

### 為整個 workspace 添加開發依賴

```bash
# 在根目錄
pnpm add -Dw some-dev-tool
```

### 添加 workspace 內部依賴

在 `package.json` 中：

```json
{
  "dependencies": {
    "@ai-architect/core": "workspace:*",
    "@ai-architect/shared": "workspace:*"
  }
}
```

## 🔧 常用命令

### 使用 pnpm

| 命令           | 說明         |
| -------------- | ------------ |
| `pnpm install` | 安裝所有依賴 |
| `pnpm dev`     | 啟動開發模式 |
| `pnpm build`   | 構建所有應用 |
| `pnpm test`    | 運行測試     |
| `pnpm lint`    | 代碼檢查     |
| `pnpm clean`   | 清理構建產物 |

### 使用 Makefile

| 命令           | 說明         |
| -------------- | ------------ |
| `make help`    | 顯示幫助     |
| `make install` | 安裝依賴     |
| `make dev`     | 開發模式     |
| `make build`   | 構建專案     |
| `make test`    | 運行測試     |
| `make lint`    | 代碼檢查     |
| `make clean`   | 清理構建產物 |

## 🐳 Docker 部署

### 使用 Docker Compose

```bash
# 啟動所有服務
docker-compose -f deployment/docker-compose.yml up

# 背景執行
docker-compose -f deployment/docker-compose.yml up -d

# 停止服務
docker-compose -f deployment/docker-compose.yml down
```

## ☸️ Kubernetes 部署

### 本地 Kubernetes (Minikube/Kind)

```bash
# 部署 L1 憲法層
kubectl apply -k deployment/k8s-l1-constitutional-baseline/

# 部署應用
kubectl apply -f deployment/ai-architect-deployment.yaml

# 查看部署狀態
kubectl get pods
kubectl get svc
```

### 使用 ArgoCD (GitOps)

```bash
# 安裝 ArgoCD
kubectl apply -k gitops/argocd/

# 訪問 ArgoCD UI
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

訪問 https://localhost:8080

## 🔍 故障排除

### 依賴安裝問題

```bash
# 清理所有 node_modules
make clean-deps

# 重新安裝
pnpm install
```

### 構建失敗

```bash
# 清理構建緩存
pnpm clean

# 重新構建
pnpm build
```

### Port 被佔用

```bash
# 檢查 port 使用情況
lsof -i :3000  # 前端
lsof -i :8080  # 後端

# 殺死佔用 port 的進程
kill -9 <PID>
```

### TypeScript 錯誤

```bash
# 清理 TypeScript 構建信息
find . -name "*.tsbuildinfo" -delete

# 重新進行類型檢查
pnpm type-check
```

## 📚 相關文檔

- [README.md](./README.md) - 專案總覽
- [MONOREPO_ARCHITECTURE.md](./MONOREPO_ARCHITECTURE.md) - Monorepo 架構
- [INFRASTRUCTURE_ORGANIZATION.md](./INFRASTRUCTURE_ORGANIZATION.md) - 基礎設施
- [CORE_INTEGRATION.md](./CORE_INTEGRATION.md) - Core 整合說明
- [core/README.md](./core/README.md) - Core 平台文檔

## 💡 開發提示

### 使用 Turbo 緩存

Turbo 會自動緩存構建結果，加快後續構建速度：

```bash
# 首次構建（較慢）
pnpm build

# 再次構建（從緩存讀取，很快）
pnpm build
```

### Workspace 協議

使用 `workspace:*` 協議引用內部套件：

```json
{
  "dependencies": {
    "@ai-architect/core": "workspace:*"
  }
}
```

這確保始終使用本地版本。

### 路徑別名

在 TypeScript 中使用路徑別名：

```typescript
// 使用別名
import { GovernanceEngine } from '@ai-architect/core/governance';

// 而不是相對路徑
import { GovernanceEngine } from '../../packages/core/governance';
```

## 🤝 貢獻指南

1. Fork 專案
2. 創建功能分支：`git checkout -b feature/amazing-feature`
3. 提交更改：`git commit -m 'feat: add amazing feature'`
4. 推送到分支：`git push origin feature/amazing-feature`
5. 開啟 Pull Request

### 提交訊息規範

使用 Conventional Commits：

- `feat:` - 新功能
- `fix:` - 修復 bug
- `docs:` - 文檔更新
- `style:` - 代碼格式（不影響功能）
- `refactor:` - 重構
- `test:` - 測試相關
- `chore:` - 構建過程或輔助工具

## 📞 獲取幫助

- **文檔**: 查看 `docs/` 目錄
- **Issues**: [GitHub Issues](https://github.com/root-gov-dev/regulatory-agency-proxy/issues)
- **Discussions**: [GitHub Discussions](https://github.com/root-gov-dev/regulatory-agency-proxy/discussions)

## 🎯 下一步

1. 閱讀 [MONOREPO_ARCHITECTURE.md](./MONOREPO_ARCHITECTURE.md) 了解架構
2. 探索 [core/README.md](./core/README.md) 學習核心平台
3. 查看 [apps/frontend/](./apps/frontend/) 了解前端應用
4. 嘗試部署到 Kubernetes

---

**版本**: 2.0.0  
**最後更新**: 2025-11-06  
**維護者**: Platform Engineering Team

祝您開發愉快！🚀
