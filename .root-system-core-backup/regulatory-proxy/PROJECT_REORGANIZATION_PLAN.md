# 專案重組計劃

## Project Reorganization Plan Based on Namespace Conventions

**日期**: 2025-11-04  
**依據**: `k8s-namespace/namespace` 命名規範與架構標準  
**目標**: 建立符合治理驅動、事件感知、配置注入的自動化平台架構

---

## 🎯 重組原則

### 1. 命名規範對齊

**格式**: `<scope>-<domain>-<subject>-<purpose>[-<env>][-<version>].<ext>`

**Scope 枚舉**:

- `gov`: 治理相關（policies, constraints, governance schemas）
- `k8s`: Kubernetes 資源清單
- `ci`: CI/CD 配置
- `docs`: 文件說明
- `scripts`: 自動化腳本
- `platform`: 平台基礎設施
- `app`: 應用層
- `evolution`: 自我演化引擎
- `events`: 事件感知系統

### 2. 分層職責架構

```
regulatory-agency-proxy/
├── governance/                    # 治理層（治理規則、策略引擎）
├── platform/                      # 平台層（基礎設施、配置注入）
├── evolution/                     # 演化層（自我演化引擎、架構決策）
├── events/                        # 事件層（事件總線、監聽器）
├── supply-chain/                  # 供應鏈層（完整性驗證、SBOM）
├── applications/                  # 應用層（web console、services）
└── operations/                    # 運維層（監控、自我修復）
```

### 3. 單一權威對齊

- 所有命名遵循 `naming-conventions.md`
- 所有配置遵循 `k8s-namespace/namespace` schema
- 所有策略與 Gatekeeper/Conftest 保持一致

---

## 📋 當前目錄映射表

### 需要重命名的目錄

| 當前名稱                 | 新名稱                             | Scope        | 說明               |
| ------------------------ | ---------------------------------- | ------------ | ------------------ |
| `governance-k8s`         | `gov-k8s-governance-policies`      | gov          | K8s 治理策略       |
| `policies-k8s`           | `gov-k8s-policies-constraints`     | gov          | K8s 策略約束       |
| `gatekeeper`             | `gov-k8s-gatekeeper-engine`        | gov          | Gatekeeper 引擎    |
| `kyverno`                | `gov-k8s-kyverno-engine`           | gov          | Kyverno 引擎       |
| `gitops`                 | `platform-gitops-workflows`        | platform     | GitOps 工作流      |
| `k8s-namespace`          | `k8s-namespace-foundation`         | k8s          | K8s 命名空間基礎   |
| `manifests`              | `k8s-manifests-resources`          | k8s          | K8s 資源清單       |
| `metadata`               | `platform-metadata-registry`       | platform     | 元數據註冊表       |
| `registry`               | `platform-service-registry`        | platform     | 服務註冊表         |
| `operations`             | `ops-platform-operations`          | ops          | 平台運維           |
| `tests-k8s`              | `tests-k8s-integration`            | tests        | K8s 集成測試       |
| `supply-chain-workflows` | `supply-chain-integrity-workflows` | supply-chain | 供應鏈完整性工作流 |
| `automation-layers`      | `app-console-automation-layers`    | app          | 前端應用分層       |
| `web`                    | `app-console-web`                  | app          | Web 應用           |
| `services`               | `platform-services-backend`        | platform     | 後端服務           |
| `platform-infra`         | `platform-infra-foundation`        | platform     | 平台基礎設施       |
| `gateway`                | `platform-api-gateway`             | platform     | API 網關           |

### 需要新建的目錄（基於自動化治理需求）

| 新目錄                        | Scope        | 職責             |
| ----------------------------- | ------------ | ---------------- |
| `events-bus-system`           | events       | 事件感知總線     |
| `events-listeners-git`        | events       | Git 事件監聽器   |
| `events-listeners-ci`         | events       | CI/CD 事件監聽器 |
| `evolution-engine-core`       | evolution    | 自我演化引擎核心 |
| `evolution-rules-governance`  | evolution    | 演化治理規則     |
| `evolution-adr-generator`     | evolution    | ADR 自動生成器   |
| `platform-config-injection`   | platform     | 配置注入系統     |
| `platform-config-registry`    | platform     | 配置註冊表       |
| `ops-self-healing-engine`     | ops          | 自我修復引擎     |
| `ops-drift-detection`         | ops          | 配置漂移檢測     |
| `supply-chain-verification`   | supply-chain | 供應鏈驗證引擎   |
| `supply-chain-sbom-validator` | supply-chain | SBOM 驗證器      |
| `knowledge-graph-core`        | knowledge    | 知識圖譜核心     |
| `knowledge-dag-tasks`         | knowledge    | DAG 任務圖       |

---

## 🗂️ 重組後的完整目錄結構

```
regulatory-agency-proxy/
│
├── governance/                                    # 【治理層】
│   ├── gov-k8s-governance-policies/              # K8s 治理策略
│   ├── gov-k8s-policies-constraints/             # K8s 策略約束
│   ├── gov-k8s-gatekeeper-engine/                # Gatekeeper 引擎
│   ├── gov-k8s-kyverno-engine/                   # Kyverno 引擎
│   ├── gov-rules-baseline/                       # 基線治理規則
│   └── gov-compliance-standards/                 # 合規標準
│
├── platform/                                      # 【平台層】
│   ├── platform-infra-foundation/                # 基礎設施
│   ├── platform-api-gateway/                     # API 網關
│   ├── platform-services-backend/                # 後端服務
│   ├── platform-gitops-workflows/                # GitOps 工作流
│   ├── platform-metadata-registry/               # 元數據註冊表
│   ├── platform-service-registry/                # 服務註冊表
│   ├── platform-config-injection/                # 配置注入系統 ⭐ 新建
│   └── platform-config-registry/                 # 配置註冊表 ⭐ 新建
│
├── evolution/                                     # 【演化層】⭐ 新建整層
│   ├── evolution-engine-core/                    # 自我演化引擎
│   ├── evolution-rules-governance/               # 演化治理規則
│   ├── evolution-adr-generator/                  # ADR 自動生成
│   ├── evolution-module-reorg/                   # 模組重組器
│   └── evolution-dependency-graph/               # 依賴圖自動更新
│
├── events/                                        # 【事件層】⭐ 新建整層
│   ├── events-bus-system/                        # 事件總線
│   ├── events-listeners-git/                     # Git 事件監聽
│   ├── events-listeners-ci/                      # CI/CD 事件監聽
│   ├── events-subscribers-governance/            # 治理事件訂閱
│   └── events-stream-processor/                  # 事件流處理器
│
├── supply-chain/                                  # 【供應鏈層】
│   ├── supply-chain-integrity-workflows/         # 完整性工作流
│   ├── supply-chain-verification/                # 驗證引擎 ⭐ 新建
│   ├── supply-chain-sbom-validator/              # SBOM 驗證器 ⭐ 新建
│   ├── supply-chain-signing/                     # 數字簽名
│   └── supply-chain-provenance/                  # 來源追蹤
│
├── operations/                                    # 【運維層】
│   ├── ops-platform-operations/                  # 平台運維
│   ├── ops-self-healing-engine/                  # 自我修復引擎 ⭐ 新建
│   ├── ops-drift-detection/                      # 配置漂移檢測 ⭐ 新建
│   ├── ops-monitoring/                           # 監控系統
│   └── ops-observability/                        # 可觀測性
│
├── knowledge/                                     # 【知識層】⭐ 新建整層
│   ├── knowledge-graph-core/                     # 知識圖譜核心
│   ├── knowledge-dag-tasks/                      # DAG 任務圖
│   ├── knowledge-procedural/                     # 程序知識
│   └── knowledge-declarative/                    # 聲明知識
│
├── applications/                                  # 【應用層】
│   ├── app-console-web/                          # Web 控制台
│   ├── app-console-automation-layers/            # 應用分層架構
│   └── app-services/                             # 應用服務
│
├── kubernetes/                                    # 【K8s 資源層】
│   ├── k8s-namespace-foundation/                 # 命名空間基礎
│   ├── k8s-manifests-resources/                  # 資源清單
│   └── k8s-configs/                              # K8s 配置
│
├── tests/                                         # 【測試層】
│   ├── tests-k8s-integration/                    # K8s 集成測試
│   ├── tests-unit/                               # 單元測試
│   └── tests-e2e/                                # E2E 測試
│
├── docs/                                          # 【文件層】
│   ├── docs-architecture/                        # 架構文件
│   ├── docs-api/                                 # API 文件
│   └── docs-governance/                          # 治理文件
│
├── scripts/                                       # 【腳本層】
│   ├── scripts-automation/                       # 自動化腳本
│   ├── scripts-migration/                        # 遷移腳本
│   └── scripts-setup/                            # 初始化腳本
│
├── architect/                                     # 【架構層】（保留）
│   └── (保持現有結構)
│
├── naming-conventions.md                          # 命名規範（根目錄）
├── HIERARCHY.md                                   # 層級說明
├── README.md                                      # 專案說明
└── Makefile                                       # 構建配置
```

---

## 🔄 分階段執行計劃

### Phase 1: 基礎重組（Week 1）

1. ✅ 備份當前結構
2. ⏳ 創建新的頂層目錄結構
3. ⏳ 移動現有目錄到對應位置並重命名
4. ⏳ 更新所有路徑引用

### Phase 2: 新增核心組件（Week 2-3）

1. ⏳ 建立事件感知層（events/）
2. ⏳ 建立自我演化層（evolution/）
3. ⏳ 建立知識圖譜層（knowledge/）
4. ⏳ 建立配置注入系統

### Phase 3: 功能實現（Week 4-6）

1. ⏳ 實現事件總線和監聽器
2. ⏳ 實現自我演化引擎
3. ⏳ 實現配置注入機制
4. ⏳ 實現自我修復引擎

### Phase 4: 整合測試（Week 7-8）

1. ⏳ 端到端測試
2. ⏳ 性能測試
3. ⏳ 安全測試
4. ⏳ 文檔完善

---

## 📊 命名規範對照表

### 檔案命名範例

| 類型     | 舊命名                  | 新命名                                      | 說明                                               |
| -------- | ----------------------- | ------------------------------------------- | -------------------------------------------------- |
| 治理策略 | `namespace-policy.yaml` | `gov-k8s-namespace-policy-prod-v1.yaml`     | 包含 scope, domain, subject, purpose, env, version |
| K8s 資源 | `deployment.yaml`       | `k8s-deployment-webapp-config-prod.yaml`    | 清晰標示資源類型和環境                             |
| 配置文件 | `config.json`           | `platform-config-injection-schema-v1.json`  | 標示平台層配置注入 schema                          |
| 事件監聽 | `git-listener.ts`       | `events-listener-git-commit-handler.ts`     | 標示事件層 Git 提交處理器                          |
| ADR 文件 | `adr-001.md`            | `evolution-adr-0001-config-injection-v1.md` | 演化層架構決策記錄                                 |

---

## 🎯 重組效益

### 1. 符合治理驅動原則

- ✅ 所有治理規則集中在 `governance/`
- ✅ 清晰的策略分層（gatekeeper, kyverno）
- ✅ 易於審計和合規檢查

### 2. 支持事件感知

- ✅ 獨立的 `events/` 層
- ✅ 清晰的事件流處理
- ✅ 支持多源事件整合

### 3. 實現自我演化

- ✅ 專門的 `evolution/` 層
- ✅ ADR 自動生成
- ✅ 模組自動重組

### 4. 配置注入驅動

- ✅ `platform-config-injection/` 系統
- ✅ 配置版本化管理
- ✅ 環境感知配置分發

### 5. 供應鏈完整性

- ✅ 完整的 `supply-chain/` 層
- ✅ SBOM 自動驗證
- ✅ 數字簽名和來源追蹤

---

## 🚀 下一步行動

1. **審查確認**: 與團隊確認重組計劃
2. **執行 Phase 1**: 開始基礎目錄重組
3. **更新文檔**: 同步更新所有相關文檔
4. **測試驗證**: 確保所有功能正常運作
5. **提交 PR**: 分批提交變更到主分支

---

**維護者**: Platform Engineering Team  
**最後更新**: 2025-11-04  
**狀態**: 📋 規劃中
