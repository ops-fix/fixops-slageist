# Core 架構整合說明

## 整合完成 ✅

本專案已完成根目錄到 Core 架構的整合，實現以 `root-system-core/` 為中心的統一治理平台。

## 核心理念

**Core** 是整個平台的基礎層，包含：
- 自動演化引擎
- 事件驅動架構
- 配置注入系統
- 供應鏈完整性
- 治理與合規
- 智能觀測

## 快速導航

### 核心模組 (Core Modules)

所有治理相關的邏輯都已整合到 `root-system-core/` 目錄：

| 模組 | 路徑 | 說明 |
|------|------|------|
| **CI/CD** | `root-system-core/ci/` | 持續整合工作流與政策 |
| **治理** | `root-system-core/governance/` | 治理引擎、政策、合規 |
| **供應鏈** | `root-system-core/supplychain/` | SBOM、簽章、驗證 |
| **可觀測性** | `root-system-core/observability/` | 日誌、指標、追蹤 |
| **安全** | `root-system-core/security/` | 安全政策與文檔 |
| **智能** | `root-system-core/intelligence/` | AI 驅動的智能感知 |
| **交互** | `root-system-core/interaction/` | 架構師交互介面 |

### 基礎設施 (Infrastructure)

保留在根目錄的 Kubernetes 和 GitOps 配置：

| 目錄 | 說明 |
|------|------|
| `infrastructure/` | Kubernetes 基礎設施 |
| `manifests/` | K8s 資源清單 |
| `namespaces/` | 命名空間配置 |
| `deployment/` | 部署配置 |
| `gitops/` | ArgoCD/Flux 配置 |

## 整合詳情

詳細的整合說明請參閱: [`INTEGRATION_GUIDE.md`](./INTEGRATION_GUIDE.md)

## 使用方式

### 1. 開發核心模組

```bash
cd core
npm install
npm run build
npm test
```

### 2. 整體構建

```bash
# 在根目錄
npm install
npm run build
```

### 3. 執行治理流程

```bash
# 使用 Makefile
make governance
make validate
make sbom
```

### 4. CI/CD 工作流

GitHub Actions 現在引用 `root-system-core/ci/` 中的工作流定義。

## 目錄對應表

| 舊位置 (根目錄) | 新位置 (Core) | 狀態 |
|----------------|--------------|------|
| `ci/` | `root-system-core/ci/` | ✅ 已整合 |
| `governance/` | `root-system-core/governance/` | ✅ 已整合 |
| `policies/` | `root-system-core/governance/policies/` | ✅ 已整合 |
| `compliance/` | `root-system-core/governance/compliance/` | ✅ 已整合 |
| `supplychain/` | `root-system-core/supplychain/` | ✅ 已整合 |
| `observability/` | `root-system-core/observability/` | ✅ 已整合 |
| `security/` | `root-system-core/security/` | ✅ 已整合 |

## 核心文檔

- [`root-system-core/README.md`](./core/README.md) - Core 平台總覽
- [`root-system-core/CORE_STRUCTURE.md`](./core/CORE_STRUCTURE.md) - 詳細目錄結構
- [`root-system-core/DEVELOPER_GUIDE.md`](./core/DEVELOPER_GUIDE.md) - 開發者指南
- [`root-system-core/MIGRATION_GUIDE.md`](./core/MIGRATION_GUIDE.md) - 遷移指南

## 架構原則

### 1. 配置驅動 (Configuration-Driven)
所有行為通過 YAML/JSON 配置定義，無需手動觸發。

### 2. 事件驅動 (Event-Driven)
系統自動響應 Git 事件、CI/CD 信號、WebSocket 流。

### 3. 自動演化 (Auto-Evolution)
檢測到變更時自動更新、驗證、修復。

### 4. 供應鏈完整性 (Supply Chain Integrity)
所有模組都有 SBOM、雜湊驗證、數位簽章。

### 5. 零信任 (Zero Trust)
基於證據的驗證，不依賴假設。

## 自動化流程

```
配置變更 → 事件檢測 → 自動演化 → 驗證 → 審計 → 完成
   ↓           ↓          ↓        ↓      ↓
 YAML/JSON   Git/CI    演化引擎   驗證器  日誌
```

## 工具支援

### Makefile 命令

```bash
make help         # 顯示幫助
make dev          # 開發模式檢查
make build        # 構建專案
make test         # 執行測試
make lint         # 代碼檢查
make sbom         # 生成 SBOM
make hash         # 計算雜湊
make governance   # 執行治理流程
make validate     # 驗證配置
```

### NPM 腳本

```bash
npm run build              # 構建
npm run dev                # 開發模式
npm test                   # 測試
npm run lint               # 代碼檢查
npm run governance         # 治理流程
npm run validate           # 驗證
```

## 下一步

1. ✅ 整合完成 - 所有模組已整合到 `root-system-core/`
2. 🔄 路徑更新 - 更新文檔和工作流中的路徑引用
3. 🔄 驗證 - 驗證構建和測試流程
4. 📝 文檔更新 - 更新所有相關文檔
5. 🗑️ 清理 - 移除或歸檔舊的根目錄模組

## 常見場景

### 場景 1: 新增治理政策
```bash
# 在 root-system-core/governance/policies/ 新增政策
vim root-system-core/governance/policies/my-policy.yaml
# 系統自動檢測並應用
```

### 場景 2: 更新供應鏈配置
```bash
# 修改供應鏈配置
vim root-system-core/supplychain/config.yaml
# 自動觸發 SBOM 生成和驗證
```

### 場景 3: 查看治理日誌
```bash
# 查看審計日誌
cat root-system-core/governance/audit/*.log
```

## 支援與反饋

- 📚 文檔: 查看 `root-system-core/` 目錄下的各種 README
- 🐛 問題: 提交 GitHub Issue
- 💬 討論: GitHub Discussions
- 📧 聯絡: 團隊郵件列表

---

**核心整合狀態**: ✅ 完成  
**最後更新**: 2025-11-06  
**版本**: 2.0.0
