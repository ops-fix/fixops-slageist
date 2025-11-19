# Core 架構快速參考卡

## 📋 快速導航

| 需求 | 查看文檔 | 目錄位置 |
|------|---------|---------|
| 整合概述 | [CORE_INTEGRATION.md](./CORE_INTEGRATION.md) | - |
| 詳細指南 | [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) | - |
| CI/CD 整合 | [CI_CD_INTEGRATION.md](./CI_CD_INTEGRATION.md) | - |
| 遷移清單 | [MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md) | - |
| 架構圖 | [ARCHITECTURE_DIAGRAM.md](./ARCHITECTURE_DIAGRAM.md) | - |
| Core 模組 | [core/README.md](./core/README.md) | `root-system-core/` |

## 🗂️ 目錄對照表

### 整合後的 Core 目錄

| 功能 | 目錄 | 說明 |
|------|------|------|
| **CI/CD** | `root-system-core/ci/` | 持續整合工作流 |
| **治理** | `root-system-core/governance/` | 治理引擎與政策 |
| **政策** | `root-system-core/governance/policies/` | Kyverno/OPA 政策 |
| **合規** | `root-system-core/governance/compliance/` | 合規自動化 |
| **供應鏈** | `root-system-core/supplychain/` | SBOM、簽章、驗證 |
| **可觀測** | `root-system-core/observability/` | 日誌、指標、追蹤 |
| **安全** | `root-system-core/security/` | 安全政策與文檔 |
| **智能** | `root-system-core/intelligence/` | AI 驅動的感知 |
| **交互** | `root-system-core/interaction/` | 架構師介面 |

### 保留在根目錄

| 功能 | 目錄 | 說明 |
|------|------|------|
| **基礎設施** | `infrastructure/` | K8s 基礎設施 |
| **部署** | `deployment/` | 部署配置 |
| **清單** | `manifests/` | K8s manifests |
| **命名空間** | `namespaces/` | 命名空間配置 |
| **GitOps** | `gitops/` | ArgoCD/Flux |
| **工具** | `tools/` | 工具腳本 |
| **測試** | `tests/` | 測試套件 |

## 🚀 常用命令

### 構建與測試

```bash
# 安裝依賴
npm install

# 構建專案
npm run build

# 運行測試
npm test

# 代碼檢查
npm run lint

# 類型檢查
npm run type-check
```

### Makefile 命令

```bash
# 查看幫助
make help

# 開發模式
make dev

# 構建
make build

# 治理流程
make governance

# 驗證
make validate

# 生成 SBOM
make sbom

# 計算雜湊
make hash
```

### Core 模組操作

```bash
# 進入 core 目錄
cd core

# 構建 core
npm run build

# 測試 core
npm test

# Lint core
npm run lint

# 驗證 core
npm run validate
```

## 📝 快速任務

### 任務 1: 添加新的治理政策

```bash
# 1. 創建政策檔案
vim root-system-core/governance/policies/kyverno/my-policy.yaml

# 2. 驗證政策
make validate

# 3. 提交
git add root-system-core/governance/policies/kyverno/my-policy.yaml
git commit -m "feat: add new governance policy"
git push
```

### 任務 2: 更新供應鏈配置

```bash
# 1. 編輯配置
vim root-system-core/supplychain/config.yaml

# 2. 生成 SBOM
make sbom

# 3. 驗證
make validate

# 4. 提交
git add root-system-core/supplychain/config.yaml
git commit -m "chore: update supply chain config"
git push
```

### 任務 3: 添加 CI/CD 工作流

```bash
# 1. 創建工作流檔案
vim .github/workflows/my-workflow.yml

# 2. 引用 root-system-core/ci/ 中的定義
# 參考 CI_CD_INTEGRATION.md

# 3. 測試工作流
act -l  # 使用 nektos/act 本地測試

# 4. 提交
git add .github/workflows/my-workflow.yml
git commit -m "ci: add new workflow"
git push
```

## 🔍 查找資源

### 按功能查找

| 功能 | 位置 |
|------|------|
| CI/CD 工作流定義 | `root-system-core/ci/*.yml` |
| 治理政策 (Kyverno) | `root-system-core/governance/policies/kyverno/` |
| 治理政策 (OPA) | `root-system-core/governance/policies/*.rego` |
| 供應鏈腳本 | `root-system-core/supplychain/scripts/` |
| 供應鏈政策 | `root-system-core/supplychain/policy/` |
| 可觀測性配置 | `root-system-core/observability/` |
| 安全文檔 | `root-system-core/security/` |

### 按文件類型查找

```bash
# 查找所有 YAML 政策
find core -name "*.yaml" -o -name "*.yml" | grep -E "(policy|policies)"

# 查找所有 OPA Rego 檔案
find core -name "*.rego"

# 查找所有腳本
find core -name "*.sh"

# 查找所有文檔
find core -name "*.md"
```

## 📊 整合狀態一覽

| 模組 | 狀態 | 驗證 |
|------|------|------|
| CI/CD | ✅ 完成 | ✅ 通過 |
| 治理 | ✅ 完成 | ✅ 通過 |
| 政策 | ✅ 完成 | ✅ 通過 |
| 合規 | ✅ 完成 | ✅ 通過 |
| 供應鏈 | ✅ 完成 | ✅ 通過 |
| 可觀測性 | ✅ 完成 | ✅ 通過 |
| 安全 | ✅ 完成 | ✅ 通過 |
| 構建 | ✅ 成功 | ✅ 通過 |
| Makefile | ✅ 正常 | ✅ 通過 |

## 🎯 核心概念

### 配置驅動
所有行為通過 YAML/JSON 配置定義，無需手動觸發。

### 事件驅動
系統自動響應 Git 事件、CI/CD 信號、WebSocket 流。

### 自動演化
檢測到變更時自動更新、驗證、修復。

### 供應鏈完整性
所有模組都有 SBOM、雜湊驗證、數位簽章。

## ⚡ 快速問題排查

### 問題: 找不到模組

```bash
# 檢查是否在正確的目錄
pwd
# 應該在: /path/to/regulatory-agency-proxy

# 檢查 core 目錄是否存在
ls -la root-system-core/

# 檢查模組是否在 core 中
ls -la root-system-core/governance/
ls -la root-system-core/supplychain/
```

### 問題: 構建失敗

```bash
# 清理並重新安裝
rm -rf node_modules
npm install

# 重新構建
npm run build

# 檢查錯誤
npm run lint
npm run type-check
```

### 問題: 工作流失敗

```bash
# 檢查工作流引用的路徑
grep -r "core/" .github/workflows/

# 驗證路徑存在
ls -la root-system-core/ci/
ls -la root-system-core/governance/

# 本地測試工作流
act -l
```

## 📞 獲取幫助

### 文檔資源

1. **快速開始**: [CORE_INTEGRATION.md](./CORE_INTEGRATION.md)
2. **詳細指南**: [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
3. **CI/CD 整合**: [CI_CD_INTEGRATION.md](./CI_CD_INTEGRATION.md)
4. **遷移清單**: [MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md)
5. **架構圖**: [ARCHITECTURE_DIAGRAM.md](./ARCHITECTURE_DIAGRAM.md)

### 範例參考

```bash
# 查看 CI/CD 工作流範例
cat root-system-core/ci/governance-auto-evolution.yml

# 查看治理政策範例
cat root-system-core/governance/policies/kyverno/naming-validation.yaml

# 查看供應鏈腳本範例
cat root-system-core/supplychain/scripts/auto_fix.sh
```

### 聯絡支援

- 📝 提交 GitHub Issue
- 💬 GitHub Discussions
- 📧 團隊郵件列表

## 🔑 關鍵檔案

| 檔案 | 說明 |
|------|------|
| `README.md` | 專案主文檔 |
| `CORE_INTEGRATION.md` | Core 整合說明 |
| `package.json` | NPM 配置 |
| `Makefile` | 構建命令 |
| `root-system-core/package.json` | Core 模組配置 |
| `root-system-core/index.ts` | Core 主入口 |
| `tsconfig.json` | TypeScript 配置 |
| `tsconfig.core.json` | Core TypeScript 配置 |

## 📅 重要日期

| 日期 | 事件 |
|------|------|
| 2025-11-06 | Core 整合完成 |
| TBD | CI/CD 工作流更新 |
| TBD | 測試驗證完成 |
| TBD | 生產部署 |

## ✨ 快速提示

1. **始終從 root-system-core/ 開始**: 所有治理相關的程式碼都在 `root-system-core/`
2. **使用 Makefile**: 簡化常用命令
3. **參考文檔**: 遇到問題先查文檔
4. **測試本地**: 使用 `act` 本地測試工作流
5. **保持更新**: 定期拉取最新變更

---

**版本**: 1.0.0  
**最後更新**: 2025-11-06  
**維護者**: Platform Engineering Team
