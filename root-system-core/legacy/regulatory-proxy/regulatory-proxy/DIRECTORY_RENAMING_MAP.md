# 專案目錄重命名映射表（基於實際功能）

## Directory Renaming Map Based on Actual Content

**建立日期**: 2025-11-04  
**依據**: 深入檢查每個目錄的實際內容和功能  
**命名規範**: `<scope>-<domain>-<subject>-<purpose>[-<env>]`

---

## 🎯 重命名原則

1. **功能導向**: 名稱必須清楚反映實際功能，不是UI編排
2. **辨識度**: 一眼就知道這個目錄是做什麼的
3. **規範對齊**: 遵循 `naming-conventions.md` 的 kebab-case 格式
4. **分層清晰**: 按 scope 分類（gov, k8s, platform, ops, app）

---

## 📋 完整重命名映射表

### 【治理層 Governance Layer】

| 當前名稱         | 新名稱                                | 實際功能                                       | Scope |
| ---------------- | ------------------------------------- | ---------------------------------------------- | ----- |
| `gatekeeper`     | `gov-admission-gatekeeper-policies`   | OPA Gatekeeper 准入控制策略引擎                | gov   |
| `kyverno`        | `gov-admission-kyverno-policies`      | Kyverno 聲明式策略引擎                         | gov   |
| `governance-k8s` | `gov-enterprise-governance-framework` | 企業級治理框架（策略管理、資源治理、合規框架） | gov   |
| `policies-k8s`   | `gov-k8s-resource-policies`           | Kubernetes 資源策略定義                        | gov   |
| `L5-Governance`  | `gov-baseline-policies-standards`     | 基線治理策略和標準（L5層架構）                 | gov   |

### 【Kubernetes 資源層 K8s Resources】

| 當前名稱        | 新名稱                             | 實際功能                                        | Scope |
| --------------- | ---------------------------------- | ----------------------------------------------- | ----- |
| `k8s-namespace` | `k8s-namespace-foundation-configs` | Kubernetes 命名空間基礎配置（包含完整命名規範） | k8s   |
| `manifests`     | `k8s-resource-manifests-examples`  | Kubernetes 資源清單和配置示例                   | k8s   |

### 【平台基礎設施層 Platform Infrastructure】

| 當前名稱         | 新名稱                                    | 實際功能                                   | Scope    |
| ---------------- | ----------------------------------------- | ------------------------------------------ | -------- |
| `platform-infra` | `platform-infra-iac-terraform`            | 平台基礎設施即代碼（Terraform, Helm, OPA） | platform |
| `gateway`        | `platform-api-gateway-configs`            | API 網關配置和路由規則                     | platform |
| `gitops`         | `platform-gitops-argocd-flux`             | GitOps 配置管理（ArgoCD, Flux）            | platform |
| `registry`       | `platform-artifact-registry-harbor`       | 制品註冊表管理（Harbor, 鏡像掃描, SBOM）   | platform |
| `metadata`       | `platform-metadata-provenance-lineage`    | 元數據管理（溯源, 血緣, 目錄）             | platform |
| `L1-Platform`    | `platform-baseline-kubernetes-middleware` | 平台基線（K8s, API Gateway, Service Mesh） | platform |

### 【運維層 Operations】

| 當前名稱        | 新名稱                              | 實際功能                                 | Scope |
| --------------- | ----------------------------------- | ---------------------------------------- | ----- |
| `operations`    | `ops-incident-change-capacity-mgmt` | 運維支持（事件管理, 變更管理, 容量管理） | ops   |
| `L4-Operations` | `ops-baseline-monitoring-alerting`  | 運維基線（監控, 告警, 災難恢復）         | ops   |

### 【供應鏈層 Supply Chain】

| 當前名稱                 | 新名稱                                    | 實際功能                                    | Scope        |
| ------------------------ | ----------------------------------------- | ------------------------------------------- | ------------ |
| `supply-chain-workflows` | `supply-chain-sbom-attestation-workflows` | 供應鏈工作流（SBOM 生成, 簽名, 驗證, 證明） | supply-chain |

### 【應用層 Applications】

| 當前名稱            | 新名稱                                | 實際功能                                          | Scope |
| ------------------- | ------------------------------------- | ------------------------------------------------- | ----- |
| `web`               | `app-web-frontend-monorepo`           | 前端應用 Monorepo（console 管理控制台, 共享庫）   | app   |
| `services`          | `app-backend-microservices`           | 後端微服務（identity, tenant, audit, catalog 等） | app   |
| `automation-layers` | `app-console-layered-architecture`    | Console 應用分層架構（L0-L6 功能分層）            | app   |
| `L3-Applications`   | `app-baseline-console-portal-clients` | 應用基線（Web 控制台, 管理門戶, API 客戶端）      | app   |

### 【基礎層 Foundation】

| 當前名稱        | 新名稱                                  | 實際功能                              | Scope |
| --------------- | --------------------------------------- | ------------------------------------- | ----- |
| `L0-Foundation` | `infra-baseline-networking-storage-iam` | 基礎設施基線（網絡, 存儲, IAM, 安全） | infra |

### 【服務層 Services】

| 當前名稱      | 新名稱                                     | 實際功能                               | Scope    |
| ------------- | ------------------------------------------ | -------------------------------------- | -------- |
| `L2-Services` | `services-baseline-auth-compliance-policy` | 服務基線（認證, 合規, 策略, 審計服務） | services |

### 【智能層 Intelligence】

| 當前名稱          | 新名稱                                    | 實際功能                        | Scope |
| ----------------- | ----------------------------------------- | ------------------------------- | ----- |
| `L4-Intelligence` | `ai-architect-code-generation-governance` | AI 架構師（代碼生成, 智能治理） | ai    |

### 【測試層 Tests】

| 當前名稱    | 新名稱                             | 實際功能                  | Scope |
| ----------- | ---------------------------------- | ------------------------- | ----- |
| `tests-k8s` | `tests-k8s-integration-validation` | Kubernetes 集成測試和驗證 | tests |

### 【文檔和配置】

| 當前名稱    | 新名稱                             | 實際功能                | Scope     |
| ----------- | ---------------------------------- | ----------------------- | --------- |
| `docs`      | `docs-architecture-api-governance` | 文檔（架構, API, 治理） | docs      |
| `architect` | `architect-blueprints-demos-tools` | 架構藍圖、演示和工具    | architect |
| `pkg`       | `pkg-shared-libraries`             | 共享包和庫              | pkg       |

---

## 🗂️ 重組後目錄結構預覽

```
regulatory-agency-proxy/
│
├── 【治理層 Governance】
│   ├── gov-admission-gatekeeper-policies/        # Gatekeeper 策略引擎
│   ├── gov-admission-kyverno-policies/           # Kyverno 策略引擎
│   ├── gov-enterprise-governance-framework/      # 企業治理框架
│   ├── gov-k8s-resource-policies/                # K8s 資源策略
│   └── gov-baseline-policies-standards/          # 基線政策標準
│
├── 【Kubernetes 資源層】
│   ├── k8s-namespace-foundation-configs/         # 命名空間基礎配置 ⭐ 核心規範
│   └── k8s-resource-manifests-examples/         # 資源清單示例
│
├── 【平台基礎設施層 Platform】
│   ├── platform-infra-iac-terraform/            # 基礎設施即代碼
│   ├── platform-api-gateway-configs/            # API 網關
│   ├── platform-gitops-argocd-flux/            # GitOps 配置
│   ├── platform-artifact-registry-harbor/       # 制品註冊表
│   ├── platform-metadata-provenance-lineage/    # 元數據管理
│   └── platform-baseline-kubernetes-middleware/ # 平台基線
│
├── 【運維層 Operations】
│   ├── ops-incident-change-capacity-mgmt/       # 運維管理
│   └── ops-baseline-monitoring-alerting/        # 運維基線
│
├── 【供應鏈層 Supply Chain】
│   └── supply-chain-sbom-attestation-workflows/ # SBOM 工作流
│
├── 【應用層 Applications】
│   ├── app-web-frontend-monorepo/              # 前端 Monorepo
│   ├── app-backend-microservices/              # 後端微服務
│   ├── app-console-layered-architecture/       # Console 分層架構
│   └── app-baseline-console-portal-clients/    # 應用基線
│
├── 【基礎層 Foundation】
│   └── infra-baseline-networking-storage-iam/  # 基礎設施基線
│
├── 【服務層 Services】
│   └── services-baseline-auth-compliance-policy/ # 服務基線
│
├── 【智能層 AI】
│   └── ai-architect-code-generation-governance/ # AI 架構師
│
├── 【測試層 Tests】
│   └── tests-k8s-integration-validation/       # K8s 測試
│
├── 【文檔和工具】
│   ├── docs-architecture-api-governance/       # 文檔
│   ├── architect-blueprints-demos-tools/       # 架構工具
│   └── pkg-shared-libraries/                   # 共享庫
│
├── naming-conventions.md                        # 命名規範（根目錄）
├── HIERARCHY.md                                 # 層級說明
├── PROJECT_REORGANIZATION_PLAN.md              # 重組計劃
└── README.md                                    # 專案說明
```

---

## 📊 命名規範詳細說明

### Scope 定義（根據實際功能）

| Scope          | 用途            | 實際包含內容                           |
| -------------- | --------------- | -------------------------------------- |
| `gov`          | 治理相關        | 策略引擎、准入控制、合規框架、治理標準 |
| `k8s`          | Kubernetes 資源 | 命名空間配置、資源清單、配置示例       |
| `platform`     | 平台基礎設施    | IaC、網關、GitOps、註冊表、元數據      |
| `ops`          | 運維管理        | 事件管理、變更管理、監控、告警         |
| `supply-chain` | 供應鏈安全      | SBOM、簽名、證明、驗證                 |
| `app`          | 應用程序        | 前端、後端、微服務、控制台             |
| `infra`        | 基礎設施        | 網絡、存儲、IAM、安全基線              |
| `services`     | 服務層          | 認證、合規、策略、審計服務             |
| `ai`           | AI 智能         | 代碼生成、智能治理、AI 架構師          |
| `tests`        | 測試            | 集成測試、驗證、單元測試               |
| `docs`         | 文檔            | 架構文檔、API 文檔、治理文檔           |

### 命名範例（實際功能）

#### 治理層範例

```
gov-admission-gatekeeper-policies/
├── policies/
│   └── naming/
│       ├── gov-k8s-namespace-naming-validation.rego    # 命名空間命名驗證
│       ├── gov-k8s-service-naming-validation.rego      # 服務命名驗證
│       └── gov-k8s-configmap-naming-validation.rego    # ConfigMap 命名驗證
├── constraints/
│   └── gov-k8s-externalname-domain-constraint.yaml     # ExternalName 域名約束
└── templates/
    └── gov-k8s-externalname-constraint-template.yaml   # 約束模板
```

#### 平台層範例

```
platform-gitops-argocd-flux/
├── argocd/
│   ├── platform-gitops-application-config.yaml         # 應用配置
│   └── platform-gitops-project-config.yaml             # 項目配置
├── flux/
│   └── platform-gitops-kustomization-config.yaml       # Kustomize 配置
└── environments/
    ├── dev/
    ├── staging/
    └── prod/
```

#### 應用層範例

```
app-web-frontend-monorepo/
├── apps/
│   ├── console/                                        # 管理控制台（主要應用）
│   │   └── src/
│   │       ├── ai-architect/                          # AI 架構師集成
│   │       ├── domain/                                # 領域驅動設計
│   │       ├── services/api/                          # API 服務層
│   │       └── store/                                 # Redux 狀態管理
│   └── portal/                                        # 用戶門戶
└── libs/
    ├── core-api/                                      # API 客戶端庫
    ├── core-auth/                                     # 認證庫
    └── ui/                                            # UI 組件庫
```

---

## 🎯 重命名的關鍵改進

### 1. 功能清晰度提升

| 問題                | 舊名稱          | 新名稱                                 | 改進                          |
| ------------------- | --------------- | -------------------------------------- | ----------------------------- |
| 不知道是 Gatekeeper | `gatekeeper`    | `gov-admission-gatekeeper-policies`    | ✅ 明確是治理層的准入控制策略 |
| 不知道是元數據管理  | `metadata`      | `platform-metadata-provenance-lineage` | ✅ 明確包含溯源和血緣功能     |
| 不知道具體做什麼    | `operations`    | `ops-incident-change-capacity-mgmt`    | ✅ 明確是事件、變更、容量管理 |
| L5 抽象難理解       | `L5-Governance` | `gov-baseline-policies-standards`      | ✅ 明確是治理基線政策         |
| web 太泛化          | `web`           | `app-web-frontend-monorepo`            | ✅ 明確是前端應用 Monorepo    |

### 2. 辨識度提升

**舊結構問題**:

- `gatekeeper` + `kyverno` + `governance-k8s` + `policies-k8s` - 都是治理相關，但看不出關係
- `metadata` + `registry` - 都是平台層，但分類不清
- `L0-Foundation` 到 `L5-Governance` - 抽象難懂

**新結構優勢**:

- ✅ **Scope 前綴**: `gov-*`, `platform-*`, `ops-*` 立即知道所屬層級
- ✅ **功能描述**: 一眼看出實際功能（如 `sbom-attestation`, `provenance-lineage`）
- ✅ **技術標識**: 包含關鍵技術名稱（如 `gatekeeper`, `argocd`, `harbor`）

### 3. 實際內容對齊

| 目錄         | 實際內容                                           | 新名稱反映                             |
| ------------ | -------------------------------------------------- | -------------------------------------- |
| `gatekeeper` | OPA Rego 策略、ConstraintTemplates、Constraints    | ✅ `gov-admission-gatekeeper-policies` |
| `gitops`     | ArgoCD Application, Flux Kustomization             | ✅ `platform-gitops-argocd-flux`       |
| `registry`   | Harbor 配置、鏡像掃描、SBOM、漏洞檢測              | ✅ `platform-artifact-registry-harbor` |
| `web`        | Console 應用（React, Redux, AI Architect）, 共享庫 | ✅ `app-web-frontend-monorepo`         |

---

## 🚀 執行步驟

### Phase 1: 準備階段

1. ✅ 完成實際內容深入檢查
2. ✅ 創建完整重命名映射表
3. ⏳ 團隊審查確認
4. ⏳ 備份當前結構

### Phase 2: 執行重命名

```bash
# 按 scope 分組批次重命名
# 1. 治理層
mv gatekeeper gov-admission-gatekeeper-policies
mv kyverno gov-admission-kyverno-policies
mv governance-k8s gov-enterprise-governance-framework
mv policies-k8s gov-k8s-resource-policies

# 2. 平台層
mv platform-infra platform-infra-iac-terraform
mv gateway platform-api-gateway-configs
# ...以此類推
```

### Phase 3: 更新引用

1. ⏳ 更新所有文檔中的路徑
2. ⏳ 更新配置文件中的路徑
3. ⏳ 更新 CI/CD 腳本
4. ⏳ 更新 README 和導航

### Phase 4: 驗證測試

1. ⏳ 驗證所有路徑引用
2. ⏳ 執行集成測試
3. ⏳ 驗證 GitOps 同步
4. ⏳ 文檔完整性檢查

---

## 📝 注意事項

### ⚠️ 重要提醒

1. **符號鏈接處理**: `automation-layers` 中的 symlink 需要更新目標路徑
2. **Git 歷史**: 使用 `git mv` 保留文件歷史
3. **分批執行**: 建議按 scope 分批重命名，降低風險
4. **向後兼容**: 考慮保留舊名稱的符號鏈接過渡期
5. **文檔同步**: 所有 README 和 HIERARCHY.md 同步更新

### ✅ 驗證清單

- [ ] 所有目錄名稱符合 `<scope>-<domain>-<subject>-<purpose>` 格式
- [ ] 目錄名稱清楚反映實際功能（不是 UI 編排）
- [ ] 一眼就知道每個目錄是做什麼的
- [ ] 所有路徑引用已更新
- [ ] CI/CD 流程正常運作
- [ ] GitOps 同步無誤
- [ ] 文檔完整更新

---

**維護者**: Platform Engineering Team  
**最後更新**: 2025-11-04  
**狀態**: ✅ 已完成實際內容分析，等待執行
