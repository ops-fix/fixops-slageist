# CI/CD 整合參考指南

## GitHub Actions 工作流整合

本文檔說明如何在 GitHub Actions 工作流中引用整合後的 Core 架構。

## Core CI/CD 工作流位置

所有 CI/CD 工作流定義現在位於:
- `root-system-core/ci/` - 工作流定義檔案 (.yml)
- `root-system-core/ci/policies/` - CI/CD 政策和契約

## 可用的 Core 工作流

### 1. 治理自動演化工作流
**檔案**: `root-system-core/ci/governance-auto-evolution.yml`

用於自動檢測和應用治理變更。

```yaml
# 在 .github/workflows/governance.yml 中引用
name: Governance Auto Evolution
on: [push, pull_request]

jobs:
  governance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Governance Evolution
        run: |
          # 引用 core 中的工作流定義
          echo "Executing governance evolution from root-system-core/ci/"
          # 可以直接執行或將配置應用到 CI 系統
```

### 2. 衝突自動修復工作流
**檔案**: `root-system-core/ci/conflict-auto-repair.yml`

用於自動檢測和修復模組衝突。

### 3. 持續合規工作流
**檔案**: `root-system-core/ci/continuous-compliance.yml`

用於持續合規檢查。

### 4. 事件驅動治理工作流
**檔案**: `root-system-core/ci/governance-event-driven.yml`

用於響應 Git 事件的治理流程。

### 5. 供應鏈驗證工作流
**檔案**: `root-system-core/ci/supplychain-verification.yml`

用於 SBOM 生成、驗證和簽章。

## 整合模式

### 模式 1: 直接引用工作流定義

從 root-system-core/ci/ 讀取工作流配置並在 GitHub Actions 中執行:

```yaml
name: Integrated Governance
on: [push, pull_request]

jobs:
  setup:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Load Core Workflow Config
        id: load-config
        run: |
          # 讀取 root-system-core/ci/ 中的工作流配置
          echo "Loading governance config from root-system-core/ci/"
          cat root-system-core/ci/governance-auto-evolution.yml
      
      - name: Execute Governance
        run: |
          # 執行治理邏輯
          npm run governance
```

### 模式 2: 使用 Core 腳本和工具

引用 core 中的腳本和工具:

```yaml
name: Supply Chain Verification
on: [push]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Generate SBOM
        run: |
          # 使用 root-system-core/supplychain/ 中的腳本
          cd root-system-core/supplychain
          ./scripts/auto_fix.sh
      
      - name: Run Verification
        run: |
          # 使用 core 中的驗證工具
          npm run validate
```

### 模式 3: 基於 Core 政策的驗證

使用 root-system-core/ci/policies/ 中的政策進行驗證:

```yaml
name: CI Policy Validation
on: [pull_request]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Validate Against Core Policies
        run: |
          # 驗證 PR 是否符合 root-system-core/ci/policies/ 中的政策
          echo "Validating against stage3 pipeline contract"
          # 可以使用 OPA, Conftest 或其他政策引擎
          # conftest test -p root-system-core/ci/policies/ .
```

## 實際範例

### 完整的治理工作流範例

```yaml
name: Core Governance Workflow
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  governance-validation:
    name: Governance Validation
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install Dependencies
        run: npm ci
      
      - name: Load Core Governance Config
        run: |
          echo "Loading governance configuration from root-system-core/"
          ls -la root-system-core/governance/
      
      - name: Run Governance Checks
        run: |
          echo "Running governance validation"
          npm run validate-governance
      
      - name: Check Compliance
        run: |
          echo "Checking compliance against root-system-core/governance/policies/"
          npm run validate
      
      - name: Generate Reports
        if: always()
        run: |
          echo "Generating compliance reports"
          npm run generate-compliance-report

  supply-chain:
    name: Supply Chain Verification
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
      
      - name: Generate SBOM
        run: |
          echo "Generating SBOM using root-system-core/supplychain/"
          make sbom
      
      - name: Verify Checksums
        run: |
          echo "Computing checksums"
          make hash
      
      - name: Upload Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: supply-chain-artifacts
          path: artifacts/reports/

  deployment-validation:
    name: Deployment Validation
    runs-on: ubuntu-latest
    needs: [governance-validation, supply-chain]
    
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
      
      - name: Validate K8s Manifests
        run: |
          echo "Validating against root-system-core/governance/platform/ policies"
          # 驗證 K8s manifests 符合治理政策
          kubectl apply --dry-run=client -k infrastructure/
      
      - name: Policy Check
        run: |
          echo "Running Kyverno policy checks"
          # 使用 root-system-core/governance/policies/kyverno/ 中的政策
```

## 整合檢查清單

在整合 CI/CD 工作流時，請確保:

- [ ] 工作流引用 `root-system-core/ci/` 中的配置
- [ ] 使用 `root-system-core/governance/policies/` 中的政策進行驗證
- [ ] 供應鏈工作流使用 `root-system-core/supplychain/` 中的腳本
- [ ] 合規檢查引用 `root-system-core/governance/compliance/`
- [ ] 可觀測性指標發送到 `root-system-core/observability/` 定義的端點
- [ ] 工作流產生的構件存儲在正確的位置
- [ ] 所有路徑引用都已更新為 root-system-core/ 結構

## 常見任務

### 任務 1: 更新現有工作流

```bash
# 1. 識別需要更新的工作流
find .github/workflows -name "*.yml" -o -name "*.yaml"

# 2. 更新路徑引用
# 將 "ci/" 替換為 "core/ci/"
# 將 "governance/" 替換為 "core/governance/"
# 將 "supplychain/" 替換為 "core/supplychain/"

# 3. 測試更新後的工作流
act -l  # 使用 nektos/act 在本地測試
```

### 任務 2: 添加新的治理檢查

```bash
# 1. 在 root-system-core/governance/policies/ 中定義新政策
vim root-system-core/governance/policies/my-new-policy.yaml

# 2. 在工作流中引用
# 添加步驟到 .github/workflows/governance.yml
```

### 任務 3: 整合供應鏈工具

```bash
# 1. 使用 root-system-core/supplychain/ 中的工具
cd root-system-core/supplychain
./scripts/auto_fix.sh

# 2. 在 GitHub Actions 中集成
# 參考上面的供應鏈工作流範例
```

## 推薦的工作流結構

```
.github/workflows/
├── governance.yml              # 主治理工作流 (引用 root-system-core/ci/)
├── supply-chain.yml           # 供應鏈驗證 (引用 root-system-core/supplychain/)
├── continuous-compliance.yml  # 合規檢查 (引用 root-system-core/governance/compliance/)
├── drift-detection.yml        # 漂移檢測
└── deployment.yml             # 部署工作流
```

每個工作流都應該:
1. 引用 root-system-core/ 中的相關配置和腳本
2. 遵循 root-system-core/ci/policies/ 中定義的契約
3. 生成符合 core 結構的構件和報告
4. 使用 root-system-core/observability/ 定義的日誌格式

## 遷移步驟

1. **審查現有工作流**: 列出所有 .github/workflows/ 中的工作流
2. **識別依賴**: 找出哪些工作流需要訪問治理、供應鏈等模組
3. **更新路徑**: 將所有路徑引用更新為 root-system-core/ 結構
4. **測試**: 在測試分支上驗證更新後的工作流
5. **部署**: 合併到主分支

## 支援

如需協助:
- 查閱 `root-system-core/ci/README.md`
- 查看範例工作流 `root-system-core/ci/*.yml`
- 參考 `INTEGRATION_GUIDE.md`
