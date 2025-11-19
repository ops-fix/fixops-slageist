# AI 驅動的治理系統完整指南

## 🎯 系統概述

本系統是一個完全自動化的 AI 驅動治理平台，實現了從衝突檢測到自動修復的完整閉環。系統採用**非自然語言型態**，所有行為來自**治理規則、配置注入、事件流**，而非人類指令。

### 核心特性

- ✅ **全自動化**: 無需人工干預，系統自動偵測、修復、驗證
- ✅ **事件驅動**: 基於 Git 事件、CI/CD 管道觸發治理流程
- ✅ **配置優先**: 所有策略來自配置檔，非程式碼硬編碼
- ✅ **自我演化**: 系統能根據反饋自動優化治理策略
- ✅ **供應鏈安全**: 完整的 SBOM、簽名、雜湊驗證

## 🏗️ 系統架構

### 架構圖

```
┌─────────────────────────────────────────────────────────────┐
│                     Git Repository Events                     │
│         (Push, PR, Merge, Tag, File Changes)                 │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                 GitHub Actions Workflows                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ governance   │  │ auto-pr      │  │ ai-events    │     │
│  │ .yml         │  │ .yml         │  │ .yml         │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  治理引擎核心層                                │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           GovernanceTrigger (事件協調器)              │   │
│  └──────────────────────────────────────────────────────┘   │
│                      ▼         ▼         ▼                   │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐              │
│  │ Conflict   │ │ Selection  │ │ Evolution  │              │
│  │ Detector   │ │ Transformer│ │ Engine     │              │
│  └────────────┘ └────────────┘ └────────────┘              │
│         ▼               ▼              ▼                     │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐              │
│  │ Identity   │ │ Ownership  │ │ Audit Log  │              │
│  │ Validator  │ │ Tracker    │ │ System     │              │
│  └────────────┘ └────────────┘ └────────────┘              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                   配置與註冊表層                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         module-registry.json (模組註冊表)             │   │
│  │    - 模組定義 - 治理策略 - 衝突解決策略              │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              templates/ (模組模板)                    │   │
│  │         標準化的模組結構和最佳實踐                     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                   輸出與反饋層                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Pull Request │  │ Comments     │  │ Artifacts    │     │
│  │ Creation     │  │ & Reports    │  │ & SBOM       │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### 核心組件

#### 1. 衝突檢測器 (conflictDetector.ts)

**功能**: 自動掃描並偵測 6 種類型的模組衝突

```typescript
// 使用範例
import { conflictDetector } from './modules/conflictDetector';

const scanResult = await conflictDetector.scanForConflicts({
  paths: ['modules/', 'manifests/'],
  recursive: true,
  validateIdentity: true,
  validateOwnership: true
});

console.log(`發現 ${scanResult.totalConflicts} 個衝突`);
```

**衝突類型**:
- `NAMESPACE_COLLISION`: 命名空間重複
- `IDENTITY_MISMATCH`: 身份驗證失敗
- `VERSION_CONFLICT`: 版本衝突
- `OWNERSHIP_OVERLAP`: 所有權不明確
- `METADATA_INCONSISTENCY`: 元數據不完整
- `DEPENDENCY_CONFLICT`: 依賴缺失或循環

#### 2. 選擇轉換器 (selectionTransformations.ts)

**功能**: 根據策略選擇版本並執行修復轉換

```typescript
// 版本選擇
import { selectionTransformer, SelectionStrategy } from './modules/selectionTransformations';

const selection = await selectionTransformer.selectBestVersion(
  module,
  ['1.0.0', '1.1.0', '2.0.0-canary'],
  SelectionStrategy.RECOMMENDED
);

console.log(`選擇版本: ${selection.selectedVersion}`);
console.log(`信心度: ${selection.confidence}`);
```

**選擇策略**:
- `STABLE`: 選擇經過驗證的穩定版本
- `CANARY`: 選擇金絲雀測試版本
- `LATEST`: 選擇最新發布版本
- `RECOMMENDED`: AI 推薦版本（多維度評估）

**轉換流程**:
1. **Backup** - 創建備份
2. **Apply** - 應用變更
3. **Validate** - 驗證修復
4. **Commit** - 提交變更
5. **Rollback** (如果失敗) - 回滾至備份

#### 3. 身份驗證器 (identityValidator.ts)

**功能**: 驗證模組身份、簽名、來源完整性

```typescript
import { identityValidator } from './modules/identityValidator';

const result = await identityValidator.verifyIdentity(module);

if (result.verified) {
  console.log('身份驗證通過');
  console.log(`信心度: ${result.confidence}`);
} else {
  console.log('驗證失敗:', result.issues);
}
```

**驗證項目**:
- 模組類型和提供者
- 數位簽名有效性
- 來源鏈（Provenance Chain）
- 完整性雜湊

#### 4. 所有權追蹤器 (ownership.ts)

**功能**: 追蹤模組所有權、維護者、責任分配

```typescript
import { ownershipTracker } from './modules/ownership';

// 註冊所有權
await ownershipTracker.registerOwnership(
  moduleId,
  moduleName,
  {
    owner: 'team-lead',
    team: 'platform-engineering',
    maintainers: ['dev1', 'dev2'],
    contact: 'team@example.com'
  },
  'system'
);

// 查詢所有權
const ownership = ownershipTracker.getOwnership(moduleId);
```

**功能**:
- 所有權註冊與追蹤
- 維護者清單管理
- 所有權轉移審批
- 完整的變更歷史

#### 5. 治理觸發器 (GovernanceTrigger.ts)

**功能**: 事件驅動的治理協調器

```typescript
import { governanceTrigger, GovernanceEventType } from './modules/GovernanceTrigger';

// 觸發治理事件
await governanceTrigger.triggerGovernanceEvent({
  type: GovernanceEventType.MODULE_CONFLICT,
  severity: 'high',
  source: 'git-push',
  resource: 'modules/my-module',
  details: conflictData,
  autoRepair: true
});
```

**事件類型**:
- `MODULE_CONFLICT`: 模組衝突
- `COMPLIANCE_FAILED`: 合規性失敗
- `IDENTITY_MISMATCH`: 身份不匹配
- `OWNERSHIP_MISSING`: 所有權缺失
- `POLICY_VIOLATION`: 策略違規
- `SECURITY_ISSUE`: 安全問題

## 🔄 治理工作流程

### 完整治理閉環

```
1. 偵測 (Detect)
   ├─ Git Push/PR 觸發
   ├─ 掃描 modules/ 和 manifests/
   └─ 生成衝突報告
   
2. 分析 (Analyze)
   ├─ 評估衝突嚴重性
   ├─ 識別受影響的模組
   └─ 確定修復策略
   
3. 修復 (Repair)
   ├─ 選擇最佳版本
   ├─ 執行轉換計劃
   ├─ 備份與回滾準備
   └─ 應用修復變更
   
4. 驗證 (Validate)
   ├─ Schema 驗證
   ├─ Policy 驗證
   ├─ 安全掃描
   └─ 依賴檢查
   
5. 提交 (Commit)
   ├─ Git commit 變更
   ├─ 生成 SBOM
   ├─ 計算雜湊
   └─ 審計記錄
   
6. 回補 (Feedback)
   ├─ 更新註冊表
   ├─ 優化策略
   ├─ 創建 PR
   └─ 通知所有者
```

### GitHub Actions 工作流程

#### 主要工作流程 (governance.yml)

**觸發條件**:
- Push 到 main/develop 分支
- Pull Request (opened, synchronize, reopened)
- 手動觸發 (workflow_dispatch)
- 定時執行 (每 6 小時)

**執行階段**:

1. **衝突偵測** (conflict-detection)
   ```yaml
   - 掃描模組目錄
   - 生成衝突報告
   - 上傳 artifacts
   - PR 評論（如果有衝突）
   ```

2. **自動修復** (auto-repair)
   ```yaml
   - 下載衝突報告
   - 執行修復轉換
   - 提交修復變更
   - 上傳修復報告
   - PR 評論修復結果
   ```

3. **合規驗證** (compliance-validation)
   ```yaml
   - Schema 驗證
   - Policy 檢查
   - 生成合規報告
   - 上傳報告
   ```

4. **供應鏈安全** (supply-chain-security)
   ```yaml
   - 生成 SBOM
   - 計算雜湊值
   - 上傳安全報告
   ```

5. **觀察性** (observability)
   ```yaml
   - 生成治理指標
   - 顯示系統狀態
   - PR 摘要評論
   ```

6. **通知** (notification)
   ```yaml
   - 發送 Slack 通知
   - 生成工作流程摘要
   ```

#### PR 自動化工作流程 (auto-pr-governance.yml)

**觸發條件**:
- governance.yml 完成後
- 手動觸發

**執行階段**:

1. **檢查變更** (check-changes)
   ```yaml
   - 檢查是否有新變更
   - 確定分支名稱
   ```

2. **創建 PR** (create-pr)
   ```yaml
   - 生成 PR 標題和描述
   - 創建或更新 PR
   - 添加標籤 (governance, automated, needs-review)
   ```

3. **添加治理評論** (add-governance-comments)
   ```yaml
   - 身份驗證報告
   - 所有權追蹤報告
   - 合規性檢查報告
   - 供應鏈安全報告
   - 請求審查者
   ```

## 📋 使用 Makefile

### 常用命令

```bash
# 開發模式 - 驗證 lint/schema/policy
make dev

# 完整治理流程
make governance

# 生成 SBOM
make sbom

# 計算雜湊
make hash

# 查看系統狀態
make status

# 查看治理指標
make metrics

# 清理構建產物
make clean

# CI 完整流程
make ci

# 顯示所有可用命令
make help
```

### 進階使用

```bash
# 設置開發環境
make setup

# 檢查依賴漏洞
make check-deps

# 部署到開發環境
make deploy-dev

# 生成文檔
make docs

# 執行測試
make test

# 格式化程式碼
make format
```

## 📦 模組註冊

### 使用模板創建新模組

```bash
# 1. 複製模板
cp templates/module-template.json k8s-agency-proxy/registry/modules/my-module.json

# 2. 編輯模組資訊
# 填寫以下必要欄位：
# - id: 模組唯一識別碼
# - name: 模組名稱
# - namespace: 命名空間（例如：governance.mymodule）
# - ownership.owner: 所有者
# - ownership.contact: 聯絡方式

# 3. 驗證模組定義
make validate

# 4. 提交變更
git add k8s-agency-proxy/registry/modules/my-module.json
git commit -m "Add new module: my-module"
git push

# 5. GitHub Actions 會自動：
#    - 驗證 schema
#    - 檢測衝突
#    - 驗證身份
#    - 創建 PR
```

### 模組註冊表結構

```json
{
  "modules": {
    "module-id": {
      "id": "module-id",
      "name": "Module Name",
      "namespace": "namespace.path",
      "version": "1.0.0",
      "identity": { ... },
      "ownership": { ... },
      "metadata": { ... },
      "dependencies": [ ... ],
      "contracts": { ... }
    }
  },
  "policies": {
    "naming": { ... },
    "versioning": { ... },
    "ownership": { ... }
  },
  "strategies": {
    "versionSelection": { ... },
    "conflictResolution": { ... }
  }
}
```

## 🔐 安全最佳實踐

### 1. 身份驗證

```typescript
// 為模組添加數位簽名
const signature = await signModule(module, privateKey);

// 註冊身份
await identityValidator.registerIdentity({
  moduleId: module.id,
  moduleName: module.name,
  identity: {
    type: 'module',
    provider: 'internal',
    signature: signature,
    verified: true
  },
  owner: 'team-lead',
  metadata: { ... }
});
```

### 2. 供應鏈安全

```bash
# 生成 SBOM
make sbom

# 計算所有檔案的雜湊
make hash

# 簽署構建產物
make sign

# 完整的供應鏈驗證
make governance
```

### 3. 審計追蹤

所有治理操作都會自動記錄在審計日誌中：

```typescript
import { governanceAuditSystem } from './modules/auditLog';

// 查詢審計事件
const events = governanceAuditSystem.queryEvents({
  type: 'CONFIGURATION_CHANGE',
  startTime: Date.now() - 86400000,
  severity: 'MEDIUM'
});
```

## 📊 監控與觀察

### 治理指標

```bash
# 查看治理指標
make metrics

# 輸出示例：
# Governance Metrics
# Modules registered: 42
# Conflicts detected: 3
# Auto-repairs executed: 2
# Compliance rate: 98.5%
```

### 系統狀態

```bash
# 查看系統狀態
make status

# 輸出示例：
# System Status
# Evolution Engine: Running
# Conflict Detector: Active
# Identity Validator: Active
# Ownership Tracker: Active
```

### GitHub Actions 儀表板

在 GitHub Actions 頁面查看：
- 工作流程執行狀態
- 衝突檢測報告
- 修復執行結果
- 合規性評分
- 供應鏈安全報告

## 🚀 快速開始

### 1. 初始化

```bash
# 克隆倉庫
git clone <repository-url>
cd ArchitectSparkPrototypeDev

# 安裝依賴
make install

# 設置開發環境
make setup
```

### 2. 開發模式

```bash
# 啟動開發模式（會自動驗證）
make dev

# 或手動執行各個步驟
make lint
make validate
make test
```

### 3. 測試治理流程

```bash
# 修改一個模組檔案
echo "test change" >> modules/test-module.json

# 提交變更
git add .
git commit -m "test: trigger governance"
git push

# GitHub Actions 會自動：
# 1. 檢測變更
# 2. 掃描衝突
# 3. 執行自動修復（如需要）
# 4. 創建 PR
# 5. 添加治理評論
```

## 🔧 故障排除

### 常見問題

#### 1. 衝突檢測失敗

**問題**: 無法掃描模組目錄

**解決**:
```bash
# 檢查目錄結構
ls -la modules/
ls -la manifests/

# 確保有讀取權限
chmod -R 755 modules/
chmod -R 755 manifests/

# 手動運行檢測
make conflict-detection
```

#### 2. 身份驗證失敗

**問題**: 模組身份驗證不通過

**解決**:
```bash
# 檢查身份資訊
cat modules/my-module.json | jq '.identity'

# 重新生成簽名
# （實際實現需要私鑰）

# 手動驗證
make validate
```

#### 3. PR 創建失敗

**問題**: 無法自動創建 Pull Request

**解決**:
```bash
# 檢查 GitHub Actions 日誌
# 確認 GITHUB_TOKEN 權限

# 手動創建 PR
git checkout -b governance/manual-fix
git push -u origin governance/manual-fix
gh pr create --title "Manual governance fix" --body "..."
```

## 📚 參考資源

- [治理策略文檔](../k8s-agency-proxy/governance/README.md)
- [模組註冊表](../k8s-agency-proxy/registry/README.md)
- [演化引擎文檔](../docs/evolution-engine.md)
- [API 參考](../docs/api-reference.md)

## 🤝 貢獻指南

### 提交新模組

1. 使用模組模板創建定義
2. 確保所有必要欄位已填寫
3. 通過 `make validate` 驗證
4. 提交 PR
5. 等待自動治理檢查
6. 根據反饋調整
7. 合併後自動註冊

### 報告問題

如發現治理系統問題，請：

1. 檢查 GitHub Actions 日誌
2. 收集相關 artifacts
3. 創建詳細的 issue
4. 標記相關團隊

## 📞 聯絡支援

- **治理團隊**: governance@platform.local
- **技術支援**: support@platform.local
- **文檔**: https://docs.governance-platform.local
