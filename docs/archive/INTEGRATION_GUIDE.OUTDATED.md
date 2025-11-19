# 持續整合方案 - Core 架構整合指南

## 整合概述

本專案已將根目錄中散落的模組整合至 `root-system-core/` 目錄，實現以 core 為中心的統一架構。

## 整合完成的模組

### 1. CI/CD 整合

**來源**: `ci/` (root)  
**目標**: `root-system-core/ci/`  
**內容**:

- CI 相關文檔 (`CI_README.md`, `CI_KB.md`)
- CI 政策 (`root-system-core/ci/policies/`)
- GitHub Actions 工作流 (已存在於 `root-system-core/ci/`)

### 2. 治理模組整合

**來源**: `governance/` (root)  
**目標**: `root-system-core/governance/`  
**內容**:

- 平台治理配置 (`root-system-core/governance/platform/`)
- 治理元數據 (`root-system-core/governance/metadata/`)
- 治理模組 (`root-system-core/governance/modules/`)
- 企業治理文檔 (`enterprise-governance.md`, `enterprise-governance.metadata.json`)
- 根目錄治理文檔 (`GOVERNANCE_ROOT_README.md`, `GOVERNANCE_ROOT_KB.md`)

### 3. 政策整合

**來源**: `policies/` (root)  
**目標**: `root-system-core/governance/policies/`  
**內容**:

- Kyverno 政策 (`root-system-core/governance/policies/kyverno/`)
- OPA Rego 政策 (`service_name.rego`)
- 政策數據 (`root-system-core/governance/policies/data/`)
- 政策文檔 (`README.md`, `KB.md`)

### 4. 合規性整合

**來源**: `compliance/` (root)  
**目標**: `root-system-core/governance/compliance/`  
**內容**:

- 合規文檔 (`COMPLIANCE_ROOT_README.md`, `COMPLIANCE_ROOT_KB.md`)
- 合規自動化 (已存在於 `root-system-core/governance/compliance/automation/`)

### 5. 供應鏈安全整合

**來源**: `supplychain/` (root)  
**目標**: `root-system-core/supplychain/`  
**內容**:

- 供應鏈腳本 (`root-system-core/supplychain/scripts/`)
- 供應鏈配置 (`root-system-core/supplychain/config/`)
- 供應鏈政策 (`root-system-core/supplychain/policy/`)
- 供應鏈文檔 (`SUPPLYCHAIN_ROOT_README.md`, `SUPPLYCHAIN_ROOT_KB.md`)

### 6. 可觀測性整合

**來源**: `observability/` (root)  
**目標**: `root-system-core/observability/`  
**內容**:

- 可觀測性文檔 (`OBSERVABILITY_ROOT_README.md`, `OBSERVABILITY_ROOT_KB.md`)
- 元數據 (`OBSERVABILITY_ROOT_README.metadata.json`)

### 7. 安全模組整合

**來源**: `security/` (root)  
**目標**: `root-system-core/security/`  
**內容**:

- 安全文檔 (`SECURITY_ROOT_README.md`, `SECURITY_ROOT_KB.md`)

## 保留在根目錄的模組

以下模組保留在根目錄，因為它們是基礎設施或部署相關：

- `infrastructure/` - Kubernetes 基礎設施配置
- `manifests/` - Kubernetes manifests
- `namespaces/` - 命名空間配置
- `deployment/` - 部署配置
- `gitops/` - GitOps 配置 (ArgoCD, Flux)
- `argocd-hooks/` - ArgoCD hooks
- `kyverno/` - Kyverno 政策引擎配置
- `gatekeeper/` - OPA Gatekeeper 配置
- `tools/` - 工具腳本
- `tests/` - 測試套件
- `docs/` - 項目文檔
- `archive/` - 歸檔內容

## 目錄結構

```
regulatory-agency-proxy/
├── root-system-core/                           # 核心治理平台 (整合中心)
│   ├── ci/                         # CI/CD 工作流與配置
│   │   ├── CI_README.md
│   │   ├── CI_KB.md
│   │   ├── policies/
│   │   ├── conflict-auto-repair.yml
│   │   ├── continuous-compliance.yml
│   │   ├── governance-auto-evolution.yml
│   │   ├── governance-event-driven.yml
│   │   └── supplychain-verification.yml
│   │
│   ├── governance/                 # 治理模組
│   │   ├── platform/              # 平台治理配置
│   │   ├── metadata/              # 治理元數據
│   │   ├── modules/               # 治理模組
│   │   ├── policies/              # 政策定義
│   │   │   ├── kyverno/
│   │   │   ├── data/
│   │   │   ├── service_name.rego
│   │   │   ├── README.md
│   │   │   └── KB.md
│   │   ├── compliance/            # 合規性
│   │   │   ├── automation/
│   │   │   ├── COMPLIANCE_ROOT_README.md
│   │   │   └── COMPLIANCE_ROOT_KB.md
│   │   ├── validators/
│   │   ├── orchestrator/
│   │   ├── evolution/
│   │   ├── audit/
│   │   ├── GOVERNANCE_ROOT_README.md
│   │   └── GOVERNANCE_ROOT_KB.md
│   │
│   ├── supplychain/               # 供應鏈安全
│   │   ├── scripts/
│   │   ├── config/
│   │   ├── policy/
│   │   ├── workflows/
│   │   ├── SUPPLYCHAIN_ROOT_README.md
│   │   └── SUPPLYCHAIN_ROOT_KB.md
│   │
│   ├── observability/             # 可觀測性
│   │   ├── OBSERVABILITY_ROOT_README.md
│   │   ├── OBSERVABILITY_ROOT_KB.md
│   │   └── OBSERVABILITY_ROOT_README.metadata.json
│   │
│   ├── security/                  # 安全模組
│   │   ├── SECURITY_ROOT_README.md
│   │   └── SECURITY_ROOT_KB.md
│   │
│   ├── intelligence/              # AI 智能
│   ├── interaction/               # 交互層
│   ├── app/                       # 應用層
│   └── modules/                   # 核心模組
│
├── infrastructure/                # K8s 基礎設施 (保留在根目錄)
├── manifests/                     # K8s manifests (保留在根目錄)
├── namespaces/                    # 命名空間 (保留在根目錄)
├── deployment/                    # 部署配置 (保留在根目錄)
├── gitops/                        # GitOps (保留在根目錄)
├── tools/                         # 工具 (保留在根目錄)
└── tests/                         # 測試 (保留在根目錄)
```

## 使用指南

### 開發工作流

1. **核心開發**: 所有治理、CI/CD、供應鏈、可觀測性的開發都在 `root-system-core/` 目錄進行
2. **基礎設施配置**: Kubernetes 相關配置在根目錄的 `infrastructure/`, `manifests/` 等目錄
3. **構建與測試**: 使用根目錄的 `package.json` 和 `Makefile`

### 構建命令

```bash
# 安裝依賴
npm install

# 構建核心模組
cd core && npm run build

# 構建整個專案
npm run build

# 運行測試
npm test

# 代碼檢查
npm run lint
```

### CI/CD 整合

GitHub Actions 工作流現在應該引用 `root-system-core/ci/` 中的工作流定義：

```yaml
# 範例: .github/workflows/governance.yml
jobs:
  governance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Governance
        run: |
          # 引用 root-system-core/ci/ 中的工作流
          cat root-system-core/ci/governance-auto-evolution.yml
```

### 供應鏈驗證

```bash
# 使用整合的供應鏈工具
cd root-system-core/supplychain
./scripts/auto_fix.sh

# 或使用 Makefile
make sbom
make hash
```

## 遷移檢查清單

- [x] 整合 CI/CD 配置到 `root-system-core/ci/`
- [x] 整合治理模組到 `root-system-core/governance/`
- [x] 整合政策到 `root-system-core/governance/policies/`
- [x] 整合合規性到 `root-system-core/governance/compliance/`
- [x] 整合供應鏈到 `root-system-core/supplychain/`
- [x] 整合可觀測性到 `root-system-core/observability/`
- [x] 整合安全模組到 `root-system-core/security/`
- [ ] 更新 GitHub Actions 工作流引用
- [ ] 更新文檔中的路徑引用
- [ ] 驗證構建流程
- [ ] 驗證測試流程

## 下一步

1. **清理舊目錄**: 在確認所有引用都已更新後，可以考慮移除或歸檔根目錄的舊模組
2. **更新文檔**: 更新所有文檔中的路徑引用
3. **更新 CI/CD**: 更新 GitHub Actions 工作流以引用新的路徑
4. **團隊溝通**: 通知團隊新的目錄結構

## 常見問題

### Q: 為什麼某些目錄保留在根目錄？

A: Kubernetes 相關的配置 (infrastructure, manifests, namespaces) 和 GitOps 工具配置通常需要在根目錄，因為這些工具期望特定的目錄結構。

### Q: 如何引用整合後的模組？

A: 使用相對路徑從 `root-system-core/` 開始，例如: `import { ... } from '../core/governance/...'`

### Q: 舊的根目錄模組還能用嗎？

A: 可以，但建議逐步遷移到 `root-system-core/` 中的新位置，以保持一致性。

## 支援

如有問題，請查閱:

- `root-system-core/README.md` - Core 模組總覽
- `root-system-core/CORE_STRUCTURE.md` - Core 結構詳細說明
- 各子目錄的 README.md 文件
