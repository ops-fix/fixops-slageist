# GitHub Actions Workflows - 自動化工作流程

## 📋 概述

本目錄包含完整的自動化工作流程，實現**零人工干預**的持續集成和治理。

---

## 🤖 自動化工作流程

### 1. 工作流程健康監控 (auto-workflow-health-monitor.yml)

**目的**: 自動監控和修復所有GitHub Actions工作流程

**觸發條件**:

- 每小時定時運行
- 任何工作流程完成時
- 手動觸發

**功能特性**:

- ✅ 監控所有工作流程運行狀態
- ✅ 自動檢測失敗、超時和錯誤
- ✅ 分析失敗原因並生成修復方案
- ✅ 自動應用修復到工作流程文件
- ✅ 重新運行失敗的工作流程
- ✅ 創建PR（當無法直接推送時）

**工作原理**:

1. **監控階段**: 掃描過去24小時內的所有工作流程運行
2. **分析階段**: 分析失敗的作業和步驟，識別常見問題模式
   - 權限問題 (403 Forbidden)
   - 超時問題
   - 資源未找到 (404)
   - 合併衝突
   - 依賴安裝失敗
3. **修復階段**: 應用自動修復
   - 添加或更新權限配置
   - 調整超時設置
   - 修復並發配置
4. **重試階段**: 自動重新運行失敗的工作流程

**使用示例**:

```bash
# 手動觸發並強制修復所有問題
gh workflow run auto-workflow-health-monitor.yml -f fix_all=true
```

---

### 2. 自動合併衝突解決器 (auto-merge-conflict-resolver.yml)

**目的**: 自動檢測和解決Pull Request中的合併衝突

**觸發條件**:

- PR打開、同步或重新打開時
- 每30分鐘定時檢查
- 手動觸發（可指定PR編號）

**功能特性**:

- ✅ 自動檢測所有開放PR的合併衝突
- ✅ 應用智能合併策略
- ✅ 自動推送解決後的代碼
- ✅ 在PR中添加解決報告評論
- ✅ 添加相應標籤

**智能合併策略**:

| 文件類型                             | 策略     | 說明                   |
| ------------------------------------ | -------- | ---------------------- |
| 📚 KB文件 (KB.md)                    | 智能合併 | 保留雙方內容，智能組合 |
| ⚙️ 工作流程文件 (.github/workflows/) | 優先PR   | 保留PR的變更           |
| 📋 配置文件 (.json, .yaml, .yml)     | 優先基礎 | 保留基礎分支的配置     |
| 📄 文檔文件 (.md, .txt)              | 合併雙方 | 組合雙方的文檔內容     |
| 💻 源代碼 (.ts, .js, .tsx, .jsx)     | 優先PR   | 保留PR的代碼變更       |
| 🔧 其他文件                          | 優先PR   | 默認保留PR變更         |

**工作原理**:

1. **檢測階段**: 檢查PR的可合併狀態
2. **解決階段**: 根據文件類型應用相應策略
3. **提交階段**: 提交解決後的衝突
4. **通知階段**: 在PR中添加解決報告

**使用示例**:

```bash
# 手動解決特定PR的衝突
gh workflow run auto-merge-conflict-resolver.yml -f pr_number=123
```

---

### 3. 自動KB更新器 (auto-kb-updater.yml)

**目的**: 自動維護知識庫(KB)文件，保持文檔與代碼同步

**觸發條件**:

- 代碼推送到主要分支
- PR打開、同步、重新打開或合併
- 手動觸發（可強制更新所有KB）

**功能特性**:

- ✅ 監控所有目錄的文件變化
- ✅ 自動更新受影響目錄的KB.md文件
- ✅ 自動更新主KB索引 (MAIN_KB.md)
- ✅ 保留自定義內容部分
- ✅ 維護統計信息和結構

**KB文件結構**:

每個子目錄的KB.md包含:

- 📋 目錄信息（名稱、更新時間、文件數量）
- 📂 目錄結構（文件列表、子目錄）
- 📊 統計信息（文件數、子目錄數）
- 🔄 更新歷史
- 📝 描述（可自定義）

MAIN_KB.md包含:

- 📋 項目概述
- 🎯 知識庫架構
- 📊 統計信息
- 📂 分類索引
- 🔄 自動化說明

**工作原理**:

1. **檢測階段**: 識別變更的目錄
2. **更新子KB階段**: 更新受影響目錄的KB.md
   - 統計文件和子目錄
   - 生成文件列表
   - 保留自定義內容
3. **更新主KB階段**: 更新MAIN_KB.md
   - 掃描所有KB文件
   - 按類別組織
   - 生成完整索引

**自定義內容**:

在KB文件中添加自定義內容，自動更新時會保留:

```markdown
## 自定義內容

在這裡添加自定義說明...
```

**使用示例**:

```bash
# 手動強制更新所有KB文件
gh workflow run auto-kb-updater.yml -f force_update=true
```

---

### 4. Docker映像CI - 企業級建構與安全 (docker-image.yml)

**目的**: 建構、掃描和發布高品質的Docker容器映像，確保供應鏈安全

**觸發條件**:

- 推送到主要分支（main, develop, feature/**, copilot/**）
- PR更新（涉及Docker相關文件）
- 每週定時安全掃描（週日 03:00 UTC）
- 手動觸發（可自定義平台和發布選項）

**功能特性**:

- ✅ 多平台建構（linux/amd64, linux/arm64）
- ✅ 多階段建構（production + development）
- ✅ Dockerfile語法檢查（hadolint）
- ✅ 容器漏洞掃描（Trivy）
- ✅ SBOM生成（Syft/CycloneDX）
- ✅ 映像健康檢查驗證
- ✅ GitHub容器註冊表發布
- ✅ 智能標籤策略（semver, SHA, branch）
- ✅ 自動清理舊映像

**7階段Pipeline架構**:

1. **Pre-flight Analysis (預檢分析)**
   - 智能變更檢測
   - 建構決策邏輯
   - 版本元數據生成

2. **Dockerfile Linting (Dockerfile檢查)**
   - hadolint靜態分析
   - SARIF格式結果上傳
   - 最佳實踐驗證

3. **Multi-platform Build (多平台建構)**
   - 支援production和development階段
   - Docker BuildKit加速
   - Layer緩存優化
   - 健康檢查測試

4. **Security Scanning (安全掃描)**
   - Trivy漏洞檢測（CRITICAL/HIGH/MEDIUM）
   - 安全報告生成
   - GitHub Security整合

5. **SBOM Generation (SBOM生成)**
   - Syft組件掃描
   - CycloneDX JSON格式
   - 90天保留期

6. **Registry Publishing (註冊表發布)**
   - 條件式發布（僅main分支）
   - 多標籤策略
   - GHCR整合

7. **Cleanup (清理)**
   - 保留10個版本
   - 刪除未標記映像
   - 自動化維護

**標籤策略**:

| 標籤類型 | 格式                     | 示例                      | 用途                 |
| -------- | ------------------------ | ------------------------- | -------------------- |
| Branch   | `{branch}-{stage}`       | `main-production`         | 分支最新版本         |
| Semver   | `{version}-{stage}`      | `2.0.0-production`        | 語義版本             |
| SHA      | `{branch}-{sha}-{stage}` | `main-a1b2c3d-production` | 精確版本追蹤         |
| Latest   | `{stage}-latest`         | `production-latest`       | 最新穩定版           |
| Latest   | `latest`                 | `latest`                  | 生產最新版（僅main） |

**安全特性**:

- 📌 **Action固定**: 所有GitHub Actions使用SHA固定
- 🔒 **最小權限**: 遵循最小權限原則
- 🛡️ **漏洞掃描**: 多級別安全掃描（CRITICAL到MEDIUM）
- 📋 **SBOM追蹤**: 完整的供應鏈透明度
- 🔍 **靜態分析**: Dockerfile最佳實踐檢查
- ✅ **健康驗證**: 容器啟動和運行測試

**工作原理**:

```mermaid
graph TD
    A[觸發] --> B[Pre-flight]
    B --> C{應建構?}
    C -->|是| D[Dockerfile檢查]
    C -->|否| Z[跳過]
    D --> E[建構映像]
    E --> F[健康測試]
    F --> G[安全掃描]
    G --> H[SBOM生成]
    H --> I{應發布?}
    I -->|是| J[發布到GHCR]
    I -->|否| K[僅測試]
    J --> L[清理舊映像]
    L --> M[完成]
    K --> M
```

**使用示例**:

```bash
# 自動觸發：推送Dockerfile更改
git add Dockerfile
git commit -m "feat: update Docker configuration"
git push origin main

# 手動觸發：強制發布到GHCR
gh workflow run docker-image.yml \
  -f publish=true \
  -f platforms="linux/amd64,linux/arm64"

# 檢查建構狀態
gh run list --workflow=docker-image.yml

# 拉取生產映像
docker pull ghcr.io/root-gov-dev/ops-core-root-system:production-latest

# 拉取開發映像
docker pull ghcr.io/root-gov-dev/ops-core-root-system:development-latest

# 拉取特定版本
docker pull ghcr.io/root-gov-dev/ops-core-root-system:2.0.0-production
```

**輸出產物**:

| 產物       | 描述                            | 保留期   |
| ---------- | ------------------------------- | -------- |
| Docker映像 | GHCR中的多平台映像              | 10個版本 |
| 安全報告   | Trivy掃描結果（Markdown）       | 30天     |
| SBOM       | CycloneDX JSON格式              | 90天     |
| SARIF      | hadolint和Trivy（Security標籤） | 永久     |

**監控指標**:

- 建構時間（通常20-30分鐘）
- 映像大小（production vs development）
- 漏洞數量（按嚴重程度）
- 層緩存命中率
- 發布成功率

**最佳實踐**:

1. **漸進式建構**: 先在feature分支測試，再合併到main
2. **安全優先**: 解決所有CRITICAL和HIGH漏洞後再發布
3. **標籤一致性**: 使用語義化版本和明確的階段標籤
4. **緩存利用**: 利用層緩存加速重建
5. **健康檢查**: 確保容器啟動測試通過

---

## 🔄 現有工作流程

### 治理相關

- `governance.yml` - 主要治理流程
- `auto-pr-governance.yml` - 自動PR創建與治理評論
- `naming-governance-ci.yml` - 命名規範檢查
- `compliance-check.yml` - 合規性檢查
- `continuous-compliance.yaml` - 持續合規監控

### CI/CD

- `ci-pipeline.yml` - 主CI管道
- `ci-stage3-pipeline.yml` - 第三階段CI
- `deployment.yml` - 部署工作流程
- `docker-image.yml` - 企業級Docker映像建構與安全掃描

### 安全相關

- `security-scan.yml` - 安全掃描
- `supply-chain-security.yml` - 供應鏈安全
- `sbom-sign-attest.yaml` - SBOM簽名和證明
- `sbom-attest-provenance.yml` - SBOM來源證明

### 監控與修復

- `drift-detection.yml` - 配置漂移檢測
- `drift-and-rollback.yml` - 漂移檢測與回滾
- `workflow-monitor-and-repair.yml` - 工作流程監控與修復（舊版）

### 驗證

- `yaml-deep-validation.yml` - YAML深度驗證
- `matrix-governance.yaml` - 矩陣治理

### AI治理

- `ai-governance-events.yml` - AI治理事件處理

---

## 📊 自動化覆蓋範圍

### 零人工干預領域

| 領域            | 自動化程度 | 工作流程                         |
| --------------- | ---------- | -------------------------------- |
| 🔍 工作流程健康 | 100%       | auto-workflow-health-monitor.yml |
| 🔀 合併衝突     | 95%+       | auto-merge-conflict-resolver.yml |
| 📚 KB文檔維護   | 100%       | auto-kb-updater.yml              |
| ✅ 代碼合規     | 95%        | compliance-check.yml             |
| 🔒 安全掃描     | 100%       | security-scan.yml                |
| 📦 供應鏈       | 100%       | supply-chain-security.yml        |
| 🐳 Docker映像CI | 100%       | docker-image.yml                 |

### 需要審查的領域

某些操作雖然自動執行，但建議人工審查：

1. **複雜合併衝突**: 涉及邏輯變更的衝突
2. **安全漏洞修復**: 重大安全問題的修復
3. **架構變更**: 影響系統架構的變更
4. **版本發布**: 正式版本發布前的最終檢查

---

## 🛠️ 配置與自定義

### 環境變量

所有自動化工作流程使用以下環境變量：

- `GITHUB_TOKEN`: GitHub操作令牌（自動提供）
- `DEFAULT_BRANCH`: 默認分支（通常是main）

### 權限

新增的自動化工作流程需要以下權限：

```yaml
permissions:
  contents: write # 修改文件和推送代碼
  pull-requests: write # 創建和更新PR
  actions: write # 重新運行工作流程
  checks: write # 更新檢查狀態
```

### 並發控制

所有工作流程都配置了並發控制，避免衝突：

```yaml
concurrency:
  group: workflow-name-${{ github.ref }}
  cancel-in-progress: false # 或 true，根據需要
```

---

## 📝 最佳實踐

### 1. 監控自動化

- 定期查看工作流程運行歷史
- 關注失敗的自動修復
- 審查自動解決的合併衝突

### 2. KB文檔維護

- 在KB文件的"自定義內容"部分添加說明
- 不要手動修改自動生成的部分
- 讓自動化保持KB文件的更新

### 3. 合併衝突處理

- 對於簡單衝突，信任自動解決
- 對於複雜衝突，人工審查自動解決結果
- 必要時手動調整解決策略

### 4. 工作流程健康

- 允許自動修復常見問題
- 關注重複失敗的工作流程
- 根據需要調整超時和權限配置

---

## 🔗 相關資源

- [GitHub Actions文檔](https://docs.github.com/en/actions)
- [工作流程語法](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)
- [項目CONTRIBUTING.md](../../CONTRIBUTING.md)
- [項目架構文檔](../../ARCHITECTURE.md)

---

## 🆘 故障排除

### 自動化未觸發

1. 檢查觸發條件是否滿足
2. 查看工作流程是否被禁用
3. 檢查權限配置

### 自動修復失敗

1. 查看工作流程運行日誌
2. 檢查是否有權限問題
3. 嘗試手動運行工作流程

### KB更新不正確

1. 檢查文件變更是否在監控路徑內
2. 查看是否有提交衝突
3. 手動觸發KB更新工作流程

---

_最後更新: 2025-11-17_  
_維護者: Platform Governance Team_  
_自動化版本: 2.0.1_
