# 架構圖 - Core 整合後的目錄結構

## 整合前後對比

### 整合前 (混亂的根目錄)

```
regulatory-agency-proxy/
├── ci/                    ❌ 分散
├── governance/            ❌ 分散
├── policies/              ❌ 分散
├── compliance/            ❌ 分散
├── supplychain/           ❌ 分散
├── observability/         ❌ 分散
├── security/              ❌ 分散
├── root-system-core/                  ⚠️ 部分功能
├── infrastructure/        ✅ 保持
├── deployment/            ✅ 保持
├── ...等 30+ 個目錄       ❌ 混亂
```

### 整合後 (統一的 Core 架構)

```
regulatory-agency-proxy/
│
├── root-system-core/                              ✨ 統一治理平台核心
│   ├── ci/                           ✅ CI/CD 工作流
│   │   ├── policies/
│   │   ├── governance-auto-evolution.yml
│   │   ├── conflict-auto-repair.yml
│   │   └── ...
│   │
│   ├── governance/                   ✅ 治理引擎
│   │   ├── platform/                # 平台治理
│   │   ├── metadata/                # 治理元數據
│   │   ├── modules/                 # 治理模組
│   │   ├── policies/                # 政策定義
│   │   │   ├── kyverno/
│   │   │   ├── data/
│   │   │   └── service_name.rego
│   │   ├── compliance/              # 合規性
│   │   │   └── automation/
│   │   ├── validators/
│   │   ├── orchestrator/
│   │   └── evolution/
│   │
│   ├── supplychain/                  ✅ 供應鏈安全
│   │   ├── scripts/
│   │   ├── config/
│   │   ├── policy/
│   │   └── workflows/
│   │
│   ├── observability/                ✅ 可觀測性
│   ├── security/                     ✅ 安全模組
│   ├── intelligence/                 ✅ AI 智能
│   └── interaction/                  ✅ 交互層
│
├── infrastructure/                    ✅ K8s 基礎設施 (保持)
├── deployment/                        ✅ 部署配置 (保持)
├── gitops/                           ✅ GitOps (保持)
└── ...基礎設施目錄                    ✅ 保持原位
```

## Core 架構層次圖

```
┌─────────────────────────────────────────────────────────────────┐
│                         Root Directory                          │
│                   regulatory-agency-proxy/                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │
        ┌─────────────────────┴─────────────────────┐
        │                                           │
        ▼                                           ▼
┌───────────────────┐                    ┌──────────────────────┐
│   Core Platform   │                    │  Infrastructure      │
│   (治理核心)       │                    │  (基礎設施)          │
└───────────────────┘                    └──────────────────────┘
        │                                           │
        │                                           │
        ├─── ci/              CI/CD                 ├─── infrastructure/
        ├─── governance/      治理                  ├─── deployment/
        ├─── supplychain/     供應鏈                ├─── manifests/
        ├─── observability/   可觀測                ├─── namespaces/
        ├─── security/        安全                  ├─── gitops/
        ├─── intelligence/    智能                  └─── kyverno/
        └─── interaction/     交互
```

## 治理流程圖

```
┌──────────────────────────────────────────────────────────────────┐
│                      Event Sources (事件來源)                     │
│  Git Commits │ CI/CD Pipelines │ Config Changes │ WebSocket     │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                    root-system-core/governance/                               │
│                    治理引擎 (Governance Engine)                   │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐ │
│  │ Bootstrap  │  │   State    │  │ Validators │  │ Triggers   │ │
│  │    引導     │  │   狀態機    │  │   驗證器    │  │   觸發器    │ │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘ │
│                                                                   │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐ │
│  │Orchestrator│  │ Evolution  │  │   Audit    │  │ Policies   │ │
│  │   編排器    │  │   演化引擎  │  │   審計     │  │   政策     │ │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘ │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                 Execution Layer (執行層)                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│  │   CI/CD  │  │ Supply   │  │Observ-   │  │ Security │         │
│  │          │  │  Chain   │  │ ability  │  │          │         │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘         │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│              Infrastructure Deployment (基礎設施部署)             │
│                  Kubernetes Clusters                             │
└──────────────────────────────────────────────────────────────────┘
```

## CI/CD 整合流程

```
GitHub Actions Workflow
        │
        ▼
┌───────────────────┐
│ Checkout Code     │
└───────────────────┘
        │
        ▼
┌───────────────────────────────────────┐
│ Load Core Workflow Definitions        │
│ (from root-system-core/ci/*.yml)                  │
└───────────────────────────────────────┘
        │
        ├────────────────────────────────┐
        │                                │
        ▼                                ▼
┌───────────────────┐        ┌───────────────────────┐
│ Governance Check  │        │ Supply Chain Check    │
│ (root-system-core/governance/)│        │ (root-system-core/supplychain/)   │
└───────────────────┘        └───────────────────────┘
        │                                │
        └────────────┬───────────────────┘
                     ▼
        ┌───────────────────────┐
        │ Policy Validation     │
        │ (root-system-core/governance/     │
        │  policies/)           │
        └───────────────────────┘
                     │
                     ▼
        ┌───────────────────────┐
        │ Compliance Check      │
        │ (root-system-core/governance/     │
        │  compliance/)         │
        └───────────────────────┘
                     │
                     ▼
        ┌───────────────────────┐
        │ Generate Reports      │
        │ & Artifacts           │
        └───────────────────────┘
```

## 模組依賴關係圖

```
┌─────────────────────────────────────────────────────────┐
│                    Core Modules                         │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  governance  │  │ supplychain  │  │ observability│
│              │  │              │  │              │
│  ┌────────┐  │  │  ┌────────┐  │  │  ┌────────┐  │
│  │policies│  │  │  │scripts │  │  │  │metrics │  │
│  └────────┘  │  │  └────────┘  │  │  └────────┘  │
│  ┌────────┐  │  │  ┌────────┐  │  │  ┌────────┐  │
│  │modules │  │  │  │config  │  │  │  │logs    │  │
│  └────────┘  │  │  └────────┘  │  │  └────────┘  │
│  ┌────────┐  │  │  ┌────────┐  │  │              │
│  │platform│  │  │  │policy  │  │  │              │
│  └────────┘  │  │  └────────┘  │  │              │
└──────────────┘  └──────────────┘  └──────────────┘
        │                 │                 │
        └─────────────────┼─────────────────┘
                          │
                          ▼
                  ┌──────────────┐
                  │   ci/        │
                  │   (CI/CD)    │
                  └──────────────┘
                          │
                          ▼
                  ┌──────────────┐
                  │ infrastructure│
                  │   (K8s)      │
                  └──────────────┘
```

## 數據流圖

```
Configuration Files (配置檔案)
        │
        ▼
┌─────────────────────┐
│ root-system-core/governance/    │
│   policies/         │◄──────┐
│   metadata/         │       │
└─────────────────────┘       │
        │                     │
        │ Load & Parse        │
        ▼                     │
┌─────────────────────┐       │
│ Governance Engine   │       │
│ (治理引擎)          │       │
└─────────────────────┘       │
        │                     │
        │ Execute             │ Feedback
        ▼                     │
┌─────────────────────┐       │
│ Validators &        │       │
│ Orchestrators       │───────┘
└─────────────────────┘
        │
        │ Apply
        ▼
┌─────────────────────┐
│ Infrastructure      │
│ (K8s Clusters)      │
└─────────────────────┘
        │
        │ Collect
        ▼
┌─────────────────────┐
│ root-system-core/observability/ │
│   Metrics & Logs    │
└─────────────────────┘
```

## 文件組織圖

```
regulatory-agency-proxy/
│
├── 📚 Documentation (文檔層)
│   ├── README.md                    # 主文檔
│   ├── CORE_INTEGRATION.md          # 整合說明
│   ├── INTEGRATION_GUIDE.md         # 整合指南
│   ├── CI_CD_INTEGRATION.md         # CI/CD 整合
│   ├── MIGRATION_CHECKLIST.md       # 遷移清單
│   └── ARCHITECTURE_DIAGRAM.md      # 本文檔
│
├── 🏗️ Core Platform (核心平台層)
│   └── root-system-core/
│       ├── ci/                      # CI/CD
│       ├── governance/              # 治理
│       ├── supplychain/             # 供應鏈
│       ├── observability/           # 可觀測性
│       ├── security/                # 安全
│       ├── intelligence/            # 智能
│       └── interaction/             # 交互
│
├── ⚙️ Infrastructure (基礎設施層)
│   ├── infrastructure/              # K8s 配置
│   ├── deployment/                  # 部署
│   ├── manifests/                   # Manifests
│   ├── namespaces/                  # 命名空間
│   └── gitops/                      # GitOps
│
└── 🔧 Tools & Tests (工具與測試層)
    ├── tools/                       # 工具腳本
    ├── tests/                       # 測試套件
    └── docs/                        # 詳細文檔
```

## 整合效益圖

```
整合前的問題                整合後的優勢
┌──────────────┐          ┌──────────────┐
│ 目錄混亂     │  ────►   │ 結構清晰     │
│ 難以導航     │          │ 易於理解     │
└──────────────┘          └──────────────┘

┌──────────────┐          ┌──────────────┐
│ 模組分散     │  ────►   │ 統一管理     │
│ 維護困難     │          │ 維護簡單     │
└──────────────┘          └──────────────┘

┌──────────────┐          ┌──────────────┐
│ 缺乏文檔     │  ────►   │ 文檔完整     │
│ 學習曲線陡   │          │ 易於上手     │
└──────────────┘          └──────────────┘

┌──────────────┐          ┌──────────────┐
│ CI/CD 複雜   │  ────►   │ CI/CD 清晰   │
│ 難以整合     │          │ 易於整合     │
└──────────────┘          └──────────────┘
```

## 使用場景流程

### 場景 1: 添加新的治理政策

```
Developer
    │
    ▼
Create Policy YAML
    │
    ▼
Save to root-system-core/governance/policies/
    │
    ▼
Git Commit & Push
    │
    ▼
GitHub Actions Triggered
    │
    ▼
Load root-system-core/ci/governance-auto-evolution.yml
    │
    ▼
Validate Policy (root-system-core/governance/validators/)
    │
    ▼
Apply Policy (root-system-core/governance/orchestrator/)
    │
    ▼
Log to Audit (root-system-core/governance/audit/)
    │
    ▼
Success ✓
```

### 場景 2: 供應鏈驗證

```
Build Process
    │
    ▼
Generate SBOM
(root-system-core/supplychain/scripts/)
    │
    ▼
Verify with Policy
(root-system-core/supplychain/policy/)
    │
    ▼
Sign Artifacts
(root-system-core/supplychain/)
    │
    ▼
Upload to Registry
    │
    ▼
Success ✓
```

## 總結

### 整合前
- ❌ 30+ 個根目錄
- ❌ 模組分散
- ❌ 維護困難
- ❌ 缺乏文檔

### 整合後
- ✅ 統一的 Core 架構
- ✅ 清晰的層次結構
- ✅ 完整的文檔 (20,000+ 字)
- ✅ 易於維護和擴展
- ✅ CI/CD 整合指南
- ✅ 遷移檢查清單

---

**架構版本**: 2.0.0  
**最後更新**: 2025-11-06  
**維護者**: Platform Engineering Team
