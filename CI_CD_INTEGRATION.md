# CI/CD 整合參考指南

## GitHub Actions 工作流整合

本文檔說明如何在 GitHub Actions 工作流中引用整合後的 14 個核心文件夾架構。

## 核心文件夾架構概覽

本專案採用 14 個核心文件夾的模組化架構：

```
ops-core-root-system/
├── 01-core/              # 核心合約和事件系統
├── 02-intelligence/      # AI 智能平台（模型、Agent、提示策略）
├── 03-ai-governance/     # AI 治理（策略評估、RAG、自動修復）
├── 04-platform/          # 平台基礎設施（Operators、API）
├── 05-applications/      # 應用層（前後端、服務）
├── 06-devops/           # DevOps（CI 模板、GitOps）
├── 07-security/         # 安全（認證、供應鏈）
├── 08-observability/    # 可觀測性（監控、告警、追踪）
├── 09-integration/      # 整合層（插件、Webhook、連接器）
├── 10-shared/           # 共享資源（CLI、函式庫）
├── 11-examples/         # 範例（快速開始、場景）
├── 12-documentation/    # 文檔（網站、ADR、變更日誌）
├── 13-testing/          # 測試（混沌工程、契約測試）
└── tools/               # 工具集（開發、測試、安全、運維）
```

## Core CI/CD 工作流位置

所有 CI/CD 工作流定義現在位於:
- `06-devops/ci-templates/` - 可重用的 CI 模板
- `06-devops/gitops-flux/` - GitOps 配置
- `.github/workflows/` - GitHub Actions 工作流定義
- `tools/` - CI/CD 輔助工具和腳本

## 可用的 Core 工作流

### 1. 治理自動演化工作流
**檔案**: `.github/workflows/governance.yml`

用於自動檢測和應用治理變更。引用以下模組：
- `03-ai-governance/policy-evaluator/` - 策略評估
- `03-ai-governance/auto-remediation/` - 自動修復
- `03-ai-governance/governance-metadata/` - 治理元數據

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
          # 引用 03-ai-governance 中的工作流定義
          echo "Executing governance evolution from 03-ai-governance/"
          npm run validate-governance
```

### 2. 供應鏈驗證工作流
**檔案**: `.github/workflows/sbom-attest-provenance.yml`

用於 SBOM 生成、驗證和簽章。引用以下模組：
- `07-security/attestation/` - 認證和簽章
- `tools/` - SBOM 生成工具

```yaml
# 在 .github/workflows/supplychain.yml 中引用
name: Supply Chain Verification
on: [push]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Generate SBOM
        run: |
          # 使用 tools/ 中的腳本和 07-security/ 配置
          make sbom
      - name: Run Verification
        run: |
          npm run validate
```

### 3. 持續合規工作流
**檔案**: `.github/workflows/continuous-compliance.yaml`

用於持續合規檢查。引用以下模組：
- `03-ai-governance/policy-evaluator/` - OPA/Kyverno 策略
- `07-security/policies/` - 安全策略
- `08-observability/` - 合規指標收集

### 4. 平台部署工作流
引用以下模組：
- `04-platform/operators/` - Kubernetes Operators
- `04-platform/runtime-images/` - 容器鏡像
- `06-devops/gitops-flux/` - GitOps 配置

### 5. 應用構建和測試工作流
引用以下模組：
- `05-applications/frontend/` - 前端構建
- `05-applications/backend/` - 後端構建
- `13-testing/` - 測試框架

### 6. 可觀測性配置工作流
引用以下模組：
- `08-observability/alerting-rules/` - 告警規則
- `08-observability/grafana/` - 儀表板配置
- `08-observability/prometheus/` - 監控配置

## 整合模式

### 模式 1: 直接引用核心模組

從 14 個核心文件夾讀取配置並在 GitHub Actions 中執行:

```yaml
name: Integrated Governance
on: [push, pull_request]

jobs:
  setup:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Load Core Configuration
        id: load-config
        run: |
          # 讀取 03-ai-governance/ 中的工作流配置
          echo "Loading governance config from 03-ai-governance/"
          cat 03-ai-governance/policy-evaluator/opa/policies.yaml
      
      - name: Execute Governance
        run: |
          npm run governance
```

### 模式 2: 使用 Core 工具和腳本

引用 tools/ 中的腳本和工具:

```yaml
name: Supply Chain Verification
on: [push]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Run Artifactify
        run: |
          # 使用 tools/artifactify/ 工具
          cd tools/artifactify
          npm install
          node cli.js -i document.docx -f yaml -o config.yaml -v
      
      - name: Run Auto-Remediate
        run: |
          # 使用 tools/auto-remediate/ 工具
          cd tools/auto-remediate
          go build -o auto-remediate main.go
          ./auto-remediate -events events.json -dry-run
```

### 模式 3: 基於 Core 政策的驗證

使用 03-ai-governance/policy-evaluator/ 中的政策進行驗證:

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
          # 驗證 PR 是否符合 03-ai-governance/policy-evaluator/ 中的政策
          echo "Validating against governance policies"
          # 使用 OPA
          opa test 03-ai-governance/policy-evaluator/opa/
          # 使用 Conftest
          conftest test -p 03-ai-governance/policy-evaluator/conftest/ .
```

### 模式 4: 多層架構整合

整合多個核心模組的工作流:

```yaml
name: Full Stack Deployment
on: 
  push:
    branches: [main]

jobs:
  build-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build Frontend
        run: |
          cd 05-applications/frontend
          npm install
          npm run build
  
  build-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build Backend
        run: |
          cd 05-applications/backend
          npm install
          npm run build
  
  security-scan:
    runs-on: ubuntu-latest
    needs: [build-frontend, build-backend]
    steps:
      - uses: actions/checkout@v4
      - name: Security Scan
        run: |
          # 使用 07-security/ 配置
          trivy image app:latest
  
  deploy:
    runs-on: ubuntu-latest
    needs: [security-scan]
    steps:
      - uses: actions/checkout@v4
      - name: Deploy via GitOps
        run: |
          # 使用 06-devops/gitops-flux/ 配置
          kubectl apply -k 06-devops/gitops-flux/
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
      
      - name: Load Governance Configuration
        run: |
          echo "Loading governance configuration from 03-ai-governance/"
          ls -la 03-ai-governance/policy-evaluator/
      
      - name: Run Governance Checks
        run: |
          echo "Running governance validation"
          npm run validate-governance
      
      - name: Check Compliance
        run: |
          echo "Checking compliance against 03-ai-governance/policy-evaluator/opa/"
          opa test 03-ai-governance/policy-evaluator/opa/
      
      - name: Generate Reports
        if: always()
        run: |
          echo "Generating compliance reports"
          npm run generate-compliance-report

  intelligence-evaluation:
    name: AI Intelligence Evaluation
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
      
      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.10'
      
      - name: Run AI Evaluation
        run: |
          echo "Running AI evaluation from 02-intelligence/eval-suites/"
          cd 02-intelligence/eval-suites
          pip install -r requirements.txt
          pytest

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
          echo "Generating SBOM using tools/ and 07-security/attestation/"
          make sbom
      
      - name: Verify Attestation
        run: |
          echo "Verifying attestation with 07-security/attestation/"
          cd 07-security/attestation
          ./verify.sh
      
      - name: Upload Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: supply-chain-artifacts
          path: artifacts/reports/

  observability:
    name: Observability Configuration
    runs-on: ubuntu-latest
    needs: [governance-validation, supply-chain]
    
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
      
      - name: Validate Monitoring Configuration
        run: |
          echo "Validating monitoring config from 08-observability/"
          cd 08-observability
          # 驗證 Grafana 儀表板
          ls -la grafana/dashboards/
          # 驗證 Prometheus 規則
          promtool check rules prometheus/rules/*.yaml
      
      - name: Deploy Observability Stack
        if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        run: |
          echo "Deploying observability stack"
          kubectl apply -k 08-observability/
```

## 整合檢查清單

在整合 CI/CD 工作流時，請確保:

- [ ] 工作流引用正確的核心文件夾路徑
- [ ] 使用 `03-ai-governance/policy-evaluator/` 中的政策進行驗證
- [ ] 供應鏈工作流使用 `07-security/attestation/` 和 `tools/` 中的腳本
- [ ] 合規檢查引用 `03-ai-governance/governance-metadata/`
- [ ] 可觀測性指標使用 `08-observability/` 配置
- [ ] 應用構建引用 `05-applications/` 結構
- [ ] 平台部署使用 `04-platform/operators/` 和 `06-devops/gitops-flux/`
- [ ] 測試流程使用 `13-testing/` 框架
- [ ] 工具腳本引用 `tools/` 目錄
- [ ] 所有路徑引用都已更新為 14 個核心文件夾結構

## 常見任務

### 任務 1: 更新現有工作流

```bash
# 1. 識別需要更新的工作流
find .github/workflows -name "*.yml" -o -name "*.yaml"

# 2. 更新路徑引用為新的 14 文件夾結構
# 將 "root-system-core/" 替換為相應的核心文件夾
# 例如: "root-system-core/ci/" → "06-devops/ci-templates/"
#      "root-system-core/governance/" → "03-ai-governance/"
#      "root-system-core/supplychain/" → "07-security/attestation/"

# 3. 測試更新後的工作流
act -l  # 使用 nektos/act 在本地測試
```

### 任務 2: 添加新的治理檢查

```bash
# 1. 在 03-ai-governance/policy-evaluator/ 中定義新政策
vim 03-ai-governance/policy-evaluator/opa/my-new-policy.rego

# 2. 在工作流中引用
# 添加步驟到 .github/workflows/governance.yml
```

### 任務 3: 整合供應鏈工具

```bash
# 1. 使用 07-security/attestation/ 和 tools/ 中的工具
cd 07-security/attestation
./generate-sbom.sh

# 2. 在 GitHub Actions 中集成
# 參考上面的供應鏈工作流範例
```

## 核心模組映射表

| 舊路徑 (root-system-core) | 新路徑 (14 文件夾) | 用途 |
|---------------------------|-------------------|------|
| root-system-core/ci/ | 06-devops/ci-templates/ | CI 模板 |
| root-system-core/governance/ | 03-ai-governance/policy-evaluator/ | 治理策略 |
| root-system-core/supplychain/ | 07-security/attestation/ | 供應鏈安全 |
| root-system-core/observability/ | 08-observability/ | 可觀測性 |
| root-system-core/platform/ | 04-platform/ | 平台基礎設施 |
| - | 02-intelligence/ | AI 智能平台 |
| - | 05-applications/ | 應用層 |
| - | 09-integration/ | 整合層 |
| - | 10-shared/ | 共享資源 |
| - | 11-examples/ | 範例 |
| - | 12-documentation/ | 文檔 |
| - | 13-testing/ | 測試 |
| - | tools/ | 工具集 |

## 推薦的工作流結構

```
.github/workflows/
├── governance.yml              # 主治理工作流 (引用 03-ai-governance/)
├── supply-chain.yml           # 供應鏈驗證 (引用 07-security/ + tools/)
├── continuous-compliance.yml  # 合規檢查 (引用 03-ai-governance/)
├── platform-deploy.yml        # 平台部署 (引用 04-platform/ + 06-devops/)
├── application-build.yml      # 應用構建 (引用 05-applications/)
├── observability-config.yml   # 可觀測性 (引用 08-observability/)
├── integration-test.yml       # 整合測試 (引用 09-integration/ + 13-testing/)
└── documentation-deploy.yml   # 文檔部署 (引用 12-documentation/)
```

每個工作流都應該:
1. 引用相應核心文件夾中的配置和腳本
2. 遵循 14 個文件夾架構的模組化原則
3. 生成符合架構的構件和報告
4. 使用 08-observability/ 定義的監控指標

## 遷移步驟

1. **審查現有工作流**: 列出所有 .github/workflows/ 中的工作流
2. **識別依賴**: 找出哪些工作流需要訪問哪些核心模組
3. **更新路徑**: 將所有路徑引用更新為 14 個文件夾結構
4. **測試**: 在測試分支上驗證更新後的工作流
5. **部署**: 合併到主分支
6. **監控**: 使用 08-observability/ 監控 CI/CD 運行狀態

## 支援

如需協助:
- 查閱各核心文件夾的 README.md
- 查看範例工作流 `.github/workflows/*.yml`
- 參考本文檔的整合模式
- 查看 12-documentation/ 中的詳細文檔
